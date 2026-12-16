"use server";

import { createClient, getCachedUserResult } from "@/lib/supabase/server";
import {
  splitIntoChunks,
  splitIntoChunksWithDebug,
  computeDocumentQualityWarnings,
  type ProvisionDebugItem,
  type DocumentQualityWarnings,
} from "@/lib/chunker";
import {
  DOCUMENT_TYPES,
  type DocumentType,
  type ChunkDraft,
  type DocumentJurisdiction,
  type EmbedBatchResult,
  type SourceDocument,
} from "@/types/admin";

export interface DocumentExtractionStats {
  totalPages: number;
  pagesWithText: number;
  totalWords: number;
  totalCharacters: number;
}


/**
 * Validates the currently authenticated session against ADMIN_EMAIL
 */
async function getAdminSession() {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await getCachedUserResult();

  if (error || !user) {
    throw new Error("Unauthorized: Please sign in to access admin tools.");
  }

  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (!adminEmail || user.email?.trim().toLowerCase() !== adminEmail) {
    throw new Error("Forbidden: You do not have administrator permissions.");
  }

  return { user, supabase };
}

/**
 * Parses pasted text or uploaded PDF file (max 4 MB) and splits it into chunks.
 */
export async function parseDocumentTextAction(formData: FormData) {
  await getAdminSession();

  const mode = formData.get("mode") as "paste" | "pdf";
  const docType = (formData.get("doc_type") as string) || undefined;

  let extractedText = "";
  let totalPages = 1;
  let pagesWithText = 1;

  if (mode === "paste") {
    extractedText = (formData.get("text") as string) || "";
    totalPages = 1;
    pagesWithText = extractedText.trim() ? 1 : 0;
  } else if (mode === "pdf") {
    const file = formData.get("file") as File | null;
    if (!file) {
      return { error: "No PDF file provided." };
    }

    // 4 MB Limit check
    const MAX_SIZE = 4 * 1024 * 1024;
    if (file.size > MAX_SIZE) {
      return {
        error: `File exceeds the 4 MB limit (file size: ${(file.size / (1024 * 1024)).toFixed(2)} MB).`,
      };
    }

    try {
      const arrayBuffer = await file.arrayBuffer();
      const uint8Array = new Uint8Array(arrayBuffer);

      // Dynamically import unpdf for serverless text extraction
      const { extractText } = await import("unpdf");
      const { text: pages, totalPages: rawTotalPages } = await extractText(
        uint8Array,
        { mergePages: false }
      );
      const pagesArray = Array.isArray(pages) ? pages : [pages];
      totalPages = rawTotalPages || pagesArray.length;
      pagesWithText = pagesArray.filter((p) => p && p.trim().length > 0).length;
      extractedText = pagesArray
        .map((p) => (p || "").trim())
        .filter(Boolean)
        .join("\n\n");
    } catch (pdfErr: unknown) {
      const err = pdfErr as { name?: string; message?: string } | null;
      const isPassword =
        err?.name === "PasswordException" ||
        /password/i.test(err?.message || "");

      if (isPassword) {
        return {
          error:
            "This PDF file is password-protected. Please remove the password and try again.",
        };
      }

      return {
        error:
          "Could not read this PDF file. The file may be corrupt or formatted improperly.",
      };
    }

    // Check if the PDF has readable text or is a scanned image
    if (!extractedText || extractedText.trim().length < 20) {
      return {
        error:
          "No text found in this PDF (it appears to be a scanned PDF). Please provide a text-readable PDF or paste the text directly.",
      };
    }
  }

  const trimmed = extractedText.trim();
  if (!trimmed) {
    return { error: "No usable text content provided." };
  }

  const totalWords = trimmed.split(/\s+/).filter(Boolean).length;
  const totalCharacters = trimmed.length;

  const { chunks, debugItems } = splitIntoChunksWithDebug(trimmed, docType);
  if (chunks.length === 0) {
    return { error: "Could not create valid chunks from this content." };
  }

  const qualityWarnings = computeDocumentQualityWarnings(chunks, trimmed, docType);

  return {
    success: true,
    chunks,
    totalChunks: chunks.length,
    characterCount: totalCharacters,
    rawText: trimmed,
    extractionStats: {
      totalPages,
      pagesWithText,
      totalWords,
      totalCharacters,
    },
    debugItems,
    qualityWarnings,
  };
}

