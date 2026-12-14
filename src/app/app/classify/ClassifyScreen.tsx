"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  QUESTION_TREE,
  CATEGORY_DESCRIPTIONS,
  CATEGORY_EXPLANATION_TOPICS,
  type ProductResult,
  type QuestionNode,
  type QuestionOption,
} from "@/lib/classificationTree";
import {
  classifyAndExplainAction,
  type RecordedAnswer,
  type ClassifyResult,
} from "./actions";
import {
  MSG_DAILY_QUOTA_EXHAUSTED,
  MSG_RATE_LIMITED_OR_BUSY,
  MSG_GENERIC_ERROR,
} from "@/types/answer";
import type { CitationItem } from "@/types/chat";
import CitationDrawer from "@/components/chat/CitationDrawer";
import FacilitatorModal from "@/components/FacilitatorModal";
import type { FacilitatorContextSnapshot } from "@/types/facilitator";

interface ClassifyScreenProps {
  user: {
    id: string;
    name: string;
    email: string;
  };
}

interface ExplanationPart {
  heading?: string;
  body: string;
}

/**
 * Splits a multi-topic Classify explanation into separate blocks (heading + body)
 * using explicit "## Heading" markers or known topic titles for the category,
 * so parts never run together even if the model omits line breaks.
 */
function parseExplanationParts(
  rawText: string,
  category: ProductResult
): ExplanationPart[] {
  const text = rawText.trim();
  if (!text) return [];

  const topicTitles = (CATEGORY_EXPLANATION_TOPICS[category] || []).map((t) =>
    t.topic.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  );

  const parts: ExplanationPart[] = [];

  // Match either markdown "## Heading" lines OR known topic headings (with optional ** or :)
  // preceded by start-of-text, newline, or sentence-ending punctuation.
  const topicPattern =
    topicTitles.length > 0
      ? `(?:^|\\n|(?<=[.!?])\\s+)(?:#{1,3}[ \\t]*|\\*\\*)?(${topicTitles.join(
          "|"
        )})(?:\\*\\*)?[ \\t]*:?(?:[ \\t]*\\n|[ \\t]+)`
      : "";

  const headingRegex = topicPattern
    ? new RegExp(
        `(?:^|\\n)#{1,3}[ \\t]*([^\\n]+)\\n+|${topicPattern}`,
        "gi"
      )
    : /(?:^|\n)#{1,3}[ \t]*([^\n]+)\n+/g;

  const matches: Array<{ index: number; end: number; heading: string }> = [];
  let m: RegExpExecArray | null;
  while ((m = headingRegex.exec(text)) !== null) {
    const heading = (m[1] || m[2] || "")
      .replace(/^#+\s*/, "")
      .replace(/\*\*/g, "")
      .replace(/:$/, "")
      .trim();
    if (heading) {
      matches.push({
        index: m.index,
        end: m.index + m[0].length,
        heading,
      });
    }
  }

  if (matches.length === 0) {
    return text
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean)
      .map((body) => ({ body }));
  }

  // Any intro text before the first heading
  const intro = text.slice(0, matches[0].index).trim();
  if (intro) {
    parts.push({ body: intro });
  }

  for (let i = 0; i < matches.length; i++) {
    const curr = matches[i];
    const nextStart = i + 1 < matches.length ? matches[i + 1].index : text.length;
    const body = text
      .slice(curr.end, nextStart)
      .replace(/^\s*[-—:]\s*/, "")
      .trim();
    parts.push({
      heading: curr.heading,
      body,
    });
  }

  return parts.filter((p) => p.heading || p.body);
}

