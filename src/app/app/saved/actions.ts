"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function toggleSaveAnswerAction(messageId: string) {
  const supabase = await createClient();
  const {
    data: { user },
    error: authErr,
  } = await supabase.auth.getUser();

  if (authErr || !user) {
    return { success: false, error: "Please sign in to bookmark answers." };
  }

  // Check if already saved
  const { data: existing, error: checkErr } = await supabase
    .from("saved_answers")
    .select("id")
    .eq("user_id", user.id)
    .eq("message_id", messageId)
    .maybeSingle();

  if (checkErr) {
    console.error("[toggleSaveAnswerAction] Check error:", checkErr.message);
    return { success: false, error: checkErr.message };
  }

  if (existing) {
    // Unsave
    const { error: deleteErr } = await supabase
      .from("saved_answers")
      .delete()
      .eq("id", existing.id);

    if (deleteErr) {
      return { success: false, error: deleteErr.message };
    }

    revalidatePath("/app/saved");
    return { success: true, saved: false, id: existing.id };
  } else {
    // Save
    const { data: inserted, error: insertErr } = await supabase
      .from("saved_answers")
      .insert({
        user_id: user.id,
        message_id: messageId,
        created_at: new Date().toISOString(),
      })
      .select("id")
      .single();

    if (insertErr || !inserted) {
      return { success: false, error: insertErr?.message || "Failed to bookmark" };
    }

    revalidatePath("/app/saved");
    return { success: true, saved: true, id: inserted.id };
  }
}

export async function updateSavedAnswerNoteAction(savedAnswerId: string, note: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Unauthorized" };
  }

  const { error } = await supabase
    .from("saved_answers")
    .update({ note: note.trim() || null })
    .eq("id", savedAnswerId)
    .eq("user_id", user.id);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/app/saved");
  return { success: true };
}

export async function removeSavedAnswerAction(savedAnswerId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Unauthorized" };
  }

  const { error } = await supabase
    .from("saved_answers")
    .delete()
    .eq("id", savedAnswerId)
    .eq("user_id", user.id);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/app/saved");
  return { success: true };
}
