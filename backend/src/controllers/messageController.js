const messageService = require("../services/messageService");
const Purchase = require("../models/Purchase");
const { sendSuccess, sendError } = require("../utils/responseUtils");
const mongoose = require("mongoose");

class MessageController {
  /**
   * POST /api/messages/generate
   * Generate formal return request, warranty claim, or support message for a purchase
   */
  async generateMessage(req, res, next) {
    try {
      const { purchaseId, purchase: inlinePurchase, type = "return" } = req.body || {};

      let targetPurchase = inlinePurchase;

      if (!targetPurchase && purchaseId) {
        if (mongoose.connection.readyState === 1 && mongoose.Types.ObjectId.isValid(purchaseId)) {
          targetPurchase = await Purchase.findOne({ _id: purchaseId, userId: req.userId });
        }
      }

      if (!targetPurchase) {
        return sendError(
          res,
          "Please provide a valid 'purchaseId' or complete 'purchase' object in the request body",
          400
        );
      }

      const generated = await messageService.generateMessage(targetPurchase, type);
      return sendSuccess(res, generated, 200, "Message generated successfully");
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new MessageController();
