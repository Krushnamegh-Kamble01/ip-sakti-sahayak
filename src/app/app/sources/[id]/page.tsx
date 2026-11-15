import { createClient } from "@/lib/supabase/server";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import SourceDocumentReader from "./SourceDocumentReader";
import type { SourceDocument } from "@/types/admin";

interface DocumentReaderPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: DocumentReaderPageProps) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: doc } = await supabase
    .from("documents")
    .select("title, citation_label")
    .eq("id", id)
    .eq("status", "active")
    .maybeSingle();

  if (!doc) {
    return {
      title: "Document Not Found · IP Sakti Sahayak",
    };
  }

  return {
    title: `${doc.citation_label || doc.title} · IP Sakti Sahayak`,
    description: `Read ${doc.title} with full section text and natural statutory ordering.`,
  };
}

export default async function DocumentReaderPage({
  params,
}: DocumentReaderPageProps) {
  await connection();
  const { id } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/");
  }

  // 1. Fetch document metadata (active only)
  const { data: doc, error: docErr } = await supabase
    .from("documents")
    .select("*")
    .eq("id", id)
    .eq("status", "active")
    .maybeSingle();

  if (docErr || !doc) {
    notFound();
  }

  // 2. Fetch all chunks for this document (content & section_ref, omitting embeddings)
  const { data: chunks, error: chunksErr } = await supabase
    .from("document_chunks")
    .select("id, section_ref, content, created_at")
    .eq("document_id", id);

  if (chunksErr) {
    console.error("[Document Reader] Error fetching chunks:", chunksErr.message);
  }

  return (
    <SourceDocumentReader
      document={doc as SourceDocument}
      initialChunks={chunks || []}
    />
  );
}
