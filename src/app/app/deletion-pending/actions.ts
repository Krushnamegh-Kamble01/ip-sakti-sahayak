"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export async function cancelAccountDeletionAction(): Promise<{
  error?: string;
}> {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { error: "You must be signed in to cancel account deletion." };
  }

  const { error: rpcError } = await supabase.rpc("cancel_account_deletion");
  if (rpcError) {
    console.error("[Cancel Account Deletion] RPC error:", rpcError.message);
    return {
      error: "Could not cancel account deletion. Please try again.",
    };
  }

  redirect("/app");
}
