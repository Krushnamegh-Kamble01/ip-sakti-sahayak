import { createClient, getCachedUser } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import SavedAnswersView from "./SavedAnswersView";
import type { SavedAnswerItem } from "@/types/saved";
import type { CitationItem, Jurisdiction } from "@/types/chat";

export const metadata = {
  title: "Saved Answers · IP Sakti Sahayak",
  description: "View, search, annotate, and organize your saved legal inquiries and answers.",
};

export default async function SavedAnswersPage() {
  await connection();
  const supabase = await createClient();
  const user = await getCachedUser();

  if (!user) {
    redirect("/");
  }

  // 1. Fetch saved answers for this user, newest first
  const { data: savedRows, error: savedErr } = await supabase
    .from("saved_answers")
    .select("id, user_id, message_id, note, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (savedErr) {
    console.error("[Saved Answers] Failed to fetch saved answers:", savedErr.message);
  }

  const rows = savedRows || [];
  const messageIds = rows.map((r) => r.message_id).filter(Boolean);

  let savedItems: SavedAnswerItem[] = [];

  if (messageIds.length > 0) {
    // 2. Fetch the assistant messages corresponding to saved answers
    const { data: messagesData, error: msgErr } = await supabase
      .from("messages")
      .select("id, chat_id, role, content, citations, confidence, jurisdiction, created_at")
      .in("id", messageIds);

    if (msgErr) {
      console.error("[Saved Answers] Failed to fetch messages:", msgErr.message);
    }

    const messages = messagesData || [];
    const chatIds = Array.from(new Set(messages.map((m) => m.chat_id).filter(Boolean)));

    // 3 & 4. Fetch chat titles and user-role messages in parallel to resolve titles & preceding questions
    const chatTitleMap = new Map<string, string>();
    const precedingQuestionMap = new Map<string, string>();
    if (chatIds.length > 0) {
      const [{ data: chatsData }, { data: userChatMsgs }] = await Promise.all([
        supabase
          .from("chats")
          .select("id, title")
          .in("id", chatIds),
        supabase
          .from("messages")
          .select("id, chat_id, content, created_at")
          .in("chat_id", chatIds)
          .eq("role", "user")
          .order("created_at", { ascending: true }),
      ]);

      if (chatsData) {
        for (const c of chatsData) {
          chatTitleMap.set(c.id, c.title);
        }
      }

      if (userChatMsgs) {
        const userMsgsByChat = new Map<string, typeof userChatMsgs>();
        for (const u of userChatMsgs) {
          if (!userMsgsByChat.has(u.chat_id)) {
            userMsgsByChat.set(u.chat_id, []);
          }
          userMsgsByChat.get(u.chat_id)!.push(u);
        }

        // For each saved assistant message, find the closest preceding user question
        for (const m of messages) {
          const userMsgs = userMsgsByChat.get(m.chat_id);
          if (!userMsgs || userMsgs.length === 0) continue;

          const targetTime = new Date(m.created_at).getTime();
          let foundQuestion = "";
          for (let i = userMsgs.length - 1; i >= 0; i--) {
            if (new Date(userMsgs[i].created_at).getTime() <= targetTime) {
              foundQuestion = userMsgs[i].content;
              break;
            }
          }
          if (foundQuestion) {
            precedingQuestionMap.set(m.id, foundQuestion);
          }
        }
      }
    }

    const messageMap = new Map<string, any>();
    for (const m of messages) {
      messageMap.set(m.id, m);
    }

    // Combine in the order of saved_answers (newest first)
    const items: SavedAnswerItem[] = [];
    for (const r of rows) {
      const msg = messageMap.get(r.message_id);
      if (!msg) continue;

      const question = precedingQuestionMap.get(msg.id) || "Inquiry";
      items.push({
        id: r.id,
        user_id: r.user_id,
        message_id: r.message_id,
        note: r.note,
        created_at: r.created_at,
        chat_id: msg.chat_id,
        chat_title: chatTitleMap.get(msg.chat_id) || "Chat Session",
        jurisdiction: (msg.jurisdiction || "india") as Jurisdiction,
        question,
        answer: msg.content,
        citations: (msg.citations as CitationItem[]) || [],
        confidence: msg.confidence,
        message_created_at: msg.created_at,
      });
    }
    savedItems = items;
  }

  return <SavedAnswersView initialSavedItems={savedItems} />;
}
