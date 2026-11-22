"use server";

import { createClient } from "@/lib/supabase/server";
import type {
  EscalationRequest,
  FacilitatorContextSnapshot,
} from "@/types/facilitator";

export interface CreateEscalationInput {
  chatId?: string | null;
  messageId?: string | null;
  message?: string;
  context: FacilitatorContextSnapshot;
}

export interface CreateEscalationResult {
  success: boolean;
  requestId?: string;
  error?: string;
}

/**
 * Creates a new facilitator escalation request.
 * Enforces authenticated user session, max 1000 chars for message,
 * max 3 requests per calendar day (Asia/Kolkata), and max 5 open requests per user.
 */
export async function createEscalationRequestAction(
  input: CreateEscalationInput
): Promise<CreateEscalationResult> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return {
        success: false,
        error: "Please sign in to submit a request to a facilitator.",
      };
    }

    const note = (input.message || "").trim();
    if (note.length > 1000) {
      return {
        success: false,
        error: "Your note exceeds the maximum allowed 1000 characters.",
      };
    }

    // 1. Enforce calendar day quota in Asia/Kolkata (max 3 requests)
    const now = new Date();
    const kolkataDateStr = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(now);
    const startOfKolkataDay = new Date(`${kolkataDateStr}T00:00:00+05:30`).toISOString();

    const { count: dailyCount, error: countErr } = await supabase
      .from("escalation_requests")
      .select("*", { count: "exact", head: true })
      .eq("user_id", user.id)
      .gte("created_at", startOfKolkataDay);

    if (countErr) {
      console.error("[Facilitator] Error checking daily quota:", countErr);
      return {
        success: false,
        error: "Unable to verify request limits right now. Please try again.",
      };
    }

    if ((dailyCount ?? 0) >= 3) {
      return {
        success: false,
        error:
          "You have reached the limit of 3 facilitator requests for today (Asia/Kolkata). Please try again tomorrow.",
      };
    }

    // 2. Enforce active open requests limit (max 5 open requests)
    const { count: openCount, error: openErr } = await supabase
      .from("escalation_requests")
      .select("*", { count: "exact", head: true })
      .eq("user_id", user.id)
      .eq("status", "open");

    if (openErr) {
      console.error("[Facilitator] Error checking open requests:", openErr);
      return {
        success: false,
        error: "Unable to verify open requests. Please try again.",
      };
    }

    if ((openCount ?? 0) >= 5) {
      return {
        success: false,
        error:
          "You already have 5 open facilitator requests. Please wait until your existing requests are addressed before submitting a new one.",
      };
    }

    // 3. Save request into escalation_requests
    const { data: newRow, error: insertErr } = await supabase
      .from("escalation_requests")
      .insert({
        user_id: user.id,
        chat_id: input.chatId || null,
        message_id: input.messageId || null,
        message: note || null,
        context: input.context,
        status: "open",
      })
      .select("id")
      .single();

    if (insertErr || !newRow) {
      console.error("[Facilitator] Error inserting escalation request:", insertErr);
      return {
        success: false,
        error: "Failed to submit facilitator request. Please try again.",
      };
    }

    return {
      success: true,
      requestId: newRow.id,
    };
  } catch (err) {
    console.error("[Facilitator] Unexpected error in createEscalationRequestAction:", err);
    return {
      success: false,
      error: "An unexpected error occurred. Please try again.",
    };
  }
}
