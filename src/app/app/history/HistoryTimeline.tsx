"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";
import { eras, sources } from "@/content/history";
import {
  Era1SunHerb,
  TulsiSprigSmall,
  FireAltarSmall,
  Era2ManuscriptMortar,
  SurgicalInstrumentsSmall,
  TwoHerbSprigsSmall,
  Era3BoundLeaves,
  LeafBundlesSmall,
  ReedPenSmall,
  Era4TradeRoute,
  SailingShipSmall,
  MountainRangeSmall,
  Era5RetortFlask,
  MortarPestleSmall,
  FlameVesselSmall,
  Era6SchoolTree,
  ClosedBookSmall,
  InkwellPenSmall,
  Era7LotusScroll,
  ScrollSealSmall,
  DomeOutlineSmall,
  Era8ShieldTurmeric,
  KeyLockSmall,
  MagnifyingManuscriptSmall,
  HistoryHeroBanner,
  OpenBookSprigArt,
  LineLeafSprout,
  LeafLotusDivider,
} from "@/content/historyArt";

// Visual grouping mapping for each era
const ERA_ART_CONFIG = [
  {
    eraId: 1,
    MainComponent: Era1SunHerb,
    Sub1Component: TulsiSprigSmall,
    Sub2Component: FireAltarSmall,
    sub1Rotation: "-2.5deg",
    sub2Rotation: "1.8deg",
  },
  {
    eraId: 2,
    MainComponent: Era2ManuscriptMortar,
    Sub1Component: SurgicalInstrumentsSmall,
    Sub2Component: TwoHerbSprigsSmall,
    sub1Rotation: "2deg",
    sub2Rotation: "-2deg",
  },
  {
    eraId: 3,
    MainComponent: Era3BoundLeaves,
    Sub1Component: LeafBundlesSmall,
    Sub2Component: ReedPenSmall,
    sub1Rotation: "-1.8deg",
    sub2Rotation: "2.5deg",
  },
  {
    eraId: 4,
    MainComponent: Era4TradeRoute,
    Sub1Component: SailingShipSmall,
    Sub2Component: MountainRangeSmall,
    sub1Rotation: "2.2deg",
    sub2Rotation: "-2.4deg",
  },
  {
    eraId: 5,
    MainComponent: Era5RetortFlask,
    Sub1Component: MortarPestleSmall,
    Sub2Component: FlameVesselSmall,
    sub1Rotation: "-2deg",
    sub2Rotation: "1.5deg",
  },
  {
    eraId: 6,
    MainComponent: Era6SchoolTree,
    Sub1Component: ClosedBookSmall,
    Sub2Component: InkwellPenSmall,
    sub1Rotation: "-1.5deg",
    sub2Rotation: "2.4deg",
  },
  {
    eraId: 7,
    MainComponent: Era7LotusScroll,
    Sub1Component: ScrollSealSmall,
    Sub2Component: DomeOutlineSmall,
    sub1Rotation: "2.5deg",
    sub2Rotation: "-2deg",
  },
  {
    eraId: 8,
    MainComponent: Era8ShieldTurmeric,
    Sub1Component: KeyLockSmall,
    Sub2Component: MagnifyingManuscriptSmall,
    sub1Rotation: "-2.2deg",
    sub2Rotation: "2deg",
  },
];

// Sprout node points along the gold vertical timeline (irregular intervals)
const SPROUTS_CONFIG = [
  { percent: 11, direction: "right" as const },
  { percent: 23, direction: "left" as const },
  { percent: 37, direction: "right" as const },
  { percent: 52, direction: "left" as const },
  { percent: 66, direction: "right" as const },
  { percent: 79, direction: "left" as const },
  { percent: 91, direction: "right" as const },
];

