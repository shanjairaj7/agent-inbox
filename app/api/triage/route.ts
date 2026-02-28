import { NextRequest, NextResponse } from "next/server";
import { generateObject } from "ai";
import { z } from "zod";
import commune from "@/lib/commune";
import { getModel } from "@/lib/ai";

export const runtime = "nodejs";

const TriageSchema = z.object({
  urgency: z.enum(["high", "medium", "low"]),
  category: z.enum(["support", "billing", "sales", "general"]),
  sentiment: z.enum(["positive", "neutral", "negative"]),
  summary: z.string().describe("One sentence summary of the thread"),
});

export type TriageResult = z.infer<typeof TriageSchema>;

export async function POST(req: NextRequest) {
  const { thread_id } = await req.json();

  if (!thread_id) {
    return NextResponse.json({ error: "thread_id is required" }, { status: 400 });
  }

  try {
    const messages = await commune.threads.messages(thread_id);

    const threadContent = messages
      .map(
        (m: { from?: string; subject?: string; text?: string; html?: string }) =>
          `From: ${m.from ?? "unknown"}\nSubject: ${m.subject ?? ""}\n\n${m.text ?? m.html ?? ""}`
      )
      .join("\n\n---\n\n");

    const { object } = await generateObject({
      model: getModel(),
      schema: TriageSchema,
      system:
        "You are an email triage assistant. Classify this email thread. Return JSON: { urgency: 'high'|'medium'|'low', category: 'support'|'billing'|'sales'|'general', sentiment: 'positive'|'neutral'|'negative', summary: 'one sentence' }",
      prompt: `Classify the following email thread:\n\n${threadContent}`,
    });

    return NextResponse.json({ triage: object });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json(
      { error: `Triage failed: ${message}` },
      { status: 500 }
    );
  }
}
