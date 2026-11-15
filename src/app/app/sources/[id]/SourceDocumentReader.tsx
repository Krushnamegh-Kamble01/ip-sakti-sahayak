"use client";

import { useMemo, useState, useRef } from "react";
import Link from "next/link";
import type { SourceDocument } from "@/types/admin";
import { sortSectionsNaturally } from "@/lib/sectionSort";

export interface DocumentSectionItem {
  id: string;
  section_ref: string;
  content: string;
  created_at?: string;
}

interface SourceDocumentReaderProps {
  document: SourceDocument;
  initialChunks: DocumentSectionItem[];
}

export default function SourceDocumentReader({
  document,
  initialChunks,
}: SourceDocumentReaderProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeSectionId, setActiveSectionId] = useState<string | null>(null);
  const [isMobileJumpOpen, setIsMobileJumpOpen] = useState(false);
  const sectionRefsMap = useRef<Map<string, HTMLElement>>(new Map());

  // 1. Sort sections naturally: Preamble first, 1, 2, 3, 3A, 4... in order, Endnotes last
  const sortedSections = useMemo(() => {
    return sortSectionsNaturally(initialChunks);
  }, [initialChunks]);

  // 2. Filter sections within document based on search query
  const filteredSections = useMemo(() => {
    if (!searchQuery.trim()) {
      return sortedSections;
    }
    const q = searchQuery.toLowerCase().trim();
    return sortedSections.filter((section) => {
      const refMatch = section.section_ref.toLowerCase().includes(q);
      const contentMatch = section.content.toLowerCase().includes(q);
      return refMatch || contentMatch;
    });
  }, [sortedSections, searchQuery]);

  // Scroll to selected section
  const handleJumpToSection = (id: string) => {
    setActiveSectionId(id);
    setIsMobileJumpOpen(false);

    const el =
      typeof window !== "undefined"
        ? window.document.getElementById(`section-${id}`) || sectionRefsMap.current.get(id)
        : sectionRefsMap.current.get(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6 font-sans">
      {/* ── Top Header / Breadcrumbs Bar ─────────────────────────────── */}
      <div className="space-y-4 border-b border-[var(--color-border)] pb-6">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <Link
            href="/app/sources"
            className="inline-flex items-center gap-2 text-[1rem] font-semibold text-[var(--color-ink)] hover:text-[var(--color-gold)] transition-colors cursor-pointer group"
          >
            <svg
              className="h-5 w-5 text-[var(--color-gold)] group-hover:-translate-x-0.5 transition-transform"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
            </svg>
            <span>Back to Source Library</span>
          </Link>

          {document.source_url && (
            <a
              href={document.source_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[var(--color-gold)]/60 bg-[var(--color-surface)] hover:bg-[var(--color-ivory)] text-[0.9375rem] font-semibold text-[var(--color-gold)] transition-all shadow-2xs"
            >
              <span>Open official source</span>
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
              </svg>
            </a>
          )}
        </div>

        {/* Title & Metadata Badges */}
        <div className="space-y-2">
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[0.75rem] font-semibold tracking-wider uppercase bg-[var(--color-surface)] border border-[var(--color-gold)]/40 text-[var(--color-gold)]">
              {document.jurisdiction === "international" ? "International" : "India"}
            </span>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[0.75rem] font-semibold tracking-wider uppercase bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-muted)]">
              {document.doc_type}
            </span>
            {document.version && (
              <span className="text-[0.8125rem] text-[var(--color-muted)] font-medium">
                Version: {document.version}
              </span>
            )}
            <span className="text-[0.8125rem] text-[var(--color-muted)] font-medium">
              • {sortedSections.length} {sortedSections.length === 1 ? "section" : "sections"}
            </span>
          </div>

          <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-normal text-[var(--color-ink)] leading-snug">
            {document.title}
          </h1>

          <p className="text-[1.0625rem] font-medium text-[var(--color-gold)]">
            Citation Reference: {document.citation_label}
          </p>
        </div>
      </div>

      {/* ── Search Within Document & Mobile Jump Bar ─────────────────── */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 sticky top-16 z-20 bg-[var(--color-ivory)]/95 backdrop-blur-md py-3 border-b border-[var(--color-border)]">
        {/* Search input */}
        <div className="relative flex-1 max-w-xl">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[var(--color-muted)]">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <input
            type="text"
            id="document-section-search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search within this statute (e.g. Section 3, biological, patent)..."
            className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-ink)] placeholder-[var(--color-muted)] text-[1rem] focus:outline-none focus:border-[var(--color-gold)] shadow-2xs"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-[var(--color-muted)] hover:text-[var(--color-ink)] cursor-pointer"
              aria-label="Clear search"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>

        {/* Search count info & Mobile jump toggle */}
        <div className="flex items-center justify-between sm:justify-end gap-3 text-[0.875rem] text-[var(--color-muted)] font-medium">
          <span>
            Showing {filteredSections.length} of {sortedSections.length} sections
          </span>

          {/* Mobile Jump Button */}
          <button
            type="button"
            id="mobile-jump-sections-btn"
            onClick={() => setIsMobileJumpOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--color-gold)]/50 bg-[var(--color-surface)] text-[var(--color-gold)] font-semibold text-[0.875rem] cursor-pointer"
          >
            <span>Jump to</span>
            <svg
              className={`w-4 h-4 transition-transform ${isMobileJumpOpen ? "rotate-180" : ""}`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
            </svg>
          </button>
        </div>
      </div>

      {/* ── Mobile Jump Menu Dropdown ─────────────────────────────────── */}
      {isMobileJumpOpen && (
        <div className="lg:hidden p-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] max-h-72 overflow-y-auto space-y-1 shadow-lg">
          <span className="text-[0.75rem] font-bold uppercase tracking-wider text-[var(--color-muted)] px-2 block mb-1">
            Jump to section:
          </span>
          {filteredSections.map((sec) => (
            <button
              key={sec.id}
              type="button"
              onClick={() => handleJumpToSection(sec.id)}
              className="w-full text-left px-3 py-2 rounded-lg text-[0.9375rem] text-[var(--color-ink)] hover:bg-[var(--color-ivory)] hover:text-[var(--color-gold)] transition-colors truncate block"
            >
              {sec.section_ref}
            </button>
          ))}
        </div>
      )}

      {/* ── Main Two-Column Reading Layout ───────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* ── Desktop Left Sticky Navigation: Jump-to-section List ─────── */}
        <aside
          className="hidden lg:block lg:col-span-4 sticky top-36 max-h-[calc(100vh-10rem)] overflow-y-auto pr-2 space-y-1.5 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3.5 shadow-2xs"
          aria-label="Table of sections"
        >
          <div className="px-2 py-1.5 border-b border-[var(--color-border)] mb-2 flex items-center justify-between">
            <span className="text-[0.8125rem] font-bold uppercase tracking-wider text-[var(--color-gold)]">
              Jump to Section
            </span>
            <span className="text-[0.75rem] text-[var(--color-muted)]">
              {filteredSections.length} available
            </span>
          </div>

          <nav className="space-y-1" aria-label="Section index">
            {filteredSections.map((sec) => {
              const isActive = activeSectionId === sec.id;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => handleJumpToSection(sec.id)}
                  className={`
                    w-full text-left px-3 py-2 rounded-xl text-[0.9375rem] font-medium transition-colors cursor-pointer truncate block
                    ${
                      isActive
                        ? "bg-[var(--color-ivory)] text-[var(--color-gold)] font-semibold border border-[var(--color-gold)]/40 shadow-2xs"
                        : "text-[var(--color-muted)] hover:text-[var(--color-ink)] hover:bg-[var(--color-ivory)]"
                    }
                  `}
                  title={sec.section_ref}
                >
                  {sec.section_ref}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* ── Main Reading Content Pane ──────────────────────────────── */}
        <main className="lg:col-span-8 space-y-8" role="feed">
          {filteredSections.length === 0 ? (
            <div className="p-12 text-center rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] space-y-3">
              <p className="text-[1.125rem] font-medium text-[var(--color-ink)]">
                No sections matched &quot;{searchQuery}&quot;
              </p>
              <p className="text-[0.9375rem] text-[var(--color-muted)]">
                Try searching for another section number or legal keyword.
              </p>
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-[0.9375rem] font-semibold text-[var(--color-gold)] hover:underline cursor-pointer"
              >
                Clear search filter
              </button>
            </div>
          ) : (
            filteredSections.map((sec, idx) => {
              const isPreamble = sec.section_ref.toLowerCase().includes("preamble");
              const isEndnotes =
                sec.section_ref.toLowerCase().includes("endnote") ||
                sec.section_ref.toLowerCase().includes("footnote");

              return (
                <article
                  key={sec.id}
                  id={`section-${sec.id}`}
                  ref={(node) => {
                    if (node) sectionRefsMap.current.set(sec.id, node);
                    else sectionRefsMap.current.delete(sec.id);
                  }}
                  className={`
                    p-6 sm:p-8 rounded-2xl border bg-[var(--color-surface)] shadow-2xs transition-colors space-y-4 scroll-mt-36
                    ${
                      activeSectionId === sec.id
                        ? "border-[var(--color-gold)] ring-1 ring-[var(--color-gold)]/50"
                        : "border-[var(--color-border)]"
                    }
                  `}
                >
                  {/* Section Reference Header */}
                  <div className="flex items-start justify-between gap-4 border-b border-[var(--color-border)]/70 pb-3.5">
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[0.75rem] font-bold uppercase tracking-wider text-[var(--color-gold)]">
                          {isPreamble
                            ? "Statutory Preamble"
                            : isEndnotes
                            ? "Statutory Endnotes"
                            : `Provision #${idx + 1}`}
                        </span>
                      </div>
                      <h2 className="font-heading text-2xl sm:text-3xl font-semibold text-[var(--color-ink)] leading-snug">
                        {sec.section_ref}
                      </h2>
                    </div>

                    {/* Quick Link/ID Indicator */}
                    <button
                      type="button"
                      onClick={() => handleJumpToSection(sec.id)}
                      className="text-[var(--color-muted)] hover:text-[var(--color-gold)] text-xs font-mono p-1 rounded transition-colors shrink-0"
                      title="Link to this provision"
                    >
                      §
                    </button>
                  </div>

                  {/* Section Full Content */}
                  <div className="font-serif text-[1.0625rem] sm:text-[1.125rem] leading-[1.8] text-[var(--color-ink)] whitespace-pre-wrap select-text">
                    {sec.content}
                  </div>
                </article>
              );
            })
          )}
        </main>
      </div>
    </div>
  );
}
