"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { SourceDocument } from "@/types/admin";
import { DOCUMENT_TYPES } from "@/types/admin";

interface SourcesLibraryViewProps {
  initialDocuments: SourceDocument[];
}

export default function SourcesLibraryView({
  initialDocuments,
}: SourcesLibraryViewProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"india" | "international">("india");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState<string>("all");

  // Document counts per tab
  const counts = useMemo(() => {
    let india = 0;
    let international = 0;
    for (const doc of initialDocuments) {
      if (doc.jurisdiction === "international") {
        international++;
      } else {
        india++;
      }
    }
    return { india, international };
  }, [initialDocuments]);

  // Filter documents
  const filteredDocuments = useMemo(() => {
    return initialDocuments.filter((doc) => {
      // 1. Tab check
      if (doc.jurisdiction !== activeTab) {
        return false;
      }

      // 2. Document type filter
      if (selectedType !== "all" && doc.doc_type !== selectedType) {
        return false;
      }

      // 3. Search query check
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim();
        const titleMatch = doc.title.toLowerCase().includes(query);
        const citationMatch = doc.citation_label.toLowerCase().includes(query);
        const versionMatch = doc.version?.toLowerCase().includes(query) ?? false;
        if (!titleMatch && !citationMatch && !versionMatch) {
          return false;
        }
      }

      return true;
    });
  }, [initialDocuments, activeTab, selectedType, searchQuery]);

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8 font-sans">
      {/* ── Page Header ─────────────────────────────────────────────── */}
      <div className="space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-3">
            <div className="h-0.5 w-6 bg-[var(--color-gold)]" aria-hidden="true" />
            <span className="text-[0.8125rem] font-semibold uppercase tracking-widest text-[var(--color-muted)]">
              Statutory Reference Library
            </span>
          </div>
          <Link
            href="/app/registries"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--color-gold)] hover:underline"
          >
            <span>Where to file</span>
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
            </svg>
          </Link>
        </div>
        <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-normal text-[var(--color-ink)]">
          Source Documents
        </h1>
        <p className="text-[1.0625rem] text-[var(--color-muted)] max-w-3xl leading-relaxed">
          Authoritative statutory acts, rules, treaties, and regulatory guidelines indexed in IP
          Sakti Sahayak. Select any document to read its full section text in natural order.
        </p>
      </div>

      {/* ── Tabs & Filter Controls ──────────────────────────────────── */}
      <div className="space-y-5">
        {/* Jurisdiction Tabs */}
        <div className="flex items-center gap-3 border-b border-[var(--color-border)] pb-2 overflow-x-auto">
          <button
            type="button"
            id="sources-tab-india"
            onClick={() => setActiveTab("india")}
            className={`
              inline-flex items-center gap-2.5 px-5 py-2.5 rounded-xl text-[1rem] font-semibold transition-all cursor-pointer whitespace-nowrap
              ${
                activeTab === "india"
                  ? "bg-[var(--color-surface)] border-2 border-[var(--color-gold)] text-[var(--color-gold)] shadow-2xs"
                  : "text-[var(--color-muted)] hover:text-[var(--color-ink)] hover:bg-[var(--color-surface)]/60 border-2 border-transparent"
              }
            `}
          >
            <span>🇮🇳 Indian Statutes &amp; Rules</span>
            <span
              className={`
                px-2 py-0.5 rounded-full text-[0.75rem] font-bold
                ${
                  activeTab === "india"
                    ? "bg-[var(--color-gold)] text-[var(--color-ivory)]"
                    : "bg-[var(--color-border)] text-[var(--color-muted)]"
                }
              `}
            >
              {counts.india}
            </span>
          </button>

          <button
            type="button"
            id="sources-tab-international"
            onClick={() => setActiveTab("international")}
            className={`
              inline-flex items-center gap-2.5 px-5 py-2.5 rounded-xl text-[1rem] font-semibold transition-all cursor-pointer whitespace-nowrap
              ${
                activeTab === "international"
                  ? "bg-[var(--color-surface)] border-2 border-[var(--color-gold)] text-[var(--color-gold)] shadow-2xs"
                  : "text-[var(--color-muted)] hover:text-[var(--color-ink)] hover:bg-[var(--color-surface)]/60 border-2 border-transparent"
              }
            `}
          >
            <span>🌐 International Treaties &amp; Agreements</span>
            <span
              className={`
                px-2 py-0.5 rounded-full text-[0.75rem] font-bold
                ${
                  activeTab === "international"
                    ? "bg-[var(--color-gold)] text-[var(--color-ivory)]"
                    : "bg-[var(--color-border)] text-[var(--color-muted)]"
                }
              `}
            >
              {counts.international}
            </span>
          </button>
        </div>

        {/* Search & Document Type Filter Bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3.5">
          {/* Search Box */}
          <div className="relative flex-1 max-w-lg">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[var(--color-muted)]">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <input
              type="text"
              id="sources-search-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by title, citation label, or version..."
              className="w-full pl-10 pr-10 py-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-ink)] placeholder-[var(--color-muted)] text-[1rem] focus:outline-none focus:border-[var(--color-gold)] focus:ring-1 focus:ring-[var(--color-gold)] shadow-2xs"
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

          {/* Document Type Dropdown */}
          <div className="flex items-center gap-2">
            <label
              htmlFor="sources-type-select"
              className="text-[0.9375rem] font-medium text-[var(--color-muted)] shrink-0 hidden md:inline"
            >
              Document Type:
            </label>
            <select
              id="sources-type-select"
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="px-4 py-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-ink)] text-[1rem] font-medium focus:outline-none focus:border-[var(--color-gold)] shadow-2xs cursor-pointer"
            >
              <option value="all">All Document Types</option>
              {DOCUMENT_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* ── Document Cards Grid ──────────────────────────────────────── */}
      {filteredDocuments.length === 0 ? (
        <div className="p-12 text-center rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] space-y-3">
          <p className="text-[1.125rem] font-medium text-[var(--color-ink)]">
            No source documents found.
          </p>
          <p className="text-[0.9375rem] text-[var(--color-muted)]">
            {searchQuery || selectedType !== "all"
              ? "Try adjusting your search terms or document type filter."
              : `There are currently no active ${activeTab === "india" ? "Indian" : "international"} documents indexed.`}
          </p>
          {(searchQuery || selectedType !== "all") && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSelectedType("all");
              }}
              className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-[0.9375rem] font-semibold text-[var(--color-gold)] hover:underline cursor-pointer"
            >
              Reset filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDocuments.map((doc) => {
            const sectionCount = doc.chunk_count ?? 0;

            return (
              <div
                key={doc.id}
                id={`doc-card-${doc.id}`}
                onClick={() => router.push(`/app/sources/${doc.id}`)}
                className="group relative flex flex-col justify-between p-6 rounded-2xl border border-[var(--color-border)] hover:border-[var(--color-gold)] bg-[var(--color-surface)] hover:bg-[var(--color-surface-hover)] transition-all duration-200 shadow-2xs hover:shadow-md cursor-pointer"
              >
                {/* Top badges row */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[0.75rem] font-semibold tracking-wider uppercase bg-[var(--color-ivory)] border border-[var(--color-gold)]/40 text-[var(--color-gold)]">
                      {doc.doc_type}
                    </span>

                    <span className="text-[0.8125rem] font-medium text-[var(--color-muted)]">
                      {sectionCount} {sectionCount === 1 ? "section" : "sections"}
                    </span>
                  </div>

                  {/* Document Title */}
                  <div className="space-y-1.5">
                    <h2 className="font-heading text-xl sm:text-2xl font-bold text-[var(--color-ink)] group-hover:text-[var(--color-gold)] transition-colors leading-snug">
                      {doc.title}
                    </h2>
                    <p className="text-[0.9375rem] font-medium text-[var(--color-muted)]">
                      {doc.citation_label}
                    </p>
                  </div>

                  {/* Version details if present */}
                  {doc.version && (
                    <div className="flex items-center gap-2 text-[0.8125rem] text-[var(--color-muted)]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-border)]" />
                      <span>Version: {doc.version}</span>
                    </div>
                  )}
                </div>

                {/* Bottom Action Row */}
                <div className="pt-6 mt-6 border-t border-[var(--color-border)]/70 flex items-center justify-between gap-3">
                  <Link
                    href={`/app/sources/${doc.id}`}
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex items-center gap-1.5 text-[0.9375rem] font-semibold text-[var(--color-gold)] hover:underline"
                  >
                    <span>Read sections</span>
                    <svg className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                    </svg>
                  </Link>

                  {doc.source_url && (
                    <a
                      href={doc.source_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1 text-[0.8125rem] font-medium text-[var(--color-muted)] hover:text-[var(--color-ink)] transition-colors"
                      title="Open official source website in a new tab"
                    >
                      <span>Official source</span>
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
                      </svg>
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
