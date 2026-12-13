"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { requestAccountDeletionAction } from "./actions";

interface AccountClientProps {
  user: {
    name: string;
    email: string;
    avatar: string | null;
    isAdmin: boolean;
  };
}

export default function AccountClient({ user }: AccountClientProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const initials = (user.name || "User")
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isDialogOpen && !isSubmitting) {
        setIsDialogOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isDialogOpen, isSubmitting]);

  const handleConfirmDelete = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      const result = await requestAccountDeletionAction();
      if (result?.error) {
        setErrorMsg(result.error);
        setIsSubmitting(false);
      }
    } catch (err: unknown) {
      // Next.js redirect() throws a special NEXT_REDIRECT error — allow redirects to proceed
      if (
        err &&
        typeof err === "object" &&
        "digest" in err &&
        typeof (err as { digest?: unknown }).digest === "string" &&
        (err as { digest: string }).digest.startsWith("NEXT_REDIRECT")
      ) {
        throw err;
      }
      setErrorMsg("Something went wrong. Please try again.");
      setIsSubmitting(false);
    }
  };

  return (
    <main className="flex-1 w-full max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <div className="flex items-center gap-3">
          <div className="h-0.5 w-6 bg-[var(--color-gold)]" aria-hidden="true" />
          <span className="text-[0.8125rem] font-semibold uppercase tracking-widest text-[var(--color-muted)]">
            Account Settings
          </span>
        </div>
        <h1 className="font-heading text-3xl sm:text-4xl font-semibold text-[var(--color-ink)]">
          Your Account
        </h1>
        <p className="text-[1rem] text-[var(--color-muted)] leading-relaxed">
          Manage your signed-in Google profile, review legal policies, or manage account deletion.
        </p>
      </div>

      {/* Profile Summary Card */}
      <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 sm:p-6 shadow-2xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full ring-2 ring-[var(--color-gold)]/50 bg-[var(--color-ivory)] border border-[var(--color-border)]">
            {user.avatar ? (
              <Image
                src={user.avatar}
                alt={`${user.name}'s avatar`}
                fill
                sizes="64px"
                className="object-cover"
                referrerPolicy="no-referrer"
              />
            ) : (
              <span className="flex h-full w-full items-center justify-center bg-[var(--color-gold)] text-white text-lg font-semibold select-none">
                {initials}
              </span>
            )}
          </div>

          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-[1.25rem] font-semibold text-[var(--color-ink)] break-words">
                {user.name}
              </h2>
              {user.isAdmin && (
                <span className="inline-block px-2.5 py-0.5 rounded-full text-[0.75rem] font-semibold uppercase tracking-wider bg-[var(--color-ivory)] border border-[var(--color-gold)]/40 text-[var(--color-gold)]">
                  Administrator
                </span>
              )}
            </div>
            <p className="text-[1rem] text-[var(--color-muted)] break-all">
              {user.email}
            </p>
            <p className="text-[0.875rem] text-[var(--color-muted)]">
              Signed in with Google
            </p>
          </div>
        </div>

        {/* Helpful links */}
        <div className="pt-4 border-t border-[var(--color-border)] flex flex-wrap gap-3">
          <Link
            href="/app/requests"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-ivory)] hover:border-[var(--color-gold)] text-[0.9375rem] font-medium text-[var(--color-ink)] transition-colors"
          >
            <span>My requests</span>
          </Link>
          <Link
            href="/privacy"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-ivory)] hover:border-[var(--color-gold)] text-[0.9375rem] font-medium text-[var(--color-ink)] transition-colors"
          >
            <span>Privacy Policy</span>
          </Link>
          <Link
            href="/terms"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-ivory)] hover:border-[var(--color-gold)] text-[0.9375rem] font-medium text-[var(--color-ink)] transition-colors"
          >
            <span>Terms of Use</span>
          </Link>
        </div>
      </section>

      {/* Delete My Account Section (Hidden for Admin) */}
      {!user.isAdmin && (
        <section className="rounded-2xl border border-[var(--color-error-border)] bg-[var(--color-surface)] p-5 sm:p-6 shadow-2xs space-y-4">
          <div className="space-y-1.5">
            <h2 className="font-heading text-xl sm:text-2xl font-semibold text-[var(--color-error-text)]">
              Delete Account
            </h2>
            <p className="text-[1rem] text-[var(--color-ink)] leading-relaxed">
              Request permanent deletion of your IP Sakti Sahayak account. Your chats, saved answers, and product classifications are held for a 30-day grace period before being permanently erased. Signing back in within 30 days lets you cancel deletion.
            </p>
          </div>

          <div>
            <button
              type="button"
              id="open-delete-account-dialog-btn"
              onClick={() => {
                setErrorMsg(null);
                setIsDialogOpen(true);
              }}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-[var(--color-error-border)] bg-[var(--color-error-bg)] hover:opacity-90 text-[var(--color-error-text)] text-[1rem] font-semibold transition-opacity cursor-pointer"
            >
              Delete my account
            </button>
          </div>
        </section>
      )}

      {/* Confirmation Dialog */}
      {isDialogOpen && !user.isAdmin && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[var(--color-overlay)] backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-account-dialog-title"
          onClick={() => {
            if (!isSubmitting) setIsDialogOpen(false);
          }}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 sm:p-6 shadow-2xl space-y-4 text-[var(--color-ink)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-2">
              <h3
                id="delete-account-dialog-title"
                className="font-heading text-xl sm:text-2xl font-semibold text-[var(--color-error-text)]"
              >
                Delete your account?
              </h3>
              <p className="text-[1rem] leading-relaxed text-[var(--color-ink)]">
                All your <strong>chats, saved answers, and classifications</strong> will be permanently deleted after <strong>30 days</strong>.
              </p>
              <p className="text-[1rem] leading-relaxed text-[var(--color-muted)]">
                You will be signed out immediately. If you change your mind, logging in again within 30 days cancels the deletion.
              </p>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="p-3.5 rounded-xl border border-[var(--color-error-border)] bg-[var(--color-error-bg)] text-[var(--color-error-text)] text-[0.9375rem] leading-snug"
              >
                {errorMsg}
              </div>
            )}

            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-2">
              <button
                type="button"
                id="cancel-delete-dialog-btn"
                disabled={isSubmitting}
                onClick={() => setIsDialogOpen(false)}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-ivory)] hover:bg-[var(--color-surface-hover)] text-[1rem] font-semibold text-[var(--color-ink)] transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Cancel
              </button>
              <button
                type="button"
                id="confirm-delete-account-btn"
                disabled={isSubmitting}
                onClick={handleConfirmDelete}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-[var(--color-error-border)] bg-red-700 hover:bg-red-800 text-white text-[1rem] font-semibold transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? "Scheduling deletion..." : "Yes, delete my account"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
