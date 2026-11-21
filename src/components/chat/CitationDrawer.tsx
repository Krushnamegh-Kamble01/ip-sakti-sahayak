"use client";

import { useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { CitationItem } from "@/types/chat";
import { formatJurisdiction } from "@/types/chat";

interface CitationDrawerProps {
  citation: CitationItem | null;
  isOpen: boolean;
  onClose: () => void;
  jurisdiction?: string;
}

export default function CitationDrawer({
  citation,
  isOpen,
  onClose,
  jurisdiction,
}: CitationDrawerProps) {
  const panelRef = useRef<HTMLDivElement>(null);

  // Live document metadata looked up from the "documents" table
  const [liveDoc, setLiveDoc] = useState<{
    id: string;
    title: string;
    citation_label: string;
    version: string | null;
    source_url: string | null;
  } | null>(null);

  // Look up CURRENT metadata from the "documents" table when opened
  useEffect(() => {
    if (!isOpen || !citation?.document_id) {
      setLiveDoc(null);
      return;
    }

    let isMounted = true;
    const supabase = createClient();

    supabase
      .from("documents")
      .select("id, title, citation_label, version, source_url")
      .eq("id", citation.document_id)
      .maybeSingle()
      .then(({ data, error }) => {
        if (!isMounted) return;
        if (!error && data) {
          setLiveDoc(data);
        } else {
          // Document no longer exists in documents table: fall back to saved copy in citation
          setLiveDoc(null);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [isOpen, citation?.document_id]);

  // Close on Escape key press
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  // Prevent background scrolling when modal/drawer is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  if (!isOpen || !citation) {
    return null;
  }

  const jurLabel = formatJurisdiction(jurisdiction);

  // Current values from the "documents" table, falling back to saved copy only if document no longer exists
  const docTitle =
    liveDoc?.title ||
    citation.document_title ||
    citation.title ||
    liveDoc?.citation_label ||
    citation.citation_label ||
    "Statutory Source";

  const citationLabel = liveDoc?.citation_label || citation.citation_label;
  const version = liveDoc !== null ? liveDoc.version : citation.version;

  // Full source_url exactly as stored, with no trimming to the domain
  const sourceUrl = liveDoc !== null ? liveDoc.source_url : citation.source_url;

  // The exact passage text always comes from the saved copy, as that is what the answer was based on
  const passageText = citation.passage_text;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="citation-drawer-title"
      className="fixed inset-0 z-50 overflow-hidden"
    >
      {/* ── Backdrop Overlay ─────────────────────────────────────────── */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-[var(--color-ink)]/40 backdrop-blur-2xs transition-opacity duration-200 cursor-pointer"
        aria-hidden="true"
      />

      {/* ── Drawer (Desktop Right-Drawer / Mobile Bottom-Sheet) ────── */}
      <div className="fixed inset-0 pointer-events-none flex flex-col justify-end sm:justify-start sm:items-end">
        <div
          ref={panelRef}
          className="pointer-events-auto w-full sm:w-[480px] md:w-[520px] max-w-full h-[88dvh] sm:h-full bg-[var(--color-ivory)] border-t sm:border-t-0 sm:border-l border-[var(--color-border)] rounded-t-3xl sm:rounded-none shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom sm:slide-in-from-right duration-250 ease-out font-sans"
        >
          {/* Mobile Drag/Grab Pill Indicator */}
          <div className="sm:hidden pt-3 pb-1 flex justify-center">
            <span className="w-12 h-1.5 rounded-full bg-[var(--color-border)]" />
          </div>

          {/* ── Top Header ────────────────────────────────────────────── */}
          <div className="px-5 sm:px-6 py-4 border-b border-[var(--color-border)] flex items-center justify-between gap-4 bg-[var(--color-ivory)] shrink-0">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[var(--color-gold)]" />
              <span className="text-xs uppercase tracking-wider font-semibold text-[var(--color-gold)]">
                Source Document Details
              </span>
            </div>

            <button
              type="button"
              id="citation-drawer-close-btn"
              onClick={onClose}
              className="p-2 rounded-xl text-[var(--color-muted)] hover:text-[var(--color-ink)] hover:bg-[var(--color-surface)] transition-colors cursor-pointer"
              aria-label="Close citation details"
            >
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
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          {/* ── Drawer Scrollable Content ────────────────────────────── */}
          <div data-slot="citation-drawer-body" className="flex-1 overflow-y-auto px-5 sm:px-6 py-5 space-y-6">
            {/* Document Title & Reference Badges */}
            <div className="space-y-3">
              <h2
                id="citation-drawer-title"
                className="font-heading text-2xl sm:text-3xl font-bold leading-tight text-[var(--color-ink)] tracking-tight"
              >
                {docTitle}
              </h2>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                {/* Jurisdiction tag */}
                <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-[var(--color-surface)] border border-[var(--color-gold)]/40 text-[var(--color-ink)]">
                  {jurLabel}
                </span>

                {/* Citation Label */}
                {citationLabel && (
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-ink)]">
                    {citationLabel}
                  </span>
                )}

                {/* Section / Provision reference tag */}
                {citation.section_ref && (
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-[var(--color-surface)] border border-[var(--color-gold)]/50 text-[var(--color-ink)]">
                    {citation.section_ref}
                  </span>
                )}

                {/* Version badge */}
                <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-muted)]">
                  {version ? `Version: ${version}` : "Current Official Text"}
                </span>
              </div>
            </div>

            {/* Official Source Link Action */}
            <div className="p-4 rounded-2xl bg-[var(--color-surface)] border border-[var(--color-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
              <div className="space-y-0.5 min-w-0">
                <span className="text-xs font-semibold text-[var(--color-muted)] uppercase tracking-wider block">
                  Official Verification
                </span>
                <span className="text-sm text-[var(--color-ink)] font-medium block">
                  {sourceUrl ? "Direct access to primary legal record" : "Official repository record"}
                </span>
              </div>

              {sourceUrl ? (
                <a
                  href={sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-4.5 py-2.5 rounded-xl bg-[var(--color-ink)] text-[var(--color-ivory)] hover:bg-[var(--color-gold)] transition-colors duration-150 text-[0.9375rem] font-semibold shadow-2xs shrink-0 cursor-pointer"
                >
                  <span>Open official source</span>
                  <svg
                    className="w-4 h-4 text-[var(--color-gold)]"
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
              ) : (
                <span className="text-[0.875rem] text-[var(--color-muted)] italic">
                  No public web link provided
                </span>
              )}
            </div>

            {/* Exact Statutory / Regulatory Passage */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[var(--color-gold)]">
                  Exact Statutory Passage
                </span>
                <span className="text-xs text-[var(--color-muted)]">
                  Original wording from source
                </span>
              </div>

              <div className="p-4 sm:p-5 rounded-2xl bg-[var(--color-surface)] border border-[var(--color-border)] shadow-2xs">
                <p className="text-[1rem] leading-[1.7] text-[var(--color-ink)] whitespace-pre-wrap select-text font-serif">
                  {passageText}
                </p>
              </div>
            </div>
          </div>

          {/* ── Drawer Footer Notice ─────────────────────────────────── */}
          <div className="p-4 border-t border-[var(--color-border)] bg-[var(--color-ivory)] text-center shrink-0">
            <p className="text-xs text-[var(--color-muted)] select-none">
              Information, not legal advice.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
