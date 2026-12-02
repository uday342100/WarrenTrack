const express = require("express");
const multer = require("multer");
const knowledgeController = require("../controllers/knowledgeController");
const { requireClerkAuth } = require("../middleware/authMiddleware");
const { validateObjectId, validateKnowledgeChat } = require("../middleware/validationMiddleware");
const { MAX_PDF_SIZE_BYTES } = require("../services/pdfDocumentService");

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_PDF_SIZE_BYTES,
    files: 1,
  },
});

// Enforce Clerk authentication for all AI Knowledge Assistant endpoints
router.use(requireClerkAuth);

// POST /api/knowledge/upload
router.post("/upload", upload.any(), knowledgeController.uploadDocument);

// GET /api/knowledge/documents
router.get("/documents", knowledgeController.getDocuments);

// DELETE /api/knowledge/documents/:id
router.delete("/documents/:id", validateObjectId("id"), knowledgeController.deleteDocument);

// POST /api/knowledge/chat
router.post("/chat", validateKnowledgeChat, knowledgeController.chat);

module.exports = router;
