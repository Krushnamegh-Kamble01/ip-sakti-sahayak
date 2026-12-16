export default function AppLoading() {
  return (
    <div
      className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8 animate-pulse"
      role="status"
      aria-label="Loading page"
    >
      {/* Header skeleton */}
      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <div className="h-0.5 w-6 bg-[var(--color-gold)]/70 rounded-full" />
          <div className="h-3.5 w-36 rounded bg-[var(--color-border)]/70" />
        </div>
        <div className="h-8 sm:h-10 w-3/4 sm:w-1/2 rounded-xl bg-[var(--color-border)]/80" />
        <div className="h-4 w-full max-w-xl rounded bg-[var(--color-border)]/50" />
      </div>

      {/* Filter / action pills skeleton */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="h-10 w-full sm:w-64 rounded-xl bg-[var(--color-surface)] border border-[var(--color-border)]" />
        <div className="h-10 w-24 rounded-xl bg-[var(--color-surface)] border border-[var(--color-border)]" />
        <div className="h-10 w-28 rounded-xl bg-[var(--color-surface)] border border-[var(--color-border)]" />
      </div>

      {/* Content cards skeleton */}
      <div className="space-y-4">
        {[0, 1, 2].map((idx) => (
          <div
            key={idx}
            className="p-5 sm:p-6 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] space-y-3"
          >
            <div className="flex items-center justify-between gap-4">
              <div className="h-5 w-2/3 sm:w-1/3 rounded bg-[var(--color-border)]/80" />
              <div className="h-5 w-16 rounded-full bg-[var(--color-border)]/60 shrink-0" />
            </div>
            <div className="h-4 w-full rounded bg-[var(--color-border)]/50" />
            <div className="h-4 w-5/6 rounded bg-[var(--color-border)]/40" />
          </div>
        ))}
      </div>
    </div>
  );
}
