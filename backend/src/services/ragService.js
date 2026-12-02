const geminiAI = require("../config/gemini");
const KnowledgeDocument = require("../models/KnowledgeDocument");
const DocumentChunk = require("../models/DocumentChunk");
const Purchase = require("../models/Purchase");
const pdfDocumentService = require("./pdfDocumentService");
const textChunkingService = require("./textChunkingService");
const embeddingService = require("./embeddingService");
const retrievalService = require("./retrievalService");
const imagekitService = require("./imagekitService");

const RAG_MODEL_CANDIDATES = [
  "gemini-3.5-flash-lite",
  "gemini-flash-lite-latest",
  "gemini-3-flash-preview",
];

class RagService {
  /**
   * Full Document Ingestion Pipeline:
   * PDF Validation -> Text Extraction -> Chunking -> Embeddings -> ImageKit (best-effort) -> MongoDB Atlas
   */
  async ingestDocument({ userId, file, documentType = "warranty" }) {
    pdfDocumentService.validatePdfFile(file);

    const normalizedType = ["warranty", "return"].includes(documentType)
      ? documentType
      : "warranty";

    const fileName = file.originalname || "policy-document.pdf";

    // 1. Extract per-page text from PDF buffer
    const { pageCount, pages } = await pdfDocumentService.extractPages(file.buffer);

    // 2. Chunk extracted pages while preserving page numbers
    const chunks = textChunkingService.chunkPages(pages);
    if (chunks.length === 0) {
      const err = new Error("Unable to generate text chunks from this PDF.");
      err.statusCode = 422;
      throw err;
    }

    // 3. Generate embeddings for all chunks
    const embeddings = await embeddingService.embedDocuments(chunks.map((c) => c.content));

    // 4. Best-effort PDF upload to ImageKit (does not block RAG ingestion if unconfigured or unsupported)
    let fileUrl = null;
    let imagekitFileId = null;
    try {
      const uploadRes = await imagekitService.uploadImage(
        file.buffer,
        fileName,
        `/knowledge/${userId}`
      );
      if (uploadRes?.success && uploadRes.url) {
        fileUrl = uploadRes.url;
        imagekitFileId = uploadRes.fileId || null;
      }
    } catch (uploadError) {
      console.warn("ImageKit PDF storage skipped:", uploadError.message);
    }

    // 5. Store KnowledgeDocument metadata + DocumentChunks atomically with rollback on failure
    const docRecord = await KnowledgeDocument.create({
      userId,
      fileName,
      documentType: normalizedType,
      fileSize: file.size || file.buffer.length,
      pageCount,
      chunkCount: chunks.length,
      fileUrl,
      imagekitFileId,
      status: "ready",
    });

    try {
      const chunkDocs = chunks.map((chunk, idx) => ({
        documentId: docRecord._id,
        userId,
        documentName: fileName,
        documentType: normalizedType,
        pageNumber: chunk.pageNumber,
        chunkIndex: chunk.chunkIndex,
        content: chunk.content,
        embedding: embeddings[idx],
      }));

      await DocumentChunk.insertMany(chunkDocs);
    } catch (err) {
      await KnowledgeDocument.findByIdAndDelete(docRecord._id).catch(() => {});
      if (imagekitFileId) {
        await imagekitService.deleteFile(imagekitFileId).catch(() => {});
      }
      throw err;
    }

    // Ensure Atlas Vector Search index exists in background
    retrievalService.ensureVectorIndex().catch(() => {});

    return docRecord;
  }

  /**
   * List all uploaded knowledge documents owned by the authenticated user
   */
  async listDocuments(userId) {
    return KnowledgeDocument.find({ userId })
      .sort({ createdAt: -1 })
      .lean();
  }

  /**
   * Delete a document owned by the authenticated user along with all associated chunks
   */
  async deleteDocument({ userId, documentId }) {
    const doc = await KnowledgeDocument.findOne({ _id: documentId, userId });
    if (!doc) {
      const err = new Error("Document not found or you do not have permission to delete it.");
      err.statusCode = 404;
      throw err;
    }

    await DocumentChunk.deleteMany({ documentId: doc._id, userId });

    if (doc.imagekitFileId) {
      await imagekitService.deleteFile(doc.imagekitFileId);
    }

    await KnowledgeDocument.deleteOne({ _id: doc._id, userId });
    return { id: doc._id, fileName: doc.fileName };
  }

