"use client";

import type { Message } from "@/types/chat";
import { formatJurisdiction } from "@/types/chat";

interface MessageBubbleProps {
  message: Message;
}

export default function MessageBubble({ message }: MessageBubbleProps) {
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
  return (
    <div className="w-full flex justify-start">
      <div className="max-w-[94%] sm:max-w-2xl md:max-w-3xl w-full bg-[var(--color-ivory)] border border-[var(--color-border)] border-l-2 border-l-[var(--color-gold)] rounded-2xl rounded-tl-xs p-4 sm:p-5 shadow-2xs">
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

        {/* ── Compact row reserved for citation chips and confidence label ── */}
        <div
          data-slot="citations-and-confidence-row"
          className="mt-2.5 pt-1.5 border-t border-[var(--color-border)]/50 flex flex-wrap items-center justify-between gap-2 min-h-0 text-[0.75rem]"
        >
          {/* Reserved container for citation chips */}
          <div
            data-slot="citation-chips-container"
            className="flex flex-wrap items-center gap-1.5 empty:hidden"
          >
            {/* Citation chips will be connected and populated in a later step */}
          </div>

          {/* Reserved container for confidence label */}
          <div
            data-slot="confidence-label-container"
            className="text-right text-[0.75rem] text-[var(--color-muted)] empty:hidden flex items-center"
          >
            {/* Confidence metric will be connected and populated in a later step */}
          </div>
        </div>
      </div>
    </div>
  );
}
