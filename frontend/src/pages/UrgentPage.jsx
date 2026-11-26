import React from "react";
import { Link, useOutletContext } from "react-router-dom";
import {
  AlertTriangle,
  Clock,
  ShieldAlert,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Calendar,
  RotateCcw,
  Shield,
} from "lucide-react";
import PurchaseStatusBadge from "../components/purchases/PurchaseStatusBadge";
import Button from "../components/common/Button";
import LoadingState from "../components/common/LoadingState";
import ErrorState from "../components/common/ErrorState";
import EmptyState from "../components/common/EmptyState";
import { usePurchases } from "../hooks/usePurchases";
import { formatDate, getDaysRemaining, formatDaysRemaining } from "../utils/dateUtils";
import { formatCurrency } from "../utils/formatters";

export default function UrgentPage() {
  const { purchases, loading, error, refresh, deletePurchase, recalculatePurchase } =
    usePurchases();
  const { onOpenAddPurchase, onOpenMessageModal } = useOutletContext();

  if (loading) {
    return <LoadingState message="Analyzing upcoming deadlines..." />;
  }

  if (error) {
    return (
      <ErrorState
        title="Failed to load urgent items"
        message={error}
        onRetry={refresh}
      />
    );
  }

  // Identify return items closing soon (<= 3 days) or expired
  const returnUrgent = purchases
    .filter((p) => {
      const days = getDaysRemaining(p.returnPolicy?.deadline);
      return (
        p.status === "closing-soon" ||
        (days !== null && days >= 0 && days <= 3)
      );
    })
    .map((p) => ({
      ...p,
      urgentType: "return",
      daysLeft: getDaysRemaining(p.returnPolicy?.deadline),
      targetDate: p.returnPolicy?.deadline,
    }));

  // Identify warranty items expiring soon (<= 30 days)
  const warrantyUrgent = purchases
    .filter((p) => {
      const days = getDaysRemaining(p.warranty?.expiryDate);
      return days !== null && days >= 0 && days <= 30;
    })
    .map((p) => ({
      ...p,
      urgentType: "warranty",
      daysLeft: getDaysRemaining(p.warranty?.expiryDate),
      targetDate: p.warranty?.expiryDate,
    }));

  // Combined urgent items sorted by closest deadline first
  const allUrgent = [...returnUrgent, ...warrantyUrgent].sort(
    (a, b) => (a.daysLeft ?? Infinity) - (b.daysLeft ?? Infinity)
  );

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Alert banner if items found */}
      {allUrgent.length > 0 ? (
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
          <div className="flex-1">
            <h2 className="text-sm font-bold text-amber-900">
              {allUrgent.length} Item{allUrgent.length > 1 ? "s" : ""} Require Attention
            </h2>
            <p className="text-xs text-amber-800 mt-0.5">
              Return windows and warranty coverages are nearing expiration. Draft formal messages or take action before deadlines pass.
            </p>
          </div>
        </div>
      ) : null}

      {/* Urgent items list */}
      {allUrgent.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {allUrgent.map((item) => {
            const isReturn = item.urgentType === "return";

            return (
              <div
                key={`${item._id}-${item.urgentType}`}
                className={`bg-white rounded-xl border p-5 shadow-sm space-y-4 transition-all hover:shadow-md ${
                  isReturn ? "border-amber-200 hover:border-amber-300" : "border-blue-200 hover:border-blue-300"
                }`}
              >
                {/* Header */}
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <Link
                      to={`/purchases/${item._id}`}
                      className="font-bold text-sm text-[#0F172A] hover:text-[#2563EB] line-clamp-1 block"
                    >
                      {item.productName}
                    </Link>
                    <p className="text-xs text-[#64748B] mt-0.5">
                      {item.platform || "Direct Store"} {item.seller ? `• ${item.seller}` : ""}
                    </p>
                  </div>
                  <PurchaseStatusBadge status={item.status} />
                </div>

                {/* Deadline Info Box */}
                <div
                  className={`p-3 rounded-lg border text-xs space-y-1.5 ${
                    isReturn
                      ? "bg-amber-50/70 border-amber-200 text-amber-900"
                      : "bg-blue-50/70 border-blue-200 text-blue-900"
                  }`}
                >
                  <div className="flex items-center justify-between font-semibold">
                    <span className="flex items-center gap-1.5">
                      {isReturn ? (
                        <RotateCcw className="w-3.5 h-3.5 text-amber-700" />
                      ) : (
                        <Shield className="w-3.5 h-3.5 text-[#2563EB]" />
                      )}
                      <span>{isReturn ? "Return Window Deadline" : "Warranty Expiration"}</span>
                    </span>
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-white border">
                      {formatDaysRemaining(item.daysLeft)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-[#64748B] pt-0.5">
                    <span>Deadline Date:</span>
                    <span className="font-semibold text-[#0F172A]">
                      {formatDate(item.targetDate)}
                    </span>
                  </div>
                </div>

                {/* Price and Details */}
                <div className="flex items-center justify-between text-xs pt-1 border-t border-[#E2E8F0]">
                  <span className="text-[#64748B]">
                    Price: <strong>{formatCurrency(item.price, item.currency)}</strong>
                  </span>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => onOpenMessageModal(item, isReturn ? "return" : "warranty")}
                      icon={Sparkles}
                      className="text-xs py-1 px-2.5 h-auto"
                    >
                      {isReturn ? "Draft Return" : "Claim Warranty"}
                    </Button>
                    <Link
                      to={`/purchases/${item._id}`}
                      className="p-1.5 rounded-lg border border-[#E2E8F0] hover:bg-slate-50 text-[#64748B] hover:text-[#0F172A]"
                      title="View Details"
                    >
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-[#E2E8F0] p-12 shadow-sm text-center">
          <div className="w-14 h-14 rounded-full bg-emerald-50 text-[#16A34A] flex items-center justify-center mx-auto mb-4 border border-emerald-200">
            <CheckCircle2 className="w-7 h-7" />
          </div>
          <h3 className="text-base font-bold text-[#0F172A]">All Caught Up!</h3>
          <p className="text-xs sm:text-sm text-[#64748B] max-w-md mx-auto mt-1.5 mb-6">
            No purchases have urgent return deadlines or expiring warranties right now. You are fully protected!
          </p>
          <div className="flex items-center justify-center gap-3">
            <Link to="/purchases">
              <Button variant="outline" size="sm">
                View All Purchases
              </Button>
            </Link>
            <Button
              variant="primary"
              size="sm"
              onClick={() => onOpenAddPurchase("manual")}
            >
              Add New Purchase
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
