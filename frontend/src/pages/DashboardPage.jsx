import React from "react";
import { useOutletContext, Link } from "react-router-dom";
import {
  ShoppingBag,
  RotateCcw,
  ShieldCheck,
  AlertTriangle,
  Plus,
  ScanLine,
  ArrowRight,
  PackageOpen,
} from "lucide-react";
import SummaryCard from "../components/dashboard/SummaryCard";
import UrgentItemsSection from "../components/dashboard/UrgentItemsSection";
import PurchaseTable from "../components/purchases/PurchaseTable";
import LoadingState from "../components/common/LoadingState";
import ErrorState from "../components/common/ErrorState";
import EmptyState from "../components/common/EmptyState";
import Button from "../components/common/Button";
import { usePurchases } from "../hooks/usePurchases";
import { getDaysRemaining } from "../utils/dateUtils";

export default function DashboardPage() {
  const { purchases, loading, error, refresh, deletePurchase, recalculatePurchase } =
    usePurchases();
  const { onOpenAddPurchase, onOpenMessageModal } = useOutletContext();

  if (loading) {
    return <LoadingState message="Loading your purchase dashboard..." />;
  }

  if (error) {
    return (
      <ErrorState
        title="Failed to connect to WarrenTrack API"
        message={error}
        onRetry={refresh}
      />
    );
  }

  // Calculate real metrics from active purchases data
  const totalPurchases = purchases.length;

  const activeReturns = purchases.filter((p) => {
    if (!p.returnPolicy?.eligible) return false;
    const days = getDaysRemaining(p.returnPolicy?.deadline);
    return days !== null && days >= 0;
  }).length;

  const activeWarranties = purchases.filter((p) => {
    if (!p.warranty?.hasWarranty) return false;
    const days = getDaysRemaining(p.warranty?.expiryDate);
    return days !== null && days >= 0;
  }).length;

  const expiringSoon = purchases.filter((p) => {
    if (p.status === "closing-soon") return true;
    const days = getDaysRemaining(p.returnPolicy?.deadline);
    return days !== null && days >= 0 && days <= 3;
  }).length;

  if (totalPurchases === 0) {
    return (
      <div className="space-y-6">
        {/* Metric cards with 0 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <SummaryCard
            title="Total Purchases"
            value="0"
            subtitle="No purchases recorded yet"
            icon={ShoppingBag}
          />
          <SummaryCard
            title="Active Returns"
            value="0"
            subtitle="Within return window"
            icon={RotateCcw}
            variant="success"
          />
          <SummaryCard
            title="Active Warranties"
            value="0"
            subtitle="Under warranty coverage"
            icon={ShieldCheck}
          />
          <SummaryCard
            title="Expiring Soon"
            value="0"
            subtitle="Urgent attention required"
            icon={AlertTriangle}
            variant="warning"
          />
        </div>

        {/* Empty State Card */}
        <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-sm p-8">
          <EmptyState
            title="No purchases yet"
            description="Add a purchase or scan a receipt to start tracking your return windows and warranties with automated protection."
            icon={PackageOpen}
            primaryActionLabel="Add Purchase"
            onPrimaryAction={() => onOpenAddPurchase("manual")}
            secondaryActionLabel="Scan Receipt (AI)"
            onSecondaryAction={() => onOpenAddPurchase("receipt")}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 4 Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <SummaryCard
          title="Total Purchases"
          value={totalPurchases}
          subtitle="Saved in MongoDB Atlas"
          icon={ShoppingBag}
        />
        <SummaryCard
          title="Active Returns"
          value={activeReturns}
          subtitle="Within return window"
          icon={RotateCcw}
          variant="success"
        />
        <SummaryCard
          title="Active Warranties"
          value={activeWarranties}
          subtitle="Protected under warranty"
          icon={ShieldCheck}
        />
        <SummaryCard
          title="Expiring Soon"
          value={expiringSoon}
          subtitle="Return closing in ≤ 3 days"
          icon={AlertTriangle}
          variant={expiringSoon > 0 ? "warning" : "default"}
        />
      </div>

      {/* Urgent Items Section (if any exist) */}
      <UrgentItemsSection
        purchases={purchases}
        onOpenMessageModal={onOpenMessageModal}
      />

      {/* Recent Purchases Section */}
      <div className="bg-white rounded-xl border border-[#E2E8F0] p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-[#0F172A]">Recent Purchases</h2>
            <p className="text-xs text-[#64748B]">
              Latest added products and their current deadline status
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              icon={ScanLine}
              onClick={() => onOpenAddPurchase("receipt")}
            >
              Scan Receipt
            </Button>
            <Link
              to="/purchases"
              className="text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8] flex items-center gap-1"
            >
              <span>View all</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        <PurchaseTable
          purchases={purchases.slice(0, 5)}
          onRecalculate={recalculatePurchase}
          onDelete={deletePurchase}
          onOpenMessageModal={onOpenMessageModal}
        />
      </div>
    </div>
  );
}
