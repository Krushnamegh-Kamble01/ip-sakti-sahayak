/**
 * Parses and sorts statutory section references naturally:
 * - Preamble first
 * - Numeric and alphanumeric sections in natural order: Section 1, 2, 3, 3A, 3B, 4, ..., 10, 11
 * - Schedules and parts in order
 * - Endnotes / Footnotes last
 */

export interface ParsedSectionRef {
  isPreamble: boolean;
  isEndnotes: boolean;
  prefix: string;
  num: number | null;
  suffix: string;
  raw: string;
}

export function parseSectionRef(ref: string): ParsedSectionRef {
  const trimmed = (ref || "").trim();
  const lower = trimmed.toLowerCase();

  // 1. Preamble check
  if (lower.startsWith("preamble") || lower.includes("preamble")) {
    return {
      isPreamble: true,
      isEndnotes: false,
      prefix: "preamble",
      num: null,
      suffix: "",
      raw: trimmed,
    };
  }

  // 2. Endnotes / Footnotes check
  if (
    lower.startsWith("endnote") ||
    lower.startsWith("footnote") ||
    lower.includes("endnotes") ||
    lower.includes("footnotes")
  ) {
    return {
      isPreamble: false,
      isEndnotes: true,
      prefix: "endnotes",
      num: null,
      suffix: "",
      raw: trimmed,
    };
  }

  // 3. Extract prefix (Section, Article, Rule, Regulation, Clause, Chapter, Part, Schedule)
  const prefixMatch = trimmed.match(
    /^(Section|Sec\.?|Article|Art\.?|Rule|Regulation|Clause|Chapter|Part|Schedule)\s+/i
  );
  const prefix = prefixMatch ? prefixMatch[1] : "";
  const afterPrefix = prefixMatch ? trimmed.slice(prefixMatch[0].length) : trimmed;

  // Match leading number and optional letter suffix: "3", "3A", "3-A", "14"
  const numMatch = afterPrefix.match(/^(\d+)(?:[-_]?([a-zA-Z]+))?/);
  if (numMatch) {
    return {
      isPreamble: false,
      isEndnotes: false,
      prefix: prefix.toLowerCase(),
      num: parseInt(numMatch[1], 10),
      suffix: (numMatch[2] || "").toUpperCase(),
      raw: trimmed,
    };
  }

  return {
    isPreamble: false,
    isEndnotes: false,
    prefix: prefix.toLowerCase(),
    num: null,
    suffix: "",
    raw: trimmed,
  };
}

export function compareSectionRefs(refA: string, refB: string): number {
  const a = parseSectionRef(refA);
  const b = parseSectionRef(refB);

  // Preamble always first
  if (a.isPreamble && !b.isPreamble) return -1;
  if (!a.isPreamble && b.isPreamble) return 1;
  if (a.isPreamble && b.isPreamble) return 0;

  // Endnotes always last
  if (a.isEndnotes && !b.isEndnotes) return 1;
  if (!a.isEndnotes && b.isEndnotes) return -1;
  if (a.isEndnotes && b.isEndnotes) return 0;

  const isScheduleA = a.prefix.includes("schedule") || a.raw.toLowerCase().includes("schedule");
  const isScheduleB = b.prefix.includes("schedule") || b.raw.toLowerCase().includes("schedule");

  // Sections come before Schedules
  if (!isScheduleA && isScheduleB) return -1;
  if (isScheduleA && !isScheduleB) return 1;

  // Both have numbers
  if (a.num !== null && b.num !== null) {
    if (a.num !== b.num) {
      return a.num - b.num;
    }
    // Same number, compare suffixes: e.g. "" vs "A" vs "B"
    if (a.suffix !== b.suffix) {
      if (!a.suffix) return -1; // 3 comes before 3A
      if (!b.suffix) return 1;  // 3A comes after 3
      return a.suffix.localeCompare(b.suffix);
    }
  }

  // One has number and other doesn't
  if (a.num !== null && b.num === null) return -1;
  if (a.num === null && b.num !== null) return 1;

  // Fallback to natural string comparison
  return a.raw.localeCompare(b.raw, undefined, { numeric: true, sensitivity: "base" });
}

export function sortSectionsNaturally<T extends { section_ref: string }>(sections: T[]): T[] {
  return [...sections].sort((a, b) => compareSectionRefs(a.section_ref, b.section_ref));
}
