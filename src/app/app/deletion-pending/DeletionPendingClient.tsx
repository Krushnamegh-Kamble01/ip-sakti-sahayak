"use client";

import { useState } from "react";
import { cancelAccountDeletionAction } from "./actions";
import { signOut } from "@/app/app/actions";

interface DeletionPendingClientProps {
  userEmail: string;
  scheduledDateLabel: string;
}

export default function DeletionPendingClient({
  userEmail,
  scheduledDateLabel,
}: DeletionPendingClientProps) {
  const [isCancelling, setIsCancelling] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleCancelDeletion = async () => {
    if (isCancelling) return;
    setIsCancelling(true);
    setErrorMsg(null);

    try {
      const res = await cancelAccountDeletionAction();
      if (res?.error) {
        setErrorMsg(res.error);
        setIsCancelling(false);
      }
    } catch (err: unknown) {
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
      setIsCancelling(false);
    }
  };

  return (
    <main className="min-h-dvh w-full flex flex-col items-center justify-center px-4 py-8 sm:px-6 bg-[var(--color-ivory)] text-[var(--color-ink)] font-sans">
      <div className="w-full max-w-lg rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 sm:p-8 shadow-md space-y-6">
        {/* Brand */}
        <div className="flex items-center gap-2.5">
          <div className="h-2.5 w-2.5 rounded-full bg-[var(--color-gold)]" />
          <span className="font-heading text-lg font-bold tracking-tight text-[var(--color-ink)]">
            IP Sakti Sahayak
          </span>
        </div>

        {/* Notice */}
        <div className="space-y-3">
          <h1 className="font-heading text-2xl sm:text-3xl font-semibold text-[var(--color-error-text)] leading-snug">
            Your account is scheduled for deletion on {scheduledDateLabel}
          </h1>
          <p className="text-[1rem] sm:text-[1.0625rem] leading-relaxed text-[var(--color-ink)]">
            Account <strong className="break-all">{userEmail}</strong> is currently pending permanent deletion. On <strong>{scheduledDateLabel}</strong>, your profile, chats, saved answers, and classifications will be permanently removed.
          </p>
          <p className="text-[1rem] leading-relaxed text-[var(--color-muted)]">
            To continue using IP Sakti Sahayak, cancel the deletion request below or sign out.
          </p>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="p-3.5 rounded-xl border border-[var(--color-error-border)] bg-[var(--color-error-bg)] text-[var(--color-error-text)] text-[0.9375rem]"
          >
            {errorMsg}
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            type="button"
            id="cancel-account-deletion-btn"
            disabled={isCancelling}
            onClick={handleCancelDeletion}
            className="w-full sm:flex-1 px-5 py-3 rounded-xl border border-[var(--color-gold)] bg-[var(--color-ink)] hover:bg-[var(--color-gold)] text-[var(--color-ivory)] text-[1rem] font-semibold transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isCancelling ? "Restoring account..." : "Cancel deletion"}
          </button>

          <form action={signOut} className="w-full sm:w-auto m-0">
            <button
              type="submit"
              id="deletion-pending-signout-btn"
              disabled={isCancelling}
              className="w-full sm:w-auto px-5 py-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-ivory)] hover:bg-[var(--color-surface-hover)] text-[var(--color-ink)] text-[1rem] font-semibold transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Sign out
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
