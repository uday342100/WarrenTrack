const express = require("express");
const multer = require("multer");
const extractionController = require("../controllers/extractionController");
const { requireClerkAuth } = require("../middleware/authMiddleware");
const { validateTextExtraction } = require("../middleware/validationMiddleware");

const router = express.Router();

router.use(requireClerkAuth);

// Memory storage for multer file upload
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
});

// POST /api/extract/text
router.post("/text", validateTextExtraction, extractionController.extractText);

// POST /api/extract/receipt (expects file field 'receipt', also accepts any file field)
router.post("/receipt", upload.any(), extractionController.extractReceipt);

module.exports = router;
