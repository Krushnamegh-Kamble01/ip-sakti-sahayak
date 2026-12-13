import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import TopMenuBar, { type TopMenuBarUser } from "@/components/TopMenuBar";
import { LEGAL_VERSION } from "@/content/legalConfig";

export default async function AdminLayout({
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

  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const isAdmin = Boolean(adminEmail && user.email?.trim().toLowerCase() === adminEmail);

  if (!isAdmin) {
    redirect("/app");
  }

  // The admin account follows the same deletion-pending and terms acceptance rules
  const { data: profile } = await supabase
    .from("profiles")
    .select("accepted_terms_version, deletion_requested_at")
    .eq("id", user.id)
    .maybeSingle();

  if (profile?.deletion_requested_at) {
    redirect("/app/deletion-pending");
  }

  if (profile?.accepted_terms_version !== LEGAL_VERSION) {
    redirect("/app/accept");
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

  const { count } = await supabase
    .from("escalation_requests")
    .select("*", { count: "exact", head: true })
    .eq("status", "open");
  const openRequestsCount = count ?? 0;

  const userData: TopMenuBarUser = {
    id: user.id,
    name,
    email,
    avatar,
    isAdmin: true,
    openRequestsCount,
  };

  return (
    <div className="h-dvh flex flex-col overflow-hidden bg-[var(--color-ivory)] text-[var(--color-ink)] font-sans">
      <TopMenuBar user={userData} />
      <div className="flex-1 flex flex-col min-h-0 overflow-y-auto">
        {children}
      </div>
    </div>
  );
}
