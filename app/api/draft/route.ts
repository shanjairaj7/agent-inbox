import { NextRequest } from "next/server";
import { streamText } from "ai";
import commune from "@/lib/commune";
import { getModel } from "@/lib/ai";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  const { thread_id } = await req.json();

  if (!thread_id) {
    return new Response(JSON.stringify({ error: "thread_id is required" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  try {
    const messages = await commune.threads.messages(thread_id);

    const threadContent = messages
      .map(
        (m: { from?: string; subject?: string; text?: string; html?: string }) =>
          `From: ${m.from ?? "unknown"}\nSubject: ${m.subject ?? ""}\n\n${m.text ?? m.html ?? ""}`
      )
      .join("\n\n---\n\n");

    const result = streamText({
      model: getModel(),
      system: `You are a helpful customer support agent. Read the email thread and write a professional, concise reply.
- Be empathetic and helpful
- Address the customer's specific concern
- Keep it brief (3-5 sentences unless the issue requires more detail)
- Do not include a subject line or greeting preamble — start directly with the reply body
- Sign off with "Best," and leave the name blank for the human to fill in`,
      prompt: `Write a reply to this email thread:\n\n${threadContent}`,
    });

    return result.toDataStreamResponse();
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return new Response(JSON.stringify({ error: `Draft failed: ${message}` }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
