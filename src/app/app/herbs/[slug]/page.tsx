import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import type { Herb } from "@/types/herb";
import LeafPlaceholder from "@/components/LeafPlaceholder";

interface HerbDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: HerbDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const supabase = await createClient();
  const { data: herb } = await supabase
    .from("herbs")
    .select("name, summary")
    .eq("slug", slug)
    .maybeSingle();

  if (!herb) {
    return {
      title: "Herb Not Found · IP Sakti Sahayak",
    };
  }

  return {
    title: `${herb.name} · Herb Library · IP Sakti Sahayak`,
    description:
      herb.summary ?? `Botanical monograph and Ayurvedic reference for ${herb.name}.`,
  };
}

export default async function HerbDetailPage({ params }: HerbDetailPageProps) {
  await connection();
  const { slug } = await params;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/");
  }

  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const isAdmin = Boolean(
    adminEmail && user.email?.trim().toLowerCase() === adminEmail
  );

  // Fetch the herb details. RLS handles visibility for non-admins.
  const { data: herbData, error } = await supabase
    .from("herbs")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  if (error || !herbData) {
    notFound();
  }

  const herb = herbData as Herb;

  // Fetch all accessible herbs in A to Z order to resolve Previous and Next links
  const { data: allHerbsData } = await supabase
    .from("herbs")
    .select("name, slug")
    .order("name", { ascending: true });

  const allHerbs = (allHerbsData || []) as { name: string; slug: string }[];
  const currentIndex = allHerbs.findIndex((h) => h.slug === slug);
  const prevHerb = currentIndex > 0 ? allHerbs[currentIndex - 1] : null;
  const nextHerb =
    currentIndex !== -1 && currentIndex < allHerbs.length - 1
      ? allHerbs[currentIndex + 1]
      : null;

  const askPrompt = `Does using ${herb.name} in a product need permission under the Biological Diversity Act?`;
  const askHref = `/app?prompt=${encodeURIComponent(askPrompt)}`;

  return (
    <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10 font-sans text-[var(--color-ink)]">
      {/* ── Top Navigation Bar ───────────────────────────────────────── */}
      <div className="flex items-center justify-between flex-wrap gap-4 pb-4 border-b border-[var(--color-border)]">
        <Link
          href="/app/herbs"
          className="inline-flex items-center gap-2 text-[1.0625rem] font-medium text-[var(--color-muted)] hover:text-[var(--color-gold)] transition-colors cursor-pointer"
        >
          <svg
            className="w-5 h-5 shrink-0"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18"
            />
          </svg>
          <span>Back to all herbs</span>
        </Link>

        <div className="flex items-center gap-4 text-[1.0625rem]">
          {prevHerb && (
            <Link
              href={`/app/herbs/${prevHerb.slug}`}
              className="inline-flex items-center gap-1.5 text-[var(--color-muted)] hover:text-[var(--color-gold)] transition-colors"
              title={`Previous: ${prevHerb.name}`}
            >
              <span aria-hidden="true">←</span>
              <span>Previous</span>
            </Link>
          )}
          {prevHerb && nextHerb && (
            <span aria-hidden="true" className="text-[var(--color-border)]">
              |
            </span>
          )}
          {nextHerb && (
            <Link
              href={`/app/herbs/${nextHerb.slug}`}
              className="inline-flex items-center gap-1.5 text-[var(--color-muted)] hover:text-[var(--color-gold)] transition-colors"
              title={`Next: ${nextHerb.name}`}
            >
              <span>Next</span>
              <span aria-hidden="true">→</span>
            </Link>
          )}
        </div>
      </div>

      {/* ── Herb Photograph & Attribution ───────────────────────────── */}
      <div className="space-y-3">
        {herb.image_url ? (
          <div className="relative w-full aspect-[16/9] sm:aspect-[21/9] max-h-[420px] rounded-2xl overflow-hidden border border-[var(--color-border)] bg-[var(--color-surface)] shadow-2xs">
            <Image
              src={herb.image_url}
              alt={herb.name}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 1024px"
              className="object-cover"
            />
          </div>
        ) : (
          <div className="relative w-full aspect-[16/9] sm:aspect-[21/9] max-h-[300px] rounded-2xl overflow-hidden border border-[var(--color-border)] bg-[var(--color-surface)] shadow-2xs flex flex-col items-center justify-center p-8 text-[var(--color-muted)]">
            <LeafPlaceholder className="w-16 h-16 text-[var(--color-gold)]/60" />
            <span className="mt-3 text-[1.0625rem] font-medium text-[var(--color-muted)]">
              Botanical monograph illustration
            </span>
          </div>
        )}

        {/* Credit Line */}
        {herb.image_url && (herb.image_credit || herb.image_license || herb.image_source_url) && (
          <p className="text-[1.0625rem] text-[var(--color-muted)] leading-relaxed">
            Photo: {herb.image_credit || "Wikimedia contributor"}, {herb.image_license || "Creative Commons"},{" "}
            {herb.image_source_url ? (
              <a
                href={herb.image_source_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[var(--color-gold)] hover:underline"
              >
                <span>via Wikimedia Commons</span>
                <svg
                  className="w-3.5 h-3.5 shrink-0"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25"
                  />
                </svg>
              </a>
            ) : (
              <span>via Wikimedia Commons</span>
            )}
          </p>
        )}
      </div>

      {/* ── Botanical Names & Header ─────────────────────────────────── */}
      <div className="space-y-4">
        <div className="flex items-center gap-3 flex-wrap">
          <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-normal text-[var(--color-ink)]">
            {herb.name}
          </h1>
          {isAdmin && !herb.published && (
            <span className="px-3 py-1 text-xs font-semibold rounded-full bg-[var(--color-surface)] border border-[var(--color-gold)] text-[var(--color-gold)] tracking-wide">
              Draft
            </span>
          )}
        </div>

        {/* Sanskrit & Scientific Names */}
        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 text-[1.125rem] sm:text-[1.25rem] text-[var(--color-muted)]">
          {herb.sanskrit_name && (
            <span className="font-medium text-[var(--color-ink)]">
              {herb.sanskrit_name}
            </span>
          )}
          {herb.sanskrit_name && herb.scientific_name && (
            <span aria-hidden="true" className="opacity-40">
              •
            </span>
          )}
          {herb.scientific_name && (
            <span className="italic">{herb.scientific_name}</span>
          )}
        </div>

        {/* Summary */}
        {herb.summary && (
          <p className="text-[1.0625rem] sm:text-[1.125rem] text-[var(--color-ink)] leading-relaxed pt-2">
            {herb.summary}
          </p>
        )}
      </div>

      {/* ── Action: Ask Sahayak ───────────────────────────────────────── */}
      <div className="p-5 sm:p-6 rounded-2xl bg-[var(--color-surface)] border border-[var(--color-border)] shadow-2xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-[1.125rem] font-semibold text-[var(--color-ink)]">
            Research statutory compliance
          </h2>
          <p className="text-[1.0625rem] text-[var(--color-muted)] leading-relaxed">
            Check biological diversity approvals, access &amp; benefit sharing, or patent restrictions for this herb.
          </p>
        </div>
        <Link
          href={askHref}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[var(--color-gold)] hover:brightness-110 text-white font-medium text-[1.0625rem] shadow-xs transition-all shrink-0 cursor-pointer"
        >
          <svg
            className="w-5 h-5 shrink-0"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.129.166 2.27.293 3.423.379.35.026.67.21.865.501L12 21l2.755-4.133a1.14 1.14 0 01.865-.501 48.172 48.172 0 003.423-.379c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0012 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018z"
            />
          </svg>
          <span>Ask Sahayak about this herb</span>
        </Link>
      </div>

      {/* ── Traditionally Used For ───────────────────────────────────── */}
      {herb.common_uses && herb.common_uses.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-heading text-2xl sm:text-3xl font-normal text-[var(--color-ink)]">
            Traditionally used for
          </h2>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {herb.common_uses.map((use, idx) => (
              <li
                key={idx}
                className="flex items-start gap-3 p-3.5 rounded-xl bg-[var(--color-surface)] border border-[var(--color-border)] text-[1.0625rem] text-[var(--color-ink)] leading-relaxed"
              >
                <span className="w-2 h-2 rounded-full bg-[var(--color-gold)] shrink-0 mt-2" />
                <span>{use}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* ── How It Is Usually Taken ─────────────────────────────────── */}
      {herb.how_to_use && (
        <section className="space-y-3">
          <h2 className="font-heading text-2xl sm:text-3xl font-normal text-[var(--color-ink)]">
            How it is usually taken
          </h2>
          <div className="p-5 sm:p-6 rounded-2xl bg-[var(--color-surface)] border border-[var(--color-border)] text-[1.0625rem] text-[var(--color-ink)] leading-relaxed whitespace-pre-line shadow-2xs">
            {herb.how_to_use}
          </div>
        </section>
      )}

      {/* ── Cautions (Clearly Marked Box) ────────────────────────────── */}
      {herb.cautions && (
        <div className="p-5 sm:p-6 rounded-2xl bg-[var(--color-surface)] border-2 border-[var(--color-gold)]/60 shadow-2xs space-y-3">
          <div className="flex items-center gap-2.5 text-[var(--color-gold)] font-semibold text-[1.125rem]">
            <svg
              className="w-5 h-5 shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"
              />
            </svg>
            <span>Cautions</span>
          </div>
          <p className="text-[1.0625rem] text-[var(--color-ink)] leading-relaxed">
            {herb.cautions}
          </p>
        </div>
      )}

      {/* ── Source Note ─────────────────────────────────────────────── */}
      {herb.source_note && (
        <section className="space-y-2 border-t border-[var(--color-border)] pt-6 text-[1.0625rem]">
          <h3 className="font-semibold text-[var(--color-ink)] text-[1.0625rem]">
            Source note
          </h3>
          <p className="text-[var(--color-muted)] leading-relaxed">
            {herb.source_note}
          </p>
        </section>
      )}

      {/* ── Permanent Notice ────────────────────────────────────────── */}
      <div className="p-4 sm:p-5 rounded-2xl bg-[var(--color-surface)] border border-[var(--color-border)] text-[1.0625rem] text-[var(--color-muted)] leading-relaxed flex items-start gap-3.5">
        <div className="p-2 rounded-xl bg-[var(--color-ivory)] text-[var(--color-gold)] shrink-0 border border-[var(--color-gold)]/30 mt-0.5">
          <svg
            className="w-5 h-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z"
            />
          </svg>
        </div>
        <p className="flex-1 min-w-0">
          Traditional use, not medical advice. Talk to a qualified practitioner before using any herb, especially during pregnancy or alongside medicines.
        </p>
      </div>

      {/* ── Bottom Navigation ───────────────────────────────────────── */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-[var(--color-border)]">
        {prevHerb ? (
          <Link
            href={`/app/herbs/${prevHerb.slug}`}
            className="inline-flex items-center gap-2 text-[1.0625rem] font-medium text-[var(--color-ink)] hover:text-[var(--color-gold)] transition-colors"
          >
            <span aria-hidden="true">←</span>
            <span>Previous: {prevHerb.name}</span>
          </Link>
        ) : (
          <div />
        )}

        <Link
          href="/app/herbs"
          className="text-[1.0625rem] font-medium text-[var(--color-muted)] hover:text-[var(--color-ink)] transition-colors"
        >
          Back to all herbs
        </Link>

        {nextHerb ? (
          <Link
            href={`/app/herbs/${nextHerb.slug}`}
            className="inline-flex items-center gap-2 text-[1.0625rem] font-medium text-[var(--color-ink)] hover:text-[var(--color-gold)] transition-colors"
          >
            <span>Next: {nextHerb.name}</span>
            <span aria-hidden="true">→</span>
          </Link>
        ) : (
          <div />
        )}
      </div>
    </div>
  );
}
