import React, { useState, useMemo } from "react";
import { useOutletContext } from "react-router-dom";
import {
  Search,
  Filter,
  Plus,
  ScanLine,
  ArrowUpDown,
  ShoppingBag,
  SlidersHorizontal,
} from "lucide-react";
import PurchaseTable from "../components/purchases/PurchaseTable";
import LoadingState from "../components/common/LoadingState";
import ErrorState from "../components/common/ErrorState";
import EmptyState from "../components/common/EmptyState";
import Button from "../components/common/Button";
import Input from "../components/common/Input";
import { usePurchases } from "../hooks/usePurchases";

export default function PurchasesPage() {
  const { purchases, loading, error, refresh, deletePurchase, recalculatePurchase } =
    usePurchases();
  const { onOpenAddPurchase, onOpenMessageModal } = useOutletContext();

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [sortBy, setSortBy] = useState("date-desc"); // 'date-desc' | 'date-asc' | 'deadline-asc' | 'price-desc' | 'price-asc'

  // Local filtered and sorted purchases
  const filteredPurchases = useMemo(() => {
    return purchases
      .filter((p) => {
        // Search query filter
        if (searchQuery.trim()) {
          const query = searchQuery.toLowerCase();
          const matchName = (p.productName || "").toLowerCase().includes(query);
          const matchPlatform = (p.platform || "").toLowerCase().includes(query);
          const matchSeller = (p.seller || "").toLowerCase().includes(query);
          const matchOrderId = (p.orderId || "").toLowerCase().includes(query);
          if (!matchName && !matchPlatform && !matchSeller && !matchOrderId) {
            return false;
          }
        }

        // Status filter
        if (statusFilter !== "all") {
          if (statusFilter === "active") {
            if (p.status !== "active" && p.status !== "under-warranty") return false;
          } else if (p.status !== statusFilter) {
            return false;
          }
        }

        // Category filter
        if (categoryFilter !== "all") {
          if ((p.category || "").toLowerCase() !== categoryFilter.toLowerCase()) {
            return false;
          }
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === "date-desc") {
          return new Date(b.purchaseDate || 0) - new Date(a.purchaseDate || 0);
        }
        if (sortBy === "date-asc") {
          return new Date(a.purchaseDate || 0) - new Date(b.purchaseDate || 0);
        }
        if (sortBy === "deadline-asc") {
          const deadlineA = a.returnPolicy?.deadline ? new Date(a.returnPolicy.deadline).getTime() : Infinity;
          const deadlineB = b.returnPolicy?.deadline ? new Date(b.returnPolicy.deadline).getTime() : Infinity;
          return deadlineA - deadlineB;
        }
        if (sortBy === "price-desc") {
          return (b.price || 0) - (a.price || 0);
        }
        if (sortBy === "price-asc") {
          return (a.price || 0) - (b.price || 0);
        }
        return 0;
      });
  }, [purchases, searchQuery, statusFilter, categoryFilter, sortBy]);

  if (loading) {
    return <LoadingState message="Loading your purchases from database..." />;
  }

  if (error) {
    return (
      <ErrorState
        title="Failed to load purchases"
        message={error}
        onRetry={refresh}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Filter and Search Bar */}
      <div className="bg-white rounded-xl border border-[#E2E8F0] p-4 shadow-sm space-y-3.5">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#64748B] pointer-events-none">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by product, platform, seller, or order ID..."
              className="w-full rounded-lg border border-[#E2E8F0] bg-white pl-10 pr-4 py-2 text-xs sm:text-sm text-[#0F172A] placeholder-[#94A3B8] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/10"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[#64748B] hover:text-[#0F172A]"
              >
                Clear
              </button>
            )}
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2.5">
            <Button
              variant="outline"
              size="sm"
              icon={ScanLine}
              onClick={() => onOpenAddPurchase("receipt")}
            >
              Scan Receipt
            </Button>
            <Button
              variant="primary"
              size="sm"
              icon={Plus}
              onClick={() => onOpenAddPurchase("manual")}
            >
              Add Purchase
            </Button>
          </div>
        </div>

        {/* Filter Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#E2E8F0]">
          <div className="flex flex-wrap items-center gap-2">
            {/* Status Filter */}
            <div className="flex items-center gap-1.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-1 text-xs">
              <span className="text-[#64748B] px-1.5 font-medium">Status:</span>
              <button
                type="button"
                onClick={() => setStatusFilter("all")}
                className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
                  statusFilter === "all"
                    ? "bg-white text-[#2563EB] shadow-sm font-semibold"
                    : "text-[#64748B] hover:text-[#0F172A]"
                }`}
              >
                All
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter("active")}
                className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
                  statusFilter === "active"
                    ? "bg-white text-emerald-700 shadow-sm font-semibold"
                    : "text-[#64748B] hover:text-[#0F172A]"
                }`}
              >
                Active
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter("closing-soon")}
                className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
                  statusFilter === "closing-soon"
                    ? "bg-white text-amber-700 shadow-sm font-semibold"
                    : "text-[#64748B] hover:text-[#0F172A]"
                }`}
              >
                Closing Soon
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter("expired")}
                className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
                  statusFilter === "expired"
                    ? "bg-white text-rose-700 shadow-sm font-semibold"
                    : "text-[#64748B] hover:text-[#0F172A]"
                }`}
              >
                Expired
              </button>
            </div>

            {/* Category Filter */}
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="text-xs rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
            >
              <option value="all">All Categories</option>
              <option value="electronics">Electronics</option>
              <option value="appliances">Appliances</option>
              <option value="fashion">Fashion</option>
              <option value="footwear">Footwear</option>
              <option value="beauty">Beauty</option>
              <option value="books">Books</option>
              <option value="fitness">Fitness</option>
              <option value="general">General</option>
            </select>
          </div>

          {/* Sort By */}
          <div className="flex items-center gap-1.5 text-xs text-[#64748B]">
            <ArrowUpDown className="w-3.5 h-3.5" />
            <span>Sort by:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="text-xs rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
            >
              <option value="date-desc">Purchase Date (Newest)</option>
              <option value="date-asc">Purchase Date (Oldest)</option>
              <option value="deadline-asc">Return Deadline (Soonest)</option>
              <option value="price-desc">Price (High to Low)</option>
              <option value="price-asc">Price (Low to High)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Purchases List Table */}
      {filteredPurchases.length > 0 ? (
        <PurchaseTable
          purchases={filteredPurchases}
          onRecalculate={recalculatePurchase}
          onDelete={deletePurchase}
          onOpenMessageModal={onOpenMessageModal}
        />
      ) : (
        <div className="bg-white rounded-xl border border-[#E2E8F0] p-8 shadow-sm">
          <EmptyState
            title={purchases.length === 0 ? "No purchases yet" : "No matching purchases found"}
            description={
              purchases.length === 0
                ? "Start adding products or scan receipts to track return windows and warranties."
                : "Try adjusting your search query, status, or category filter."
            }
            icon={ShoppingBag}
            primaryActionLabel={purchases.length === 0 ? "Add Purchase" : "Clear Filters"}
            onPrimaryAction={
              purchases.length === 0
                ? () => onOpenAddPurchase("manual")
                : () => {
                    setSearchQuery("");
                    setStatusFilter("all");
                    setCategoryFilter("all");
                  }
            }
          />
        </div>
      )}
    </div>
  );
}
