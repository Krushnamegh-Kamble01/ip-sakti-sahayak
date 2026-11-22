"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { FacilitatorContextSnapshot } from "@/types/facilitator";
import { createEscalationRequestAction } from "@/app/app/requests/actions";

export interface FacilitatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  chatId?: string | null;
  messageId?: string | null;
  context: FacilitatorContextSnapshot;
  userEmail?: string;
  onSuccess?: () => void;
}

export default function FacilitatorModal({
  isOpen,
  onClose,
  chatId,
  messageId,
  context,
  userEmail,
  onSuccess,
}: FacilitatorModalProps) {
  const [note, setNote] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);

  // Reset state when opening/closing
  useEffect(() => {
    if (isOpen) {
      setNote("");
      setErrorMessage(null);
      setIsSubmitted(false);
    }
  }, [isOpen]);

  // Handle escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen && !isSubmitting) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isSubmitting, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      const res = await createEscalationRequestAction({
        chatId: chatId || null,
        messageId: messageId || null,
        message: note,
        context,
      });

      if (!res.success) {
        setErrorMessage(res.error || "Failed to submit request.");
      } else {
        setIsSubmitted(true);
        onSuccess?.();
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "An error occurred";
      setErrorMessage(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[var(--color-overlay)] backdrop-blur-xs animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-labelledby="facilitator-modal-title"
    >
      {/* Click outside backdrop */}
      <div
        className="fixed inset-0"
        aria-hidden="true"
        onClick={() => {
          if (!isSubmitting) onClose();
        }}
      />

      {/* Modal Card / Bottom Sheet */}
      <div
        className="relative w-full sm:max-w-xl bg-[var(--color-surface)] border border-[var(--color-border)] rounded-t-3xl sm:rounded-2xl shadow-xl p-6 sm:p-8 space-y-6 max-h-[92vh] sm:max-h-[88vh] overflow-y-auto font-sans text-[var(--color-ink)] z-10 animate-in slide-in-from-bottom sm:slide-in-from-bottom-0 sm:zoom-in-95 duration-200"
      >
        {/* Mobile pull indicator */}
        <div className="w-12 h-1.5 rounded-full bg-[var(--color-border)] mx-auto -mt-2 mb-2 sm:hidden" />

        {isSubmitted ? (
          /* Success View */
          <div className="space-y-6 py-4 text-center">
            <div className="w-14 h-14 mx-auto rounded-full bg-[var(--color-ivory)] border border-[var(--color-gold)] text-[var(--color-gold)] flex items-center justify-center">
              <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
              </svg>
            </div>

            <div className="space-y-2">
              <h2 className="font-heading text-2xl sm:text-3xl font-semibold text-[var(--color-ink)]">
                Request Submitted
              </h2>
              <p className="text-[1rem] sm:text-[1.0625rem] text-[var(--color-muted)] leading-relaxed max-w-md mx-auto">
                Your request has been received. A human facilitator will review your question and provide guidance.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <Link
                href="/app/requests"
                onClick={onClose}
                className="w-full sm:w-auto px-6 py-3 rounded-xl border border-[var(--color-gold)] bg-[var(--color-ink)] hover:bg-[var(--color-gold)] text-[var(--color-ivory)] text-[1rem] font-semibold transition-colors text-center cursor-pointer shadow-2xs"
              >
                View in My requests
              </Link>
              <button
                type="button"
                onClick={onClose}
                className="w-full sm:w-auto px-6 py-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] hover:bg-[var(--color-surface-hover)] text-[1rem] font-medium text-[var(--color-ink)] transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        ) : (
          /* Form View */
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Header */}
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-[var(--color-gold)]">
                  <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
                  </svg>
                  <span className="text-[0.8125rem] font-semibold uppercase tracking-wider">
                    Facilitator Guidance
                  </span>
                </div>
                <h2
                  id="facilitator-modal-title"
                  className="font-heading text-2xl sm:text-3xl font-normal text-[var(--color-ink)]"
                >
                  Talk to a human facilitator
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                className="p-1.5 rounded-lg text-[var(--color-muted)] hover:text-[var(--color-ink)] hover:bg-[var(--color-ivory)] transition-colors cursor-pointer"
                aria-label="Close dialog"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Explanation Notice */}
            <div className="p-4 rounded-xl bg-[var(--color-ivory)] border border-[var(--color-gold)]/40 text-[1rem] leading-relaxed text-[var(--color-ink)]">
              A facilitator can point you to the right registry or professional. This is guidance, not legal advice, and no response time is guaranteed.
            </div>

            {/* What will be shared */}
            <div className="space-y-2 rounded-xl p-4 bg-[var(--color-surface)] border border-[var(--color-border)]">
              <span className="text-[0.8125rem] font-semibold uppercase tracking-wider text-[var(--color-muted)] block">
                What will be shared
              </span>
              <ul className="text-[0.9375rem] sm:text-[1rem] text-[var(--color-ink)] space-y-1.5 list-disc list-inside">
                <li>Your note</li>
                <li>The question and the answer shown</li>
                <li>Your email ({userEmail || "your account email"})</li>
              </ul>
            </div>

            {/* Optional Note Textarea */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="facilitator-note"
                  className="text-[0.9375rem] sm:text-[1rem] font-semibold text-[var(--color-ink)]"
                >
                  Optional note
                </label>
                <span className="text-xs text-[var(--color-muted)]">
                  {note.length} / 1000
                </span>
              </div>
              <textarea
                id="facilitator-note"
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                maxLength={1000}
                placeholder="Describe what specific clarification or registry direction you are looking for..."
                className="w-full p-3.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-ivory)] text-[var(--color-ink)] placeholder-[var(--color-muted)] text-[1rem] focus:outline-hidden focus:border-[var(--color-gold)] focus:ring-1 focus:ring-[var(--color-gold)] transition-colors shadow-2xs resize-y"
              />
              <p className="text-xs text-[var(--color-muted)] flex items-center gap-1.5">
                <svg className="w-3.5 h-3.5 shrink-0 text-[var(--color-gold)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
                </svg>
                <span>Do not include passwords, ID numbers or other sensitive details.</span>
              </p>
            </div>

            {/* Error Message */}
            {errorMessage && (
              <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 text-[0.9375rem] leading-relaxed">
                {errorMessage}
              </div>
            )}

            {/* Actions */}
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                className="px-5 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] hover:bg-[var(--color-surface-hover)] text-[1rem] font-medium text-[var(--color-muted)] hover:text-[var(--color-ink)] transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl border border-[var(--color-gold)] bg-[var(--color-ink)] hover:bg-[var(--color-gold)] text-[var(--color-ivory)] text-[1rem] font-semibold tracking-wide transition-colors duration-150 shadow-2xs cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <>
                    <svg className="animate-spin h-4 w-4 text-[var(--color-gold)]" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                    </svg>
                    <span>Sending...</span>
                  </>
                ) : (
                  <span>Send</span>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
