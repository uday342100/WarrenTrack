const EMBEDDING_MODEL = "gemini-embedding-001";
const EMBEDDING_DIMENSIONS = 768;
const BATCH_SIZE = 25;
const GEMINI_API_BASE = "https://generativelanguage.googleapis.com/v1beta/models";

class EmbeddingService {
  getApiKey() {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "your_gemini_api_key_here") {
      const err = new Error("GEMINI_API_KEY is not configured in backend environment variables.");
      err.statusCode = 503;
      throw err;
    }
    return apiKey;
  }

  /**
   * Generate a 768-dimensional embedding for a single user search query.
   */
  async embedQuery(text) {
    const apiKey = this.getApiKey();
    const url = `${GEMINI_API_BASE}/${EMBEDDING_MODEL}:embedContent?key=${apiKey}`;

    const data = await this.fetchWithRetry(url, {
      model: `models/${EMBEDDING_MODEL}`,
      content: { parts: [{ text }] },
      taskType: "RETRIEVAL_QUERY",
      outputDimensionality: EMBEDDING_DIMENSIONS,
    });

    if (!data?.embedding?.values) {
      throw new Error("Gemini embedding API returned an empty query embedding.");
    }

    return data.embedding.values;
  }

  /**
   * Generate 768-dimensional embeddings for document chunks using batch requests.
   * Batching minimizes Gemini free-tier RPM usage.
   */
  async embedDocuments(texts) {
    if (!Array.isArray(texts) || texts.length === 0) return [];
    const apiKey = this.getApiKey();
    const url = `${GEMINI_API_BASE}/${EMBEDDING_MODEL}:batchEmbedContents?key=${apiKey}`;

    const embeddings = [];

    for (let i = 0; i < texts.length; i += BATCH_SIZE) {
      const batch = texts.slice(i, i + BATCH_SIZE);
      const payload = {
        requests: batch.map((text) => ({
          model: `models/${EMBEDDING_MODEL}`,
          content: { parts: [{ text }] },
          taskType: "RETRIEVAL_DOCUMENT",
          outputDimensionality: EMBEDDING_DIMENSIONS,
        })),
      };

      const data = await this.fetchWithRetry(url, payload);
      if (!Array.isArray(data?.embeddings) || data.embeddings.length !== batch.length) {
        throw new Error("Gemini batch embedding response did not match chunk count.");
      }

      for (const item of data.embeddings) {
        embeddings.push(item.values);
      }
    }

    return embeddings;
  }

  async fetchWithRetry(url, body, maxRetries = 2) {
    let lastError = null;

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        const res = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });

        const data = await res.json();

        if (res.ok) {
          return data;
        }

        const msg = data?.error?.message || `Gemini API error (${res.status})`;
        lastError = new Error(msg);
        lastError.statusCode = res.status === 429 ? 429 : 502;

        // Retry only on rate limit (429) or transient server errors (5xx)
        if ((res.status === 429 || res.status >= 500) && attempt < maxRetries) {
          await new Promise((resolve) => setTimeout(resolve, 1000 * (attempt + 1)));
          continue;
        }
        throw lastError;
      } catch (err) {
        lastError = err;
        if (attempt < maxRetries && (!err.statusCode || err.statusCode >= 500 || err.statusCode === 429)) {
          await new Promise((resolve) => setTimeout(resolve, 1000 * (attempt + 1)));
          continue;
        }
        throw lastError;
      }
    }

    throw lastError;
  }
}

module.exports = new EmbeddingService();
module.exports.EMBEDDING_DIMENSIONS = EMBEDDING_DIMENSIONS;
