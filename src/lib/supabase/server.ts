import "server-only";

import { cache } from "react";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export const createClient = cache(async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Called from a Server Component — cookies can't be set here.
            // The middleware refreshes cookies so this is safe to ignore.
          }
        },
      },
    }
  );
});

export const getCachedUserResult = cache(async () => {
  const supabase = await createClient();
  return supabase.auth.getUser();
});

export const getCachedUser = cache(async () => {
  const {
    data: { user },
  } = await getCachedUserResult();
  return user;
});

export const getCachedProfile = cache(async (userId: string) => {
  const supabase = await createClient();
  const { data } = await supabase
    .from("profiles")
    .select("accepted_terms_version, deletion_requested_at")
    .eq("id", userId)
    .maybeSingle();
  return data;
});

export const getCachedOpenRequestsCount = cache(async () => {
  const supabase = await createClient();
  const { count } = await supabase
    .from("escalation_requests")
    .select("*", { count: "exact", head: true })
    .eq("status", "open");
  return count ?? 0;
});

export const getCachedHerbBySlug = cache(async (slug: string) => {
  const supabase = await createClient();
  return supabase.from("herbs").select("*").eq("slug", slug).maybeSingle();
});

export const getCachedActiveDocumentById = cache(async (id: string) => {
  const supabase = await createClient();
  return supabase
    .from("documents")
    .select("*")
    .eq("id", id)
    .eq("status", "active")
    .maybeSingle();
});
