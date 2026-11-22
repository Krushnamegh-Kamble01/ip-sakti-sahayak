import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import MyRequestsView from "./MyRequestsView";
import type { EscalationRequest } from "@/types/facilitator";

export const metadata = {
  title: "My Requests · IP Sakti Sahayak",
  description: "View and track your submitted facilitator guidance requests.",
};

export default async function MyRequestsPage() {
  await connection();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/");
  }

  const { data, error } = await supabase
    .from("escalation_requests")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("[My Requests] Failed to load requests:", error.message);
  }

  const requests = (data || []) as EscalationRequest[];

  return <MyRequestsView initialRequests={requests} />;
}
