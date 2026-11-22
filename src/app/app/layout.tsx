import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import TopMenuBar, { type TopMenuBarUser } from "@/components/TopMenuBar";
import { LEGAL_VERSION } from "@/content/legalConfig";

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

  const headersList = await headers();
  const pathname = headersList.get("x-pathname") || "";
  const isAcceptPage = pathname.startsWith("/app/accept");

  // Fetch the signed-in user's accepted terms version from profiles
  const { data: profile } = await supabase
    .from("profiles")
    .select("accepted_terms_version")
    .eq("id", user.id)
    .maybeSingle();

  const hasAcceptedTerms = profile?.accepted_terms_version === LEGAL_VERSION;

  if (!hasAcceptedTerms && !isAcceptPage) {
    redirect("/app/accept");
  }

  if (hasAcceptedTerms && isAcceptPage) {
    redirect("/app");
  }

  // On the terms acceptance page, render focused layout without the app TopMenuBar
  if (isAcceptPage) {
    return (
      <div className="min-h-dvh flex flex-col bg-[var(--color-ivory)] text-[var(--color-ink)] font-sans">
        {children}
      </div>
    );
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
