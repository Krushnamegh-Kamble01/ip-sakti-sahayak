import type { ChunkDraft } from "@/types/admin";

/**
 * Converts Roman numerals (I, II, III, IV, etc.) to Arabic integers.
 */
function romanToArabic(roman: string): number {
  const map: Record<string, number> = {
    I: 1,
    V: 5,
    X: 10,
    L: 50,
    C: 100,
    D: 500,
    M: 1000,
  };
  let result = 0;
  const upper = roman.toUpperCase().trim();
  for (let i = 0; i < upper.length; i++) {
    const current = map[upper[i]] || 0;
    const next = map[upper[i + 1]] || 0;
    if (current < next) {
      result += next - current;
      i++;
    } else {
      result += current;
    }
  }
  return result > 0 ? result : 1;
}

const ORDINAL_WORDS: Record<string, number> = {
  first: 1,
  second: 2,
  third: 3,
  fourth: 4,
  fifth: 5,
  sixth: 6,
  seventh: 7,
  eighth: 8,
  ninth: 9,
  tenth: 10,
  eleventh: 11,
  twelfth: 12,
};

/**
 * Parses provision number strings like "11", "11A", "11-A", "3B".
 */
function parseProvisionNumber(
  str: string
): { num: number; suffix: string; raw: string } | null {
  const cleaned = str.trim().toUpperCase().replace(/[-_]/g, "");
  const m = cleaned.match(/^(\d+)([A-Z]*)$/);
  if (!m) return null;
  return {
    num: parseInt(m[1], 10),
    suffix: m[2] || "",
    raw: str.trim(),
  };
}

/**
 * Cleans Indian legal documents by stripping running page headers,
 * page numbers, tables of contents (Arrangement of Sections), and
 * IndiaCode watermarks before chunking.
 */
export function cleanLegalText(rawText: string): string {
  let text = rawText.replace(/\r\n/g, "\n").replace(/\r/g, "\n");

  // 1. Remove IndiaCode watermarks, site URLs, digital india banners
  text = text.replace(
    /^[ \t]*(?:India\s*Code|indiacode\.nic\.in|Digital\s*India|Government\s*of\s*India|National\s*Informatics\s*Centre)[ \t]*$/gim,
    ""
  );
  text = text.replace(/(?:^|\n)\s*INDIA\s*CODE(?:\s|$)/gi, "\n");

  // 2. Remove Arrangement of Sections / Arrangement of Rules (Table of Contents)
  text = text.replace(
    /(?:^|\n)\s*ARRANGEMENT\s+OF\s+(?:SECTIONS|RULES|ARTICLES|CLAUSES)[\s\S]*?(?=(?:(?:THE\s+[A-Z\s,]+(?:ACT|RULES|REGULATIONS|ORDER),\s*\d{4})|(?:ACT\s+NO\.\s*\d+)|(?:An\s+Act\s+to\b)|(?:BE\s+it\s+enacted)))/i,
    "\n"
  );

  // 3. Remove running page numbers and headers
  // Standalone page numbers e.g. "12", "[Page 12]", "Page 12 of 85", "[ 12 ]"
  text = text.replace(
    /^[ \t]*(?:\[?\s*Page\s+\d+\s*\]?|\[?\s*\d+\s*\]?|\bPage\s+\d+\s+of\s+\d+\b)[ \t]*$/gim,
    ""
  );

  // Running headers repeating act name + year + page numbers
  text = text.replace(
    /^[ \t]*(?:\[?\s*\d+\s*\]?)?[ \t]*THE\s+[A-Z\s,]+(?:ACT|RULES|REGULATIONS|ORDER),\s*\d{4}[ \t]*(?:\[?\s*\d+\s*\]?)?[ \t]*$/gim,
    ""
  );
  text = text.replace(
    /^[ \t]*\[?(?:PART\s+[IVXLCDM0-9]+|SEC(?:TION)?\.?\s*\d+)?\]?[ \t]*THE\s+GAZETTE\s+OF\s+INDIA.*$/gim,
    ""
  );

  // 4. Strip list of amending acts & adaptation orders before preamble
  text = text.replace(
    /(?:^|\n)\s*LIST\s+OF\s+(?:AMENDING\s+ACTS|ABBREVIATIONS|ADAPTATION\s+ORDERS)[\s\S]*?(?=(?:(?:An\s+Act\s+to\b)|(?:BE\s+it\s+enacted)|(?:CHAPTER\s+[IVXLCDM0-9]+)|(?:\b1\.\s+[A-Z])))/i,
    "\n"
  );

  // 5. Strip standalone abbreviations lists
  text = text.replace(
    /(?:^|\n)\s*ABBREVIATIONS\s+USED[\s\S]*?(?=(?:(?:An\s+Act\s+to\b)|(?:BE\s+it\s+enacted)|(?:CHAPTER\s+[IVXLCDM0-9]+)|(?:\b1\.\s+[A-Z])))/i,
    "\n"
  );

  return text.trim();
}

