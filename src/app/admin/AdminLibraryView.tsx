"use client";

import { useState } from "react";
import Link from "next/link";
import {
  DOCUMENT_TYPES,
  type DocumentType,
  type SourceDocument,
} from "@/types/admin";
import { formatJurisdiction } from "@/types/chat";
import {
  toggleDocumentStatusAction,
  deleteDocumentAction,
  updateDocumentDetailsAction,
} from "./actions";

interface AdminLibraryViewProps {
  initialDocuments: SourceDocument[];
  openRequestsCount?: number;
}

export default function AdminLibraryView({
  initialDocuments,
  openRequestsCount,
}: AdminLibraryViewProps) {
  const [documents, setDocuments] = useState<SourceDocument[]>(initialDocuments);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "archived">("all");
  const [jurisdictionFilter, setJurisdictionFilter] = useState<"all" | "india" | "international">("all");

  const [confirmDeleteDoc, setConfirmDeleteDoc] = useState<SourceDocument | null>(null);
  const [actionInProgress, setActionInProgress] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Edit details state
  const [editingDoc, setEditingDoc] = useState<SourceDocument | null>(null);
  const [editForm, setEditForm] = useState<{
    title: string;
    doc_type: DocumentType;
    citation_label: string;
    source_url: string;
    version: string;
    effective_date: string;
  }>({
    title: "",
    doc_type: "Act",
    citation_label: "",
    source_url: "",
    version: "",
    effective_date: "",
  });
  const [isSavingEdit, setIsSavingEdit] = useState(false);
  const [editErrorMessage, setEditErrorMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4500);
  };

  // Open Edit Details Modal
  const handleOpenEdit = (doc: SourceDocument) => {
    setEditingDoc(doc);
    setEditForm({
      title: doc.title,
      doc_type: (doc.doc_type as DocumentType) || "Act",
      citation_label: doc.citation_label,
      source_url: doc.source_url || "",
      version: doc.version || "",
      effective_date: doc.effective_date ? doc.effective_date.split("T")[0] : "",
    });
    setEditErrorMessage(null);
  };

  // Submit Edit Details
  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDoc) return;

    if (!editForm.title.trim()) {
      setEditErrorMessage("Document title cannot be empty.");
      return;
    }
    if (!editForm.citation_label.trim()) {
      setEditErrorMessage("Citation label cannot be empty.");
      return;
    }

    setIsSavingEdit(true);
    setEditErrorMessage(null);

    try {
      const result = await updateDocumentDetailsAction({
        documentId: editingDoc.id,
        title: editForm.title.trim(),
        doc_type: editForm.doc_type,
        citation_label: editForm.citation_label.trim(),
        source_url: editForm.source_url.trim() || null,
        version: editForm.version.trim() || null,
        effective_date: editForm.effective_date.trim() || null,
      });

      if (result.error || !result.document) {
        setEditErrorMessage(result.error || "Failed to update document details.");
        return;
      }

      const updated = result.document;
      setDocuments((prev) =>
        prev.map((d) =>
          d.id === editingDoc.id
            ? {
                ...d,
                title: updated.title,
                doc_type: updated.doc_type,
                citation_label: updated.citation_label,
                source_url: updated.source_url,
                version: updated.version,
                effective_date: updated.effective_date,
              }
            : d
        )
      );

      setEditingDoc(null);
      showToast(`Details for "${updated.title}" updated successfully.`);
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Failed to update document details.";
      setEditErrorMessage(msg);
    } finally {
      setIsSavingEdit(false);
    }
  };

  // Toggle Archive / Restore
  const handleToggleStatus = async (doc: SourceDocument) => {
    const nextStatus = doc.status === "active" ? "archived" : "active";
    setActionInProgress(doc.id);
    setErrorMessage(null);

    try {
      await toggleDocumentStatusAction(doc.id, nextStatus);
      setDocuments((prev) =>
        prev.map((d) => (d.id === doc.id ? { ...d, status: nextStatus } : d))
      );
      showToast(
        nextStatus === "archived"
          ? `"${doc.title}" has been archived.`
          : `"${doc.title}" has been restored to active status.`
      );
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to update status";
      setErrorMessage(msg);
    } finally {
      setActionInProgress(null);
    }
  };

  // Delete Document Permanently
  const handleDelete = async (docId: string) => {
    setActionInProgress(docId);
    setErrorMessage(null);

    try {
      await deleteDocumentAction(docId);
      setDocuments((prev) => prev.filter((d) => d.id !== docId));
      setConfirmDeleteDoc(null);
      showToast("Document and all associated chunks permanently deleted.");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to delete document";
      setErrorMessage(msg);
    } finally {
      setActionInProgress(null);
    }
  };

  // Filtered documents
  const filteredDocs = documents.filter((doc) => {
    if (statusFilter !== "all" && doc.status !== statusFilter) return false;
    if (jurisdictionFilter !== "all" && doc.jurisdiction !== jurisdictionFilter) return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = doc.title.toLowerCase().includes(q);
      const matchCitation = doc.citation_label.toLowerCase().includes(q);
      const matchType = doc.doc_type.toLowerCase().includes(q);
      return matchTitle || matchCitation || matchType;
    }

    return true;
  });

  return (
    <div className="min-h-dvh flex flex-col w-full bg-[var(--color-ivory)] text-[var(--color-ink)] font-sans">
      {/* ── Top Header ─────────────────────────────────────────────── */}
      <header className="w-full border-b border-[var(--color-border)] bg-[var(--color-ivory)]/95 backdrop-blur-2xs sticky top-0 z-20">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              href="/app"
              id="admin-back-btn"
              className="inline-flex items-center gap-2 text-[1rem] font-semibold text-[var(--color-ink)] hover:text-[var(--color-gold)] transition-colors cursor-pointer"
            >
              <svg
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
                aria-hidden="true"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
              </svg>
              <span>Back to Workspace</span>
            </Link>

            <span className="text-[var(--color-border)] hidden sm:inline">|</span>

            <span className="text-[0.8125rem] uppercase tracking-widest text-[var(--color-muted)] font-semibold hidden sm:inline">
              Admin Console
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/admin/requests"
              id="admin-nav-requests-btn"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] hover:bg-[var(--color-surface-hover)] hover:border-[var(--color-gold)] text-[var(--color-ink)] text-[1rem] font-semibold transition-colors duration-150 shadow-2xs cursor-pointer"
            >
              <svg className="h-4.5 w-4.5 text-[var(--color-gold)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
              </svg>
              <span>Requests</span>
              {typeof openRequestsCount === "number" && openRequestsCount > 0 && (
                <span className="px-1.5 py-0.2 rounded-full text-xs font-bold bg-[var(--color-gold)] text-white">
                  {openRequestsCount}
                </span>
              )}
            </Link>

            <Link
              href="/admin/new"
              id="admin-add-doc-btn"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[var(--color-gold)] bg-[var(--color-ink)] hover:bg-[var(--color-gold)] text-[var(--color-ivory)] text-[1rem] font-semibold tracking-wide transition-colors duration-150 shadow-2xs cursor-pointer"
            >
              <svg
                className="h-4.5 w-4.5 text-[var(--color-gold)]"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2.5}
                aria-hidden="true"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
              <span>+ Add Document</span>
            </Link>
          </div>
        </div>
      </header>

      {/* ── Main Library Content ───────────────────────────────────── */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
        {/* Title area */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-3">
              <div className="h-0.5 w-6 bg-[var(--color-gold)]" aria-hidden="true" />
              <span className="text-[0.8125rem] font-semibold uppercase tracking-widest text-[var(--color-muted)]">
                Knowledge Base Management
              </span>
            </div>
            <h1 className="font-heading text-3xl sm:text-4xl font-normal text-[var(--color-ink)]">
              Source Documents Library
            </h1>
            <p className="text-[1rem] text-[var(--color-muted)] max-w-2xl leading-relaxed">
              Statutes, rules, treaties, and pharmacopoeia documents indexed with 768-dimensional embeddings for retrieval.
            </p>
          </div>

          <div className="text-left sm:text-right text-[0.9375rem] text-[var(--color-muted)]">
            Total Documents: <strong className="font-semibold text-[var(--color-ink)]">{documents.length}</strong>
          </div>
        </div>

        {/* Notifications */}
        {toastMessage && (
          <div
            role="status"
            className="p-4 rounded-xl border border-[var(--color-gold)]/60 bg-[var(--color-surface)] text-[1rem] text-[var(--color-ink)] flex items-center gap-3 shadow-2xs animate-fadeIn"
          >
            <span className="h-2.5 w-2.5 rounded-full bg-[var(--color-gold)] shrink-0" />
            <span className="font-medium">{toastMessage}</span>
          </div>
        )}

        {errorMessage && (
          <div
            role="alert"
            className="p-4 rounded-xl border border-[var(--color-error-border)] bg-[var(--color-error-bg)] text-[1rem] text-[var(--color-error-text)] flex items-center gap-3 shadow-2xs"
          >
            <span className="h-2.5 w-2.5 rounded-full bg-[var(--color-error-text)] shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Filters and search row */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 p-3.5 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-2xs">
          {/* Search bar */}
          <div className="relative flex-1">
            <svg
              className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-[var(--color-muted)]"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1.8}
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
            </svg>
            <input
              type="text"
              id="admin-search-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by title, citation label, or type..."
              className="w-full pl-11 pr-4 py-2.5 text-[1rem] bg-[var(--color-ivory)] border border-[var(--color-border)] rounded-xl text-[var(--color-ink)] placeholder:text-[var(--color-muted)] focus:outline-none focus:border-[var(--color-gold)]"
            />
          </div>

          {/* Filter dropdowns */}
          <div className="flex items-center gap-2.5 flex-wrap sm:flex-nowrap">
            {/* Status Filter */}
            <select
              id="status-filter-select"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as "all" | "active" | "archived")
              }
              className="px-3.5 py-2.5 text-[1rem] bg-[var(--color-ivory)] border border-[var(--color-border)] rounded-xl text-[var(--color-ink)] focus:outline-none focus:border-[var(--color-gold)] cursor-pointer"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active</option>
              <option value="archived">Archived</option>
            </select>

            {/* Jurisdiction Filter */}
            <select
              id="jurisdiction-filter-select"
              value={jurisdictionFilter}
              onChange={(e) =>
                setJurisdictionFilter(
                  e.target.value as "all" | "india" | "international"
                )
              }
              className="px-3.5 py-2.5 text-[1rem] bg-[var(--color-ivory)] border border-[var(--color-border)] rounded-xl text-[var(--color-ink)] focus:outline-none focus:border-[var(--color-gold)] cursor-pointer"
            >
              <option value="all">All Jurisdictions</option>
              <option value="india">India</option>
              <option value="international">International</option>
            </select>
          </div>
        </div>

        {/* ── Document Table (Desktop) / Stacked Cards (Mobile) ─────── */}
        {filteredDocs.length === 0 ? (
          <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-12 sm:p-16 text-center space-y-4 shadow-2xs">
            <svg
              className="h-12 w-12 text-[var(--color-muted)] mx-auto opacity-70"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1.5}
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
            </svg>
            <div className="space-y-1">
              <h3 className="font-heading text-2xl font-medium text-[var(--color-ink)]">
                No documents found
              </h3>
              <p className="text-[1rem] text-[var(--color-muted)] max-w-sm mx-auto">
                {searchQuery || statusFilter !== "all" || jurisdictionFilter !== "all"
                  ? "Try resetting your search filters."
                  : "Begin indexing source materials to empower legal retrieval."}
              </p>
            </div>
            <div className="pt-2">
              <Link
                href="/admin/new"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[var(--color-gold)] bg-[var(--color-ivory)] text-[1rem] font-semibold text-[var(--color-ink)] hover:bg-[var(--color-surface-hover)] transition-colors"
              >
                + Add First Document
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* Desktop Table View (Hidden on mobile) */}
            <div className="hidden lg:block overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-2xs">
              <table className="w-full text-left text-[1rem] border-collapse">
                <thead>
                  <tr className="border-b border-[var(--color-border)] bg-[var(--color-surface-hover)]/70 text-[0.8125rem] uppercase tracking-wider font-semibold text-[var(--color-muted)] select-none">
                    <th scope="col" className="px-5 py-3.5">Title &amp; Citation</th>
                    <th scope="col" className="px-4 py-3.5">Type</th>
                    <th scope="col" className="px-4 py-3.5">Jurisdiction</th>
                    <th scope="col" className="px-4 py-3.5">Version</th>
                    <th scope="col" className="px-4 py-3.5">Chunks</th>
                    <th scope="col" className="px-4 py-3.5">Status</th>
                    <th scope="col" className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border)] bg-[var(--color-ivory)]">
                  {filteredDocs.map((doc) => {
                    const isBusy = actionInProgress === doc.id;
                    return (
                      <tr key={doc.id} className="hover:bg-[var(--color-surface)]/60 transition-colors">
                        {/* Title & Citation */}
                        <td className="px-5 py-4 min-w-[240px]">
                          <p className="font-heading text-[1.125rem] font-semibold text-[var(--color-ink)] leading-snug">
                            {doc.title}
                          </p>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-[0.9375rem] text-[var(--color-muted)]">
                              {doc.citation_label}
                            </span>
                            {doc.source_url && (
                              <a
                                href={doc.source_url}
                                target="_blank"
                                rel="noreferrer noopener"
                                className="text-[var(--color-gold)] hover:underline text-[0.8125rem]"
                                title="Open Source URL"
                              >
                                ↗ link
                              </a>
                            )}
                          </div>
                        </td>

                        {/* Type */}
                        <td className="px-4 py-4 text-[1rem] text-[var(--color-ink)] whitespace-nowrap">
                          {doc.doc_type}
                        </td>

                        {/* Jurisdiction Tag */}
                        <td className="px-4 py-4 whitespace-nowrap">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[0.8125rem] font-semibold uppercase tracking-wider bg-[var(--color-surface)] border border-[var(--color-gold)]/50 text-[var(--color-ink)]">
                            {formatJurisdiction(doc.jurisdiction)}
                          </span>
                        </td>

                        {/* Version */}
                        <td className="px-4 py-4 text-[0.9375rem] text-[var(--color-muted)] whitespace-nowrap">
                          {doc.version || "—"}
                        </td>

                        {/* Chunks */}
                        <td className="px-4 py-4 text-[1rem] font-medium text-[var(--color-ink)] whitespace-nowrap">
                          {doc.chunk_count ?? 0}
                        </td>

                        {/* Status */}
                        <td className="px-4 py-4 whitespace-nowrap">
                          {doc.status === "active" ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[0.8125rem] font-medium bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 border border-emerald-500/20">
                              <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400" />
                              Active
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[0.8125rem] font-medium bg-amber-500/10 text-amber-800 dark:text-amber-300 border border-amber-500/20">
                              <span className="h-1.5 w-1.5 rounded-full bg-amber-600 dark:bg-amber-400" />
                              Archived
                            </span>
                          )}
                        </td>

                        {/* Actions */}
                        <td className="px-5 py-4 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-2">
                            {/* Edit Details Action Button */}
                            <button
                              type="button"
                              id={`edit-details-btn-${doc.id}`}
                              disabled={isBusy}
                              onClick={() => handleOpenEdit(doc)}
                              className="px-3 py-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] hover:bg-[var(--color-surface-hover)] text-[0.9375rem] font-semibold text-[var(--color-ink)] transition-colors cursor-pointer disabled:opacity-50"
                            >
                              Edit details
                            </button>

                            <button
                              type="button"
                              id={`toggle-status-btn-${doc.id}`}
                              disabled={isBusy}
                              onClick={() => handleToggleStatus(doc)}
                              className="px-3 py-1.5 rounded-lg border border-[var(--color-gold)] bg-[var(--color-ivory)] hover:bg-[var(--color-surface-hover)] text-[0.9375rem] font-semibold text-[var(--color-ink)] transition-colors cursor-pointer disabled:opacity-50"
                            >
                              {doc.status === "active" ? "Archive" : "Restore"}
                            </button>

                            <button
                              type="button"
                              id={`delete-doc-btn-${doc.id}`}
                              disabled={isBusy}
                              onClick={() => setConfirmDeleteDoc(doc)}
                              className="px-3 py-1.5 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 hover:bg-red-100 dark:hover:bg-red-900/60 hover:border-red-300 text-[0.9375rem] font-semibold text-red-700 dark:text-red-300 transition-colors cursor-pointer disabled:opacity-50"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Stacked Cards View (Shown on < lg) */}
            <div className="lg:hidden space-y-4">
              {filteredDocs.map((doc) => {
                const isBusy = actionInProgress === doc.id;
                return (
                  <div
                    key={doc.id}
                    id={`doc-card-${doc.id}`}
                    className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 space-y-3.5 shadow-2xs"
                  >
                    {/* Header Row */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[0.75rem] font-semibold uppercase tracking-wider bg-[var(--color-ivory)] border border-[var(--color-gold)]/50 text-[var(--color-ink)]">
                            {formatJurisdiction(doc.jurisdiction)}
                          </span>
                          <span className="text-[0.875rem] font-medium text-[var(--color-muted)]">
                            {doc.doc_type}
                          </span>
                        </div>
                        <h3 className="font-heading text-xl font-semibold text-[var(--color-ink)] leading-snug">
                          {doc.title}
                        </h3>
                        <p className="text-[0.9375rem] text-[var(--color-muted)] mt-0.5">
                          {doc.citation_label}
                        </p>
                      </div>

                      {/* Status */}
                      <div className="shrink-0">
                        {doc.status === "active" ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[0.8125rem] font-medium bg-emerald-500/10 text-emerald-800 border border-emerald-500/20">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                            Active
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[0.8125rem] font-medium bg-amber-500/10 text-amber-800 border border-amber-500/20">
                            <span className="h-1.5 w-1.5 rounded-full bg-amber-600" />
                            Archived
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Metadata details */}
                    <div className="pt-2 border-t border-[var(--color-border)]/60 flex items-center justify-between text-[0.9375rem] text-[var(--color-muted)]">
                      <span>Version: <strong className="font-semibold text-[var(--color-ink)]">{doc.version || "—"}</strong></span>
                      <span>Chunks: <strong className="font-semibold text-[var(--color-ink)]">{doc.chunk_count ?? 0}</strong></span>
                    </div>

                    {/* Action buttons */}
                    <div className="pt-2 flex items-center justify-end gap-2 flex-wrap">
                      <button
                        type="button"
                        id={`mobile-edit-btn-${doc.id}`}
                        disabled={isBusy}
                        onClick={() => handleOpenEdit(doc)}
                        className="px-3.5 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-ivory)] hover:bg-[var(--color-surface-hover)] text-[0.9375rem] font-semibold text-[var(--color-ink)] transition-colors cursor-pointer disabled:opacity-50"
                      >
                        Edit details
                      </button>

                      <button
                        type="button"
                        id={`mobile-toggle-btn-${doc.id}`}
                        disabled={isBusy}
                        onClick={() => handleToggleStatus(doc)}
                        className="px-3.5 py-2 rounded-xl border border-[var(--color-gold)] bg-[var(--color-ivory)] hover:bg-[var(--color-surface-hover)] text-[0.9375rem] font-semibold text-[var(--color-ink)] transition-colors cursor-pointer disabled:opacity-50"
                      >
                        {doc.status === "active" ? "Archive" : "Restore"}
                      </button>

                      <button
                        type="button"
                        id={`mobile-delete-btn-${doc.id}`}
                        disabled={isBusy}
                        onClick={() => setConfirmDeleteDoc(doc)}
                        className="px-3.5 py-2 rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 hover:bg-red-100 dark:hover:bg-red-900/60 text-[0.9375rem] font-semibold text-red-700 dark:text-red-300 transition-colors cursor-pointer disabled:opacity-50"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </main>

      {/* ── EDIT DETAILS MODAL ─────────────────────────────────────── */}
      {editingDoc && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-doc-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[var(--color-overlay)] backdrop-blur-xs overflow-y-auto"
        >
          <div className="w-full max-w-xl rounded-2xl border border-[var(--color-border)] bg-[var(--color-ivory)] p-6 sm:p-8 space-y-6 shadow-2xl my-8">
            <div className="flex items-start justify-between gap-4 pb-3 border-b border-[var(--color-border)]">
              <div>
                <span className="text-[0.75rem] uppercase tracking-widest text-[var(--color-gold)] font-semibold block mb-1">
                  Metadata Update
                </span>
                <h2
                  id="edit-doc-modal-title"
                  className="font-heading text-2xl sm:text-3xl font-semibold text-[var(--color-ink)]"
                >
                  Edit Document Details
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setEditingDoc(null)}
                className="text-[var(--color-muted)] hover:text-[var(--color-ink)] p-1 rounded-lg transition-colors cursor-pointer"
                aria-label="Close dialog"
              >
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Error in modal */}
            {editErrorMessage && (
              <div
                role="alert"
                className="p-4 rounded-xl border border-[var(--color-error-border)] bg-[var(--color-error-bg)] text-[1rem] text-[var(--color-error-text)] flex items-start gap-3 shadow-2xs"
              >
                <span className="h-2.5 w-2.5 rounded-full bg-[var(--color-error-text)] mt-2 shrink-0" />
                <span>{editErrorMessage}</span>
              </div>
            )}

            {/* Non-editable Jurisdiction Banner */}
            <div className="p-3.5 rounded-xl bg-[var(--color-surface)] border border-[var(--color-border)] flex items-center justify-between gap-3 text-[0.9375rem]">
              <div className="flex items-center gap-2">
                <svg className="h-4.5 w-4.5 text-[var(--color-gold)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
                </svg>
                <span className="text-[var(--color-muted)]">Jurisdiction:</span>
                <strong className="font-semibold text-[var(--color-ink)]">
                  {formatJurisdiction(editingDoc.jurisdiction)}
                </strong>
              </div>
              <span className="text-[0.75rem] uppercase tracking-wider text-[var(--color-muted)] font-semibold">
                Non-editable
              </span>
            </div>

            {/* Edit Form */}
            <form onSubmit={handleSaveEdit} className="space-y-4.5">
              {/* Title */}
              <div>
                <label
                  htmlFor="edit-doc-title"
                  className="block text-[0.875rem] font-semibold text-[var(--color-ink)] uppercase tracking-wider mb-1.5"
                >
                  Document Title <span className="text-red-700">*</span>
                </label>
                <input
                  type="text"
                  id="edit-doc-title"
                  required
                  disabled={isSavingEdit}
                  value={editForm.title}
                  onChange={(e) =>
                    setEditForm({ ...editForm, title: e.target.value })
                  }
                  className="w-full px-4 py-2.5 text-[1rem] bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl text-[var(--color-ink)] focus:outline-none focus:border-[var(--color-gold)]"
                />
              </div>

              {/* Doc Type */}
              <div>
                <label
                  htmlFor="edit-doc-type"
                  className="block text-[0.875rem] font-semibold text-[var(--color-ink)] uppercase tracking-wider mb-1.5"
                >
                  Document Type <span className="text-red-700">*</span>
                </label>
                <select
                  id="edit-doc-type"
                  disabled={isSavingEdit}
                  value={editForm.doc_type}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      doc_type: e.target.value as DocumentType,
                    })
                  }
                  className="w-full px-4 py-2.5 text-[1rem] bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl text-[var(--color-ink)] focus:outline-none focus:border-[var(--color-gold)] cursor-pointer"
                >
                  {DOCUMENT_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              {/* Citation Label */}
              <div>
                <label
                  htmlFor="edit-doc-citation"
                  className="block text-[0.875rem] font-semibold text-[var(--color-ink)] uppercase tracking-wider mb-1.5"
                >
                  Citation Label <span className="text-red-700">*</span>
                </label>
                <input
                  type="text"
                  id="edit-doc-citation"
                  required
                  disabled={isSavingEdit}
                  value={editForm.citation_label}
                  onChange={(e) =>
                    setEditForm({ ...editForm, citation_label: e.target.value })
                  }
                  className="w-full px-4 py-2.5 text-[1rem] bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl text-[var(--color-ink)] focus:outline-none focus:border-[var(--color-gold)]"
                />
              </div>

              {/* Source URL & Version */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="edit-doc-source-url"
                    className="block text-[0.875rem] font-semibold text-[var(--color-ink)] uppercase tracking-wider mb-1.5"
                  >
                    Source URL
                  </label>
                  <input
                    type="url"
                    id="edit-doc-source-url"
                    disabled={isSavingEdit}
                    value={editForm.source_url}
                    onChange={(e) =>
                      setEditForm({ ...editForm, source_url: e.target.value })
                    }
                    placeholder="https://..."
                    className="w-full px-4 py-2.5 text-[1rem] bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl text-[var(--color-ink)] focus:outline-none focus:border-[var(--color-gold)]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="edit-doc-version"
                    className="block text-[0.875rem] font-semibold text-[var(--color-ink)] uppercase tracking-wider mb-1.5"
                  >
                    Version
                  </label>
                  <input
                    type="text"
                    id="edit-doc-version"
                    disabled={isSavingEdit}
                    value={editForm.version}
                    onChange={(e) =>
                      setEditForm({ ...editForm, version: e.target.value })
                    }
                    placeholder="e.g. As amended in 2005"
                    className="w-full px-4 py-2.5 text-[1rem] bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl text-[var(--color-ink)] focus:outline-none focus:border-[var(--color-gold)]"
                  />
                </div>
              </div>

              {/* Effective Date */}
              <div>
                <label
                  htmlFor="edit-doc-effective-date"
                  className="block text-[0.875rem] font-semibold text-[var(--color-ink)] uppercase tracking-wider mb-1.5"
                >
                  Effective Date
                </label>
                <input
                  type="date"
                  id="edit-doc-effective-date"
                  disabled={isSavingEdit}
                  value={editForm.effective_date}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      effective_date: e.target.value,
                    })
                  }
                  className="w-full px-4 py-2.5 text-[1rem] bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl text-[var(--color-ink)] focus:outline-none focus:border-[var(--color-gold)]"
                />
              </div>

              {/* Buttons */}
              <div className="pt-3 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-3 border-t border-[var(--color-border)]">
                <button
                  type="button"
                  id="cancel-edit-doc-btn"
                  onClick={() => setEditingDoc(null)}
                  disabled={isSavingEdit}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] text-[1rem] font-semibold text-[var(--color-ink)] hover:bg-[var(--color-surface-hover)] transition-colors cursor-pointer text-center"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  id="save-edit-doc-btn"
                  disabled={isSavingEdit}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl border border-[var(--color-gold)] bg-[var(--color-ink)] hover:bg-[var(--color-gold)] text-[var(--color-ivory)] text-[1rem] font-semibold tracking-wide transition-colors duration-150 shadow-2xs cursor-pointer disabled:opacity-50"
                >
                  {isSavingEdit ? (
                    <>
                      <svg
                        className="animate-spin h-4.5 w-4.5 text-[var(--color-gold)]"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      <span>Saving...</span>
                    </>
                  ) : (
                    <span>Save Changes</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Confirmation Modal for Permanent Delete ────────────────── */}
      {confirmDeleteDoc && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-delete-doc-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[var(--color-overlay)] backdrop-blur-xs"
        >
          <div className="w-full max-w-md rounded-2xl border border-[var(--color-border)] bg-[var(--color-ivory)] p-6 space-y-4.5 shadow-xl">
            <div className="flex items-start gap-3.5">
              <div className="p-2.5 rounded-full bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-300 shrink-0">
                <svg
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                  aria-hidden="true"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
                </svg>
              </div>

              <div className="space-y-1.5">
                <h3
                  id="confirm-delete-doc-title"
                  className="font-heading text-xl font-semibold text-[var(--color-ink)]"
                >
                  Delete document permanently?
                </h3>
                <p className="text-[0.9375rem] text-[var(--color-muted)] leading-relaxed">
                  This permanently removes <strong>&quot;{confirmDeleteDoc.title}&quot;</strong> and all of its <strong>{confirmDeleteDoc.chunk_count ?? 0} indexed chunks</strong> from the database. This action cannot be undone.
                </p>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-3">
              <button
                type="button"
                id="cancel-delete-doc-btn"
                onClick={() => setConfirmDeleteDoc(null)}
                className="px-5 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] text-[0.9375rem] font-semibold text-[var(--color-ink)] hover:bg-[var(--color-surface-hover)] transition-colors cursor-pointer"
              >
                Cancel
              </button>

              <button
                type="button"
                id="confirm-delete-doc-btn"
                disabled={actionInProgress === confirmDeleteDoc.id}
                onClick={() => handleDelete(confirmDeleteDoc.id)}
                className="px-5 py-2.5 rounded-xl bg-red-700 text-[0.9375rem] font-semibold text-white hover:bg-red-800 transition-colors cursor-pointer disabled:opacity-50"
              >
                {actionInProgress === confirmDeleteDoc.id ? "Deleting..." : "Delete Forever"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
