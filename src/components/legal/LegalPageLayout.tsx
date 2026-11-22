"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import ThemeToggle from "@/components/ThemeToggle";
import type { LegalSectionItem } from "@/content/legal";

interface LegalPageLayoutProps {
  title: string;
  lastUpdated: string;
  sections: LegalSectionItem[];
  otherPage: {
    label: string;
    href: string;
  };
  missingConfigKeys?: string[];
  isAdmin?: boolean;
}

export default function LegalPageLayout({
  title,
  lastUpdated,
  sections,
  otherPage,
  missingConfigKeys = [],
  isAdmin = false,
}: LegalPageLayoutProps) {
  const [activeSectionId, setActiveSectionId] = useState<string>(
    sections[0]?.id || "section-1"
  );

  // Active section tracking via IntersectionObserver
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSectionId(entry.target.id);
            break;
          }
        }
      },
      {
        rootMargin: "-20% 0px -70% 0px",
        threshold: 0,
      }
    );

    for (const section of sections) {
      const el = document.getElementById(section.id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, [sections]);

  const scrollToSection = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (el) {
      const prefersReduced =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollIntoView({
        behavior: prefersReduced ? "auto" : "smooth",
        block: "start",
      });
      setActiveSectionId(id);
      window.history.replaceState(null, "", `#${id}`);
    }
  };

  return (
    <div className="min-h-dvh flex flex-col w-full bg-[var(--color-ivory)] text-[var(--color-ink)] font-sans selection:bg-[var(--color-gold)]/20">
      {/* ── Public Simple Header ─────────────────────────────────────── */}
      <header className="w-full border-b border-[var(--color-border)] bg-[var(--color-ivory)]/95 backdrop-blur-md sticky top-0 z-30">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 sm:gap-6 min-w-0">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-[0.9375rem] sm:text-[1rem] font-medium text-[var(--color-muted)] hover:text-[var(--color-gold)] transition-colors shrink-0"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
              </svg>
              <span>Back</span>
            </Link>

            <span className="text-[var(--color-border)]" aria-hidden="true">
              |
            </span>

            <Link
              href="/"
              className="flex items-center gap-2.5 group focus:outline-none truncate"
              aria-label="IP Sakti Sahayak home"
            >
              <div className="h-2 w-2 rounded-full bg-[var(--color-gold)] shrink-0" />
              <span className="font-heading text-xl sm:text-2xl font-bold tracking-tight text-[var(--color-ink)] truncate">
                IP Sakti Sahayak
              </span>
            </Link>
          </div>

          <div className="flex items-center gap-3 sm:gap-4 shrink-0">
            <Link
              href={otherPage.href}
              className="text-[0.9375rem] sm:text-[1rem] font-semibold text-[var(--color-muted)] hover:text-[var(--color-gold)] transition-colors"
            >
              {otherPage.label}
            </Link>
            <div className="h-4 w-px bg-[var(--color-border)]" aria-hidden="true" />
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* ── Page Main Content Container ──────────────────────────────── */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
        {/* Admin-only configuration banner */}
        {isAdmin && missingConfigKeys.length > 0 && (
          <div
            id="admin-legal-config-banner"
            className="p-5 rounded-2xl bg-amber-500/10 border-2 border-amber-500/50 text-amber-900 dark:text-amber-200 space-y-2 shadow-2xs"
          >
            <div className="flex items-center gap-2 font-bold text-[0.9375rem] uppercase tracking-wider text-amber-700 dark:text-amber-300">
              <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
              </svg>
              <span>Admin Notice: Empty Configuration Keys</span>
            </div>
            <p className="text-[1rem] leading-relaxed">
              The following fields in <code className="px-1.5 py-0.5 rounded bg-black/10 dark:bg-white/10 font-mono text-sm">src/content/legalConfig.ts</code> are currently empty and rendered as <strong>[to be added]</strong> on this page: {missingConfigKeys.join(", ")}.
            </p>
          </div>
        )}

        {/* Header Title Area */}
        <div className="space-y-3 pb-6 border-b border-[var(--color-border)]">
          <div className="flex items-center gap-3">
            <div className="h-0.5 w-6 bg-[var(--color-gold)]" aria-hidden="true" />
            <span className="text-[0.8125rem] font-semibold uppercase tracking-widest text-[var(--color-muted)]">
              Statutory Disclosure
            </span>
          </div>
          <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-normal text-[var(--color-ink)]">
            {title}
          </h1>
          <p className="text-[1rem] sm:text-[1.0625rem] text-[var(--color-muted)]">
            Last updated: {lastUpdated}
          </p>
        </div>

        {/* Mobile Accordion "On this page" */}
        <details className="lg:hidden p-4 rounded-xl bg-[var(--color-surface)] border border-[var(--color-border)] shadow-2xs group">
          <summary className="flex items-center justify-between font-semibold text-[1rem] text-[var(--color-ink)] cursor-pointer select-none">
            <span className="flex items-center gap-2">
              <span className="text-xs uppercase tracking-wider text-[var(--color-gold)] font-bold">
                Index:
              </span>
              <span>On this page ({sections.length} sections)</span>
            </span>
            <svg className="w-4 h-4 text-[var(--color-gold)] group-open:rotate-180 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
            </svg>
          </summary>
          <nav className="pt-3 mt-3 border-t border-[var(--color-border)]/60 grid grid-cols-1 sm:grid-cols-2 gap-2">
            {sections.map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                onClick={(e) => scrollToSection(e, s.id)}
                className="text-[0.9375rem] text-[var(--color-muted)] hover:text-[var(--color-gold)] py-1 truncate"
              >
                {s.fullTitle}
              </a>
            ))}
          </nav>
        </details>

        {/* Desktop Grid Layout: Main reading column + Sticky Index */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Main Column: Legal Sections */}
          <div className="lg:col-span-8 space-y-10 max-w-3xl">
            {sections.map((s) => (
              <section
                key={s.id}
                id={s.id}
                className="scroll-mt-28 space-y-3 pt-6 border-t border-[var(--color-border)]/60 first:border-t-0 first:pt-0"
              >
                <h2 className="font-heading text-xl sm:text-2xl font-semibold text-[var(--color-ink)]">
                  {s.fullTitle}
                </h2>
                <p className="text-[1.0625rem] sm:text-[1.125rem] text-[var(--color-ink)] leading-[1.75] font-sans whitespace-pre-wrap">
                  {s.text}
                </p>
              </section>
            ))}
          </div>

          {/* Right Column: Sticky "On this page" Navigator */}
          <aside className="hidden lg:block lg:col-span-4 sticky top-28 space-y-3 p-5 rounded-2xl bg-[var(--color-surface)] border border-[var(--color-border)] shadow-2xs max-h-[calc(100vh-9rem)] overflow-y-auto">
            <div className="flex items-center gap-2 pb-2 border-b border-[var(--color-border)]">
              <span className="h-2 w-2 rounded-full bg-[var(--color-gold)]" />
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--color-muted)]">
                On this page
              </span>
            </div>

            <nav className="space-y-1">
              {sections.map((s) => {
                const isActive = activeSectionId === s.id;
                return (
                  <a
                    key={s.id}
                    href={`#${s.id}`}
                    onClick={(e) => scrollToSection(e, s.id)}
                    className={`block px-3 py-1.5 rounded-lg text-[0.9375rem] transition-colors leading-snug ${
                      isActive
                        ? "bg-[var(--color-ivory)] text-[var(--color-gold)] font-semibold border-l-2 border-l-[var(--color-gold)]"
                        : "text-[var(--color-muted)] hover:text-[var(--color-ink)] hover:bg-[var(--color-ivory)]/50"
                    }`}
                  >
                    {s.fullTitle}
                  </a>
                );
              })}
            </nav>
          </aside>
        </div>
      </main>

      {/* ── Footer ──────────────────────────────────────────────────── */}
      <footer className="w-full border-t border-[var(--color-border)] py-8 bg-[var(--color-ivory)] mt-16">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[0.9375rem] text-[var(--color-muted)]">
          <span>© IP-SAKTI Sahayak</span>
          <span>Information, not legal advice.</span>
          <div className="flex items-center gap-4">
            <Link href="/privacy" className="hover:text-[var(--color-gold)] transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-[var(--color-gold)] transition-colors">
              Terms of Use
            </Link>
            <Link href="/" className="hover:text-[var(--color-gold)] transition-colors">
              Home
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