/**
 * Determines default provision prefix (Section, Rule, Article, Schedule).
 */
function determineDefaultPrefix(
  docType?: string,
  text?: string
): "Section" | "Rule" | "Article" | "Schedule" {
  if (docType) {
    const dt = docType.toLowerCase();
    if (dt.includes("rule")) return "Rule";
    if (dt.includes("treaty") || dt.includes("convention")) return "Article";
    if (dt.includes("schedule")) return "Schedule";
    if (dt.includes("act")) return "Section";
  }

  if (text) {
    const topText = text.slice(0, 2000).toUpperCase();
    if (
      /\b(?:RULES|REGULATIONS)\b/.test(topText) &&
      !/\bAN\s+ACT\s+TO\b/.test(topText)
    ) {
      return "Rule";
    }
    if (/\b(?:TREATY|CONVENTION)\b/.test(topText)) {
      return "Article";
    }
  }

  return "Section";
}

interface RawProvisionCandidate {
  index: number;
  num: number;
  suffix: string;
  rawNum: string;
  prefixType: "Section" | "Rule" | "Article" | "Schedule" | "Order";
  matchType: "indiacode" | "explicit" | "schedule";
}

/**
 * Splits legal text into chunks by legal provision numbers (Sections, Rules, Articles, Schedules).
 *
 * Rules:
 * - Indian Acts/Rules format: "11. Application for registration.—(1)..." -> "Section 11" (or "Rule 11")
 * - Sub-clauses such as (1) or (p) remain inside the section text and are never split on.
 * - Chapter and Part headings are prepended as context inside the chunk text, never used as section_ref.
 * - Section numbers must be monotonically increasing to avoid mistaking list items, years, or line numbers.
 * - Watermarks, page numbers, and running headers are removed beforehand.
 * - Long sections (>900 words) are subdivided into parts like "Section 3 (part 2)".
 * - Preambles are kept and labeled "Preamble".
 * - Falls back to size-based chunks if no detectable section numbers exist.
 */
