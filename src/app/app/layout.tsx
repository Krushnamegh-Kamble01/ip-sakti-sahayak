import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import TopMenuBar, { type TopMenuBarUser } from "@/components/TopMenuBar";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/");
  }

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

  let openRequestsCount = 0;
  if (isAdmin) {
    const { count } = await supabase
      .from("escalation_requests")
      .select("*", { count: "exact", head: true })
      .eq("status", "open");
    openRequestsCount = count ?? 0;
  }

  const userData: TopMenuBarUser = {
    id: user.id,
    name,
    email,
    avatar,
    isAdmin,
    openRequestsCount,
  };

  return (
    <div className="h-dvh flex flex-col overflow-hidden bg-[var(--color-ivory)] text-[var(--color-ink)] font-sans">
      <TopMenuBar user={userData} />
      <div data-slot="app-scroll-container" className="flex-1 flex flex-col min-h-0 overflow-y-auto">
        {children}
      </div>
    </div>
  );
}
