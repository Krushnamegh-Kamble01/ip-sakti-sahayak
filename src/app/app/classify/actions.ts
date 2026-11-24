"use server";

import { createClient } from "@/lib/supabase/server";
import { answerQuestion } from "@/lib/ai/answer";
import {
  CATEGORY_EXPLANATION_QUERIES,
  type ProductResult,
} from "@/lib/classificationTree";
import type { CitationItem, ConfidenceLevel } from "@/types/chat";

export interface RecordedAnswer {
  questionId: number;
  questionText: string;
  selectedOptionLabel: string;
  selectedOptionSublabel?: string;
}

export interface ClassifyResult {
  success: boolean;
  category: ProductResult;
  chatId?: string;
  explanation: string | null;
  citations: CitationItem[];
  confidence: ConfidenceLevel | null;
  limitExceeded?: boolean;
  remainingQuestions?: number;
  noSourcesFound?: boolean;
  error?: string;
}

/**
 * Saves the completed classification to the "classifications" table and retrieves
 * an authoritative statutory explanation by reusing the existing answerQuestion pipeline.
 */
export async function classifyAndExplainAction({
  answers,
  category,
}: {
  answers: RecordedAnswer[];
  category: ProductResult;
}): Promise<ClassifyResult> {
  const supabase = await createClient();

  // 1. Verify user session
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      success: false,
      category,
      explanation: null,
      citations: [],
      confidence: null,
      error: "You must be signed in to classify a product.",
    };
  }

  // 2. Save classification record to the "classifications" table
  try {
    const { error: insertError } = await supabase
      .from("classifications")
      .insert({
        user_id: user.id,
        answers: answers,
        result: category,
        created_at: new Date().toISOString(),
      });

    if (insertError) {
      console.warn("[Classification] Failed to save to classifications table:", insertError.message);
    }
  } catch (err) {
    console.warn("[Classification] Error during classifications table insert:", err);
  }

  // 3. Create a dedicated chat record to hold the explanation exchange
  const fixedQuery = CATEGORY_EXPLANATION_QUERIES[category];
  let createdChatId: string | undefined = undefined;

  try {
    const { data: newChat, error: chatErr } = await supabase
      .from("chats")
      .insert({
        user_id: user.id,
        title: `Product Classification: ${category}`,
        jurisdiction: "india",
        created_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (!chatErr && newChat) {
      createdChatId = newChat.id;
    }
  } catch (err) {
    console.warn("[Classification] Could not create classification chat record:", err);
  }

  if (!createdChatId) {
    return {
      success: true,
      category,
      explanation: null,
      citations: [],
      confidence: null,
      noSourcesFound: true,
    };
  }

  // 4. Generate statutory explanation by reusing existing answerQuestion pipeline
  // This performs embedding search with match_chunks in 'india' jurisdiction,
  // applies the same similarity threshold and answer rules, and counts as 1 question
  // toward the existing daily limit.
  const answerResult = await answerQuestion({
    chatId: createdChatId,
    question: fixedQuery,
    jurisdiction: "india",
  });

  const assistantMsg = answerResult.assistantMessage;
  const citations = Array.isArray(assistantMsg?.citations)
    ? (assistantMsg.citations as CitationItem[])
    : [];

  const confidence = (assistantMsg?.confidence as ConfidenceLevel) || null;
  const explanation = assistantMsg?.content || null;
  const noSourcesFound = citations.length === 0;

  return {
    success: true,
    category,
    chatId: createdChatId,
    explanation,
    citations,
    confidence,
    limitExceeded: answerResult.limitExceeded || false,
    remainingQuestions: answerResult.remainingQuestions,
    noSourcesFound,
    error: answerResult.error || undefined,
  };
}

