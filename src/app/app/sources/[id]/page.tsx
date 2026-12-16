import {
  createClient,
  getCachedUser,
  getCachedActiveDocumentById,
} from "@/lib/supabase/server";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import SourceDocumentReader from "./SourceDocumentReader";
import type { SourceDocument } from "@/types/admin";

interface DocumentReaderPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: DocumentReaderPageProps) {
  const { id } = await params;
  const { data: doc } = await getCachedActiveDocumentById(id);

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

  const user = await getCachedUser();

  if (!user) {
    redirect("/");
  }

  // 1 & 2. Fetch document metadata (active only) and chunks in parallel
  const [{ data: doc, error: docErr }, { data: chunks, error: chunksErr }] =
    await Promise.all([
      getCachedActiveDocumentById(id),
      supabase
        .from("document_chunks")
        .select("id, section_ref, content, created_at")
        .eq("document_id", id),
    ]);

  if (docErr || !doc) {
    notFound();
  }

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
