import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import SourcesLibraryView from "./SourcesLibraryView";
import type { SourceDocument } from "@/types/admin";

export const metadata = {
  title: "Source Library · IP Sakti Sahayak",
  description:
    "Authoritative Indian and International intellectual property statutes, biological diversity acts, rules, and pharmacopoeia documents.",
};

export default async function SourcesPage() {
  await connection();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/");
  }

  // Load only active documents with their chunk counts
  const { data, error } = await supabase
    .from("documents")
    .select("*, document_chunks(count)")
    .eq("status", "active")
    .order("title", { ascending: true });

  if (error) {
    console.error("[Sources Library] Failed to load documents:", error.message);
  }

  const documents: SourceDocument[] = ((data || []) as unknown as Array<
    SourceDocument & { document_chunks?: { count: number }[] }
  >).map((doc) => ({
    id: doc.id,
    title: doc.title,
    doc_type: doc.doc_type,
    jurisdiction: doc.jurisdiction,
    citation_label: doc.citation_label,
    source_url: doc.source_url,
    version: doc.version,
    effective_date: doc.effective_date,
    status: doc.status,
    replaces_id: doc.replaces_id,
    created_at: doc.created_at,
    chunk_count: doc.document_chunks?.[0]?.count ?? 0,
  }));

  return <SourcesLibraryView initialDocuments={documents} />;
}
