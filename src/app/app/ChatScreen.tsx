"use client";

import { useEffect, useRef, useState, useCallback, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { Chat, Message, Jurisdiction, CitationItem } from "@/types/chat";
import ChatSidebar from "@/components/chat/ChatSidebar";
import JurisdictionSwitch from "@/components/chat/JurisdictionSwitch";
import MessageBubble from "@/components/chat/MessageBubble";
import EmptyChatState from "@/components/chat/EmptyChatState";
import ChatInput from "@/components/chat/ChatInput";
import CitationDrawer from "@/components/chat/CitationDrawer";
import FacilitatorModal from "@/components/FacilitatorModal";
import type { FacilitatorContextSnapshot } from "@/types/facilitator";
import { askQuestionAction } from "./actions";
import { toggleSaveAnswerAction } from "./saved/actions";
import { MSG_GENERIC_ERROR } from "@/types/answer";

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
  initialPrompt?: string | null;
  initialRemainingQuestions?: number;
}

/**
 * Merges messages deduplicating strictly by id, removing temporary messages
 * when real saved records arrive.
 */
function deduplicateAndMergeMessages(
  current: Message[],
  incoming?: Message[],
  tempIdToRemove?: string
): Message[] {
  const map = new Map<string, Message>();

  // Add current messages, omitting the specified temp ID if provided
  for (const m of current) {
    if (tempIdToRemove && m.id === tempIdToRemove) {
      continue;
    }
    if (m.id) {
      map.set(m.id, m);
    }
  }

  // Merge incoming messages
  if (incoming) {
    for (const msg of incoming) {
      if (!msg.id) continue;

      // When a real message arrives, drop any lingering temp messages matching role and text
      if (!msg.id.startsWith("temp-")) {
        for (const [key, existing] of map.entries()) {
          if (
            key.startsWith("temp-") &&
            existing.role === msg.role &&
            existing.content.trim() === msg.content.trim()
          ) {
            map.delete(key);
          }
        }
      }

      map.set(msg.id, msg);
    }
  }

  // Sort chronologically by created_at
  return Array.from(map.values()).sort((a, b) => {
    const timeA = new Date(a.created_at || 0).getTime();
    const timeB = new Date(b.created_at || 0).getTime();
    return timeA - timeB;
  });
}

/**
 * Hydrates citations across messages with CURRENT metadata (source_url, citation_label,
 * version, title) from the "documents" table, keyed by each citation's document_id.
 * Falls back to the saved copy only if the document no longer exists in the database.
 * The exact passage text always comes from the saved copy.
 */
async function hydrateMessagesWithCurrentDocuments(
  rawMessages: Message[],
  supabaseClient: ReturnType<typeof createClient>
): Promise<Message[]> {
  const documentIds = new Set<string>();
  for (const msg of rawMessages) {
    if (Array.isArray(msg.citations)) {
      for (const cit of msg.citations) {
        if (cit.document_id) {
          documentIds.add(cit.document_id);
        }
      }
    }
  }

  if (documentIds.size === 0) {
    return rawMessages;
  }

  try {
    const { data: docs, error } = await supabaseClient
      .from("documents")
      .select("id, title, citation_label, version, source_url")
      .in("id", Array.from(documentIds));

    if (error || !docs || docs.length === 0) {
      return rawMessages;
    }

    const docMap = new Map<
      string,
      {
        id: string;
        title: string;
        citation_label: string;
        version: string | null;
        source_url: string | null;
      }
    >();
    for (const doc of docs) {
      docMap.set(doc.id, doc);
    }

    return rawMessages.map((msg) => {
      if (!Array.isArray(msg.citations) || msg.citations.length === 0) {
        return msg;
      }

      const updatedCitations = msg.citations.map((cit) => {
        if (!cit.document_id) return cit;
        const currentDoc = docMap.get(cit.document_id);
        if (!currentDoc) {
          // Document no longer exists: fall back to saved copy
          return cit;
        }

        return {
          ...cit,
          document_title: currentDoc.title || cit.document_title || cit.title,
          title: currentDoc.title || cit.document_title || cit.title,
          citation_label: currentDoc.citation_label || cit.citation_label,
          version: currentDoc.version !== undefined ? currentDoc.version : cit.version,
          source_url: currentDoc.source_url !== undefined ? currentDoc.source_url : cit.source_url,
          passage_text: cit.passage_text,
          section_ref: cit.section_ref,
        };
      });

      return {
        ...msg,
        citations: updatedCitations,
      };
    });
  } catch (err) {
    console.warn("Could not hydrate messages with current document metadata:", err);
    return rawMessages;
  }
}

