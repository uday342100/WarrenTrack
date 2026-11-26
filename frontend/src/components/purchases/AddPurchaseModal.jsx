import React, { useState } from "react";
import {
  FileEdit,
  ScanLine,
  UploadCloud,
  FileText,
  AlertCircle,
  CheckCircle2,
  Trash2,
  Sparkles,
  ArrowRight,
} from "lucide-react";
import Modal from "../common/Modal";
import Button from "../common/Button";
import Input from "../common/Input";
import { purchaseApi } from "../../api/purchases";
import { extractionApi } from "../../api/extraction";
import { toInputDateFormat } from "../../utils/dateUtils";

export default function AddPurchaseModal({
  isOpen,
  onClose,
  onPurchaseCreated,
  initialTab = "manual",
}) {
  const [activeTab, setActiveTab] = useState(initialTab); // 'manual' | 'receipt' | 'text'

  // Manual & Review Form State
  const initialFormState = {
    productName: "",
    category: "electronics",
    platform: "Amazon",
    seller: "",
    purchaseDate: new Date().toISOString().split("T")[0],
    deliveryDate: "",
    price: "",
    currency: "INR",
    orderId: "",
    returnDays: "7",
    returnEligible: true,
    warrantyMonths: "12",
    hasWarranty: true,
    receiptUrl: "",
  };

  const [formData, setFormData] = useState(initialFormState);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);

  // AI Extraction State
  const [selectedFile, setSelectedFile] = useState(null);
  const [filePreview, setFilePreview] = useState(null);
  const [rawText, setRawText] = useState("");
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractionError, setExtractionError] = useState(null);
  const [isExtractedReview, setIsExtractedReview] = useState(false);

  const resetAll = () => {
    setFormData(initialFormState);
    setSelectedFile(null);
    setFilePreview(null);
    setRawText("");
    setIsExtracting(false);
    setExtractionError(null);
    setIsExtractedReview(false);
    setFormError(null);
    setIsSubmitting(false);
  };

  const handleClose = () => {
    resetAll();
    onClose();
  };

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  // Receipt File Selection
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith("image/")) {
        setExtractionError("Please select a valid image file (JPEG, PNG, WebP)");
        return;
      }
      setSelectedFile(file);
      setFilePreview(URL.createObjectURL(file));
      setExtractionError(null);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith("image/")) {
      setSelectedFile(file);
      setFilePreview(URL.createObjectURL(file));
      setExtractionError(null);
    }
  };

  // AI Extract from Receipt Image
  const handleExtractReceipt = async () => {
    if (!selectedFile) return;
    setIsExtracting(true);
    setExtractionError(null);

    try {
      const extracted = await extractionApi.extractFromReceipt(selectedFile);
      populateExtractedData(extracted);
      setIsExtractedReview(true);
    } catch (err) {
      setExtractionError(err.message || "Failed to extract details from receipt image.");
    } finally {
      setIsExtracting(false);
    }
  };

  // AI Extract from Confirmation Text
  const handleExtractText = async () => {
    if (!rawText.trim()) return;
    setIsExtracting(true);
    setExtractionError(null);

    try {
      const extracted = await extractionApi.extractFromText(rawText);
      populateExtractedData(extracted);
      setIsExtractedReview(true);
    } catch (err) {
      setExtractionError(err.message || "Failed to extract details from text.");
    } finally {
      setIsExtracting(false);
    }
  };

  // Map AI Extraction output to Form State
  const populateExtractedData = (data) => {
    setFormData((prev) => ({
      ...prev,
      productName: data.productName || prev.productName || "",
      category: data.category || prev.category || "electronics",
      platform: data.platform || prev.platform || "Amazon",
      seller: data.seller || prev.seller || "",
      purchaseDate: data.purchaseDate ? toInputDateFormat(data.purchaseDate) : prev.purchaseDate,
      deliveryDate: data.deliveryDate ? toInputDateFormat(data.deliveryDate) : "",
      price: data.price !== null && data.price !== undefined ? String(data.price) : prev.price,
      currency: data.currency || prev.currency || "INR",
      orderId: data.orderId || prev.orderId || "",
      receiptUrl: data.receiptUrl || prev.receiptUrl || "",
      returnDays: data.returnPolicy?.days !== null && data.returnPolicy?.days !== undefined ? String(data.returnPolicy.days) : prev.returnDays,
      returnEligible: data.returnPolicy?.eligible ?? true,
      warrantyMonths: data.warranty?.durationMonths !== null && data.warranty?.durationMonths !== undefined ? String(data.warranty.durationMonths) : prev.warrantyMonths,
      hasWarranty: data.warranty?.hasWarranty ?? true,
    }));
  };

  // Final Form Submission to POST /api/purchases
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.productName.trim()) {
      setFormError("Product name is required.");
      return;
    }

    setIsSubmitting(true);
    setFormError(null);

    try {
      const payload = {
        productName: formData.productName.trim(),
        category: formData.category || "general",
        platform: formData.platform || "Unknown Platform",
        seller: formData.seller ? formData.seller.trim() : null,
        purchaseDate: formData.purchaseDate || new Date().toISOString(),
        deliveryDate: formData.deliveryDate ? formData.deliveryDate : null,
        price: formData.price !== "" ? Number(formData.price) : 0,
        currency: (formData.currency || "INR").toUpperCase(),
        orderId: formData.orderId ? formData.orderId.trim() : null,
        receiptUrl: formData.receiptUrl || null,
        returnPolicy: {
          eligible: Boolean(formData.returnEligible),
          days: formData.returnDays !== "" ? Number(formData.returnDays) : 7,
          source: isExtractedReview ? "AI Extracted" : "User Specified",
        },
        warranty: {
          hasWarranty: Boolean(formData.hasWarranty),
          durationMonths: formData.warrantyMonths !== "" ? Number(formData.warrantyMonths) : 12,
          source: isExtractedReview ? "AI Extracted" : "User Specified",
        },
      };

      const newPurchase = await purchaseApi.createPurchase(payload);
      if (onPurchaseCreated) {
        onPurchaseCreated(newPurchase);
      }
      handleClose();
    } catch (err) {
      setFormError(err.message || "Failed to save purchase to database.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={isExtractedReview ? "Review & Confirm Purchase" : "Add New Purchase"}
      subtitle={
        isExtractedReview
          ? "Verify and refine the AI-extracted details before saving to MongoDB."
          : "Keep track of return deadlines, warranties, and receipts."
      }
      maxWidth="max-w-2xl"
    >
      <div className="space-y-5">
        {/* Navigation Tabs (only if not in review mode) */}
        {!isExtractedReview && (
          <div className="flex items-center p-1 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg gap-1">
            <button
              type="button"
              onClick={() => {
                setActiveTab("manual");
                setExtractionError(null);
              }}
              className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-md text-xs font-medium transition-all ${
                activeTab === "manual"
                  ? "bg-white text-[#2563EB] shadow-sm font-semibold border border-[#E2E8F0]"
                  : "text-[#64748B] hover:text-[#0F172A]"
              }`}
            >
              <FileEdit className="w-3.5 h-3.5" />
              <span>Manual Entry</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab("receipt");
                setExtractionError(null);
              }}
              className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-md text-xs font-medium transition-all ${
                activeTab === "receipt"
                  ? "bg-white text-[#2563EB] shadow-sm font-semibold border border-[#E2E8F0]"
                  : "text-[#64748B] hover:text-[#0F172A]"
              }`}
            >
              <ScanLine className="w-3.5 h-3.5" />
              <span>Scan Receipt (AI)</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab("text");
                setExtractionError(null);
              }}
              className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-md text-xs font-medium transition-all ${
                activeTab === "text"
                  ? "bg-white text-[#2563EB] shadow-sm font-semibold border border-[#E2E8F0]"
                  : "text-[#64748B] hover:text-[#0F172A]"
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Paste Text (AI)</span>
            </button>
          </div>
        )}

        {/* TAB B: Scan Receipt */}
        {activeTab === "receipt" && !isExtractedReview && (
          <div className="space-y-4">
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-xl p-6 text-center transition-colors flex flex-col items-center justify-center ${
                filePreview
                  ? "border-[#2563EB] bg-blue-50/20"
                  : "border-[#E2E8F0] hover:border-slate-400 bg-[#F8FAFC]"
              }`}
            >
              {filePreview ? (
                <div className="space-y-3 flex flex-col items-center">
                  <div className="relative max-h-48 overflow-hidden rounded-lg border border-[#E2E8F0] bg-white p-1 shadow-sm">
                    <img
                      src={filePreview}
                      alt="Receipt Preview"
                      className="max-h-44 object-contain rounded"
                    />
                  </div>
                  <div className="flex items-center gap-2 text-xs text-[#0F172A] font-medium">
                    <span>{selectedFile?.name}</span>
                    <span className="text-[#64748B]">
                      ({Math.round((selectedFile?.size || 0) / 1024)} KB)
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedFile(null);
                        setFilePreview(null);
                      }}
                      className="text-red-500 hover:text-red-700 p-1"
                      title="Remove image"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center text-[#2563EB] mb-3">
                    <UploadCloud className="w-6 h-6" />
                  </div>
                  <h4 className="text-sm font-semibold text-[#0F172A]">
                    Upload a receipt image
                  </h4>
                  <p className="text-xs text-[#64748B] mt-1 max-w-sm">
                    Drag and drop your receipt here, or browse files from your computer.
                  </p>
                  <label className="mt-4 inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#2563EB] bg-blue-50 hover:bg-blue-100 rounded-lg cursor-pointer transition-colors border border-blue-200">
                    <ScanLine className="w-3.5 h-3.5" />
                    <span>Browse Image</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>
                  <p className="text-[11px] text-[#94A3B8] mt-2">
                    Supports JPEG, PNG, WebP (up to 10MB)
                  </p>
                </>
              )}
            </div>

            {extractionError && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2.5 text-xs text-red-700">
                <AlertCircle className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" />
                <span>{extractionError}</span>
              </div>
            )}

            <div className="flex justify-end gap-3 pt-2">
              <Button variant="outline" onClick={handleClose}>
                Cancel
              </Button>
              <Button
                variant="primary"
                disabled={!selectedFile || isExtracting}
                loading={isExtracting}
                onClick={handleExtractReceipt}
                icon={Sparkles}
              >
                {isExtracting ? "Extracting with Gemini..." : "Extract with AI"}
              </Button>
            </div>
          </div>
        )}

        {/* TAB C: Paste Text */}
        {activeTab === "text" && !isExtractedReview && (
          <div className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-[#0F172A] block mb-1.5">
                Paste Order Confirmation or Email Text
              </label>
              <textarea
                rows={6}
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
                placeholder="Paste your order confirmation email, Amazon delivery update, or invoice text here..."
                className="w-full rounded-lg border border-[#E2E8F0] p-3 text-xs text-[#0F172A] placeholder-[#94A3B8] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/10 font-mono"
              />
              <p className="text-[11px] text-[#64748B] mt-1">
                Gemini AI will parse product name, order ID, price, date, return policy, and warranty.
              </p>
            </div>

            {extractionError && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2.5 text-xs text-red-700">
                <AlertCircle className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" />
                <span>{extractionError}</span>
              </div>
            )}

            <div className="flex justify-end gap-3 pt-2">
              <Button variant="outline" onClick={handleClose}>
                Cancel
              </Button>
              <Button
                variant="primary"
                disabled={!rawText.trim() || isExtracting}
                loading={isExtracting}
                onClick={handleExtractText}
                icon={Sparkles}
              >
                {isExtracting ? "Extracting with Gemini..." : "Extract with AI"}
              </Button>
            </div>
          </div>
        )}

        {/* TAB A: Manual Entry OR AI Extracted Review Form */}
        {(activeTab === "manual" || isExtractedReview) && (
          <form onSubmit={handleSubmit} className="space-y-4">
            {isExtractedReview && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg flex items-center justify-between text-xs text-emerald-800">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0" />
                  <span>
                    AI extraction complete. Please review and adjust fields before saving.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsExtractedReview(false)}
                  className="text-xs font-semibold text-emerald-900 hover:underline"
                >
                  Back to scan
                </button>
              </div>
            )}

            {formError && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2.5 text-xs text-red-700">
                <AlertCircle className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" />
                <span>{formError}</span>
              </div>
            )}

            <div className="space-y-3.5">
              {/* Product Name */}
              <Input
                label="Product Name"
                required
                placeholder="e.g. Sony WH-1000XM5 Wireless Headphones"
                value={formData.productName}
                onChange={(e) => handleInputChange("productName", e.target.value)}
              />

              {/* Platform & Seller */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input
                  label="Platform / Store"
                  placeholder="e.g. Amazon, Flipkart, Apple, Croma"
                  value={formData.platform}
                  onChange={(e) => handleInputChange("platform", e.target.value)}
                />
                <Input
                  label="Seller Name"
                  placeholder="e.g. Appario Retail Pvt Ltd"
                  value={formData.seller}
                  onChange={(e) => handleInputChange("seller", e.target.value)}
                />
              </div>

              {/* Category & Order ID */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-[#0F172A]">
                    Category
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => handleInputChange("category", e.target.value)}
                    className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/10"
                  >
                    <option value="electronics">Electronics & Audio</option>
                    <option value="appliances">Home & Kitchen Appliances</option>
                    <option value="fashion">Fashion & Apparel</option>
                    <option value="footwear">Footwear</option>
                    <option value="beauty">Beauty & Personal Care</option>
                    <option value="books">Books & Media</option>
                    <option value="fitness">Fitness & Sports</option>
                    <option value="general">General / Other</option>
                  </select>
                </div>
                <Input
                  label="Order ID"
                  placeholder="e.g. 408-1234567-8901234"
                  value={formData.orderId}
                  onChange={(e) => handleInputChange("orderId", e.target.value)}
                />
              </div>

              {/* Price & Currency */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input
                  label="Price Paid"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="e.g. 24990"
                  value={formData.price}
                  onChange={(e) => handleInputChange("price", e.target.value)}
                />
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-[#0F172A]">
                    Currency
                  </label>
                  <select
                    value={formData.currency}
                    onChange={(e) => handleInputChange("currency", e.target.value)}
                    className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/10"
                  >
                    <option value="INR">INR (₹)</option>
                    <option value="USD">USD ($)</option>
                    <option value="EUR">EUR (€)</option>
                    <option value="GBP">GBP (£)</option>
                  </select>
                </div>
              </div>

              {/* Purchase Date & Delivery Date */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input
                  label="Purchase Date"
                  type="date"
                  required
                  value={formData.purchaseDate}
                  onChange={(e) => handleInputChange("purchaseDate", e.target.value)}
                />
                <Input
                  label="Delivery Date (Optional)"
                  type="date"
                  value={formData.deliveryDate}
                  onChange={(e) => handleInputChange("deliveryDate", e.target.value)}
                  helperText="Return window is calculated from delivery date when provided"
                />
              </div>

              {/* Return Policy & Warranty Overrides */}
              <div className="p-3.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg space-y-3">
                <span className="text-xs font-semibold text-[#0F172A] block">
                  Policy & Deadline Settings
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Input
                    label="Return Window (Days)"
                    type="number"
                    min="0"
                    placeholder="7"
                    value={formData.returnDays}
                    onChange={(e) => handleInputChange("returnDays", e.target.value)}
                  />
                  <Input
                    label="Warranty Period (Months)"
                    type="number"
                    min="0"
                    placeholder="12"
                    value={formData.warrantyMonths}
                    onChange={(e) => handleInputChange("warrantyMonths", e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#E2E8F0]">
              <Button variant="outline" onClick={handleClose}>
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                loading={isSubmitting}
                icon={ArrowRight}
              >
                {isSubmitting ? "Saving to MongoDB..." : "Save Purchase"}
              </Button>
            </div>
          </form>
        )}
      </div>
    </Modal>
  );
}
