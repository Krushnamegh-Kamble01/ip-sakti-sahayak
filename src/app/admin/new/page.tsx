import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import AddDocumentForm from "./AddDocumentForm";
import { listDocumentsAction } from "../actions";

export const metadata = {
  title: "Add Source Document · IP Sakti Sahayak",
  description: "Index legal statutes, rules, and treaties for RAG retrieval.",
};

export const maxDuration = 60;

export default async function NewDocumentPage() {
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

  const existingDocuments = await listDocumentsAction();

  const { count } = await supabase
    .from("escalation_requests")
    .select("*", { count: "exact", head: true })
    .eq("status", "open");
  const openRequestsCount = count ?? 0;

  return (
    <AddDocumentForm
      existingDocuments={existingDocuments}
      openRequestsCount={openRequestsCount}
    />
  );
}
