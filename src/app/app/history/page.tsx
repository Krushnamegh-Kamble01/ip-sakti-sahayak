import Link from "next/link";

export const metadata = {
  title: "Research History · IP Sakti Sahayak",
  description: "View and filter your complete legal research and classification history.",
};

export default function HistoryPage() {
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
            d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      </div>

      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--color-surface)] border border-[var(--color-gold)]/50 text-[var(--color-gold)] text-[0.8125rem] font-semibold uppercase tracking-wider mb-4">
        <span className="h-2 w-2 rounded-full bg-[var(--color-gold)] animate-pulse" />
        Coming soon
      </div>

      <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-normal text-[var(--color-ink)] mb-4">
        Research History &amp; Timeline
      </h1>

      <p className="text-[1.0625rem] text-[var(--color-muted)] max-w-xl leading-relaxed mb-8">
        A searchable historical timeline of your past legal inquiries, product classification paths,
        and statutory comparative analyses is currently in development.
      </p>

      <div className="flex items-center gap-4">
        <Link
          href="/app"
          className="px-6 py-3 rounded-xl border border-[var(--color-gold)] bg-[var(--color-surface)] hover:bg-[var(--color-surface-hover)] text-[var(--color-ink)] text-[1rem] font-semibold transition-all shadow-2xs cursor-pointer"
        >
          Return to Chat
        </Link>
        <Link
          href="/app/classify"
          className="px-6 py-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] hover:bg-[var(--color-surface-hover)] text-[var(--color-muted)] hover:text-[var(--color-ink)] text-[1rem] font-medium transition-colors cursor-pointer"
        >
          Classify a Product
        </Link>
      </div>
    </div>
  );
}
