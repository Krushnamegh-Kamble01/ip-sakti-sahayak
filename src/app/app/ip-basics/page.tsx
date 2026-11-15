import Link from "next/link";

export const metadata = {
  title: "IP Basics · IP Sakti Sahayak",
  description:
    "Essential guidance on Patents, Trademarks, TKDL, and Biodiversity Access regulations in India.",
};

export default function IpBasicsPage() {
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
            d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25"
          />
        </svg>
      </div>

      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--color-surface)] border border-[var(--color-gold)]/50 text-[var(--color-gold)] text-[0.8125rem] font-semibold uppercase tracking-wider mb-4">
        <span className="h-2 w-2 rounded-full bg-[var(--color-gold)] animate-pulse" />
        Coming soon
      </div>

      <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-normal text-[var(--color-ink)] mb-4">
        Intellectual Property Basics
      </h1>

      <p className="text-[1.0625rem] text-[var(--color-muted)] max-w-xl leading-relaxed mb-8">
        An educational primer designed to guide practitioners and researchers through Section 3(p)
        exclusions, Traditional Knowledge Digital Library (TKDL) priors, trademark classes 3 &amp; 5,
        and National Biodiversity Authority (NBA) approval mandates.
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
          View Statutes
        </Link>
      </div>
    </div>
  );
}