  /**
   * Question Answering Pipeline:
   * Loads user's MongoDB purchases + Vector Search over user's PDFs -> Grounded point-wise Gemini answer
   */
  async answerQuestion({ userId, question, documentType = null, documentId = null }) {
    const cleanQuestion = (question || "").trim();
    if (!cleanQuestion) {
      const err = new Error("Question is required.");
      err.statusCode = 400;
      throw err;
    }

    const includePurchases = !documentId && (!documentType || documentType === "purchases");
    const includePdfs = documentType !== "purchases";

    // 1. Fetch user's saved purchases from MongoDB when applicable
    let purchases = [];
    if (includePurchases) {
      purchases = await Purchase.find({ userId })
        .sort({ purchaseDate: -1 })
        .lean();
    }

    // 2. Check user's uploaded PDFs when applicable
    let chunks = [];
    let docCount = 0;
    if (includePdfs) {
      const docQuery = { userId, status: "ready" };
      if (documentType && ["warranty", "return"].includes(documentType)) {
        docQuery.documentType = documentType;
      }
      if (documentId) {
        docQuery._id = documentId;
      }

      docCount = await KnowledgeDocument.countDocuments(docQuery);
      if (docCount > 0) {
        const queryEmbedding = await embeddingService.embedQuery(cleanQuestion);
        chunks = await retrievalService.searchRelevantChunks({
          userId,
          queryEmbedding,
          documentType,
          documentId,
          limit: 5,
        });
      }
    }

    // If neither purchases nor PDFs exist for this scope
    if (purchases.length === 0 && docCount === 0) {
      const emptyMsg =
        documentType === "purchases"
          ? "• You do not have any saved purchases in your account yet.\n• Add a purchase from the Dashboard or My Purchases page, then ask me anything about your orders, spend, returns, or warranties."
          : "• You do not have any saved purchases or uploaded policy PDFs matching this filter yet.\n• Add purchases or upload a warranty/return policy PDF so I can answer based on your actual data.";

      return {
        answer: emptyMsg,
        sources: [],
        retrievedCount: 0,
      };
    }

    if (purchases.length === 0 && (!chunks || chunks.length === 0)) {
      return {
        answer:
          "• I couldn't find relevant sections in your uploaded policy documents for that question.\n• Try rephrasing your question or uploading the complete policy PDF.",
        sources: [],
        retrievedCount: 0,
      };
    }

    // 3. Build deterministic MongoDB purchase context + PDF excerpts context
    const purchaseSummary =
      purchases.length > 0 ? this.buildPurchaseContext(purchases) : null;

    const pdfContext =
      chunks.length > 0
        ? chunks
            .map(
              (chunk, idx) =>
                `[PDF Source ${idx + 1}] Document: "${chunk.documentName}" (${chunk.documentType} policy) | Page ${chunk.pageNumber}\n${chunk.content}`
            )
            .join("\n\n---\n\n")
        : null;

    const promptSections = [];
    if (purchaseSummary) {
      promptSections.push(`SAVED PURCHASES IN MONGODB (Current Date: ${new Date().toISOString().split("T")[0]}):\n${purchaseSummary}`);
    }
    if (pdfContext) {
      promptSections.push(`UPLOADED POLICY PDF EXCERPTS:\n${pdfContext}`);
    }

    const prompt = `You are the WarranTrack AI Knowledge Assistant. Answer the user's question accurately using ONLY the provided user data (Saved Purchases in MongoDB and/or Uploaded Policy PDF Excerpts).

STRICT RULES:
1. ALWAYS respond in clear, well-structured **point-wise bullet points** (using "• " or "- " or numbered points).
2. Ground every fact strictly in the provided data below. Do NOT invent purchases, prices, dates, or policy rules.
3. For purchase questions (totals, counts, spending, deadlines, warranties, categories, stores), use the exact figures and dates from SAVED PURCHASES IN MONGODB.
4. For policy questions, cite the document name and page number inline (e.g., "(Source: Warranty_Policy.pdf, Page 2)"). When referencing saved purchases, cite "(Source: Saved Purchases)".
5. If the provided data does not contain the requested information, state clearly in a bullet point what is missing.

${promptSections.join("\n\n====================\n\n")}

USER QUESTION:
${cleanQuestion}`;

    const { text: answer, modelUsed } = await this.generateGroundedAnswer(
      prompt,
      chunks,
      purchases
    );

    // 4. Build deduplicated source references
    const sources = [];
    if (purchases.length > 0) {
      sources.push({
        documentId: "mongodb-purchases",
        documentName: `Saved Purchases (${purchases.length} record${purchases.length === 1 ? "" : "s"})`,
        documentType: "purchases",
        pageNumber: null,
        score: null,
        excerpt: `Aggregated from your ${purchases.length} personal purchase record${purchases.length === 1 ? "" : "s"} in MongoDB.`,
      });
    }

    const sourceMap = new Map();
    for (const chunk of chunks) {
      const key = `${chunk.documentId}_${chunk.pageNumber}`;
      if (!sourceMap.has(key)) {
        sourceMap.set(key, {
          documentId: chunk.documentId,
          documentName: chunk.documentName,
          documentType: chunk.documentType,
          pageNumber: chunk.pageNumber,
          score: typeof chunk.score === "number" ? Number(chunk.score.toFixed(3)) : null,
          excerpt:
            chunk.content.length > 220
              ? `${chunk.content.slice(0, 220).trim()}...`
              : chunk.content,
        });
      }
    }
    sources.push(...sourceMap.values());

    return {
      answer,
      sources,
      retrievedCount: chunks.length + (purchases.length > 0 ? 1 : 0),
      modelUsed,
    };
  }

