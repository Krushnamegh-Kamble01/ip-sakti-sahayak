import {
  getCachedUser,
  getCachedOpenRequestsCount,
} from "@/lib/supabase/server";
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
  const user = await getCachedUser();

  // Guard: Must be signed in
  if (!user) {
    redirect("/");
  }

  // Guard: Only ADMIN_EMAIL may access
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (!adminEmail || user.email?.trim().toLowerCase() !== adminEmail) {
    redirect("/app");
  }

  const [existingDocuments, openRequestsCount] = await Promise.all([
    listDocumentsAction(),
    getCachedOpenRequestsCount(),
  ]);

  return (
    <AddDocumentForm
      existingDocuments={existingDocuments}
      openRequestsCount={openRequestsCount}
    />
  );
}
