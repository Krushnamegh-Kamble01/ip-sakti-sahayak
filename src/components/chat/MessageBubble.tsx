"use client";

import type { CitationItem, Message } from "@/types/chat";
import { formatJurisdiction } from "@/types/chat";

interface MessageBubbleProps {
  message: Message;
  onSelectCitation?: (citation: CitationItem) => void;
  isSaved?: boolean;
  onToggleSave?: (messageId: string) => void;
  isSavingBookmark?: boolean;
  onOpenFacilitator?: (message: Message) => void;
}

export default function MessageBubble({
  message,
  onSelectCitation,
  isSaved = false,
  onToggleSave,
  isSavingBookmark = false,
  onOpenFacilitator,
}: MessageBubbleProps) {
  const isUser = message.role === "user";
  const jurisdictionLabel = formatJurisdiction(message.jurisdiction);

  // Format time if available
  const formattedTime = message.created_at
    ? new Date(message.created_at).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";

  if (isUser) {
    return (
      <div className="w-full flex justify-end">
        <div className="max-w-[88%] sm:max-w-xl md:max-w-2xl bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl rounded-tr-xs p-4 sm:p-5 shadow-2xs">
          {/* Header row with user indicator, tag, and time */}
          <div className="flex items-center justify-between gap-3 mb-2.5">
            <span className="font-semibold text-[0.9375rem] text-[var(--color-ink)]">
              You
            </span>
            <div className="flex items-center gap-2">
              <span
                id={`msg-tag-${message.id}`}
                className="inline-flex items-center px-2 py-0.5 rounded-full text-[0.75rem] font-semibold tracking-wider uppercase bg-[var(--color-ivory)] border border-[var(--color-gold)]/40 text-[var(--color-ink)]"
              >
                {jurisdictionLabel}
              </span>
              {formattedTime && (
                <span className="text-[0.75rem] text-[var(--color-muted)] font-normal">
                  {formattedTime}
                </span>
              )}
            </div>
          </div>

          {/* Content: 17px with line-height about 1.65 */}
          <div className="text-[1.0625rem] leading-[1.65] text-[var(--color-ink)] whitespace-pre-wrap break-words">
            {message.content}
          </div>
        </div>
      </div>
    );
  }

  // Assistant bubble
  const citations = Array.isArray(message.citations)
    ? (message.citations as CitationItem[])
    : [];

  const confidenceStr =
    typeof message.confidence === "string"
      ? message.confidence.toLowerCase()
      : null;

  return (
    <div className="w-full flex justify-start">
      <div className="max-w-[94%] sm:max-w-2xl md:max-w-3xl w-full bg-[var(--color-ivory)] border border-[var(--color-border)] border-l-3 border-l-[var(--color-gold)] rounded-2xl rounded-tl-xs p-4 sm:p-5 shadow-2xs">
        {/* Header row with assistant identity, tag, and time */}
        <div className="flex items-center justify-between gap-3 mb-2.5">
          <div className="flex items-center gap-2">
            <span className="font-heading font-semibold text-[0.9375rem] tracking-tight text-[var(--color-ink)]">
              IP Sakti Sahayak
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span
              id={`msg-tag-${message.id}`}
              className="inline-flex items-center px-2 py-0.5 rounded-full text-[0.75rem] font-semibold tracking-wider uppercase bg-[var(--color-surface)] border border-[var(--color-gold)]/50 text-[var(--color-ink)]"
            >
              {jurisdictionLabel}
            </span>
            {formattedTime && (
              <span className="text-[0.75rem] text-[var(--color-muted)] font-normal">
                {formattedTime}
              </span>
            )}
          </div>
        </div>

        {/* Assistant Content: 17px with line-height about 1.65 */}
        <div className="text-[1.0625rem] leading-[1.65] text-[var(--color-ink)] whitespace-pre-wrap break-words">
          {message.content}
        </div>

        {/* ── Citation Chips & Confidence Row ──────────────────────────── */}
        {citations.length > 0 && (
          <div
            data-slot="citations-and-confidence-row"
            className="mt-3.5 pt-3 border-t border-[var(--color-border)]/60 flex flex-wrap items-center justify-between gap-2.5"
          >
            {/* Citation chips list */}
            <div
              data-slot="citation-chips-container"
              className="flex flex-wrap items-center gap-2"
            >
              {citations.map((c, index) => {
                const label = `${c.citation_label}${
                  c.section_ref ? `, ${c.section_ref}` : ""
                }`;

                return (
                  <button
                    key={`${c.chunk_id || index}-${c.section_ref}`}
                    type="button"
                    onClick={() => onSelectCitation?.(c)}
                    className="group inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--color-surface)] border border-[var(--color-border)] hover:border-[var(--color-gold)] hover:bg-[var(--color-surface-hover)] text-xs font-medium text-[var(--color-ink)] transition-all duration-150 cursor-pointer shadow-2xs"
                    title="Click to view full statutory citation and official passage"
                  >
                    <svg
                      className="w-3.5 h-3.5 text-[var(--color-gold)] group-hover:scale-110 transition-transform shrink-0"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25"
                      />
                    </svg>
                    <span className="truncate max-w-[240px] sm:max-w-[320px]">
                      {label}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Confidence Label with Indicator Dot - only shown when at least one citation */}
            {confidenceStr && (
              <div
                data-slot="confidence-label-container"
                className="flex items-center gap-1.5 text-xs text-[var(--color-muted)] font-medium shrink-0 ml-auto select-none"
              >
                {confidenceStr === "high" ? (
                  <>
                    <span
                      className="h-2 w-2 rounded-full bg-[var(--color-confidence-high-dot)] ring-2 ring-[var(--color-confidence-high-dot)]/20"
                      aria-hidden="true"
                    />
                    <span className="text-[var(--color-confidence-high-text)] font-semibold">
                      High confidence
                    </span>
                  </>
                ) : confidenceStr === "medium" ? (
                  <>
                    <span
                      className="h-2 w-2 rounded-full bg-[var(--color-confidence-medium-dot)] ring-2 ring-[var(--color-confidence-medium-dot)]/20"
                      aria-hidden="true"
                    />
                    <span className="text-[var(--color-confidence-medium-text)] font-semibold">
                      Medium confidence
                    </span>
                  </>
                ) : (
                  <>
                    <span
                      className="h-2 w-2 rounded-full bg-[var(--color-confidence-low-dot)] ring-2 ring-[var(--color-confidence-low-dot)]/20"
                      aria-hidden="true"
                    />
                    <span className="text-[var(--color-confidence-low-text)] font-medium">
                      Low confidence
                    </span>
                  </>
                )}
              </div>
            )}
          </div>
        )}

        {/* ── Footer Actions: Bookmark & Facilitator Buttons ───────────── */}
        {message.id && !message.id.startsWith("temp-") && (
          <div className="mt-3 pt-2.5 border-t border-[var(--color-border)]/50 flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              id={`bookmark-btn-${message.id}`}
              onClick={() => onToggleSave?.(message.id)}
              disabled={isSavingBookmark}
              className={`
                inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[0.8125rem] font-medium transition-all duration-150 cursor-pointer
                focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-gold)] disabled:opacity-60 disabled:cursor-not-allowed
                ${
                  isSaved
                    ? "bg-[var(--color-gold)]/15 text-[var(--color-gold)] font-semibold border border-[var(--color-gold)]/50 shadow-2xs"
                    : "text-[var(--color-muted)] hover:text-[var(--color-ink)] hover:bg-[var(--color-surface)] border border-transparent hover:border-[var(--color-border)]"
                }
              `}
              title={isSaved ? "Saved to your library (click to unsave)" : "Bookmark this answer"}
              aria-label={isSaved ? "Remove from saved answers" : "Save this answer"}
            >
              <svg
                className={`w-4 h-4 transition-transform ${isSaved ? "fill-[var(--color-gold)] text-[var(--color-gold)]" : "text-current"}`}
                fill={isSaved ? "currentColor" : "none"}
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.8}
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M17.593 3.322c1.1.128 1.907 1.077 1.907 2.185V21L12 17.25 4.5 21V5.507c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0111.186 0z"
                />
              </svg>
              <span>{isSaved ? "Saved" : "Save answer"}</span>
            </button>

            {onOpenFacilitator && (
              <button
                type="button"
                id={`facilitator-btn-${message.id}`}
                onClick={() => onOpenFacilitator(message)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[0.8125rem] sm:text-[0.875rem] font-medium text-[var(--color-muted)] hover:text-[var(--color-gold)] hover:bg-[var(--color-surface)] border border-transparent hover:border-[var(--color-border)] transition-colors cursor-pointer"
                title="Talk to a human facilitator about this answer"
              >
                <svg
                  className="w-4 h-4 text-[var(--color-gold)]"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={1.8}
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"
                  />
                </svg>
                <span>Talk to a human facilitator</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
