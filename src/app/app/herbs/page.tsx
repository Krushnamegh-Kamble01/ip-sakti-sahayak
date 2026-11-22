import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import HerbsListView from "./HerbsListView";
import type { Herb } from "@/types/herb";

export const metadata = {
  title: "Herb Library · IP Sakti Sahayak",
  description:
    "Authoritative Indian and Ayurvedic herbal monographs, botanical classifications, traditional uses, and cautions.",
};

export default async function HerbsPage() {
  await connection();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/");
  }

  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const isAdmin = Boolean(
    adminEmail && user.email?.trim().toLowerCase() === adminEmail
  );

  // Row Level Security already hides unpublished herbs from non-admins,
  // so do not filter on "published" in code.
  const { data, error } = await supabase
    .from("herbs")
    .select("*")
    .order("name", { ascending: true });

  if (error) {
    console.error("[Herb Library] Failed to load herbs:", error.message);
  }

  const herbs = (data || []) as Herb[];

  return <HerbsListView initialHerbs={herbs} isAdmin={isAdmin} />;
}
