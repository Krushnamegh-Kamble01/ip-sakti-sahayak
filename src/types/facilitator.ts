export type FacilitatorRequestStatus = "open" | "in_progress" | "closed";

export interface FacilitatorCitationSnapshot {
  citation_label: string;
  section_ref?: string;
}

export interface FacilitatorContextSnapshot {
  question: string;
  answer: string;
  jurisdiction?: string;
  citations?: FacilitatorCitationSnapshot[];
}

export interface EscalationRequest {
  id: string;
  user_id: string;
  chat_id: string | null;
  message_id: string | null;
  message: string | null;
  context: FacilitatorContextSnapshot;
  status: FacilitatorRequestStatus;
  admin_reply: string | null;
  replied_at: string | null;
  created_at: string;
  // Admin-hydrated fields
  user_email?: string | null;
  user_name?: string | null;
}
