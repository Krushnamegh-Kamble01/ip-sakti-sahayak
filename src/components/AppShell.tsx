"use client";

import { usePathname } from "next/navigation";

interface AppShellProps {
  topBar: React.ReactNode;
  children: React.ReactNode;
}

export default function AppShell({ topBar, children }: AppShellProps) {
  const pathname = usePathname() || "";
  const isFocusedShell =
    pathname.startsWith("/app/accept") ||
    pathname.startsWith("/app/deletion-pending");

  if (isFocusedShell) {
    return (
      <div className="min-h-dvh flex flex-col bg-[var(--color-ivory)] text-[var(--color-ink)] font-sans">
        {children}
      </div>
    );
  }

  return (
    <div className="h-dvh flex flex-col overflow-hidden bg-[var(--color-ivory)] text-[var(--color-ink)] font-sans">
      {topBar}
      <div
        data-slot="app-scroll-container"
        className="flex-1 flex flex-col min-h-0 overflow-y-auto"
      >
        {children}
      </div>
    </div>
  );
}
