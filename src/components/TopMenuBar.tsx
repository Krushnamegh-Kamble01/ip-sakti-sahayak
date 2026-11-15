"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import ThemeToggle from "@/components/ThemeToggle";
import { signOut } from "@/app/app/actions";

export interface TopMenuBarUser {
  id: string;
  name: string;
  email: string;
  avatar: string | null;
  isAdmin?: boolean;
}

interface TopMenuBarProps {
  user: TopMenuBarUser;
}

interface NavItem {
  label: string;
  href: string;
  exact?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { label: "Chat", href: "/app", exact: true },
  { label: "Classify", href: "/app/classify" },
  { label: "Herbs", href: "/app/herbs" },
  { label: "History", href: "/app/history" },
  { label: "IP Basics", href: "/app/ip-basics" },
  { label: "Sources", href: "/app/sources" },
  { label: "Saved", href: "/app/saved" },
];

export default function TopMenuBar({ user }: TopMenuBarProps) {
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isAvatarMenuOpen, setIsAvatarMenuOpen] = useState(false);
  const avatarMenuRef = useRef<HTMLDivElement>(null);

  // Close avatar menu on outside click or escape
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (
        avatarMenuRef.current &&
        !avatarMenuRef.current.contains(e.target as Node)
      ) {
        setIsAvatarMenuOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsAvatarMenuOpen(false);
        setIsMobileMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  // Close mobile drawer when pathname changes
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  const initials = (user.name || "User")
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const isLinkActive = (item: NavItem) => {
    if (item.exact) {
      return pathname === item.href;
    }
    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  };

  const isAdminActive = pathname === "/admin" || pathname.startsWith("/admin/");

  return (
    <>
      <header className="w-full shrink-0 border-b border-[var(--color-border)] bg-[var(--color-surface)]/95 backdrop-blur-md sticky top-0 z-30">
        <div className="mx-auto w-full px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* ── Left: Site Brand & Desktop Navigation ─────────────────── */}
          <div className="flex items-center gap-6 lg:gap-8 min-w-0">
            <Link
              href="/app"
              className="flex items-center gap-2.5 shrink-0 group focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-gold)] rounded-lg"
              aria-label="IP Sakti Sahayak home"
            >
              <div className="h-2.5 w-2.5 rounded-full bg-[var(--color-gold)] transition-transform group-hover:scale-125" />
              <span className="font-heading text-xl sm:text-2xl font-bold tracking-tight text-[var(--color-ink)] group-hover:text-[var(--color-gold)] transition-colors">
                IP Sakti Sahayak
              </span>
            </Link>

            {/* Desktop Navigation Links */}
            <nav
              className="hidden lg:flex items-center gap-1 xl:gap-2"
              aria-label="Primary navigation"
            >
              {NAV_ITEMS.map((item) => {
                const active = isLinkActive(item);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`
                      px-3 py-1.5 rounded-lg text-[1rem] font-medium transition-all duration-150
                      focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-gold)]
                      ${
                        active
                          ? "bg-[var(--color-ivory)] text-[var(--color-gold)] font-semibold shadow-2xs border border-[var(--color-gold)]/40"
                          : "text-[var(--color-muted)] hover:text-[var(--color-ink)] hover:bg-[var(--color-ivory)]"
                      }
                    `}
                    aria-current={active ? "page" : undefined}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* ── Right: Theme Toggle, Admin Link, Avatar Menu & Mobile Hamburger ── */}
          <div className="flex items-center gap-2.5 sm:gap-3.5">
            {/* Desktop Admin Link */}
            {user.isAdmin && (
              <Link
                href="/admin"
                className={`
                  hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[1rem] font-medium transition-all duration-150
                  focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-gold)]
                  ${
                    isAdminActive
                      ? "bg-[var(--color-ivory)] text-[var(--color-gold)] font-semibold shadow-2xs border border-[var(--color-gold)]/40"
                      : "text-[var(--color-muted)] hover:text-[var(--color-ink)] hover:bg-[var(--color-ivory)]"
                  }
                `}
                aria-current={isAdminActive ? "page" : undefined}
              >
                <svg
                  className="w-4 h-4 text-[var(--color-gold)]"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M10.5 6h9.75M10.5 6a1.5 1.5 0 11-3 0m3 0a1.5 1.5 0 10-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-9.75 0h9.75"
                  />
                </svg>
                <span>Admin</span>
              </Link>
            )}

            {/* Dark Theme Toggle */}
            <div className="hidden sm:block">
              <ThemeToggle />
            </div>

            {/* Avatar Dropdown Menu (Desktop & Tablet) */}
            <div className="relative hidden sm:block" ref={avatarMenuRef}>
              <button
                type="button"
                id="user-avatar-btn"
                onClick={() => setIsAvatarMenuOpen((prev) => !prev)}
                className="relative h-9 w-9 rounded-full ring-2 ring-[var(--color-border)] hover:ring-[var(--color-gold)] focus:outline-none focus:ring-2 focus:ring-[var(--color-gold)] transition-all cursor-pointer overflow-hidden bg-[var(--color-ivory)]"
                aria-label="Open user menu"
                aria-expanded={isAvatarMenuOpen}
                aria-haspopup="true"
              >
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
                  <span className="flex h-full w-full items-center justify-center bg-[var(--color-gold)] text-white text-xs font-semibold select-none">
                    {initials}
                  </span>
                )}
              </button>

              {/* Popover Dropdown */}
              {isAvatarMenuOpen && (
                <div
                  className="absolute right-0 mt-2 w-64 rounded-2xl bg-[var(--color-surface)] border border-[var(--color-border)] p-3 shadow-lg z-50 animate-in fade-in zoom-in-95 duration-150 space-y-3"
                  role="menu"
                  aria-orientation="vertical"
                >
                  <div className="px-2 py-1 space-y-0.5 border-b border-[var(--color-border)] pb-2.5">
                    <p className="text-[0.9375rem] font-semibold text-[var(--color-ink)] truncate">
                      {user.name}
                    </p>
                    <p className="text-[0.8125rem] text-[var(--color-muted)] truncate">
                      {user.email}
                    </p>
                    {user.isAdmin && (
                      <span className="inline-block mt-1 px-2 py-0.5 rounded text-[0.6875rem] font-semibold tracking-wider uppercase bg-[var(--color-ivory)] border border-[var(--color-gold)]/40 text-[var(--color-gold)]">
                        Administrator
                      </span>
                    )}
                  </div>

                  {user.isAdmin && (
                    <Link
                      href="/admin"
                      onClick={() => setIsAvatarMenuOpen(false)}
                      className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-[0.9375rem] font-medium text-[var(--color-ink)] hover:bg-[var(--color-ivory)] hover:text-[var(--color-gold)] transition-colors"
                      role="menuitem"
                    >
                      <svg
                        className="w-4 h-4 text-[var(--color-gold)]"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2}
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M10.5 6h9.75M10.5 6a1.5 1.5 0 11-3 0m3 0a1.5 1.5 0 10-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-9.75 0h9.75"
                        />
                      </svg>
                      <span>Admin Library Console</span>
                    </Link>
                  )}

                  <div className="pt-1">
                    <form action={signOut} className="m-0 w-full">
                      <button
                        type="submit"
                        className="w-full flex items-center justify-between px-3 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-ivory)] hover:bg-[var(--color-surface-hover)] text-[0.9375rem] font-semibold text-[var(--color-ink)] transition-colors cursor-pointer"
                        role="menuitem"
                      >
                        <span>Sign out</span>
                        <svg
                          className="w-4 h-4 text-[var(--color-muted)]"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={2}
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9"
                          />
                        </svg>
                      </button>
                    </form>
                  </div>
                </div>
              )}
            </div>

            {/* Mobile Menu Button (Hamburger) */}
            <button
              type="button"
              id="top-nav-mobile-btn"
              onClick={() => setIsMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-[var(--color-border)] text-[var(--color-ink)] bg-[var(--color-surface)] hover:bg-[var(--color-ivory)] cursor-pointer focus:outline-none focus:ring-2 focus:ring-[var(--color-gold)]"
              aria-label="Open navigation menu"
              aria-expanded={isMobileMenuOpen}
            >
              <svg
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
                aria-hidden="true"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* ── Mobile Navigation Drawer ───────────────────────────────────── */}
      <div
        className={`lg:hidden fixed inset-0 z-50 transition-opacity duration-200 ${
          isMobileMenuOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
        aria-hidden={!isMobileMenuOpen}
      >
        {/* Backdrop */}
        <div
          className="absolute inset-0 bg-[var(--color-overlay)] backdrop-blur-xs"
          onClick={() => setIsMobileMenuOpen(false)}
        />

        {/* Slide-over Drawer Panel */}
        <aside
          id="top-nav-mobile-drawer"
          className={`
            relative w-80 max-w-[85vw] h-full bg-[var(--color-surface)] text-[var(--color-ink)] shadow-2xl flex flex-col justify-between transition-transform duration-200 ease-in-out border-r border-[var(--color-border)]
            ${isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"}
          `}
          aria-label="Mobile site navigation"
        >
          {/* Drawer Header */}
          <div className="p-5 border-b border-[var(--color-border)] flex items-center justify-between">
            <Link
              href="/app"
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center gap-2.5 focus:outline-none"
            >
              <div className="h-2.5 w-2.5 rounded-full bg-[var(--color-gold)]" />
              <span className="font-heading text-xl font-bold tracking-tight text-[var(--color-ink)]">
                IP Sakti Sahayak
              </span>
            </Link>

            <button
              type="button"
              id="top-nav-mobile-close-btn"
              onClick={() => setIsMobileMenuOpen(false)}
              className="p-1.5 rounded-lg text-[var(--color-muted)] hover:text-[var(--color-ink)] hover:bg-[var(--color-ivory)] cursor-pointer"
              aria-label="Close navigation menu"
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Drawer Links List */}
          <div className="flex-1 overflow-y-auto px-4 py-5 space-y-1.5">
            <span className="text-[0.75rem] font-semibold uppercase tracking-wider text-[var(--color-muted)] px-3 block mb-2">
              Menu Navigation
            </span>

            {NAV_ITEMS.map((item) => {
              const active = isLinkActive(item);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`
                    w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-[1rem] font-medium transition-colors
                    ${
                      active
                        ? "bg-[var(--color-ivory)] text-[var(--color-gold)] font-semibold border border-[var(--color-gold)]/40 shadow-2xs"
                        : "text-[var(--color-ink)] hover:bg-[var(--color-ivory)]"
                    }
                  `}
                  aria-current={active ? "page" : undefined}
                >
                  <span>{item.label}</span>
                  {active && (
                    <span className="h-2 w-2 rounded-full bg-[var(--color-gold)]" />
                  )}
                </Link>
              );
            })}

            {user.isAdmin && (
              <div className="pt-3 mt-3 border-t border-[var(--color-border)]/60">
                <Link
                  href="/admin"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`
                    w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-[1rem] font-medium transition-colors
                    ${
                      isAdminActive
                        ? "bg-[var(--color-ivory)] text-[var(--color-gold)] font-semibold border border-[var(--color-gold)]/40 shadow-2xs"
                        : "text-[var(--color-ink)] hover:bg-[var(--color-ivory)]"
                    }
                  `}
                  aria-current={isAdminActive ? "page" : undefined}
                >
                  <div className="flex items-center gap-2.5">
                    <svg className="w-5 h-5 text-[var(--color-gold)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 6h9.75M10.5 6a1.5 1.5 0 11-3 0m3 0a1.5 1.5 0 10-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-9.75 0h9.75" />
                    </svg>
                    <span>Admin Library</span>
                  </div>
                  {isAdminActive && (
                    <span className="h-2 w-2 rounded-full bg-[var(--color-gold)]" />
                  )}
                </Link>
              </div>
            )}
          </div>

          {/* Drawer Footer: Theme Toggle & User Profile / Sign Out */}
          <div className="p-4 border-t border-[var(--color-border)] space-y-4 bg-[var(--color-surface)]">
            <div className="flex items-center justify-between px-1">
              <span className="text-[0.9375rem] font-medium text-[var(--color-muted)]">
                Appearance
              </span>
              <ThemeToggle showLabel />
            </div>

            <div className="pt-3 border-t border-[var(--color-border)]/70 flex items-center justify-between gap-3 px-1">
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full ring-1 ring-[var(--color-gold)]/50 bg-[var(--color-ivory)] border border-[var(--color-border)]">
                  {user.avatar ? (
                    <Image
                      src={user.avatar}
                      alt={`${user.name}'s avatar`}
                      fill
                      sizes="40px"
                      className="object-cover"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <span className="flex h-full w-full items-center justify-center bg-[var(--color-gold)] text-white text-sm font-semibold">
                      {initials}
                    </span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[0.9375rem] font-semibold text-[var(--color-ink)] truncate leading-tight">
                    {user.name}
                  </p>
                  <p className="text-[0.8125rem] text-[var(--color-muted)] truncate">
                    {user.email}
                  </p>
                </div>
              </div>

              <form action={signOut} className="m-0 shrink-0">
                <button
                  type="submit"
                  className="px-3.5 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-ivory)] hover:bg-[var(--color-surface-hover)] text-[0.875rem] font-semibold text-[var(--color-ink)] transition-colors cursor-pointer"
                >
                  Sign out
                </button>
              </form>
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}
