import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  Eye,
  RefreshCw,
  Trash2,
  Sparkles,
  ExternalLink,
  Calendar,
  Shield,
  ShoppingBag,
} from "lucide-react";
import PurchaseStatusBadge from "./PurchaseStatusBadge";
import Button from "../common/Button";
import { formatDate, getDaysRemaining, formatDaysRemaining } from "../../utils/dateUtils";
import { formatCurrency, truncateText } from "../../utils/formatters";

export default function PurchaseTable({
  purchases,
  onRecalculate,
  onDelete,
  onOpenMessageModal,
}) {
  const [recalculatingId, setRecalculatingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const handleRecalculate = async (id, e) => {
    e.stopPropagation();
    setRecalculatingId(id);
    try {
      await onRecalculate(id);
    } finally {
      setRecalculatingId(null);
    }
  };

  const handleDelete = async (id, name, e) => {
    e.stopPropagation();
    if (window.confirm(`Are you sure you want to delete "${name}" from your purchases?`)) {
      setDeletingId(id);
      try {
        await onDelete(id);
      } finally {
        setDeletingId(null);
      }
    }
  };

  return (
    <div className="space-y-4">
      {/* Desktop Table View */}
      <div className="hidden lg:block overflow-x-auto bg-white rounded-xl border border-[#E2E8F0] shadow-sm">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[#64748B] font-semibold uppercase tracking-wider text-[11px]">
              <th className="py-3 px-4">Product</th>
              <th className="py-3 px-4">Store / Seller</th>
              <th className="py-3 px-4">Purchase Date</th>
              <th className="py-3 px-4">Price</th>
              <th className="py-3 px-4">Return Deadline</th>
              <th className="py-3 px-4">Warranty Expiry</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0] text-[#0F172A]">
            {purchases.map((purchase) => {
              const returnDeadline = purchase.returnPolicy?.deadline;
              const returnDays = getDaysRemaining(returnDeadline);
              const warrantyExpiry = purchase.warranty?.expiryDate;
              const warrantyDays = getDaysRemaining(warrantyExpiry);

              return (
                <tr
                  key={purchase._id}
                  className="hover:bg-slate-50/80 transition-colors group"
                >
                  {/* Product */}
                  <td className="py-3 px-4">
                    <Link
                      to={`/purchases/${purchase._id}`}
                      className="font-medium text-[#0F172A] hover:text-[#2563EB] line-clamp-1 group-hover:underline"
                    >
                      {purchase.productName}
                    </Link>
                    <div className="flex items-center gap-2 mt-0.5 text-[11px] text-[#64748B]">
                      <span className="capitalize">{purchase.category || "General"}</span>
                      {purchase.orderId && (
                        <span>• #{truncateText(purchase.orderId, 14)}</span>
                      )}
                    </div>
                  </td>

                  {/* Store / Seller */}
                  <td className="py-3 px-4">
                    <div className="font-medium text-[#0F172A]">
                      {purchase.platform || "Direct"}
                    </div>
                    {purchase.seller && (
                      <div className="text-[11px] text-[#64748B] line-clamp-1">
                        {purchase.seller}
                      </div>
                    )}
                  </td>

                  {/* Purchase Date */}
                  <td className="py-3 px-4 whitespace-nowrap text-[#64748B]">
                    {formatDate(purchase.purchaseDate)}
                  </td>

                  {/* Price */}
                  <td className="py-3 px-4 whitespace-nowrap font-medium text-[#0F172A]">
                    {formatCurrency(purchase.price, purchase.currency)}
                  </td>

                  {/* Return Deadline */}
                  <td className="py-3 px-4 whitespace-nowrap">
                    {returnDeadline ? (
                      <div>
                        <div className="font-medium text-[#0F172A]">
                          {formatDate(returnDeadline)}
                        </div>
                        <span
                          className={`text-[10px] font-semibold px-1.5 py-0.2 rounded inline-block mt-0.5 ${
                            returnDays !== null && returnDays < 0
                              ? "bg-slate-100 text-slate-600"
                              : returnDays !== null && returnDays <= 2
                              ? "bg-amber-100 text-amber-800"
                              : "bg-emerald-100 text-emerald-800"
                          }`}
                        >
                          {formatDaysRemaining(returnDays)}
                        </span>
                      </div>
                    ) : (
                      <span className="text-[#64748B]">No return</span>
                    )}
                  </td>

                  {/* Warranty Expiry */}
                  <td className="py-3 px-4 whitespace-nowrap">
                    {warrantyExpiry ? (
                      <div>
                        <div className="font-medium text-[#0F172A]">
                          {formatDate(warrantyExpiry)}
                        </div>
                        <span
                          className={`text-[10px] font-semibold px-1.5 py-0.2 rounded inline-block mt-0.5 ${
                            warrantyDays !== null && warrantyDays < 0
                              ? "bg-slate-100 text-slate-600"
                              : "bg-blue-100 text-blue-800"
                          }`}
                        >
                          {formatDaysRemaining(warrantyDays)}
                        </span>
                      </div>
                    ) : (
                      <span className="text-[#64748B]">No warranty</span>
                    )}
                  </td>

                  {/* Status */}
                  <td className="py-3 px-4 whitespace-nowrap">
                    <PurchaseStatusBadge status={purchase.status} />
                  </td>

                  {/* Actions */}
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <div className="flex items-center justify-end gap-1">
                      <Link
                        to={`/purchases/${purchase._id}`}
                        className="p-1.5 text-[#64748B] hover:text-[#2563EB] hover:bg-blue-50 rounded transition-colors"
                        title="View details"
                      >
                        <Eye className="w-4 h-4" />
                      </Link>

                      {onOpenMessageModal && (
                        <button
                          type="button"
                          onClick={() => onOpenMessageModal(purchase)}
                          className="p-1.5 text-[#64748B] hover:text-[#2563EB] hover:bg-blue-50 rounded transition-colors"
                          title="Generate AI message"
                        >
                          <Sparkles className="w-4 h-4 text-[#2563EB]" />
                        </button>
                      )}

                      {onRecalculate && (
                        <button
                          type="button"
                          disabled={recalculatingId === purchase._id}
                          onClick={(e) => handleRecalculate(purchase._id, e)}
                          className="p-1.5 text-[#64748B] hover:text-[#0F172A] hover:bg-slate-100 rounded transition-colors disabled:opacity-50"
                          title="Recalculate deadlines"
                        >
                          <RefreshCw
                            className={`w-4 h-4 ${
                              recalculatingId === purchase._id ? "animate-spin text-[#2563EB]" : ""
                            }`}
                          />
                        </button>
                      )}

                      {onDelete && (
                        <button
                          type="button"
                          disabled={deletingId === purchase._id}
                          onClick={(e) => handleDelete(purchase._id, purchase.productName, e)}
                          className="p-1.5 text-[#64748B] hover:text-[#DC2626] hover:bg-red-50 rounded transition-colors disabled:opacity-50"
                          title="Delete purchase"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Card View */}
      <div className="grid grid-cols-1 gap-3 lg:hidden">
        {purchases.map((purchase) => {
          const returnDeadline = purchase.returnPolicy?.deadline;
          const returnDays = getDaysRemaining(returnDeadline);
          const warrantyExpiry = purchase.warranty?.expiryDate;

          return (
            <div
              key={purchase._id}
              className="bg-white border border-[#E2E8F0] rounded-xl p-4 shadow-sm space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <Link
                    to={`/purchases/${purchase._id}`}
                    className="font-semibold text-sm text-[#0F172A] hover:text-[#2563EB] line-clamp-1"
                  >
                    {purchase.productName}
                  </Link>
                  <p className="text-xs text-[#64748B] mt-0.5">
                    {purchase.platform || "Direct"} {purchase.seller ? `• ${purchase.seller}` : ""}
                  </p>
                </div>
                <PurchaseStatusBadge status={purchase.status} />
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs py-2 border-y border-[#E2E8F0] bg-[#F8FAFC]/50 -mx-4 px-4">
                <div>
                  <span className="text-[#64748B] block text-[11px]">Price:</span>
                  <span className="font-semibold text-[#0F172A]">
                    {formatCurrency(purchase.price, purchase.currency)}
                  </span>
                </div>
                <div>
                  <span className="text-[#64748B] block text-[11px]">Purchased:</span>
                  <span className="font-medium text-[#0F172A]">
                    {formatDate(purchase.purchaseDate)}
                  </span>
                </div>
                {returnDeadline && (
                  <div>
                    <span className="text-[#64748B] block text-[11px]">Return Deadline:</span>
                    <span className="font-medium text-[#0F172A]">
                      {formatDate(returnDeadline)}
                    </span>
                    <div className="text-[10px] text-amber-700 font-semibold">
                      {formatDaysRemaining(returnDays)}
                    </div>
                  </div>
                )}
                {warrantyExpiry && (
                  <div>
                    <span className="text-[#64748B] block text-[11px]">Warranty Expiry:</span>
                    <span className="font-medium text-[#0F172A]">
                      {formatDate(warrantyExpiry)}
                    </span>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between pt-1">
                <Link
                  to={`/purchases/${purchase._id}`}
                  className="text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8] flex items-center gap-1"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>View Details</span>
                </Link>

                <div className="flex items-center gap-2">
                  {onOpenMessageModal && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onOpenMessageModal(purchase)}
                      icon={Sparkles}
                      className="text-xs py-1 px-2.5 h-auto text-[#2563EB] border-blue-200 bg-blue-50/50"
                    >
                      AI Draft
                    </Button>
                  )}
                  {onDelete && (
                    <button
                      type="button"
                      onClick={(e) => handleDelete(purchase._id, purchase.productName, e)}
                      className="p-1.5 text-[#64748B] hover:text-[#DC2626] rounded"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
