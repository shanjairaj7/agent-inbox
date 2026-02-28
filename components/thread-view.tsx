"use client";

import { useState, useEffect } from "react";
import { Thread } from "./thread-list";
import { UrgencyBadge, CategoryBadge, SentimentBadge } from "./triage-badge";
import { ReplyComposer } from "./reply-composer";

interface Message {
  id: string;
  from?: string;
  sender?: string;
  subject?: string;
  text?: string;
  html?: string;
  created_at?: string;
}

interface TriageResult {
  urgency: "high" | "medium" | "low";
  category: "support" | "billing" | "sales" | "general";
  sentiment: "positive" | "neutral" | "negative";
  summary: string;
}

interface ThreadViewProps {
  thread: Thread;
  onThreadUpdate: (thread: Thread) => void;
}

function formatDate(dateStr?: string): string {
  if (!dateStr) return "";
  return new Date(dateStr).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

function MessageBubble({ message }: { message: Message }) {
  const isAgent = !message.from || message.from.includes("noreply") || message.from.includes("agent");

  return (
    <div className={`flex flex-col gap-1 ${isAgent ? "items-end" : "items-start"}`}>
      <div className="flex items-center gap-2 px-1">
        <span className="text-xs text-gray-500">
          {message.from ?? message.sender ?? "Unknown"}
        </span>
        <span className="text-xs text-gray-400">{formatDate(message.created_at)}</span>
      </div>
      <div
        className={`max-w-[85%] rounded-lg px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
          isAgent
            ? "bg-indigo-600 text-white"
            : "bg-gray-100 text-gray-800"
        }`}
      >
        {message.text ?? message.html ?? "(no content)"}
      </div>
    </div>
  );
}

function TriageCard({
  triage,
  loading,
  onTriage,
}: {
  triage: TriageResult | null;
  loading: boolean;
  onTriage: () => void;
}) {
  if (loading) {
    return (
      <div className="border border-gray-200 rounded-lg p-4 animate-pulse">
        <div className="h-3 bg-gray-200 rounded w-1/3 mb-3" />
        <div className="flex gap-2 mb-3">
          <div className="h-5 bg-gray-200 rounded w-16" />
          <div className="h-5 bg-gray-200 rounded w-16" />
          <div className="h-5 bg-gray-200 rounded w-16" />
        </div>
        <div className="h-3 bg-gray-200 rounded w-full" />
      </div>
    );
  }

  if (!triage) {
    return (
      <div className="border border-dashed border-gray-300 rounded-lg p-4 text-center">
        <p className="text-sm text-gray-500 mb-3">Thread not yet triaged by AI</p>
        <button
          onClick={onTriage}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-indigo-600 border border-indigo-200 rounded-md hover:bg-indigo-50 transition-colors"
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
          Run AI Triage
        </button>
      </div>
    );
  }

  return (
    <div className="border border-gray-200 rounded-lg p-4">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
          AI Triage
        </span>
        <button
          onClick={onTriage}
          className="text-xs text-gray-400 hover:text-gray-600 transition-colors"
        >
          Re-run
        </button>
      </div>

      <div className="flex items-center gap-2 mb-3 flex-wrap">
        <UrgencyBadge urgency={triage.urgency} />
        <CategoryBadge category={triage.category} />
        <SentimentBadge sentiment={triage.sentiment} />
      </div>

      <p className="text-sm text-gray-600 leading-relaxed">{triage.summary}</p>
    </div>
  );
}

export function ThreadView({ thread, onThreadUpdate }: ThreadViewProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [triage, setTriage] = useState<TriageResult | null>(thread.triage ?? null);
  const [triageLoading, setTriageLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load messages when thread changes
  useEffect(() => {
    setMessages([]);
    setTriage(thread.triage ?? null);
    setError(null);
    loadMessages();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [thread.id]);

  async function loadMessages() {
    setMessagesLoading(true);
    try {
      const res = await fetch(`/api/inbox?thread_id=${thread.id}`);
      const data = await res.json();
      if (data.messages) {
        setMessages(data.messages);
      }
    } catch {
      // Messages will be shown from thread data if available
    } finally {
      setMessagesLoading(false);
    }
  }

  async function runTriage() {
    setTriageLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/triage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ thread_id: thread.id }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Triage failed");
      setTriage(data.triage);
      onThreadUpdate({ ...thread, triage: data.triage });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Triage failed");
    } finally {
      setTriageLoading(false);
    }
  }

  function handleSent() {
    onThreadUpdate({ ...thread, status: "closed" });
  }

  return (
    <div className="flex flex-col h-full">
      {/* Thread header */}
      <div className="px-6 py-4 border-b border-gray-100 bg-white">
        <h2 className="text-base font-semibold text-gray-900 mb-1">
          {thread.subject ?? "(no subject)"}
        </h2>
        <div className="flex items-center gap-3 text-sm text-gray-500">
          <span>{thread.from ?? thread.sender ?? "Unknown sender"}</span>
          {thread.status && (
            <span
              className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                thread.status === "closed"
                  ? "bg-gray-100 text-gray-500"
                  : "bg-green-100 text-green-700"
              }`}
            >
              {thread.status}
            </span>
          )}
        </div>
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto">
        {/* Messages */}
        <div className="px-6 py-6 space-y-4">
          {messagesLoading ? (
            <div className="space-y-4">
              {[1, 2].map((i) => (
                <div key={i} className="animate-pulse">
                  <div className="h-3 bg-gray-200 rounded w-1/4 mb-2" />
                  <div className="h-24 bg-gray-100 rounded-lg" />
                </div>
              ))}
            </div>
          ) : messages.length > 0 ? (
            messages.map((msg) => <MessageBubble key={msg.id} message={msg} />)
          ) : (
            <div className="text-sm text-gray-500 italic text-center py-4">
              {thread.snippet ?? "No messages to display."}
            </div>
          )}
        </div>

        {/* Divider */}
        <div className="border-t border-gray-100 mx-6" />

        {/* Triage + Composer */}
        <div className="px-6 py-6 space-y-4">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          <TriageCard
            triage={triage}
            loading={triageLoading}
            onTriage={runTriage}
          />

          {thread.status !== "closed" && (
            <ReplyComposer threadId={thread.id} onSent={handleSent} />
          )}

          {thread.status === "closed" && (
            <div className="border border-gray-200 rounded-lg p-4 bg-gray-50 text-center">
              <p className="text-sm text-gray-500">This thread is closed.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
