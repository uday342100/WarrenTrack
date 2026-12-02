const express = require("express");
const messageController = require("../controllers/messageController");
const { requireClerkAuth } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(requireClerkAuth);

// POST /api/messages/generate
router.post("/generate", messageController.generateMessage);

module.exports = router;
