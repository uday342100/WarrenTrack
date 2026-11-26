const express = require("express");
const uploadController = require("../controllers/uploadController");

const router = express.Router();

// GET /api/upload/auth
router.get("/auth", uploadController.getAuth);

module.exports = router;
