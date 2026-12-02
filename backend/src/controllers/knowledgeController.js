const ragService = require("../services/ragService");
const { sendSuccess, sendError } = require("../utils/responseUtils");

class KnowledgeController {
  /**
   * POST /api/knowledge/upload
   * Upload and index a warranty or return policy PDF for the authenticated user
   */
  async uploadDocument(req, res, next) {
    try {
      const uploadedFile =
        req.file || (req.files && req.files.length > 0 ? req.files[0] : null);

      if (!uploadedFile) {
        return sendError(res, "Please attach a PDF file in the 'file' field.", 400);
      }

      const documentType = (req.body?.documentType || "warranty").toLowerCase();
      if (!["warranty", "return"].includes(documentType)) {
        return sendError(
          res,
          "Field 'documentType' must be either 'warranty' or 'return'.",
          400
        );
      }

      const document = await ragService.ingestDocument({
        userId: req.userId,
        file: uploadedFile,
        documentType,
      });

      return sendSuccess(
        res,
        document,
        201,
        "Policy document uploaded and indexed successfully"
      );
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/knowledge/documents
   * Get all knowledge documents owned by the authenticated user
   */
  async getDocuments(req, res, next) {
    try {
      const documents = await ragService.listDocuments(req.userId);
      return sendSuccess(
        res,
        documents,
        200,
        `Retrieved ${documents.length} policy documents`
      );
    } catch (error) {
      next(error);
    }
  }

  /**
   * DELETE /api/knowledge/documents/:id
   * Delete a document and its vector chunks if owned by the authenticated user
   */
  async deleteDocument(req, res, next) {
    try {
      const result = await ragService.deleteDocument({
        userId: req.userId,
        documentId: req.params.id,
      });
      return sendSuccess(res, result, 200, "Document and associated chunks deleted successfully");
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/knowledge/chat
   * Ask a natural-language question grounded in the user's uploaded policy PDFs
   */
  async chat(req, res, next) {
    try {
      const { question, documentType, documentId } = req.body;
      const normalizedType =
        documentType && documentType !== "all" ? documentType : null;

      const response = await ragService.answerQuestion({
        userId: req.userId,
        question,
        documentType: normalizedType,
        documentId: documentId || null,
      });

      return sendSuccess(res, response, 200);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new KnowledgeController();
