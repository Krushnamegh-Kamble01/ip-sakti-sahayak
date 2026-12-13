import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";

/**
 * Daily cron endpoint to permanently purge user accounts whose
 * deletion_requested_at timestamp is older than 30 days.
 *
 * Protected by Authorization: Bearer <CRON_SECRET>.
 * Uses SUPABASE_SERVICE_ROLE_KEY strictly on the server and never logs PII.
 */
export async function GET(request: NextRequest) {
  const cronSecret = process.env.CRON_SECRET?.trim();
  const authHeader = request.headers.get("authorization");

  if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!supabaseUrl || !serviceRoleKey) {
    console.error("[Cron Purge] Missing required server configuration.");
    return NextResponse.json(
      { error: "Server configuration incomplete" },
      { status: 500 }
    );
  }

  const adminClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });

  const cutoffIso = new Date(
    Date.now() - 30 * 24 * 60 * 60 * 1000
  ).toISOString();

  // Fetch only user IDs (never select or log personal data)
  const { data: expiredProfiles, error: fetchError } = await adminClient
    .from("profiles")
    .select("id")
    .not("deletion_requested_at", "is", null)
    .lt("deletion_requested_at", cutoffIso);

  if (fetchError) {
    console.error("[Cron Purge] Failed to query expired profiles.");
    return NextResponse.json(
      { error: "Failed to query expired profiles" },
      { status: 500 }
    );
  }

  const candidates = expiredProfiles || [];
  let purgedCount = 0;

  // Delete each user's rows explicitly in strict dependency order (do not rely on cascade)
  const userIdTables = [
    "saved_answers",
    "messages",
    "chats",
    "classifications",
    "escalation_requests",
    "daily_usage",
  ] as const;

  for (const profile of candidates) {
    const uid = profile.id as string;
    if (!uid) continue;

    let stepFailed = false;

    for (const table of userIdTables) {
      const { error: delErr } = await adminClient
        .from(table)
        .delete()
        .eq("user_id", uid);
      if (delErr) {
        console.error(`[Cron Purge] Failed deleting from table "${table}".`);
        stepFailed = true;
        break;
      }
    }

    if (stepFailed) continue;

    const { error: profErr } = await adminClient
      .from("profiles")
      .delete()
      .eq("id", uid);
    if (profErr) {
      console.error('[Cron Purge] Failed deleting from table "profiles".');
      continue;
    }

    const { error: authErr } = await adminClient.auth.admin.deleteUser(uid);
    if (authErr) {
      console.error("[Cron Purge] Failed deleting auth user record.");
      continue;
    }

    purgedCount++;
  }

  console.log(`[Cron Purge] Purged ${purgedCount} account(s).`);

  return NextResponse.json({
    success: true,
    purgedCount,
  });
}
