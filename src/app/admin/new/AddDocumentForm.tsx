"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { DOCUMENT_TYPES, type DocumentType, type DocumentJurisdiction, type SourceDocument, type ChunkDraft } from "@/types/admin";
import {
  parseDocumentTextAction,
  createDraftDocumentAction,
  embedAndInsertBatchAction,
  cleanupFailedDocumentAction,
  finalizeDocumentAction,
} from "../actions";

interface AddDocumentFormProps {
  existingDocuments: SourceDocument[];
}

export default function AddDocumentForm({
  existingDocuments,
}: AddDocumentFormProps) {
  const router = useRouter();

  // Form states
  const [title, setTitle] = useState("");
  const [docType, setDocType] = useState<DocumentType>("Act");
  const [jurisdiction, setJurisdiction] = useState<DocumentJurisdiction>("india");
  const [citationLabel, setCitationLabel] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [version, setVersion] = useState("");
  const [effectiveDate, setEffectiveDate] = useState("");
  const [replacesId, setReplacesId] = useState("");

  // Content input mode: 'paste' | 'pdf'
  const [contentMode, setContentMode] = useState<"paste" | "pdf">("paste");
  const [pastedText, setPastedText] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  // Submission / progress state
  const [isProcessing, setIsProcessing] = useState(false);
  const [progressStage, setProgressStage] = useState<string>("");
  const [progressPercent, setProgressPercent] = useState<number>(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    if (!file) {
      setSelectedFile(null);
      return;
    }

    if (file.size > 4 * 1024 * 1024) {
      setErrorMessage("File exceeds 4 MB maximum limit. Please select a smaller PDF.");
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    setErrorMessage(null);
    setSelectedFile(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    // Validation
    if (!title.trim()) {
      setErrorMessage("Please enter a document title.");
      return;
    }
    if (!citationLabel.trim()) {
      setErrorMessage("Please enter a citation label (e.g. 'Patents Act, 1970').");
      return;
    }
    if (contentMode === "paste" && !pastedText.trim()) {
      setErrorMessage("Please paste the legal text of the document.");
      return;
    }
    if (contentMode === "pdf" && !selectedFile) {
      setErrorMessage("Please select a PDF file to upload (maximum 4 MB).");
      return;
    }

    setIsProcessing(true);
    setProgressPercent(5);
    setProgressStage("Extracting text and analyzing legal section headings...");

    let createdDocId: string | null = null;

    try {
      // ── Step 1: Parse Text and Generate Chunks ───────────────────
      const formData = new FormData();
      formData.set("mode", contentMode);
      if (contentMode === "paste") {
        formData.set("text", pastedText.trim());
      } else if (selectedFile) {
        formData.set("file", selectedFile);
      }

      const parseResult = await parseDocumentTextAction(formData);
      if (parseResult.error || !parseResult.chunks) {
        throw new Error(parseResult.error || "Failed to parse document text.");
      }

      const chunks: ChunkDraft[] = parseResult.chunks;
      const totalChunks = chunks.length;

      setProgressPercent(20);
      setProgressStage(`Identified ${totalChunks} structured chunks. Creating document record...`);

      // ── Step 2: Create Draft Document Record ─────────────────────
      const createResult = await createDraftDocumentAction({
        title: title.trim(),
        doc_type: docType,
        jurisdiction,
        citation_label: citationLabel.trim(),
        source_url: sourceUrl.trim() || null,
        version: version.trim() || null,
        effective_date: effectiveDate.trim() || null,
      });

      if (!createResult.success || !createResult.documentId) {
        throw new Error("Could not initialize document record.");
      }

      createdDocId = createResult.documentId;
      setProgressPercent(25);

      // ── Step 3: Embed & Insert in Batches ─────────────────────────
      // Batch size of 10 chunks per call with polite pauses and backoff
      const BATCH_SIZE = 10;
      const MAX_ATTEMPTS = 5;
      let insertedCount = 0;
      const totalBatches = Math.ceil(totalChunks / BATCH_SIZE);

      for (let i = 0; i < totalChunks; i += BATCH_SIZE) {
        const batch = chunks.slice(i, i + BATCH_SIZE);
        const batchNum = Math.floor(i / BATCH_SIZE) + 1;

        // Polite pause between batches to stay under Gemini free-tier rate limits
        if (i > 0) {
          await new Promise((resolve) => setTimeout(resolve, 1500));
        }

        let attempt = 0;
        let batchSuccess = false;

        while (!batchSuccess && attempt < MAX_ATTEMPTS) {
          attempt++;

          setProgressStage(
            `Embedding batch ${batchNum} of ${totalBatches} (${insertedCount} of ${totalChunks} sections)...`
          );

          const result = await embedAndInsertBatchAction({
            documentId: createdDocId,
            jurisdiction,
            chunks: batch,
          });

          // Check if daily quota is exhausted
          if (result.dailyQuotaExhausted) {
            throw new Error(
              result.error || "Gemini's free quota is used up for now. Try again later."
            );
          }

          // Handle rate limit (429 / 503)
          if (result.rateLimited) {
            if (attempt >= MAX_ATTEMPTS) {
              throw new Error("Gemini's free quota is used up for now. Try again later.");
            }

            // Respect API retry delay if provided, else exponential backoff
            let waitSec =
              result.retryAfterSeconds && result.retryAfterSeconds > 0
                ? result.retryAfterSeconds + 1
                : Math.min(60, Math.pow(2, attempt) * 4);

            waitSec = Math.max(5, waitSec);

            // Real-time second countdown so the UI actively updates and never appears frozen
            for (let s = waitSec; s > 0; s--) {
              setProgressStage(
                `Embedded ${insertedCount} of ${totalChunks} sections, waiting for the rate limit (${s}s)...`
              );
              await new Promise((resolve) => setTimeout(resolve, 1000));
            }

            setProgressStage(
              `Retrying batch ${batchNum} of ${totalBatches} (${insertedCount} of ${totalChunks} sections)...`
            );
            continue;
          }

          if (result.error) {
            throw new Error(result.error);
          }

          // Batch successfully embedded and indexed
          batchSuccess = true;
          insertedCount += batch.length;
          const calcPercent = 20 + Math.round((insertedCount / totalChunks) * 72);
          setProgressPercent(calcPercent);
          setProgressStage(
            `Embedded ${insertedCount} of ${totalChunks} sections (${calcPercent}%)...`
          );
        }
      }

      // ── Step 4: Finalize Document & Handle Replacement ───────────
      setProgressStage("Finalizing document status and metadata...");
      setProgressPercent(96);

      await finalizeDocumentAction({
        documentId: createdDocId,
        replacesId: replacesId || null,
      });

      setProgressPercent(100);
      setProgressStage("Complete! Redirecting to library...");

      setTimeout(() => {
        router.push("/admin");
      }, 800);
    } catch (err: unknown) {
      console.error("Document upload/embedding failed:", err);
      const msg = err instanceof Error ? err.message : "An unexpected error occurred during processing.";
      setErrorMessage(msg);

      // Rollback cleanup if document was partly saved
      if (createdDocId) {
        setProgressStage("Cleaning up incomplete document from database...");
        await cleanupFailedDocumentAction(createdDocId);
      }
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-dvh flex flex-col w-full bg-[var(--color-ivory)] text-[var(--color-ink)] font-sans">
      {/* ── Top Header ─────────────────────────────────────────────── */}
      <header className="w-full border-b border-[var(--color-border)] bg-[var(--color-ivory)]/95 backdrop-blur-2xs sticky top-0 z-20">
        <div className="mx-auto w-full max-w-4xl px-4 sm:px-6 py-4 flex items-center justify-between">
          <Link
            href="/admin"
            id="admin-form-back-btn"
            className="inline-flex items-center gap-2 text-[0.9375rem] font-semibold text-[var(--color-ink)] hover:text-[var(--color-gold)] transition-colors cursor-pointer"
          >
            <svg
              className="h-4.5 w-4.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
            </svg>
            <span>Back to Library</span>
          </Link>

          <span className="text-[0.75rem] uppercase tracking-widest text-[var(--color-muted)] font-semibold">
            Add Source Document
          </span>
        </div>
      </header>

      {/* ── Main Form Section ───────────────────────────────────────── */}
      <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <div className="space-y-2 mb-8">
          <div className="flex items-center gap-3">
            <div className="h-0.5 w-6 bg-[var(--color-gold)]" aria-hidden="true" />
            <span className="text-[0.75rem] font-semibold uppercase tracking-widest text-[var(--color-muted)]">
              Index Document
            </span>
          </div>
          <h1 className="font-heading text-3xl sm:text-4xl font-normal text-[var(--color-ink)]">
            Add Source Material
          </h1>
          <p className="text-[1rem] text-[var(--color-muted)] max-w-xl leading-relaxed">
            Upload an Act, Rule, Treaty, or Guideline. Text will be automatically chunked by legal section headings and embedded with Gemini (768-dimensional vectors).
          </p>
        </div>

        {/* Error notification */}
        {errorMessage && (
          <div
            role="alert"
            className="mb-6 p-4 sm:p-5 rounded-2xl border border-red-300 bg-red-50/90 text-red-950 flex items-start gap-3.5 shadow-2xs"
          >
            <span className="h-2.5 w-2.5 rounded-full bg-red-600 mt-2 shrink-0" aria-hidden="true" />
            <div className="flex-1 min-w-0">
              <strong className="font-semibold block text-[1rem] text-red-950">
                {errorMessage.includes("quota") ? "Quota Limit Reached" : "Upload Error"}
              </strong>
              <p className="mt-1 text-[0.9375rem] sm:text-[1rem] leading-relaxed text-red-900 break-words">
                {errorMessage}
              </p>
              {errorMessage.includes("quota") && (
                <p className="mt-2 text-[0.8125rem] sm:text-[0.875rem] text-red-800/80 leading-normal">
                  Any incomplete document data was automatically rolled back so no half-uploaded file is left behind.
                </p>
              )}
            </div>
          </div>
        )}

        {/* Progress indicator during submission */}
        {isProcessing && (
          <div
            aria-live="polite"
            className="mb-8 p-5 sm:p-6 rounded-2xl border border-[var(--color-gold)]/70 bg-[var(--color-surface)] shadow-2xs space-y-3.5"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[0.9375rem] sm:text-[1rem] font-medium text-[var(--color-ink)]">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="inline-block h-2.5 w-2.5 rounded-full bg-[var(--color-gold)] animate-pulse shrink-0" aria-hidden="true" />
                <span className="leading-snug break-words">{progressStage}</span>
              </div>
              <span className="font-bold text-[var(--color-gold)] self-end sm:self-auto shrink-0 tabular-nums text-[1rem]">
                {progressPercent}%
              </span>
            </div>
            {/* Progress bar track */}
            <div className="w-full h-2.5 rounded-full bg-[var(--color-border)] overflow-hidden">
              <div
                className="h-full bg-[var(--color-gold)] transition-all duration-300 rounded-full"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <p className="text-[0.8125rem] sm:text-[0.875rem] text-[var(--color-muted)] leading-relaxed">
              Embedding and indexing chunks safely in batches. Please keep this browser window open.
            </p>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 sm:p-8 space-y-6 shadow-2xs">
            {/* Row 1: Title */}
            <div>
              <label htmlFor="doc-title-input" className="block text-[0.875rem] font-semibold text-[var(--color-ink)] uppercase tracking-wider mb-2">
                Document Title <span className="text-red-700">*</span>
              </label>
              <input
                type="text"
                id="doc-title-input"
                disabled={isProcessing}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. The Patents Act, 1970"
                className="w-full px-4 py-2.5 text-[1rem] bg-[var(--color-ivory)] border border-[var(--color-border)] rounded-xl text-[var(--color-ink)] focus:outline-none focus:border-[var(--color-gold)]"
                required
              />
            </div>

            {/* Row 2: Doc Type & Jurisdiction */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="doc-type-select" className="block text-[0.875rem] font-semibold text-[var(--color-ink)] uppercase tracking-wider mb-2">
                  Document Type <span className="text-red-700">*</span>
                </label>
                <select
                  id="doc-type-select"
                  disabled={isProcessing}
                  value={docType}
                  onChange={(e) => setDocType(e.target.value as DocumentType)}
                  className="w-full px-4 py-2.5 text-[1rem] bg-[var(--color-ivory)] border border-[var(--color-border)] rounded-xl text-[var(--color-ink)] focus:outline-none focus:border-[var(--color-gold)] cursor-pointer"
                >
                  {DOCUMENT_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="doc-jurisdiction-select" className="block text-[0.875rem] font-semibold text-[var(--color-ink)] uppercase tracking-wider mb-2">
                  Jurisdiction <span className="text-red-700">*</span>
                </label>
                <select
                  id="doc-jurisdiction-select"
                  disabled={isProcessing}
                  value={jurisdiction}
                  onChange={(e) => setJurisdiction(e.target.value as DocumentJurisdiction)}
                  className="w-full px-4 py-2.5 text-[1rem] bg-[var(--color-ivory)] border border-[var(--color-border)] rounded-xl text-[var(--color-ink)] focus:outline-none focus:border-[var(--color-gold)] cursor-pointer"
                >
                  <option value="india">India</option>
                  <option value="international">International</option>
                </select>
              </div>
            </div>

            {/* Row 3: Citation Label & Version */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="doc-citation-input" className="block text-[0.875rem] font-semibold text-[var(--color-ink)] uppercase tracking-wider mb-2">
                  Citation Label <span className="text-red-700">*</span>
                </label>
                <input
                  type="text"
                  id="doc-citation-input"
                  disabled={isProcessing}
                  value={citationLabel}
                  onChange={(e) => setCitationLabel(e.target.value)}
                  placeholder="e.g. Patents Act, 1970 (Act No. 39 of 1970)"
                  className="w-full px-4 py-2.5 text-[1rem] bg-[var(--color-ivory)] border border-[var(--color-border)] rounded-xl text-[var(--color-ink)] focus:outline-none focus:border-[var(--color-gold)]"
                  required
                />
              </div>

              <div>
                <label htmlFor="doc-version-input" className="block text-[0.875rem] font-semibold text-[var(--color-ink)] uppercase tracking-wider mb-2">
                  Version Label
                </label>
                <input
                  type="text"
                  id="doc-version-input"
                  disabled={isProcessing}
                  value={version}
                  onChange={(e) => setVersion(e.target.value)}
                  placeholder="e.g. As amended by Act 15 of 2005"
                  className="w-full px-4 py-2.5 text-[1rem] bg-[var(--color-ivory)] border border-[var(--color-border)] rounded-xl text-[var(--color-ink)] focus:outline-none focus:border-[var(--color-gold)]"
                />
              </div>
            </div>

            {/* Row 4: Source URL & Effective Date */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="doc-source-url-input" className="block text-[0.875rem] font-semibold text-[var(--color-ink)] uppercase tracking-wider mb-2">
                  Source URL
                </label>
                <input
                  type="url"
                  id="doc-source-url-input"
                  disabled={isProcessing}
                  value={sourceUrl}
                  onChange={(e) => setSourceUrl(e.target.value)}
                  placeholder="https://ipindia.gov.in/..."
                  className="w-full px-4 py-2.5 text-[1rem] bg-[var(--color-ivory)] border border-[var(--color-border)] rounded-xl text-[var(--color-ink)] focus:outline-none focus:border-[var(--color-gold)]"
                />
              </div>

              <div>
                <label htmlFor="doc-effective-date-input" className="block text-[0.875rem] font-semibold text-[var(--color-ink)] uppercase tracking-wider mb-2">
                  Effective Date
                </label>
                <input
                  type="date"
                  id="doc-effective-date-input"
                  disabled={isProcessing}
                  value={effectiveDate}
                  onChange={(e) => setEffectiveDate(e.target.value)}
                  className="w-full px-4 py-2.5 text-[1rem] bg-[var(--color-ivory)] border border-[var(--color-border)] rounded-xl text-[var(--color-ink)] focus:outline-none focus:border-[var(--color-gold)]"
                />
              </div>
            </div>

            {/* Row 5: Replaces existing document (optional) */}
            <div>
              <label htmlFor="doc-replaces-select" className="block text-[0.875rem] font-semibold text-[var(--color-ink)] uppercase tracking-wider mb-2">
                Replaces Existing Document (Optional)
              </label>
              <select
                id="doc-replaces-select"
                disabled={isProcessing}
                value={replacesId}
                onChange={(e) => setReplacesId(e.target.value)}
                className="w-full px-4 py-2.5 text-[1rem] bg-[var(--color-ivory)] border border-[var(--color-border)] rounded-xl text-[var(--color-ink)] focus:outline-none focus:border-[var(--color-gold)] cursor-pointer"
              >
                <option value="">None (Stand-alone or original document)</option>
                {existingDocuments
                  .filter((d) => d.status === "active")
                  .map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.title} ({d.citation_label}) — {d.version || "original"}
                    </option>
                  ))}
              </select>
              <p className="mt-1.5 text-[0.8125rem] text-[var(--color-muted)]">
                Selecting a document here will automatically archive the previous version upon successful indexing.
              </p>
            </div>

            {/* ── Content Input: Toggle between Paste Text and Upload PDF ── */}
            <div className="pt-4 border-t border-[var(--color-border)] space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <span className="block text-[0.875rem] font-semibold text-[var(--color-ink)] uppercase tracking-wider">
                  Document Content <span className="text-red-700">*</span>
                </span>

                {/* Segmented Mode Control */}
                <div className="inline-flex items-center p-1 rounded-full border border-[var(--color-border)] bg-[var(--color-ivory)] text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setContentMode("paste")}
                    className={`px-3 py-1 rounded-full transition-colors ${
                      contentMode === "paste"
                        ? "bg-[var(--color-surface)] border border-[var(--color-gold)] text-[var(--color-ink)] shadow-2xs"
                        : "text-[var(--color-muted)] hover:text-[var(--color-ink)] border border-transparent"
                    }`}
                  >
                    Paste Text
                  </button>
                  <button
                    type="button"
                    onClick={() => setContentMode("pdf")}
                    className={`px-3 py-1 rounded-full transition-colors ${
                      contentMode === "pdf"
                        ? "bg-[var(--color-surface)] border border-[var(--color-gold)] text-[var(--color-ink)] shadow-2xs"
                        : "text-[var(--color-muted)] hover:text-[var(--color-ink)] border border-transparent"
                    }`}
                  >
                    Upload PDF (4 MB limit)
                  </button>
                </div>
              </div>

              {contentMode === "paste" ? (
                <div>
                  <textarea
                    id="doc-pasted-text"
                    disabled={isProcessing}
                    rows={12}
                    value={pastedText}
                    onChange={(e) => setPastedText(e.target.value)}
                    placeholder="Paste the full statute, rule, treaty, or guideline text here... Legal headings like 'Section 3', 'Article 15', or 'Rule 7' will be recognized automatically."
                    className="w-full px-4 py-3 text-[1rem] leading-relaxed bg-[var(--color-ivory)] border border-[var(--color-border)] rounded-xl text-[var(--color-ink)] placeholder:text-[var(--color-muted)] focus:outline-none focus:border-[var(--color-gold)] resize-y"
                  />
                  <div className="mt-1 flex justify-between text-[0.8125rem] text-[var(--color-muted)]">
                    <span>Legal section headings will be recognized automatically.</span>
                    <span>{pastedText.split(/\s+/).filter(Boolean).length} words</span>
                  </div>
                </div>
              ) : (
                <div className="p-6 rounded-2xl border-2 border-dashed border-[var(--color-border)] bg-[var(--color-ivory)] hover:border-[var(--color-gold)]/70 transition-colors text-center space-y-3">
                  <svg
                    className="h-10 w-10 text-[var(--color-gold)] mx-auto opacity-80"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                  </svg>
                  <div>
                    <label htmlFor="doc-pdf-upload" className="font-heading text-lg font-semibold text-[var(--color-ink)] cursor-pointer hover:text-[var(--color-gold)]">
                      {selectedFile ? selectedFile.name : "Select or drop PDF file"}
                    </label>
                    <p className="text-[0.875rem] text-[var(--color-muted)] mt-1">
                      {selectedFile
                        ? `${(selectedFile.size / (1024 * 1024)).toFixed(2)} MB — Ready to parse`
                        : "PDF files up to 4 MB with readable text (scanned image PDFs without text are not supported)."}
                    </p>
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    id="doc-pdf-upload"
                    accept="application/pdf"
                    disabled={isProcessing}
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <div>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="px-4 py-2 rounded-xl border border-[var(--color-gold)] bg-[var(--color-surface)] text-[0.875rem] font-semibold text-[var(--color-ink)] hover:bg-[var(--color-surface-hover)] transition-colors cursor-pointer"
                    >
                      {selectedFile ? "Choose Different PDF" : "Browse PDF"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <Link
              href="/admin"
              className="px-5 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] text-[0.9375rem] font-semibold text-[var(--color-ink)] hover:bg-[var(--color-surface-hover)] transition-colors cursor-pointer"
            >
              Cancel
            </Link>

            <button
              type="submit"
              id="admin-save-doc-btn"
              disabled={isProcessing}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl border border-[var(--color-gold)] bg-[var(--color-ink)] hover:bg-[var(--color-gold)] text-[var(--color-ivory)] text-[1rem] font-semibold tracking-wide transition-colors duration-150 shadow-2xs cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isProcessing ? (
                <>
                  <svg
                    className="animate-spin h-4.5 w-4.5 text-[var(--color-gold)]"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  <span>Indexing Document...</span>
                </>
              ) : (
                <span>Save &amp; Index Document</span>
              )}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
