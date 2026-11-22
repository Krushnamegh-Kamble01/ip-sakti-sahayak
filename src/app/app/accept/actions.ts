"use server";

import { createClient } from "@/lib/supabase/server";
import { LEGAL_VERSION } from "@/content/legalConfig";
import { redirect } from "next/navigation";

export async function acceptTermsAction() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("Unauthorized: Please sign in to accept terms.");
  }

  const now = new Date().toISOString();

  // Try updating the signed-in user's row in profiles
  const { data: updatedRows, error } = await supabase
    .from("profiles")
    .update({
      accepted_terms_version: LEGAL_VERSION,
      accepted_terms_at: now,
    })
    .eq("id", user.id)
    .select("id");

  if (error) {
    console.error("[Terms Acceptance] Error updating profile:", error.message);
    throw new Error(error.message || "Failed to record terms acceptance.");
  }

  // If no existing row was updated, insert or upsert the profile row
  if (!updatedRows || updatedRows.length === 0) {
    const { error: upsertError } = await supabase
      .from("profiles")
      .upsert({
        id: user.id,
        email: user.email,
        full_name:
          user.user_metadata?.full_name ??
          user.user_metadata?.name ??
          user.email?.split("@")[0] ??
          "User",
        accepted_terms_version: LEGAL_VERSION,
        accepted_terms_at: now,
      });

    if (upsertError) {
      console.error("[Terms Acceptance] Error upserting profile:", upsertError.message);
      throw new Error(upsertError.message || "Failed to record terms acceptance.");
    }
  }

  redirect("/app");
}
