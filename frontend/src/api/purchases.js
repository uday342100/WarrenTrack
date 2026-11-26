import apiClient from "./client";

export const purchaseApi = {
  /**
   * GET /api/purchases
   * Get all purchases
   */
  async getAllPurchases() {
    const res = await apiClient.get("/purchases");
    if (Array.isArray(res)) return res;
    if (Array.isArray(res?.data)) return res.data;
    return [];
  },

  /**
   * GET /api/purchases/:id
   * Get a single purchase by ID
   */
  async getPurchaseById(id) {
    const res = await apiClient.get(`/purchases/${id}`);
    return res.data;
  },

  /**
   * POST /api/purchases
   * Create a new purchase
   */
  async createPurchase(purchaseData) {
    const res = await apiClient.post("/purchases", purchaseData);
    return res.data;
  },

  /**
   * PUT /api/purchases/:id
   * Update an existing purchase
   */
  async updatePurchase(id, purchaseData) {
    const res = await apiClient.put(`/purchases/${id}`, purchaseData);
    return res.data;
  },

  /**
   * DELETE /api/purchases/:id
   * Delete a purchase
   */
  async deletePurchase(id) {
    const res = await apiClient.delete(`/purchases/${id}`);
    return res.data;
  },

  /**
   * POST /api/purchases/:id/recalculate
   * Recalculate return policy & warranty deadlines
   */
  async recalculatePurchase(id) {
    const res = await apiClient.post(`/purchases/${id}/recalculate`);
    return res.data;
  },
};
