const { PDFParse } = require("pdf-parse");

const MAX_PDF_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB limit for free-tier memory safety
const MAX_PDF_PAGES = 50;

class PdfDocumentService {
  /**
   * Validate uploaded file is a genuine PDF within allowed size limits
   */
  validatePdfFile(file) {
    if (!file || !file.buffer) {
      const err = new Error("PDF file is required.");
      err.statusCode = 400;
      throw err;
    }

    const fileName = (file.originalname || "").toLowerCase();
    const mimeType = (file.mimetype || "").toLowerCase();
    const isPdfExt = fileName.endsWith(".pdf");
    const isPdfMime = mimeType === "application/pdf" || mimeType === "application/x-pdf";

    if (!isPdfExt && !isPdfMime) {
      const err = new Error("Only PDF files are supported.");
      err.statusCode = 400;
      throw err;
    }

    if (file.size > MAX_PDF_SIZE_BYTES || file.buffer.length > MAX_PDF_SIZE_BYTES) {
      const err = new Error("PDF file size must not exceed 5 MB.");
      err.statusCode = 400;
      throw err;
    }

    // Check PDF magic bytes (%PDF-)
    const header = file.buffer.subarray(0, 5).toString("ascii");
    if (header !== "%PDF-") {
      const err = new Error("Invalid PDF file. File contents do not match PDF format.");
      err.statusCode = 400;
      throw err;
    }
  }

  /**
   * Extract normalized text per page from a PDF buffer
   * @param {Buffer} buffer
   * @returns {Promise<{ pageCount: number, pages: Array<{ pageNumber: number, text: string }> }>}
   */
  async extractPages(buffer) {
    const parser = new PDFParse({ data: buffer });
    try {
      const result = await parser.getText();
      const totalPages = result?.total || result?.pages?.length || 0;

      if (totalPages > MAX_PDF_PAGES) {
        const err = new Error(`PDF has ${totalPages} pages. Maximum allowed is ${MAX_PDF_PAGES} pages.`);
        err.statusCode = 400;
        throw err;
      }

      const pages = (result?.pages || [])
        .map((page) => ({
          pageNumber: Number(page.num) || 1,
          text: this.normalizeText(page.text || ""),
        }))
        .filter((page) => page.text.length > 0);

      if (pages.length === 0) {
        const err = new Error(
          "No readable text was found in this PDF. Please upload a text-based PDF rather than a scanned image-only document."
        );
        err.statusCode = 422;
        throw err;
      }

      return {
        pageCount: totalPages || pages.length,
        pages,
      };
    } catch (error) {
      if (error.statusCode) throw error;
      const err = new Error(`Failed to parse PDF document: ${error.message}`);
      err.statusCode = 422;
      throw err;
    } finally {
      await parser.destroy().catch(() => {});
    }
  }

  normalizeText(text) {
    return text
      .replace(/\r\n/g, "\n")
      .replace(/[ \t]+/g, " ")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
  }
}

module.exports = new PdfDocumentService();
module.exports.MAX_PDF_SIZE_BYTES = MAX_PDF_SIZE_BYTES;
module.exports.MAX_PDF_PAGES = MAX_PDF_PAGES;
