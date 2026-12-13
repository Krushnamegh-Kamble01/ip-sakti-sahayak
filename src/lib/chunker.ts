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
 * Checks whether a given line is an amending footnote / citation rather than a statutory section start.
 * In Indian Acts:
 * - Real section starts have the form "N. Heading.—" (or with footnote marker "2[14. Savings.—").
 * - Footnotes at the bottom of pages cite amending Acts, notifications, or substitution history:
 *   e.g. "3. The Patents (Amendment) Act, 2002 (38 of 2002)."
 *   e.g. "1. Subs. by Act 38 of 2002, s. 3..."
 *   e.g. "2. Vide notification No. ..."
 *   e.g. "3. w.e.f. 20-5-2003"
 */
export function isFootnoteLine(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed) return false;

  // Numbered line at start: e.g. "1.", "2.", "12.", "1[3.", "36. 5 [Central...", "36.5[Central..."
  const numberedStart = /^(?:\d+[ \t]*\[)?[ \t]*\d+[A-Za-z]?\.(?:[ \t]+|[ \t]*(?=\d*[ \t]*\[))/i.test(
    trimmed
  );
  if (!numberedStart) {
    // Non-numbered lines that are clearly footnote continuations
    if (
      /^(?:w\.e\.f\.|vide\s+notification|Subs\.\s+by|Ins\.\s+by|Rep\.\s+by|Omitted\s+by)\b/i.test(
        trimmed
      )
    ) {
      return true;
    }
    return false;
  }

  // Statutory section headings starting with "Repeal of", "Savings", "Application of", or bracketed headings "[...]"
  // (including with a footnote number before '[', e.g. "36. 5 [Central...") are real sections, NOT footnotes,
  // unless the bracketed text itself starts with a footnote substitution marker like "[Subs. by...".
  if (
    /^(?:\d+[ \t]*\[)?[ \t]*\d+[A-Za-z]?\.(?:[ \t]+(?:\d+[ \t]*)?|[ \t]*\d*[ \t]*)(?:\[(?!\s*(?:Subs\.|Substituted|Ins\.|Inserted|Renumbered|Omitted\s+by|Rep\.\s+by|Vide\b|w\.e\.f\.))[^\n\]]*(?:\]|$)|(?:Repeal\s+of|Savings|Application\s+of|Power\s+of|Declaration\s+of|Rights\s+of|Grant\s+of|Term\s+of|Revocation\s+of|Surrender\s+of|Special\s+provisions|General\s+powers|Transitional\s+provisions)\b)/i.test(
      trimmed
    )
  ) {
    return false;
  }

  // Check if line contains em dash / en dash / double hyphen that marks a statutory heading: "N. Heading.—"
  // Note: statutory omitted provisions have "[Heading.]—Omitted by Act..."
  const hasEmDash = /[—–]|--|(?:\.\s*-\s+)/.test(trimmed);

  // Check for footnote markers / amending act citations:
  const footnoteIndicators =
    /\b(?:Act,\s*\d{4}\s*\(\d+\s+of\s+\d{4}\)|\(\d+\s+of\s+\d{4}\)|The\s+[A-Za-z0-9\s,\(\)]+Act,\s*\d{4}|vide\s+notification|w\.e\.f\.|Subs\.|Substituted|Ins\.|Inserted|Renumbered|Certain\s+words|The\s+words|Omitted\s+by|Rep\.\s+by|Repealed\s+by)\b/i;

  // If it mentions footnote indicators and DOES NOT have a heading em-dash, it is definitely a footnote!
  // e.g. "3. The Patents (Amendment) Act, 2002 (38 of 2002)." -> hasEmDash is false, footnoteIndicators is true -> footnote!
  // e.g. "1. Subs. by Act 38 of 2002..." -> hasEmDash is false, footnoteIndicators is true -> footnote!
  // e.g. "5. [Inventions...]—Omitted by Act 38..." -> hasEmDash is true -> NOT a footnote!
  if (footnoteIndicators.test(trimmed)) {
    if (!hasEmDash) {
      return true;
    }
    // Even if it has an em dash, if it starts immediately with "N. Subs. by..." or "N. Ins. by..." without a heading
    if (
      /^(?:\d+[ \t]*\[)?[ \t]*\d+[A-Za-z]?\.(?:[ \t]+|[ \t]*\d*[ \t]*\[)[ \t]*(?:Subs\.|Substituted|Ins\.|Inserted|Renumbered|Certain\s+words|The\s+words|Vide\b|w\.e\.f\.)/i.test(
        trimmed
      )
    ) {
      return true;
    }
  }

  // Treat a numbered line with no heading and dash as a footnote if it looks like citation
  // e.g. "3. (38 of 2002)" or "3. S.O. 123(E)"
  if (
    !hasEmDash &&
    /\b(?:\(\d+\s+of\s+\d{4}\)|S\.O\.\s*\d+|G\.S\.R\.\s*\d+)\b/i.test(trimmed)
  ) {
    return true;
  }

  return false;
}

/**
 * Strips running page headers (e.g. "IndiaCode 9 THE PATENTS ACT, 1970", "[Page 9]"),
 * watermarks, and trailing bracketed numbers from heading strings.
 */
export function cleanHeadingText(heading: string): string {
  return heading
    .replace(
      /(?:India\s*Code\s+)?\d*[ \t]*THE\s+[A-Z\s,]+(?:ACT|RULES|REGULATIONS|ORDER)[^\n]*/gi,
      ""
    )
    .replace(
      /(?:India\s*Code|indiacode\.nic\.in|Digital\s*India|Government\s*of\s*India|National\s*Informatics\s*Centre)/gi,
      ""
    )
    .replace(/\[?\s*Page\s+\d+\s*\]?/gi, "")
    .replace(/^\d+[ \t]*(?=\[)/g, "")
    .replace(/\[?\s*\d+\s*\]?$/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export interface TocEntry {
  rawNum: string;
  num: number;
  suffix: string;
  heading: string;
  isOmitted: boolean;
}

/**
 * Extracts and parses the Table of Contents ("Arrangement of Sections" / "Arrangement of Rules")
 * from the raw document text into a Map of provision number -> TocEntry.
 */
export function extractTableOfContents(
  rawText: string,
  docType?: string
): Map<string, TocEntry> | null {
  const text = rawText
    .replace(/\u00a0/g, " ")
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n");
  const tocStartMatch =
    /(?:^|\n)[ \t]*(?:ARRANGEMENT\s+OF\s+(?:SECTIONS|RULES|ARTICLES|CLAUSES)|TABLE\s+OF\s+CONTENTS|CONTENTS\b)/i.exec(
      text
    );
  if (!tocStartMatch) return null;

  const postStart = text.slice(tocStartMatch.index);
  const enactmentMatch =
    /(?:BE\s+it\s+enacted\s+by\s+Parliament|BE\s+IT\s+ENACTED\s+BY\s+PARLIAMENT|An\s+Act\s+to\s+[A-Za-z]+|ACT\s+NO\.\s*\d+\s+OF\s+\d{4}|CHAPTER\s+I\s*\n\s*PRELIMINARY\s*\n\s*(?:(?:\d+)?\[)?\s*1\.\s+Short\s+title)/i.exec(
      postStart
    );

  const tocText = enactmentMatch
    ? postStart.slice(0, enactmentMatch.index)
    : postStart.slice(0, 30000);

  const tocMap = new Map<string, TocEntry>();
  const lines = tocText.split("\n");

  let currentEntry: TocEntry | null = null;
  let inChapterHeading = false;

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i].trim();
    if (!rawLine) continue;

    // Skip running page headers, page numbers, and IndiaCode watermarks inside TOC
    if (
      /^[ \t]*(?:India\s*Code|indiacode\.nic\.in|Digital\s*India|Government\s*of\s*India|National\s*Informatics\s*Centre)[ \t]*$/i.test(
        rawLine
      ) ||
      /^[ \t]*(?:India\s*Code\s+)?\d*[ \t]*THE\s+[A-Z\s,]+(?:ACT|RULES|REGULATIONS|ORDER)[^\n]*$/i.test(
        rawLine
      ) ||
      /^[ \t]*(?:\[?\s*Page\s+\d+\s*\]?|\[?\s*\d+\s*\]?|\bPage\s+\d+\s+of\s+\d+\b)[ \t]*$/i.test(
        rawLine
      ) ||
      /^[ \t]*\[?(?:PART\s+[IVXLCDM0-9]+|SEC(?:TION)?\.?\s*\d+)?\]?[ \t]*THE\s+GAZETTE\s+OF\s+INDIA.*$/i.test(
        rawLine
      )
    ) {
      continue;
    }

    // Skip section header tags in TOC like "SECTIONS", "RULES"
    if (/^(?:SECTIONS|RULES|ARTICLES|CLAUSES)[ \t]*$/i.test(rawLine)) {
      continue;
    }

    // Skip Chapter/Part headings e.g. "CHAPTER I", "PART II"
    if (/^(?:CHAPTER|PART)\s+[IVXLCDM0-9]+/i.test(rawLine)) {
      inChapterHeading = true;
      continue;
    }

    // If previous line was a chapter header, this might be chapter title in ALL CAPS
    if (inChapterHeading) {
      if (
        /^[A-Z0-9\s,\'\"\(\)\-\/\.\&]{3,}$/.test(rawLine) &&
        !/^\d+\./.test(rawLine)
      ) {
        continue;
      }
      inChapterHeading = false;
    }

    // Schedule entries in TOC: e.g. "THE FIRST SCHEDULE.", "SCHEDULE."
    if (/^(?:THE\s+)?[A-Z0-9\s]+SCHEDULE\b/i.test(rawLine)) {
      continue;
    }

    // Match TOC entry: e.g. "3. What are not inventions.", "2[14. Savings.]", "36. 5 [Central...", "36.5[Central..."
    const entryMatch =
      /^(?:\d+[ \t]*\[)?[ \t]*(\d+[A-Za-z]?)\.(?:[ \t]+(?:\d+[ \t]*(?=\[))?|[ \t]*(?=\d*[ \t]*\[)\d*[ \t]*)([^\n]+)/.exec(
        rawLine
      );
    if (entryMatch) {
      const parsedNum = parseProvisionNumber(entryMatch[1]);
      if (parsedNum) {
        let heading = cleanHeadingText(entryMatch[2].trim());
        heading = heading.replace(/[\]\[]+$/g, "").trim();
        heading = heading.replace(/[\.\—\–\-]+$/g, "").trim();
        heading = cleanHeadingText(heading);

        const isOmitted = /\b(?:Omitted|Repealed|Rep\.|Omit\.)\b/i.test(
          heading
        );

        currentEntry = {
          rawNum: parsedNum.raw.toUpperCase(),
          num: parsedNum.num,
          suffix: parsedNum.suffix.toUpperCase(),
          heading,
          isOmitted,
        };

        tocMap.set(currentEntry.rawNum, currentEntry);
        continue;
      }
    }

    // Check if line is a continuation of the previous section heading in TOC
    if (
      currentEntry &&
      !/^(?:\d+\[)?[ \t]*\d+[A-Za-z]?\./.test(rawLine) &&
      !/^(?:CHAPTER|PART|SECTIONS|ARRANGEMENT|THE\s+[A-Z\s]+SCHEDULE)\b/i.test(
        rawLine
      ) &&
      !/^[A-Z\s]{4,}$/.test(rawLine) &&
      !/(?:THE\s+[A-Z\s,]+(?:ACT|RULES|REGULATIONS|ORDER)|IndiaCode)/i.test(rawLine) &&
      rawLine.length < 100
    ) {
      let cleanCont = cleanHeadingText(rawLine)
        .replace(/[\]\[]+$/g, "")
        .replace(/[\.\—\–\-]+$/g, "")
        .trim();
      if (cleanCont) {
        currentEntry.heading = cleanHeadingText(
          `${currentEntry.heading} ${cleanCont}`
        );
        if (/\b(?:Omitted|Repealed|Rep\.|Omit\.)\b/i.test(currentEntry.heading)) {
          currentEntry.isOmitted = true;
        }
      }
    }
  }

  return tocMap.size > 0 ? tocMap : null;
}

function singularizeWord(word: string): string {
  if (word.length <= 3) return word;
  if (word.endsWith("ies") && word.length > 4) {
    return word.slice(0, -3) + "y";
  }
  if (/(?:ss|sh|ch|x|zz)es$/.test(word) && word.length > 5) {
    return word.slice(0, -2);
  }
  if (
    word.endsWith("s") &&
    !word.endsWith("ss") &&
    !word.endsWith("us") &&
    !word.endsWith("is")
  ) {
    return word.slice(0, -1);
  }
  return word;
}

const HEADING_STOP_WORDS = new Set([
  "the",
  "and",
  "for",
  "with",
  "from",
  "under",
  "into",
  "upon",
  "not",
  "any",
  "etc",
]);

export function normalizeHeadingForComparison(str: string): string {
  return str
    .replace(/\d+[ \t]*(?=\[)/g, " ")
    .replace(/([\]\)\.])\d+(?=\s|$)/g, "$1")
    .toLowerCase()
    .replace(/[\[\]\(\)\{\}\—\–\-\:\.\,\'\"\;\?\!\/]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function toLooseHeadingWords(normalized: string): string[] {
  return normalized
    .split(" ")
    .filter(Boolean)
    .map(singularizeWord);
}

/**
 * Compares a candidate provision heading from body text against the TOC heading.
 * Ignores plural/singular, punctuation, brackets, case, and minor wording differences.
 */
export function headingsMatch(
  candidateHeading: string,
  tocHeading: string
): boolean {
  const normCand = normalizeHeadingForComparison(candidateHeading);
  const normToc = normalizeHeadingForComparison(tocHeading);

  if (!normCand || !normToc) return false;

  // Exact normalized match
  if (normCand === normToc) return true;

  // Check if both indicate omission or repeal
  const candOmitted = /\b(?:omitted|repealed|rep|omit)\b/i.test(candidateHeading);
  const tocOmitted = /\b(?:omitted|repealed|rep|omit)\b/i.test(tocHeading);
  if (candOmitted && tocOmitted) return true;

  // Loose singularized form match & prefix/substring match (ignores singular vs plural)
  const looseCandWords = toLooseHeadingWords(normCand);
  const looseTocWords = toLooseHeadingWords(normToc);
  const looseCand = looseCandWords.join(" ");
  const looseToc = looseTocWords.join(" ");

  if (looseCand === looseToc) return true;
  if (looseCand.startsWith(looseToc) || looseToc.startsWith(looseCand)) {
    return true;
  }

  // Token overlap check on singularized significant words (ignores stop words & small wording variations)
  const sigCand = looseCandWords.filter(
    (w) => w.length > 2 && !HEADING_STOP_WORDS.has(w)
  );
  const sigToc = looseTocWords.filter(
    (w) => w.length > 2 && !HEADING_STOP_WORDS.has(w)
  );

  const candWords =
    sigCand.length > 0 ? sigCand : looseCandWords.filter((w) => w.length > 2);
  const tocWords =
    sigToc.length > 0 ? sigToc : looseTocWords.filter((w) => w.length > 2);

  if (candWords.length > 0 && tocWords.length > 0) {
    const tocSet = new Set(tocWords);
    const commonWords = candWords.filter((w) => tocSet.has(w));
    const overlap =
      commonWords.length / Math.min(candWords.length, tocWords.length);
    if (overlap >= 0.5) {
      return true;
    }
  }

  return false;
}

/**
 * Cleans Indian legal documents by stripping running page headers,
 * page numbers, tables of contents (Arrangement of Sections),
 * footnote lines at the bottom of pages, stray closing brackets,
 * and IndiaCode watermarks before chunking.
 *
 * Joins lines broken in the middle of a sentence by PDF wrapping into proper paragraphs,
 * while keeping real paragraph breaks and sub-clause starts such as "(a)", "(b)" and "(1)"
 * on their own lines.
 */
export function cleanLegalText(rawText: string): string {
  let text = rawText
    .replace(/\u00a0/g, " ")
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n");

  // 1. Remove IndiaCode watermarks, site URLs, digital india banners
  text = text.replace(
    /^[ \t]*(?:India\s*Code|indiacode\.nic\.in|Digital\s*India|Government\s*of\s*India|National\s*Informatics\s*Centre)[ \t]*$/gim,
    ""
  );
  text = text.replace(/(?:^|\n)\s*INDIA\s*CODE(?:\s|$)/gi, "\n");

  // 2. Remove Arrangement of Sections / Arrangement of Rules (Table of Contents)
  const tocMatch = /(?:^|\n)[ \t]*(?:ARRANGEMENT\s+OF\s+(?:SECTIONS|RULES|ARTICLES|CLAUSES)|TABLE\s+OF\s+CONTENTS|CONTENTS\b)/i.exec(text);
  if (tocMatch) {
    const postToc = text.slice(tocMatch.index);
    const enactmentMatch =
      /(?:BE\s+it\s+enacted\s+by\s+Parliament|BE\s+IT\s+ENACTED\s+BY\s+PARLIAMENT|An\s+Act\s+to\s+[A-Za-z]+|ACT\s+NO\.\s*\d+\s+OF\s+\d{4}|CHAPTER\s+I\s*\n\s*PRELIMINARY\s*\n\s*(?:(?:\d+)?\[)?\s*1\.\s+Short\s+title)/i.exec(
        postToc
      );
    if (enactmentMatch) {
      text = text.slice(0, tocMatch.index) + "\n\n" + postToc.slice(enactmentMatch.index);
    }
  }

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

  // 6. Strip footnote lines at the bottom of pages (e.g. "1. Subs. by Act 38 of 2002...", "2. Ins. by Act 15 of 2005...")
  // Note: Does NOT strip omitted or repealed sections (like "5. [Inventions...]—Omitted by...")
  text = text.replace(
    /^[ \t]*\d+\.\s*(?:(?:Subs\.|Substituted|Ins\.|Inserted|Renumbered|Certain\s+words|The\s+words|See\s+|Vide\s+|w\.e\.f\.|Clauses?|Cl\.|Sub-section)\b|[A-Z][a-z]+(?:\s+[a-z]+)*\s+by\s+Act\b)[\s\S]*?(?=(?:\n[ \t]*\d+\.|\n\n|\n[ \t]*(?:CHAPTER|PART|THE\s+[A-Z\s]+SCHEDULE|(?:\d*\[)?\s*\d+[A-Za-z]?\.)|$))/gim,
    ""
  );
  text = text.replace(
    /^[ \t]*\d+\.\s*(?:Subs\.|Substituted|Ins\.|Inserted|Renumbered|Certain\s+words|The\s+words|See\s+|Vide\s+|w\.e\.f\.|Clauses?|Cl\.).*$/gim,
    ""
  );

  // 7. Strip stray closing brackets and footnote anchor remnants on their own lines (e.g. "]", "]1", "2]", "] 3")
  text = text.replace(/^[ \t]*(?:\]\s*\d*|\d*\s*\])[ \t]*$/gm, "");

  // 8. Line-by-line filter using isFootnoteLine to strip amending act citations (e.g. "3. The Patents (Amendment) Act, 2002 (38 of 2002).")
  const lines = text.split("\n");
  text = lines.filter((line) => !isFootnoteLine(line)).join("\n");

  // 9. Join lines broken in the middle of a sentence by PDF wrapping into proper paragraphs
  text = joinBrokenPdfLines(text);

  return text.trim();
}

/**
 * Joins lines broken mid-sentence by PDF wrapping into proper paragraphs (single line break becomes a space),
 * while keeping real paragraph breaks (double newlines) and sub-clause starts such as "(a)", "(b)" and "(1)"
 * on their own lines.
 */
export function joinBrokenPdfLines(text: string): string {
  // Split into paragraphs by 2 or more newlines
  const paragraphs = text.split(/\n{2,}/);

  const processedParagraphs = paragraphs.map((para) => {
    const lines = para.split("\n").map((l) => l.trim()).filter(Boolean);
    if (lines.length <= 1) {
      return para.trim();
    }

    const outputLines: string[] = [];
    let currentLine = lines[0];

    for (let i = 1; i < lines.length; i++) {
      const nextLine = lines[i];

      // Check if nextLine is a new sub-clause, section/article/rule heading, or statutory block
      const isSubClauseStart =
        /^\([0-9a-zA-Z]+\)/.test(nextLine) || // (1), (2), (a), (b), (i), (iv), (p), (ia)
        /^[a-z0-9]+\)/i.test(nextLine); // 1), a), etc.

      // Unmistakable statutory section heading: e.g. "37. Meaning of applying geographical indications.—..."
      // Never glue a line like this onto the previous line even if the previous line ended with a preposition/dash/colon.
      const isExplicitStatutoryHeading =
        /^(?:\d*[ \t]*\[)?[ \t]*\d+[A-Za-z]?\.(?:[ \t]+(?:\d+[ \t]*\[|\[)?|[ \t]*\d*[ \t]*\[)[A-Z\[][^\n]*(?:[—–]|--|(?:\.\s*-\s+))/.test(
          nextLine
        );

      // Avoid mistaking mid-sentence cross-references like "under section\n64" or "under sub-section\n(1)" for a new heading
      const isCrossReferenceContinuation =
        !isExplicitStatutoryHeading &&
        (/(?:sub-section|sub-clause|section|clause|rule|article|paragraph|under|of|in|by|to|for|with|against|from|and|or|as|per|into|upon|within|pursuant\s+to|regarding|re)\s*$/i.test(
          currentLine
        ) ||
          /^[a-z]/.test(nextLine));

      // Provision headings must be capitalized and not mid-sentence continuations
      const isProvisionHeading =
        isExplicitStatutoryHeading ||
        (!isCrossReferenceContinuation &&
          (/^(?:\d*[ \t]*\[)?[ \t]*\d+[A-Za-z]?\.(?:[ \t]+|[ \t]*\d*[ \t]*\[)/.test(
            nextLine
          ) ||
            /^(?:Section|Sec\.|Rule|Article|Art\.|Schedule|Order|Chapter|Part)\b/.test(
              nextLine
            )));

      const isStatutoryBlock =
        /^(?:Provided\s+(?:that|further)|Explanation|Illustration|Exception)\b/i.test(
          nextLine
        );

      if (
        (isSubClauseStart && !isCrossReferenceContinuation) ||
        isProvisionHeading ||
        isStatutoryBlock
      ) {
        outputLines.push(currentLine);
        currentLine = nextLine;
      } else {
        // Line broken in the middle of a sentence: single line break becomes a space!
        // De-hyphenate broken words: e.g. "applica-" + "tion" -> "application"
        if (/[a-zA-Z]-$/.test(currentLine) && /^[a-z]/.test(nextLine)) {
          currentLine = currentLine.slice(0, -1) + nextLine;
        } else {
          currentLine = currentLine + " " + nextLine;
        }
      }
    }

    outputLines.push(currentLine);
    return outputLines.join("\n");
  });

  return processedParagraphs.join("\n\n");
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

export interface ProvisionDebugItem {
  lineNumber: number;
  rawLine: string;
  parsedNum: string;
  prefix: string;
  status: "accepted" | "rejected";
  reason: string;
}

export interface SplitChunksResult {
  chunks: ChunkDraft[];
  debugItems: ProvisionDebugItem[];
}

interface RawProvisionCandidate {
  index: number;
  num: number;
  suffix: string;
  rawNum: string;
  prefixType: "Section" | "Rule" | "Article" | "Schedule" | "Order";
  matchType: "indiacode" | "explicit" | "schedule";
  headingText: string;
  isOmitted?: boolean;
}

interface AcceptedProvision extends RawProvisionCandidate {
  lineNumber: number;
  rawLine: string;
  section_ref: string;
  isSchedule?: boolean;
  isJump?: boolean;
}

/**
 * Splits legal text into chunks by legal provision numbers (Sections, Rules, Articles, Schedules)
 * and returns both the chunks and a detailed diagnostics list of every candidate provision
 * evaluated, accepted, or rejected (with reasons).
 */
export function splitIntoChunksWithDebug(
  rawText: string,
  docType?: string
): SplitChunksResult {
  const tocMap = extractTableOfContents(rawText, docType);
  const cleaned = cleanLegalText(rawText);
  if (!cleaned) return { chunks: [], debugItems: [] };

  const defaultPrefix = determineDefaultPrefix(docType, cleaned);

  // Pre-index line starts for rapid, accurate line number resolution
  const allLines = cleaned.split("\n");
  const lineStartIndices: number[] = [0];
  for (let i = 0; i < allLines.length - 1; i++) {
    lineStartIndices.push(lineStartIndices[i] + allLines[i].length + 1);
  }

  function getLineInfo(charIndex: number): {
    lineNumber: number;
    rawLine: string;
    fullLine: string;
  } {
    let low = 0;
    let high = lineStartIndices.length - 1;
    let lineIdx = 0;
    while (low <= high) {
      const mid = Math.floor((low + high) / 2);
      if (lineStartIndices[mid] <= charIndex) {
        lineIdx = mid;
        low = mid + 1;
      } else {
        high = mid - 1;
      }
    }
    const lineNumber = lineIdx + 1;
    const fullLine = allLines[lineIdx] || "";
    const rawLine = fullLine.slice(0, 60);
    return { lineNumber, rawLine, fullLine };
  }

  // Detect boundary of body text after Table of Contents (Arrangement of Sections)
  const enactmentMatch =
    /(?:BE\s+it\s+enacted\s+by\s+Parliament|BE\s+IT\s+ENACTED\s+BY\s+PARLIAMENT|An\s+Act\s+to\s+[A-Za-z]+|ACT\s+NO\.\s*\d+\s+OF\s+\d{4}|CHAPTER\s+I\s*\n\s*PRELIMINARY\s*\n\s*(?:(?:\d+)?\[)?\s*1\.\s+Short\s+title)/i.exec(
      cleaned
    );
  const bodyStartIndex = enactmentMatch ? enactmentMatch.index : 0;

  // 1. Detect Chapter & Part boundaries for context prepending only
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
  // Catches: "11. Application...", "4. Inventions...", "5. [Inventions...]—Omitted...", "5. Omitted by...", "2[14. Savings.—",
  // and headings where a footnote number and/or '[' sits right after the number & dot: "36. 5 [Central...", "36.5[Central..."
  const indiaCodeRegex =
    /(?:^|\n)[ \t]*(?:(?:\d+)?[ \t]*\[)?[ \t]*(\d+[A-Za-z]?)\.(?:[ \t]+(?:\d+[ \t]*(?=\[))?|[ \t]*(?=\d*[ \t]*\[)\d*[ \t]*)(\[[^\n\]]+\][ \t]*(?:[—–\-]{1,2}|--)[ \t]*(?:Omitted|Repealed)[^\n]*|Omitted\s+by[^\n]*|Repealed\s+by[^\n]*|[A-Za-z\[][^\n]*?)(?:[\.\s]*[—–\-]{1,2}|[\.\s]*--|\.|$)[ \t]*(?=(?:\([0-9A-Za-z]+\)|[A-Za-z0-9\[\n]|$))/g;

  const explicitPrefixRegex =
    /(?:^|\n)[ \t]*(?:(?:\d+)?[ \t]*\[)?[ \t]*(Section|Sec\.|Rule|Article|Art\.|Order)\s+(?:(?:\d+)?[ \t]*\[)?[ \t]*(\d+[A-Za-z]?)(?:[—–\-:.]|\n)[ \t]*(?:\d+[ \t]*(?=\[))?([A-Za-z\[][^\n]*)/g;

  const rawMatches: RawProvisionCandidate[] = [];

  // Match IndiaCode provision headings
  let m: RegExpExecArray | null;
  while ((m = indiaCodeRegex.exec(cleaned)) !== null) {
    const full = m[0];
    const offset = full.startsWith("\n") ? 1 : 0;
    const rawHeading = (m[2] || "").trim();

    // Guard: ignore if line or heading is a footnote
    if (isFootnoteLine(full) || isFootnoteLine(rawHeading)) continue;

    const isFootnoteNote =
      /^(?:Subs\.|Substituted|Ins\.|Inserted|Renumbered|The\s+words|Certain\s+words|Vide|See|w\.e\.f\.)\b/i.test(
        rawHeading
      );
    if (isFootnoteNote) continue;

    const dashMatch = /^(.*?)(?:[—–]|--|(?:\.\s*-\s+)|$)/.exec(rawHeading);
    const headingText = dashMatch ? dashMatch[1].trim() : rawHeading;

    const isOmitted =
      /^(?:\[[^\n\]]+\][ \t]*(?:[—–\-]{1,2}|--)[ \t]*)?(?:\[)?(?:Omitted|Repealed)/i.test(
        rawHeading
      );

    const parsed = parseProvisionNumber(m[1]);
    if (parsed) {
      rawMatches.push({
        index: m.index + offset,
        num: parsed.num,
        suffix: parsed.suffix,
        rawNum: parsed.raw,
        prefixType: defaultPrefix,
        matchType: "indiacode",
        headingText,
        isOmitted,
      });
    }
  }

  // Match explicit prefix headings (e.g. "Section 14. Savings.—", "Rule 7. Application")
  while ((m = explicitPrefixRegex.exec(cleaned)) !== null) {
    const full = m[0];
    const offset = full.startsWith("\n") ? 1 : 0;
    const rawHeading = (m[3] || "").trim();

    // Guard: ignore if line or heading is a footnote
    if (isFootnoteLine(full) || isFootnoteLine(rawHeading)) continue;

    const isFootnoteNote =
      /^(?:Subs\.|Substituted|Ins\.|Inserted|Renumbered|The\s+words|Certain\s+words|Vide|See|w\.e\.f\.)\b/i.test(
        rawHeading
      );
    if (isFootnoteNote) continue;

    const rawPrefix = m[1].trim().toLowerCase();
    let prefix: "Section" | "Rule" | "Article" | "Schedule" | "Order" =
      defaultPrefix;
    if (rawPrefix.startsWith("sec")) prefix = "Section";
    else if (rawPrefix.startsWith("rule")) prefix = "Rule";
    else if (rawPrefix.startsWith("art")) prefix = "Article";
    else if (rawPrefix.startsWith("order")) prefix = "Order";

    const dashMatch = /^(.*?)(?:[—–]|--|(?:\.\s*-\s+)|$)/.exec(rawHeading);
    const headingText = dashMatch ? dashMatch[1].trim() : rawHeading;

    const parsed = parseProvisionNumber(m[2]);
    if (parsed) {
      rawMatches.push({
        index: m.index + offset,
        num: parsed.num,
        suffix: parsed.suffix,
        rawNum: parsed.raw,
        prefixType: prefix,
        matchType: "explicit",
        headingText,
      });
    }
  }

  // Match Schedule headings
  const scheduleNumberedRegex =
    /(?:^|\n)[ \t]*(?:\[?\s*THE\s+)?(FIRST|SECOND|THIRD|FOURTH|FIFTH|SIXTH|SEVENTH|EIGHTH|NINTH|TENTH|ELEVENTH|TWELFTH|[0-9]+|[IVXLCDM]+)\s+SCHEDULE\b[ \t]*\]?(?:[—–\-:.]|\n|$)[ \t]*([^\n]*)?/gi;

  const scheduleAltRegex =
    /(?:^|\n)[ \t]*SCHEDULE\s+(?:NO\.\s*)?([0-9]+|[IVXLCDM]+)\b[ \t]*\]?(?:[—–\-:.]|\n|$)[ \t]*([^\n]*)?/gi;

  const scheduleSingularRegex =
    /(?:^|\n)[ \t]*(?:\[\s*THE\s+SCHEDULE\b[^\n\]]*\]|THE\s+SCHEDULE\b|\[\s*SCHEDULE\b[^\n\]]*\])(?:[—–\-:.]|\n|$)[ \t]*([^\n]*)?/gi;

  while ((m = scheduleNumberedRegex.exec(cleaned)) !== null) {
    const full = m[0];
    const offset = full.startsWith("\n") ? 1 : 0;
    const val = m[1].trim().toLowerCase();
    let schedNum = 1;
    if (ORDINAL_WORDS[val]) schedNum = ORDINAL_WORDS[val];
    else if (/^\d+$/.test(val)) schedNum = parseInt(val, 10);
    else schedNum = romanToArabic(val);

    const isOmitted =
      /omitted|repealed|rep\./i.test(full) ||
      /omitted|repealed|rep\./i.test(m[2] || "");

    rawMatches.push({
      index: m.index + offset,
      num: schedNum,
      suffix: "",
      rawNum: String(schedNum),
      prefixType: "Schedule",
      matchType: "schedule",
      headingText: (m[2] || "").trim(),
      isOmitted,
    });
  }

  while ((m = scheduleSingularRegex.exec(cleaned)) !== null) {
    const full = m[0];
    const offset = full.startsWith("\n") ? 1 : 0;
    const isOmitted =
      /omitted|repealed|rep\./i.test(full) ||
      /omitted|repealed|rep\./i.test(m[1] || "");

    rawMatches.push({
      index: m.index + offset,
      num: 1,
      suffix: "",
      rawNum: "1",
      prefixType: "Schedule",
      matchType: "schedule",
      headingText: (m[1] || "").trim(),
      isOmitted,
    });
  }

  while ((m = scheduleAltRegex.exec(cleaned)) !== null) {
    const full = m[0];
    const offset = full.startsWith("\n") ? 1 : 0;
    const val = m[1].trim();
    let schedNum = 1;
    if (/^\d+$/.test(val)) schedNum = parseInt(val, 10);
    else schedNum = romanToArabic(val);

    const isOmitted =
      /omitted|repealed|rep\./i.test(full) ||
      /omitted|repealed|rep\./i.test(m[2] || "");

    rawMatches.push({
      index: m.index + offset,
      num: schedNum,
      suffix: "",
      rawNum: String(schedNum),
      prefixType: "Schedule",
      matchType: "schedule",
      headingText: (m[2] || "").trim(),
      isOmitted,
    });
  }

  // Sort candidate matches by index
  rawMatches.sort((a, b) => a.index - b.index);

  // Deduplicate matches within close vicinity (< 15 characters)
  const dedupedMatches: RawProvisionCandidate[] = [];
  for (const match of rawMatches) {
    const prev = dedupedMatches[dedupedMatches.length - 1];
    if (prev && Math.abs(prev.index - match.index) < 15) {
      continue;
    }
    dedupedMatches.push(match);
  }

  // 3. Monotonically increasing filter with outlier recovery & schedule guards
  const acceptedMatches: AcceptedProvision[] = [];
  const debugItems: ProvisionDebugItem[] = [];

  for (const cand of dedupedMatches) {
    const { lineNumber, rawLine, fullLine } = getLineInfo(cand.index);
    const parsedLabel = `${cand.prefixType} ${cand.rawNum}`;

    // Skip TOC matches
    if (bodyStartIndex > 0 && cand.index < bodyStartIndex) {
      debugItems.push({
        lineNumber,
        rawLine,
        parsedNum: parsedLabel,
        prefix: cand.prefixType,
        status: "rejected",
        reason: "Rejected: inside Table of Contents (Arrangement of Sections)",
      });
      continue;
    }

    // Number must not be a year (e.g. 1970, 2002) or page number
    if (cand.num >= 1000) {
      debugItems.push({
        lineNumber,
        rawLine,
        parsedNum: parsedLabel,
        prefix: cand.prefixType,
        status: "rejected",
        reason: `Rejected: number ${cand.num} appears to be a year or page number (>= 1000)`,
      });
      continue;
    }

    // Ground truth Table of Contents validation:
    // Match by section number first, then check loose title match (ignoring singular/plural, punctuation, brackets, case).
    // If title still differs despite a statutory em-dash heading on a non-footnote line in sequence, still accept it
    // (any wording divergence is surfaced separately as a Heading Mismatch warning rather than dropping the section).
    if (tocMap && tocMap.size > 0 && cand.prefixType !== "Schedule") {
      const tocEntry = tocMap.get(cand.rawNum.toUpperCase());
      if (tocEntry) {
        const isBothOmitted =
          (cand.isOmitted ||
            /\b(?:omitted|repealed)\b/i.test(cand.headingText) ||
            /\b(?:omitted|repealed)\b/i.test(fullLine)) &&
          (tocEntry.isOmitted ||
            /\b(?:omitted|repealed)\b/i.test(tocEntry.heading));

        const hasLooseTitleMatch =
          isBothOmitted || headingsMatch(cand.headingText, tocEntry.heading);

        const lastAccepted =
          acceptedMatches.length > 0
            ? acceptedMatches[acceptedMatches.length - 1]
            : null;
        const hasStatutoryDash = /[—–]|--|(?:\.\s*-\s+)/.test(fullLine);
        const isSequentialHeading =
          !isFootnoteLine(fullLine) &&
          hasStatutoryDash &&
          (!lastAccepted ||
            (cand.num > lastAccepted.num && cand.num <= lastAccepted.num + 5));

        if (!hasLooseTitleMatch && !isSequentialHeading) {
          debugItems.push({
            lineNumber,
            rawLine,
            parsedNum: parsedLabel,
            prefix: cand.prefixType,
            status: "rejected",
            reason: `Rejected: heading "${cand.headingText.slice(0, 30)}" does not match TOC ("${tocEntry.heading.slice(0, 30)}")`,
          });
          continue;
        }
      } else {
        debugItems.push({
          lineNumber,
          rawLine,
          parsedNum: parsedLabel,
          prefix: cand.prefixType,
          status: "rejected",
          reason: `Rejected: provision ${parsedLabel} not in Table of Contents`,
        });
        continue;
      }
    } else {
      // For items not verified by TOC: guard against footnote lines (check fullLine, not truncated rawLine!)
      if (isFootnoteLine(fullLine)) {
        debugItems.push({
          lineNumber,
          rawLine,
          parsedNum: parsedLabel,
          prefix: cand.prefixType,
          status: "rejected",
          reason: "Rejected: line is a footnote or amending Act citation",
        });
        continue;
      }

      if (!tocMap && cand.prefixType !== "Schedule") {
        // For documents without TOC: statutory section starts must have em dash: "N. Heading.—"
        const hasDash = /[—–]|--|(?:\.\s*-\s+)/.test(fullLine);
        if (!hasDash) {
          debugItems.push({
            lineNumber,
            rawLine,
            parsedNum: parsedLabel,
            prefix: cand.prefixType,
            status: "rejected",
            reason: `Rejected: missing heading em-dash ("N. Heading.—")`,
          });
          continue;
        }
      }
    }

    const sectionLabel = cand.isOmitted
      ? `${cand.prefixType} ${cand.rawNum} [Omitted]`
      : `${cand.prefixType} ${cand.rawNum}`;

    if (acceptedMatches.length === 0) {
      if (cand.prefixType === "Schedule") {
        debugItems.push({
          lineNumber,
          rawLine,
          parsedNum: parsedLabel,
          prefix: cand.prefixType,
          status: "rejected",
          reason: "Rejected: Schedule appears before any Act sections",
        });
        continue;
      }

      if (cand.num <= 5) {
        acceptedMatches.push({
          ...cand,
          lineNumber,
          rawLine,
          section_ref: sectionLabel,
        });
        debugItems.push({
          lineNumber,
          rawLine,
          parsedNum: parsedLabel,
          prefix: cand.prefixType,
          status: "accepted",
          reason: `Accepted initial provision as ${sectionLabel}`,
        });
      } else {
        debugItems.push({
          lineNumber,
          rawLine,
          parsedNum: parsedLabel,
          prefix: cand.prefixType,
          status: "rejected",
          reason: `Rejected: high starting number ${cand.num} (expected initial section <= 5)`,
        });
      }
      continue;
    }

    let last = acceptedMatches[acceptedMatches.length - 1];

    if (cand.prefixType === "Schedule") {
      const highestSection = Math.max(
        0,
        ...acceptedMatches.filter((a) => !a.isSchedule).map((a) => a.num)
      );

      // Only accept Schedule if sections have progressed substantially (>= 30)
      if (highestSection >= 30) {
        const schedLabel = cand.isOmitted
          ? `Schedule ${cand.rawNum} [Repealed]`
          : `Schedule ${cand.rawNum}`;

        acceptedMatches.push({
          ...cand,
          lineNumber,
          rawLine,
          section_ref: schedLabel,
          isSchedule: true,
        });
        debugItems.push({
          lineNumber,
          rawLine,
          parsedNum: schedLabel,
          prefix: "Schedule",
          status: "accepted",
          reason: `Accepted as ${schedLabel}`,
        });
      } else {
        debugItems.push({
          lineNumber,
          rawLine,
          parsedNum: `Schedule ${cand.rawNum}`,
          prefix: "Schedule",
          status: "rejected",
          reason: `Rejected: Schedule ${cand.rawNum} appeared prematurely (highest section is only ${highestSection})`,
        });
      }
      continue;
    }

    // Provision is Section / Rule / Article:
    // If previous accepted item was a Schedule that falsely preceded sections, roll it back!
    if (last.isSchedule) {
      const highestSection = Math.max(
        0,
        ...acceptedMatches.filter((a) => !a.isSchedule).map((a) => a.num)
      );

      // If sections have progressed to the end of the Act (highest section >= 50),
      // the Act sections are finished and this candidate is merely an internal table/clause inside the Schedule!
      if (highestSection >= 50) {
        debugItems.push({
          lineNumber,
          rawLine,
          parsedNum: parsedLabel,
          prefix: cand.prefixType,
          status: "rejected",
          reason: "Rejected: candidate appears inside Schedule content",
        });
        continue;
      }

      // Premature Schedule rollback before section 50
      const popped = acceptedMatches.pop()!;
      const dIdx = debugItems.findIndex((d) => d.lineNumber === popped.lineNumber);
      if (dIdx !== -1) {
        debugItems[dIdx].status = "rejected";
        debugItems[dIdx].reason =
          "Rejected: rolled back premature Schedule (act sections continue)";
      }
      last = acceptedMatches[acceptedMatches.length - 1];
    }

    // Case 1: Same number (suffix strictly increasing: e.g. 3 -> 3A -> 3B)
    if (cand.num === last.num) {
      if (cand.suffix && (!last.suffix || cand.suffix > last.suffix)) {
        acceptedMatches.push({
          ...cand,
          lineNumber,
          rawLine,
          section_ref: sectionLabel,
        });
        debugItems.push({
          lineNumber,
          rawLine,
          parsedNum: parsedLabel,
          prefix: cand.prefixType,
          status: "accepted",
          reason: `Accepted as ${sectionLabel} (suffix increment)`,
        });
      } else {
        debugItems.push({
          lineNumber,
          rawLine,
          parsedNum: parsedLabel,
          prefix: cand.prefixType,
          status: "rejected",
          reason: `Rejected: duplicate provision number (${parsedLabel})`,
        });
      }
      continue;
    }

    // Case 2: Number increases
    if (cand.num > last.num) {
      const diff = cand.num - last.num;
      if (diff <= 5) {
        acceptedMatches.push({
          ...cand,
          lineNumber,
          rawLine,
          section_ref: sectionLabel,
        });
        debugItems.push({
          lineNumber,
          rawLine,
          parsedNum: parsedLabel,
          prefix: cand.prefixType,
          status: "accepted",
          reason: `Accepted as ${sectionLabel}`,
        });
      } else if (diff <= 15 || (tocMap && tocMap.has(cand.rawNum.toUpperCase()))) {
        // Tentative jump (e.g. omitted provisions or multiple repealed sections confirmed by TOC)
        acceptedMatches.push({
          ...cand,
          lineNumber,
          rawLine,
          section_ref: sectionLabel,
          isJump: true,
        });
        debugItems.push({
          lineNumber,
          rawLine,
          parsedNum: parsedLabel,
          prefix: cand.prefixType,
          status: "accepted",
          reason: `Accepted as ${sectionLabel} (jump of ${diff})`,
        });
      } else {
        debugItems.push({
          lineNumber,
          rawLine,
          parsedNum: parsedLabel,
          prefix: cand.prefixType,
          status: "rejected",
          reason: `Rejected by increasing order rule: expected ~${last.num + 1}, got ${cand.num} (jump of ${diff})`,
        });
      }
      continue;
    }

    // Case 3: cand.num < last.num -> OUTLIER RECOVERY
    if (acceptedMatches.length >= 2) {
      const prev = acceptedMatches[acceptedMatches.length - 2];
      const isSequenceContinuation =
        (cand.num > prev.num && cand.num <= prev.num + 5) ||
        (cand.num === prev.num &&
          cand.suffix &&
          (!prev.suffix || cand.suffix > prev.suffix));

      if (isSequenceContinuation) {
        // Roll back false jump outlier and accept true sequence continuation
        const outlier = acceptedMatches.pop()!;
        const dIdx = debugItems.findIndex((d) => d.lineNumber === outlier.lineNumber);
        if (dIdx !== -1) {
          debugItems[dIdx].status = "rejected";
          debugItems[dIdx].reason = `Rejected: rolled back false outlier jump ${outlier.section_ref} (true sequence continued at ${parsedLabel})`;
        }

        acceptedMatches.push({
          ...cand,
          lineNumber,
          rawLine,
          section_ref: sectionLabel,
        });
        debugItems.push({
          lineNumber,
          rawLine,
          parsedNum: parsedLabel,
          prefix: cand.prefixType,
          status: "accepted",
          reason: `Accepted as ${sectionLabel} (outlier recovered: rolled back ${outlier.section_ref})`,
        });
        continue;
      }
    }

    debugItems.push({
      lineNumber,
      rawLine,
      parsedNum: parsedLabel,
      prefix: cand.prefixType,
      status: "rejected",
      reason: `Rejected by increasing order rule: current is ${last.section_ref}, received lower number ${cand.num}`,
    });
  }

  // 4. Fallback: If no detectable section numbers, fall back to size-based chunks
  if (acceptedMatches.length === 0) {
    return {
      chunks: splitByWordsWithOverlap(cleaned, 650, 60),
      debugItems,
    };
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
    const isLast = i === acceptedMatches.length - 1;
    const nextIndex =
      !isLast ? acceptedMatches[i + 1].index : cleaned.length;
    let sectionContent = cleaned.slice(current.index, nextIndex).trim();

    if (sectionContent) {
      if (isLast) {
        // Last provision of the document:
        // Stop at the provision text and place trailing endnotes (amendment footnotes) into an "Endnotes" chunk
        const isOmittedOrRepealed = Boolean(
          current.isOmitted ||
            /omitted|repealed/i.test(current.section_ref) ||
            /omitted|repealed/i.test(current.headingText)
        );

        const { provisionText, endnotesText } = separateProvisionAndEndnotes(
          sectionContent,
          isOmittedOrRepealed
        );

        if (provisionText) {
          let finalProvisionContent = provisionText;
          const activeChapter = getActiveChapter(current.index);
          if (activeChapter && !current.isSchedule) {
            finalProvisionContent = `[${activeChapter}]\n\n${finalProvisionContent}`;
          }
          chunks.push(...subdivideIfTooLong(finalProvisionContent, current.section_ref));
        }

        if (endnotesText && endnotesText.trim().length > 0) {
          chunks.push({
            section_ref: "Endnotes",
            content: endnotesText.trim(),
          });
        }
      } else {
        // Prepend Chapter/Part heading if available and not a schedule
        const activeChapter = getActiveChapter(current.index);
        if (activeChapter && !current.isSchedule) {
          sectionContent = `[${activeChapter}]\n\n${sectionContent}`;
        }

        chunks.push(...subdivideIfTooLong(sectionContent, current.section_ref));
      }
    }
  }

  return { chunks, debugItems };
}

/**
 * Separates the text of the final provision from trailing end-of-act notes
 * (amendment footnotes, statement of objects and reasons, endnotes, etc.)
 * so the provision text is not polluted and endnotes are kept in a single
 * "Endnotes" chunk rather than split into "Section N (part 1/2/3)".
 */
export function separateProvisionAndEndnotes(
  rawText: string,
  isOmittedOrRepealed: boolean
): { provisionText: string; endnotesText: string } {
  const trimmed = rawText.trim();
  if (!trimmed) {
    return { provisionText: "", endnotesText: "" };
  }

  // Split into paragraphs by 2 or more newlines
  const paragraphs = trimmed.split(/\n{2,}/);

  // Helper to test if a paragraph or line is the start of endnotes / footnotes
  const isEndnotesStart = (para: string, paraIndex: number): boolean => {
    // Para 0 is always the start of the provision itself
    if (paraIndex === 0) return false;

    // If provision is omitted or repealed, ANY subsequent paragraph after paragraph 0 is endnotes
    if (isOmittedOrRepealed) {
      return true;
    }

    const pTrimmed = para.trim();
    if (!pTrimmed) return false;

    const lines = pTrimmed.split("\n").map((l) => l.trim()).filter(Boolean);
    const firstLine = lines[0] || "";

    // 1. Explicit endnote/footnote headers
    if (
      /^[ \t]*(?:FOOTNOTES?|FOOT\s*NOTES?|ENDNOTES?|END\s*NOTES?|STATEMENT\s+OF\s+OBJECTS\s+AND\s+REASONS|LIST\s+OF\s+AMENDING\s+ACTS|ANNEXURE|APPENDIX)\b/i.test(
        firstLine
      )
    ) {
      return true;
    }

    // 2. Divider line (e.g. "---", "___", "***")
    if (/^[ \t]*(?:_{3,}|-{3,}|\*{3,})[ \t]*$/.test(firstLine)) {
      return true;
    }

    // 3. Footnote line matching isFootnoteLine
    if (isFootnoteLine(firstLine) || isFootnoteLine(pTrimmed)) {
      return true;
    }

    // 4. Footnote numbering patterns: e.g. "1. Subs. by...", "1. Ins. by...", "2. The words..."
    if (
      /^(?:\d+\[)?[ \t]*\d+\.[ \t]+(?:Subs\.|Substituted|Ins\.|Inserted|Renumbered|The\s+words|Certain\s+words|Vide\b|w\.e\.f\.|See\b|For\b|Act\b|[A-Z][a-z]+(?:\s+[a-z]+)*\s+by\s+Act\b)/i.test(
        firstLine
      )
    ) {
      return true;
    }

    // 5. Restart of numbering at 1 (footnotes restarting from 1 at end of document):
    // e.g. "1. The Patents (Amendment) Act, 2002...", "1. S.O. 123(E)..."
    if (
      /^(?:(?:\d+)?\[)?\s*1\.\s+(?!Short\s+title)/i.test(firstLine) &&
      !/^\(1\)/.test(firstLine)
    ) {
      return true;
    }

    // 6. Bracketed footnote numbers like "[1]" or "1[" at start of paragraph
    if (/^(?:\[\d+\]|\d+\[)/.test(firstLine)) {
      return true;
    }

    // 7. Amending Act citations without heading em-dash
    const hasEmDash = /[—–]|--|(?:\.\s*-\s+)/.test(firstLine);
    if (
      !hasEmDash &&
      /\b(?:Act,\s*\d{4}\s*\(\d+\s+of\s+\d{4}\)|\(\d+\s+of\s+\d{4}\)|w\.e\.f\.)\b/i.test(
        firstLine
      )
    ) {
      return true;
    }

    return false;
  };

  // Find the paragraph index where endnotes begin
  let endnotesParaIndex = -1;
  for (let i = 1; i < paragraphs.length; i++) {
    if (isEndnotesStart(paragraphs[i], i)) {
      endnotesParaIndex = i;
      break;
    }
  }

  // If found at paragraph level:
  if (endnotesParaIndex !== -1) {
    const provisionText = paragraphs.slice(0, endnotesParaIndex).join("\n\n").trim();
    const endnotesText = paragraphs.slice(endnotesParaIndex).join("\n\n").trim();
    return { provisionText, endnotesText };
  }

  // Also check within paragraph 0 if it contains single-line-separated footnotes:
  // e.g. "163. [Repealed.]—Rep. by...\n1. Subs. by Act 38 of 2002..."
  const lines = trimmed.split("\n");
  for (let l = 1; l < lines.length; l++) {
    const line = lines[l].trim();
    if (!line) continue;

    const isLineEndnote =
      /^[ \t]*(?:FOOTNOTES?|FOOT\s*NOTES?|ENDNOTES?|END\s*NOTES?|STATEMENT\s+OF\s+OBJECTS|LIST\s+OF\s+AMENDING|ANNEXURE|APPENDIX)\b/i.test(
        line
      ) ||
      /^[ \t]*(?:_{3,}|-{3,}|\*{3,})[ \t]*$/.test(line) ||
      isFootnoteLine(line) ||
      /^(?:\d+\[)?[ \t]*\d+\.[ \t]+(?:Subs\.|Substituted|Ins\.|Inserted|Renumbered|The\s+words|Certain\s+words|Vide\b|w\.e\.f\.|See\b|For\b|Act\b|[A-Z][a-z]+(?:\s+[a-z]+)*\s+by\s+Act\b)/i.test(
        line
      ) ||
      (/^(?:(?:\d+)?\[)?\s*1\.\s+(?!Short\s+title)/i.test(line) && !/^\(1\)/.test(line)) ||
      (/^[ \t]*(?:\[\d+\]|\d+\[)/.test(line)) ||
      (!/[—–]|--|(?:\.\s*-\s+)/.test(line) &&
        /\b(?:Act,\s*\d{4}\s*\(\d+\s+of\s+\d{4}\)|\(\d+\s+of\s+\d{4}\)|w\.e\.f\.)\b/i.test(line));

    if (isLineEndnote || (isOmittedOrRepealed && l >= 1 && lines[l - 1].trim().endsWith("."))) {
      const provisionText = lines.slice(0, l).join("\n").trim();
      const endnotesText = lines.slice(l).join("\n").trim();
      return { provisionText, endnotesText };
    }
  }

  return { provisionText: trimmed, endnotesText: "" };
}

/**
 * Splits legal text into chunks by legal provision numbers.
 * Backwards-compatible wrapper around splitIntoChunksWithDebug.
 */
export function splitIntoChunks(
  rawText: string,
  docType?: string
): ChunkDraft[] {
  return splitIntoChunksWithDebug(rawText, docType).chunks;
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

export interface SectionGapWarning {
  fromRef: string;
  toRef: string;
  fromNum: number;
  toNum: number;
  missingLabel: string;
}

/**
 * Diagnostic check that detects when consecutive section numbers skip one or more numbers
 * (e.g. jumping from Section 12 to Section 15), alerting administrators to review missed sections
 * before saving.
 */
export function detectSectionSequenceGaps(
  chunks: { section_ref: string; content?: string }[],
  rawText?: string
): SectionGapWarning[] {
  const warnings: SectionGapWarning[] = [];

  interface ProvisionItem {
    rawRef: string;
    prefix: string;
    num: number;
    suffix: string;
    isOmitted?: boolean;
  }

  const items: ProvisionItem[] = [];

  for (const chunk of chunks) {
    const ref = chunk.section_ref.trim();
    // Matches "Section 12", "Section 12 (part 1)", "Section 5 [Omitted]", "Rule 7", "Article 15", "Order XI"
    const m = ref.match(
      /^(Section|Sec\.|Rule|Article|Art\.|Order)\s+(\d+)([A-Za-z]*)(?:\s*\[(Omitted|Repealed)\])?/i
    );
    if (!m) continue;

    const prefix = m[1].toLowerCase().startsWith("sec")
      ? "Section"
      : m[1].toLowerCase().startsWith("rule")
      ? "Rule"
      : m[1].toLowerCase().startsWith("art")
      ? "Article"
      : "Order";

    const num = parseInt(m[2], 10);
    const suffix = (m[3] || "").toUpperCase();
    const isOmitted =
      Boolean(m[4]) ||
      ref.toLowerCase().includes("[omitted]") ||
      ref.toLowerCase().includes("[repealed]");

    // Deduplicate parts of the same section, e.g. "Section 12 (part 1)" and "Section 12 (part 2)"
    const last = items[items.length - 1];
    if (
      last &&
      last.prefix === prefix &&
      last.num === num &&
      last.suffix === suffix
    ) {
      continue;
    }

    items.push({
      rawRef: isOmitted
        ? `${prefix} ${m[2]}${m[3]} [Omitted]`
        : `${prefix} ${m[2]}${m[3]}`,
      prefix,
      num,
      suffix,
      isOmitted,
    });
  }

  // Combine raw text (including Arrangement of Sections / TOC) and chunk contents
  const textToScan =
    (rawText || "") +
    "\n" +
    chunks.map((c) => c.content || "").join("\n");

  // Scan consecutive provisions for jumps
  for (let i = 0; i < items.length - 1; i++) {
    const curr = items[i];
    const next = items[i + 1];

    if (curr.prefix !== next.prefix) continue;

    if (next.num > curr.num + 1) {
      const missingNumbers: { num: number; omitted: boolean }[] = [];
      for (let n = curr.num + 1; n < next.num; n++) {
        // Check if raw document text or contents list mentions this number as omitted or repealed
        const omittedRegex = new RegExp(
          `(?:^|\\n)[ \\t]*(?:(?:\d+)?\\[)?[ \\t]*${n}\\.[ \\t]+(?:\\[[^\\]]*\\][ \\t]*(?:[—–\\-]{1,2}|--)[ \\t]*)?(?:Omitted|Repealed|Rep\\.|Omit\\.)` +
            `|(?:^|\\n)[ \\t]*(?:(?:\d+)?\\[)?[ \\t]*${n}\\.[ \\t]+\\[(?:Omitted|Repealed|Rep\\.|Omit\\.)[^\\]]*\\]` +
            `|\\b(?:Section|Sec\\.)\\s+${n}\\b[^\n]*?(?:omitted|repealed)`,
          "i"
        );
        const isOmittedInText = omittedRegex.test(textToScan);
        missingNumbers.push({ num: n, omitted: isOmittedInText });
      }

      let missingLabel = "";
      if (missingNumbers.length === 1) {
        const item = missingNumbers[0];
        missingLabel = item.omitted
          ? `${curr.prefix} ${item.num} (omitted in the Act)`
          : `${curr.prefix} ${item.num}`;
      } else if (missingNumbers.length <= 3) {
        missingLabel = missingNumbers
          .map((item) =>
            item.omitted
              ? `${curr.prefix} ${item.num} (omitted in the Act)`
              : `${curr.prefix} ${item.num}`
          )
          .join(", ");
      } else {
        const allOmitted = missingNumbers.every((m) => m.omitted);
        const range = `${curr.prefix}s ${missingNumbers[0].num}–${
          missingNumbers[missingNumbers.length - 1].num
        }`;
        missingLabel = allOmitted
          ? `${range} (omitted in the Act)`
          : range;
      }

      warnings.push({
        fromRef: curr.rawRef,
        toRef: next.rawRef,
        fromNum: curr.num,
        toNum: next.num,
        missingLabel,
      });
    }
  }

  return warnings;
}

export interface DocumentQualityWarnings {
  missingTocSections: {
    rawNum: string;
    heading: string;
    isOmitted: boolean;
  }[];
  shortChunks: {
    section_ref: string;
    charCount: number;
    preview: string;
  }[];
  headingMismatches: {
    section_ref: string;
    detectedHeading: string;
    tocHeading: string;
  }[];
  sequenceGaps: SectionGapWarning[];
}

/**
 * Computes comprehensive document quality warnings for the admin preview:
 * 1. Missing TOC sections: Any section listed in the Arrangement of Sections that has no corresponding chunk.
 * 2. Short chunks: Any chunk under 100 characters that is not marked omitted or repealed.
 * 3. Heading mismatches: Any detected section whose heading text differs from the TOC ground truth.
 * 4. Sequence gaps: Missing consecutive section numbers.
 */
export function computeDocumentQualityWarnings(
  chunks: ChunkDraft[],
  rawText?: string,
  docType?: string
): DocumentQualityWarnings {
  const sequenceGaps = detectSectionSequenceGaps(chunks, rawText);
  const tocMap = rawText ? extractTableOfContents(rawText, docType) : null;

  const missingTocSections: DocumentQualityWarnings["missingTocSections"] = [];
  const headingMismatches: DocumentQualityWarnings["headingMismatches"] = [];
  const shortChunks: DocumentQualityWarnings["shortChunks"] = [];

  // 1. Missing TOC sections (present in TOC but no chunk)
  if (tocMap && tocMap.size > 0) {
    for (const [rawNum, entry] of tocMap.entries()) {
      const found = chunks.some((c) => {
        const m = c.section_ref.match(
          /^(?:Section|Sec\.|Rule|Article|Art\.|Order)\s+(\d+[A-Za-z]?)\b/i
        );
        return m && m[1].toUpperCase() === rawNum.toUpperCase();
      });
      if (!found) {
        missingTocSections.push({
          rawNum: entry.rawNum,
          heading: cleanHeadingText(entry.heading),
          isOmitted: entry.isOmitted,
        });
      }
    }
  }

  // 2. Short chunks (< 100 characters and not marked omitted/repealed or a complete short statutory section)
  for (const chunk of chunks) {
    const text = chunk.content.trim();
    if (text.length < 100) {
      const isOmittedOrRepealed =
        /omitted|repealed/i.test(chunk.section_ref) ||
        /\[(?:omitted|repealed)\]|\b(?:omitted\s+by|repealed\s+by)\b/i.test(text);
      const isCompleteShortSection =
        text.length >= 60 &&
        /[—–]|--/.test(text) &&
        /[.?!]["')\]]*$/.test(text);
      if (!isOmittedOrRepealed && !isCompleteShortSection) {
        shortChunks.push({
          section_ref: chunk.section_ref,
          charCount: text.length,
          preview: text.replace(/\s+/g, " "),
        });
      }
    }
  }

  // 3. Heading mismatches
  if (tocMap && tocMap.size > 0) {
    const checkedRefs = new Set<string>();
    for (const chunk of chunks) {
      const m = chunk.section_ref.match(
        /^(?:Section|Sec\.|Rule|Article|Art\.|Order)\s+(\d+[A-Za-z]?)\b/i
      );
      if (!m) continue;
      const refKey = m[1].toUpperCase();
      if (checkedRefs.has(refKey)) continue;
      checkedRefs.add(refKey);

      const tocEntry = tocMap.get(refKey);
      if (tocEntry) {
        const contentLines = chunk.content
          .split("\n")
          .map((l) => l.trim())
          .filter((l) => l && !l.startsWith("[CHAPTER") && !l.startsWith("[PART"));
        const firstLine = contentLines[0] || "";

        const headingMatch =
          /^(?:\d+[ \t]*\[)?[ \t]*\d+[A-Za-z]?\.(?:[ \t]+(?:\d+[ \t]*(?=\[))?|[ \t]*(?=\d*[ \t]*\[)\d*[ \t]*)(.*?)(?:[—–]|--|(?:\.\s*-\s+)|(?:\.?\]?[ \t]*(?=\([0-9A-Za-z]+\)|$)))/.exec(
            firstLine
          );
        const detectedHeading = headingMatch ? headingMatch[1].trim() : firstLine;

        const isBothOmitted =
          (tocEntry.isOmitted || /\b(?:omitted|repealed)\b/i.test(tocEntry.heading)) &&
          (/\b(?:omitted|repealed)\b/i.test(chunk.section_ref) ||
            /\b(?:omitted|repealed)\b/i.test(chunk.content));

        if (!isBothOmitted && !headingsMatch(detectedHeading, tocEntry.heading)) {
          headingMismatches.push({
            section_ref: chunk.section_ref,
            detectedHeading: cleanHeadingText(detectedHeading).slice(0, 60),
            tocHeading: cleanHeadingText(tocEntry.heading).slice(0, 60),
          });
        }
      }
    }
  }

  return {
    missingTocSections,
    shortChunks,
    headingMismatches,
    sequenceGaps,
  };
}