/**
 * Creates the initial document record in the "documents" table.
 */
export async function createDraftDocumentAction(docData: {
  title: string;
  doc_type: string;
  jurisdiction: DocumentJurisdiction;
  citation_label: string;
  source_url?: string | null;
  version?: string | null;
  effective_date?: string | null;
}) {
  const { supabase } = await getAdminSession();

  const insertPayload = {
    title: docData.title.trim(),
    doc_type: docData.doc_type,
    jurisdiction: docData.jurisdiction,
    citation_label: docData.citation_label.trim(),
    source_url: docData.source_url?.trim() || null,
    version: docData.version?.trim() || null,
    effective_date: docData.effective_date?.trim() || null,
    status: "active",
    replaces_id: null,
    created_at: new Date().toISOString(),
  };

  const { data, error } = await supabase
    .from("documents")
    .insert(insertPayload)
    .select("id")
    .single();

  if (error || !data) {
    throw new Error(error?.message || "Failed to create document record.");
  }

  return { success: true, documentId: data.id as string };
}

/**
 * Helper to safely extract rate limit delay and quota exhaustion indicators
 * from Gemini error responses without exposing raw payloads or credentials.
 */
function parseGeminiEmbeddingError(
  errorText: string,
  headers: Headers
): { retryAfterSeconds: number | null; isDailyQuotaExhausted: boolean } {
  let retryAfterSeconds: number | null = null;
  let isDailyQuotaExhausted = false;

  // 1. Inspect HTTP response headers for Retry-After
  const retryHeader = headers.get("retry-after");
  if (retryHeader) {
    const parsed = parseInt(retryHeader, 10);
    if (!isNaN(parsed) && parsed > 0) {
      retryAfterSeconds = parsed;
    }
  }

  // 2. Parse Google RPC error payload if present
  try {
    const parsedJson = JSON.parse(errorText);
    const details = parsedJson?.error?.details;
    const errorMsg = parsedJson?.error?.message || "";

    if (Array.isArray(details)) {
      for (const item of details) {
        // Look for RetryInfo (e.g. retryDelay: "24.321s")
        if (item["@type"]?.includes("RetryInfo") && item.retryDelay) {
          const delayStr = String(item.retryDelay);
          const match = delayStr.match(/([\d.]+)s?/);
          if (match) {
            const sec = parseFloat(match[1]);
            if (!isNaN(sec) && sec > 0) {
              retryAfterSeconds = Math.ceil(sec);
            }
          }
        }

        // Check for specific Daily quota metrics
        const metadataStr = JSON.stringify(item?.metadata || {});
        const violationsStr = JSON.stringify(item?.violations || []);
        if (
          /perday|requestsperday|embeddingsperday|daily/i.test(metadataStr) ||
          /perday|requestsperday|embeddingsperday|daily/i.test(violationsStr)
        ) {
          isDailyQuotaExhausted = true;
        }
      }
    }

    if (/daily limit exceeded|free tier daily quota/i.test(errorMsg)) {
      isDailyQuotaExhausted = true;
    }
  } catch {
    // Non-JSON response, ignore
  }

  return { retryAfterSeconds, isDailyQuotaExhausted };
}

/**
 * Embeds a batch of chunks using Gemini API and inserts them into "document_chunks".
 * Safe against rate limits (429/503) without leaking keys or raw error responses.
 */
