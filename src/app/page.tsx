import Link from "next/link";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import GoogleSignInButton from "@/components/GoogleSignInButton";
import ThemeToggle from "@/components/ThemeToggle";
import LandingClientEffects from "@/components/landing/LandingClientEffects";
import {
  LandingSlotImage,
  AshwagandhaSvg,
  TulsiSvg,
  NeemSvg,
  TurmericSvg,
  BrahmiSvg,
  AmlaSvg,
} from "@/content/landingImages";

export const metadata = {
  title: "IP Sakti Sahayak · Ayurvedic Intellectual Property & Regulatory Assistant",
  description:
    "Ask about patents, GI tags, trade marks, biodiversity permissions and drug rules. Sahayak answers from the actual Acts and shows you the section it used.",
};

export default async function LandingPage() {
  await connection();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const isSignedIn = Boolean(user);

  return (
    <div className="min-h-dvh flex flex-col w-full bg-[var(--color-ivory)] text-[var(--color-ink)] font-sans overflow-x-hidden selection:bg-[var(--color-gold)]/20">
      <LandingClientEffects />

      {/* ── Top Navigation Bar ───────────────────────────────────────── */}
      <header className="w-full border-b border-[var(--color-border)] bg-[var(--color-ivory)]/95 backdrop-blur-md sticky top-0 z-30">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="flex items-center gap-2.5 group focus:outline-none"
            aria-label="IP Sakti Sahayak homepage"
          >
            <div className="h-2.5 w-2.5 rounded-full bg-[var(--color-gold)] transition-transform group-hover:scale-125" />
            <span className="font-heading text-2xl sm:text-3xl font-bold tracking-tight text-[var(--color-ink)]">
              IP Sakti Sahayak
            </span>
          </Link>

          <div className="flex items-center gap-3 sm:gap-4">
            <ThemeToggle />
            {isSignedIn ? (
              <Link
                href="/app"
                id="landing-open-workspace-nav"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[var(--color-gold)] bg-[var(--color-ink)] hover:bg-[var(--color-gold)] text-[var(--color-ivory)] text-[0.9375rem] sm:text-[1rem] font-semibold tracking-wide transition-colors duration-150 shadow-2xs cursor-pointer"
              >
                <span>Open workspace</span>
                <svg className="w-4 h-4 text-[var(--color-gold)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                </svg>
              </Link>
            ) : (
              <GoogleSignInButton />
            )}
          </div>
        </div>
      </header>

      {/* ── 1. HERO SECTION (Asymmetric, Left-aligned) ────────────────── */}
      <section className="relative w-full pt-12 pb-16 sm:pt-20 sm:pb-24 lg:pt-24 lg:pb-28 overflow-hidden border-b border-[var(--color-border)]">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-8 lg:gap-10 items-start">
            {/* Left Column: Headline, text, single primary action & link */}
            <div className="md:col-span-7 space-y-8 z-10">
              <div className="space-y-4">
                <span className="text-[0.8125rem] font-semibold uppercase tracking-widest text-[var(--color-gold)] block">
                  For Ayurveda practitioners, makers and growers
                </span>
                <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-normal text-[var(--color-ink)] leading-[1.14] tracking-tight">
                  What does{" "}
                  <span className="relative inline-block whitespace-nowrap">
                    <span>the law</span>
                    <span className="hero-gold-underline" aria-hidden="true" />
                  </span>{" "}
                  say about your Ayurvedic product?
                </h1>
              </div>

              <p className="text-[1.0625rem] sm:text-[1.1875rem] text-[var(--color-muted)] leading-relaxed max-w-xl">
                Ask about patents, GI tags, trade marks, biodiversity permissions and drug rules.
                Every answer comes from the Act itself, with the section named.
              </p>

              {/* Primary Action Button & Small Link */}
              <div className="pt-2 flex flex-col sm:flex-row items-start sm:items-center gap-5 sm:gap-6">
                {isSignedIn ? (
                  <Link
                    href="/app"
                    id="hero-open-workspace-btn"
                    className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-xl border border-[var(--color-gold)] bg-[var(--color-ink)] hover:bg-[var(--color-gold)] text-[var(--color-ivory)] text-[1.0625rem] font-semibold tracking-wide transition-colors duration-150 shadow-2xs cursor-pointer group"
                  >
                    <span>Open workspace</span>
                    <svg className="w-4.5 h-4.5 text-[var(--color-gold)] group-hover:text-[var(--color-ivory)] transition-colors group-hover:translate-x-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                    </svg>
                  </Link>
                ) : (
                  <div className="space-y-2">
                    <GoogleSignInButton />
                    <p className="text-xs sm:text-[0.8125rem] text-[var(--color-muted)]">
                      By continuing you agree to the{" "}
                      <Link href="/terms" className="underline hover:text-[var(--color-gold)] transition-colors">
                        Terms of Use
                      </Link>{" "}
                      and{" "}
                      <Link href="/privacy" className="underline hover:text-[var(--color-gold)] transition-colors">
                        Privacy Policy
                      </Link>
                      .
                    </p>
                  </div>
                )}

                <a
                  href="#how-it-answers"
                  className="inline-flex items-center gap-1.5 text-[1.0625rem] font-medium text-[var(--color-muted)] hover:text-[var(--color-gold)] transition-colors group"
                >
                  <span>See how it works</span>
                  <span className="text-[var(--color-gold)] group-hover:translate-y-0.5 transition-transform">↓</span>
                </a>
              </div>
            </div>

            {/* Right Column: Hero Illustrations */}
            <div className="md:col-span-5 relative w-full pt-8 md:pt-1 lg:pt-0">
              {/* Responsive container:
                  - Mobile (<768px): flex-col stacked cleanly under text with no overlap and no horizontal scrolling.
                  - Tablet/Desktop (>=768px): balanced composition where vertical centre aligns with headline,
                    manuscript is in upper right (bleeding off right edge, <=2 deg rotation),
                    and sage is in lower left (clearly separate, no line overlap). */}
              <div className="relative w-full flex flex-col items-start gap-8 md:block md:h-[420px] lg:h-[440px]">
                {/* 1. Manuscript: upper right, larger, bleeding off right edge, <=2 deg rotation */}
                <div
                  id="hero-illustration-manuscript"
                  className="w-full max-w-[340px] sm:max-w-[420px] md:max-w-none md:absolute md:top-0 md:-right-10 lg:-right-16 xl:-right-24 md:w-[460px] lg:w-[520px] xl:w-[580px] z-0"
                >
                  <div className="w-full rotate-[1.5deg] origin-top-right">
                    <LandingSlotImage slotId="hero_manuscript" className="w-full h-auto" priority />
                  </div>
                  {/* Caption: directly under drawing (within ~8px-10px), left-aligned, small mono, NO ROTATION */}
                  <p className="mt-2 text-xs text-[var(--color-muted)] font-mono tracking-wide text-left">
                    Tala-patra folio, Charaka Samhita
                  </p>
                </div>

                {/* 2. Sage under the tree: lower left of manuscript, clearly separate, no overlap of lines */}
                <div
                  id="hero-illustration-sage"
                  className="w-[200px] sm:w-[230px] md:absolute md:top-[128px] lg:top-[138px] md:left-0 lg:left-1 md:w-[230px] lg:w-[255px] z-10"
                >
                  <div className="w-full -rotate-1 origin-bottom-left">
                    <LandingSlotImage slotId="hero_sage" className="w-full h-auto" priority />
                  </div>
                  {/* Caption: directly under drawing (within ~8px-10px), left-aligned, small mono, NO ROTATION */}
                  <p className="mt-2 text-xs text-[var(--color-muted)] font-mono tracking-wide text-left">
                    Classical tradition
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 2. THE PROBLEM (Asymmetric lines with varying sizes & offsets) ─ */}
      <section className="w-full py-16 sm:py-24 border-b border-[var(--color-border)] bg-[var(--color-surface)]">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="space-y-3 reveal-on-scroll">
            <span className="gold-hairline" />
            <h2 className="text-[0.8125rem] font-semibold uppercase tracking-widest text-[var(--color-muted)]">
              The Regulatory Reality
            </h2>
          </div>

          <div className="space-y-8 sm:space-y-10">
            {/* Line 1: Large */}
            <div className="reveal-on-scroll delay-100">
              <p className="font-heading text-3xl sm:text-4xl md:text-5xl font-normal text-[var(--color-ink)] leading-snug max-w-2xl">
                A classical formula is hard to patent.
              </p>
              <p className="text-[1.0625rem] text-[var(--color-muted)] max-w-lg mt-2">
                Section 3(p) excludes traditional knowledge and mere aggregations of known properties.
              </p>
            </div>

            {/* Line 2: Medium-large, offset right */}
            <div className="reveal-on-scroll delay-200 sm:pl-16 lg:pl-32">
              <p className="font-heading text-2xl sm:text-3xl md:text-4xl font-normal text-[var(--color-ink)] leading-snug max-w-2xl">
                Using a wild herb can need permission under the Biological Diversity Act.
              </p>
              <p className="text-[1.0625rem] text-[var(--color-muted)] max-w-lg mt-2">
                Access and Benefit Sharing (ABS) mandates approval before commercial utilization.
              </p>
            </div>

            {/* Line 3: Compact bold, offset further */}
            <div className="reveal-on-scroll delay-300 sm:pl-28 lg:pl-56">
              <p className="font-heading text-2xl sm:text-3xl font-medium text-[var(--color-gold)] leading-snug max-w-xl">
                A claim on your label can break advertising law.
              </p>
              <p className="text-[1.0625rem] text-[var(--color-muted)] max-w-lg mt-2">
                The Drugs and Magic Remedies Act regulates permissible clinical indications.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── 3. WHAT SAHAYAK DOES (Varied Rows & Visuals) ─────────────── */}
      <section className="w-full py-16 sm:py-24 border-b border-[var(--color-border)]">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="space-y-3 reveal-on-scroll">
            <span className="gold-hairline" />
            <h2 className="text-[0.8125rem] font-semibold uppercase tracking-widest text-[var(--color-muted)]">
              Core Capabilities
            </h2>
            <p className="font-heading text-3xl sm:text-4xl lg:text-5xl font-normal text-[var(--color-ink)]">
              What Sahayak Does
            </p>
          </div>

          <div className="space-y-6">
            {/* Feature 1: Sample answer card with pop-in citation chip (Large Feature Row) */}
            <div className="reveal-on-scroll p-6 sm:p-8 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] space-y-4">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <span className="text-[0.75rem] font-bold uppercase tracking-wider text-[var(--color-gold)]">
                  1. Evidence-Backed Statutory Search
                </span>
                <span className="text-xs text-[var(--color-muted)]">Real statutory cross-reference</span>
              </div>
              <h3 className="font-heading text-2xl sm:text-3xl font-semibold text-[var(--color-ink)]">
                Answers with the section beside them
              </h3>

              {/* Sample Answer Mock Card */}
              <div className="p-5 rounded-2xl bg-[var(--color-ivory)] border border-[var(--color-border)] border-l-4 border-l-[var(--color-gold)] space-y-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
                    Sample Inquiry:
                  </span>
                  <span className="text-[0.9375rem] font-medium text-[var(--color-ink)]">
                    Can an Ayurvedic preparation of Turmeric and Neem be patented?
                  </span>
                </div>
                <p className="text-[1.0625rem] leading-relaxed text-[var(--color-ink)]">
                  An invention which in effect is traditional knowledge or an aggregation or duplication
                  of known properties of traditionally known components is not patentable under Section 3(p).
                </p>
                <div className="pt-2 flex items-center gap-2">
                  <span className="text-xs font-semibold uppercase text-[var(--color-gold)]">
                    Cited provision:
                  </span>
                  <div className="citation-pop inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--color-surface)] border border-[var(--color-gold)] text-[0.875rem] font-semibold text-[var(--color-ink)] shadow-2xs">
                    <svg className="w-3.5 h-3.5 text-[var(--color-gold)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" />
                    </svg>
                    <span>Patents Act, 1970, Section 3</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Feature 2: India / International switch graphic & Feature 3: Classify (2-col asymmetric) */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              {/* Feature 2 (col-7) */}
              <div className="md:col-span-7 reveal-on-scroll p-6 sm:p-8 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <span className="text-[0.75rem] font-bold uppercase tracking-wider text-[var(--color-gold)]">
                    2. Strict Jurisdiction Separation
                  </span>
                  <h3 className="font-heading text-2xl sm:text-3xl font-semibold text-[var(--color-ink)]">
                    India and International kept apart
                  </h3>
                  <p className="text-[1.0625rem] text-[var(--color-muted)] leading-relaxed">
                    National acts (like the Indian Patent Act) and international treaties (like WIPO,
                    TRIPS, and CBD) are maintained in distinct statutory partitions.
                  </p>
                </div>

                {/* Jurisdiction Switch Graphic */}
                <div className="pt-4">
                  <div className="inline-flex items-center gap-1.5 p-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-ivory)] shadow-2xs">
                    <span className="px-3.5 py-1.5 rounded-full text-[0.875rem] font-bold bg-[var(--color-surface)] text-[var(--color-gold)] border border-[var(--color-gold)]/40 shadow-2xs">
                      🇮🇳 India
                    </span>
                    <span className="px-3.5 py-1.5 rounded-full text-[0.875rem] font-medium text-[var(--color-muted)]">
                      🌐 International
                    </span>
                  </div>
                </div>
              </div>

              {/* Feature 3: Classify (col-5) */}
              <div className="md:col-span-5 reveal-on-scroll delay-100 p-6 sm:p-8 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <span className="text-[0.75rem] font-bold uppercase tracking-wider text-[var(--color-gold)]">
                    3. Formulations &amp; Products
                  </span>
                  <h3 className="font-heading text-2xl sm:text-3xl font-semibold text-[var(--color-ink)]">
                    Classify your product
                  </h3>
                  <p className="text-[1.0625rem] text-[var(--color-muted)] leading-relaxed">
                    classical medicine, proprietary, new drug, phytopharmaceutical, Ayurveda Aahar or cosmetic
                  </p>
                </div>

                <div className="pt-2">
                  <Link
                    href="/app/classify"
                    className="inline-flex items-center gap-1.5 text-[1rem] font-semibold text-[var(--color-gold)] hover:underline"
                  >
                    <span>Try the product classifier</span>
                    <span>→</span>
                  </Link>
                </div>
              </div>
            </div>

            {/* Features 4, 5, 6 (3 cards of varied heights) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Feature 4: Read the Acts yourself */}
              <div className="reveal-on-scroll p-6 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] space-y-3">
                <span className="text-[0.75rem] font-bold uppercase tracking-wider text-[var(--color-gold)] block">
                  4. Unfiltered Statutory Texts
                </span>
                <h4 className="font-heading text-xl sm:text-2xl font-semibold text-[var(--color-ink)]">
                  Read the Acts yourself
                </h4>
                <p className="text-[1.0625rem] text-[var(--color-muted)] leading-relaxed">
                  Browse complete unedited statutory sections in natural sequence in the Source Library.
                </p>
                <Link href="/app/sources" className="inline-block text-[0.9375rem] font-semibold text-[var(--color-gold)] hover:underline pt-1">
                  Browse Source Library →
                </Link>
              </div>

              {/* Feature 5: Save answers */}
              <div className="reveal-on-scroll delay-100 p-6 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] space-y-3">
                <span className="text-[0.75rem] font-bold uppercase tracking-wider text-[var(--color-gold)] block">
                  5. Personal Research
                </span>
                <h4 className="font-heading text-xl sm:text-2xl font-semibold text-[var(--color-ink)]">
                  Save answers you want to keep
                </h4>
                <p className="text-[1.0625rem] text-[var(--color-muted)] leading-relaxed">
                  Bookmark key provisions, annotate citations with private notes, and review your research.
                </p>
                <Link href="/app/saved" className="inline-block text-[0.9375rem] font-semibold text-[var(--color-gold)] hover:underline pt-1">
                  View Saved Answers →
                </Link>
              </div>

              {/* Feature 6: Herb Library & history */}
              <div className="reveal-on-scroll delay-200 p-6 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] space-y-3">
                <span className="text-[0.75rem] font-bold uppercase tracking-wider text-[var(--color-gold)] block">
                  6. Classical Botanical Heritage
                </span>
                <h4 className="font-heading text-xl sm:text-2xl font-semibold text-[var(--color-ink)]">
                  Herb Library and a short history of Ayurveda
                </h4>
                <p className="text-[1.0625rem] text-[var(--color-muted)] leading-relaxed">
                  Botanical reference monographs connected to ancient traditions and modern regulatory laws.
                </p>
                <Link href="/app/herbs" className="inline-block text-[0.9375rem] font-semibold text-[var(--color-gold)] hover:underline pt-1">
                  Explore Herb Library →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 4. HOW IT ANSWERS (Three Sequential Steps) ────────────────── */}
      <section id="how-it-answers" className="w-full py-16 sm:py-24 border-b border-[var(--color-border)] bg-[var(--color-surface)]">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="space-y-3 reveal-on-scroll">
            <span className="gold-hairline" />
            <h2 className="text-[0.8125rem] font-semibold uppercase tracking-widest text-[var(--color-muted)]">
              Workflow
            </h2>
            <p className="font-heading text-3xl sm:text-4xl lg:text-5xl font-normal text-[var(--color-ink)]">
              How It Answers
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Step 1 */}
            <div className="reveal-on-scroll p-6 rounded-2xl border border-[var(--color-border)] bg-[var(--color-ivory)] space-y-3">
              <span className="font-heading text-4xl font-normal text-[var(--color-gold)]">01</span>
              <h3 className="font-heading text-2xl font-semibold text-[var(--color-ink)]">
                You ask.
              </h3>
              <p className="text-[1.0625rem] text-[var(--color-muted)] leading-relaxed">
                Enter your question about formulation patentability, bio-resource trade permissions,
                or cosmetic branding in plain language.
              </p>
            </div>

            {/* Step 2 */}
            <div className="reveal-on-scroll delay-100 p-6 rounded-2xl border border-[var(--color-border)] bg-[var(--color-ivory)] space-y-3">
              <span className="font-heading text-4xl font-normal text-[var(--color-gold)]">02</span>
              <h3 className="font-heading text-2xl font-semibold text-[var(--color-ink)]">
                Sahayak searches the Acts and rules in the library.
              </h3>
              <p className="text-[1.0625rem] text-[var(--color-muted)] leading-relaxed">
                Vector similarity matches your inquiry directly against relevant sections of Indian
                and International statutory texts.
              </p>
            </div>

            {/* Step 3 */}
            <div className="reveal-on-scroll delay-200 p-6 rounded-2xl border border-[var(--color-border)] bg-[var(--color-ivory)] space-y-3">
              <span className="font-heading text-4xl font-normal text-[var(--color-gold)]">03</span>
              <h3 className="font-heading text-2xl font-semibold text-[var(--color-ink)]">
                You get a short answer with citations, or a clear &apos;no source found&apos; when the library has nothing.
              </h3>
              <p className="text-[1.0625rem] text-[var(--color-muted)] leading-relaxed">
                Every factual assertion cites the exact statutory section. The system will never fabricate
                laws or guess outside indexed records.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── 5. HERBS STRIP (Staggered botanical illustrations) ────────── */}
      <section className="w-full py-16 sm:py-24 border-b border-[var(--color-border)]">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 reveal-on-scroll">
            <div className="space-y-3">
              <span className="gold-hairline" />
              <h2 className="text-[0.8125rem] font-semibold uppercase tracking-widest text-[var(--color-muted)]">
                Key Botanicals
              </h2>
              <p className="font-heading text-3xl sm:text-4xl lg:text-5xl font-normal text-[var(--color-ink)]">
                The Herb Library
              </p>
            </div>

            <Link
              href="/app/herbs"
              className="inline-flex items-center gap-1.5 text-[1.0625rem] font-semibold text-[var(--color-gold)] hover:underline"
            >
              <span>See the Herb Library</span>
              <span>→</span>
            </Link>
          </div>

          {/* Staggered grid of 6 herbs */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-5">
            {[
              {
                id: "herb_ashwagandha",
                label: "Ashwagandha",
                sublabel: "Withania somnifera",
                SvgComp: AshwagandhaSvg,
                offsetClass: "sm:translate-y-0",
              },
              {
                id: "herb_tulsi",
                label: "Tulsi",
                sublabel: "Ocimum tenuiflorum",
                SvgComp: TulsiSvg,
                offsetClass: "sm:translate-y-4",
              },
              {
                id: "herb_neem",
                label: "Neem",
                sublabel: "Azadirachta indica",
                SvgComp: NeemSvg,
                offsetClass: "sm:-translate-y-2",
              },
              {
                id: "herb_turmeric",
                label: "Turmeric",
                sublabel: "Curcuma longa",
                SvgComp: TurmericSvg,
                offsetClass: "sm:translate-y-6",
              },
              {
                id: "herb_brahmi",
                label: "Brahmi",
                sublabel: "Bacopa monnieri",
                SvgComp: BrahmiSvg,
                offsetClass: "sm:translate-y-1",
              },
              {
                id: "herb_amla",
                label: "Amla",
                sublabel: "Phyllanthus emblica",
                SvgComp: AmlaSvg,
                offsetClass: "sm:translate-y-5",
              },
            ].map((herb, idx) => {
              const Svg = herb.SvgComp;
              return (
                <div
                  key={herb.id}
                  className={`reveal-on-scroll delay-${(idx % 4) * 100} ${herb.offsetClass} group p-4 rounded-2xl border border-[var(--color-border)] hover:border-[var(--color-gold)] bg-[var(--color-surface)] hover:-translate-y-1 transition-all duration-200 shadow-2xs space-y-3 flex flex-col justify-between`}
                >
                  <div className="w-full aspect-square flex items-center justify-center p-2">
                    <Svg className="w-full h-full group-hover:scale-105 transition-transform duration-200" />
                  </div>
                  <div className="text-center space-y-0.5 border-t border-[var(--color-border)]/60 pt-2.5">
                    <span className="font-heading text-lg font-semibold text-[var(--color-ink)] block">
                      {herb.label}
                    </span>
                    <span className="text-[0.8125rem] italic text-[var(--color-muted)] font-serif block">
                      {herb.sublabel}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── 6. HISTORY TEASER ────────────────────────────────────────── */}
      <section className="w-full py-16 sm:py-24 border-b border-[var(--color-border)] bg-[var(--color-surface)]">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Left 7 cols: Three classical authors */}
            <div className="lg:col-span-7 space-y-8 reveal-on-scroll">
              <div className="space-y-3">
                <span className="gold-hairline" />
                <h2 className="text-[0.8125rem] font-semibold uppercase tracking-widest text-[var(--color-muted)]">
                  The Classical Authors
                </h2>
                <p className="font-heading text-3xl sm:text-4xl lg:text-5xl font-normal text-[var(--color-ink)]">
                  The Foundations of Ayurveda
                </p>
              </div>

              <div className="space-y-5">
                <div className="p-4 rounded-xl border-l-2 border-l-[var(--color-gold)] bg-[var(--color-ivory)]">
                  <span className="font-heading text-xl font-bold text-[var(--color-ink)] block">
                    Charaka
                  </span>
                  <p className="text-[1.0625rem] text-[var(--color-muted)]">
                    Author of the <em>Charaka Samhita</em>, establishing principles of internal medicine,
                    pharmacology, and therapeutic classification.
                  </p>
                </div>

                <div className="p-4 rounded-xl border-l-2 border-l-[var(--color-gold)] bg-[var(--color-ivory)]">
                  <span className="font-heading text-xl font-bold text-[var(--color-ink)] block">
                    Sushruta
                  </span>
                  <p className="text-[1.0625rem] text-[var(--color-muted)]">
                    Pioneer of ancient surgical traditions and anatomical dissection in the <em>Sushruta Samhita</em>.
                  </p>
                </div>

                <div className="p-4 rounded-xl border-l-2 border-l-[var(--color-gold)] bg-[var(--color-ivory)]">
                  <span className="font-heading text-xl font-bold text-[var(--color-ink)] block">
                    Vagbhata
                  </span>
                  <p className="text-[1.0625rem] text-[var(--color-muted)]">
                    Synthesizer of classical traditions in the <em>Ashtanga Hridaya</em> and <em>Ashtanga Sangraha</em>.
                  </p>
                </div>
              </div>

              <Link
                href="/app/history"
                className="inline-flex items-center gap-1.5 text-[1.0625rem] font-semibold text-[var(--color-gold)] hover:underline"
              >
                <span>Read the history</span>
                <span>→</span>
              </Link>
            </div>

            {/* Right 5 cols: Khalva Yantra Illustration Card */}
            <div className="lg:col-span-5 reveal-on-scroll delay-100 flex justify-center">
              <div className="p-8 rounded-2xl border border-[var(--color-border)] bg-[var(--color-ivory)] max-w-sm w-full shadow-md space-y-4 text-center">
                <div className="w-full aspect-square flex items-center justify-center p-2">
                  <LandingSlotImage slotId="hero_mortar" className="w-full h-full" />
                </div>
                <div className="border-t border-[var(--color-border)] pt-3 text-xs text-[var(--color-muted)] uppercase tracking-wider font-semibold">
                  Khalva Yantra &amp; Formulation Heritage
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 7. WHAT IT WON'T DO (Strict Boundaries) ──────────────────── */}
      <section className="w-full py-16 sm:py-24 border-b border-[var(--color-border)]">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="space-y-3 reveal-on-scroll">
            <span className="gold-hairline" />
            <h2 className="text-[0.8125rem] font-semibold uppercase tracking-widest text-[var(--color-muted)]">
              Integrity &amp; Limits
            </h2>
            <p className="font-heading text-3xl sm:text-4xl lg:text-5xl font-normal text-[var(--color-ink)]">
              What It Won&apos;t Do
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="reveal-on-scroll p-6 sm:p-7 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] space-y-2.5">
              <span className="text-[0.75rem] font-bold uppercase tracking-wider text-[var(--color-gold)] block">
                Legal Disclaimer
              </span>
              <p className="font-heading text-2xl font-semibold text-[var(--color-ink)]">
                It is information, not legal advice.
              </p>
              <p className="text-[1.0625rem] text-[var(--color-muted)] leading-relaxed">
                Consult a qualified patent attorney or legal practitioner before filing formal patent applications or product dossiers.
              </p>
            </div>

            <div className="reveal-on-scroll delay-100 p-6 sm:p-7 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] space-y-2.5">
              <span className="text-[0.75rem] font-bold uppercase tracking-wider text-[var(--color-gold)] block">
                Zero Hallucinations
              </span>
              <p className="font-heading text-2xl font-semibold text-[var(--color-ink)]">
                It will not guess. If the library has no source, it says so.
              </p>
              <p className="text-[1.0625rem] text-[var(--color-muted)] leading-relaxed">
                If statutory similarity falls below threshold, Sahayak will explicitly state no provisions were found rather than invent claims.
              </p>
            </div>

            <div className="reveal-on-scroll delay-200 p-6 sm:p-7 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] space-y-2.5">
              <span className="text-[0.75rem] font-bold uppercase tracking-wider text-[var(--color-gold)] block">
                Library Bound
              </span>
              <p className="font-heading text-2xl font-semibold text-[var(--color-ink)]">
                Answers come only from the documents the library holds, so a missing law means a missing answer.
              </p>
              <p className="text-[1.0625rem] text-[var(--color-muted)] leading-relaxed">
                Administrators continuously index gazette notifications, treaties, and pharmacopoeia texts into the retrieval database.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── 8. FINAL CALL TO ACTION ──────────────────────────────────── */}
      <section className="w-full py-16 sm:py-24 bg-[var(--color-surface)]">
        <div className="mx-auto w-full max-w-4xl px-4 sm:px-6 lg:px-8 text-center space-y-8 reveal-on-scroll">
          <div className="space-y-4">
            <span className="gold-hairline mx-auto" />
            <h2 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-normal text-[var(--color-ink)]">
              Ask your first question.
            </h2>
            <p className="text-[1.125rem] sm:text-[1.25rem] text-[var(--color-muted)] max-w-xl mx-auto leading-relaxed">
              Explore patents, biological diversity obligations, and Ayurvedic product classifications with statutory citations.
            </p>
          </div>

          <div className="flex justify-center pt-2">
            {isSignedIn ? (
              <Link
                href="/app"
                id="final-open-workspace-btn"
                className="inline-flex items-center gap-2.5 px-8 py-4 rounded-xl border border-[var(--color-gold)] bg-[var(--color-ink)] hover:bg-[var(--color-gold)] text-[var(--color-ivory)] text-[1.125rem] font-semibold tracking-wide transition-colors duration-150 shadow-md cursor-pointer group"
              >
                <span>Open workspace</span>
                <svg className="w-5 h-5 text-[var(--color-gold)] group-hover:text-[var(--color-ivory)] transition-colors group-hover:translate-x-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                </svg>
              </Link>
            ) : (
              <div className="flex flex-col items-center space-y-2">
                <GoogleSignInButton />
                <p className="text-xs sm:text-[0.8125rem] text-[var(--color-muted)]">
                  By continuing you agree to the{" "}
                  <Link href="/terms" className="underline hover:text-[var(--color-gold)] transition-colors">
                    Terms of Use
                  </Link>{" "}
                  and{" "}
                  <Link href="/privacy" className="underline hover:text-[var(--color-gold)] transition-colors">
                    Privacy Policy
                  </Link>
                  .
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ── 9. FOOTER ────────────────────────────────────────────────── */}
      <footer className="w-full border-t border-[var(--color-border)] py-8 bg-[var(--color-ivory)]">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[0.9375rem] text-[var(--color-muted)]">
          <span>© IP-SAKTI Sahayak</span>
          <span>Information, not legal advice.</span>
          <div className="flex items-center gap-4 flex-wrap">
            <Link href="/privacy" className="hover:text-[var(--color-gold)] transition-colors font-medium">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-[var(--color-gold)] transition-colors font-medium">
              Terms
            </Link>
            <Link href="/credits" className="hover:text-[var(--color-gold)] transition-colors font-medium">
              Illustration &amp; Image Credits
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
