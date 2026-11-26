import React from "react";
import { Link } from "react-router-dom";
import { AlertTriangle, Clock, ArrowRight, Sparkles } from "lucide-react";
import PurchaseStatusBadge from "../purchases/PurchaseStatusBadge";
import Button from "../common/Button";
import { formatDate, getDaysRemaining, formatDaysRemaining } from "../../utils/dateUtils";

export default function UrgentItemsSection({ purchases, onOpenMessageModal }) {
  // Filter urgent items: 'closing-soon', or return deadline <= 3 days, or expired
  const urgentList = purchases.filter((p) => {
    if (p.status === "closing-soon") return true;
    const returnDays = getDaysRemaining(p.returnPolicy?.deadline);
    if (returnDays !== null && returnDays >= 0 && returnDays <= 3) return true;
    return false;
  });

  if (urgentList.length === 0) {
    return null;
  }

  return (
    <div className="bg-white rounded-xl border border-amber-200 p-5 shadow-sm space-y-4">
      <div className="flex items-center justify-between border-b border-amber-100 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-amber-100 flex items-center justify-center text-amber-700">
            <AlertTriangle className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#0F172A]">Needs Attention</h3>
            <p className="text-xs text-[#64748B]">
              Return windows closing soon — act before the deadline expires
            </p>
          </div>
        </div>
        <Link
          to="/urgent"
          className="text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8] flex items-center gap-1"
        >
          <span>View all urgent</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {urgentList.slice(0, 4).map((purchase) => {
          const returnDeadline = purchase.returnPolicy?.deadline;
          const daysLeft = getDaysRemaining(returnDeadline);

          return (
            <div
              key={purchase._id}
              className="bg-[#FFFDF5] border border-amber-200/80 rounded-lg p-3.5 flex flex-col justify-between hover:border-amber-300 transition-colors"
            >
              <div className="space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs font-bold text-[#0F172A] line-clamp-1">
                    {purchase.productName}
                  </span>
                  <PurchaseStatusBadge status={purchase.status} />
                </div>
                <p className="text-xs text-[#64748B]">
                  {purchase.platform || "Direct Purchase"} {purchase.seller ? `• ${purchase.seller}` : ""}
                </p>
                <div className="flex items-center gap-1.5 text-xs text-amber-900 font-medium pt-1">
                  <Clock className="w-3.5 h-3.5 text-amber-600" />
                  <span>Return Deadline: <strong>{formatDate(returnDeadline)}</strong></span>
                  <span className="text-amber-700 font-semibold text-[11px] bg-amber-100 px-1.5 py-0.5 rounded">
                    ({formatDaysRemaining(daysLeft)})
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 mt-2 border-t border-amber-100">
                <button
                  type="button"
                  onClick={() => onOpenMessageModal(purchase, "return")}
                  className="text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8] inline-flex items-center gap-1"
                >
                  <Sparkles className="w-3 h-3 text-[#2563EB]" />
                  <span>Draft Return Email</span>
                </button>
                <Link
                  to={`/purchases/${purchase._id}`}
                  className="text-xs font-medium text-[#64748B] hover:text-[#0F172A] flex items-center gap-1"
                >
                  <span>Details</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
