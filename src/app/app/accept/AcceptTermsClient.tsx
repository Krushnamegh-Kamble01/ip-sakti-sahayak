"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import ThemeToggle from "@/components/ThemeToggle";
import { signOut } from "@/app/app/actions";
import { acceptTermsAction } from "./actions";

interface AcceptTermsClientProps {
  userEmail: string;
  contactEmail: string;
  legalVersion: string;
}

export default function AcceptTermsClient({
  userEmail,
  contactEmail,
  legalVersion,
}: AcceptTermsClientProps) {
  const [isAgreed, setIsAgreed] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleAgreeAndContinue = () => {
    if (!isAgreed || isPending) return;
    setErrorMessage(null);

    startTransition(async () => {
      try {
        await acceptTermsAction();
      } catch (err: unknown) {
        console.error("Failed to accept terms:", err);
        const msg =
          err instanceof Error
            ? err.message
            : "An unexpected error occurred. Please try again.";
        setErrorMessage(msg);
      }
    });
  };

  return (
    <div className="min-h-dvh flex flex-col w-full bg-[var(--color-ivory)] text-[var(--color-ink)] font-sans selection:bg-[var(--color-gold)]/20">
      {/* ── Top Header ────────────────────────────────────────────────── */}
      <header className="w-full border-b border-[var(--color-border)] bg-[var(--color-ivory)]/95 backdrop-blur-md sticky top-0 z-30">
        <div className="mx-auto w-full max-w-5xl px-4 sm:px-6 h-18 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="flex items-center gap-2.5 group focus:outline-none"
            aria-label="IP-SAKTI Sahayak Home"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--color-surface)] border border-[var(--color-gold)]/50 text-[var(--color-gold)] shadow-2xs group-hover:border-[var(--color-gold)] transition-colors">
              <svg
                className="w-5 h-5 text-[var(--color-gold)]"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.8}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
                <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
              </svg>
            </span>
            <div className="flex flex-col">
              <span className="font-heading text-lg sm:text-xl font-medium tracking-tight text-[var(--color-ink)] group-hover:text-[var(--color-gold)] transition-colors">
                IP-SAKTI Sahayak
              </span>
              <span className="text-[0.6875rem] uppercase tracking-wider text-[var(--color-muted)] font-mono">
                Terms Acceptance
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-4">
            <ThemeToggle />
            <form action={signOut} className="m-0">
              <button
                type="submit"
                id="accept-sign-out-btn"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] hover:bg-[var(--color-surface-hover)] text-[0.9375rem] font-medium text-[var(--color-muted)] hover:text-[var(--color-ink)] transition-colors cursor-pointer"
              >
                <svg
                  className="w-4 h-4 text-[var(--color-muted)]"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75"
                  />
                </svg>
                <span>Sign out</span>
              </button>
            </form>
          </div>
        </div>
      </header>

      {/* ── Main Acceptance Content ───────────────────────────────────── */}
      <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-3xl p-6 sm:p-10 shadow-sm space-y-8">
          {/* Header & Context */}
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <span className="h-2 w-2 rounded-full bg-[var(--color-gold)]" />
              <span className="text-xs uppercase font-bold tracking-widest text-[var(--color-gold)] font-mono">
                One-Time Notice · Version {legalVersion}
              </span>
            </div>
            <h1 className="font-heading text-3xl sm:text-4xl font-normal text-[var(--color-ink)] leading-tight">
              Before you enter the workspace
            </h1>
            <p className="text-[1.0625rem] sm:text-[1.125rem] text-[var(--color-muted)] leading-relaxed">
              Welcome to IP-SAKTI Sahayak. Because you are signed in as{" "}
              <strong className="text-[var(--color-ink)] font-semibold break-all">
                {userEmail}
              </strong>
              , please take a moment to review this short itemised summary of how your personal data is handled and agree to our terms.
            </p>
          </div>

          {/* Error Message */}
          {errorMessage && (
            <div
              role="alert"
              className="p-4 sm:p-5 rounded-2xl border border-red-300 bg-red-50/90 text-red-950 flex items-start gap-3 shadow-2xs"
            >
              <span className="h-2.5 w-2.5 rounded-full bg-red-600 mt-2 shrink-0" aria-hidden="true" />
              <div className="text-[0.9375rem] leading-relaxed">
                <strong className="font-semibold block text-red-950">
                  Could not record acceptance
                </strong>
                <p className="mt-0.5 text-red-900">{errorMessage}</p>
              </div>
            </div>
          )}

          {/* Itemised Notice */}
          <div className="space-y-5">
            {/* 1. What we collect */}
            <div className="p-5 sm:p-6 rounded-2xl border border-[var(--color-border)] bg-[var(--color-ivory)]/70 space-y-2">
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--color-gold)]/15 text-[var(--color-gold)] text-sm font-bold font-mono">
                  1
                </span>
                <h2 className="text-[1.125rem] sm:text-[1.1875rem] font-semibold text-[var(--color-ink)]">
                  What we collect
                </h2>
              </div>
              <ul className="list-disc pl-9 space-y-1.5 text-[1.0625rem] text-[var(--color-muted)] leading-relaxed">
                <li>
                  <strong className="text-[var(--color-ink)] font-medium">Google account info:</strong> your name, email address and profile picture, to create your account and show who is signed in.
                </li>
                <li>
                  <strong className="text-[var(--color-ink)] font-medium">Your chats:</strong> the questions you ask, the answers given, your choice of India or International laws, and statutory citations.
                </li>
                <li>
                  <strong className="text-[var(--color-ink)] font-medium">Saved items:</strong> saved answers, your personal notes, and product classifications so you can access them later.
                </li>
                <li>
                  <strong className="text-[var(--color-ink)] font-medium">Facilitator requests:</strong> your note, the question and answer you share, your email, and our replies, so a human facilitator can respond.
                </li>
                <li>
                  <strong className="text-[var(--color-ink)] font-medium">Technical data:</strong> sign-in session cookie, your light/dark theme preference, and basic security/fault logs.
                </li>
              </ul>
            </div>

            {/* 2. Why we collect it */}
            <div className="p-5 sm:p-6 rounded-2xl border border-[var(--color-border)] bg-[var(--color-ivory)]/70 space-y-2">
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--color-gold)]/15 text-[var(--color-gold)] text-sm font-bold font-mono">
                  2
                </span>
                <h2 className="text-[1.125rem] sm:text-[1.1875rem] font-semibold text-[var(--color-ink)]">
                  Why we collect it
                </h2>
              </div>
              <p className="pl-9 text-[1.0625rem] text-[var(--color-muted)] leading-relaxed">
                To provide statutory legal information, maintain your chat history and saved answers, enforce daily question limits, allow human facilitators to assist you, ensure system security, and fix faults. We do not sell your personal data, and we show no advertising.
              </p>
            </div>

            {/* 3. Who receives it */}
            <div className="p-5 sm:p-6 rounded-2xl border border-[var(--color-border)] bg-[var(--color-ivory)]/70 space-y-2">
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--color-gold)]/15 text-[var(--color-gold)] text-sm font-bold font-mono">
                  3
                </span>
                <h2 className="text-[1.125rem] sm:text-[1.1875rem] font-semibold text-[var(--color-ink)]">
                  Who receives it
                </h2>
              </div>
              <ul className="list-disc pl-9 space-y-1.5 text-[1.0625rem] text-[var(--color-muted)] leading-relaxed">
                <li>
                  <strong className="text-[var(--color-ink)] font-medium">Supabase:</strong> runs our database and authentication.
                </li>
                <li>
                  <strong className="text-[var(--color-ink)] font-medium">Google:</strong> for Google sign-in and the Gemini AI service. To search the library and compose answers, we send Google your question, recent messages from the same chat, and matching statutory passages from the library.
                </li>
                <li>
                  <strong className="text-[var(--color-ink)] font-medium">Vercel:</strong> hosts the website infrastructure.
                </li>
              </ul>
              <p className="pl-9 text-[0.9375rem] text-[var(--color-muted)] pt-1 italic">
                These third-party services handle data under their own terms, and some may process data outside India.
              </p>
            </div>

            {/* 4. Rights and Withdrawing Consent */}
            <div className="p-5 sm:p-6 rounded-2xl border border-[var(--color-border)] bg-[var(--color-ivory)]/70 space-y-2">
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--color-gold)]/15 text-[var(--color-gold)] text-sm font-bold font-mono">
                  4
                </span>
                <h2 className="text-[1.125rem] sm:text-[1.1875rem] font-semibold text-[var(--color-ink)]">
                  How to exercise your rights and withdraw consent
                </h2>
              </div>
              <p className="pl-9 text-[1.0625rem] text-[var(--color-muted)] leading-relaxed">
                You can delete chats at any time (deleted chats stay in Trash for 30 days and are then permanently erased) and remove saved answers. You can ask for a summary of your data, ask us to correct or erase it, make a complaint, or withdraw consent at any time by contacting us at{" "}
                <span className="font-semibold text-[var(--color-ink)] select-all underline decoration-[var(--color-gold)]/60">
                  {contactEmail}
                </span>
                .
              </p>
            </div>
          </div>

          {/* Links to Full Documents */}
          <div className="p-4 sm:p-5 rounded-2xl border border-[var(--color-gold)]/30 bg-[var(--color-ivory)] text-[1.0625rem] text-[var(--color-muted)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <span>
              Review our complete legal documentation at any time:
            </span>
            <div className="flex items-center gap-3 shrink-0 font-medium">
              <Link
                href="/privacy"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--color-gold)] hover:underline inline-flex items-center gap-1"
              >
                <span>Full Privacy Policy</span>
                <span className="text-xs">↗</span>
              </Link>
              <span>•</span>
              <Link
                href="/terms"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--color-gold)] hover:underline inline-flex items-center gap-1"
              >
                <span>Terms of Use</span>
                <span className="text-xs">↗</span>
              </Link>
            </div>
          </div>

          {/* Agreement Checkbox & Action */}
          <div className="pt-4 border-t border-[var(--color-border)] space-y-6">
            <label
              htmlFor="agree-terms-checkbox"
              className="flex items-start gap-3.5 cursor-pointer group select-none"
            >
              <div className="pt-0.5">
                <input
                  type="checkbox"
                  id="agree-terms-checkbox"
                  checked={isAgreed}
                  onChange={(e) => setIsAgreed(e.target.checked)}
                  disabled={isPending}
                  className="h-5 w-5 rounded border border-[var(--color-border)] text-[var(--color-gold)] focus:ring-[var(--color-gold)] focus:ring-offset-0 cursor-pointer accent-[var(--color-gold)]"
                />
              </div>
              <span className="text-[1.0625rem] sm:text-[1.125rem] text-[var(--color-ink)] leading-snug">
                I am 18 or older and I agree to the{" "}
                <Link
                  href="/terms"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[var(--color-gold)] hover:underline"
                  onClick={(e) => e.stopPropagation()}
                >
                  Terms of Use
                </Link>{" "}
                and{" "}
                <Link
                  href="/privacy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[var(--color-gold)] hover:underline"
                  onClick={(e) => e.stopPropagation()}
                >
                  Privacy Policy
                </Link>
                .
              </span>
            </label>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pt-2">
              <button
                type="button"
                id="agree-and-continue-btn"
                onClick={handleAgreeAndContinue}
                disabled={!isAgreed || isPending}
                className="inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-xl border border-[var(--color-gold)] bg-[var(--color-ink)] hover:bg-[var(--color-gold)] text-[var(--color-ivory)] text-[1.0625rem] font-semibold tracking-wide transition-colors duration-150 shadow-sm cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {isPending ? (
                  <>
                    <svg
                      className="animate-spin h-5 w-5 text-[var(--color-gold)]"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      />
                    </svg>
                    <span>Recording acceptance...</span>
                  </>
                ) : (
                  <>
                    <span>Agree and continue</span>
                    <svg
                      className="w-4.5 h-4.5 text-[var(--color-gold)]"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"
                      />
                    </svg>
                  </>
                )}
              </button>

              <form action={signOut} className="m-0 self-center sm:self-auto">
                <button
                  type="submit"
                  className="text-[0.9375rem] text-[var(--color-muted)] hover:text-[var(--color-ink)] hover:underline transition-colors py-2 px-1 cursor-pointer"
                >
                  I do not agree — Sign out
                </button>
              </form>
            </div>
          </div>
        </div>
      </main>

      {/* ── Footer ────────────────────────────────────────────────────── */}
      <footer className="w-full border-t border-[var(--color-border)] py-6 bg-[var(--color-ivory)] mt-auto">
        <div className="mx-auto w-full max-w-5xl px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[0.875rem] text-[var(--color-muted)]">
          <span>© IP-SAKTI Sahayak</span>
          <span>Information, not legal advice.</span>
          <div className="flex items-center gap-3">
            <Link href="/privacy" className="hover:text-[var(--color-gold)] transition-colors">
              Privacy Policy
            </Link>
            <span>•</span>
            <Link href="/terms" className="hover:text-[var(--color-gold)] transition-colors">
              Terms of Use
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
