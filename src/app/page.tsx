import GoogleSignInButton from "@/components/GoogleSignInButton";
import ThemeToggle from "@/components/ThemeToggle";

export default function LandingPage() {
  return (
    <main className="min-h-dvh flex flex-col w-full bg-[var(--color-ivory)] text-[var(--color-ink)]">
      {/* ── Minimal header ──────────────────────────────────────────── */}
      <header className="w-full border-b border-[var(--color-border)] bg-[var(--color-ivory)]/90 backdrop-blur-xs sticky top-0 z-20">
        <div className="mx-auto w-full max-w-5xl px-4 sm:px-6 lg:px-8 py-3.5 sm:py-4 flex items-center justify-between">
          <span
            className="font-heading text-xl sm:text-2xl font-bold tracking-tight text-[var(--color-ink)]"
            aria-label="IP Sakti Sahayak wordmark"
          >
            IP Sakti Sahayak
          </span>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <GoogleSignInButton />
          </div>
        </div>
      </header>

      {/* ── Hero ────────────────────────────────────────────────────── */}
      <section className="flex-1 w-full flex items-center justify-center px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        <div className="mx-auto max-w-2xl text-center space-y-8">
          {/* Subtle rule */}
          <div
            className="mx-auto h-px w-12 bg-[var(--color-gold)]"
            aria-hidden="true"
          />

          <h1 className="font-heading text-4xl sm:text-6xl md:text-7xl font-light text-[var(--color-ink)] leading-tight">
            Intellectual&nbsp;Property,
            <br />
            <em className="not-italic font-semibold">simplified.</em>
          </h1>

          <p className="text-[var(--color-muted)] text-base sm:text-lg md:text-xl font-light max-w-lg mx-auto leading-relaxed">
            Research patents, trademarks and copyrights with an intelligent
            companion that speaks plain language.
          </p>

          {/* CTA */}
          <div className="pt-2">
            <GoogleSignInButton />
          </div>

          {/* Fine print */}
          <p className="text-[var(--color-muted)] text-xs sm:text-sm">
            No account needed beyond your existing Google account.
          </p>

          {/* Divider */}
          <div
            className="mx-auto h-px w-12 bg-[var(--color-border)]"
            aria-hidden="true"
          />
        </div>
      </section>

      {/* ── Footer ─────────────────────────────────────────────────── */}
      <footer className="w-full border-t border-[var(--color-border)]">
        <div className="mx-auto w-full max-w-5xl px-4 sm:px-6 lg:px-8 py-4 sm:py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs sm:text-sm text-[var(--color-muted)]">
          <span>© IP-SAKTI Sahayak</span>
          <span>All rights reserved</span>
        </div>
      </footer>
    </main>
  );
}
