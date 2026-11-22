"use client";

import { useState } from "react";
import Link from "next/link";
import type { SavedAnswerItem } from "@/types/saved";
import type { CitationItem } from "@/types/chat";
import { formatJurisdiction } from "@/types/chat";
import CitationDrawer from "@/components/chat/CitationDrawer";
import FacilitatorModal from "@/components/FacilitatorModal";
import type { FacilitatorContextSnapshot } from "@/types/facilitator";
import { removeSavedAnswerAction, updateSavedAnswerNoteAction } from "./actions";

interface SavedAnswersViewProps {
  initialSavedItems: SavedAnswerItem[];
}

export default function SavedAnswersView({
  initialSavedItems,
}: SavedAnswersViewProps) {
  const [savedItems, setSavedItems] = useState<SavedAnswerItem[]>(initialSavedItems);
  const [searchQuery, setSearchQuery] = useState("");

  // Citation details drawer
  const [activeCitation, setActiveCitation] = useState<CitationItem | null>(null);
  const [isCitationDrawerOpen, setIsCitationDrawerOpen] = useState(false);

  // Note editing state
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState("");
  const [isSavingNote, setIsSavingNote] = useState(false);

  // Remove confirmation modal state
  const [confirmRemoveItem, setConfirmRemoveItem] = useState<SavedAnswerItem | null>(null);
  const [isRemoving, setIsRemoving] = useState(false);

  // Facilitator modal state
  const [isFacilitatorOpen, setIsFacilitatorOpen] = useState(false);
  const [facilitatorTarget, setFacilitatorTarget] = useState<{
    chatId?: string | null;
    messageId?: string | null;
    context: FacilitatorContextSnapshot;
  } | null>(null);

  // Filter items by search query
  const filteredItems = savedItems.filter((item) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase().trim();
    return (
      item.question.toLowerCase().includes(q) ||
      item.answer.toLowerCase().includes(q) ||
      (item.note && item.note.toLowerCase().includes(q)) ||
      (item.citations &&
        item.citations.some(
          (c) =>
            c.citation_label.toLowerCase().includes(q) ||
            c.section_ref.toLowerCase().includes(q)
        ))
    );
  });

  const handleStartEditNote = (item: SavedAnswerItem) => {
    setEditingNoteId(item.id);
    setNoteDraft(item.note || "");
  };

  const handleSaveNote = async (id: string) => {
    setIsSavingNote(true);
    try {
      const res = await updateSavedAnswerNoteAction(id, noteDraft);
      if (res.success) {
        setSavedItems((prev) =>
          prev.map((item) =>
            item.id === id ? { ...item, note: noteDraft.trim() || null } : item
          )
        );
        setEditingNoteId(null);
      }
    } finally {
      setIsSavingNote(false);
    }
  };

  const handleConfirmRemove = async () => {
    if (!confirmRemoveItem) return;
    setIsRemoving(true);
    try {
      const res = await removeSavedAnswerAction(confirmRemoveItem.id);
      if (res.success) {
        setSavedItems((prev) => prev.filter((item) => item.id !== confirmRemoveItem.id));
        setConfirmRemoveItem(null);
      }
    } finally {
      setIsRemoving(false);
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8 font-sans">
      {/* ── Page Header ─────────────────────────────────────────────── */}
      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <div className="h-0.5 w-6 bg-[var(--color-gold)]" aria-hidden="true" />
          <span className="text-[0.8125rem] font-semibold uppercase tracking-widest text-[var(--color-muted)]">
            Personal Research Repository
          </span>
        </div>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-normal text-[var(--color-ink)]">
            Saved Answers
          </h1>
          <span className="text-[0.9375rem] font-medium text-[var(--color-muted)]">
            {savedItems.length} {savedItems.length === 1 ? "saved answer" : "saved answers"}
          </span>
        </div>
        <p className="text-[1.0625rem] text-[var(--color-muted)] max-w-3xl leading-relaxed">
          Statutory answers and citations bookmarked from your research conversations. Add notes,
          review citations, or reopen the original conversation.
        </p>
      </div>

      {/* ── Search Bar ──────────────────────────────────────────────── */}
      {savedItems.length > 0 && (
        <div className="relative max-w-md">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[var(--color-muted)]">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <input
            type="text"
            id="saved-search-input"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search questions, answers, or notes..."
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
      )}

      {/* ── Empty State ─────────────────────────────────────────────── */}
      {savedItems.length === 0 ? (
        <div className="p-12 sm:p-16 text-center rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] space-y-4 shadow-2xs">
          <div className="mx-auto w-12 h-12 rounded-2xl bg-[var(--color-ivory)] border border-[var(--color-border)] flex items-center justify-center text-[var(--color-gold)]">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M17.593 3.322c1.1.128 1.907 1.077 1.907 2.185V21L12 17.25 4.5 21V5.507c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0111.186 0z" />
            </svg>
          </div>
          <div className="space-y-1.5 max-w-md mx-auto">
            <h2 className="font-heading text-2xl font-semibold text-[var(--color-ink)]">
              No saved answers yet
            </h2>
            <p className="text-[1rem] text-[var(--color-muted)] leading-relaxed">
              When exploring legal provisions in chat, click the bookmark button under any answer to
              save it here for quick reference and note-taking.
            </p>
          </div>
          <div className="pt-2">
            <Link
              href="/app"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-[var(--color-gold)] bg-[var(--color-ink)] hover:bg-[var(--color-gold)] text-[var(--color-ivory)] text-[1rem] font-semibold transition-all shadow-2xs cursor-pointer"
            >
              <span>Start research in chat</span>
              <svg className="w-4.5 h-4.5 text-[var(--color-gold)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
              </svg>
            </Link>
          </div>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="p-10 text-center rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] space-y-2">
          <p className="text-[1.0625rem] font-semibold text-[var(--color-ink)]">
            No saved answers matched &quot;{searchQuery}&quot;
          </p>
          <p className="text-[0.9375rem] text-[var(--color-muted)]">
            Try a different search query or clear the filter.
          </p>
          <button
            type="button"
            onClick={() => setSearchQuery("")}
            className="text-[0.9375rem] text-[var(--color-gold)] font-semibold hover:underline cursor-pointer pt-1"
          >
            Clear filter
          </button>
        </div>
      ) : (
        /* ── Saved Items List (Newest First) ─────────────────────────── */
        <div className="space-y-6">
          {filteredItems.map((item) => {
            const jurLabel = formatJurisdiction(item.jurisdiction);
            const savedDate = new Date(item.created_at).toLocaleDateString([], {
              year: "numeric",
              month: "short",
              day: "numeric",
            });
            const isEditingThisNote = editingNoteId === item.id;

            return (
              <article
                key={item.id}
                id={`saved-card-${item.id}`}
                className="p-6 sm:p-8 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-2xs space-y-5 transition-colors"
              >
                {/* Header with Jurisdiction Tag & Saved Date */}
                <div className="flex items-center justify-between gap-3 flex-wrap border-b border-[var(--color-border)]/60 pb-3.5">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[0.75rem] font-semibold tracking-wider uppercase bg-[var(--color-ivory)] border border-[var(--color-gold)]/50 text-[var(--color-ink)]">
                      {jurLabel}
                    </span>
                    <span className="text-[0.8125rem] text-[var(--color-muted)]">
                      Saved on {savedDate}
                    </span>
                    {/* Confidence Label: only shown when answer has at least one citation */}
                    {item.citations && item.citations.length > 0 && item.confidence && (() => {
                      const conf = item.confidence.toLowerCase();
                      return (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[var(--color-ivory)] border border-[var(--color-border)] select-none">
                          <span
                            className={`h-2 w-2 rounded-full ${
                              conf === "high"
                                ? "bg-[var(--color-confidence-high-dot)]"
                                : conf === "medium"
                                ? "bg-[var(--color-confidence-medium-dot)]"
                                : "bg-[var(--color-confidence-low-dot)]"
                            }`}
                            aria-hidden="true"
                          />
                          <span
                            className={
                              conf === "high"
                                ? "text-[var(--color-confidence-high-text)] font-semibold"
                                : conf === "medium"
                                ? "text-[var(--color-confidence-medium-text)] font-semibold"
                                : "text-[var(--color-confidence-low-text)] font-medium"
                            }
                          >
                            {conf === "high"
                              ? "High confidence"
                              : conf === "medium"
                              ? "Medium confidence"
                              : "Low confidence"}
                          </span>
                        </span>
                      );
                    })()}
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={() => {
                        setFacilitatorTarget({
                          chatId: item.chat_id,
                          messageId: item.message_id,
                          context: {
                            question: item.question,
                            answer: item.answer,
                            jurisdiction:
                              typeof item.jurisdiction === "string"
                                ? item.jurisdiction
                                : "india",
                            citations: (item.citations || []).map((c) => ({
                              citation_label: c.citation_label,
                              section_ref: c.section_ref,
                            })),
                          },
                        });
                        setIsFacilitatorOpen(true);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-ivory)] hover:border-[var(--color-gold)] text-[0.875rem] font-semibold text-[var(--color-ink)] hover:text-[var(--color-gold)] transition-colors shadow-2xs cursor-pointer"
                      title="Talk to a human facilitator about this answer"
                    >
                      <svg
                        className="w-3.5 h-3.5 text-[var(--color-gold)]"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2}
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"
                        />
                      </svg>
                      <span>Talk to a facilitator</span>
                    </button>

                    <Link
                      href={`/app?c=${item.chat_id}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-ivory)] hover:border-[var(--color-gold)] text-[0.875rem] font-semibold text-[var(--color-ink)] hover:text-[var(--color-gold)] transition-colors shadow-2xs"
                      title="Open conversation in chat workspace"
                    >
                      <span>Open in chat</span>
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
                      </svg>
                    </Link>

                    <button
                      type="button"
                      onClick={() => setConfirmRemoveItem(item)}
                      className="p-1.5 rounded-xl border border-transparent hover:border-red-300 text-[var(--color-muted)] hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/40 dark:hover:text-red-400 transition-colors cursor-pointer"
                      title="Remove from saved answers"
                      aria-label="Remove saved answer"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                      </svg>
                    </button>
                  </div>
                </div>

                {/* Question Section */}
                <div className="space-y-1">
                  <span className="text-[0.75rem] font-bold uppercase tracking-wider text-[var(--color-gold)] block">
                    Question:
                  </span>
                  <p className="font-heading text-xl sm:text-2xl font-semibold text-[var(--color-ink)] leading-snug">
                    {item.question}
                  </p>
                </div>

                {/* Answer Section */}
                <div className="space-y-1.5 p-5 rounded-2xl bg-[var(--color-ivory)] border border-[var(--color-border)] border-l-3 border-l-[var(--color-gold)]">
                  <span className="text-[0.75rem] font-bold uppercase tracking-wider text-[var(--color-gold)] block">
                    Sahayak Answer:
                  </span>
                  <div className="text-[1.0625rem] leading-[1.7] text-[var(--color-ink)] whitespace-pre-wrap select-text">
                    {item.answer}
                  </div>
                </div>

                {/* Citation Chips */}
                {item.citations && item.citations.length > 0 && (
                  <div className="space-y-2 pt-1">
                    <span className="text-[0.75rem] font-bold uppercase tracking-wider text-[var(--color-gold)] block">
                      Cited Statutory Sources:
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {item.citations.map((c, idx) => {
                        const label = `${c.citation_label}${
                          c.section_ref ? `, ${c.section_ref}` : ""
                        }`;
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => {
                              setActiveCitation(c);
                              setIsCitationDrawerOpen(true);
                            }}
                            className="group inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--color-surface)] border border-[var(--color-border)] hover:border-[var(--color-gold)] text-[0.875rem] font-medium text-[var(--color-ink)] transition-all cursor-pointer shadow-2xs"
                            title="Click to view live official document passage"
                          >
                            <svg className="w-3.5 h-3.5 text-[var(--color-gold)] group-hover:scale-110 transition-transform shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" />
                            </svg>
                            <span className="truncate max-w-[280px] sm:max-w-[360px]">{label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* ── Editable Short Note ───────────────────────────────── */}
                <div className="pt-2 border-t border-[var(--color-border)]/60">
                  {isEditingThisNote ? (
                    <div className="space-y-2.5">
                      <label
                        htmlFor={`note-input-${item.id}`}
                        className="text-[0.75rem] font-bold uppercase tracking-wider text-[var(--color-gold)] block"
                      >
                        Personal Research Note:
                      </label>
                      <textarea
                        id={`note-input-${item.id}`}
                        rows={2}
                        value={noteDraft}
                        onChange={(e) => setNoteDraft(e.target.value)}
                        placeholder="Add a brief observation, formulation detail, or citation memo..."
                        className="w-full p-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-ivory)] text-[var(--color-ink)] text-[0.9375rem] focus:outline-none focus:border-[var(--color-gold)] shadow-2xs resize-none"
                        maxLength={500}
                      />
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingNoteId(null)}
                          className="px-3 py-1.5 rounded-lg border border-[var(--color-border)] text-[0.875rem] font-medium text-[var(--color-muted)] hover:text-[var(--color-ink)] cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSaveNote(item.id)}
                          disabled={isSavingNote}
                          className="px-4 py-1.5 rounded-lg border border-[var(--color-gold)] bg-[var(--color-ink)] text-[var(--color-ivory)] hover:bg-[var(--color-gold)] text-[0.875rem] font-semibold transition-colors cursor-pointer disabled:opacity-60"
                        >
                          {isSavingNote ? "Saving..." : "Save Note"}
                        </button>
                      </div>
                    </div>
                  ) : item.note ? (
                    <div className="flex items-start justify-between gap-3 p-3.5 rounded-xl bg-[var(--color-ivory)]/70 border border-[var(--color-border)]">
                      <div className="space-y-0.5 min-w-0">
                        <span className="text-[0.6875rem] font-bold uppercase tracking-wider text-[var(--color-gold)] block">
                          Note:
                        </span>
                        <p className="text-[0.9375rem] text-[var(--color-ink)] whitespace-pre-wrap leading-relaxed">
                          {item.note}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleStartEditNote(item)}
                        className="text-[0.8125rem] text-[var(--color-gold)] hover:underline font-semibold shrink-0 cursor-pointer pt-0.5"
                      >
                        Edit
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleStartEditNote(item)}
                      className="inline-flex items-center gap-1.5 text-[0.875rem] font-medium text-[var(--color-muted)] hover:text-[var(--color-gold)] transition-colors cursor-pointer"
                    >
                      <svg className="w-4 h-4 text-[var(--color-gold)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                      </svg>
                      <span>Add a note to this answer</span>
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* ── Citation Details Side Drawer ────────────────────────────── */}
      <CitationDrawer
        citation={activeCitation}
        isOpen={isCitationDrawerOpen}
        onClose={() => {
          setIsCitationDrawerOpen(false);
          setActiveCitation(null);
        }}
      />

      {/* ── Remove Confirmation Modal ───────────────────────────────── */}
      {confirmRemoveItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[var(--color-overlay)] backdrop-blur-2xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-remove-title"
        >
          <div className="w-full max-w-md p-6 rounded-2xl bg-[var(--color-surface)] border border-[var(--color-border)] shadow-xl space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="space-y-2">
              <h3 id="confirm-remove-title" className="font-heading text-xl font-bold text-[var(--color-ink)]">
                Remove Saved Answer?
              </h3>
              <p className="text-[0.9375rem] text-[var(--color-muted)] leading-relaxed">
                Are you sure you want to remove this answer from your saved bookmarks? The original
                message in your chat will not be deleted.
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setConfirmRemoveItem(null)}
                disabled={isRemoving}
                className="px-4 py-2 rounded-xl border border-[var(--color-border)] text-[0.9375rem] font-medium text-[var(--color-ink)] hover:bg-[var(--color-ivory)] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmRemove}
                disabled={isRemoving}
                className="px-5 py-2 rounded-xl bg-red-700 hover:bg-red-800 text-white text-[0.9375rem] font-semibold transition-colors cursor-pointer disabled:opacity-60"
              >
                {isRemoving ? "Removing..." : "Remove"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Facilitator Guidance Modal / Bottom Sheet ─────────────────── */}
      {facilitatorTarget && (
        <FacilitatorModal
          isOpen={isFacilitatorOpen}
          onClose={() => setIsFacilitatorOpen(false)}
          chatId={facilitatorTarget.chatId}
          messageId={facilitatorTarget.messageId}
          context={facilitatorTarget.context}
        />
      )}
    </div>
  );
}
