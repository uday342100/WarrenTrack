const express = require("express");
const messageController = require("../controllers/messageController");

const router = express.Router();

// POST /api/messages/generate
router.post("/generate", messageController.generateMessage);

module.exports = router;
