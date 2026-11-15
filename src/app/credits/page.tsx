import Link from "next/link";
import ThemeToggle from "@/components/ThemeToggle";
import { LANDING_IMAGE_SLOTS } from "@/content/landingImages";

export const metadata = {
  title: "Credits & Provenance · IP Sakti Sahayak",
  description:
    "Artistic, botanical, and manuscript illustration credits for the IP Sakti Sahayak platform.",
};

export default function CreditsPage() {
  const slotsList = Object.values(LANDING_IMAGE_SLOTS);

  return (
    <div className="min-h-dvh flex flex-col bg-[var(--color-ivory)] text-[var(--color-ink)] font-sans">
      {/* ── Top Header ─────────────────────────────────────────────── */}
      <header className="w-full border-b border-[var(--color-border)] bg-[var(--color-ivory)]/90 backdrop-blur-xs sticky top-0 z-20">
        <div className="mx-auto w-full max-w-5xl px-4 sm:px-6 lg:px-8 py-3.5 sm:py-4 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="font-heading text-xl sm:text-2xl font-bold tracking-tight text-[var(--color-ink)] hover:text-[var(--color-gold)] transition-colors"
          >
            IP Sakti Sahayak
          </Link>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Link
              href="/"
              className="px-4 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] hover:bg-[var(--color-surface-hover)] text-[0.9375rem] font-semibold text-[var(--color-ink)] transition-colors cursor-pointer"
            >
              ← Back to Home
            </Link>
          </div>
        </div>
      </header>

      {/* ── Main Content ───────────────────────────────────────────── */}
      <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-8">
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <div className="h-0.5 w-6 bg-[var(--color-gold)]" aria-hidden="true" />
            <span className="text-[0.8125rem] font-semibold uppercase tracking-widest text-[var(--color-muted)]">
              Artistic Provenance
            </span>
          </div>
          <h1 className="font-heading text-4xl sm:text-5xl font-normal text-[var(--color-ink)]">
            Illustration &amp; Visual Credits
          </h1>
          <p className="text-[1.0625rem] text-[var(--color-muted)] leading-relaxed">
            All botanical plates, manuscript renderings, and historical line illustrations featured
            across the public landing page and research workspace are original vector artworks
            created for IP Sakti Sahayak.
          </p>
        </div>

        {/* Notice Card */}
        <div className="p-6 rounded-2xl bg-[var(--color-surface)] border border-[var(--color-gold)]/40 space-y-2">
          <h2 className="font-heading text-xl font-semibold text-[var(--color-gold)]">
            Open Licensing Notice
          </h2>
          <p className="text-[1rem] text-[var(--color-ink)] leading-relaxed">
            The vector artworks are dedicated under the{" "}
            <strong>Creative Commons CC0 1.0 Universal (Public Domain Dedication)</strong>. You may
            freely reproduce, distribute, and adapt these botanical line illustrations for any
            educational, statutory, or scientific research purpose without copyright restrictions.
          </p>
        </div>

        {/* Slot Directory Table */}
        <div className="space-y-4">
          <h2 className="font-heading text-2xl font-normal text-[var(--color-ink)]">
            Catalog of Illustrated Plates
          </h2>

          <div className="overflow-x-auto rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]">
            <table className="w-full text-left text-[0.9375rem] border-collapse">
              <thead>
                <tr className="border-b border-[var(--color-border)] bg-[var(--color-ivory)]/70 text-[var(--color-muted)] text-[0.75rem] font-bold uppercase tracking-wider">
                  <th className="py-3.5 px-4">Subject</th>
                  <th className="py-3.5 px-4">Taxonomic / Subject Detail</th>
                  <th className="py-3.5 px-4">Licence</th>
                  <th className="py-3.5 px-4">Source</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)] text-[var(--color-ink)]">
                {slotsList.map((slot) => (
                  <tr key={slot.id} className="hover:bg-[var(--color-ivory)]/40 transition-colors">
                    <td className="py-3.5 px-4 font-semibold">{slot.title}</td>
                    <td className="py-3.5 px-4 italic text-[var(--color-muted)] font-serif text-[1rem]">
                      {slot.botanicalName || "Manuscript & Classical Art"}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-[0.75rem] font-medium bg-[var(--color-ivory)] border border-[var(--color-gold)]/40 text-[var(--color-gold)]">
                        CC0 1.0 Public Domain
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-[var(--color-muted)]">{slot.credit}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* ── Footer ─────────────────────────────────────────────────── */}
      <footer className="w-full border-t border-[var(--color-border)] py-6 bg-[var(--color-surface)]">
        <div className="mx-auto w-full max-w-4xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-[var(--color-muted)]">
          <span>© IP-SAKTI Sahayak</span>
          <span>Information, not legal advice.</span>
          <Link href="/" className="hover:text-[var(--color-gold)] transition-colors">
            Return to Landing
          </Link>
        </div>
      </footer>
    </div>
  );
}
