"use client";

interface EmptyChatStateProps {
  onSelectPrompt: (prompt: string) => void;
}

const QUICK_STARTS = [
  {
    title: "Classify my formulation",
    description: "Determine patentability, TKDL status, or proprietary classification.",
    prompt: "Classify my formulation",
  },
  {
    title: "Can a classical formulation be patented?",
    description: "Understand Section 3(p) of the Indian Patent Act and novelty exceptions.",
    prompt: "Can a classical formulation be patented?",
  },
  {
    title: "What is ABS under the Biological Diversity Act?",
    description: "Access and Benefit Sharing obligations for bio-resources and commercial utilization.",
    prompt: "What is ABS under the Biological Diversity Act?",
  },
  {
    title: "How do I protect an Ayurvedic brand name?",
    description: "Trademark classes 3 and 5, deceptive similarity, and traditional name rules.",
    prompt: "How do I protect an Ayurvedic brand name?",
  },
];

export default function EmptyChatState({ onSelectPrompt }: EmptyChatStateProps) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center p-6 sm:p-10 max-w-2xl mx-auto w-full text-center my-auto">
      {/* Decorative hairline */}
      <div
        className="h-px w-12 bg-[var(--color-gold)] mb-6 mx-auto"
        aria-hidden="true"
      />

      <h2 className="font-heading text-3xl sm:text-4xl font-normal text-[var(--color-ink)] tracking-tight">
        Traditional Knowledge &amp; IP Research
      </h2>

      <p className="mt-3 text-[1rem] sm:text-[1.0625rem] text-[var(--color-muted)] font-light max-w-md mx-auto leading-relaxed">
        Consult authoritative guidance on Ayurvedic formulations, patents, ABS compliances, and trademarks.
      </p>

      {/* Quick-start options */}
      <div className="mt-8 sm:mt-10 w-full grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
        {QUICK_STARTS.map((item, idx) => (
          <button
            key={idx}
            type="button"
            id={`quick-start-${idx}`}
            onClick={() => onSelectPrompt(item.prompt)}
            className="group p-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] hover:bg-[var(--color-ivory)] hover:border-[var(--color-gold)] transition-all duration-150 cursor-pointer text-left shadow-2xs"
          >
            <div className="flex items-start justify-between gap-2">
              <span className="font-heading text-[0.9375rem] font-semibold text-[var(--color-ink)] group-hover:text-[var(--color-gold)] transition-colors">
                {item.title}
              </span>
              <svg
                className="h-4.5 w-4.5 shrink-0 text-[var(--color-gold)] opacity-70 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all mt-0.5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"
                />
              </svg>
            </div>
            <p className="mt-1.5 text-[0.875rem] text-[var(--color-muted)] leading-normal">
              {item.description}
            </p>
          </button>
        ))}
      </div>
    </div>
  );
}
