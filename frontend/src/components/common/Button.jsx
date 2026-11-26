import React from "react";
import { Loader2 } from "lucide-react";

export default function Button({
  children,
  type = "button",
  variant = "primary", // primary | secondary | outline | danger | ghost
  size = "md", // sm | md | lg
  loading = false,
  disabled = false,
  icon: Icon,
  className = "",
  onClick,
  ...props
}) {
  const baseStyles =
    "inline-flex items-center justify-center font-medium transition-colors duration-150 rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-1 disabled:opacity-50 disabled:cursor-not-allowed select-none";

  const sizeStyles = {
    sm: "px-3 py-1.5 text-xs gap-1.5",
    md: "px-4 py-2 text-sm gap-2",
    lg: "px-5 py-2.5 text-base gap-2.5",
  };

  const variantStyles = {
    primary:
      "bg-[#2563EB] hover:bg-[#1D4ED8] text-white focus:ring-[#2563EB] shadow-sm",
    secondary:
      "bg-[#F8FAFC] hover:bg-[#F1F5F9] text-[#0F172A] border border-[#E2E8F0] focus:ring-slate-400",
    outline:
      "bg-white hover:bg-slate-50 text-[#0F172A] border border-[#E2E8F0] focus:ring-slate-400",
    danger:
      "bg-[#DC2626] hover:bg-red-700 text-white focus:ring-red-500 shadow-sm",
    dangerOutline:
      "bg-white hover:bg-red-50 text-[#DC2626] border border-red-200 focus:ring-red-400",
    ghost:
      "bg-transparent hover:bg-slate-100 text-[#64748B] hover:text-[#0F172A] focus:ring-slate-400",
  };

  return (
    <button
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      className={`${baseStyles} ${sizeStyles[size]} ${variantStyles[variant] || variantStyles.primary} ${className}`}
      {...props}
    >
      {loading ? (
        <Loader2 className="w-4 h-4 animate-spin text-current" />
      ) : Icon ? (
        <Icon className="w-4 h-4 text-current" />
      ) : null}
      {children}
    </button>
  );
}
