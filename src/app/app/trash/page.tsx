import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import TrashView from "./TrashView";
import type { Chat } from "@/types/chat";

export const metadata = {
  title: "Trash · IP Sakti Sahayak",
  description: "Manage and restore deleted IP research conversations.",
};

export default async function TrashPage() {
  await connection();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/");
  }

  // Preload trashed chats
  const { data: trashedData } = await supabase
    .from("chats")
    .select("*")
    .eq("user_id", user.id)
    .not("deleted_at", "is", null)
    .order("deleted_at", { ascending: false });

  const trashedChats = (trashedData as Chat[]) ?? [];

  return <TrashView initialTrashedChats={trashedChats} userId={user.id} />;
}
