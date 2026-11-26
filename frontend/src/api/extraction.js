import apiClient from "./client";

export const extractionApi = {
  /**
   * POST /api/extract/text
   * Extract purchase info from raw email / order confirmation text using Gemini
   */
  async extractFromText(text) {
    const res = await apiClient.post("/extract/text", { text });
    return res.data;
  },

  /**
   * POST /api/extract/receipt
   * Extract purchase info from a receipt image file (via multer field 'receipt') or image URL
   */
  async extractFromReceipt(fileOrUrl) {
    if (fileOrUrl instanceof File || fileOrUrl instanceof Blob) {
      const formData = new FormData();
      formData.append("receipt", fileOrUrl);

      // Let browser/axios set the multipart/form-data boundary automatically
      const res = await apiClient.post("/extract/receipt", formData, {
        headers: {
          "Content-Type": undefined,
        },
      });
      return res.data;
    } else if (typeof fileOrUrl === "string") {
      const res = await apiClient.post("/extract/receipt", { imageUrl: fileOrUrl });
      return res.data;
    }

    throw new Error("Invalid receipt input. Please provide a File or image URL.");
  },
};
