const DEFAULT_CHUNK_SIZE = 850;
const DEFAULT_CHUNK_OVERLAP = 150;
const MAX_CHUNKS_PER_DOCUMENT = 150;

class TextChunkingService {
  /**
   * Split extracted PDF pages into overlapping chunks while preserving page numbers.
   * @param {Array<{ pageNumber: number, text: string }>} pages
   * @param {{ chunkSize?: number, chunkOverlap?: number, maxChunks?: number }} options
   * @returns {Array<{ pageNumber: number, chunkIndex: number, content: string }>}
   */
  chunkPages(pages, options = {}) {
    const chunkSize = options.chunkSize || DEFAULT_CHUNK_SIZE;
    const chunkOverlap = options.chunkOverlap || DEFAULT_CHUNK_OVERLAP;
    const maxChunks = options.maxChunks || MAX_CHUNKS_PER_DOCUMENT;

    const chunks = [];
    let chunkIndex = 0;

    for (const page of pages) {
      const pageChunks = this.splitText(page.text, chunkSize, chunkOverlap);

      for (const content of pageChunks) {
        if (chunks.length >= maxChunks) {
          return chunks;
        }
        chunks.push({
          pageNumber: page.pageNumber,
          chunkIndex: chunkIndex++,
          content,
        });
      }
    }

    return chunks;
  }

  /**
   * Split a single string into chunks preferring paragraph or sentence boundaries.
   */
  splitText(text, chunkSize, chunkOverlap) {
    const cleaned = (text || "").trim();
    if (!cleaned) return [];
    if (cleaned.length <= chunkSize) return [cleaned];

    const result = [];
    let start = 0;

    while (start < cleaned.length) {
      let end = Math.min(start + chunkSize, cleaned.length);

      if (end < cleaned.length) {
        const slice = cleaned.slice(start, end);
        // Prefer breaking on paragraph, sentence end, or whitespace
        const breakCandidates = [
          slice.lastIndexOf("\n\n"),
          slice.lastIndexOf(". "),
          slice.lastIndexOf("? "),
          slice.lastIndexOf("! "),
          slice.lastIndexOf("\n"),
          slice.lastIndexOf(" "),
        ];
        const minSplitPoint = Math.floor(chunkSize * 0.5);
        const bestBreak = breakCandidates.find((idx) => idx >= minSplitPoint);
        if (bestBreak !== undefined && bestBreak > 0) {
          end = start + bestBreak + 1;
        }
      }

      const chunk = cleaned.slice(start, end).trim();
      if (chunk.length > 0) {
        result.push(chunk);
      }

      if (end >= cleaned.length) break;

      const nextStart = Math.max(end - chunkOverlap, start + 1);
      start = nextStart;
    }

    return result;
  }
}

module.exports = new TextChunkingService();
