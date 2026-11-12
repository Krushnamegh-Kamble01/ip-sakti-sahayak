export type Jurisdiction = "india" | "international";

export function formatJurisdiction(
  val?: Jurisdiction | string | null
): "India" | "International" {
  return val?.toLowerCase() === "international" ? "International" : "India";
}

export type ConfidenceLevel = "high" | "medium" | "low";

export interface CitationItem {
  chunk_id: string;
  document_id: string;
  citation_label: string;
  section_ref: string;
  version: string | null;
  source_url: string | null;
  passage_text: string;
  document_title?: string;
  title?: string;
}

export interface Chat {
  id: string;
  user_id: string;
  title: string;
  jurisdiction: Jurisdiction | string;
  deleted_at: string | null;
  created_at: string;
}

export interface Message {
  id: string;
  chat_id: string;
  user_id: string;
  role: "user" | "assistant";
  content: string;
  citations: CitationItem[] | null;
  confidence: ConfidenceLevel | string | null;
  jurisdiction: Jurisdiction | string;
  created_at: string;
}