export default function ChatScreen({
  user,
  initialChats = [],
  initialChatId = null,
  initialPrompt = null,
  initialRemainingQuestions,
}: ChatScreenProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();

  const activeChatId = searchParams.get("c") || initialChatId || null;

  const [chats, setChats] = useState<Chat[]>(initialChats);
  const [messages, setMessages] = useState<Message[]>([]);
  const [remainingQuestions, setRemainingQuestions] = useState<number | null>(
    typeof initialRemainingQuestions === "number" ? initialRemainingQuestions : null
  );
  const [jurisdiction, setJurisdiction] = useState<Jurisdiction>(() => {
    if (activeChatId) {
      const active = initialChats.find((c) => c.id === activeChatId);
      if (active?.jurisdiction?.toLowerCase() === "international") {
        return "international";
      }
    }
    return "india";
  });
  const [input, setInput] = useState<string>(
    () => initialPrompt || searchParams.get("prompt") || searchParams.get("q") || ""
  );

  // Synchronize prefilled prompt from search params when navigating
  useEffect(() => {
    const promptParam = searchParams.get("prompt") || searchParams.get("q");
    if (promptParam) {
      setInput(promptParam);
    }
  }, [searchParams]);

  const [isSending, setIsSending] = useState(false);
  const isSendingRef = useRef(false);
  const [isLoadingMessages, setIsLoadingMessages] = useState(() => Boolean(activeChatId));
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [supabase] = useState(() => createClient());

  // Citation details drawer state
  const [activeCitation, setActiveCitation] = useState<CitationItem | null>(null);
  const [isCitationDrawerOpen, setIsCitationDrawerOpen] = useState(false);

  // Saved bookmarks state (Set of message IDs)
  const [savedMessageIds, setSavedMessageIds] = useState<Set<string>>(new Set());
  const [savingMessageId, setSavingMessageId] = useState<string | null>(null);

  // Facilitator modal state
  const [isFacilitatorOpen, setIsFacilitatorOpen] = useState(false);
  const [facilitatorTarget, setFacilitatorTarget] = useState<{
    chatId?: string | null;
    messageId?: string | null;
    context: FacilitatorContextSnapshot;
  } | null>(null);

  const handleOpenFacilitator = useCallback(
    (msg: Message) => {
      // Find preceding user question
      const msgIdx = messages.findIndex((m) => m.id === msg.id);
      let questionText = "";
      if (msgIdx !== -1) {
        for (let i = msgIdx - 1; i >= 0; i--) {
          if (messages[i].role === "user") {
            questionText = messages[i].content;
            break;
          }
        }
      }

      const citations = (
        Array.isArray(msg.citations) ? (msg.citations as CitationItem[]) : []
      ).map((c) => ({
        citation_label: c.citation_label,
        section_ref: c.section_ref,
      }));

      setFacilitatorTarget({
        chatId: msg.chat_id || activeChatId,
        messageId: msg.id,
        context: {
          question: questionText || "Query in chat",
          answer: msg.content,
          jurisdiction:
            typeof msg.jurisdiction === "string" ? msg.jurisdiction : "india",
          citations,
        },
      });
      setIsFacilitatorOpen(true);
    },
    [messages, activeChatId]
  );

  // Load saved answers for the current user
  useEffect(() => {
    let isMounted = true;
    supabase
      .from("saved_answers")
      .select("message_id")
      .eq("user_id", user.id)
      .then(({ data, error }) => {
        if (!isMounted || error || !data) return;
        const ids = new Set(data.map((d: { message_id: string }) => d.message_id));
        setSavedMessageIds(ids);
      });

    return () => {
      isMounted = false;
    };
  }, [supabase, user.id]);

  const handleToggleSave = async (messageId: string) => {
    if (!messageId || messageId.startsWith("temp-") || savingMessageId) return;

    // Optimistic toggle
    const isCurrentlySaved = savedMessageIds.has(messageId);
    setSavedMessageIds((prev) => {
      const next = new Set(prev);
      if (isCurrentlySaved) next.delete(messageId);
      else next.add(messageId);
      return next;
    });

    setSavingMessageId(messageId);
    try {
      const res = await toggleSaveAnswerAction(messageId);
      if (!res.success) {
        // Revert on error
        setSavedMessageIds((prev) => {
          const next = new Set(prev);
          if (isCurrentlySaved) next.add(messageId);
          else next.delete(messageId);
          return next;
        });
      }
    } catch {
      // Revert on catch
      setSavedMessageIds((prev) => {
        const next = new Set(prev);
        if (isCurrentlySaved) next.add(messageId);
        else next.delete(messageId);
        return next;
      });
    } finally {
      setSavingMessageId(null);
    }
  };

  const scrollToBottom = useCallback((smooth = true) => {
    messagesEndRef.current?.scrollIntoView({
      behavior: smooth ? "smooth" : "auto",
    });
  }, []);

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

  // Load messages when activeChatId changes, merging without duplicates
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
      .then(async ({ data, error }) => {
        if (!isMounted) return;
        setIsLoadingMessages(false);
        if (!error && data) {
          const hydrated = await hydrateMessagesWithCurrentDocuments(
            data as Message[],
            supabase
          );
          if (!isMounted) return;
          setMessages((prev) => deduplicateAndMergeMessages(prev, hydrated));
        }
      });

    return () => {
      isMounted = false;
    };
  }, [activeChatId, supabase]);

  useEffect(() => {
    if (messages.length > 0 || isSending) {
      scrollToBottom(true);
    }
  }, [messages, isSending, scrollToBottom]);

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

  const handleNewChat = () => {
    setMessages([]);
    setInput("");
    setJurisdiction("india");
    startTransition(() => {
      router.push("/app");
    });
  };

  const handleDeleteChat = async (chatId: string, e: React.MouseEvent) => {
    e.stopPropagation();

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

  const handleSelectCitation = async (citation: CitationItem) => {
    setActiveCitation(citation);
    setIsCitationDrawerOpen(true);

    if (citation.document_id) {
      try {
        const { data: currentDoc } = await supabase
          .from("documents")
          .select("id, title, citation_label, version, source_url")
          .eq("id", citation.document_id)
          .maybeSingle();

        if (currentDoc) {
          setActiveCitation((prev) => {
            if (!prev || prev.document_id !== citation.document_id) return prev;
            return {
              ...prev,
              document_title: currentDoc.title || prev.document_title || prev.title,
              title: currentDoc.title || prev.document_title || prev.title,
              citation_label: currentDoc.citation_label || prev.citation_label,
              version: currentDoc.version !== undefined ? currentDoc.version : prev.version,
              source_url: currentDoc.source_url !== undefined ? currentDoc.source_url : prev.source_url,
            };
          });
        }
      } catch (err) {
        console.warn("Could not refresh current citation document details:", err);
      }
    }
  };

  // Prevent double sending: lock via state and immediate ref
  const handleSendMessage = async () => {
    if (isSending || isSendingRef.current) return;
    const trimmed = input.trim();
    if (!trimmed) return;

    isSendingRef.current = true;
    setIsSending(true);
    setInput("");

    const safeJurisdiction: Jurisdiction =
      jurisdiction?.toLowerCase() === "international"
        ? "international"
        : "india";

    const tempUserMsgId = "temp-user-" + Date.now();
    const tempUserMsg: Message = {
      id: tempUserMsgId,
      chat_id: activeChatId || "pending-chat",
      user_id: user.id,
      role: "user",
      content: trimmed,
      jurisdiction: safeJurisdiction,
      citations: null,
      confidence: null,
      created_at: new Date().toISOString(),
    };

    // Optimistic append, deduplicated
    setMessages((prev) => deduplicateAndMergeMessages(prev, [tempUserMsg]));

    try {
      let currentId = activeChatId;

      // If no chat exists yet, create one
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

      const result = await askQuestionAction({
        chatId: currentId,
        question: trimmed,
        jurisdiction: safeJurisdiction,
      });

      if (typeof result.remainingQuestions === "number") {
        setRemainingQuestions(result.remainingQuestions);
      }

      const incoming: Message[] = [];
      if (result.userMessage) incoming.push(result.userMessage);
      if (result.assistantMessage) incoming.push(result.assistantMessage);

      if (!result.success && !result.assistantMessage) {
        incoming.push({
          id: "err-" + Date.now(),
          chat_id: currentId,
          user_id: user.id,
          role: "assistant",
          content: result.error || MSG_GENERIC_ERROR,
          jurisdiction: safeJurisdiction,
          citations: null,
          confidence: null,
          created_at: new Date().toISOString(),
        });
      }

      // Merge verified messages and remove temp user message
      let hydratedIncoming = incoming;
      if (incoming.length > 0) {
        hydratedIncoming = await hydrateMessagesWithCurrentDocuments(
          incoming,
          supabase
        );
      }
      setMessages((prev) =>
        deduplicateAndMergeMessages(prev, hydratedIncoming, tempUserMsgId)
      );
    } catch (err: any) {
      console.error("Message send failure:", err);
      const friendlyErrorMsg: Message = {
        id: "err-" + Date.now(),
        chat_id: activeChatId || "",
        user_id: user.id,
        role: "assistant",
        content: MSG_GENERIC_ERROR,
        jurisdiction: safeJurisdiction,
        citations: null,
        confidence: null,
        created_at: new Date().toISOString(),
      };
      setMessages((prev) => deduplicateAndMergeMessages(prev, [friendlyErrorMsg], tempUserMsgId));
    } finally {
      isSendingRef.current = false;
      setIsSending(false);
    }
  };

  const activeChatTitle = activeChatId
    ? chats.find((c) => c.id === activeChatId)?.title || "Chat"
    : "New Conversation";

  return (
    <div className="flex h-full w-full bg-[var(--color-ivory)] text-[var(--color-ink)] overflow-hidden font-sans">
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
        <header className="w-full shrink-0 border-b border-[var(--color-border)] bg-[var(--color-ivory)]/95 backdrop-blur-2xs px-4 sm:px-6 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-4 z-20">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <button
              type="button"
              id="mobile-menu-btn"
              onClick={() => setIsMobileMenuOpen(true)}
              className="lg:hidden shrink-0 p-1.5 rounded-lg border border-[var(--color-border)] text-[var(--color-ink)] bg-[var(--color-surface)] hover:bg-[var(--color-surface-hover)] cursor-pointer"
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

            <div className="min-w-0 flex-1">
              <span className="font-heading text-lg sm:text-xl font-bold tracking-tight text-[var(--color-ink)] block truncate">
                {activeChatTitle}
              </span>
            </div>
          </div>

          <div className="w-full sm:w-auto shrink-0 flex items-center sm:justify-end gap-2">
            <JurisdictionSwitch
              value={jurisdiction}
              onChange={(next) => setJurisdiction(next)}
              disabled={isSending}
            />
          </div>
        </header>

        {/* ── Message List Viewport ──────────────────────────────────── */}
        <main
          data-slot="messages-container"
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
                <MessageBubble
                  key={message.id}
                  message={message}
                  onSelectCitation={handleSelectCitation}
                  isSaved={savedMessageIds.has(message.id)}
                  onToggleSave={handleToggleSave}
                  isSavingBookmark={savingMessageId === message.id}
                  onOpenFacilitator={handleOpenFacilitator}
                />
              ))}

              {/* ── "Looking through the sources..." Indicator ───────────── */}
              {isSending && (
                <div
                  id="sources-search-indicator"
                  className="w-full flex justify-start animate-in fade-in duration-200"
                >
                  <div className="max-w-[94%] sm:max-w-2xl md:max-w-3xl w-full bg-[var(--color-ivory)] border border-[var(--color-border)] border-l-3 border-l-[var(--color-gold)] rounded-2xl rounded-tl-xs p-4 sm:p-5 shadow-2xs">
                    <div className="flex items-center gap-2 mb-2.5">
                      <span className="font-heading font-semibold text-[0.9375rem] tracking-tight text-[var(--color-ink)]">
                        IP Sakti Sahayak
                      </span>
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[0.75rem] font-semibold tracking-wider uppercase bg-[var(--color-surface)] border border-[var(--color-gold)]/50 text-[var(--color-ink)]">
                        {jurisdiction === "international" ? "International" : "India"}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 py-1">
                      <span className="relative flex h-3 w-3">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[var(--color-gold)] opacity-75" />
                        <span className="relative inline-flex rounded-full h-3 w-3 bg-[var(--color-gold)]" />
                      </span>
                      <span className="font-serif italic text-[1rem] sm:text-[1.0625rem] text-[var(--color-ink)] font-medium">
                        Looking through the sources...
                      </span>
                    </div>
                  </div>
                </div>
              )}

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
          disabled={isSending}
          remainingQuestions={remainingQuestions}
        />
      </div>

      {/* ── Citation Detail Side Panel / Bottom Sheet ───────────────── */}
      <CitationDrawer
        citation={activeCitation}
        isOpen={isCitationDrawerOpen}
        onClose={() => setIsCitationDrawerOpen(false)}
        jurisdiction={jurisdiction}
      />

      {/* ── Facilitator Guidance Modal / Bottom Sheet ─────────────────── */}
      {facilitatorTarget && (
        <FacilitatorModal
          isOpen={isFacilitatorOpen}
          onClose={() => setIsFacilitatorOpen(false)}
          chatId={facilitatorTarget.chatId}
          messageId={facilitatorTarget.messageId}
          context={facilitatorTarget.context}
          userEmail={user.email}
        />
      )}
    </div>
  );
}
