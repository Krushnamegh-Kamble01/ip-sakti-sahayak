"use client";

import { useMemo, useState, useRef, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import type { Herb } from "@/types/herb";
import LeafPlaceholder from "@/components/LeafPlaceholder";

export type HerbListItem = Pick<
  Herb,
  | "id"
  | "name"
  | "slug"
  | "sanskrit_name"
  | "scientific_name"
  | "summary"
  | "common_uses"
  | "image_url"
  | "published"
>;

interface HerbsListViewProps {
  initialHerbs: HerbListItem[];
  isAdmin: boolean;
}

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

export default function HerbsListView({
  initialHerbs,
  isAdmin,
}: HerbsListViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeLetter, setActiveLetter] = useState<string | null>(null);
  const letterBarRef = useRef<HTMLDivElement>(null);
  const isClickScrollingRef = useRef(false);

  // Filter herbs by name, Sanskrit name, scientific name, and common uses
  const filteredHerbs = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) {
      return initialHerbs;
    }
    return initialHerbs.filter((herb) => {
      const nameMatch = herb.name.toLowerCase().includes(query);
      const sanskritMatch =
        herb.sanskrit_name?.toLowerCase().includes(query) ?? false;
      const scientificMatch =
        herb.scientific_name?.toLowerCase().includes(query) ?? false;
      const usesMatch =
        herb.common_uses?.some((use) => use.toLowerCase().includes(query)) ??
        false;
      return nameMatch || sanskritMatch || scientificMatch || usesMatch;
    });
  }, [initialHerbs, searchQuery]);

  // Group herbs alphabetically by their first letter
  const groupedHerbs = useMemo(() => {
    const map: Record<string, HerbListItem[]> = {};
    for (const letter of ALPHABET) {
      map[letter] = [];
    }
    const nonAlpha: HerbListItem[] = [];

    for (const herb of filteredHerbs) {
      const firstLetter = herb.name.trim().charAt(0).toUpperCase();
      if (map[firstLetter]) {
        map[firstLetter].push(herb);
      } else {
        nonAlpha.push(herb);
      }
    }

    if (nonAlpha.length > 0) {
      map["#"] = nonAlpha;
    }

    return map;
  }, [filteredHerbs]);

  // Ensure scroll position starts at the left
  useEffect(() => {
    if (letterBarRef.current) {
      letterBarRef.current.scrollLeft = 0;
    }
  }, []);

  // Update active letter on page scroll and keep active letter visible horizontally on small screens
  useEffect(() => {
    const scrollContainer =
      document.querySelector('[data-slot="app-scroll-container"]') || window;
    let ticking = false;

    const handleScroll = () => {
      if (isClickScrollingRef.current) return;
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        if (isClickScrollingRef.current) return;

        const availableLetters = ALPHABET.filter(
          (l) => (groupedHerbs[l]?.length ?? 0) > 0
        );
        let matchedLetter: string | null = null;
        let minDistance = Infinity;

        for (const letter of availableLetters) {
          const el = document.getElementById(`letter-group-${letter}`);
          if (el) {
            const rect = el.getBoundingClientRect();
            // Target elements near top (offset below sticky bar)
            if (rect.top <= 260) {
              const distance = Math.abs(rect.top - 140);
              if (distance < minDistance) {
                minDistance = distance;
                matchedLetter = letter;
              }
            }
          }
        }

        if (matchedLetter && matchedLetter !== activeLetter) {
          setActiveLetter(matchedLetter);
          // Scroll the letter button into view horizontally if outside visible area of bar
          const bar = letterBarRef.current;
          const btn = document.getElementById(`letter-btn-${matchedLetter}`);
          if (bar && btn) {
            const barRect = bar.getBoundingClientRect();
            const btnRect = btn.getBoundingClientRect();
            if (btnRect.left < barRect.left || btnRect.right > barRect.right) {
              const offset =
                btnRect.left - barRect.left - barRect.width / 2 + btnRect.width / 2;
              bar.scrollBy({
                left: offset,
                behavior: "smooth",
              });
            }
          }
        }
      });
    };

    scrollContainer.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      scrollContainer.removeEventListener("scroll", handleScroll);
    };
  }, [groupedHerbs, activeLetter]);

  const scrollToLetter = (letter: string) => {
    setActiveLetter(letter);
    isClickScrollingRef.current = true;

    // 1. Horizontally scroll the clicked letter into view in the letter bar on small screens
    const bar = letterBarRef.current;
    const btn = document.getElementById(`letter-btn-${letter}`);
    if (bar && btn) {
      const barRect = bar.getBoundingClientRect();
      const btnRect = btn.getBoundingClientRect();
      const offset =
        btnRect.left - barRect.left - barRect.width / 2 + btnRect.width / 2;
      const prefersReduced =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      bar.scrollBy({
        left: offset,
        behavior: prefersReduced ? "auto" : "smooth",
      });
    }

    // 2. Vertically scroll the page to that letter group
    const element = document.getElementById(`letter-group-${letter}`);
    if (element) {
      const prefersReduced =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      element.scrollIntoView({
        behavior: prefersReduced ? "auto" : "smooth",
        block: "start",
      });
    }

    setTimeout(() => {
      isClickScrollingRef.current = false;
    }, 800);
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8 font-sans text-[var(--color-ink)] overflow-x-clip">
      {/* ── Page Header ─────────────────────────────────────────────── */}
      <div className="space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-3">
            <div className="h-0.5 w-6 bg-[var(--color-gold)]" aria-hidden="true" />
            <span className="text-[0.8125rem] font-semibold uppercase tracking-widest text-[var(--color-muted)]">
              Botanical &amp; Ayurvedic Monographs
            </span>
          </div>

          <div className="flex items-center gap-4 text-[1rem]">
            <Link
              href="/app/sources"
              className="inline-flex items-center gap-1.5 text-[var(--color-muted)] hover:text-[var(--color-gold)] transition-colors"
            >
              <span>View Source Library</span>
              <svg
                className="w-4 h-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"
                />
              </svg>
            </Link>
          </div>
        </div>

        <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-normal text-[var(--color-ink)]">
          Herb Library
        </h1>
        <p className="text-[1.0625rem] sm:text-[1.125rem] text-[var(--color-muted)] max-w-3xl leading-relaxed">
          Comprehensive botanical classifications, Sanskrit and taxonomic references,
          traditional uses, and cautionary profiles for medicinal species.
        </p>
      </div>

      {/* ── Notice ──────────────────────────────────────────────────── */}
      <div className="p-4 sm:p-5 rounded-2xl bg-[var(--color-surface)] border border-[var(--color-gold)]/50 shadow-2xs flex items-start gap-3.5">
        <div className="p-2 rounded-xl bg-[var(--color-ivory)] text-[var(--color-gold)] shrink-0 border border-[var(--color-gold)]/30 mt-0.5">
          <svg
            className="w-5 h-5"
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
        </div>
        <div className="space-y-1 min-w-0 flex-1">
          <p className="text-[1.0625rem] font-semibold text-[var(--color-ink)] leading-relaxed">
            Traditional use, not medical advice.
          </p>
          <p className="text-[1.0625rem] text-[var(--color-muted)] leading-relaxed">
            Botanical entries reflect documented traditional and classical references. Talk to a qualified practitioner before using any herb, especially during pregnancy or alongside medicines.
          </p>
        </div>
      </div>

      {/* ── Search Input ────────────────────────────────────────────── */}
      <div className="relative">
        <label htmlFor="herb-search-input" className="sr-only">
          Search herbs by name, Sanskrit name, scientific name, or common uses
        </label>
        <div className="relative flex items-center">
          <div className="absolute left-4 pointer-events-none text-[var(--color-muted)]">
            <svg
              className="w-5 h-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"
              />
            </svg>
          </div>
          <input
            id="herb-search-input"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by herb name, Sanskrit, scientific name, or use..."
            className="w-full pl-12 pr-12 py-3.5 rounded-xl bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-ink)] placeholder-[var(--color-muted)] text-[1.0625rem] focus:outline-hidden focus:border-[var(--color-gold)] focus:ring-1 focus:ring-[var(--color-gold)] transition-colors shadow-2xs"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Clear search"
              className="absolute right-4 p-1 rounded-md text-[var(--color-muted)] hover:text-[var(--color-ink)] transition-colors cursor-pointer"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* ── Sticky A-Z Letter Bar ───────────────────────────────────── */}
      <div className="sticky top-0 z-20 bg-[var(--color-ivory)]/95 backdrop-blur-md py-3 border-b border-[var(--color-border)] -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 max-w-full overflow-hidden">
        <div
          ref={letterBarRef}
          className="overflow-x-auto no-scrollbar w-full flex justify-start"
        >
          <div
            className="flex items-center gap-1 sm:gap-1.5 py-0.5 px-2"
            style={{ width: "max-content", marginInline: "auto" }}
          >
            {ALPHABET.map((letter) => {
              const count = groupedHerbs[letter]?.length ?? 0;
              const hasHerbs = count > 0;
              const isActive = letter === activeLetter;
              return (
                <button
                  key={letter}
                  id={`letter-btn-${letter}`}
                  type="button"
                  disabled={!hasHerbs}
                  onClick={() => scrollToLetter(letter)}
                  aria-label={
                    hasHerbs
                      ? `Scroll to letter ${letter} (${count} herb${count === 1 ? "" : "s"})`
                      : `No herbs starting with ${letter}`
                  }
                  className={`min-w-8 h-8 sm:min-w-9 sm:h-9 px-1 rounded-lg text-sm sm:text-base font-semibold flex items-center justify-center shrink-0 transition-colors ${
                    isActive
                      ? "bg-[var(--color-gold)] text-white shadow-2xs"
                      : hasHerbs
                      ? "text-[var(--color-ink)] hover:text-[var(--color-gold)] hover:bg-[var(--color-surface)] border border-transparent hover:border-[var(--color-border)] cursor-pointer"
                      : "text-[var(--color-muted)] opacity-30 cursor-not-allowed pointer-events-none"
                  }`}
                >
                  {letter}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* ── Herbs List or Empty State ───────────────────────────────── */}
      {filteredHerbs.length === 0 ? (
        <div className="text-center py-16 px-4 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl shadow-2xs space-y-4">
          <div className="w-14 h-14 mx-auto rounded-full bg-[var(--color-ivory)] border border-[var(--color-border)] flex items-center justify-center text-[var(--color-gold)]">
            <LeafPlaceholder className="w-7 h-7" />
          </div>
          <div className="space-y-1.5 max-w-md mx-auto">
            <h3 className="font-heading text-xl sm:text-2xl font-normal text-[var(--color-ink)]">
              {searchQuery ? "No matching herbs found" : "Herb Library is empty"}
            </h3>
            <p className="text-[1.0625rem] text-[var(--color-muted)] leading-relaxed">
              {searchQuery
                ? `No herbs match "${searchQuery}". Try searching for another botanical, Sanskrit, or scientific name, or clear the search query.`
                : "No botanical monographs have been loaded yet. Please check back soon."}
            </p>
          </div>
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="px-5 py-2.5 rounded-xl border border-[var(--color-gold)] bg-[var(--color-surface)] text-[var(--color-ink)] text-[1.0625rem] font-medium hover:bg-[var(--color-surface-hover)] transition-colors cursor-pointer"
            >
              Clear search
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-10">
          {ALPHABET.map((letter) => {
            const list = groupedHerbs[letter];
            if (!list || list.length === 0) return null;

            return (
              <section
                key={letter}
                id={`letter-group-${letter}`}
                className="scroll-mt-36 space-y-4"
              >
                <div className="flex items-center gap-3 border-b border-[var(--color-border)] pb-2">
                  <span className="font-heading text-2xl sm:text-3xl font-medium text-[var(--color-gold)]">
                    {letter}
                  </span>
                  <div className="h-px flex-1 bg-[var(--color-border)]" />
                  <span className="text-[0.9375rem] text-[var(--color-muted)] font-medium">
                    {list.length} {list.length === 1 ? "entry" : "entries"}
                  </span>
                </div>

                <div className="divide-y divide-[var(--color-border)] rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-2xs overflow-hidden">
                  {list.map((herb) => (
                    <Link
                      key={herb.id}
                      href={`/app/herbs/${herb.slug}`}
                      className="group flex items-center gap-4 sm:gap-6 p-4 sm:p-5 hover:bg-[var(--color-surface-hover)] transition-colors cursor-pointer"
                    >
                      {/* Round Thumbnail */}
                      <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-full overflow-hidden shrink-0 border border-[var(--color-border)] bg-[var(--color-ivory)] flex items-center justify-center">
                        {herb.image_url ? (
                          <Image
                            src={herb.image_url}
                            alt={herb.name}
                            fill
                            sizes="64px"
                            className="object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        ) : (
                          <LeafPlaceholder className="w-7 h-7 text-[var(--color-gold)]" />
                        )}
                      </div>

                      {/* Herb Details */}
                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex items-center gap-2.5 flex-wrap">
                          <h2 className="text-[1.1875rem] font-semibold text-[var(--color-ink)] group-hover:text-[var(--color-gold)] transition-colors truncate">
                            {herb.name}
                          </h2>
                          {isAdmin && !herb.published && (
                            <span className="px-2 py-0.5 text-xs font-semibold rounded bg-[var(--color-ivory)] border border-[var(--color-gold)]/60 text-[var(--color-gold)] tracking-wide">
                              Draft
                            </span>
                          )}
                        </div>

                        {/* Sanskrit & Scientific Names */}
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[1.0625rem] text-[var(--color-muted)]">
                          {herb.sanskrit_name && (
                            <span className="font-medium text-[var(--color-ink)]">
                              {herb.sanskrit_name}
                            </span>
                          )}
                          {herb.sanskrit_name && herb.scientific_name && (
                            <span aria-hidden="true" className="opacity-40">
                              •
                            </span>
                          )}
                          {herb.scientific_name && (
                            <span className="italic">{herb.scientific_name}</span>
                          )}
                        </div>

                        {/* One-line Summary */}
                        {herb.summary && (
                          <p className="text-[1.0625rem] text-[var(--color-muted)] line-clamp-1 leading-relaxed">
                            {herb.summary}
                          </p>
                        )}
                      </div>

                      {/* Chevron Arrow */}
                      <div className="text-[var(--color-muted)] group-hover:text-[var(--color-gold)] group-hover:translate-x-1 transition-all shrink-0">
                        <svg
                          className="w-5 h-5"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={2}
                          aria-hidden="true"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M8.25 4.5l7.5 7.5-7.5 7.5"
                          />
                        </svg>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
