export default function AdminLoading() {
  return (
    <div
      className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6 animate-pulse"
      role="status"
      aria-label="Loading admin page"
    >
      {/* Sub-header & action buttons skeleton */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--color-border)]">
        <div className="space-y-2">
          <div className="h-4 w-32 rounded bg-[var(--color-gold)]/30" />
          <div className="h-8 w-56 sm:w-72 rounded-xl bg-[var(--color-border)]/80" />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="h-10 w-full sm:w-36 rounded-xl bg-[var(--color-surface)] border border-[var(--color-border)]" />
          <div className="h-10 w-full sm:w-40 rounded-xl bg-[var(--color-border)]/70" />
        </div>
      </div>

      {/* Filter bar skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="h-11 rounded-xl bg-[var(--color-surface)] border border-[var(--color-border)] sm:col-span-2" />
        <div className="h-11 rounded-xl bg-[var(--color-surface)] border border-[var(--color-border)]" />
      </div>

      {/* List rows skeleton */}
      <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] divide-y divide-[var(--color-border)] overflow-hidden">
        {[0, 1, 2, 3].map((idx) => (
          <div key={idx} className="p-4 sm:p-5 space-y-2.5">
            <div className="flex items-center justify-between gap-3">
              <div className="h-5 w-3/4 sm:w-1/2 rounded bg-[var(--color-border)]/80" />
              <div className="h-6 w-20 rounded-full bg-[var(--color-border)]/60 shrink-0" />
            </div>
            <div className="h-4 w-1/2 sm:w-1/3 rounded bg-[var(--color-border)]/50" />
          </div>
        ))}
      </div>
    </div>
  );
}