export default function ClassifyScreen({ user }: ClassifyScreenProps) {
  const router = useRouter();

  // Navigation history of question IDs so Back works across branching paths
  const [history, setHistory] = useState<number[]>([1]);
  // Answers recorded along the path
  const [answers, setAnswers] = useState<RecordedAnswer[]>([]);

  // State when classification outcome is reached
  const [isLoadingExplanation, setIsLoadingExplanation] = useState(false);
  const [classificationResult, setClassificationResult] =
    useState<ClassifyResult | null>(null);

  // Citation details drawer
  const [activeCitation, setActiveCitation] = useState<CitationItem | null>(null);
  const [isCitationDrawerOpen, setIsCitationDrawerOpen] = useState(false);

  // Facilitator modal state
  const [isFacilitatorOpen, setIsFacilitatorOpen] = useState(false);
  const [facilitatorTarget, setFacilitatorTarget] = useState<{
    chatId?: string | null;
    messageId?: string | null;
    context: FacilitatorContextSnapshot;
  } | null>(null);

  const handleOpenFacilitator = () => {
    if (!classificationResult) return;
    const questionsText = answers
      .map((a) => `• ${a.questionText}: ${a.selectedOptionLabel}`)
      .join("\n");
    const questionSummary = `Classification for: ${classificationResult.category}\nSelected path:\n${questionsText}`;
    const answerText =
      classificationResult.explanation ||
      CATEGORY_DESCRIPTIONS[classificationResult.category] ||
      classificationResult.category;

    const citations = (classificationResult.citations || []).map((c) => ({
      citation_label: c.citation_label,
      section_ref: c.section_ref,
    }));

    setFacilitatorTarget({
      chatId: null,
      messageId: null,
      context: {
        question: questionSummary,
        answer: answerText,
        jurisdiction: "india",
        citations,
      },
    });
    setIsFacilitatorOpen(true);
  };

  // Current question node
  const currentQuestionId = history[history.length - 1];
  const currentQuestionNode: QuestionNode | undefined =
    QUESTION_TREE[currentQuestionId];

  // Handle selecting an option on the current question
  const handleSelectOption = async (option: QuestionOption) => {
    if (!currentQuestionNode) return;

    const newAnswer: RecordedAnswer = {
      questionId: currentQuestionNode.id,
      questionText: currentQuestionNode.question,
      selectedOptionLabel: option.label,
      selectedOptionSublabel: option.sublabel,
    };

    const nextAnswers = [...answers, newAnswer];
    setAnswers(nextAnswers);

    if (option.result) {
      // Reached a leaf result in the decision tree!
      setIsLoadingExplanation(true);
      try {
        const res = await classifyAndExplainAction({
          answers: nextAnswers,
          category: option.result,
        });
        setClassificationResult(res);
      } catch (err) {
        console.error("Classification error:", err);
        setClassificationResult({
          success: true,
          category: option.result,
          explanation: null,
          citations: [],
          confidence: null,
          noSourcesFound: false,
          error: MSG_GENERIC_ERROR,
        });
      } finally {
        setIsLoadingExplanation(false);
      }
    } else if (option.nextQuestionId) {
      // Move to next question along the deterministic branch
      setHistory((prev) => [...prev, option.nextQuestionId!]);
    }
  };

  // Retry fetching explanation for the current classification without resetting answers
  const handleRetryExplanation = async () => {
    if (!classificationResult) return;
    setIsLoadingExplanation(true);
    try {
      const res = await classifyAndExplainAction({
        answers,
        category: classificationResult.category,
      });
      setClassificationResult(res);
    } catch (err) {
      console.error("Classification retry error:", err);
      setClassificationResult({
        success: false,
        category: classificationResult.category,
        explanation: null,
        citations: [],
        confidence: null,
        noSourcesFound: false,
        error: MSG_GENERIC_ERROR,
      });
    } finally {
      setIsLoadingExplanation(false);
    }
  };

  // Handle Back button
  const handleBack = () => {
    if (classificationResult) {
      // Step back from result view to the last question
      setClassificationResult(null);
      setAnswers((prev) => prev.slice(0, -1));
      return;
    }

    if (history.length > 1) {
      setHistory((prev) => prev.slice(0, -1));
      setAnswers((prev) => prev.slice(0, -1));
    }
  };

  // Reset to Question 1
  const handleStartOver = () => {
    setHistory([1]);
    setAnswers([]);
    setClassificationResult(null);
    setActiveCitation(null);
    setIsCitationDrawerOpen(false);
  };

  // Navigate to chat with prefilled question
  const handleAskSahayak = () => {
    if (!classificationResult) return;
    const category = classificationResult.category;
    const prefillPrompt = `What does Indian law require for a ${category} Ayurvedic product, covering patentability under Section 3(p), biodiversity access and benefit sharing (ABS), and drug or food regulation?`;
    router.push(`/app?prompt=${encodeURIComponent(prefillPrompt)}`);
  };

  // Total step estimate for progress indication (most paths are 2 to 4 questions)
  const currentStepNumber = history.length;
  const estimatedTotalSteps = 4;
  const progressPercent = Math.min(
    100,
    Math.round((currentStepNumber / estimatedTotalSteps) * 100)
  );

  return (
    <div className="min-h-dvh flex flex-col bg-[var(--color-ivory)] text-[var(--color-ink)] font-sans selection:bg-[var(--color-gold)]/20">
      {/* ── Top Header ─────────────────────────────────────────────── */}
      <header className="w-full shrink-0 border-b border-[var(--color-border)] bg-[var(--color-ivory)]/95 backdrop-blur-2xs sticky top-0 z-20">
        <div className="mx-auto w-full max-w-4xl px-4 sm:px-6 py-4 flex items-center justify-between gap-4">
          <Link
            href="/app"
            id="classify-back-workspace-btn"
            className="inline-flex items-center gap-2 text-[1rem] font-semibold text-[var(--color-ink)] hover:text-[var(--color-gold)] transition-colors cursor-pointer"
          >
            <svg
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
            </svg>
            <span>Workspace</span>
          </Link>

          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[var(--color-gold)]" />
            <span className="text-[0.8125rem] uppercase tracking-widest text-[var(--color-muted)] font-semibold hidden sm:inline">
              Classify My Product
            </span>
          </div>
        </div>
      </header>

      {/* ── Main Container ─────────────────────────────────────────── */}
      <main className="flex-1 w-full max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-12 flex flex-col justify-center">
        {/* ── LOADING VIEW: When calculating result & querying sources ── */}
        {isLoadingExplanation && (
          <div className="w-full text-center py-16 space-y-5 animate-in fade-in duration-300">
            <div className="relative inline-flex items-center justify-center">
              <span className="animate-ping absolute inline-flex h-12 w-12 rounded-full bg-[var(--color-gold)] opacity-40" />
              <div className="h-12 w-12 rounded-full bg-[var(--color-surface)] border-2 border-[var(--color-gold)] flex items-center justify-center shadow-sm">
                <svg
                  className="animate-spin h-6 w-6 text-[var(--color-gold)]"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
              </div>
            </div>

            <div className="space-y-2">
              <h2 className="font-heading text-2xl sm:text-3xl font-semibold text-[var(--color-ink)]">
                Classifying Your Product
              </h2>
              <p className="text-[1rem] text-[var(--color-muted)] max-w-md mx-auto leading-relaxed">
                Applying statutory classification rules and retrieving Indian legal framework requirements...
              </p>
            </div>
          </div>
        )}

        {/* ── RESULT VIEW: Shown when classification is complete ──────── */}
        {!isLoadingExplanation && classificationResult && (
          <div className="space-y-8 animate-in fade-in duration-300">
            {/* Category Banner Card */}
            <div className="p-6 sm:p-8 rounded-3xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm space-y-4">
              <div className="flex items-center gap-2.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[var(--color-gold)]" />
                <span className="text-[0.8125rem] font-bold uppercase tracking-wider text-[var(--color-gold)]">
                  Classification Outcome
                </span>
              </div>

              <h1 className="font-heading text-3xl sm:text-4xl font-bold text-[var(--color-ink)] tracking-tight">
                {classificationResult.category}
              </h1>

              <p className="text-[1.0625rem] leading-relaxed text-[var(--color-ink)]">
                {CATEGORY_DESCRIPTIONS[classificationResult.category]}
              </p>

              {/* Breadcrumb Pathway */}
              {answers.length > 0 && (
                <div className="pt-4 border-t border-[var(--color-border)]/70">
                  <span className="text-[0.75rem] uppercase tracking-wider text-[var(--color-muted)] font-semibold block mb-2">
                    Decision Pathway:
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    {answers.map((ans, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[0.875rem] font-medium bg-[var(--color-ivory)] border border-[var(--color-border)] text-[var(--color-ink)] shadow-2xs"
                      >
                        <span>{ans.selectedOptionLabel}</span>
                        {idx < answers.length - 1 && (
                          <span className="text-[var(--color-muted)] font-bold">→</span>
                        )}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Prior art check callout for Classical (generic) medicine only */}
            {classificationResult.category === "Classical (generic) medicine" && (
              <div className="p-5 sm:p-6 rounded-2xl bg-[var(--color-surface)] border border-[var(--color-gold)]/60 space-y-2 shadow-2xs">
                <div className="flex items-center gap-2.5">
                  <svg
                    className="w-5 h-5 text-[var(--color-gold)] shrink-0"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"
                    />
                  </svg>
                  <h3 className="font-heading text-lg sm:text-xl font-semibold text-[var(--color-ink)]">
                    Prior art check
                  </h3>
                </div>
                <p className="text-[1rem] text-[var(--color-ink)] leading-relaxed">
                  Before any patent or product claim, search the Traditional Knowledge Digital Library at{" "}
                  <a
                    href="https://www.tkdl.res.in"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-[var(--color-gold)] underline hover:opacity-80"
                  >
                    tkdl.res.in
                  </a>{" "}
                  to see whether the formulation is already documented.
                </p>
              </div>
            )}

            {/* Special Callout for "Needs a closer look" */}
            {classificationResult.category === "Needs a closer look" && (
              <div className="p-6 rounded-2xl bg-[var(--color-surface)] border border-[var(--color-gold)]/60 space-y-4 shadow-2xs">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-xl bg-[var(--color-ivory)] text-[var(--color-gold)] shrink-0 border border-[var(--color-gold)]/30">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
                    </svg>
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-heading text-xl font-bold text-[var(--color-ink)]">
                      Borderline Formulation or Novel Claim
                    </h3>
                    <p className="text-[1rem] text-[var(--color-ink)] leading-relaxed">
                      Your formulation or marketing claim involves regulatory nuances (such as boundary claims between cosmetics and drugs, modified classical formulas, or novel fractionations). These require case-specific review to prevent misbranding objections or Section 3(p) patent exclusions.
                    </p>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    id="facilitator-closer-look-btn"
                    onClick={handleOpenFacilitator}
                    className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-xl border border-[var(--color-gold)] bg-[var(--color-ink)] hover:bg-[var(--color-gold)] text-[var(--color-ivory)] text-[0.9375rem] sm:text-[1rem] font-semibold tracking-wide transition-colors cursor-pointer shadow-2xs"
                  >
                    <svg className="w-4 h-4 text-[var(--color-gold)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
                    </svg>
                    <span>Talk to a human facilitator</span>
                  </button>
                </div>
              </div>
            )}

            {/* Statutory Legal & Regulatory Explanation */}
            {(() => {
              const isDailyLimit =
                Boolean(classificationResult.limitExceeded) ||
                classificationResult.explanation === MSG_DAILY_QUOTA_EXHAUSTED ||
                classificationResult.error === MSG_DAILY_QUOTA_EXHAUSTED;

              const isBusyLimit =
                classificationResult.explanation === MSG_RATE_LIMITED_OR_BUSY ||
                classificationResult.error === MSG_RATE_LIMITED_OR_BUSY;

              const isGenericError =
                !isDailyLimit &&
                !isBusyLimit &&
                (classificationResult.explanation === MSG_GENERIC_ERROR ||
                  classificationResult.error === MSG_GENERIC_ERROR ||
                  (!classificationResult.explanation && !classificationResult.noSourcesFound));

              return (
                <div className="p-6 sm:p-8 rounded-3xl border border-[var(--color-border)] bg-[var(--color-ivory)] space-y-6 shadow-2xs">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--color-border)]">
                    <div className="space-y-0.5">
                      <span className="text-[0.75rem] font-bold uppercase tracking-wider text-[var(--color-gold)]">
                        Legal &amp; Regulatory Framework
                      </span>
                      <h2 className="font-heading text-2xl sm:text-3xl font-semibold text-[var(--color-ink)]">
                        Indian Statutory Requirements
                      </h2>
                    </div>

                    {/* Confidence Badge: only shown when answer has at least one citation */}
                    {!isDailyLimit &&
                      !isBusyLimit &&
                      !isGenericError &&
                      classificationResult.citations &&
                      classificationResult.citations.length > 0 &&
                      classificationResult.confidence && (
                      <span className="inline-flex items-center gap-1.5 self-start sm:self-auto px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-ink)] select-none">
                        <span
                          className={`h-2 w-2 rounded-full ${
                            classificationResult.confidence.toLowerCase() === "high"
                              ? "bg-[var(--color-confidence-high-dot)]"
                              : classificationResult.confidence.toLowerCase() === "medium"
                              ? "bg-[var(--color-confidence-medium-dot)]"
                              : "bg-[var(--color-confidence-low-dot)]"
                          }`}
                        />
                        <span
                          className={
                            classificationResult.confidence.toLowerCase() === "high"
                              ? "text-[var(--color-confidence-high-text)] font-semibold"
                              : classificationResult.confidence.toLowerCase() === "medium"
                              ? "text-[var(--color-confidence-medium-text)] font-semibold"
                              : "text-[var(--color-confidence-low-text)] font-medium"
                          }
                        >
                          {classificationResult.confidence.toLowerCase() === "high"
                            ? "High"
                            : classificationResult.confidence.toLowerCase() === "medium"
                            ? "Medium"
                            : "Low"}{" "}
                          confidence
                        </span>
                      </span>
                    )}
                  </div>

                  {/* Specific Daily Quota notice */}
                  {isDailyLimit ? (
                    <div className="p-5 sm:p-6 rounded-2xl bg-[var(--color-surface)] border border-[var(--color-warning-border)] text-[var(--color-ink)] space-y-2">
                      <div className="flex items-center gap-2.5 text-[var(--color-warning-title)] font-semibold text-[0.9375rem] uppercase tracking-wider">
                        <svg className="w-5 h-5 shrink-0 text-[var(--color-warning-title)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
                        </svg>
                        <span>Daily Limit Reached</span>
                      </div>
                      <p className="text-[1rem] sm:text-[1.0625rem] text-[var(--color-ink)] leading-relaxed font-sans">
                        {MSG_DAILY_QUOTA_EXHAUSTED}
                      </p>
                    </div>
                  ) : isBusyLimit ? (
                    /* Specific Busy / Short-Term Rate Limit notice */
                    <div className="p-5 sm:p-6 rounded-2xl bg-[var(--color-surface)] border border-[var(--color-gold)]/50 text-[var(--color-ink)] space-y-2">
                      <div className="flex items-center gap-2.5 text-[var(--color-ink)] font-semibold text-[0.9375rem] uppercase tracking-wider">
                        <svg className="w-5 h-5 shrink-0 text-[var(--color-gold)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span>System Currently Busy</span>
                      </div>
                      <p className="text-[1rem] sm:text-[1.0625rem] text-[var(--color-ink)] leading-relaxed font-sans">
                        {MSG_RATE_LIMITED_OR_BUSY}
                      </p>
                    </div>
                  ) : isGenericError ? (
                    /* Generic Error notice with Try again button */
                    <div className="p-5 sm:p-6 rounded-2xl bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-ink)] space-y-4">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2.5 text-[var(--color-muted)] font-semibold text-[0.9375rem] uppercase tracking-wider">
                          <svg className="w-5 h-5 shrink-0 text-[var(--color-muted)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
                          </svg>
                          <span>Notice</span>
                        </div>
                        <p className="text-[1rem] sm:text-[1.0625rem] text-[var(--color-ink)] leading-relaxed font-sans">
                          {MSG_GENERIC_ERROR}
                        </p>
                      </div>
                      <div>
                        <button
                          type="button"
                          id="classify-retry-btn"
                          onClick={handleRetryExplanation}
                          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-[var(--color-gold)] bg-[var(--color-ivory)] hover:bg-[var(--color-surface-hover)] text-[1rem] font-semibold text-[var(--color-ink)] transition-colors cursor-pointer"
                        >
                          Try again
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      {/* Normal Explanation Text (structured per-topic blocks) */}
                      {classificationResult.explanation ? (
                        <div className="space-y-5">
                          {parseExplanationParts(
                            classificationResult.explanation,
                            classificationResult.category
                          ).map((part, idx) => (
                            <div
                              key={idx}
                              className="p-4 sm:p-5 rounded-2xl bg-[var(--color-surface)] border border-[var(--color-border)]/80 space-y-2 shadow-2xs"
                            >
                              {part.heading && (
                                <h3 className="font-heading text-lg sm:text-xl font-semibold text-[var(--color-ink)] leading-snug">
                                  {part.heading}
                                </h3>
                              )}
                              {part.body && (
                                <p className="text-[1rem] sm:text-[1.0625rem] leading-[1.7] text-[var(--color-ink)] whitespace-pre-wrap select-text font-serif">
                                  {part.body}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      ) : classificationResult.noSourcesFound ? (
                        <div className="p-5 rounded-2xl bg-[var(--color-surface)] border border-[var(--color-border)] text-[1rem] text-[var(--color-muted)] leading-relaxed">
                          No specific statutory sections matched this category query directly in the current knowledge base. Sources are continuously being indexed by administrators.
                        </div>
                      ) : null}

                      {/* Citation Chips */}
                      {classificationResult.citations.length > 0 && (
                        <div className="pt-4 border-t border-[var(--color-border)]/60 space-y-3">
                          <span className="text-[0.75rem] font-bold uppercase tracking-wider text-[var(--color-gold)] block">
                            Verified Sources &amp; Citations:
                          </span>
                          <div className="flex flex-wrap gap-2">
                            {classificationResult.citations.map((c, idx) => {
                              const label = `${c.citation_label}${
                                c.section_ref ? `, ${c.section_ref}` : ""
                              }`;
                              return (
                                <button
                                  key={idx}
                                  type="button"
                                  onClick={() => {
                                    setActiveCitation(c);
                                    setIsCitationDrawerOpen(true);
                                  }}
                                  className="group inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--color-surface)] border border-[var(--color-border)] hover:border-[var(--color-gold)] text-[0.875rem] font-medium text-[var(--color-ink)] transition-all cursor-pointer shadow-2xs"
                                >
                                  <svg
                                    className="w-4 h-4 text-[var(--color-gold)] group-hover:scale-105 transition-transform shrink-0"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                    strokeWidth={2}
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25"
                                    />
                                  </svg>
                                  <span>{label}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>
              );
            })()}

            {/* Action Buttons Row */}
            <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
              <div className="flex items-center gap-3 flex-wrap">
                <button
                  type="button"
                  id="classify-start-over-btn"
                  onClick={handleStartOver}
                  className="px-5 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] hover:bg-[var(--color-surface-hover)] text-[1rem] font-semibold text-[var(--color-ink)] transition-colors cursor-pointer text-center"
                >
                  Start Over
                </button>

                <button
                  type="button"
                  id="classify-facilitator-btn"
                  onClick={handleOpenFacilitator}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] hover:bg-[var(--color-surface-hover)] hover:border-[var(--color-gold)] text-[1rem] font-semibold text-[var(--color-ink)] hover:text-[var(--color-gold)] transition-colors cursor-pointer"
                >
                  <svg
                    className="w-4 h-4 text-[var(--color-gold)]"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"
                    />
                  </svg>
                  <span>Talk to a facilitator</span>
                </button>
              </div>

              <button
                type="button"
                id="classify-ask-sahayak-btn"
                onClick={handleAskSahayak}
                className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl border border-[var(--color-gold)] bg-[var(--color-ink)] hover:bg-[var(--color-gold)] text-[var(--color-ivory)] text-[1rem] font-semibold tracking-wide transition-colors duration-150 shadow-2xs cursor-pointer"
              >
                <span>Ask Sahayak more about this</span>
                <svg
                  className="h-4.5 w-4.5 text-[var(--color-gold)]"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2.5}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                </svg>
              </button>
            </div>

            {/* Permanent Notice */}
            <div className="text-center pt-4">
              <p className="text-[0.875rem] text-[var(--color-muted)] select-none">
                Information, not legal advice.
              </p>
            </div>
          </div>
        )}

        {/* ── QUESTION VIEW: One question per screen ─────────────────── */}
        {!isLoadingExplanation && !classificationResult && currentQuestionNode && (
          <div className="space-y-8 animate-in fade-in duration-200">
            {/* Header / Progress Bar */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-[0.875rem] text-[var(--color-muted)] font-medium">
                <span className="uppercase tracking-wider font-semibold text-[var(--color-gold)]">
                  {currentQuestionNode.stepName}
                </span>
                <span>Question {currentStepNumber}</span>
              </div>

              {/* Progress Bar Track */}
              <div className="w-full h-1.5 rounded-full bg-[var(--color-border)] overflow-hidden">
                <div
                  className="h-full bg-[var(--color-gold)] transition-all duration-300 rounded-full"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            {/* Question Text */}
            <div className="space-y-2">
              <h1 className="font-heading text-3xl sm:text-4xl font-normal text-[var(--color-ink)] leading-snug">
                {currentQuestionNode.question}
              </h1>
              {currentQuestionNode.hint && (
                <p className="text-[1rem] text-[var(--color-muted)] leading-relaxed">
                  {currentQuestionNode.hint}
                </p>
              )}
            </div>

            {/* Big Tappable Option Buttons */}
            <div className="space-y-3.5 pt-2">
              {currentQuestionNode.options.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  id={`option-btn-${option.id}`}
                  onClick={() => handleSelectOption(option)}
                  className="w-full text-left p-5 sm:p-6 rounded-2xl border-2 border-[var(--color-border)] bg-[var(--color-surface)] hover:bg-[var(--color-ivory)] hover:border-[var(--color-gold)] transition-all duration-150 cursor-pointer shadow-2xs group focus:outline-none focus-visible:border-[var(--color-gold)]"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1.5 flex-1 min-w-0">
                      <span className="font-heading text-xl sm:text-2xl font-bold text-[var(--color-ink)] group-hover:text-[var(--color-gold)] transition-colors block">
                        {option.label}
                      </span>
                      {option.sublabel && (
                        <p className="text-[1rem] text-[var(--color-muted)] leading-relaxed">
                          {option.sublabel}
                        </p>
                      )}
                    </div>

                    <div className="p-2 rounded-xl bg-[var(--color-ivory)] border border-[var(--color-border)] group-hover:border-[var(--color-gold)] text-[var(--color-muted)] group-hover:text-[var(--color-gold)] transition-colors shrink-0 mt-0.5">
                      <svg
                        className="w-5 h-5 group-hover:translate-x-0.5 transition-transform"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2}
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                      </svg>
                    </div>
                  </div>
                </button>
              ))}
            </div>

            {/* Back Button & Permanent Notice */}
            <div className="pt-6 border-t border-[var(--color-border)] flex flex-col sm:flex-row items-center justify-between gap-4">
              {history.length > 1 ? (
                <button
                  type="button"
                  id="classify-back-btn"
                  onClick={handleBack}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] hover:bg-[var(--color-surface-hover)] text-[0.9375rem] font-semibold text-[var(--color-ink)] transition-colors cursor-pointer"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
                  </svg>
                  <span>Back</span>
                </button>
              ) : (
                <div />
              )}

              <p className="text-[0.875rem] text-[var(--color-muted)] select-none">
                Information, not legal advice.
              </p>
            </div>
          </div>
        )}
      </main>

      {/* ── Citation Detail Side Panel / Bottom Sheet ───────────────── */}
      <CitationDrawer
        citation={activeCitation}
        isOpen={isCitationDrawerOpen}
        onClose={() => setIsCitationDrawerOpen(false)}
        jurisdiction="india"
      />

      {/* ── Facilitator Guidance Modal / Bottom Sheet ─────────────────── */}
      {facilitatorTarget && (
        <FacilitatorModal
          isOpen={isFacilitatorOpen}
          onClose={() => setIsFacilitatorOpen(false)}
          chatId={facilitatorTarget.chatId}
          messageId={facilitatorTarget.messageId}
          context={facilitatorTarget.context}
          userEmail={user.email}
        />
      )}
    </div>
  );
}

