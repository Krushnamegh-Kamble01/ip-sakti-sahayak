import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import IpBasicsView, { type GlossaryTerm } from "./IpBasicsView";

export const metadata = {
  title: "IP Basics · IP Sakti Sahayak",
  description:
    "Overview of Indian and International intellectual property laws, patent rules, biodiversity regulations, and glossary for Ayurveda.",
};

export default async function IpBasicsPage() {
  await connection();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/");
  }

  // Fetch glossary terms from Supabase
  const { data, error } = await supabase
    .from("glossary_terms")
    .select("*")
    .order("term", { ascending: true });

  if (error) {
    console.error("[IP Basics] Failed to load glossary_terms:", error.message);
  }

  const glossaryTerms: GlossaryTerm[] = (data || []).map((row: any) => ({
    id: row.id ?? undefined,
    term: row.term ?? "",
    definition: row.definition ?? "",
    category: row.category ?? null,
  })).filter((item: GlossaryTerm) => item.term && item.definition);

  return <IpBasicsView initialGlossaryTerms={glossaryTerms} />;
}
