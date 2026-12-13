"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export async function requestAccountDeletionAction(): Promise<{
  error?: string;
}> {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { error: "You must be signed in to perform this action." };
  }

  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const isAdmin = Boolean(
    adminEmail && user.email?.trim().toLowerCase() === adminEmail
  );

  if (isAdmin) {
    return { error: "Administrator accounts cannot be deleted from this page." };
  }

  const { error: rpcError } = await supabase.rpc("request_account_deletion");
  if (rpcError) {
    console.error("[Account Deletion] RPC error:", rpcError.message);
    return {
      error: "Could not schedule your account for deletion. Please try again.",
    };
  }

  await supabase.auth.signOut();
  redirect("/");
}
