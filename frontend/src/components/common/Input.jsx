import React from "react";

export default function Input({
  label,
  error,
  helperText,
  id,
  type = "text",
  required = false,
  className = "",
  containerClassName = "",
  icon: Icon,
  ...props
}) {
  const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, "-") : undefined);

  return (
    <div className={`flex flex-col gap-1.5 ${containerClassName}`}>
      {label && (
        <label
          htmlFor={inputId}
          className="text-xs font-semibold text-[#0F172A] flex items-center gap-1"
        >
          {label}
          {required && <span className="text-[#DC2626]">*</span>}
        </label>
      )}
      <div className="relative flex items-center">
        {Icon && (
          <div className="absolute left-3 text-[#64748B] pointer-events-none">
            <Icon className="w-4 h-4" />
          </div>
        )}
        <input
          id={inputId}
          type={type}
          required={required}
          className={`w-full rounded-lg border bg-white px-3.5 py-2 text-sm text-[#0F172A] placeholder-[#94A3B8] transition-colors focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/10 disabled:bg-slate-50 disabled:text-slate-400 ${
            Icon ? "pl-9" : ""
          } ${
            error
              ? "border-[#DC2626] focus:border-[#DC2626] focus:ring-red-100"
              : "border-[#E2E8F0]"
          } ${className}`}
          {...props}
        />
      </div>
      {error && <span className="text-xs text-[#DC2626] font-medium">{error}</span>}
      {!error && helperText && (
        <span className="text-xs text-[#64748B]">{helperText}</span>
      )}
    </div>
  );
}
