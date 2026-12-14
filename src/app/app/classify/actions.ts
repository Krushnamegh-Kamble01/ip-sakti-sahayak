"use server";

import { createClient } from "@/lib/supabase/server";
import { answerMultiTopicQuestion, MSG_GENERIC_ERROR } from "@/lib/ai/answer";
import {
  CATEGORY_EXPLANATION_TOPICS,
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
 * an authoritative statutory explanation by running per-topic sub-queries.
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
    console.error(
      "[Classify Failure] Reason: User not signed in during classification action.",
      authError?.message || ""
    );
    return {
      success: false,
      category,
      explanation: null,
      citations: [],
      confidence: null,
      noSourcesFound: false,
      error: MSG_GENERIC_ERROR,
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
      console.warn(
        "[Classify Failure] Reason: Failed saving record to classifications table:",
        insertError.message
      );
    }
  } catch (err) {
    console.warn(
      "[Classify Failure] Reason: Exception during classifications table insert:",
      err instanceof Error ? err.message : "unknown"
    );
  }

  // 3. Create a dedicated chat record to hold the explanation exchange
  const topicSubQueries = CATEGORY_EXPLANATION_TOPICS[category];
  let createdChatId: string | undefined = undefined;
  let chatCreateErrMsg = "";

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
    } else {
      chatCreateErrMsg = chatErr?.message || "no record returned";
    }
  } catch (err) {
    chatCreateErrMsg = err instanceof Error ? err.message : "unknown exception";
  }

  if (!createdChatId) {
    console.error(
      "[Classify Failure] Reason: Could not create classification chat record:",
      chatCreateErrMsg
    );
    return {
      success: false,
      category,
      explanation: null,
      citations: [],
      confidence: null,
      noSourcesFound: false,
      error: MSG_GENERIC_ERROR,
    };
  }

  // 4. Generate statutory explanation via parallel per-topic retrieval + merged generation
  const answerResult = await answerMultiTopicQuestion({
    chatId: createdChatId,
    questionSummary: `Indian statutory requirements for: ${category}`,
    topics: topicSubQueries,
    jurisdiction: "india",
  });

  if (answerResult.limitExceeded) {
    return {
      success: true,
      category,
      chatId: createdChatId,
      explanation: answerResult.assistantMessage?.content || null,
      citations: [],
      confidence: null,
      limitExceeded: true,
      remainingQuestions: 0,
      noSourcesFound: false,
    };
  }

  if (answerResult.noSourcesFound) {
    return {
      success: true,
      category,
      chatId: createdChatId,
      explanation: null,
      citations: [],
      confidence: null,
      remainingQuestions: answerResult.remainingQuestions,
      noSourcesFound: true,
    };
  }

  if (!answerResult.success || answerResult.error || !answerResult.assistantMessage?.content) {
    console.error(
      "[Classify Failure] Reason: Explanation pipeline failed:",
      answerResult.error || "empty assistant message"
    );
    return {
      success: false,
      category,
      chatId: createdChatId,
      explanation: null,
      citations: [],
      confidence: null,
      remainingQuestions: answerResult.remainingQuestions,
      noSourcesFound: false,
      error: answerResult.error || MSG_GENERIC_ERROR,
    };
  }

  const assistantMsg = answerResult.assistantMessage;
  const citations = Array.isArray(assistantMsg?.citations)
    ? (assistantMsg.citations as CitationItem[])
    : [];

  const confidence = (assistantMsg?.confidence as ConfidenceLevel) || null;
  const explanation = assistantMsg?.content || null;

  return {
    success: true,
    category,
    chatId: createdChatId,
    explanation,
    citations,
    confidence,
    limitExceeded: false,
    remainingQuestions: answerResult.remainingQuestions,
    noSourcesFound: false,
  };
}

