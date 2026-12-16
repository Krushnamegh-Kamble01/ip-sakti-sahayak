import {
  getCachedUser,
  getCachedProfile,
  getCachedOpenRequestsCount,
} from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import TopMenuBar, { type TopMenuBarUser } from "@/components/TopMenuBar";
import AppShell from "@/components/AppShell";
import { LEGAL_VERSION } from "@/content/legalConfig";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCachedUser();

  if (!user) {
    redirect("/");
  }

  const headersList = await headers();
  const pathname = headersList.get("x-pathname") || "";
  const isAcceptPage = pathname.startsWith("/app/accept");
  const isDeletionPage = pathname.startsWith("/app/deletion-pending");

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

  // Fetch profile & (for admins) open requests count in parallel
  const [profile, openRequestsCount] = await Promise.all([
    getCachedProfile(user.id),
    isAdmin ? getCachedOpenRequestsCount() : Promise.resolve(0),
  ]);

  const isDeletionPending = Boolean(profile?.deletion_requested_at);

  if (isDeletionPending) {
    if (!isDeletionPage) {
      redirect("/app/deletion-pending");
    }
  } else {
    if (isDeletionPage) {
      redirect("/app");
    }

    const hasAcceptedTerms = profile?.accepted_terms_version === LEGAL_VERSION;

    if (!hasAcceptedTerms && !isAcceptPage) {
      redirect("/app/accept");
    }

    if (hasAcceptedTerms && isAcceptPage) {
      redirect("/app");
    }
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
    <AppShell topBar={<TopMenuBar user={userData} />}>
      {children}
    </AppShell>
  );
}
