import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link, useOutletContext } from "react-router-dom";
import {
  ArrowLeft,
  Calendar,
  DollarSign,
  Tag,
  Store,
  FileCheck,
  Shield,
  RotateCcw,
  RefreshCw,
  Trash2,
  Sparkles,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Clock,
  HelpCircle,
  FileImage,
} from "lucide-react";
import PurchaseStatusBadge from "../components/purchases/PurchaseStatusBadge";
import Button from "../components/common/Button";
import LoadingState from "../components/common/LoadingState";
import ErrorState from "../components/common/ErrorState";
import { purchaseApi } from "../api/purchases";
import { formatDate, getDaysRemaining, formatDaysRemaining } from "../utils/dateUtils";
import { formatCurrency } from "../utils/formatters";

export default function PurchaseDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { onOpenMessageModal } = useOutletContext();

  const [purchase, setPurchase] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isRecalculating, setIsRecalculating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [actionSuccess, setActionSuccess] = useState(null);

  const fetchPurchase = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await purchaseApi.getPurchaseById(id);
      setPurchase(data);
    } catch (err) {
      setError(err.message || "Could not find purchase with this ID.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPurchase();
  }, [id]);

  const handleRecalculate = async () => {
    setIsRecalculating(true);
    try {
      const updated = await purchaseApi.recalculatePurchase(id);
      setPurchase(updated);
      setActionSuccess("Deadlines and policy status recalculated successfully.");
      setTimeout(() => setActionSuccess(null), 4000);
    } catch (err) {
      alert(err.message || "Failed to recalculate deadlines");
    } finally {
      setIsRecalculating(false);
    }
  };

  const handleDelete = async () => {
    if (window.confirm(`Are you sure you want to delete "${purchase.productName}"? This action cannot be undone.`)) {
      setIsDeleting(true);
      try {
        await purchaseApi.deletePurchase(id);
        navigate("/purchases");
      } catch (err) {
        alert(err.message || "Failed to delete purchase");
        setIsDeleting(false);
      }
    }
  };

  if (loading) {
    return <LoadingState message="Fetching purchase details..." />;
  }

  if (error || !purchase) {
    return (
      <div className="space-y-4 max-w-xl mx-auto">
        <ErrorState
          title="Purchase Not Found"
          message={error || "The requested purchase record does not exist in MongoDB Atlas."}
        />
        <div className="text-center">
          <Link to="/purchases">
            <Button variant="outline" icon={ArrowLeft}>
              Back to My Purchases
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const returnDeadline = purchase.returnPolicy?.deadline;
  const returnDaysLeft = getDaysRemaining(returnDeadline);
  const warrantyExpiry = purchase.warranty?.expiryDate;
  const warrantyDaysLeft = getDaysRemaining(warrantyExpiry);

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Top Breadcrumb & Actions Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate(-1)}
            className="p-2 rounded-lg border border-[#E2E8F0] bg-white text-[#64748B] hover:text-[#0F172A] hover:bg-slate-50 transition-colors"
            title="Go back"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="text-xl font-bold text-[#0F172A] tracking-tight">
                {purchase.productName}
              </h2>
              <PurchaseStatusBadge status={purchase.status} />
            </div>
            <p className="text-xs text-[#64748B] mt-0.5">
              {purchase.platform || "Direct Store"} • Added on {formatDate(purchase.createdAt)}
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            loading={isRecalculating}
            onClick={handleRecalculate}
            icon={RefreshCw}
          >
            Recalculate
          </Button>
          <Button
            variant="dangerOutline"
            size="sm"
            loading={isDeleting}
            onClick={handleDelete}
            icon={Trash2}
          >
            Delete
          </Button>
        </div>
      </div>

      {/* Success Notification Alert */}
      {actionSuccess && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-2.5 text-xs text-emerald-800 animate-fade-in">
          <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0" />
          <span>{actionSuccess}</span>
        </div>
      )}

      {/* Main 2-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Columns: Product Information & Receipt */}
        <div className="lg:col-span-2 space-y-6">
          {/* Purchase Details Card */}
          <div className="bg-white rounded-xl border border-[#E2E8F0] p-6 shadow-sm space-y-5">
            <h3 className="text-sm font-bold text-[#0F172A] uppercase tracking-wider border-b border-[#E2E8F0] pb-3">
              Purchase Information
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-3 bg-[#F8FAFC] rounded-lg border border-[#E2E8F0]">
                <span className="text-[#64748B] block mb-1">Product Name</span>
                <span className="font-semibold text-[#0F172A] text-sm">
                  {purchase.productName}
                </span>
              </div>

              <div className="p-3 bg-[#F8FAFC] rounded-lg border border-[#E2E8F0]">
                <span className="text-[#64748B] block mb-1">Price & Currency</span>
                <span className="font-bold text-[#0F172A] text-sm text-[#2563EB]">
                  {formatCurrency(purchase.price, purchase.currency)}
                </span>
              </div>

              <div className="p-3 bg-[#F8FAFC] rounded-lg border border-[#E2E8F0]">
                <span className="text-[#64748B] block mb-1">Store / Platform</span>
                <span className="font-medium text-[#0F172A]">
                  {purchase.platform || "Not provided"}
                </span>
              </div>

              <div className="p-3 bg-[#F8FAFC] rounded-lg border border-[#E2E8F0]">
                <span className="text-[#64748B] block mb-1">Seller</span>
                <span className="font-medium text-[#0F172A]">
                  {purchase.seller || "Not provided"}
                </span>
              </div>

              <div className="p-3 bg-[#F8FAFC] rounded-lg border border-[#E2E8F0]">
                <span className="text-[#64748B] block mb-1">Purchase Date</span>
                <span className="font-medium text-[#0F172A]">
                  {formatDate(purchase.purchaseDate)}
                </span>
              </div>

              <div className="p-3 bg-[#F8FAFC] rounded-lg border border-[#E2E8F0]">
                <span className="text-[#64748B] block mb-1">Delivery Date</span>
                <span className="font-medium text-[#0F172A]">
                  {purchase.deliveryDate ? formatDate(purchase.deliveryDate) : "Same as purchase date"}
                </span>
              </div>

              <div className="p-3 bg-[#F8FAFC] rounded-lg border border-[#E2E8F0]">
                <span className="text-[#64748B] block mb-1">Category</span>
                <span className="font-medium text-[#0F172A] capitalize">
                  {purchase.category || "General"}
                </span>
              </div>

              <div className="p-3 bg-[#F8FAFC] rounded-lg border border-[#E2E8F0]">
                <span className="text-[#64748B] block mb-1">Order ID / Reference</span>
                <span className="font-mono text-[#0F172A]">
                  {purchase.orderId || "Not provided"}
                </span>
              </div>
            </div>

            {/* Receipt Image / Proof Preview */}
            {purchase.receiptUrl && (
              <div className="pt-2 border-t border-[#E2E8F0]">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-[#0F172A] flex items-center gap-1.5">
                    <FileImage className="w-3.5 h-3.5 text-[#2563EB]" />
                    <span>Receipt Image (ImageKit)</span>
                  </span>
                  <a
                    href={purchase.receiptUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-[#2563EB] hover:underline flex items-center gap-1 font-medium"
                  >
                    <span>View original</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
                <div className="border border-[#E2E8F0] rounded-lg overflow-hidden bg-slate-50 p-2 max-h-64 flex items-center justify-center">
                  <img
                    src={purchase.receiptUrl}
                    alt="Receipt"
                    className="max-h-56 object-contain rounded"
                  />
                </div>
              </div>
            )}
          </div>

          {/* AI Assistant Quick Actions Card */}
          <div className="bg-white rounded-xl border border-[#E2E8F0] p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#2563EB]" />
                <h3 className="text-sm font-bold text-[#0F172A]">
                  AI Message Generator (Gemini)
                </h3>
              </div>
              <span className="text-[11px] text-[#64748B]">
                Free-tier AI assistance
              </span>
            </div>

            <p className="text-xs text-[#64748B] leading-relaxed">
              Generate professionally phrased, platform-specific communications formatted with your order details and statutory return/warranty terms.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              <button
                type="button"
                onClick={() => onOpenMessageModal(purchase, "return")}
                className="p-3.5 rounded-lg border border-[#E2E8F0] hover:border-[#2563EB] hover:bg-blue-50/50 transition-all text-left flex flex-col justify-between group"
              >
                <div>
                  <div className="w-7 h-7 rounded bg-blue-50 text-[#2563EB] flex items-center justify-center mb-2 group-hover:scale-105 transition-transform">
                    <RotateCcw className="w-3.5 h-3.5" />
                  </div>
                  <div className="text-xs font-bold text-[#0F172A] group-hover:text-[#2563EB]">
                    Return Request
                  </div>
                  <p className="text-[11px] text-[#64748B] mt-0.5">
                    Formal refund or return claim citing store policy
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => onOpenMessageModal(purchase, "warranty")}
                className="p-3.5 rounded-lg border border-[#E2E8F0] hover:border-[#2563EB] hover:bg-blue-50/50 transition-all text-left flex flex-col justify-between group"
              >
                <div>
                  <div className="w-7 h-7 rounded bg-emerald-50 text-[#16A34A] flex items-center justify-center mb-2 group-hover:scale-105 transition-transform">
                    <Shield className="w-3.5 h-3.5" />
                  </div>
                  <div className="text-xs font-bold text-[#0F172A] group-hover:text-[#2563EB]">
                    Warranty Claim
                  </div>
                  <p className="text-[11px] text-[#64748B] mt-0.5">
                    Manufacturer repair or replacement ticket
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => onOpenMessageModal(purchase, "support")}
                className="p-3.5 rounded-lg border border-[#E2E8F0] hover:border-[#2563EB] hover:bg-blue-50/50 transition-all text-left flex flex-col justify-between group"
              >
                <div>
                  <div className="w-7 h-7 rounded bg-slate-100 text-[#64748B] flex items-center justify-center mb-2 group-hover:scale-105 transition-transform">
                    <HelpCircle className="w-3.5 h-3.5" />
                  </div>
                  <div className="text-xs font-bold text-[#0F172A] group-hover:text-[#2563EB]">
                    General Support
                  </div>
                  <p className="text-[11px] text-[#64748B] mt-0.5">
                    Customer service inquiry with order context
                  </p>
                </div>
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Policies & Deadlines Cards */}
        <div className="space-y-6">
          {/* Return Policy Card */}
          <div className="bg-white rounded-xl border border-[#E2E8F0] p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
              <div className="flex items-center gap-2">
                <RotateCcw className="w-4 h-4 text-[#2563EB]" />
                <h3 className="text-sm font-bold text-[#0F172A]">Return Policy</h3>
              </div>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  purchase.returnPolicy?.eligible
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                {purchase.returnPolicy?.eligible ? "Eligible" : "Non-Returnable"}
              </span>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-[#64748B]">Return Window:</span>
                <span className="font-semibold text-[#0F172A]">
                  {purchase.returnPolicy?.days || 0} Days
                </span>
              </div>

              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-[#64748B]">Deadline Date:</span>
                <span className="font-bold text-[#0F172A]">
                  {formatDate(returnDeadline)}
                </span>
              </div>

              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-[#64748B]">Time Remaining:</span>
                <span
                  className={`font-semibold ${
                    returnDaysLeft !== null && returnDaysLeft < 0
                      ? "text-rose-600"
                      : returnDaysLeft !== null && returnDaysLeft <= 2
                      ? "text-amber-600"
                      : "text-emerald-600"
                  }`}
                >
                  {formatDaysRemaining(returnDaysLeft) || "N/A"}
                </span>
              </div>

              <div className="flex justify-between py-1">
                <span className="text-[#64748B]">Policy Source:</span>
                <span className="font-medium text-[#0F172A] text-right truncate max-w-[140px]">
                  {purchase.returnPolicy?.source || "Store Standard"}
                </span>
              </div>
            </div>
          </div>

          {/* Warranty Card */}
          <div className="bg-white rounded-xl border border-[#E2E8F0] p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-[#16A34A]" />
                <h3 className="text-sm font-bold text-[#0F172A]">Warranty Coverage</h3>
              </div>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  purchase.warranty?.hasWarranty
                    ? "bg-blue-100 text-blue-800"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                {purchase.warranty?.hasWarranty ? "Covered" : "No Warranty"}
              </span>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-[#64748B]">Duration:</span>
                <span className="font-semibold text-[#0F172A]">
                  {purchase.warranty?.durationMonths || 0} Months
                </span>
              </div>

              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-[#64748B]">Expiry Date:</span>
                <span className="font-bold text-[#0F172A]">
                  {formatDate(warrantyExpiry)}
                </span>
              </div>

              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-[#64748B]">Time Remaining:</span>
                <span
                  className={`font-semibold ${
                    warrantyDaysLeft !== null && warrantyDaysLeft < 0
                      ? "text-slate-500"
                      : "text-blue-600"
                  }`}
                >
                  {formatDaysRemaining(warrantyDaysLeft) || "N/A"}
                </span>
              </div>

              <div className="flex justify-between py-1">
                <span className="text-[#64748B]">Warranty Source:</span>
                <span className="font-medium text-[#0F172A] text-right truncate max-w-[140px]">
                  {purchase.warranty?.source || "Manufacturer"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
