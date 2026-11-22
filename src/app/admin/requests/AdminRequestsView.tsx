"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type {
  EscalationRequest,
  FacilitatorRequestStatus,
} from "@/types/facilitator";
import {
  updateRequestStatusAction,
  saveAdminReplyAction,
  markClosedAction,
} from "./actions";

interface AdminRequestsViewProps {
  initialRequests: EscalationRequest[];
}

export default function AdminRequestsView({
  initialRequests,
}: AdminRequestsViewProps) {
  const [requests, setRequests] = useState<EscalationRequest[]>(initialRequests);
  const [statusFilter, setStatusFilter] = useState<
    "open" | "in_progress" | "closed" | "all"
  >("open");
  const [searchQuery, setSearchQuery] = useState("");

  // Per-request reply state
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    for (const r of initialRequests) {
      if (r.admin_reply) {
        init[r.id] = r.admin_reply;
      }
    }
    return init;
  });

  const [savingRequestId, setSavingRequestId] = useState<string | null>(null);
  const [actionInProgress, setActionInProgress] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Status counts
  const counts = useMemo(() => {
    let open = 0;
    let inProgress = 0;
    let closed = 0;
    for (const r of requests) {
      if (r.status === "open") open++;
      else if (r.status === "in_progress") inProgress++;
      else if (r.status === "closed") closed++;
    }
    return { all: requests.length, open, in_progress: inProgress, closed };
  }, [requests]);

  // Filter requests
  const filteredRequests = useMemo(() => {
    return requests.filter((r) => {
      if (statusFilter !== "all" && r.status !== statusFilter) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const emailMatch = r.user_email?.toLowerCase().includes(q) ?? false;
        const nameMatch = r.user_name?.toLowerCase().includes(q) ?? false;
        const noteMatch = r.message?.toLowerCase().includes(q) ?? false;
        const questionMatch =
          r.context?.question?.toLowerCase().includes(q) ?? false;
        return emailMatch || nameMatch || noteMatch || questionMatch;
      }
      return true;
    });
  }, [requests, statusFilter, searchQuery]);

  const formatDate = (dateStr?: string | null) => {
    if (!dateStr) return "";
    try {
      const d = new Date(dateStr);
      return new Intl.DateTimeFormat("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      }).format(d);
    } catch {
      return dateStr;
    }
  };

  // Status update handler
  const handleStatusChange = async (
    requestId: string,
    newStatus: FacilitatorRequestStatus
  ) => {
    setActionInProgress(requestId);
    setErrorMessage(null);
    try {
      await updateRequestStatusAction(requestId, newStatus);
      setRequests((prev) =>
        prev.map((r) => (r.id === requestId ? { ...r, status: newStatus } : r))
      );
      showToast(`Request status updated to ${newStatus}.`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to update status";
      setErrorMessage(msg);
    } finally {
      setActionInProgress(null);
    }
  };

  // Save reply handler
  const handleSaveReply = async (requestId: string, closeRequest?: boolean) => {
    const draft = (replyDrafts[requestId] || "").trim();
    if (!draft) {
      setErrorMessage("Please enter a reply before saving.");
      return;
    }

    setSavingRequestId(requestId);
    setErrorMessage(null);

    try {
      await saveAdminReplyAction(requestId, draft, closeRequest);
      setRequests((prev) =>
        prev.map((r) =>
          r.id === requestId
            ? {
                ...r,
                admin_reply: draft,
                replied_at: new Date().toISOString(),
                status: closeRequest ? "closed" : r.status,
              }
            : r
        )
      );
      showToast(
        closeRequest
          ? "Reply saved and request marked closed."
          : "Facilitator reply saved successfully."
      );
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to save reply";
      setErrorMessage(msg);
    } finally {
      setSavingRequestId(null);
    }
  };

  // Mark closed handler
  const handleMarkClosed = async (requestId: string) => {
    setActionInProgress(requestId);
    setErrorMessage(null);
    try {
      await markClosedAction(requestId);
      setRequests((prev) =>
        prev.map((r) => (r.id === requestId ? { ...r, status: "closed" } : r))
      );
      showToast("Request marked closed.");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to close request";
      setErrorMessage(msg);
    } finally {
      setActionInProgress(null);
    }
  };

  return (
    <div className="min-h-dvh flex flex-col w-full bg-[var(--color-ivory)] text-[var(--color-ink)] font-sans">
      {/* ── Top Header Navigation ──────────────────────────────────── */}
      <header className="w-full border-b border-[var(--color-border)] bg-[var(--color-ivory)]/95 backdrop-blur-2xs sticky top-0 z-20">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              href="/app"
              id="admin-back-btn"
              className="inline-flex items-center gap-2 text-[1rem] font-semibold text-[var(--color-ink)] hover:text-[var(--color-gold)] transition-colors cursor-pointer"
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
              </svg>
              <span>Back to Workspace</span>
            </Link>

            <span className="text-[var(--color-border)] hidden sm:inline">|</span>

            <span className="text-[0.8125rem] uppercase tracking-widest text-[var(--color-muted)] font-semibold hidden sm:inline">
              Admin Console
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/admin"
              className="px-4 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] hover:bg-[var(--color-surface-hover)] text-[0.9375rem] font-semibold text-[var(--color-ink)] transition-colors cursor-pointer shadow-2xs"
            >
              Source Library
            </Link>

            <Link
              href="/admin/new"
              className="px-4 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] hover:bg-[var(--color-surface-hover)] text-[0.9375rem] font-semibold text-[var(--color-ink)] transition-colors cursor-pointer shadow-2xs"
            >
              + Add Document
            </Link>

            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[var(--color-gold)] bg-[var(--color-ink)] text-[var(--color-ivory)] text-[0.9375rem] font-semibold tracking-wide shadow-2xs">
              <svg className="w-4 h-4 text-[var(--color-gold)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
              </svg>
              <span>Requests</span>
              {counts.open > 0 && (
                <span className="px-1.5 py-0.2 rounded-full text-xs font-bold bg-[var(--color-gold)] text-white">
                  {counts.open}
                </span>
              )}
            </span>
          </div>
        </div>
      </header>

      {/* ── Main Content Viewport ──────────────────────────────────── */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
        {/* Title Area */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-3">
              <div className="h-0.5 w-6 bg-[var(--color-gold)]" aria-hidden="true" />
              <span className="text-[0.8125rem] font-semibold uppercase tracking-widest text-[var(--color-muted)]">
                Facilitator Escalation Queue
              </span>
            </div>
            <h1 className="font-heading text-3xl sm:text-4xl font-normal text-[var(--color-ink)]">
              Requests Inbox
            </h1>
            <p className="text-[1rem] sm:text-[1.0625rem] text-[var(--color-muted)] max-w-2xl">
              Review user inquiries regarding statutory classification, research assistance, and registry referrals. All submissions are rendered as plain text.
            </p>
          </div>
        </div>

        {/* Toast Notification */}
        {toastMessage && (
          <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-800 dark:text-emerald-300 text-[0.9375rem] font-medium flex items-center justify-between animate-in fade-in duration-150">
            <span>{toastMessage}</span>
            <button
              type="button"
              onClick={() => setToastMessage(null)}
              className="text-emerald-700 hover:text-emerald-900 font-bold ml-2 cursor-pointer"
            >
              ✕
            </button>
          </div>
        )}

        {/* Error Notification */}
        {errorMessage && (
          <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-800 dark:text-red-300 text-[0.9375rem] font-medium flex items-center justify-between animate-in fade-in duration-150">
            <span>{errorMessage}</span>
            <button
              type="button"
              onClick={() => setErrorMessage(null)}
              className="text-red-700 hover:text-red-900 font-bold ml-2 cursor-pointer"
            >
              ✕
            </button>
          </div>
        )}

        {/* Filter Controls: Tabs & Search Input */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--color-border)] pb-4">
          {/* Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            {(
              [
                { id: "open", label: "Open", count: counts.open },
                { id: "in_progress", label: "In progress", count: counts.in_progress },
                { id: "closed", label: "Closed", count: counts.closed },
                { id: "all", label: "All", count: counts.all },
              ] as const
            ).map((tab) => {
              const active = statusFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-[0.9375rem] font-semibold transition-colors cursor-pointer shrink-0 ${
                    active
                      ? "bg-[var(--color-surface)] text-[var(--color-ink)] border border-[var(--color-gold)] shadow-2xs"
                      : "text-[var(--color-muted)] hover:text-[var(--color-ink)] hover:bg-[var(--color-surface)]"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-xs font-bold ${
                      active
                        ? "bg-[var(--color-gold)] text-white"
                        : "bg-[var(--color-ivory)] border border-[var(--color-border)] text-[var(--color-muted)]"
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Search Box */}
          <div className="relative w-full sm:w-72">
            <input
              type="search"
              placeholder="Filter by user, email, question..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-[var(--color-surface)] border border-[var(--color-border)] text-[0.9375rem] text-[var(--color-ink)] placeholder-[var(--color-muted)] focus:outline-hidden focus:border-[var(--color-gold)]"
            />
          </div>
        </div>

        {/* Requests List */}
        {filteredRequests.length === 0 ? (
          <div className="text-center py-16 px-4 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl shadow-2xs space-y-3">
            <p className="text-[1.0625rem] text-[var(--color-muted)]">
              No requests found under &ldquo;{statusFilter}&rdquo; filter.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {filteredRequests.map((req) => {
              const replyValue = replyDrafts[req.id] ?? req.admin_reply ?? "";
              const isSavingThis = savingRequestId === req.id;
              const isUpdatingStatus = actionInProgress === req.id;

              return (
                <article
                  key={req.id}
                  id={`admin-request-${req.id}`}
                  className="p-6 sm:p-7 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-2xs space-y-6"
                >
                  {/* Top Header: User Identity & Action Buttons */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--color-border)]/60 pb-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <span className="font-heading text-lg font-bold text-[var(--color-ink)]">
                          {req.user_name || "Registered User"}
                        </span>
                        {req.user_email && (
                          <span className="text-[0.9375rem] text-[var(--color-muted)]">
                            &lt;{req.user_email}&gt;
                          </span>
                        )}
                      </div>
                      <p className="text-[0.8125rem] text-[var(--color-muted)]">
                        Submitted: {formatDate(req.created_at)}
                      </p>
                    </div>

                    {/* Status Selector & Mark Closed Button */}
                    <div className="flex items-center gap-3 flex-wrap">
                      <div className="flex items-center gap-1.5">
                        <label
                          htmlFor={`status-select-${req.id}`}
                          className="text-xs font-bold uppercase tracking-wider text-[var(--color-muted)]"
                        >
                          Status:
                        </label>
                        <select
                          id={`status-select-${req.id}`}
                          value={req.status}
                          disabled={isUpdatingStatus}
                          onChange={(e) =>
                            handleStatusChange(
                              req.id,
                              e.target.value as FacilitatorRequestStatus
                            )
                          }
                          className="px-3 py-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-ivory)] text-[0.875rem] font-semibold text-[var(--color-ink)] focus:outline-hidden focus:border-[var(--color-gold)] cursor-pointer disabled:opacity-60"
                        >
                          <option value="open">Open</option>
                          <option value="in_progress">In progress</option>
                          <option value="closed">Closed</option>
                        </select>
                      </div>

                      {req.status !== "closed" && (
                        <button
                          type="button"
                          onClick={() => handleMarkClosed(req.id)}
                          disabled={isUpdatingStatus}
                          className="px-3 py-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-ivory)] hover:bg-emerald-500/10 hover:border-emerald-500/40 hover:text-emerald-700 text-[0.875rem] font-semibold text-[var(--color-ink)] transition-colors cursor-pointer disabled:opacity-60"
                        >
                          Mark closed
                        </button>
                      )}
                    </div>
                  </div>

                  {/* User Note (Plain Text) */}
                  <div className="space-y-1">
                    <span className="text-[0.75rem] font-bold uppercase tracking-wider text-[var(--color-gold)] block">
                      User Note:
                    </span>
                    <p className="text-[1rem] sm:text-[1.0625rem] text-[var(--color-ink)] leading-relaxed whitespace-pre-wrap p-3.5 rounded-xl bg-[var(--color-ivory)] border border-[var(--color-border)]">
                      {req.message ? req.message : "(No additional note provided by user)"}
                    </p>
                  </div>

                  {/* Context Snapshot (Question, Answer, Citations - Plain Text) */}
                  <div className="space-y-3 p-4 sm:p-5 rounded-xl border border-[var(--color-border)] bg-[var(--color-ivory)]/50">
                    <span className="text-[0.75rem] font-bold uppercase tracking-wider text-[var(--color-muted)] block">
                      Query Context Snapshot:
                    </span>

                    <div className="space-y-1">
                      <span className="text-xs font-semibold text-[var(--color-gold)] block">
                        Question:
                      </span>
                      <p className="text-[0.9375rem] sm:text-[1rem] text-[var(--color-ink)] font-medium leading-relaxed whitespace-pre-wrap">
                        {req.context?.question}
                      </p>
                    </div>

                    {req.context?.answer && (
                      <div className="space-y-1 pt-2 border-t border-[var(--color-border)]/50">
                        <span className="text-xs font-semibold text-[var(--color-muted)] block">
                          Assistant Answer Shown:
                        </span>
                        <div className="text-[0.9375rem] text-[var(--color-ink)] leading-relaxed whitespace-pre-wrap max-h-56 overflow-y-auto p-3 rounded-lg bg-[var(--color-surface)] border border-[var(--color-border)]">
                          {req.context.answer}
                        </div>
                      </div>
                    )}

                    {req.context?.citations && req.context.citations.length > 0 && (
                      <div className="space-y-1 pt-2 border-t border-[var(--color-border)]/50">
                        <span className="text-xs font-semibold text-[var(--color-muted)] block">
                          Citation Labels:
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {req.context.citations.map((c, idx) => (
                            <span
                              key={idx}
                              className="px-2.5 py-1 rounded-md text-xs font-medium bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-ink)]"
                            >
                              {c.citation_label}
                              {c.section_ref ? `, ${c.section_ref}` : ""}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Reply Form */}
                  <div className="space-y-3 pt-2">
                    <div className="flex items-center justify-between">
                      <label
                        htmlFor={`reply-textarea-${req.id}`}
                        className="text-[0.875rem] font-bold uppercase tracking-wider text-[var(--color-gold)]"
                      >
                        Facilitator Reply:
                      </label>
                      <span className="text-xs text-[var(--color-muted)]">
                        {replyValue.length} / 2000
                      </span>
                    </div>

                    <textarea
                      id={`reply-textarea-${req.id}`}
                      rows={4}
                      maxLength={2000}
                      value={replyValue}
                      onChange={(e) => {
                        const val = e.target.value;
                        setReplyDrafts((prev) => ({ ...prev, [req.id]: val }));
                      }}
                      placeholder="Write guidance, suggested registry links, or statutory advice points for this user..."
                      className="w-full p-3.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-ivory)] text-[1rem] text-[var(--color-ink)] placeholder-[var(--color-muted)] focus:outline-hidden focus:border-[var(--color-gold)] transition-colors shadow-2xs resize-y"
                    />

                    {req.replied_at && (
                      <p className="text-xs text-[var(--color-muted)]">
                        Last replied: {formatDate(req.replied_at)}
                      </p>
                    )}

                    <div className="flex items-center justify-end gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() => handleSaveReply(req.id, false)}
                        disabled={isSavingThis}
                        className="px-5 py-2.5 rounded-xl border border-[var(--color-gold)] bg-[var(--color-surface)] hover:bg-[var(--color-surface-hover)] text-[0.9375rem] font-semibold text-[var(--color-ink)] transition-colors cursor-pointer disabled:opacity-60 shadow-2xs"
                      >
                        {isSavingThis ? "Saving..." : "Save reply"}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleSaveReply(req.id, true)}
                        disabled={isSavingThis}
                        className="px-5 py-2.5 rounded-xl border border-[var(--color-gold)] bg-[var(--color-ink)] hover:bg-[var(--color-gold)] text-[var(--color-ivory)] text-[0.9375rem] font-semibold tracking-wide transition-colors cursor-pointer disabled:opacity-60 shadow-2xs"
                      >
                        {isSavingThis ? "Saving..." : "Save & Close"}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
