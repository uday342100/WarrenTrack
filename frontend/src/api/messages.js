import apiClient from "./client";

export const messageApi = {
  /**
   * POST /api/messages/generate
   * Generate formal return request, warranty claim, or support message
   * @param {Object} params - { purchaseId, purchase, type: 'return' | 'warranty' | 'support' }
   */
  async generateMessage({ purchaseId, purchase, type = "return" }) {
    const payload = { type };
    if (purchaseId) {
      payload.purchaseId = purchaseId;
    } else if (purchase) {
      payload.purchase = purchase;
    }

    const res = await apiClient.post("/messages/generate", payload);
    return res.data;
  },
};
