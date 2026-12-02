const mongoose = require("mongoose");

const purchaseSchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      required: [true, "Owner userId is required"],
      index: true,
    },
    productName: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
    },
    category: {
      type: String,
      trim: true,
      default: "general",
    },
    platform: {
      type: String,
      trim: true,
      default: "Unknown Platform",
    },
    seller: {
      type: String,
      trim: true,
      default: null,
    },
    purchaseDate: {
      type: Date,
      required: [true, "Purchase date is required"],
      default: Date.now,
    },
    deliveryDate: {
      type: Date,
      default: null,
    },
    price: {
      type: Number,
      default: 0,
    },
    currency: {
      type: String,
      default: "INR",
      uppercase: true,
    },
    orderId: {
      type: String,
      trim: true,
      default: null,
    },
    receiptUrl: {
      type: String,
      default: null,
    },
    returnPolicy: {
      eligible: { type: Boolean, default: true },
      days: { type: Number, default: 7 },
      deadline: { type: Date, default: null },
      source: { type: String, default: "Store Policy" },
      confidence: { type: Number, default: 0.8 },
    },
    warranty: {
      hasWarranty: { type: Boolean, default: true },
      durationMonths: { type: Number, default: 12 },
      expiryDate: { type: Date, default: null },
      source: { type: String, default: "Manufacturer Warranty" },
      confidence: { type: Number, default: 0.8 },
    },
    status: {
      type: String,
      enum: ["closing-soon", "under-warranty", "expired", "active"],
      default: "active",
    },
  },
  {
    timestamps: true,
  }
);

// Index for sorting by return deadline and purchase date scoped by owner
purchaseSchema.index({ userId: 1, "returnPolicy.deadline": 1, purchaseDate: -1 });
purchaseSchema.index({ "returnPolicy.deadline": 1 });
purchaseSchema.index({ purchaseDate: -1 });

module.exports = mongoose.model("Purchase", purchaseSchema);
