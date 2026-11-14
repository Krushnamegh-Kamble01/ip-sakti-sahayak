"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import type { Chat } from "@/types/chat";
import { formatJurisdiction } from "@/types/chat";
import ThemeToggle from "@/components/ThemeToggle";

interface TrashedChatWithDays extends Chat {
  daysLeft: number;
}

interface TrashViewProps {
  initialTrashedChats: Chat[];
  userId: string;
}

export default function TrashView({
  initialTrashedChats,
  userId,
}: TrashViewProps) {
  const [trashedChats, setTrashedChats] = useState<TrashedChatWithDays[]>(() => {
    const now = Date.now();
    return initialTrashedChats
      .map((chat) => {
        const deletedTime = chat.deleted_at
          ? new Date(chat.deleted_at).getTime()
          : now;
        const daysPassed = (now - deletedTime) / (1000 * 60 * 60 * 24);
        const daysLeft = Math.max(0, Math.ceil(30 - daysPassed));
        return {
          ...chat,
          daysLeft,
          _daysPassed: daysPassed,
        };
      })
      .filter((chat) => chat.deleted_at && chat._daysPassed <= 30);
  });

  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [actionInProgress, setActionInProgress] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const supabase = createClient();

  // Restore chat
  const handleRestore = async (chatId: string) => {
    setActionInProgress(chatId);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const { error } = await supabase
        .from("chats")
        .update({ deleted_at: null })
        .eq("id", chatId)
        .eq("user_id", userId);

      if (error) {
        throw new Error(error.message);
      }

      setTrashedChats((prev) => prev.filter((c) => c.id !== chatId));
      setSuccessMessage("Conversation restored to your active chats.");
      setTimeout(() => setSuccessMessage(null), 4000);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to restore chat";
      setErrorMessage(msg);
    } finally {
      setActionInProgress(null);
    }
  };

  // Delete forever after confirmation
  const handleDeleteForever = async (chatId: string) => {
    setActionInProgress(chatId);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      // 1. Delete associated messages
      await supabase
        .from("messages")
        .delete()
        .eq("chat_id", chatId)
        .eq("user_id", userId);

      // 2. Delete the chat permanently
      const { error } = await supabase
        .from("chats")
        .delete()
        .eq("id", chatId)
        .eq("user_id", userId);

      if (error) {
        throw new Error(error.message);
      }

      setTrashedChats((prev) => prev.filter((c) => c.id !== chatId));
      setConfirmDeleteId(null);
      setSuccessMessage("Conversation permanently deleted.");
      setTimeout(() => setSuccessMessage(null), 4000);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to delete chat";
      setErrorMessage(msg);
    } finally {
      setActionInProgress(null);
    }
  };

  return (
    <main className="min-h-dvh flex flex-col w-full bg-[var(--color-ivory)] text-[var(--color-ink)] font-sans">
      {/* Top Header */}
      <header className="w-full border-b border-[var(--color-border)] bg-[var(--color-ivory)]/95 backdrop-blur-2xs sticky top-0 z-20">
        <div className="mx-auto w-full max-w-4xl px-4 sm:px-6 py-4 flex items-center justify-between">
          <Link
            href="/app"
            id="back-to-chat-btn"
            className="inline-flex items-center gap-2 text-[0.9375rem] font-semibold text-[var(--color-ink)] hover:text-[var(--color-gold)] transition-colors cursor-pointer"
          >
            <svg
              className="h-4.5 w-4.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
            </svg>
            <span>Back to Chat</span>
          </Link>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            <span className="text-[0.75rem] uppercase tracking-widest text-[var(--color-muted)] font-semibold hidden sm:inline">
              Trash &amp; Archive
            </span>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <section className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        {/* Title & Description */}
        <div className="space-y-2.5 mb-8">
          <div className="flex items-center gap-3">
            <div className="h-0.5 w-6 bg-[var(--color-gold)]" aria-hidden="true" />
            <span className="text-[0.75rem] font-semibold uppercase tracking-widest text-[var(--color-muted)]">
              Retention Policy
            </span>
          </div>

          <h1 className="font-heading text-3xl sm:text-4xl font-normal text-[var(--color-ink)]">
            Trash
          </h1>

          <p className="text-[0.9375rem] text-[var(--color-muted)] max-w-xl leading-relaxed">
            Conversations in trash are retained for 30 days before being automatically purged. You can restore them anytime or delete them permanently.
          </p>
        </div>

        {/* Notifications */}
        {successMessage && (
          <div
            role="status"
            className="mb-6 p-4 rounded-xl border border-[var(--color-gold)]/40 bg-[var(--color-surface)] text-[0.9375rem] text-[var(--color-ink)] flex items-center gap-2.5"
          >
            <span className="h-2.5 w-2.5 rounded-full bg-[var(--color-gold)] shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}

        {errorMessage && (
          <div
            role="alert"
            className="mb-6 p-4 rounded-xl border border-[var(--color-error-border)] bg-[var(--color-error-bg)] text-[0.9375rem] text-[var(--color-error-text)] flex items-center gap-2.5 shadow-2xs"
          >
            <span className="h-2.5 w-2.5 rounded-full bg-[var(--color-error-text)] shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Trashed Chat List */}
        {trashedChats.length === 0 ? (
          <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-10 sm:p-14 text-center space-y-3">
            <svg
              className="h-10 w-10 text-[var(--color-muted)] mx-auto opacity-70"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1.5}
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"
              />
            </svg>
            <h3 className="font-heading text-2xl font-medium text-[var(--color-ink)]">
              Trash is empty
            </h3>
            <p className="text-[0.9375rem] text-[var(--color-muted)] max-w-sm mx-auto">
              Any conversations you remove will appear here for 30 days before being permanently deleted.
            </p>
            <div className="pt-2">
              <Link
                href="/app"
                className="inline-flex items-center justify-center px-4.5 py-2.5 rounded-xl border border-[var(--color-gold)] bg-[var(--color-ivory)] text-[0.875rem] font-semibold text-[var(--color-ink)] hover:bg-[var(--color-surface-hover)] transition-colors"
              >
                Return to Workspace
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-3.5">
            {trashedChats.map((chat) => {
              const isDeletingThis = actionInProgress === chat.id;

              return (
                <div
                  key={chat.id}
                  id={`trash-item-${chat.id}`}
                  className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-all duration-150 shadow-2xs"
                >
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className="font-heading text-[1.125rem] font-semibold text-[var(--color-ink)] truncate max-w-md">
                        {chat.title || "Untitled Conversation"}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full text-[0.75rem] font-semibold uppercase tracking-wider bg-[var(--color-ivory)] border border-[var(--color-gold)]/40 text-[var(--color-ink)]">
                        {formatJurisdiction(chat.jurisdiction)}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 text-[0.875rem] text-[var(--color-muted)] flex-wrap">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-[var(--color-gold)] shrink-0" />
                        <strong className="font-semibold text-[var(--color-ink)]">
                          {chat.daysLeft} {chat.daysLeft === 1 ? "day" : "days"} left
                        </strong>
                      </span>
                      <span>•</span>
                      <span>
                        Moved to trash on{" "}
                        {chat.deleted_at
                          ? new Date(chat.deleted_at).toLocaleDateString([], {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })
                          : "recently"}
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2.5 w-full sm:w-auto shrink-0 justify-end">
                    {/* Restore button */}
                    <button
                      type="button"
                      id={`restore-btn-${chat.id}`}
                      disabled={Boolean(actionInProgress)}
                      onClick={() => handleRestore(chat.id)}
                      className="px-4 py-2 rounded-xl border border-[var(--color-gold)] bg-[var(--color-ivory)] text-[0.875rem] font-semibold text-[var(--color-ink)] hover:bg-[var(--color-surface-hover)] transition-colors cursor-pointer disabled:opacity-50"
                    >
                      {isDeletingThis ? "Restoring..." : "Restore"}
                    </button>

                    {/* Delete forever button */}
                    <button
                      type="button"
                      id={`delete-forever-btn-${chat.id}`}
                      disabled={Boolean(actionInProgress)}
                      onClick={() => setConfirmDeleteId(chat.id)}
                      className="px-4 py-2 rounded-xl border border-red-200 bg-red-50 text-[0.875rem] font-semibold text-red-700 hover:bg-red-100 hover:border-red-300 transition-colors cursor-pointer disabled:opacity-50"
                    >
                      Delete forever
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* ── Confirmation Modal for "Delete forever" ──────────────────── */}
      {confirmDeleteId && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[var(--color-overlay)] backdrop-blur-2xs"
        >
          <div className="w-full max-w-md rounded-2xl border border-[var(--color-border)] bg-[var(--color-ivory)] p-6 space-y-4.5 shadow-xl">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-full bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-300 shrink-0">
                <svg
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"
                  />
                </svg>
              </div>

              <div className="space-y-1.5">
                <h3
                  id="confirm-modal-title"
                  className="font-heading text-xl font-semibold text-[var(--color-ink)]"
                >
                  Delete conversation permanently?
                </h3>
                <p className="text-[0.875rem] text-[var(--color-muted)] leading-relaxed">
                  This conversation and all of its messages will be immediately and irreversibly removed. This action cannot be undone.
                </p>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-3">
              <button
                type="button"
                id="cancel-delete-forever-btn"
                onClick={() => setConfirmDeleteId(null)}
                className="px-4.5 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] text-[0.875rem] font-semibold text-[var(--color-ink)] hover:bg-[var(--color-surface-hover)] transition-colors cursor-pointer"
              >
                Cancel
              </button>

              <button
                type="button"
                id="confirm-delete-forever-btn"
                disabled={Boolean(actionInProgress)}
                onClick={() => handleDeleteForever(confirmDeleteId)}
                className="px-4.5 py-2 rounded-xl bg-red-700 text-[0.875rem] font-semibold text-white hover:bg-red-800 transition-colors cursor-pointer disabled:opacity-50"
              >
                {actionInProgress === confirmDeleteId
                  ? "Deleting..."
                  : "Delete forever"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
