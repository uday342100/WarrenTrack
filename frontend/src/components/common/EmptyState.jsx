import React from "react";
import { PackageOpen } from "lucide-react";
import Button from "./Button";

export default function EmptyState({
  title = "No purchases yet",
  description = "Add a purchase or scan a receipt to start tracking your return windows and warranties.",
  icon: Icon = PackageOpen,
  primaryActionLabel,
  onPrimaryAction,
  secondaryActionLabel,
  onSecondaryAction,
  className = "py-16",
}) {
  return (
    <div className={`flex flex-col items-center justify-center text-center px-4 ${className}`}>
      <div className="w-14 h-14 rounded-full bg-slate-100 flex items-center justify-center mb-4 border border-[#E2E8F0]">
        <Icon className="w-7 h-7 text-[#64748B]" />
      </div>
      <h3 className="text-base font-semibold text-[#0F172A]">{title}</h3>
      <p className="text-sm text-[#64748B] max-w-sm mt-1 mb-6 leading-relaxed">
        {description}
      </p>
      {(primaryActionLabel || secondaryActionLabel) && (
        <div className="flex flex-wrap items-center justify-center gap-3">
          {primaryActionLabel && onPrimaryAction && (
            <Button onClick={onPrimaryAction} variant="primary">
              {primaryActionLabel}
            </Button>
          )}
          {secondaryActionLabel && onSecondaryAction && (
            <Button onClick={onSecondaryAction} variant="outline">
              {secondaryActionLabel}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
