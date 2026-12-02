const express = require("express");
const uploadController = require("../controllers/uploadController");
const { requireClerkAuth } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(requireClerkAuth);

// GET /api/upload/auth
router.get("/auth", uploadController.getAuth);

module.exports = router;
