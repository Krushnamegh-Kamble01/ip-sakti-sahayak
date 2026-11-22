"use server";

import { createClient } from "@/lib/supabase/server";
import type { FacilitatorRequestStatus } from "@/types/facilitator";

/**
 * Ensures the caller is signed in and matches ADMIN_EMAIL.
 */
async function assertAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("Unauthorized: Please sign in.");
  }

  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (!adminEmail || user.email?.trim().toLowerCase() !== adminEmail) {
    throw new Error("Forbidden: Admin privileges required.");
  }

  return { supabase, user };
}

/**
 * Updates the status of an escalation request (open, in_progress, closed).
 */
export async function updateRequestStatusAction(
  requestId: string,
  status: FacilitatorRequestStatus
) {
  const { supabase } = await assertAdmin();

  const { error } = await supabase
    .from("escalation_requests")
    .update({ status })
    .eq("id", requestId);

  if (error) {
    console.error("[Admin Facilitator] Failed to update request status:", error);
    throw new Error(error.message || "Failed to update status.");
  }

  return { success: true };
}

/**
 * Saves a facilitator reply, setting admin_reply and replied_at.
 * Optional closeRequest marks status as closed.
 */
export async function saveAdminReplyAction(
  requestId: string,
  reply: string,
  closeRequest?: boolean
) {
  const { supabase } = await assertAdmin();

  const trimmed = reply.trim();
  if (trimmed.length > 2000) {
    throw new Error("Reply exceeds 2000 characters maximum.");
  }

  const updatePayload: Record<string, unknown> = {
    admin_reply: trimmed || null,
    replied_at: new Date().toISOString(),
  };

  if (closeRequest) {
    updatePayload.status = "closed";
  }

  const { error } = await supabase
    .from("escalation_requests")
    .update(updatePayload)
    .eq("id", requestId);

  if (error) {
    console.error("[Admin Facilitator] Failed to save reply:", error);
    throw new Error(error.message || "Failed to save reply.");
  }

  return { success: true };
}

/**
 * Quick action to mark an escalation request as closed.
 */
export async function markClosedAction(requestId: string) {
  return updateRequestStatusAction(requestId, "closed");
}
