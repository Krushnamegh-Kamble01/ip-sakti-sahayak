import type { CitationItem, Jurisdiction } from "./chat";

export interface SavedAnswerItem {
  id: string; // saved_answers.id
  user_id: string;
  message_id: string;
  note: string | null;
  created_at: string; // saved_answers.created_at
  // Hydrated details
  chat_id: string;
  chat_title: string;
  jurisdiction: Jurisdiction | string;
  question: string;
  answer: string;
  citations: CitationItem[] | null;
  confidence: string | null;
  message_created_at: string;
}
