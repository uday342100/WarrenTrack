import apiClient from "./client";

export const knowledgeApi = {
  /**
   * POST /api/knowledge/upload
   * Upload and index a warranty or return policy PDF
   */
  async uploadDocument(file, documentType = "warranty") {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("documentType", documentType);

    const res = await apiClient.post("/knowledge/upload", formData, {
      timeout: 60000, // Allow extra time for PDF parsing + embedding generation
      headers: {
        "Content-Type": undefined,
      },
    });
    return res.data;
  },

  /**
   * GET /api/knowledge/documents
   * Get all uploaded policy PDFs for the signed-in user
   */
  async getDocuments() {
    const res = await apiClient.get("/knowledge/documents");
    return Array.isArray(res?.data) ? res.data : [];
  },

  /**
   * DELETE /api/knowledge/documents/:id
   * Delete an uploaded policy PDF and its vector chunks
   */
  async deleteDocument(id) {
    const res = await apiClient.delete(`/knowledge/documents/${id}`);
    return res.data;
  },

  /**
   * POST /api/knowledge/chat
   * Ask a question grounded in uploaded policy documents
   */
  async chat({ question, documentType = "all", documentId = null }) {
    const payload = { question, documentType };
    if (documentId) {
      payload.documentId = documentId;
    }

    const res = await apiClient.post("/knowledge/chat", payload, {
      timeout: 45000,
    });
    return res.data;
  },
};
