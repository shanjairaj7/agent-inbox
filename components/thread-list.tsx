"use client";

import { clsx } from "clsx";
import { UrgencyBadge } from "./triage-badge";

export interface Thread {
  id: string;
  subject?: string;
  snippet?: string;
  from?: string;
  sender?: string;
  status?: string;
  created_at?: string;
  updated_at?: string;
  triage?: {
    urgency: "high" | "medium" | "low";
    category: "support" | "billing" | "sales" | "general";
    sentiment: "positive" | "neutral" | "negative";
    summary: string;
  };
}

interface ThreadListProps {
  threads: Thread[];
  selectedId: string | null;
  onSelect: (thread: Thread) => void;
  loading: boolean;
}

function formatRelativeTime(dateStr?: string): string {
  if (!dateStr) return "";
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return "just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  return `${diffDays}d ago`;
}

function ThreadSkeleton() {
  return (
    <div className="px-4 py-3 border-b border-sidebar-border animate-pulse">
      <div className="h-3 bg-white/10 rounded w-2/3 mb-2" />
      <div className="h-2.5 bg-white/10 rounded w-1/2 mb-2" />
      <div className="h-2 bg-white/10 rounded w-full" />
    </div>
  );
}

export function ThreadList({
  threads,
  selectedId,
  onSelect,
  loading,
}: ThreadListProps) {
  return (
    <div className="flex flex-col h-full bg-[#0f1117] text-white">
      {/* Header */}
      <div className="px-4 py-4 border-b border-[#1e2130]">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-5 h-5 rounded bg-indigo-500 flex items-center justify-center">
            <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
              <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
              <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
            </svg>
          </div>
          <h1 className="text-sm font-semibold text-white">Agent Inbox</h1>
        </div>
        <p className="text-xs text-gray-500">AI-powered email triage</p>
      </div>

      {/* Thread count */}
      {!loading && threads.length > 0 && (
        <div className="px-4 py-2 border-b border-[#1e2130]">
          <span className="text-xs text-gray-500">
            {threads.length} thread{threads.length !== 1 ? "s" : ""}
          </span>
        </div>
      )}

      {/* List */}
      <div className="flex-1 overflow-y-auto scrollbar-thin">
        {loading ? (
          <>
            <ThreadSkeleton />
            <ThreadSkeleton />
            <ThreadSkeleton />
            <ThreadSkeleton />
          </>
        ) : threads.length === 0 ? (
          <div className="px-4 py-8 text-center">
            <p className="text-gray-500 text-sm">No threads yet.</p>
            <p className="text-gray-600 text-xs mt-1">
              Emails will appear here once your Commune inbox is configured.
            </p>
          </div>
        ) : (
          threads.map((thread) => (
            <button
              key={thread.id}
              onClick={() => onSelect(thread)}
              className={clsx(
                "w-full text-left px-4 py-3 border-b border-[#1e2130] transition-colors",
                "hover:bg-[#1a1d27] focus:outline-none focus:bg-[#1a1d27]",
                selectedId === thread.id
                  ? "bg-[#1a1d27] border-l-2 border-l-indigo-500"
                  : "border-l-2 border-l-transparent"
              )}
            >
              {/* Subject + time */}
              <div className="flex items-start justify-between gap-2 mb-1">
                <span className="text-sm font-medium text-white truncate flex-1">
                  {thread.subject ?? "(no subject)"}
                </span>
                <span className="text-xs text-gray-600 whitespace-nowrap shrink-0">
                  {formatRelativeTime(thread.updated_at ?? thread.created_at)}
                </span>
              </div>

              {/* Sender */}
              <div className="text-xs text-gray-400 truncate mb-1.5">
                {thread.from ?? thread.sender ?? "Unknown sender"}
              </div>

              {/* Snippet */}
              {thread.snippet && (
                <div className="text-xs text-gray-600 truncate mb-2">
                  {thread.snippet}
                </div>
              )}

              {/* Badges */}
              <div className="flex items-center gap-1.5 flex-wrap">
                {thread.triage ? (
                  <UrgencyBadge urgency={thread.triage.urgency} />
                ) : (
                  <span className="text-xs text-gray-600 italic">not triaged</span>
                )}
                {thread.status && thread.status !== "open" && (
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-800 text-gray-400">
                    {thread.status}
                  </span>
                )}
              </div>
            </button>
          ))
        )}
      </div>

      {/* Footer */}
      <div className="px-4 py-3 border-t border-[#1e2130]">
        <a
          href="https://commune.email/?ref=agent-inbox"
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-gray-600 hover:text-gray-400 transition-colors"
        >
          Powered by Commune
        </a>
      </div>
    </div>
  );
}
