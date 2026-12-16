import { createClient, getCachedUser } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import HerbsListView, { type HerbListItem } from "./HerbsListView";

export const metadata = {
  title: "Herb Library · IP Sakti Sahayak",
  description:
    "Authoritative Indian and Ayurvedic herbal monographs, botanical classifications, traditional uses, and cautions.",
};

export default async function HerbsPage() {
  await connection();
  const supabase = await createClient();
  const user = await getCachedUser();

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
    .select(
      "id, name, slug, sanskrit_name, scientific_name, summary, common_uses, image_url, published"
    )
    .order("name", { ascending: true });

  if (error) {
    console.error("[Herb Library] Failed to load herbs:", error.message);
  }

  const herbs = (data || []) as HerbListItem[];

  return <HerbsListView initialHerbs={herbs} isAdmin={isAdmin} />;
}
