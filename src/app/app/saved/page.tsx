import { createClient } from "@/lib/supabase/server";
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
  const {
    data: { user },
  } = await supabase.auth.getUser();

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

    // 3. Fetch chat titles (including chats in Trash!)
    const chatTitleMap = new Map<string, string>();
    if (chatIds.length > 0) {
      const { data: chatsData } = await supabase
        .from("chats")
        .select("id, title")
        .in("id", chatIds);

      if (chatsData) {
        for (const c of chatsData) {
          chatTitleMap.set(c.id, c.title);
        }
      }
    }

    // 4. For each assistant message, find the user question that preceded it
    // We can fetch all messages for these chats to identify the immediately preceding question
    const precedingQuestionMap = new Map<string, string>();
    if (chatIds.length > 0) {
      const { data: allChatMsgs } = await supabase
        .from("messages")
        .select("id, chat_id, role, content, created_at")
        .in("chat_id", chatIds)
        .order("created_at", { ascending: true });

      if (allChatMsgs) {
        // Group by chat_id
        const chatGroup = new Map<string, typeof allChatMsgs>();
        for (const m of allChatMsgs) {
          if (!chatGroup.has(m.chat_id)) {
            chatGroup.set(m.chat_id, []);
          }
          chatGroup.get(m.chat_id)!.push(m);
        }

        // For each message, find preceding user question
        for (const [chatId, msgs] of chatGroup.entries()) {
          for (let i = 0; i < msgs.length; i++) {
            const current = msgs[i];
            if (current.role === "assistant") {
              // Look backwards for the closest user message
              let foundQuestion = "";
              for (let j = i - 1; j >= 0; j--) {
                if (msgs[j].role === "user") {
                  foundQuestion = msgs[j].content;
                  break;
                }
              }
              precedingQuestionMap.set(current.id, foundQuestion);
            }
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
