import type {
  CitationItem,
  ConfidenceLevel,
  Jurisdiction,
  Message,
} from "./chat";

/**
 * Named constant for minimum vector similarity threshold to trigger LLM generation.
 * As required: start at 0.55.
 */
export const MIN_SIMILARITY_THRESHOLD = 0.55;

/**
 * Standard user-facing messages for quota exhaustion and temporary rate limits.
 */
export const MSG_DAILY_QUOTA_EXHAUSTED =
  "Sahayak has reached its daily usage limit. Please try again later today.";
export const MSG_RATE_LIMITED_OR_BUSY =
  "Sahayak is currently busy, please try again in a minute.";
export const MSG_GENERIC_ERROR =
  "Something went wrong. Please try again.";

/**
 * Type of Gemini API failure for status logging and message presentation.
 */
export type GeminiFailureCase =
  | "daily_quota_exhausted"
  | "rate_limited_or_busy"
  | "other";

export interface AskQuestionParams {
  chatId: string;
  question: string;
  jurisdiction: Jurisdiction;
}

export interface AskQuestionResult {
  success: boolean;
  userMessage?: Message;
  assistantMessage?: Message;
  error?: string;
  limitExceeded?: boolean;
  remainingQuestions?: number;
  noSourcesFound?: boolean;
}

// Re-export common types for convenience in consumers
export type { CitationItem, ConfidenceLevel, Jurisdiction, Message };

