import Link from "next/link";

export const metadata = {
  title: "Herbs & Botanicals · IP Sakti Sahayak",
  description:
    "Ayurvedic and herbal species monographs, taxonomic references, and geographic indicators.",
};

export default function HerbsPage() {
  return (
    <div className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 py-12 sm:py-16 flex flex-col items-center justify-center text-center">
      <div className="p-4 rounded-2xl bg-[var(--color-surface)] border border-[var(--color-border)] shadow-2xs mb-6 text-[var(--color-gold)]">
        <svg
          className="w-10 h-10"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={1.8}
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 017.843 4.582M12 3a8.997 8.997 0 00-7.843 4.582m15.686 0A11.953 11.953 0 0112 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0121 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0112 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 013 12c0-.778.099-1.533.284-2.253"
          />
        </svg>
      </div>

      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--color-surface)] border border-[var(--color-gold)]/50 text-[var(--color-gold)] text-[0.8125rem] font-semibold uppercase tracking-wider mb-4">
        <span className="h-2 w-2 rounded-full bg-[var(--color-gold)] animate-pulse" />
        Coming soon
      </div>

      <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-normal text-[var(--color-ink)] mb-4">
        Herbs &amp; Botanicals Index
      </h1>

      <p className="text-[1.0625rem] text-[var(--color-muted)] max-w-xl leading-relaxed mb-8">
        We are building a comprehensive botanical and Ayurvedic monograph index, featuring
        classical formulation ingredients, botanical classifications, and geographic indications.
      </p>

      <div className="flex items-center gap-4">
        <Link
          href="/app"
          className="px-6 py-3 rounded-xl border border-[var(--color-gold)] bg-[var(--color-surface)] hover:bg-[var(--color-surface-hover)] text-[var(--color-ink)] text-[1rem] font-semibold transition-all shadow-2xs cursor-pointer"
        >
          Return to Chat
        </Link>
        <Link
          href="/app/sources"
          className="px-6 py-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] hover:bg-[var(--color-surface-hover)] text-[var(--color-muted)] hover:text-[var(--color-ink)] text-[1rem] font-medium transition-colors cursor-pointer"
        >
          Browse Sources
        </Link>
      </div>
    </div>
  );
}
