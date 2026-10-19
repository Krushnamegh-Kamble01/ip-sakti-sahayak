"use client";

import { useEffect, useRef, useState, useCallback, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { Chat, Message, Jurisdiction } from "@/types/chat";
import ChatSidebar from "@/components/chat/ChatSidebar";
import JurisdictionSwitch from "@/components/chat/JurisdictionSwitch";
import MessageBubble from "@/components/chat/MessageBubble";
import EmptyChatState from "@/components/chat/EmptyChatState";
import ChatInput from "@/components/chat/ChatInput";

interface ChatScreenProps {
  user: {
    id: string;
    name: string;
    email: string;
    avatar: string | null;
    isAdmin?: boolean;
  };
  initialChats?: Chat[];
  initialChatId?: string | null;
}

export default function ChatScreen({
  user,
  initialChats = [],
  initialChatId = null,
}: ChatScreenProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();

  // Active chat is derived directly from search parameters or fallback to initialChatId
  const activeChatId = searchParams.get("c") || initialChatId || null;

  const [chats, setChats] = useState<Chat[]>(initialChats);
  const [messages, setMessages] = useState<Message[]>([]);
  const [jurisdiction, setJurisdiction] = useState<Jurisdiction>(() => {
    if (activeChatId) {
      const active = initialChats.find((c) => c.id === activeChatId);
      if (active?.jurisdiction?.toLowerCase() === "international") {
        return "international";
      }
    }
    return "india";
  });
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [isLoadingMessages, setIsLoadingMessages] = useState(() => Boolean(activeChatId));
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [supabase] = useState(() => createClient());

  // Scroll message list to bottom
  const scrollToBottom = useCallback((smooth = true) => {
    messagesEndRef.current?.scrollIntoView({
      behavior: smooth ? "smooth" : "auto",
    });
  }, []);

  // Fetch active chats from Supabase after mutation
  const refreshChats = useCallback(async () => {
    const { data, error } = await supabase
      .from("chats")
      .select("*")
      .eq("user_id", user.id)
      .is("deleted_at", null)
      .order("created_at", { ascending: false });

    if (!error && data) {
      setChats(data as Chat[]);
    }
  }, [supabase, user.id]);

  // Load messages whenever activeChatId changes
  useEffect(() => {
    let isMounted = true;

    if (!activeChatId) {
      return;
    }

    supabase
      .from("messages")
      .select("*")
      .eq("chat_id", activeChatId)
      .order("created_at", { ascending: true })
      .then(({ data, error }) => {
        if (!isMounted) return;
        setIsLoadingMessages(false);
        if (!error && data) {
          setMessages(data as Message[]);
        } else {
          setMessages([]);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [activeChatId, supabase]);

  // Auto-scroll when messages change
  useEffect(() => {
    if (messages.length > 0) {
      scrollToBottom(true);
    }
  }, [messages, scrollToBottom]);

  // Handle selecting a chat from the sidebar
  const handleSelectChat = (chatId: string) => {
    if (chatId === activeChatId) return;
    setIsLoadingMessages(true);
    const selected = chats.find((c) => c.id === chatId);
    const selectedJurisdiction: Jurisdiction =
      selected?.jurisdiction?.toLowerCase() === "international"
        ? "international"
        : "india";
    setJurisdiction(selectedJurisdiction);
    startTransition(() => {
      router.push(`/app?c=${chatId}`);
    });
  };

  // Handle "New chat" button
  const handleNewChat = () => {
    setMessages([]);
    setInput("");
    setJurisdiction("india");
    startTransition(() => {
      router.push("/app");
    });
  };

  // Handle deleting a chat (moves to Trash by setting deleted_at)
  const handleDeleteChat = async (chatId: string, e: React.MouseEvent) => {
    e.stopPropagation();

    // Optimistically remove from sidebar list
    setChats((prev) => prev.filter((c) => c.id !== chatId));

    if (activeChatId === chatId) {
      setMessages([]);
      setJurisdiction("india");
      startTransition(() => {
        router.push("/app");
      });
    }

    const { error } = await supabase
      .from("chats")
      .update({ deleted_at: new Date().toISOString() })
      .eq("id", chatId);

    if (error) {
      console.error("Failed to move chat to trash:", error);
      refreshChats();
    }
  };

  // Handle sending a message
  const handleSendMessage = async () => {
    const trimmed = input.trim();
    if (!trimmed || isSending) return;

    setIsSending(true);
    setInput("");

    const safeJurisdiction: Jurisdiction =
      jurisdiction?.toLowerCase() === "international"
        ? "international"
        : "india";

    try {
      let currentId = activeChatId;

      // 1. If no chat is open, create a new chat
      if (!currentId) {
        const title = trimmed.slice(0, 50);
        const { data: newChat, error: chatErr } = await supabase
          .from("chats")
          .insert({
            user_id: user.id,
            title: title,
            jurisdiction: safeJurisdiction,
            created_at: new Date().toISOString(),
          })
          .select()
          .single();

        if (chatErr || !newChat) {
          throw new Error(chatErr?.message || "Could not create chat");
        }

        currentId = newChat.id;
        setChats((prev) => [newChat as Chat, ...prev]);
        startTransition(() => {
          router.push(`/app?c=${newChat.id}`);
        });
      }

      if (!currentId) return;
      const targetChatId: string = currentId;

      // 2. Save user message
      const userMsgData = {
        chat_id: targetChatId,
        user_id: user.id,
        role: "user" as const,
        content: trimmed,
        jurisdiction: safeJurisdiction,
        created_at: new Date().toISOString(),
      };

      // Optimistic append of user message
      const tempUserMsg: Message = {
        id: "temp-user-" + Date.now(),
        ...userMsgData,
        citations: null,
        confidence: null,
      };
      setMessages((prev) => [...prev, tempUserMsg]);

      const { data: insertedUserMsg, error: userMsgErr } = await supabase
        .from("messages")
        .insert(userMsgData)
        .select()
        .single();

      if (userMsgErr || !insertedUserMsg) {
        throw new Error(userMsgErr?.message || "Failed to save user message");
      }

      // 3. Save placeholder assistant reply
      const assistantMsgData = {
        chat_id: targetChatId,
        user_id: user.id,
        role: "assistant" as const,
        content: "Source-based answers will be connected in the next step.",
        jurisdiction: safeJurisdiction,
        created_at: new Date().toISOString(),
      };

      const { data: insertedAssistantMsg, error: assistantMsgErr } =
        await supabase
          .from("messages")
          .insert(assistantMsgData)
          .select()
          .single();

      if (assistantMsgErr || !insertedAssistantMsg) {
        throw new Error(
          assistantMsgErr?.message || "Failed to save assistant placeholder"
        );
      }

      // Replace temp message and append verified assistant message
      setMessages((prev) => [
        ...prev.filter((m) => m.id !== tempUserMsg.id),
        insertedUserMsg as Message,
        insertedAssistantMsg as Message,
      ]);
    } catch (err) {
      console.error("Message send failure:", err);
    } finally {
      setIsSending(false);
    }
  };

  const activeChatTitle = activeChatId
    ? chats.find((c) => c.id === activeChatId)?.title || "Chat"
    : "New Conversation";

  return (
    <div className="flex h-dvh w-full bg-[var(--color-ivory)] text-[var(--color-ink)] overflow-hidden font-sans">
      {/* ── Left Sidebar (Desktop + Mobile Drawer) ───────────────────── */}
      <ChatSidebar
        chats={chats}
        activeChatId={activeChatId}
        onSelectChat={handleSelectChat}
        onNewChat={handleNewChat}
        onDeleteChat={handleDeleteChat}
        isOpenMobile={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
        user={user}
      />

      {/* ── Main Chat Area ───────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col h-full min-w-0 relative">
        {/* Top Header with Hamburger and Always-visible Jurisdiction Switch */}
        <header className="w-full shrink-0 border-b border-[var(--color-border)] bg-[var(--color-ivory)]/95 backdrop-blur-2xs px-4 sm:px-6 py-3 flex items-center justify-between gap-4 z-20">
          <div className="flex items-center gap-3">
            {/* Hamburger button for mobile */}
            <button
              type="button"
              id="mobile-menu-btn"
              onClick={() => setIsMobileMenuOpen(true)}
              className="lg:hidden p-1.5 rounded-lg border border-[var(--color-border)] text-[var(--color-ink)] bg-[var(--color-surface)] hover:bg-[var(--color-surface-hover)] cursor-pointer"
              aria-label="Open chat history menu"
            >
              <svg
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.8}
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"
                />
              </svg>
            </button>

            {/* Title / active chat label */}
            <div className="min-w-0">
              <span className="font-heading text-lg sm:text-xl font-bold tracking-tight text-[var(--color-ink)] block truncate">
                {activeChatTitle}
              </span>
            </div>
          </div>

          {/* ── Always-Visible India / International Switch ──────────── */}
          <div className="shrink-0">
            <JurisdictionSwitch
              value={jurisdiction}
              onChange={(next) => setJurisdiction(next)}
              disabled={isSending}
            />
          </div>
        </header>

        {/* ── Message List Viewport ──────────────────────────────────── */}
        <main
          className="flex-1 overflow-y-auto px-4 sm:px-6 md:px-8 py-6 space-y-5"
          role="log"
          aria-live="polite"
        >
          {isLoadingMessages ? (
            <div className="h-full flex items-center justify-center text-xs text-[var(--color-muted)]">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[var(--color-gold)] animate-pulse" />
                Loading conversation...
              </div>
            </div>
          ) : !activeChatId || messages.length === 0 ? (
            <EmptyChatState onSelectPrompt={(prompt) => setInput(prompt)} />
          ) : (
            <div className="max-w-3xl mx-auto w-full space-y-6">
              {messages.map((message) => (
                <MessageBubble key={message.id} message={message} />
              ))}
              <div ref={messagesEndRef} aria-hidden="true" />
            </div>
          )}
        </main>

        {/* ── Fixed Bottom Input Box ─────────────────────────────────── */}
        <ChatInput
          input={input}
          setInput={setInput}
          onSend={handleSendMessage}
          isSending={isSending}
        />
      </div>
    </div>
  );
}
