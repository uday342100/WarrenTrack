/**
 * Currency, text, and general formatting utilities
 */

/**
 * Format currency with proper symbol (₹ for INR, $ for USD, etc.)
 */
export function formatCurrency(amount, currency = "INR") {
  if (amount === null || amount === undefined || isNaN(amount)) {
    return "Not provided";
  }

  const curr = (currency || "INR").toUpperCase();

  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: curr,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    // Fallback if currency code is unusual
    return `${curr} ${Number(amount).toLocaleString("en-IN")}`;
  }
}

/**
 * Truncate long strings safely
 */
export function truncateText(text, maxLength = 50) {
  if (!text) return "";
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength)}...`;
}

/**
 * Returns a readable status badge styling config
 */
export function getStatusConfig(status) {
  switch (status) {
    case "closing-soon":
      return {
        label: "Closing Soon",
        bg: "bg-amber-50",
        text: "text-amber-700",
        border: "border-amber-200",
        dot: "bg-amber-500",
      };
    case "under-warranty":
    case "active":
      return {
        label: "Active",
        bg: "bg-emerald-50",
        text: "text-emerald-700",
        border: "border-emerald-200",
        dot: "bg-emerald-500",
      };
    case "expired":
      return {
        label: "Expired",
        bg: "bg-rose-50",
        text: "text-rose-700",
        border: "border-rose-200",
        dot: "bg-rose-500",
      };
    default:
      return {
        label: status || "Active",
        bg: "bg-slate-50",
        text: "text-slate-700",
        border: "border-slate-200",
        dot: "bg-slate-400",
      };
  }
}
