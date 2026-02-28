import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Agent Inbox — Open-Source AI Email Agent",
  description:
    "An open-source AI customer support agent that reads your inbox, triages inbound email, drafts replies, and closes threads — without a human in the loop.",
  openGraph: {
    title: "Agent Inbox — Open-Source AI Email Agent",
    description:
      "Like Intercom Fin, but you own the infra. Reads inbox, triages with LLM, drafts replies, sends via Commune.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
