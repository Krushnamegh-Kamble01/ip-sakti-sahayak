export const DOCUMENT_TYPES = [
  "Act",
  "Rules",
  "Treaty",
  "Notification",
  "Guideline",
  "Pharmacopoeia",
  "Case law",
  "Other",
] as const;

export type DocumentType = (typeof DOCUMENT_TYPES)[number];
export type DocumentJurisdiction = "india" | "international";
export type DocumentStatus = "active" | "archived";

export interface SourceDocument {
  id: string;
  title: string;
  doc_type: string;
  jurisdiction: DocumentJurisdiction;
  citation_label: string;
  source_url: string | null;
  version: string | null;
  effective_date: string | null;
  status: DocumentStatus;
  replaces_id: string | null;
  created_at: string;
  chunk_count?: number;
}

export interface DocumentChunk {
  id?: string;
  document_id?: string;
  jurisdiction?: DocumentJurisdiction;
  section_ref: string;
  content: string;
  embedding?: number[];
  created_at?: string;
}

export interface ChunkDraft {
  section_ref: string;
  content: string;
}

export interface EmbedBatchResult {
  success?: boolean;
  insertedCount?: number;
  rateLimited?: boolean;
  retryAfterSeconds?: number | null;
  dailyQuotaExhausted?: boolean;
  error?: string;
}

