import type { ChunkDraft } from "@/types/admin";

/**
 * Splits text into chunks by legal headings (Section, Article, Rule, Order, Schedule),
 * or falls back to word-based chunks of ~600-800 words with a small overlap.
 */
export function splitIntoChunks(rawText: string): ChunkDraft[] {
  const text = rawText
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .trim();

  if (!text) return [];

  // Regex to detect section/article/rule headings at the start of a line
  // Examples:
  // "Section 3", "Section 3(p)", "Sec. 3A", "Article 15", "Rule 7", "Rule 12(1)", "Order XI", "Schedule 1"
  const globalHeadingRegex =
    /(?:^|\n)((?:Section|Sec\.|Article|Art\.|Rule|Order|Schedule|Chapter)\s+[0-9A-Za-z]+(?:\([0-9A-Za-z]+\))*[A-Za-z]?)(?:[\.\:\s\-\n]|$)/gi;

  const matches: { index: number; label: string }[] = [];
  let m: RegExpExecArray | null;

  while ((m = globalHeadingRegex.exec(text)) !== null) {
    const fullMatch = m[0];
    const label = m[1].trim();
    // Offset to the actual heading start (skipping leading newline if present)
    const offset = fullMatch.startsWith("\n") ? 1 : 0;
    matches.push({
      index: m.index + offset,
      label,
    });
  }

  // If at least 2 distinct headings are detected, we use heading-based segmentation
  if (matches.length >= 2) {
    const chunks: ChunkDraft[] = [];

    // Check if there is preamble content before the first heading
    if (matches[0].index > 0) {
      const preambleText = text.slice(0, matches[0].index).trim();
      if (preambleText.length > 50) {
        chunks.push(
          ...subdivideIfTooLong(preambleText, "Preamble & Preliminary")
        );
      }
    }

    for (let i = 0; i < matches.length; i++) {
      const current = matches[i];
      const nextIndex = i + 1 < matches.length ? matches[i + 1].index : text.length;
      const sectionContent = text.slice(current.index, nextIndex).trim();

      if (sectionContent) {
        chunks.push(...subdivideIfTooLong(sectionContent, current.label));
      }
    }

    if (chunks.length > 0) {
      return chunks;
    }
  }

  // Fallback: Word-based splitting (~650 words per chunk with ~60 words overlap)
  return splitByWordsWithOverlap(text, 650, 60);
}

/**
 * If a single section is too long (> 900 words), subdivides it into smaller chunks
 * with overlap to ensure comprehensive embedding quality.
 */
function subdivideIfTooLong(content: string, baseHeading: string): ChunkDraft[] {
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
      // Don't create an orphaned tiny tail chunk
      break;
    }
    subChunks.push({
      section_ref: `${baseHeading} (Part ${part})`,
      content: chunkWords.join(" "),
    });
    part++;
  }

  return subChunks;
}

/**
 * Word-based fallback chunker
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

    // Try to detect any heading in the first line of the chunk
    const chunkText = chunkWords.join(" ");
    const firstLine = chunkText.split("\n")[0].trim().slice(0, 60);
    const hasHeading = /^(Section|Article|Rule|Order|Schedule|Chapter)\s+/i.test(firstLine);
    const section_ref = hasHeading ? firstLine : `Part ${part}`;

    chunks.push({
      section_ref,
      content: chunkText,
    });
    part++;
  }

  return chunks;
}
