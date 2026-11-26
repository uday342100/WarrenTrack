import { useState, useEffect, useCallback } from "react";
import { purchaseApi } from "../api/purchases";

export function usePurchases() {
  const [purchases, setPurchases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchPurchases = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await purchaseApi.getAllPurchases();
      setPurchases(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Failed to load purchases");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPurchases();
  }, [fetchPurchases]);

  const deletePurchase = async (id) => {
    await purchaseApi.deletePurchase(id);
    setPurchases((prev) => prev.filter((p) => p._id !== id));
  };

  const recalculatePurchase = async (id) => {
    const updated = await purchaseApi.recalculatePurchase(id);
    setPurchases((prev) => prev.map((p) => (p._id === id ? updated : p)));
    return updated;
  };

  return {
    purchases,
    loading,
    error,
    refresh: fetchPurchases,
    deletePurchase,
    recalculatePurchase,
  };
}
