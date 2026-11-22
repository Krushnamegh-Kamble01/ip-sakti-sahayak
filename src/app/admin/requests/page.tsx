import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import AdminRequestsView from "./AdminRequestsView";
import type { EscalationRequest } from "@/types/facilitator";

export const metadata = {
  title: "Facilitator Requests Inbox · Admin · IP Sakti Sahayak",
  description: "Manage, review and reply to user facilitator guidance requests.",
};

export default async function AdminRequestsPage() {
  await connection();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Guard: Must be signed in
  if (!user) {
    redirect("/");
  }

  // Guard: Only ADMIN_EMAIL may access
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (!adminEmail || user.email?.trim().toLowerCase() !== adminEmail) {
    redirect("/app");
  }

  // 1. Fetch all escalation requests newest first
  const { data: requestsData, error: reqError } = await supabase
    .from("escalation_requests")
    .select("*")
    .order("created_at", { ascending: false });

  if (reqError) {
    console.error("[Admin Requests] Error fetching requests:", reqError.message);
  }

  // 2. Fetch profiles to display user's name and email
  const { data: profilesData, error: profError } = await supabase
    .from("profiles")
    .select("*");

  if (profError) {
    console.warn("[Admin Requests] Could not fetch profiles:", profError.message);
  }

  const profileMap = new Map<string, { email: string | null; name: string | null }>();
  for (const p of (profilesData || []) as Array<Record<string, unknown>>) {
    const id = String(p.id);
    const email = typeof p.email === "string" ? p.email : null;
    const name =
      typeof p.full_name === "string"
        ? p.full_name
        : typeof p.name === "string"
        ? p.name
        : typeof p.display_name === "string"
        ? p.display_name
        : null;
    profileMap.set(id, { email, name });
  }

  const hydratedRequests: EscalationRequest[] = (
    (requestsData || []) as EscalationRequest[]
  ).map((req) => {
    const prof = profileMap.get(req.user_id);
    return {
      ...req,
      user_email: prof?.email ?? req.user_email ?? null,
      user_name: prof?.name ?? req.user_name ?? null,
    };
  });

  return <AdminRequestsView initialRequests={hydratedRequests} />;
}
