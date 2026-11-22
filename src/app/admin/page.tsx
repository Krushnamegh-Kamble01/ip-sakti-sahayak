import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import AdminLibraryView from "./AdminLibraryView";
import { listDocumentsAction } from "./actions";

export const metadata = {
  title: "Source Library Admin · IP Sakti Sahayak",
  description: "Manage and index source statutes, rules, and legal documents.",
};

export default async function AdminPage() {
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

  const documents = await listDocumentsAction();

  const { count } = await supabase
    .from("escalation_requests")
    .select("*", { count: "exact", head: true })
    .eq("status", "open");
  const openRequestsCount = count ?? 0;

  return (
    <AdminLibraryView
      initialDocuments={documents}
      openRequestsCount={openRequestsCount}
    />
  );
}
