const Purchase = require("../models/Purchase");
const deadlineService = require("../services/deadlineService");
const { sendSuccess, sendError } = require("../utils/responseUtils");

class PurchaseController {
  /**
   * POST /api/purchases
   * Create new purchase record and save it into mongodb
   */
  async createPurchase(req, res, next) {
    try {
      const payload = req.body;

      const deadlineDetails = deadlineService.calculateDeadlines(payload);

      const purchaseData = {
        ...payload,
        userId: req.userId,
        returnPolicy: {
          ...(payload.returnPolicy || {}),
          ...deadlineDetails.returnPolicy,
        },
        warranty: {
          ...(payload.warranty || {}),
          ...deadlineDetails.warranty,
        },
        status: deadlineDetails.status,
      };

      const purchase = await Purchase.create(purchaseData);
      return sendSuccess(res, purchase, 201, "Purchase created successfully");
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/purchases
   * Get all purchases for the authenticated user sorted by urgency and purchase date
   */
  async getAllPurchases(req, res, next) {
    try {
      const purchases = await Purchase.find({ userId: req.userId }).sort({
        "returnPolicy.deadline": 1,
        purchaseDate: -1,
      });
      return sendSuccess(res, purchases, 200, `Retrieved ${purchases.length} purchases`);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/purchases/:id
   * Get single purchase by ID owned by the authenticated user
   */
  async getPurchaseById(req, res, next) {
    try {
      const { id } = req.params;
      const purchase = await Purchase.findOne({ _id: id, userId: req.userId });
      if (!purchase) {
        return sendError(res, `Purchase with ID '${id}' not found`, 404);
      }
      return sendSuccess(res, purchase, 200);
    } catch (error) {
      next(error);
    }
  }

  /**
   * PUT /api/purchases/:id
   * Update purchase details and recalculate deadlines (owner-verified)
   */
  async updatePurchase(req, res, next) {
    try {
      const { id } = req.params;
      const updates = { ...req.body };
      delete updates.userId;

      const existing = await Purchase.findOne({ _id: id, userId: req.userId });
      if (!existing) {
        return sendError(res, `Purchase with ID '${id}' not found`, 404);
      }

      const mergedData = {
        ...existing.toObject(),
        ...updates,
      };

      const deadlineDetails = deadlineService.calculateDeadlines(mergedData);

      const finalUpdate = {
        ...updates,
        userId: req.userId,
        returnPolicy: {
          ...(mergedData.returnPolicy || {}),
          ...deadlineDetails.returnPolicy,
        },
        warranty: {
          ...(mergedData.warranty || {}),
          ...deadlineDetails.warranty,
        },
        status: deadlineDetails.status,
      };

      const updatedPurchase = await Purchase.findOneAndUpdate(
        { _id: id, userId: req.userId },
        finalUpdate,
        {
          new: true,
          runValidators: true,
        }
      );
      return sendSuccess(res, updatedPurchase, 200, "Purchase updated successfully");
    } catch (error) {
      next(error);
    }
  }

  /**
   * DELETE /api/purchases/:id
   * Delete purchase record (owner-verified)
   */
  async deletePurchase(req, res, next) {
    try {
      const { id } = req.params;
      const deleted = await Purchase.findOneAndDelete({ _id: id, userId: req.userId });
      if (!deleted) {
        return sendError(res, `Purchase with ID '${id}' not found`, 404);
      }
      return sendSuccess(res, { id }, 200, "Purchase deleted successfully");
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/purchases/:id/recalculate
   * Recalculate policy & deadline rules for an existing purchase (owner-verified)
   */
  async recalculatePurchase(req, res, next) {
    try {
      const { id } = req.params;

      const purchase = await Purchase.findOne({ _id: id, userId: req.userId });
      if (!purchase) {
        return sendError(res, `Purchase with ID '${id}' not found`, 404);
      }

      const rawObj = purchase.toObject();
      const deadlineDetails = deadlineService.calculateDeadlines(rawObj);

      const updatedFields = {
        returnPolicy: deadlineDetails.returnPolicy,
        warranty: deadlineDetails.warranty,
        status: deadlineDetails.status,
      };

      const updated = await Purchase.findOneAndUpdate(
        { _id: id, userId: req.userId },
        updatedFields,
        { new: true }
      );
      return sendSuccess(res, updated, 200, "Deadlines recalculated successfully");
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new PurchaseController();




