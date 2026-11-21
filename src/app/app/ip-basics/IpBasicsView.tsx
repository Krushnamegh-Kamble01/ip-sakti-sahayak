"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { IP_BASICS_DATA, type IpTopicItem } from "@/content/ipBasics";

export interface GlossaryTerm {
  id?: string;
  term: string;
  definition: string;
  category?: string | null;
}

interface IpBasicsViewProps {
  initialGlossaryTerms: GlossaryTerm[];
}

export default function IpBasicsView({ initialGlossaryTerms }: IpBasicsViewProps) {
  // Tabs: 'india' or 'international'
  const [activeTab, setActiveTab] = useState<"india" | "international">("india");

  // Track expanded card IDs
  const [expandedCards, setExpandedCards] = useState<Record<string, boolean>>({
    patents: true, // open first by default for quick discovery
    trips: true,
  });

  // Glossary search & filter
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  const currentTopics = useMemo(() => {
    return activeTab === "india" ? IP_BASICS_DATA.india : IP_BASICS_DATA.international;
  }, [activeTab]);

  const toggleCard = (id: string) => {
    setExpandedCards((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const expandAll = () => {
    const allExpanded: Record<string, boolean> = {};
    currentTopics.forEach((t) => {
      allExpanded[t.id] = true;
    });
    setExpandedCards((prev) => ({ ...prev, ...allExpanded }));
  };

  const collapseAll = () => {
    const allCollapsed: Record<string, boolean> = {};
    currentTopics.forEach((t) => {
      allCollapsed[t.id] = false;
    });
    setExpandedCards((prev) => ({ ...prev, ...allCollapsed }));
  };

  // Derive available categories from glossary terms
  const categories = useMemo(() => {
    const cats = new Set<string>();
    initialGlossaryTerms.forEach((item) => {
      if (item.category && item.category.trim()) {
        cats.add(item.category.trim());
      }
    });
    return ["All", ...Array.from(cats).sort()];
  }, [initialGlossaryTerms]);

  // Filtered & sorted glossary terms
  const filteredGlossary = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return initialGlossaryTerms
      .filter((item) => {
        const matchesCategory =
          selectedCategory === "All" ||
          (item.category && item.category.trim().toLowerCase() === selectedCategory.toLowerCase());
        if (!matchesCategory) return false;

        if (!query) return true;
        const matchesTerm = item.term.toLowerCase().includes(query);
        const matchesDef = item.definition.toLowerCase().includes(query);
        return matchesTerm || matchesDef;
      })
      .sort((a, b) => a.term.localeCompare(b.term, undefined, { sensitivity: "base" }));
  }, [initialGlossaryTerms, searchQuery, selectedCategory]);

  // Group terms alphabetically by first letter
  const groupedGlossary = useMemo(() => {
    const groups: Record<string, GlossaryTerm[]> = {};
    filteredGlossary.forEach((item) => {
      const firstLetter = item.term.trim().charAt(0).toUpperCase();
      const key = /[A-Z]/.test(firstLetter) ? firstLetter : "#";
      if (!groups[key]) {
        groups[key] = [];
      }
      groups[key].push(item);
    });
    return groups;
  }, [filteredGlossary]);

  const sortedLetterKeys = useMemo(() => {
    return Object.keys(groupedGlossary).sort((a, b) => {
      if (a === "#") return 1;
      if (b === "#") return -1;
      return a.localeCompare(b);
    });
  }, [groupedGlossary]);

  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-16 text-[var(--color-ink)]">
      {/* ── TOP SECTION: Header, Intro & Notice ──────────────────────── */}
      <header className="space-y-6">
        <div className="space-y-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <span className="text-[0.8125rem] font-semibold uppercase tracking-widest text-[var(--color-gold)] block">
              Statutory Primer &amp; Terminology
            </span>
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
          <h1 className="font-heading text-4xl sm:text-5xl font-normal tracking-tight text-[var(--color-ink)]">
            Intellectual Property Basics
          </h1>
          <p className="text-[1.0625rem] sm:text-[1.1875rem] text-[var(--color-muted)] max-w-3xl leading-relaxed">
            A structured guide to patents, traditional knowledge, biodiversity permissions, and
            regulatory pathways for Ayurvedic practitioners and makers.
          </p>
        </div>

        {/* Notice line */}
        <div className="flex items-start sm:items-center gap-3 p-4 sm:px-5 rounded-xl border border-[var(--color-gold)]/40 bg-[var(--color-surface)] shadow-2xs">
          <svg
            className="w-5 h-5 text-[var(--color-gold)] shrink-0 mt-0.5 sm:mt-0"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.8}
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"
            />
          </svg>
          <p className="text-[0.9375rem] sm:text-[1rem] text-[var(--color-ink)] font-medium leading-normal">
            A general overview, not legal advice. Sahayak answers from the official texts in the
            Source Library.
          </p>
        </div>
      </header>

      {/* ── TABS SECTION: India & International ──────────────────────── */}
      <section className="space-y-8" aria-label="IP Topics">
        {/* Tab Controls Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--color-border)] pb-4">
          <div className="flex items-center gap-2" role="tablist" aria-label="Jurisdiction Tabs">
            <button
              type="button"
              role="tab"
              id="tab-india"
              aria-selected={activeTab === "india"}
              aria-controls="panel-india"
              onClick={() => setActiveTab("india")}
              className={`px-5 py-2.5 rounded-xl text-[1rem] font-semibold transition-all duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-gold)] ${
                activeTab === "india"
                  ? "bg-[var(--color-ink)] text-[var(--color-ivory)] shadow-2xs"
                  : "bg-[var(--color-surface)] text-[var(--color-muted)] hover:text-[var(--color-ink)] hover:bg-[var(--color-surface-hover)] border border-[var(--color-border)]"
              }`}
            >
              India
              <span
                className={`ml-2 text-xs px-2 py-0.5 rounded-full ${
                  activeTab === "india"
                    ? "bg-[var(--color-gold)] text-[var(--color-ink)] font-bold"
                    : "bg-[var(--color-border)] text-[var(--color-muted)]"
                }`}
              >
                10
              </span>
            </button>

            <button
              type="button"
              role="tab"
              id="tab-international"
              aria-selected={activeTab === "international"}
              aria-controls="panel-international"
              onClick={() => setActiveTab("international")}
              className={`px-5 py-2.5 rounded-xl text-[1rem] font-semibold transition-all duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-gold)] ${
                activeTab === "international"
                  ? "bg-[var(--color-ink)] text-[var(--color-ivory)] shadow-2xs"
                  : "bg-[var(--color-surface)] text-[var(--color-muted)] hover:text-[var(--color-ink)] hover:bg-[var(--color-surface-hover)] border border-[var(--color-border)]"
              }`}
            >
              International
              <span
                className={`ml-2 text-xs px-2 py-0.5 rounded-full ${
                  activeTab === "international"
                    ? "bg-[var(--color-gold)] text-[var(--color-ink)] font-bold"
                    : "bg-[var(--color-border)] text-[var(--color-muted)]"
                }`}
              >
                4
              </span>
            </button>
          </div>

          {/* Quick Expand / Collapse All */}
          <div className="flex items-center gap-3 text-xs sm:text-sm font-medium text-[var(--color-muted)]">
            <button
              type="button"
              onClick={expandAll}
              className="hover:text-[var(--color-gold)] transition-colors cursor-pointer"
            >
              Expand all
            </button>
            <span className="text-[var(--color-border)]">|</span>
            <button
              type="button"
              onClick={collapseAll}
              className="hover:text-[var(--color-gold)] transition-colors cursor-pointer"
            >
              Collapse all
            </button>
          </div>
        </div>

        {/* Topic Cards Container */}
        <div
          role="tabpanel"
          id={`panel-${activeTab}`}
          aria-labelledby={`tab-${activeTab}`}
          className="space-y-4"
        >
          {currentTopics.map((topic: IpTopicItem) => {
            const isExpanded = Boolean(expandedCards[topic.id]);

            return (
              <div
                key={topic.id}
                className={`rounded-2xl border transition-all duration-150 bg-[var(--color-card)] overflow-hidden ${
                  isExpanded
                    ? "border-[var(--color-gold)] shadow-xs"
                    : "border-[var(--color-border)] hover:border-[var(--color-gold)]/60 shadow-2xs"
                }`}
              >
                {/* Clickable Card Header */}
                <button
                  type="button"
                  onClick={() => toggleCard(topic.id)}
                  aria-expanded={isExpanded}
                  className="w-full text-left p-5 sm:p-6 flex items-start sm:items-center justify-between gap-4 cursor-pointer focus:outline-none focus-visible:bg-[var(--color-surface)]"
                >
                  <div className="space-y-1.5 min-w-0 pr-2">
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs font-semibold text-[var(--color-gold)] px-2 py-0.5 rounded border border-[var(--color-gold)]/40 bg-[var(--color-surface)]">
                        {String(topic.number).padStart(2, "0")}
                      </span>
                      <h2 className="font-heading text-xl sm:text-2xl font-normal text-[var(--color-ink)] leading-snug">
                        {topic.title}
                      </h2>
                    </div>
                    {/* One-line summary */}
                    <p className="text-[1rem] text-[var(--color-muted)] leading-relaxed line-clamp-2 sm:line-clamp-1">
                      {topic.summary}
                    </p>
                  </div>

                  {/* Toggle Indicator */}
                  <div
                    className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center border transition-all duration-200 ${
                      isExpanded
                        ? "bg-[var(--color-ink)] text-[var(--color-ivory)] border-[var(--color-ink)] rotate-180"
                        : "bg-[var(--color-surface)] text-[var(--color-muted)] border-[var(--color-border)] hover:text-[var(--color-ink)]"
                    }`}
                    aria-hidden="true"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                    </svg>
                  </div>
                </button>

                {/* Expandable Details Area */}
                {isExpanded && (
                  <div className="px-5 pb-6 sm:px-6 sm:pb-7 pt-2 border-t border-[var(--color-border)] space-y-6 bg-[var(--color-surface)]/40">
                    {/* Key Points */}
                    <div className="space-y-2.5 pt-2">
                      <span className="text-xs font-semibold uppercase tracking-wider text-[var(--color-gold)] block">
                        Key Points
                      </span>
                      <ul className="space-y-2">
                        {topic.keyPoints.map((point, idx) => (
                          <li
                            key={idx}
                            className="flex items-start gap-3 text-[1rem] sm:text-[1.0625rem] text-[var(--color-ink)] leading-relaxed"
                          >
                            <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-gold)] shrink-0 mt-2.5" />
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Laws line */}
                    {topic.laws && (
                      <div className="pt-2 border-t border-[var(--color-border)] flex items-start gap-2.5 text-[0.9375rem] text-[var(--color-muted)]">
                        <span className="font-semibold text-[var(--color-ink)] shrink-0">
                          Laws:
                        </span>
                        <span className="font-medium text-[var(--color-ink)]">
                          {topic.laws}
                        </span>
                      </div>
                    )}

                    {/* Action Buttons: Ask Sahayak & Classify Link */}
                    <div className="pt-2 flex flex-wrap items-center gap-3.5">
                      {topic.askPrompt && (
                        <Link
                          href={`/app?prompt=${encodeURIComponent(topic.askPrompt)}`}
                          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[var(--color-gold)] bg-[var(--color-ink)] hover:bg-[var(--color-gold)] text-[var(--color-ivory)] text-[0.9375rem] font-semibold transition-colors duration-150 shadow-2xs cursor-pointer group"
                        >
                          <svg
                            className="w-4 h-4 text-[var(--color-gold)] group-hover:text-[var(--color-ivory)] transition-colors"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth={2}
                            aria-hidden="true"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a.75.75 0 01-.974-.94 4.52 4.52 0 00.543-1.84A8.777 8.777 0 013 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z"
                            />
                          </svg>
                          <span>Ask Sahayak about this</span>
                        </Link>
                      )}

                      {topic.hasClassifierLink && (
                        <Link
                          href="/app/classify"
                          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] hover:border-[var(--color-gold)] text-[var(--color-ink)] text-[0.9375rem] font-semibold transition-colors duration-150 shadow-2xs cursor-pointer"
                        >
                          <span>Classify your product</span>
                          <svg
                            className="w-4 h-4 text-[var(--color-gold)]"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth={2}
                            aria-hidden="true"
                          >
                            <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                          </svg>
                        </Link>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* ── GLOSSARY SECTION ─────────────────────────────────────────── */}
      <section className="pt-10 border-t border-[var(--color-border)] space-y-8" aria-label="Glossary">
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[var(--color-gold)]" />
            <span className="text-[0.8125rem] font-semibold uppercase tracking-widest text-[var(--color-gold)]">
              Reference Terms
            </span>
          </div>
          <h2 className="font-heading text-3xl sm:text-4xl font-normal text-[var(--color-ink)]">
            Ayurvedic IP &amp; Regulatory Glossary
          </h2>
          <p className="text-[1.0625rem] text-[var(--color-muted)] max-w-2xl leading-relaxed">
            Statutory definitions, traditional knowledge terminology, and regulatory phrases compiled
            from the Acts and Rules.
          </p>
        </div>

        {/* Search Bar & Category Filters */}
        <div className="space-y-4">
          <div className="relative w-full max-w-xl">
            <svg
              className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--color-muted)] pointer-events-none"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1.8}
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"
              />
            </svg>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search glossary terms or definitions..."
              className="w-full pl-11 pr-10 py-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] text-[1rem] text-[var(--color-ink)] placeholder-[var(--color-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-gold)] focus:border-[var(--color-gold)] transition-colors shadow-2xs"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[var(--color-muted)] hover:text-[var(--color-ink)]"
                aria-label="Clear search"
              >
                <svg className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor">
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>
            )}
          </div>

          {/* Category Chips */}
          {categories.length > 1 && (
            <div className="flex flex-wrap items-center gap-2 pt-1" role="group" aria-label="Category Filters">
              {categories.map((cat) => {
                const isSelected = selectedCategory.toLowerCase() === cat.toLowerCase();
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-gold)] ${
                      isSelected
                        ? "bg-[var(--color-gold)] text-[var(--color-ink)] font-semibold shadow-2xs"
                        : "bg-[var(--color-surface)] text-[var(--color-muted)] hover:text-[var(--color-ink)] hover:bg-[var(--color-surface-hover)] border border-[var(--color-border)]"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* ── Terms Display ─────────────────────────────────────────── */}
        {initialGlossaryTerms.length === 0 ? (
          /* Empty database state */
          <div className="text-center py-12 px-4 rounded-2xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface)]/50 space-y-3">
            <div className="w-10 h-10 rounded-full bg-[var(--color-gold)]/20 text-[var(--color-gold)] flex items-center justify-center mx-auto">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" />
              </svg>
            </div>
            <h3 className="font-heading text-xl font-normal text-[var(--color-ink)]">
              No Glossary Terms Available
            </h3>
            <p className="text-[0.9375rem] text-[var(--color-muted)] max-w-md mx-auto">
              The glossary library is currently being updated. No statutory terms have been recorded
              in the table yet.
            </p>
          </div>
        ) : filteredGlossary.length === 0 ? (
          /* Search yielded no results */
          <div className="text-center py-12 px-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]/30 space-y-3">
            <p className="text-[1.0625rem] text-[var(--color-muted)]">
              No terms match &ldquo;{searchQuery}&rdquo; in {selectedCategory === "All" ? "all categories" : selectedCategory}.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSelectedCategory("All");
              }}
              className="text-sm font-semibold text-[var(--color-gold)] hover:underline cursor-pointer"
            >
              Reset search &amp; filters
            </button>
          </div>
        ) : (
          /* Alphabetically grouped listings */
          <div className="space-y-10">
            {sortedLetterKeys.map((letter) => {
              const termsInGroup = groupedGlossary[letter];
              return (
                <div key={letter} className="space-y-4">
                  {/* Letter Header */}
                  <div className="flex items-center gap-3 border-b border-[var(--color-border)] pb-2">
                    <span className="font-heading text-2xl font-semibold text-[var(--color-gold)]">
                      {letter}
                    </span>
                    <span className="text-xs font-mono text-[var(--color-muted)]">
                      ({termsInGroup.length} {termsInGroup.length === 1 ? "term" : "terms"})
                    </span>
                  </div>

                  {/* Term Cards Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {termsInGroup.map((item, idx) => (
                      <div
                        key={item.id ?? `${letter}-${idx}`}
                        className="p-5 rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] shadow-2xs space-y-2 hover:border-[var(--color-gold)]/60 transition-colors"
                      >
                        <div className="flex items-baseline justify-between gap-2">
                          <h4 className="font-heading text-lg sm:text-xl font-normal text-[var(--color-ink)]">
                            {item.term}
                          </h4>
                          {item.category && (
                            <span className="text-[0.6875rem] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-gold)] shrink-0">
                              {item.category}
                            </span>
                          )}
                        </div>
                        <p className="text-[0.9375rem] sm:text-[1rem] text-[var(--color-muted)] leading-relaxed">
                          {item.definition}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
