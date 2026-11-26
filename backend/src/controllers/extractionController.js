const extractionService = require("../services/extractionService");
const imagekitService = require("../services/imagekitService");
const { sendSuccess, sendError } = require("../utils/responseUtils");

class ExtractionController {
  /**
   * POST /api/extract/text
   * Extract purchase info from confirmation text
   */
  async extractText(req, res, next) {
    try {
      const { text } = req.body;
      const extractedData = await extractionService.extractFromText(text);
      return sendSuccess(res, extractedData, 200, "Text purchase info extracted successfully");
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/extract/receipt
   * Extract purchase info from receipt image (URL or uploaded file)
   */
  async extractReceipt(req, res, next) {
    try {
      const body = req.body || {};
      let imageUrl = body.imageUrl || body.url;

      // If file uploaded via multer middleware
      const uploadedFile = req.file || (req.files && req.files.length > 0 ? req.files[0] : null);

      if (uploadedFile) {
        const uploadResult = await imagekitService.uploadImage(
          uploadedFile.buffer,
          uploadedFile.originalname || "receipt.jpg"
        );
        if (uploadResult.url) {
          imageUrl = uploadResult.url;
        }
      }

      if (!imageUrl && !uploadedFile) {
        return sendError(
          res,
          "Please provide 'imageUrl' in body or upload a receipt file in 'receipt' field",
          400
        );
      }

      const extractedData = await extractionService.extractFromReceipt(imageUrl);
      if (imageUrl) {
        extractedData.receiptUrl = imageUrl;
      }

      return sendSuccess(res, extractedData, 200, "Receipt purchase info extracted successfully");
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new ExtractionController();