  /**
   * Build exact deterministic purchase statistics and compact item list for LLM grounding
   */
  buildPurchaseContext(purchases) {
    const now = new Date();
    const totalsByCurrency = {};
    let activeReturns = 0;
    let closingSoon = 0;
    let activeWarranties = 0;
    let expiredCount = 0;

    for (const p of purchases) {
      const curr = (p.currency || "INR").toUpperCase();
      totalsByCurrency[curr] = (totalsByCurrency[curr] || 0) + (Number(p.price) || 0);

      const retDeadline = p.returnPolicy?.deadline ? new Date(p.returnPolicy.deadline) : null;
      const warExpiry = p.warranty?.expiryDate ? new Date(p.warranty.expiryDate) : null;

      if (p.returnPolicy?.eligible && retDeadline && retDeadline >= now) {
        activeReturns++;
      }
      if (p.status === "closing-soon") {
        closingSoon++;
      }
      if (p.warranty?.hasWarranty && warExpiry && warExpiry >= now) {
        activeWarranties++;
      }
      if (p.status === "expired") {
        expiredCount++;
      }
    }

    const spendSummary = Object.entries(totalsByCurrency)
      .map(([curr, sum]) => `${curr} ${sum.toFixed(2)}`)
      .join(", ");

    const fmtDate = (d) => (d ? new Date(d).toISOString().split("T")[0] : "N/A");

    // Cap detailed rows at 40 to keep prompt size within free-tier token limits
    const itemsList = purchases.slice(0, 40).map((p, i) => {
      return `${i + 1}. Product: "${p.productName}" | Category: ${p.category || "general"} | Platform: ${p.platform || "N/A"} | Seller: ${p.seller || "N/A"} | Price: ${p.currency || "INR"} ${p.price || 0} | Order ID: ${p.orderId || "N/A"} | Purchase Date: ${fmtDate(p.purchaseDate)} | Delivery Date: ${fmtDate(p.deliveryDate)} | Return Eligible: ${p.returnPolicy?.eligible ? "Yes" : "No"} (Deadline: ${fmtDate(p.returnPolicy?.deadline)}) | Warranty: ${p.warranty?.hasWarranty ? `${p.warranty.durationMonths || 12} months (Expires: ${fmtDate(p.warranty?.expiryDate)})` : "No"} | Status: ${p.status}`;
    });

    const truncationNote =
      purchases.length > 40
        ? `\n(Showing latest 40 of ${purchases.length} purchases; aggregate totals above reflect all ${purchases.length} purchases.)`
        : "";

    return `Summary Statistics:
- Total Purchases: ${purchases.length}
- Total Spend: ${spendSummary || "0"}
- Active Return Windows: ${activeReturns}
- Closing Soon: ${closingSoon}
- Active Warranties: ${activeWarranties}
- Expired Items: ${expiredCount}

Purchase Records:
${itemsList.join("\n")}${truncationNote}`;
  }

  async generateGroundedAnswer(prompt, chunks, purchases) {
    if (!geminiAI) {
      return {
        text: this.buildFallbackAnswer(chunks, purchases),
        modelUsed: "extractive-fallback",
      };
    }

    for (const modelName of RAG_MODEL_CANDIDATES) {
      try {
        const model = geminiAI.getGenerativeModel({ model: modelName });
        const result = await model.generateContent(prompt);
        const text = result?.response?.text()?.trim();
        if (text) {
          return { text, modelUsed: modelName };
        }
      } catch (error) {
        console.warn(`RAG Gemini model ${modelName} warning:`, error.message);
      }
    }

    // Extractive fallback if Gemini generation quota is temporarily exhausted
    return {
      text: this.buildFallbackAnswer(chunks, purchases),
      modelUsed: "extractive-fallback",
    };
  }

  buildFallbackAnswer(chunks, purchases = []) {
    const points = [];
    if (purchases.length > 0) {
      points.push(`• **Saved Purchases:** You currently have **${purchases.length}** saved purchase(s) in MongoDB.`);
    }
    for (const c of chunks.slice(0, 3)) {
      points.push(`• **${c.documentName} (Page ${c.pageNumber}):** ${c.content}`);
    }
    return points.join("\n\n");
  }
}

module.exports = new RagService();
