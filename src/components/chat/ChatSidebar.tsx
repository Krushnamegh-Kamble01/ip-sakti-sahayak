"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import type { Chat } from "@/types/chat";
import { formatJurisdiction } from "@/types/chat";
import SignOutButton from "@/app/app/SignOutButton";
import ThemeToggle from "@/components/ThemeToggle";

interface ChatSidebarProps {
  chats: Chat[];
  activeChatId: string | null;
  onSelectChat: (chatId: string) => void;
  onNewChat: () => void;
  onDeleteChat: (chatId: string, e: React.MouseEvent) => void;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
  user: {
    id: string;
    name: string;
    email: string;
    avatar: string | null;
    isAdmin?: boolean;
  };
}

export default function ChatSidebar({
  chats,
  activeChatId,
  onSelectChat,
  onNewChat,
  onDeleteChat,
  isOpenMobile,
  onCloseMobile,
  user,
}: ChatSidebarProps) {
  // Initials fallback
  const initials = (user.name || "User")
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  // Close drawer on escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpenMobile) {
        onCloseMobile();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpenMobile, onCloseMobile]);

  const sidebarContent = (
    <div className="h-full flex flex-col justify-between bg-[var(--color-surface)] text-[var(--color-ink)] select-none">
      {/* ── Top Section: App Title & New Chat ────────────────────────── */}
      <div className="p-4 border-b border-[var(--color-border)]">
        <div className="flex items-center justify-between mb-4">
          <Link
            href="/app"
            onClick={() => {
              onNewChat();
              onCloseMobile();
            }}
            className="flex items-center gap-2.5 group cursor-pointer focus:outline-none"
          >
            <div className="h-2.5 w-2.5 rounded-full bg-[var(--color-gold)]" />
            <span className="font-heading text-xl font-bold tracking-tight text-[var(--color-ink)] group-hover:text-[var(--color-gold)] transition-colors">
              IP Sakti Sahayak
            </span>
          </Link>

          <div className="flex items-center gap-1.5">
            <ThemeToggle />
            {/* Close button on mobile */}
            <button
              type="button"
              id="mobile-close-sidebar-btn"
              onClick={onCloseMobile}
              className="lg:hidden p-1.5 rounded-lg text-[var(--color-muted)] hover:text-[var(--color-ink)] hover:bg-[var(--color-ivory)] cursor-pointer"
              aria-label="Close sidebar"
            >
              <svg
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
                aria-hidden="true"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* New Chat Button */}
        <button
          type="button"
          id="sidebar-new-chat-btn"
          onClick={() => {
            onNewChat();
            onCloseMobile();
          }}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[var(--color-gold)] bg-[var(--color-ivory)] hover:bg-[var(--color-surface-hover)] text-[var(--color-ink)] text-[0.9375rem] sm:text-[1rem] font-semibold tracking-wide transition-all duration-150 shadow-2xs cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--color-gold)]"
        >
          <svg
            className="h-4.5 w-4.5 text-[var(--color-gold)]"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2.2}
            aria-hidden="true"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          <span>New chat</span>
        </button>

        {/* Classify My Product Tool Link */}
        <Link
          href="/app/classify"
          id="sidebar-classify-btn"
          onClick={onCloseMobile}
          className="mt-2 w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl border border-[var(--color-gold)]/40 hover:border-[var(--color-gold)] bg-[var(--color-surface)] hover:bg-[var(--color-ivory)] text-[var(--color-ink)] text-[0.9375rem] font-semibold tracking-wide transition-all duration-150 shadow-2xs cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--color-gold)]"
        >
          <svg
            className="h-4 w-4 text-[var(--color-gold)]"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25zM6.75 12h.008v.008H6.75V12zm0 3h.008v.008H6.75V15zm0 3h.008v.008H6.75V18z"
            />
          </svg>
          <span>Classify My Product</span>
        </Link>
      </div>

      {/* ── Middle Section: Chat List ─────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-1.5">
        <div className="px-2 pb-1.5 flex items-center justify-between text-[0.75rem] font-semibold uppercase tracking-wider text-[var(--color-muted)]">
          <span>Conversations</span>
          <span className="text-[0.75rem] font-normal">{chats.length}</span>
        </div>

        {chats.length === 0 ? (
          <div className="p-4 text-center text-[0.875rem] text-[var(--color-muted)]">
            No chats yet. Ask a question to begin.
          </div>
        ) : (
          chats.map((chat) => {
            const isActive = chat.id === activeChatId;
            return (
              <div
                key={chat.id}
                role="button"
                tabIndex={0}
                id={`chat-item-${chat.id}`}
                onClick={() => {
                  onSelectChat(chat.id);
                  onCloseMobile();
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelectChat(chat.id);
                    onCloseMobile();
                  }
                }}
                className={`
                  group relative flex items-center justify-between w-full px-3 py-2.5 rounded-xl text-left cursor-pointer transition-colors duration-150
                  ${
                    isActive
                      ? "bg-[var(--color-ivory)] text-[var(--color-ink)] border border-[var(--color-gold)]/60 font-medium shadow-2xs"
                      : "text-[var(--color-ink)] hover:bg-[var(--color-surface-hover)] border border-transparent font-normal"
                  }
                `}
              >
                <div className="min-w-0 flex-1 pr-2">
                  {/* Chat title: 16px (1rem) */}
                  <p className="truncate text-[1rem] leading-snug">
                    {chat.title || "Untitled Conversation"}
                  </p>
                  {/* Jurisdiction tag under each chat: 12px (0.75rem) */}
                  <span className="inline-block mt-0.5 text-[0.75rem] text-[var(--color-muted)] uppercase tracking-wider font-medium">
                    {formatJurisdiction(chat.jurisdiction)}
                  </span>
                </div>

                {/* Delete button (moves to trash) */}
                <button
                  type="button"
                  id={`delete-chat-${chat.id}`}
                  onClick={(e) => onDeleteChat(chat.id, e)}
                  title="Move to Trash"
                  aria-label={`Move chat ${chat.title} to Trash`}
                  className="opacity-0 group-hover:opacity-100 focus:opacity-100 p-1.5 rounded-md text-[var(--color-muted)] hover:text-red-700 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-all cursor-pointer"
                >
                  <svg
                    className="h-4 w-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={1.8}
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"
                    />
                  </svg>
                </button>
              </div>
            );
          })
        )}
      </div>

      {/* ── Bottom Section: Admin Link, Trash Link, Avatar & Sign Out ── */}
      <div className="p-3.5 border-t border-[var(--color-border)] bg-[var(--color-surface)] space-y-2.5">
        {/* Admin Console Link (Admin Only) */}
        {user.isAdmin && (
          <Link
            href="/admin"
            id="sidebar-admin-link"
            onClick={onCloseMobile}
            className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-[0.9375rem] text-[var(--color-ink)] hover:text-[var(--color-gold)] hover:bg-[var(--color-ivory)] transition-colors border border-[var(--color-gold)]/40 hover:border-[var(--color-gold)] font-medium shadow-2xs"
          >
            <svg
              className="h-4.5 w-4.5 shrink-0 text-[var(--color-gold)]"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1.8}
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25"
              />
            </svg>
            <span>Admin Library</span>
          </Link>
        )}

        {/* Trash Link */}
        <Link
          href="/app/trash"
          id="sidebar-trash-link"
          onClick={onCloseMobile}
          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-[0.9375rem] text-[var(--color-muted)] hover:text-[var(--color-ink)] hover:bg-[var(--color-ivory)] transition-colors border border-transparent hover:border-[var(--color-border)] font-medium"
        >
          <svg
            className="h-4.5 w-4.5 shrink-0 text-[var(--color-muted)]"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.8}
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"
            />
          </svg>
          <span>Trash</span>
        </Link>

        {/* User profile & Sign Out */}
        <div className="pt-2.5 border-t border-[var(--color-border)]/70 flex items-center justify-between gap-2.5 px-1">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full ring-1 ring-[var(--color-gold)]/50 bg-[var(--color-ivory)] border border-[var(--color-border)]">
              {user.avatar ? (
                <Image
                  src={user.avatar}
                  alt={`${user.name}'s avatar`}
                  fill
                  sizes="36px"
                  className="object-cover"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <span className="flex h-full w-full items-center justify-center bg-[var(--color-gold)] text-white text-xs font-semibold">
                  {initials}
                </span>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[0.875rem] font-semibold text-[var(--color-ink)] truncate leading-tight">
                {user.name}
              </p>
              <p className="text-[0.75rem] text-[var(--color-muted)] truncate">
                {user.email}
              </p>
            </div>
          </div>

          <SignOutButton />
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* ── Desktop Permanent Sidebar ─────────────────────────────────── */}
      <aside
        id="desktop-sidebar"
        className="hidden lg:flex flex-col w-76 shrink-0 border-r border-[var(--color-border)] h-dvh sticky top-0"
        aria-label="Chat sidebar"
      >
        {sidebarContent}
      </aside>

      {/* ── Mobile Drawer Backdrop & Slide-in ─────────────────────────── */}
      <div
        className={`lg:hidden fixed inset-0 z-40 transition-opacity duration-200 ${
          isOpenMobile
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
        aria-hidden={!isOpenMobile}
      >
        {/* Backdrop */}
        <div
          className="absolute inset-0 bg-[var(--color-overlay)]"
          onClick={onCloseMobile}
        />

        {/* Sliding Panel */}
        <aside
          id="mobile-sidebar-drawer"
          className={`
            relative w-76 max-w-[85vw] h-full shadow-xl transition-transform duration-200 ease-in-out
            ${isOpenMobile ? "translate-x-0" : "-translate-x-full"}
          `}
          aria-label="Mobile navigation drawer"
        >
          {sidebarContent}
        </aside>
      </div>
    </>
  );
}
