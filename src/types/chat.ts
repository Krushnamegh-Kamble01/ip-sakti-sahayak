export type Jurisdiction = "india" | "international";

export function formatJurisdiction(
  val?: Jurisdiction | string | null
): "India" | "International" {
  return val?.toLowerCase() === "international" ? "International" : "India";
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
  citations: unknown | null;
  confidence: string | number | null;
  jurisdiction: Jurisdiction | string;
  created_at: string;
}