// Helper to find the actual scrolling container in the DOM hierarchy
function getActualScrollContainer(root: HTMLElement | null): HTMLElement | Window {
  // Check layout's data-slot first
  if (typeof document !== "undefined") {
    const layoutContainer = document.querySelector('[data-slot="app-scroll-container"]') as HTMLElement | null;
    if (layoutContainer && layoutContainer.scrollHeight > layoutContainer.clientHeight) {
      return layoutContainer;
    }
  }
  // Check any ancestor with overflow-y auto/scroll
  let curr = root ? root.parentElement : null;
  while (curr && curr !== document.body && curr !== document.documentElement) {
    const style = window.getComputedStyle(curr);
    if (/(auto|scroll)/.test(style.overflowY) && curr.scrollHeight > curr.clientHeight) {
      return curr;
    }
    curr = curr.parentElement;
  }
  // Check any .overflow-y-auto on page
  if (typeof document !== "undefined") {
    const anyScroller = document.querySelector(".overflow-y-auto") as HTMLElement | null;
    if (anyScroller && anyScroller.scrollHeight > anyScroller.clientHeight) {
      return anyScroller;
    }
  }
  return window;
}

export default function HistoryTimeline() {
  const containerRef = useRef<HTMLDivElement>(null);
  const timelineTrackRef = useRef<HTMLDivElement>(null);
  const goldLineRef = useRef<HTMLDivElement>(null);
  const eraRefs = useRef<(HTMLElement | null)[]>([]);
  const [activeEraId, setActiveEraId] = useState<number>(1);
  const [isJsReady, setIsJsReady] = useState(false);
  const isClickScrollingRef = useRef(false);
  const clickScrollTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Progressive enhancement fallback to reveal all
  const revealAll = useCallback(() => {
    if (!containerRef.current) return;
    const elements = containerRef.current.querySelectorAll<HTMLElement>(".reveal-item");
    elements.forEach((el) => el.classList.add("revealed"));
  }, []);

  // Jump to specific era smoothly with scrollIntoView and reduced motion support
  const handleEraClick = (e: React.MouseEvent<HTMLAnchorElement>, eraId: number) => {
    e.preventDefault();

    // Set active era immediately
    setActiveEraId(eraId);

    // Pause scroll-spy for 900ms so it cannot override the clicked era while smooth scrolling
    isClickScrollingRef.current = true;
    if (clickScrollTimeoutRef.current) {
      clearTimeout(clickScrollTimeoutRef.current);
    }
    clickScrollTimeoutRef.current = setTimeout(() => {
      isClickScrollingRef.current = false;
    }, 900);

    const targetId = `era-${eraId}`;
    const targetEl = document.getElementById(targetId);

    const isReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const behavior: ScrollBehavior = isReducedMotion ? "auto" : "smooth";

    if (targetEl && typeof targetEl.scrollIntoView === "function") {
      try {
        targetEl.scrollIntoView({ behavior, block: "start" });
        window.history.pushState(null, "", `#${targetId}`);
        return;
      } catch {
        // Fall back below
      }
    }

    // Fallback if scrollIntoView throws or element is missing
    window.location.hash = `#${targetId}`;
  };

  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    // Enable progressive-enhancement styling
    setIsJsReady(true);
    root.classList.add("js-ready");

    const scrollContainer = getActualScrollContainer(root);
    const isWindow =
      scrollContainer === window ||
      scrollContainer === document.documentElement ||
      scrollContainer === document.body;

    // IntersectionObserver for staggered item reveals
    const revealItems = root.querySelectorAll<HTMLElement>(".reveal-item");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("revealed");
          }
        });
      },
      {
        root: isWindow ? null : (scrollContainer as HTMLElement),
        rootMargin: "0px 0px -10% 0px",
        threshold: 0.1,
      }
    );

    revealItems.forEach((el) => observer.observe(el));

    // Immediately reveal items already visible on load
    revealItems.forEach((el) => {
      const rect = el.getBoundingClientRect();
      const contRect = isWindow
        ? { top: 0, bottom: window.innerHeight }
        : (scrollContainer as HTMLElement).getBoundingClientRect();
      if (rect.top < contRect.bottom && rect.bottom > contRect.top) {
        el.classList.add("revealed");
      }
    });

    // Real-time scroll listener for:
    // 1. Drawing the vertical gold line dynamically
    // 2. Active era tracking for side indicator (closest to vertical middle of visible area, paused during click scroll)
    // 3. Subtle desktop parallax on illustration layers
    let rafId: number | null = null;

    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;

        const contRect = isWindow
          ? { top: 0, bottom: window.innerHeight, height: window.innerHeight }
          : (scrollContainer as HTMLElement).getBoundingClientRect();

        // 1. Update gold line length
        const track = timelineTrackRef.current;
        const line = goldLineRef.current;
        if (track && line) {
          const trackRect = track.getBoundingClientRect();
          const scrolledPast = contRect.top + contRect.height * 0.65 - trackRect.top;
          const ratio = Math.max(0, Math.min(1, scrolledPast / trackRect.height));
          line.style.height = `${(ratio * 100).toFixed(1)}%`;
        }

        // 2. Active era indicator tracking: closest to vertical middle of visible area
        // Only run when not in the 900ms pause from an era click
        if (!isClickScrollingRef.current) {
          const visibleMiddle = contRect.top + contRect.height / 2;
          let currentEra = 1;
          let closestDist = Infinity;

          eras.forEach((era, idx) => {
            const eraEl = document.getElementById(`era-${era.id}`) || eraRefs.current[idx];
            if (!eraEl) return;
            const rect = eraEl.getBoundingClientRect();

            // Distance from the era block to visibleMiddle
            let dist: number;
            if (visibleMiddle >= rect.top && visibleMiddle <= rect.bottom) {
              dist = 0; // Directly inside this era block
            } else if (visibleMiddle < rect.top) {
              dist = rect.top - visibleMiddle;
            } else {
              dist = visibleMiddle - rect.bottom;
            }

            if (dist < closestDist) {
              closestDist = dist;
              currentEra = era.id;
            }
          });
          setActiveEraId(currentEra);
        }

        // 3. Slow Desktop Parallax (>= 768px and no reduced motion)
        const isReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const isDesktop = window.innerWidth >= 768;

        if (isDesktop && !isReducedMotion) {
          const visibleMiddle = contRect.top + contRect.height / 2;
          eraRefs.current.forEach((eraEl) => {
            if (!eraEl) return;
            const rect = eraEl.getBoundingClientRect();
            const offset = (rect.top + rect.height / 2 - visibleMiddle) * 0.05;
            const clamped = Math.max(-16, Math.min(16, offset));
            eraEl.style.setProperty("--parallax-y-main", `${(clamped * -0.5).toFixed(1)}px`);
            eraEl.style.setProperty("--parallax-y-sub1", `${(clamped * 0.7).toFixed(1)}px`);
            eraEl.style.setProperty("--parallax-y-sub2", `${(clamped * -1.1).toFixed(1)}px`);
          });
        }
      });
    };

    // Attach scroll listeners: both to the detected container and window
    if (!isWindow && scrollContainer instanceof HTMLElement) {
      scrollContainer.addEventListener("scroll", onScroll, { passive: true });
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    // Initial calculation
    onScroll();

    // 2-second safety timeout fallback
    const fallbackTimer = setTimeout(revealAll, 2000);

    return () => {
      observer.disconnect();
      if (!isWindow && scrollContainer instanceof HTMLElement) {
        scrollContainer.removeEventListener("scroll", onScroll);
      }
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      clearTimeout(fallbackTimer);
      if (clickScrollTimeoutRef.current) {
        clearTimeout(clickScrollTimeoutRef.current);
      }
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [revealAll]);

  return (
    <div
      ref={containerRef}
      className="relative min-h-dvh bg-[var(--color-ivory)] text-[var(--color-ink)] font-sans selection:bg-[var(--color-gold)]/20 overflow-x-clip"
    >
      {/* ── Slim Desktop Side Progress Marker ───────────────────────── */}
      <nav
        aria-label="History of Ayurveda Timeline Navigation"
        className="hidden xl:flex fixed right-6 2xl:right-10 top-1/2 -translate-y-1/2 flex-col items-end gap-2.5 z-50 pointer-events-auto select-none"
      >
        <div className="text-[0.6875rem] font-mono uppercase tracking-widest text-[var(--color-gold)] pr-3 mb-1 pointer-events-none">
          Eras
        </div>
        {eras.map((era) => {
          const isActive = era.id === activeEraId;
          return (
            <a
              key={era.id}
              href={`#era-${era.id}`}
              id={`era-nav-anchor-${era.id}`}
              onClick={(e) => handleEraClick(e, era.id)}
              className="group flex items-center justify-end gap-2.5 p-1 rounded-xl cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-gold)] transition-all duration-150"
              aria-label={`Go to era ${era.id}: ${era.title}`}
              aria-current={isActive ? "true" : undefined}
            >
              {/* Tooltip / Label */}
              <span
                className={`text-xs font-serif tracking-wide transition-all duration-200 whitespace-nowrap px-3 py-1.5 rounded-lg border shadow-2xs cursor-pointer ${
                  isActive
                    ? "opacity-100 translate-x-0 bg-[var(--color-surface)] text-[var(--color-ink)] border-[var(--color-gold)]/60 font-semibold shadow-xs"
                    : "opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 group-focus-visible:opacity-100 group-focus-visible:translate-x-0 bg-[var(--color-surface)] text-[var(--color-muted)] border-[var(--color-border)] hover:border-[var(--color-gold)]/40 hover:text-[var(--color-ink)]"
                }`}
              >
                <span className="text-[var(--color-gold)] font-mono mr-1.5 font-bold">
                  {era.id}.
                </span>
                {era.title}
              </span>

              {/* Progress Node with >= 32px hit area */}
              <div
                className="w-8 h-8 min-w-[32px] min-h-[32px] flex items-center justify-center shrink-0 rounded-full group-hover:bg-[var(--color-gold)]/15 group-focus-visible:bg-[var(--color-gold)]/15 transition-colors cursor-pointer"
                title={`Go to era ${era.id}: ${era.title}`}
              >
                <div
                  className={`relative flex items-center justify-center transition-all duration-200 ${
                    isActive
                      ? "w-4 h-4 rounded-full border-2 border-[var(--color-gold)] bg-[var(--color-surface)] shadow-2xs scale-110"
                      : "w-2.5 h-2.5 rounded-full bg-[var(--color-border)] group-hover:bg-[var(--color-gold)]/80 group-hover:scale-125"
                  }`}
                >
                  {isActive && (
                    <div className="w-1.5 h-1.5 rounded-full bg-[var(--color-gold)]" />
                  )}
                </div>
              </div>
            </a>
          );
        })}
      </nav>

      {/* ── Header Section with Faint Devanagari ──────────────────────── */}
      <header className="relative w-full pt-14 pb-12 sm:pt-20 sm:pb-16 text-center max-w-4xl mx-auto px-4 sm:px-6">
        {/* Very faint large Devanagari "आयुर्वेद" behind the page title */}
        <div
          aria-hidden="true"
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 select-none pointer-events-none font-serif text-[7.5rem] sm:text-[11rem] md:text-[14rem] lg:text-[16rem] leading-none opacity-[0.06] text-[var(--color-ink)] tracking-wider z-0"
        >
          आयुर्वेद
        </div>

        <div className="relative z-10 space-y-4">
          <span className="text-[0.8125rem] font-semibold uppercase tracking-widest text-[var(--color-gold)] block">
            Chronology of Knowledge &amp; Regulatory Heritage
          </span>
          <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-normal text-[var(--color-ink)] leading-[1.15] tracking-tight">
            History of Ayurveda
          </h1>
          <p className="text-[1.0625rem] sm:text-[1.1875rem] text-[var(--color-muted)] max-w-2xl mx-auto leading-relaxed">
            Dates are approximate and scholars differ on early ones.
          </p>
        </div>

        {/* Hero banner above the first era: Palm-leaf bundle with herb sprig */}
        <div className="relative z-10 mt-10 sm:mt-12 w-full max-w-[360px] sm:max-w-[420px] mx-auto reveal-item art-draw-main">
          <HistoryHeroBanner className="w-full h-auto" />
        </div>
      </header>

      {/* ── Main Timeline Area ───────────────────────────────────────── */}
      <main className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        {/* Timeline container holding the vertical line and eras */}
        <div ref={timelineTrackRef} className="relative w-full">
          {/* Vertical gold line (Mobile: left-6; Desktop: left-1/2 -translate-x-1/2) */}
          <div
            aria-hidden="true"
            className="absolute left-6 md:left-1/2 md:-translate-x-1/2 top-0 bottom-0 w-0.5 bg-[var(--color-border)] z-0"
          >
            {/* Scroll-driven animated active gold fill */}
            <div
              ref={goldLineRef}
              id="gold-line"
              className="w-full bg-[var(--color-gold)] transition-height duration-200 ease-out"
              style={{ height: "0%" }}
            />

            {/* Botanical sprouts growing from the line at irregular intervals */}
            {SPROUTS_CONFIG.map((sprout, i) => (
              <div
                key={i}
                className={`absolute ${
                  sprout.direction === "right" ? "-left-0.5" : "-right-0.5"
                } -translate-y-1/2 pointer-events-none hidden sm:block`}
                style={{ top: `${sprout.percent}%` }}
              >
                <LineLeafSprout direction={sprout.direction} className="w-8 h-8 opacity-80" />
              </div>
            ))}
          </div>

          {/* Era Blocks */}
          <div className="relative z-10 space-y-24 sm:space-y-36 lg:space-y-44 pt-6">
            {eras.map((era, index) => {
              const art = ERA_ART_CONFIG[index];
              const isEven = index % 2 === 1; // Alternating sides on desktop
              const MainComponent = art.MainComponent;
              const Sub1Component = art.Sub1Component;
              const Sub2Component = art.Sub2Component;

              return (
                <article
                  key={era.id}
                  id={`era-${era.id}`}
                  ref={(el) => {
                    eraRefs.current[index] = el;
                  }}
                  className="relative group scroll-mt-[96px]"
                  style={{ scrollMarginTop: "96px" }}
                >
                  {/* Small leaf-and-lotus divider between consecutive eras (above era 2..8) */}
                  {index > 0 && (
                    <div className="w-full flex justify-center py-6 sm:py-10 opacity-70">
                      <LeafLotusDivider className="w-44 sm:w-56 h-7" />
                    </div>
                  )}

                  {/* Responsive Row: Mobile single column; Desktop alternating 2 columns */}
                  <div
                    className={`flex flex-col md:flex-row items-center gap-10 md:gap-14 lg:gap-20 pl-14 md:pl-0 ${
                      isEven ? "md:flex-row-reverse" : ""
                    }`}
                  >
                    {/* ── Column 1: Text Block (Numeral, Title, Date, Paragraph) ─ */}
                    <div className="w-full md:w-1/2 space-y-4">
                      {/* Numeral, Title & Date with staggered reveals */}
                      <div className="reveal-item text-stagger-1 space-y-1.5">
                        <div className="flex items-baseline gap-3.5">
                          <span
                            className="font-heading text-5xl sm:text-7xl lg:text-8xl text-[var(--color-gold)] font-light leading-none select-none"
                            aria-hidden="true"
                          >
                            {era.id}
                          </span>
                          <div className="space-y-1">
                            <span className="font-mono text-xs sm:text-sm text-[var(--color-muted)] tracking-wider block">
                              {era.date}
                            </span>
                            <h2 className="font-heading text-2xl sm:text-3xl lg:text-4xl font-normal text-[var(--color-ink)] leading-snug">
                              {era.title}
                            </h2>
                          </div>
                        </div>
                      </div>

                      {/* Era Paragraph: Body text at least 17px */}
                      <p className="reveal-item text-stagger-2 text-[1.0625rem] sm:text-[1.125rem] text-[var(--color-muted)] leading-relaxed pt-2 max-w-xl">
                        {era.paragraph}
                      </p>
                    </div>

                    {/* ── Column 2: Visual Cluster (Main + 2 Supporting drawings) ─ */}
                    <div className="w-full md:w-1/2 flex justify-center md:justify-start">
                      {/* Cluster container: asymmetrical, constrained sizes to never overflow, pointer-events-none */}
                      <div className="relative w-full max-w-[340px] sm:max-w-[380px] lg:max-w-[420px] h-[280px] sm:h-[320px] flex items-center justify-center pointer-events-none select-none">
                        {/* 1. Main Drawing (max-width 260px) */}
                        <div
                          className="absolute z-10 w-[210px] sm:w-[240px] lg:w-[260px] reveal-item art-draw-main"
                          style={{
                            transform: "translateY(var(--parallax-y-main, 0px))",
                          }}
                        >
                          <MainComponent className="w-full h-auto drop-shadow-2xs" />
                        </div>

                        {/* 2. Supporting Drawing 1 (80 to 120px, offset upper side) */}
                        <div
                          className="absolute z-0 w-[90px] sm:w-[110px] -top-3 -left-2 sm:-left-6 reveal-item art-draw-sub1"
                          style={{
                            transform: `translateY(var(--parallax-y-sub1, 0px)) rotate(${art.sub1Rotation})`,
                          }}
                        >
                          <Sub1Component className="w-full h-auto opacity-90" />
                        </div>

                        {/* 3. Supporting Drawing 2 (80 to 120px, offset lower side) */}
                        <div
                          className="absolute z-20 w-[85px] sm:w-[105px] -bottom-3 -right-2 sm:-right-6 reveal-item art-draw-sub2"
                          style={{
                            transform: `translateY(var(--parallax-y-sub2, 0px)) rotate(${art.sub2Rotation})`,
                          }}
                        >
                          <Sub2Component className="w-full h-auto opacity-95" />
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* ── Sources (Shown only when non-empty) ────────────────────── */}
        {sources.length > 0 && (
          <section className="mt-28 pt-12 border-t border-[var(--color-border)] max-w-3xl mx-auto">
            <h3 className="font-heading text-2xl text-[var(--color-ink)] mb-4">
              Historical Sources &amp; Literature
            </h3>
            <ul className="list-disc pl-6 space-y-2 text-[var(--color-muted)] text-[0.9375rem]">
              {sources.map((src, i) => (
                <li key={i}>{src}</li>
              ))}
            </ul>
          </section>
        )}

        {/* ── Closing Section: "Why this matters for IP" ──────────────── */}
        <section className="mt-24 sm:mt-32 pt-16 border-t border-[var(--color-border)] text-center max-w-2xl mx-auto px-4">
          {/* Closing Drawing: Open book with sprig */}
          <div className="w-full max-w-[180px] sm:max-w-[210px] mx-auto mb-6 reveal-item art-draw-main">
            <OpenBookSprigArt className="w-full h-auto" />
          </div>

          <div className="space-y-4">
            <span className="text-[0.8125rem] font-semibold uppercase tracking-widest text-[var(--color-gold)] block">
              Statutory Significance
            </span>
            <h2 className="font-heading text-3xl sm:text-4xl text-[var(--color-ink)] font-normal">
              Why this matters for IP
            </h2>
            <p className="text-[1.0625rem] sm:text-[1.125rem] text-[var(--color-muted)] leading-relaxed">
              Every section of the Patents Act, Biological Diversity Act and Drugs &amp; Cosmetics
              Rules rests on this continuity. Discover how ancient prior art invalidates wrongful
              monopolies and protects traditional formulations.
            </p>

            <div className="pt-4">
              <Link
                href="/app?prompt=How%20does%20the%20TKDL%20stop%20wrongful%20patents%3F"
                className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-xl border border-[var(--color-gold)] bg-[var(--color-ink)] hover:bg-[var(--color-gold)] text-[var(--color-ivory)] text-[1.0625rem] font-semibold tracking-wide transition-colors duration-150 shadow-2xs cursor-pointer group"
              >
                <span>Ask: How does the TKDL stop wrongful patents?</span>
                <svg
                  className="w-4.5 h-4.5 text-[var(--color-gold)] group-hover:text-[var(--color-ivory)] transition-colors group-hover:translate-x-0.5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                </svg>
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* ── Progressive Enhancement & Line-Drawing CSS ─────────────────── */}
      <style jsx>{`
        /* By default (without js-ready), all elements are fully visible and readable */
        .reveal-item {
          opacity: 1;
          transform: none;
        }

        /* Under js-ready, enable fade-in, text-stagger, and line drawing */
        .js-ready .reveal-item {
          opacity: 0;
          transform: translateY(18px);
          transition: opacity 0.65s cubic-bezier(0.2, 0.8, 0.2, 1),
            transform 0.65s cubic-bezier(0.2, 0.8, 0.2, 1);
        }

        .js-ready .reveal-item.revealed {
          opacity: 1;
          transform: translateY(0);
        }

        /* Staggered text arrivals */
        .js-ready .text-stagger-1.revealed {
          transition-delay: 0.05s;
        }
        .js-ready .text-stagger-2.revealed {
          transition-delay: 0.18s;
        }

        /* Line-Drawing Animation for Main and Supporting SVGs */
        .js-ready .art-draw-main path,
        .js-ready .art-draw-main line,
        .js-ready .art-draw-main circle,
        .js-ready .art-draw-main rect,
        .js-ready .art-draw-main polygon,
        .js-ready .art-draw-main ellipse {
          stroke-dasharray: 650;
          stroke-dashoffset: 650;
        }

        .js-ready .revealed.art-draw-main path,
        .js-ready .revealed.art-draw-main line,
        .js-ready .revealed.art-draw-main circle,
        .js-ready .revealed.art-draw-main rect,
        .js-ready .revealed.art-draw-main polygon,
        .js-ready .revealed.art-draw-main ellipse,
        .js-ready .revealed .art-draw-main path,
        .js-ready .revealed .art-draw-main line,
        .js-ready .revealed .art-draw-main circle,
        .js-ready .revealed .art-draw-main rect,
        .js-ready .revealed .art-draw-main polygon,
        .js-ready .revealed .art-draw-main ellipse {
          animation: drawStrokeKeyframe 1.35s cubic-bezier(0.25, 1, 0.5, 1) forwards;
        }

        .js-ready .art-draw-sub1 path,
        .js-ready .art-draw-sub1 line,
        .js-ready .art-draw-sub1 circle,
        .js-ready .art-draw-sub1 rect,
        .js-ready .art-draw-sub1 polygon,
        .js-ready .art-draw-sub1 ellipse {
          stroke-dasharray: 480;
          stroke-dashoffset: 480;
        }

        .js-ready .revealed.art-draw-sub1 path,
        .js-ready .revealed.art-draw-sub1 line,
        .js-ready .revealed.art-draw-sub1 circle,
        .js-ready .revealed.art-draw-sub1 rect,
        .js-ready .revealed.art-draw-sub1 polygon,
        .js-ready .revealed.art-draw-sub1 ellipse,
        .js-ready .revealed .art-draw-sub1 path,
        .js-ready .revealed .art-draw-sub1 line,
        .js-ready .revealed .art-draw-sub1 circle,
        .js-ready .revealed .art-draw-sub1 rect,
        .js-ready .revealed .art-draw-sub1 polygon,
        .js-ready .revealed .art-draw-sub1 ellipse {
          animation: drawStrokeKeyframe 1.25s cubic-bezier(0.25, 1, 0.5, 1) 0.22s forwards;
        }

        .js-ready .art-draw-sub2 path,
        .js-ready .art-draw-sub2 line,
        .js-ready .art-draw-sub2 circle,
        .js-ready .art-draw-sub2 rect,
        .js-ready .art-draw-sub2 polygon,
        .js-ready .art-draw-sub2 ellipse {
          stroke-dasharray: 480;
          stroke-dashoffset: 480;
        }

        .js-ready .revealed.art-draw-sub2 path,
        .js-ready .revealed.art-draw-sub2 line,
        .js-ready .revealed.art-draw-sub2 circle,
        .js-ready .revealed.art-draw-sub2 rect,
        .js-ready .revealed.art-draw-sub2 polygon,
        .js-ready .revealed.art-draw-sub2 ellipse,
        .js-ready .revealed .art-draw-sub2 path,
        .js-ready .revealed .art-draw-sub2 line,
        .js-ready .revealed .art-draw-sub2 circle,
        .js-ready .revealed .art-draw-sub2 rect,
        .js-ready .revealed .art-draw-sub2 polygon,
        .js-ready .revealed .art-draw-sub2 ellipse {
          animation: drawStrokeKeyframe 1.25s cubic-bezier(0.25, 1, 0.5, 1) 0.42s forwards;
        }

        @keyframes drawStrokeKeyframe {
          to {
            stroke-dashoffset: 0;
          }
        }

        /* Reduced motion: turn off all animations and transforms */
        @media (prefers-reduced-motion: reduce) {
          .js-ready .reveal-item {
            opacity: 1 !important;
            transform: none !important;
            transition: none !important;
          }
          .js-ready path,
          .js-ready line,
          .js-ready circle,
          .js-ready rect,
          .js-ready polygon,
          .js-ready ellipse {
            animation: none !important;
            stroke-dasharray: none !important;
            stroke-dashoffset: 0 !important;
          }
        }
      `}</style>
    </div>
  );
}
