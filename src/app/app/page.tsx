import { Suspense } from "react";
import { createClient, getCachedUser } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import ChatScreen from "./ChatScreen";
import type { Chat } from "@/types/chat";

export const metadata = {
  title: "Research Workspace · IP Sakti Sahayak",
  description: "Intellectual Property & Traditional Knowledge Research Assistant.",
};

interface AppPageProps {
  searchParams: Promise<{ c?: string; prompt?: string; q?: string }>;
}

export default async function AppPage({ searchParams }: AppPageProps) {
  await connection();
  const supabase = await createClient();
  const user = await getCachedUser();

  // Guard against unauthenticated access
  if (!user) {
    redirect("/");
  }

  const resolvedSearchParams = await searchParams;
  const initialChatId = resolvedSearchParams.c ?? null;
  const initialPrompt = resolvedSearchParams.prompt ?? resolvedSearchParams.q ?? null;

  // ── Daily Question Limit & Remaining Count for Asia/Kolkata date ────────
  const kolkataToday = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

  const dailyLimit =
    parseInt(process.env.DAILY_QUESTION_LIMIT || "20", 10) || 20;

  // Preload active chats and today's usage in parallel
  const [{ data: chatsData }, { data: usageRow }] = await Promise.all([
    supabase
      .from("chats")
      .select("*")
      .eq("user_id", user.id)
      .is("deleted_at", null)
      .order("created_at", { ascending: false }),
    supabase
      .from("daily_usage")
      .select("count")
      .eq("user_id", user.id)
      .eq("day", kolkataToday)
      .maybeSingle(),
  ]);

  const initialChats = (chatsData as Chat[]) ?? [];

  const name =
    user.user_metadata?.full_name ??
    user.user_metadata?.name ??
    user.email?.split("@")[0] ??
    "User";

  const email = user.email ?? "";
  const avatar =
    user.user_metadata?.avatar_url ??
    user.user_metadata?.picture ??
    null;

  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const isAdmin = Boolean(adminEmail && email.trim().toLowerCase() === adminEmail);

  const usedCount = usageRow?.count ?? 0;
  const initialRemainingQuestions = Math.max(0, dailyLimit - usedCount);

  const userData = {
    id: user.id,
    name,
    email,
    avatar,
    isAdmin,
  };

  return (
    <Suspense
      fallback={
        <div className="h-dvh w-full flex items-center justify-center bg-[var(--color-ivory)] text-[var(--color-ink)]">
          <div className="flex items-center gap-2 text-sm text-[var(--color-muted)]">
            <span className="h-2 w-2 rounded-full bg-[var(--color-gold)] animate-pulse" />
            Loading workspace...
          </div>
        </div>
      }
    >
      <ChatScreen
        user={userData}
        initialChats={initialChats}
        initialChatId={initialChatId}
        initialPrompt={initialPrompt}
        initialRemainingQuestions={initialRemainingQuestions}
      />
    </Suspense>
  );
}