export async function embedAndInsertBatchAction(payload: {
  documentId: string;
  jurisdiction: DocumentJurisdiction;
  chunks: ChunkDraft[];
}): Promise<EmbedBatchResult> {
  const { supabase } = await getAdminSession();
  const apiKey = process.env.GEMINI_API_KEY?.trim();

  if (!apiKey) {
    return { error: "Server configuration error: GEMINI_API_KEY is not set." };
  }

  const { documentId, jurisdiction, chunks } = payload;
  if (!chunks || chunks.length === 0) {
    return { success: true, insertedCount: 0 };
  }

  // Build batch embed request
  const requests = chunks.map((c) => ({
    model: "models/gemini-embedding-001",
    content: {
      parts: [{ text: `${c.section_ref}\n\n${c.content}`.trim() }],
    },
    outputDimensionality: 768,
  }));

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-embedding-001:batchEmbedContents?key=${apiKey}`;

  let response: Response;
  try {
    response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ requests }),
    });
  } catch {
    // Network connectivity issue - prompt client to retry safely
    console.warn("[Gemini Embedding] Network connection error during embedding fetch");
    return {
      rateLimited: true,
      retryAfterSeconds: 5,
    };
  }

  // Rate limited (429) or Service Unavailable (503)
  if (response.status === 429 || response.status === 503) {
    const errorText = await response.text();
    const { retryAfterSeconds, isDailyQuotaExhausted } = parseGeminiEmbeddingError(
      errorText,
      response.headers
    );

    // Safe server logging: NEVER print API key or full response body
    console.warn(
      `[Gemini Embedding] Rate limited (HTTP ${response.status}). Daily quota exhausted: ${isDailyQuotaExhausted}. Suggested delay: ${retryAfterSeconds ?? "default"}s.`
    );

    if (isDailyQuotaExhausted) {
      return {
        dailyQuotaExhausted: true,
        error: "Gemini's free quota is used up for now. Try again later.",
      };
    }

    return {
      rateLimited: true,
      retryAfterSeconds: retryAfterSeconds || null,
    };
  }

  if (!response.ok) {
    console.error(`[Gemini Embedding] API error HTTP status ${response.status}`);
    return {
      error: `Embedding service temporarily unavailable (${response.status}). Please try again later.`,
    };
  }

  let jsonResult: { embeddings?: Array<{ values: number[] }> };
  try {
    jsonResult = await response.json();
  } catch {
    return { error: "Failed to parse response from embedding service." };
  }

  const embeddings = jsonResult?.embeddings;
  if (!embeddings || !Array.isArray(embeddings) || embeddings.length !== chunks.length) {
    return { error: "Embedding API returned an unexpected number of vectors." };
  }

  // Prepare database rows
  const rows = chunks.map((c, idx) => ({
    document_id: documentId,
    jurisdiction,
    section_ref: c.section_ref,
    content: c.content,
    embedding: embeddings[idx].values,
    created_at: new Date().toISOString(),
  }));

  const { error: insertError } = await supabase
    .from("document_chunks")
    .insert(rows);

  if (insertError) {
    console.error("[Database] Error inserting document chunks:", insertError.message);
    return { error: `Failed to save document chunks: ${insertError.message}` };
  }

  return { success: true, insertedCount: rows.length };
}

/**
 * Removes a partly saved document and any associated chunks if processing fails.
 */
export async function cleanupFailedDocumentAction(documentId: string) {
  const { supabase } = await getAdminSession();

  try {
    const { error: chunkErr } = await supabase
      .from("document_chunks")
      .delete()
      .eq("document_id", documentId);
    if (chunkErr) {
      console.warn("[Admin Cleanup] Chunk cleanup issue:", chunkErr.message);
    }

    const { error: docErr } = await supabase
      .from("documents")
      .delete()
      .eq("id", documentId);
    if (docErr) {
      console.warn("[Admin Cleanup] Document cleanup issue:", docErr.message);
    }

    return { success: !docErr };
  } catch (err) {
    console.error("[Admin Cleanup] Error during rollback cleanup:", err);
    return { success: false };
  }
}

/**
 * Finalizes document creation, archiving replaced document if applicable.
 */
export async function finalizeDocumentAction(payload: {
  documentId: string;
  replacesId?: string | null;
}) {
  const { supabase } = await getAdminSession();
  const { documentId, replacesId } = payload;

  if (replacesId) {
    // 1. Archive previous document
    const { error: archiveError } = await supabase
      .from("documents")
      .update({ status: "archived" })
      .eq("id", replacesId);

    if (archiveError) {
      console.warn("Could not archive replaced document:", archiveError.message);
    }

    // 2. Link replaces_id on the newly created document
    await supabase
      .from("documents")
      .update({ replaces_id: replacesId })
      .eq("id", documentId);
  }

  return { success: true };
}

/**
 * Toggles a document status between "active" and "archived".
 */
export async function toggleDocumentStatusAction(
  documentId: string,
  nextStatus: "active" | "archived"
) {
  const { supabase } = await getAdminSession();

  const { error } = await supabase
    .from("documents")
    .update({ status: nextStatus })
    .eq("id", documentId);

  if (error) {
    throw new Error(error.message);
  }

  return { success: true };
}

/**
 * Permanently deletes a document and all its chunks.
 */
export async function deleteDocumentAction(documentId: string) {
  const { supabase } = await getAdminSession();

  // 1. Delete chunks first
  const { error: chunkErr } = await supabase
    .from("document_chunks")
    .delete()
    .eq("document_id", documentId);

  if (chunkErr) {
    throw new Error(chunkErr.message);
  }

  // 2. Delete document
  const { error: docErr } = await supabase
    .from("documents")
    .delete()
    .eq("id", documentId);

  if (docErr) {
    throw new Error(docErr.message);
  }

  return { success: true };
}

/**
 * Updates metadata details for an existing document without re-embedding.
 * Jurisdiction is deliberately not editable. Admin-only re-checked on server.
 */
export async function updateDocumentDetailsAction(payload: {
  documentId: string;
  title: string;
  doc_type: string;
  citation_label: string;
  source_url?: string | null;
  version?: string | null;
  effective_date?: string | null;
}) {
  const { supabase } = await getAdminSession();

  const title = payload.title?.trim();
  const citationLabel = payload.citation_label?.trim();
  const docType = payload.doc_type?.trim();

  if (!payload.documentId) {
    return { error: "Missing document ID." };
  }
  if (!title) {
    return { error: "Document title cannot be empty." };
  }
  if (!citationLabel) {
    return { error: "Citation label cannot be empty." };
  }
  if (!DOCUMENT_TYPES.includes(docType as DocumentType)) {
    return { error: "Invalid document type selected." };
  }

  const { data, error } = await supabase
    .from("documents")
    .update({
      title,
      doc_type: docType,
      citation_label: citationLabel,
      source_url: payload.source_url?.trim() || null,
      version: payload.version?.trim() || null,
      effective_date: payload.effective_date?.trim() || null,
    })
    .eq("id", payload.documentId)
    .select()
    .single();

  if (error || !data) {
    console.error("[Admin Update] Error updating document details:", error?.message);
    return { error: error?.message || "Failed to update document details." };
  }

  return { success: true, document: data as SourceDocument };
}

/**
 * Lists all documents with chunk counts.
 */
export async function listDocumentsAction(): Promise<SourceDocument[]> {
  const { supabase } = await getAdminSession();

  const { data, error } = await supabase
    .from("documents")
    .select("*, document_chunks(count)")
    .order("created_at", { ascending: false });

  if (error || !data) {
    throw new Error(error?.message || "Failed to load documents library.");
  }

  return (data as unknown as Array<SourceDocument & { document_chunks?: { count: number }[] }>).map((doc) => ({
    id: doc.id,
    title: doc.title,
    doc_type: doc.doc_type,
    jurisdiction: doc.jurisdiction,
    citation_label: doc.citation_label,
    source_url: doc.source_url,
    version: doc.version,
    effective_date: doc.effective_date,
    status: doc.status,
    replaces_id: doc.replaces_id,
    created_at: doc.created_at,
    chunk_count: doc.document_chunks?.[0]?.count ?? 0,
  }));
}
