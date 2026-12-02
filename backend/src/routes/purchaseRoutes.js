const express = require("express");
const purchaseController = require("../controllers/purchaseController");
const { requireClerkAuth } = require("../middleware/authMiddleware");
const { validateObjectId, validatePurchaseInput } = require("../middleware/validationMiddleware");

const router = express.Router();

// Verify Clerk authentication for all purchase routes
router.use(requireClerkAuth);

// POST /api/purchases - Create purchase
router.post("/", validatePurchaseInput, purchaseController.createPurchase);

// GET /api/purchases - Get all purchases
router.get("/", purchaseController.getAllPurchases);

// GET /api/purchases/:id - Get single purchase
router.get("/:id", validateObjectId("id"), purchaseController.getPurchaseById);

// PUT /api/purchases/:id - Update purchase
router.put("/:id", validateObjectId("id"), purchaseController.updatePurchase);

// DELETE /api/purchases/:id - Delete purchase
router.delete("/:id", validateObjectId("id"), purchaseController.deletePurchase);

// POST /api/purchases/:id/recalculate - Recalculate deadlines
router.post("/:id/recalculate", validateObjectId("id"), purchaseController.recalculatePurchase);

module.exports = router;
