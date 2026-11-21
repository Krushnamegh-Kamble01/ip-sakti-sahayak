"use client";

import { useState } from "react";
import Link from "next/link";
import { REGISTRIES_DATA } from "@/content/registries";

export default function RegistriesView() {
  const [activeTab, setActiveTab] = useState<"india" | "international">("india");

  const currentEntries =
    activeTab === "india" ? REGISTRIES_DATA.india : REGISTRIES_DATA.international;

  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8 font-sans text-[var(--color-ink)]">
      {/* ── Page Header ─────────────────────────────────────────────── */}
      <div className="space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-3">
            <div className="h-0.5 w-6 bg-[var(--color-gold)]" aria-hidden="true" />
            <span className="text-[0.8125rem] font-semibold uppercase tracking-widest text-[var(--color-muted)]">
              Official Directories &amp; Portals
            </span>
          </div>

          <div className="flex items-center gap-4 text-sm font-medium">
            <Link
              href="/app/sources"
              className="inline-flex items-center gap-1.5 text-[var(--color-muted)] hover:text-[var(--color-gold)] transition-colors"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
              </svg>
              <span>Back to Sources</span>
            </Link>
          </div>
        </div>

        <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-normal text-[var(--color-ink)]">
          Registries and Forms
        </h1>
        <p className="text-[1rem] sm:text-[1.0625rem] text-[var(--color-muted)] max-w-3xl leading-relaxed">
          Official statutory bodies, registries, and administrative portals for filing applications,
          checking registers, and verifying compliance across Indian and International jurisdictions.
        </p>
      </div>

      {/* ── Top Notice ──────────────────────────────────────────────── */}
      <div className="p-4 sm:p-5 rounded-2xl bg-[var(--color-surface)] border border-[var(--color-gold)]/50 shadow-2xs flex items-start gap-3.5">
        <div className="p-2 rounded-xl bg-[var(--color-ivory)] text-[var(--color-gold)] shrink-0 border border-[var(--color-gold)]/30 mt-0.5">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z" />
          </svg>
        </div>
        <div className="space-y-1.5 min-w-0 flex-1">
          <p className="text-[1rem] sm:text-[1.0625rem] font-semibold text-[var(--color-ink)] leading-relaxed">
            Pointers to official sites. Sahayak does not file anything for you.
          </p>
          <p className="text-[1rem] text-[var(--color-muted)] leading-relaxed">
            Some government sites show security warnings or time out at times. If one does, try the alternate link or come back later. Do not enter personal details on a site your browser marks as not secure.
          </p>
        </div>
      </div>

      {/* ── Jurisdiction Tabs ────────────────────────────────────────── */}
      <div className="space-y-6">
        <div className="flex items-center gap-3 border-b border-[var(--color-border)] pb-2 overflow-x-auto">
          <button
            type="button"
            id="registries-tab-india"
            onClick={() => setActiveTab("india")}
            className={`
              inline-flex items-center gap-2.5 px-5 py-2.5 rounded-xl text-[1rem] font-semibold transition-all cursor-pointer whitespace-nowrap
              ${
                activeTab === "india"
                  ? "bg-[var(--color-surface)] border-2 border-[var(--color-gold)] text-[var(--color-gold)] shadow-2xs"
                  : "text-[var(--color-muted)] hover:text-[var(--color-ink)] hover:bg-[var(--color-surface)]/60 border-2 border-transparent"
              }
            `}
            aria-selected={activeTab === "india"}
            role="tab"
          >
            <span>🇮🇳 India</span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-[var(--color-ivory)] border border-[var(--color-border)] font-semibold">
              {REGISTRIES_DATA.india.length}
            </span>
          </button>
          <button
            type="button"
            id="registries-tab-international"
            onClick={() => setActiveTab("international")}
            className={`
              inline-flex items-center gap-2.5 px-5 py-2.5 rounded-xl text-[1rem] font-semibold transition-all cursor-pointer whitespace-nowrap
              ${
                activeTab === "international"
                  ? "bg-[var(--color-surface)] border-2 border-[var(--color-gold)] text-[var(--color-gold)] shadow-2xs"
                  : "text-[var(--color-muted)] hover:text-[var(--color-ink)] hover:bg-[var(--color-surface)]/60 border-2 border-transparent"
              }
            `}
            aria-selected={activeTab === "international"}
            role="tab"
          >
            <span>🌐 International</span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-[var(--color-ivory)] border border-[var(--color-border)] font-semibold">
              {REGISTRIES_DATA.international.length}
            </span>
          </button>
        </div>

        {/* ── Cards List ─────────────────────────────────────────────── */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
          {currentEntries.map((entry) => (
            <article
              key={entry.id}
              id={`registry-card-${entry.id}`}
              className="p-6 sm:p-7 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-2xs flex flex-col justify-between gap-5 hover:border-[var(--color-gold)]/60 transition-colors"
            >
              {/* Card Header: Name, Display URL, and Open Site action */}
              <div className="space-y-3.5">
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div className="space-y-1 min-w-0 flex-1">
                    <h2 className="font-heading text-xl sm:text-2xl font-semibold text-[var(--color-ink)] leading-snug">
                      {entry.name}
                    </h2>
                    <span className="text-[0.9375rem] text-[var(--color-muted)] font-mono block">
                      {entry.displayUrl}
                    </span>
                  </div>

                  <a
                    href={entry.websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-ivory)] hover:border-[var(--color-gold)] text-[1rem] font-semibold text-[var(--color-ink)] hover:text-[var(--color-gold)] transition-colors shadow-2xs shrink-0 cursor-pointer"
                    title={`Open ${entry.name} official website in a new tab`}
                  >
                    <span>Open site</span>
                    <svg
                      className="w-4 h-4 text-[var(--color-gold)] shrink-0"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25"
                      />
                    </svg>
                  </a>
                </div>

                {/* "Use it for" description */}
                <div className="space-y-1 pt-0.5">
                  <span className="text-[0.8125rem] font-bold uppercase tracking-wider text-[var(--color-gold)] block">
                    Use it for:
                  </span>
                  <p className="text-[1rem] sm:text-[1.0625rem] text-[var(--color-ink)] leading-relaxed">
                    {entry.useItFor}
                  </p>
                </div>

                {/* Optional Alternate Links */}
                {entry.alternateLinks && entry.alternateLinks.length > 0 && (
                  <div className="space-y-2 pt-1">
                    {entry.alternateLinks.map((alt, idx) => (
                      <div
                        key={idx}
                        className="p-3.5 rounded-xl bg-[var(--color-ivory)] border border-[var(--color-border)] flex items-start sm:items-center justify-between gap-3 flex-wrap"
                      >
                        <div className="space-y-0.5 min-w-0 flex-1">
                          <span className="text-[0.75rem] font-bold uppercase tracking-wider text-[var(--color-gold)] block">
                            Alternate link:
                          </span>
                          <span className="text-[1rem] text-[var(--color-ink)] font-medium leading-snug block">
                            {alt.label}
                          </span>
                        </div>
                        <a
                          href={alt.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] hover:border-[var(--color-gold)] text-[1rem] font-semibold text-[var(--color-gold)] hover:underline shrink-0 shadow-2xs transition-colors"
                          title={`Open ${alt.label} in a new tab`}
                        >
                          <span>Open alternate</span>
                          <svg
                            className="w-4 h-4 text-[var(--color-gold)] shrink-0"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth={2}
                            aria-hidden="true"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25"
                            />
                          </svg>
                        </a>
                      </div>
                    ))}
                  </div>
                )}

                {/* Extra note if present (e.g. AYUSH State Licensing note) */}
                {entry.extraNote && (
                  <div className="p-3.5 rounded-xl bg-[var(--color-ivory)] border border-[var(--color-border)] flex items-start gap-2.5">
                    <svg
                      className="w-5 h-5 text-[var(--color-gold)] shrink-0 mt-0.5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z"
                      />
                    </svg>
                    <p className="text-[1rem] text-[var(--color-ink)] leading-relaxed">
                      {entry.extraNote}
                    </p>
                  </div>
                )}
              </div>

              {/* Card Footer: Standard Fee & Form Note */}
              <div className="pt-3 border-t border-[var(--color-border)]/60 flex items-center gap-2 text-[1rem] text-[var(--color-muted)]">
                <svg
                  className="w-4 h-4 text-[var(--color-muted)] shrink-0"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={1.8}
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z"
                  />
                </svg>
                <span>Check the site for the current forms and fees.</span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
