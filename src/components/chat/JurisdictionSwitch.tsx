"use client";

import type { Jurisdiction } from "@/types/chat";

interface JurisdictionSwitchProps {
  value: Jurisdiction;
  onChange: (val: Jurisdiction) => void;
  disabled?: boolean;
}

export default function JurisdictionSwitch({
  value,
  onChange,
  disabled = false,
}: JurisdictionSwitchProps) {
  const isIndia = value?.toLowerCase() === "india";
  const isIntl = value?.toLowerCase() === "international";

  return (
    <div
      role="region"
      aria-label="Legal Jurisdiction Selection"
      className="flex w-full sm:inline-flex sm:w-auto items-center gap-1 p-1 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] shadow-2xs shrink-0 max-w-full"
    >
      <span className="text-[0.75rem] font-semibold uppercase tracking-wider text-[var(--color-muted)] px-2 select-none hidden md:inline-block">
        Jurisdiction:
      </span>

      <button
        type="button"
        id="jurisdiction-india-btn"
        disabled={disabled}
        onClick={() => onChange("india")}
        aria-pressed={isIndia}
        className={`
          relative flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 min-h-[40px] sm:min-h-0 px-3 sm:px-3.5 py-2 sm:py-1.5 text-[0.9375rem] font-medium rounded-full
          transition-all duration-150 cursor-pointer select-none leading-none whitespace-nowrap
          ${
            isIndia
              ? "bg-[var(--color-ivory)] text-[var(--color-ink)] border border-[var(--color-gold)] font-semibold shadow-2xs"
              : "text-[var(--color-muted)] hover:text-[var(--color-ink)] border border-transparent"
          }
          disabled:opacity-50 disabled:cursor-not-allowed
        `}
      >
        <span
          className={`h-2 w-2 rounded-full transition-colors duration-150 shrink-0 ${
            isIndia
              ? "bg-[var(--color-gold)]"
              : "bg-transparent border border-[var(--color-muted)]"
          }`}
          aria-hidden="true"
        />
        <span>India</span>
      </button>

      <button
        type="button"
        id="jurisdiction-intl-btn"
        disabled={disabled}
        onClick={() => onChange("international")}
        aria-pressed={isIntl}
        className={`
          relative flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 min-h-[40px] sm:min-h-0 px-3 sm:px-3.5 py-2 sm:py-1.5 text-[0.9375rem] font-medium rounded-full
          transition-all duration-150 cursor-pointer select-none leading-none whitespace-nowrap
          ${
            isIntl
              ? "bg-[var(--color-ivory)] text-[var(--color-ink)] border border-[var(--color-gold)] font-semibold shadow-2xs"
              : "text-[var(--color-muted)] hover:text-[var(--color-ink)] border border-transparent"
          }
          disabled:opacity-50 disabled:cursor-not-allowed
        `}
      >
        <span
          className={`h-2 w-2 rounded-full transition-colors duration-150 shrink-0 ${
            isIntl
              ? "bg-[var(--color-gold)]"
              : "bg-transparent border border-[var(--color-muted)]"
          }`}
          aria-hidden="true"
        />
        <span>International</span>
      </button>
    </div>
  );
}