export function splitIntoChunks(rawText: string, docType?: string): ChunkDraft[] {
  const cleaned = cleanLegalText(rawText);
  if (!cleaned) return [];

  const defaultPrefix = determineDefaultPrefix(docType, cleaned);

  // 1. Detect Chapter & Part boundaries for context prepending only
  // Examples:
  // "CHAPTER III\nAPPLICATIONS FOR PATENTS"
  // "CHAPTER III - APPLICATIONS FOR PATENTS"
  // "PART IV: REGISTRATION"
  const chapterRegex =
    /(?:^|\n)[ \t]*((?:CHAPTER|PART)\s+[IVXLCDM0-9]+)(?:[ \t]*[:.\-—–][ \t]*|\n[ \t]*)([A-Z][A-Z0-9\s,\'\"\(\)\-\/\.\&]{2,80})(?=\n|$)/gi;
  const chapters: { index: number; label: string }[] = [];
  let chMatch: RegExpExecArray | null;
  while ((chMatch = chapterRegex.exec(cleaned)) !== null) {
    const fullMatch = chMatch[0];
    const offset = fullMatch.startsWith("\n") ? 1 : 0;
    const chName = chMatch[1].trim().toUpperCase();
    const chTitle = chMatch[2].trim().replace(/\s+/g, " ");
    chapters.push({
      index: chMatch.index + offset,
      label: `${chName}: ${chTitle}`,
    });
  }

  function getActiveChapter(idx: number): string | null {
    let active: string | null = null;
    for (const ch of chapters) {
      if (ch.index <= idx) {
        active = ch.label;
      } else {
        break;
      }
    }
    return active;
  }

  // 2. Candidate legal provision headings:
  // A. IndiaCode pattern: "11. Application for registration.—(1)..." or "11. Application for registration.--"
  // B. Explicit prefix: "Section 11", "Sec. 11", "Rule 7", "Article 15", "Order XI"
  // C. Schedule heading: "THE FIRST SCHEDULE", "SCHEDULE 1", "SCHEDULE I"
  const indiaCodeRegex =
    /(?:^|\n)[ \t]*(\d+[A-Z]?)\.[ \t]+([A-Za-z][^\n—–\-]+?)[ \t]*(?:[\.\s]*[—–\-]{1,2}|[\.\s]*--)[ \t]*(?=(?:\([0-9A-Za-z]+\)|[A-Za-z0-9]|\n|$))/g;
  const explicitPrefixRegex =
    /(?:^|\n)[ \t]*(Section|Sec\.|Rule|Article|Art\.|Order)\s+(\d+[A-Z]?)(?:[\.:\s\-—–]|$)/gi;
  const scheduleRegex =
    /(?:^|\n)[ \t]*(?:THE\s+)?(FIRST|SECOND|THIRD|FOURTH|FIFTH|SIXTH|SEVENTH|EIGHTH|NINTH|TENTH|ELEVENTH|TWELFTH|[0-9]+|IVXLCDM+)\s+SCHEDULE\b/gi;
  const scheduleAltRegex =
    /(?:^|\n)[ \t]*SCHEDULE\s+(?:NO\.\s*)?([0-9]+|[IVXLCDM]+)\b/gi;

  const rawMatches: RawProvisionCandidate[] = [];

  // Match IndiaCode provision headings
  let m: RegExpExecArray | null;
  while ((m = indiaCodeRegex.exec(cleaned)) !== null) {
    const full = m[0];
    const offset = full.startsWith("\n") ? 1 : 0;
    const parsed = parseProvisionNumber(m[1]);
    if (parsed) {
      rawMatches.push({
        index: m.index + offset,
        num: parsed.num,
        suffix: parsed.suffix,
        rawNum: parsed.raw,
        prefixType: defaultPrefix,
        matchType: "indiacode",
      });
    }
  }

  // Match explicit prefix headings
  while ((m = explicitPrefixRegex.exec(cleaned)) !== null) {
    const full = m[0];
    const offset = full.startsWith("\n") ? 1 : 0;
    const rawPrefix = m[1].trim().toLowerCase();
    let prefix: "Section" | "Rule" | "Article" | "Schedule" | "Order" = defaultPrefix;
    if (rawPrefix.startsWith("sec")) prefix = "Section";
    else if (rawPrefix.startsWith("rule")) prefix = "Rule";
    else if (rawPrefix.startsWith("art")) prefix = "Article";
    else if (rawPrefix.startsWith("order")) prefix = "Order";

    const parsed = parseProvisionNumber(m[2]);
    if (parsed) {
      rawMatches.push({
        index: m.index + offset,
        num: parsed.num,
        suffix: parsed.suffix,
        rawNum: parsed.raw,
        prefixType: prefix,
        matchType: "explicit",
      });
    }
  }

  // Match Schedule headings
  while ((m = scheduleRegex.exec(cleaned)) !== null) {
    const full = m[0];
    const offset = full.startsWith("\n") ? 1 : 0;
    const val = m[1].trim().toLowerCase();
    let schedNum = 1;
    if (ORDINAL_WORDS[val]) {
      schedNum = ORDINAL_WORDS[val];
    } else if (/^\d+$/.test(val)) {
      schedNum = parseInt(val, 10);
    } else {
      schedNum = romanToArabic(val);
    }
    rawMatches.push({
      index: m.index + offset,
      num: schedNum,
      suffix: "",
      rawNum: String(schedNum),
      prefixType: "Schedule",
      matchType: "schedule",
    });
  }

  while ((m = scheduleAltRegex.exec(cleaned)) !== null) {
    const full = m[0];
    const offset = full.startsWith("\n") ? 1 : 0;
    const val = m[1].trim();
    let schedNum = 1;
    if (/^\d+$/.test(val)) {
      schedNum = parseInt(val, 10);
    } else {
      schedNum = romanToArabic(val);
    }
    rawMatches.push({
      index: m.index + offset,
      num: schedNum,
      suffix: "",
      rawNum: String(schedNum),
      prefixType: "Schedule",
      matchType: "schedule",
    });
  }

  // Sort candidate matches by index
  rawMatches.sort((a, b) => a.index - b.index);

  // Deduplicate matches within close vicinity (e.g. duplicate regex hits)
  const dedupedMatches: RawProvisionCandidate[] = [];
  for (const match of rawMatches) {
    const prev = dedupedMatches[dedupedMatches.length - 1];
    if (prev && Math.abs(prev.index - match.index) < 15) {
      continue;
    }
    dedupedMatches.push(match);
  }

  // 3. Monotonically Increasing Filter:
  // Prevent mistaking sub-items (1., 2.), years (1970, 2002), or page numbers for section numbers
  interface AcceptedProvision {
    index: number;
    section_ref: string;
    isSchedule?: boolean;
  }

  const acceptedMatches: AcceptedProvision[] = [];
  let lastAccepted: RawProvisionCandidate | null = null;
  let inSchedule = false;

  for (const cand of dedupedMatches) {
    if (cand.prefixType === "Schedule") {
      inSchedule = true;
      lastAccepted = null;
      acceptedMatches.push({
        index: cand.index,
        section_ref: `Schedule ${cand.rawNum}`,
        isSchedule: true,
      });
      continue;
    }

    if (inSchedule) {
      continue;
    }

    // Number must not be a year (e.g. 1970, 2002) or page number
    if (cand.num >= 1000) {
      continue;
    }

    if (lastAccepted === null) {
      if (cand.num < 1000) {
        lastAccepted = cand;
        acceptedMatches.push({
          index: cand.index,
          section_ref: `${cand.prefixType} ${cand.rawNum}`,
        });
      }
      continue;
    }

    // Monotonically increasing verification
    if (cand.num === lastAccepted.num) {
      // Suffix must strictly increase (e.g. 3 -> 3A -> 3B)
      if (
        cand.suffix &&
        (!lastAccepted.suffix || cand.suffix > lastAccepted.suffix)
      ) {
        lastAccepted = cand;
        acceptedMatches.push({
          index: cand.index,
          section_ref: `${cand.prefixType} ${cand.rawNum}`,
        });
      }
      continue;
    }

    if (cand.num > lastAccepted.num) {
      // Reasonable jump in legal acts (consecutive or small gap for repealed sections)
      const diff = cand.num - lastAccepted.num;
      if (diff <= 15 || cand.matchType === "explicit") {
        lastAccepted = cand;
        acceptedMatches.push({
          index: cand.index,
          section_ref: `${cand.prefixType} ${cand.rawNum}`,
        });
      }
      continue;
    }

    // If cand.num < lastAccepted.num, it's a list item, footnote, or internal cross-ref. Ignore!
  }

  // 4. Fallback: If no detectable section numbers, fall back to size-based chunks
  if (acceptedMatches.length === 0) {
    return splitByWordsWithOverlap(cleaned, 650, 60);
  }

  const chunks: ChunkDraft[] = [];

  // Preamble: Content before the first accepted section
  if (acceptedMatches[0].index > 0) {
    const preambleText = cleaned.slice(0, acceptedMatches[0].index).trim();
    const wordCount = preambleText.split(/\s+/).filter(Boolean).length;
    if (wordCount >= 30) {
      chunks.push(...subdivideIfTooLong(preambleText, "Preamble"));
    }
  }

  // Build section chunks
  for (let i = 0; i < acceptedMatches.length; i++) {
    const current = acceptedMatches[i];
    const nextIndex =
      i + 1 < acceptedMatches.length ? acceptedMatches[i + 1].index : cleaned.length;
    let sectionContent = cleaned.slice(current.index, nextIndex).trim();

    if (sectionContent) {
      // Prepend Chapter/Part heading if available and not a schedule
      const activeChapter = getActiveChapter(current.index);
      if (activeChapter && !current.isSchedule) {
        sectionContent = `[${activeChapter}]\n\n${sectionContent}`;
      }

      chunks.push(...subdivideIfTooLong(sectionContent, current.section_ref));
    }
  }

  return chunks;
}

/**
 * If a single section is very long (> 900 words), subdivides it into parts
 * and labels them "Section 3 (part 2)", etc.
 */
function subdivideIfTooLong(
  content: string,
  baseHeading: string
): ChunkDraft[] {
  const words = content.split(/\s+/).filter(Boolean);

  if (words.length <= 900) {
    return [{ section_ref: baseHeading, content }];
  }

  const subChunks: ChunkDraft[] = [];
  const chunkSize = 700;
  const overlap = 60;
  let part = 1;

  for (let i = 0; i < words.length; i += chunkSize - overlap) {
    const chunkWords = words.slice(i, i + chunkSize);
    if (chunkWords.length < 30 && subChunks.length > 0) {
      break;
    }
    subChunks.push({
      section_ref:
        part === 1 ? `${baseHeading} (part 1)` : `${baseHeading} (part ${part})`,
      content: chunkWords.join(" "),
    });
    part++;
  }

  return subChunks;
}

/**
 * Word-based fallback chunker when no legal provision headings are found
 */
function splitByWordsWithOverlap(
  text: string,
  chunkWordCount: number,
  overlapWordCount: number
): ChunkDraft[] {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];

  const chunks: ChunkDraft[] = [];
  let part = 1;

  for (let i = 0; i < words.length; i += chunkWordCount - overlapWordCount) {
    const chunkWords = words.slice(i, i + chunkWordCount);
    if (chunkWords.length < 30 && chunks.length > 0) {
      break;
    }

    chunks.push({
      section_ref: `Part ${part}`,
      content: chunkWords.join(" "),
    });
    part++;
  }

  return chunks;
}
