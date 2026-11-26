import React from "react";

export default function SummaryCard({
  title,
  value,
  subtitle,
  icon: Icon,
  variant = "default", // default | warning | success | danger
  onClick,
}) {
  const variantStyles = {
    default: {
      iconBg: "bg-blue-50",
      iconColor: "text-[#2563EB]",
      border: "border-[#E2E8F0]",
    },
    warning: {
      iconBg: "bg-amber-50",
      iconColor: "text-[#D97706]",
      border: "border-amber-200",
    },
    success: {
      iconBg: "bg-emerald-50",
      iconColor: "text-[#16A34A]",
      border: "border-emerald-200",
    },
    danger: {
      iconBg: "bg-rose-50",
      iconColor: "text-[#DC2626]",
      border: "border-rose-200",
    },
  };

  const style = variantStyles[variant] || variantStyles.default;

  return (
    <div
      onClick={onClick}
      className={`bg-white rounded-xl border ${style.border} p-5 shadow-sm transition-all hover:shadow-md ${
        onClick ? "cursor-pointer hover:border-[#2563EB]/40" : ""
      }`}
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-[#64748B] uppercase tracking-wider">
          {title}
        </span>
        <div className={`w-9 h-9 rounded-lg ${style.iconBg} ${style.iconColor} flex items-center justify-center`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
      <div className="mt-3">
        <div className="text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight">
          {value}
        </div>
        {subtitle && (
          <p className="text-xs text-[#64748B] mt-1 font-medium">{subtitle}</p>
        )}
      </div>
    </div>
  );
}
