const mongoose = require("mongoose");
const DocumentChunk = require("../models/DocumentChunk");
const { EMBEDDING_DIMENSIONS } = require("./embeddingService");

const VECTOR_INDEX_NAME = "knowledge_vector_index";

class RetrievalService {
  constructor() {
    this.indexEnsured = false;
  }

  /**
   * Idempotently ensure the MongoDB Atlas Vector Search index exists on documentchunks.
   */
  async ensureVectorIndex() {
    if (this.indexEnsured) return true;

    try {
      const collection = DocumentChunk.collection;
      // Ensure underlying collection exists before listing/creating search indexes
      const existingCollections = await mongoose.connection.db
        .listCollections({ name: collection.collectionName })
        .toArray();
      if (existingCollections.length === 0) {
        await mongoose.connection.db.createCollection(collection.collectionName).catch(() => {});
      }

      const existingIndexes = await collection.listSearchIndexes(VECTOR_INDEX_NAME).toArray();
      if (existingIndexes.length === 0) {
        await collection.createSearchIndex({
          name: VECTOR_INDEX_NAME,
          type: "vectorSearch",
          definition: {
            fields: [
              {
                type: "vector",
                path: "embedding",
                numDimensions: EMBEDDING_DIMENSIONS,
                similarity: "cosine",
              },
              {
                type: "filter",
                path: "userId",
              },
              {
                type: "filter",
                path: "documentType",
              },
            ],
          },
        });
        console.log(`Created MongoDB Atlas Vector Search index: ${VECTOR_INDEX_NAME}`);
      }

      this.indexEnsured = true;
      return true;
    } catch (error) {
      console.warn("Atlas Vector Search index check/create warning:", error.message);
      return false;
    }
  }

  /**
   * Retrieve top-K relevant document chunks for a specific authenticated user.
   * Uses MongoDB Atlas $vectorSearch pre-filtered by userId, with an owner-scoped
   * cosine-similarity fallback if the Atlas index is still syncing.
   */
  async searchRelevantChunks({ userId, queryEmbedding, documentType = null, documentId = null, limit = 5 }) {
    if (!userId) {
      throw new Error("Authenticated userId is required for vector retrieval.");
    }

    await this.ensureVectorIndex();

    const filter = { userId };
    if (documentType && ["warranty", "return"].includes(documentType)) {
      filter.documentType = documentType;
    }

    // Attempt MongoDB Atlas $vectorSearch first
    try {
      const pipeline = [
        {
          $vectorSearch: {
            index: VECTOR_INDEX_NAME,
            path: "embedding",
            queryVector: queryEmbedding,
            numCandidates: Math.max(limit * 15, 60),
            limit: documentId ? Math.max(limit * 4, 20) : limit,
            filter,
          },
        },
        {
          $project: {
            documentId: 1,
            userId: 1,
            documentName: 1,
            documentType: 1,
            pageNumber: 1,
            chunkIndex: 1,
            content: 1,
            score: { $meta: "vectorSearchScore" },
          },
        },
      ];

      if (documentId) {
        pipeline.push({
          $match: {
            documentId: new mongoose.Types.ObjectId(documentId),
          },
        });
        pipeline.push({ $limit: limit });
      }

      const results = await DocumentChunk.aggregate(pipeline);
      if (results.length > 0) {
        return results;
      }
    } catch (error) {
      console.warn("Atlas $vectorSearch fallback triggered:", error.message);
    }

    // Fallback when Atlas Vector Search index is still building (INITIAL_SYNC)
    return this.cosineSimilarityFallback({
      userId,
      queryEmbedding,
      documentType,
      documentId,
      limit,
    });
  }

  async cosineSimilarityFallback({ userId, queryEmbedding, documentType, documentId, limit }) {
    const query = { userId };
    if (documentType && ["warranty", "return"].includes(documentType)) {
      query.documentType = documentType;
    }
    if (documentId) {
      query.documentId = new mongoose.Types.ObjectId(documentId);
    }

    const candidates = await DocumentChunk.find(query)
      .select("documentId userId documentName documentType pageNumber chunkIndex content embedding")
      .lean();

    if (candidates.length === 0) {
      return [];
    }

    return candidates
      .map((chunk) => ({
        _id: chunk._id,
        documentId: chunk.documentId,
        userId: chunk.userId,
        documentName: chunk.documentName,
        documentType: chunk.documentType,
        pageNumber: chunk.pageNumber,
        chunkIndex: chunk.chunkIndex,
        content: chunk.content,
        score: this.cosineSimilarity(queryEmbedding, chunk.embedding),
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);
  }

  cosineSimilarity(a, b) {
    if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length || a.length === 0) {
      return 0;
    }
    let dot = 0;
    let normA = 0;
    let normB = 0;
    for (let i = 0; i < a.length; i++) {
      dot += a[i] * b[i];
      normA += a[i] * a[i];
      normB += b[i] * b[i];
    }
    const denom = Math.sqrt(normA) * Math.sqrt(normB);
    return denom === 0 ? 0 : dot / denom;
  }
}

module.exports = new RetrievalService();
module.exports.VECTOR_INDEX_NAME = VECTOR_INDEX_NAME;
