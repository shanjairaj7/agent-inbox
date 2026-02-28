"use client";

import { useState, useEffect, useCallback } from "react";
import { ThreadList, Thread } from "@/components/thread-list";
import { ThreadView } from "@/components/thread-view";

export default function InboxPage() {
  const [threads, setThreads] = useState<Thread[]>([]);
  const [selectedThread, setSelectedThread] = useState<Thread | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchThreads = useCallback(async () => {
    try {
      const res = await fetch("/api/inbox");
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error ?? "Failed to load inbox");
      }

      const fetched: Thread[] = data.threads ?? [];
      setThreads(fetched);

      // Preserve triage data for selected thread if it was updated
      setSelectedThread((prev) => {
        if (!prev) return fetched[0] ?? null;
        const updated = fetched.find((t) => t.id === prev.id);
        return updated ? { ...updated, triage: prev.triage ?? updated.triage } : prev;
      });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load inbox");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchThreads();
    // Poll every 30 seconds for new threads
    const interval = setInterval(fetchThreads, 30_000);
    return () => clearInterval(interval);
  }, [fetchThreads]);

  function handleThreadSelect(thread: Thread) {
    setSelectedThread(thread);
  }

  function handleThreadUpdate(updated: Thread) {
    setThreads((prev) =>
      prev.map((t) => (t.id === updated.id ? updated : t))
    );
    setSelectedThread(updated);
  }

  return (
    <div className="flex h-screen overflow-hidden bg-white">
      {/* Left sidebar — thread list */}
      <div className="w-72 shrink-0 border-r border-[#1e2130] overflow-hidden">
        <ThreadList
          threads={threads}
          selectedId={selectedThread?.id ?? null}
          onSelect={handleThreadSelect}
          loading={loading}
        />
      </div>

      {/* Right panel — thread view */}
      <div className="flex-1 overflow-hidden">
        {error ? (
          <div className="flex flex-col items-center justify-center h-full px-8 text-center">
            <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mb-4">
              <svg className="w-6 h-6 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <h2 className="text-base font-semibold text-gray-900 mb-2">
              Failed to connect
            </h2>
            <p className="text-sm text-gray-500 mb-1 max-w-sm">{error}</p>
            <p className="text-xs text-gray-400 max-w-sm">
              Make sure your <code className="bg-gray-100 px-1 rounded">COMMUNE_API_KEY</code> and{" "}
              <code className="bg-gray-100 px-1 rounded">COMMUNE_INBOX_ID</code> are set in{" "}
              <code className="bg-gray-100 px-1 rounded">.env.local</code>
            </p>
            <button
              onClick={() => {
                setError(null);
                setLoading(true);
                fetchThreads();
              }}
              className="mt-4 text-sm text-indigo-600 hover:text-indigo-800 transition-colors"
            >
              Try again
            </button>
          </div>
        ) : selectedThread ? (
          <ThreadView
            key={selectedThread.id}
            thread={selectedThread}
            onThreadUpdate={handleThreadUpdate}
          />
        ) : (
          <EmptyState loading={loading} />
        )}
      </div>
    </div>
  );
}

function EmptyState({ loading }: { loading: boolean }) {
  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="flex flex-col items-center gap-3">
          <svg className="animate-spin w-6 h-6 text-indigo-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          <span className="text-sm text-gray-400">Loading inbox...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center h-full px-8 text-center">
      <div className="w-16 h-16 rounded-2xl bg-indigo-50 flex items-center justify-center mb-5">
        <svg className="w-8 h-8 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
      </div>
      <h2 className="text-base font-semibold text-gray-900 mb-2">
        No threads yet
      </h2>
      <p className="text-sm text-gray-500 max-w-sm leading-relaxed">
        Once you set up your Commune inbox, emails will appear here. Select a thread from the list to view messages, run AI triage, and draft replies.
      </p>
      <a
        href="https://commune.email/?ref=agent-inbox"
        target="_blank"
        rel="noopener noreferrer"
        className="mt-5 inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors"
      >
        Set up Commune inbox
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
        </svg>
      </a>
    </div>
  );
}
