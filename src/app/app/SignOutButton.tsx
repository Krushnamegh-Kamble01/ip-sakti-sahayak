"use client";

import { signOut } from "./actions";

export default function SignOutButton() {
  return (
    <form action={signOut} className="m-0 shrink-0 inline-flex items-center">
      <button
        id="sign-out-btn"
        type="submit"
        className="
          inline-flex items-center gap-2
          border border-[var(--color-border)]
          bg-[var(--color-surface)] text-[var(--color-ink)]
          px-3.5 py-1.5 sm:px-4 sm:py-2
          text-xs sm:text-sm font-semibold tracking-wide
          rounded-lg
          transition-all duration-200
          hover:bg-[var(--color-ivory)] hover:border-[var(--color-gold)] hover:text-[var(--color-gold)]
          focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-gold)]
          cursor-pointer shadow-xs select-none
        "
        aria-label="Sign out of your account"
      >
        <svg
          className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={1.8}
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l3 3m0 0l-3 3m3-3H2.25"
          />
        </svg>
        <span>Sign out</span>
      </button>
    </form>
  );
}
