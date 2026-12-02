const mongoose = require("mongoose");
const { sendError } = require("../utils/responseUtils");

/**
 * Validates whether request parameter is a valid Mongoose ObjectId
 */
function validateObjectId(paramName = "id") {
  return (req, res, next) => {
    const id = req.params[paramName];
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return sendError(res, `Invalid ID format: '${id}'`, 400);
    }
    next();
  };
}

/**
 * Validates text extraction request body
 */
function validateTextExtraction(req, res, next) {
  if (!req.body) {
    return sendError(res, "Request body is missing. Ensure header 'Content-Type: application/json' is set.", 400);
  }
  const { text } = req.body;
  if (!text || typeof text !== "string" || text.trim().length === 0) {
    return sendError(res, "Field 'text' is required and must be a non-empty string", 400);
  }
  next();
}

/**
 * Validates purchase creation request body
 */
function validatePurchaseInput(req, res, next) {
  if (!req.body) {
    return sendError(res, "Request body is missing. Ensure header 'Content-Type: application/json' is set.", 400);
  }
  const { productName } = req.body;
  if (!productName || typeof productName !== "string" || productName.trim().length === 0) {
    return sendError(res, "Field 'productName' is required", 400);
  }
  next();
}

/**
 * Validates AI Knowledge Assistant chat request body
 */
function validateKnowledgeChat(req, res, next) {
  if (!req.body) {
    return sendError(res, "Request body is missing. Ensure header 'Content-Type: application/json' is set.", 400);
  }
  const { question, documentId, documentType } = req.body;
  if (!question || typeof question !== "string" || question.trim().length === 0) {
    return sendError(res, "Field 'question' is required and must be a non-empty string", 400);
  }
  if (question.trim().length > 1000) {
    return sendError(res, "Question must not exceed 1000 characters", 400);
  }
  if (documentId && !mongoose.Types.ObjectId.isValid(documentId)) {
    return sendError(res, `Invalid documentId format: '${documentId}'`, 400);
  }
  if (documentType && !["warranty", "return", "purchases", "all"].includes(documentType)) {
    return sendError(res, "Field 'documentType' must be 'warranty', 'return', 'purchases', or 'all'", 400);
  }
  next();
}

module.exports = {
  validateObjectId,
  validateTextExtraction,
  validatePurchaseInput,
  validateKnowledgeChat,
};

