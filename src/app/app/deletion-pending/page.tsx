import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import DeletionPendingClient from "./DeletionPendingClient";

export const metadata = {
  title: "Account Scheduled for Deletion · IP Sakti Sahayak",
  description: "Your account is scheduled for permanent deletion.",
};

export default async function DeletionPendingPage() {
  await connection();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("deletion_requested_at")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile?.deletion_requested_at) {
    redirect("/app");
  }

  const requestedDate = new Date(profile.deletion_requested_at);
  const scheduledDate = new Date(
    requestedDate.getTime() + 30 * 24 * 60 * 60 * 1000
  );
  const scheduledDateLabel = new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(scheduledDate);

  return (
    <DeletionPendingClient
      userEmail={user.email ?? ""}
      scheduledDateLabel={scheduledDateLabel}
    />
  );
}
