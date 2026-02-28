import { NextResponse } from "next/server";
import commune from "@/lib/commune";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const inboxId = process.env.COMMUNE_INBOX_ID;
  if (!inboxId) {
    return NextResponse.json(
      { error: "COMMUNE_INBOX_ID is not set." },
      { status: 500 }
    );
  }

  try {
    const threads = await commune.threads.list({
      inbox_id: inboxId,
      limit: 20,
    });

    return NextResponse.json({ threads });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json(
      { error: `Failed to fetch threads: ${message}` },
      { status: 500 }
    );
  }
}
