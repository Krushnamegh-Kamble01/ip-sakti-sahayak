import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { LEGAL_VERSION } from "@/content/legalConfig";

export async function proxy(request: NextRequest) {
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-pathname", request.nextUrl.pathname);

  let supabaseResponse = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({
            request: {
              headers: requestHeaders,
            },
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // Refresh the session — do NOT remove this line.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Protect /app — redirect unauthenticated users to the landing page.
  if (!user && request.nextUrl.pathname.startsWith("/app")) {
    const url = request.nextUrl.clone();
    url.pathname = "/";
    return NextResponse.redirect(url);
  }

  // Protect /admin — only allowed for the signed-in admin matching ADMIN_EMAIL
  if (request.nextUrl.pathname.startsWith("/admin")) {
    if (!user) {
      const url = request.nextUrl.clone();
      url.pathname = "/";
      return NextResponse.redirect(url);
    }
    const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    if (!adminEmail || user.email?.trim().toLowerCase() !== adminEmail) {
      const url = request.nextUrl.clone();
      url.pathname = "/app";
      return NextResponse.redirect(url);
    }
  }

  // Account deletion & terms acceptance enforcement for signed-in users on /app and /admin routes
  if (
    user &&
    (request.nextUrl.pathname.startsWith("/app") ||
      request.nextUrl.pathname.startsWith("/admin"))
  ) {
    const isAcceptPage = request.nextUrl.pathname.startsWith("/app/accept");
    const isDeletionPage = request.nextUrl.pathname.startsWith(
      "/app/deletion-pending"
    );
    const { data: profile } = await supabase
      .from("profiles")
      .select("accepted_terms_version, deletion_requested_at")
      .eq("id", user.id)
      .maybeSingle();

    const isDeletionPending = Boolean(profile?.deletion_requested_at);

    if (isDeletionPending) {
      if (!isDeletionPage) {
        const url = request.nextUrl.clone();
        url.pathname = "/app/deletion-pending";
        return NextResponse.redirect(url);
      }
      return supabaseResponse;
    }

    if (isDeletionPage) {
      const url = request.nextUrl.clone();
      url.pathname = "/app";
      return NextResponse.redirect(url);
    }

    const hasAcceptedTerms = profile?.accepted_terms_version === LEGAL_VERSION;

    if (!hasAcceptedTerms && !isAcceptPage) {
      const url = request.nextUrl.clone();
      url.pathname = "/app/accept";
      return NextResponse.redirect(url);
    }

    if (hasAcceptedTerms && isAcceptPage) {
      const url = request.nextUrl.clone();
      url.pathname = "/app";
      return NextResponse.redirect(url);
    }
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    /*
     * Run middleware on all routes except:
     * - _next/static  (static files)
     * - _next/image   (image optimisation)
     * - favicon.ico
     * - public folder assets
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
