import { NextRequest, NextResponse } from "next/server";
import commune from "@/lib/commune";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  const { thread_id, reply_text } = await req.json();

  if (!thread_id || !reply_text) {
    return NextResponse.json(
      { error: "thread_id and reply_text are required" },
      { status: 400 }
    );
  }

  const inboxId = process.env.COMMUNE_INBOX_ID;
  if (!inboxId) {
    return NextResponse.json(
      { error: "COMMUNE_INBOX_ID is not set." },
      { status: 500 }
    );
  }

  try {
    // Fetch the thread to get sender info and subject
    const messages = await commune.threads.messages(thread_id);
    const firstMessage = messages[0];

    if (!firstMessage) {
      return NextResponse.json({ error: "Thread has no messages" }, { status: 404 });
    }

    const to = firstMessage.from ?? firstMessage.sender ?? "";
    const subject = firstMessage.subject
      ? firstMessage.subject.startsWith("Re:")
        ? firstMessage.subject
        : `Re: ${firstMessage.subject}`
      : "Re: Your inquiry";

    // Send the reply via Commune
    await commune.messages.send({
      to,
      subject,
      text: reply_text,
      thread_id,
      inboxId,
    });

    // Close the thread
    await commune.threads.setStatus(thread_id, "closed");

    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json(
      { error: `Send failed: ${message}` },
      { status: 500 }
    );
  }
}
