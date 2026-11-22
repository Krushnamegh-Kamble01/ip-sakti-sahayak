"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type {
  EscalationRequest,
  FacilitatorRequestStatus,
} from "@/types/facilitator";

interface MyRequestsViewProps {
  initialRequests: EscalationRequest[];
}

export default function MyRequestsView({
  initialRequests,
}: MyRequestsViewProps) {
  const [requests] = useState<EscalationRequest[]>(initialRequests);
  const [statusFilter, setStatusFilter] = useState<
    "all" | FacilitatorRequestStatus
  >("all");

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

  const filteredRequests = useMemo(() => {
    if (statusFilter === "all") return requests;
    return requests.filter((r) => r.status === statusFilter);
  }, [requests, statusFilter]);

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

  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8 font-sans text-[var(--color-ink)]">
      {/* ── Page Header ─────────────────────────────────────────────── */}
      <div className="space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-3">
            <div className="h-0.5 w-6 bg-[var(--color-gold)]" aria-hidden="true" />
            <span className="text-[0.8125rem] font-semibold uppercase tracking-widest text-[var(--color-muted)]">
              Support &amp; Guidance
            </span>
          </div>

          <Link
            href="/app"
            className="inline-flex items-center gap-1.5 text-[0.9375rem] font-medium text-[var(--color-muted)] hover:text-[var(--color-gold)] transition-colors"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
            </svg>
            <span>Return to Workspace</span>
          </Link>
        </div>

        <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-normal text-[var(--color-ink)]">
          My Requests
        </h1>
        <p className="text-[1.0625rem] text-[var(--color-muted)] max-w-3xl leading-relaxed">
          Track submitted queries sent to our human facilitators, view response guidance, and check official registry recommendations.
        </p>
      </div>

      {/* ── Filter Tabs ─────────────────────────────────────────────── */}
      {requests.length > 0 && (
        <div className="flex items-center gap-2 border-b border-[var(--color-border)] pb-2 overflow-x-auto no-scrollbar">
          {(
            [
              { id: "all", label: "All", count: counts.all },
              { id: "open", label: "Open", count: counts.open },
              { id: "in_progress", label: "In progress", count: counts.in_progress },
              { id: "closed", label: "Closed", count: counts.closed },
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
      )}

      {/* ── Request Cards List or Empty State ───────────────────────── */}
      {requests.length === 0 ? (
        <div className="text-center py-16 px-4 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl shadow-2xs space-y-4">
          <div className="w-14 h-14 mx-auto rounded-full bg-[var(--color-ivory)] border border-[var(--color-gold)]/50 flex items-center justify-center text-[var(--color-gold)]">
            <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
            </svg>
          </div>
          <div className="space-y-1.5 max-w-md mx-auto">
            <h2 className="font-heading text-xl sm:text-2xl font-normal text-[var(--color-ink)]">
              No facilitator requests yet
            </h2>
            <p className="text-[1.0625rem] text-[var(--color-muted)] leading-relaxed">
              When you need human guidance on an answer or need help finding the right registry or legal professional, click &ldquo;Talk to a human facilitator&rdquo; on any assistant response or saved answer.
            </p>
          </div>
          <div className="pt-2">
            <Link
              href="/app"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[var(--color-gold)] bg-[var(--color-surface)] text-[var(--color-ink)] text-[1rem] font-semibold hover:bg-[var(--color-surface-hover)] transition-colors shadow-2xs"
            >
              <span>Go to Workspace</span>
            </Link>
          </div>
        </div>
      ) : filteredRequests.length === 0 ? (
        <div className="text-center py-12 px-4 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl shadow-2xs space-y-3">
          <p className="text-[1.0625rem] text-[var(--color-muted)]">
            No requests with status &ldquo;{statusFilter}&rdquo;.
          </p>
          <button
            type="button"
            onClick={() => setStatusFilter("all")}
            className="text-[0.9375rem] font-semibold text-[var(--color-gold)] hover:underline cursor-pointer"
          >
            Show all requests
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {filteredRequests.map((req) => {
            const hasReply = Boolean(req.admin_reply);
            return (
              <article
                key={req.id}
                id={`request-card-${req.id}`}
                className="p-6 sm:p-7 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-2xs space-y-5"
              >
                {/* Meta Row: Status Badge & Date */}
                <div className="flex items-center justify-between gap-3 flex-wrap border-b border-[var(--color-border)]/60 pb-3.5">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    {/* Status Badge */}
                    {req.status === "open" ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[var(--color-ivory)] border border-[var(--color-gold)] text-[var(--color-gold)]">
                        <span className="h-2 w-2 rounded-full bg-[var(--color-gold)] animate-pulse" />
                        <span>Open</span>
                      </span>
                    ) : req.status === "in_progress" ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-blue-500/10 border border-blue-500/40 text-blue-600 dark:text-blue-400">
                        <span className="h-2 w-2 rounded-full bg-blue-500" />
                        <span>In progress</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-emerald-500/10 border border-emerald-500/40 text-emerald-600 dark:text-emerald-400">
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                        </svg>
                        <span>Closed</span>
                      </span>
                    )}

                    <span className="text-[0.875rem] text-[var(--color-muted)]">
                      Submitted on {formatDate(req.created_at)}
                    </span>
                  </div>

                  {req.chat_id && (
                    <Link
                      href={`/app?c=${req.chat_id}`}
                      className="inline-flex items-center gap-1.5 text-[0.875rem] font-semibold text-[var(--color-muted)] hover:text-[var(--color-gold)] transition-colors"
                      title="Open chat"
                    >
                      <span>Open chat</span>
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
                      </svg>
                    </Link>
                  )}
                </div>

                {/* User's Note */}
                <div className="space-y-1">
                  <span className="text-[0.75rem] font-bold uppercase tracking-wider text-[var(--color-gold)] block">
                    Your note:
                  </span>
                  <p className="text-[1rem] sm:text-[1.0625rem] text-[var(--color-ink)] leading-relaxed whitespace-pre-wrap">
                    {req.message ? req.message : <em className="text-[var(--color-muted)] not-italic">No additional note provided</em>}
                  </p>
                </div>

                {/* Question Section */}
                <div className="space-y-1.5 p-4 rounded-xl bg-[var(--color-ivory)] border border-[var(--color-border)]">
                  <span className="text-[0.75rem] font-bold uppercase tracking-wider text-[var(--color-muted)] block">
                    Question:
                  </span>
                  <p className="font-heading text-lg sm:text-xl font-normal text-[var(--color-ink)] leading-snug whitespace-pre-wrap">
                    {req.context?.question}
                  </p>
                </div>

                {/* Collapsible Question / Answer Details */}
                {req.context?.answer && (
                  <details className="group border border-[var(--color-border)] rounded-xl bg-[var(--color-surface)] overflow-hidden">
                    <summary className="flex items-center justify-between p-3.5 text-[0.9375rem] font-semibold text-[var(--color-muted)] hover:text-[var(--color-ink)] cursor-pointer select-none">
                      <span>View assistant answer &amp; statutory context</span>
                      <svg className="w-4 h-4 group-open:rotate-180 transition-transform text-[var(--color-gold)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                      </svg>
                    </summary>
                    <div className="p-4 pt-1 space-y-3 border-t border-[var(--color-border)]/60 bg-[var(--color-ivory)]/40 text-[0.9375rem] sm:text-[1rem] leading-relaxed text-[var(--color-ink)]">
                      <div className="whitespace-pre-wrap">
                        {req.context.answer}
                      </div>

                      {req.context.citations && req.context.citations.length > 0 && (
                        <div className="pt-2 border-t border-[var(--color-border)]/50 space-y-1.5">
                          <span className="text-xs font-bold uppercase tracking-wider text-[var(--color-muted)] block">
                            Citations:
                          </span>
                          <div className="flex flex-wrap gap-1.5">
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
                  </details>
                )}

                {/* Facilitator Response (when replied) */}
                {hasReply ? (
                  <div className="p-5 sm:p-6 rounded-2xl bg-[var(--color-ivory)] border-2 border-[var(--color-gold)]/60 space-y-3 shadow-2xs">
                    <div className="flex items-center justify-between gap-3 flex-wrap">
                      <div className="flex items-center gap-2.5 text-[var(--color-gold)] font-semibold text-[1.0625rem]">
                        <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.129.166 2.27.293 3.423.379.35.026.67.21.865.501L12 21l2.755-4.133a1.14 1.14 0 01.865-.501 48.172 48.172 0 003.423-.379c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0012 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018z" />
                        </svg>
                        <span>Facilitator Guidance</span>
                      </div>
                      {req.replied_at && (
                        <span className="text-xs sm:text-[0.8125rem] text-[var(--color-muted)]">
                          Replied on {formatDate(req.replied_at)}
                        </span>
                      )}
                    </div>

                    <p className="text-[1rem] sm:text-[1.0625rem] text-[var(--color-ink)] leading-relaxed whitespace-pre-wrap">
                      {req.admin_reply}
                    </p>
                  </div>
                ) : (
                  <div className="p-4 rounded-xl bg-[var(--color-ivory)]/70 border border-[var(--color-border)] flex items-center gap-3 text-[0.9375rem] sm:text-[1rem] text-[var(--color-muted)]">
                    <svg className="w-4 h-4 text-[var(--color-gold)] shrink-0 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                    </svg>
                    <span>
                      A facilitator is reviewing your request. Guidance and registry recommendations will appear here once replied.
                    </span>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
