const mongoose = require("mongoose");

const knowledgeDocumentSchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      required: [true, "Owner userId is required"],
      index: true,
    },
    fileName: {
      type: String,
      required: [true, "File name is required"],
      trim: true,
    },
    documentType: {
      type: String,
      enum: ["warranty", "return"],
      required: [true, "Document type is required"],
      default: "warranty",
    },
    fileSize: {
      type: Number,
      required: true,
      min: 1,
    },
    pageCount: {
      type: Number,
      default: 1,
      min: 1,
    },
    chunkCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    fileUrl: {
      type: String,
      default: null,
    },
    imagekitFileId: {
      type: String,
      default: null,
    },
    status: {
      type: String,
      enum: ["processing", "ready", "failed"],
      default: "ready",
    },
  },
  {
    timestamps: true,
  }
);

knowledgeDocumentSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model("KnowledgeDocument", knowledgeDocumentSchema);
