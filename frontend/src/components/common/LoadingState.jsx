import React from "react";
import { Loader2 } from "lucide-react";

export default function LoadingState({
  message = "Loading...",
  subtext = "Please wait a moment",
  className = "py-16",
}) {
  return (
    <div className={`flex flex-col items-center justify-center text-center ${className}`}>
      <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center mb-3">
        <Loader2 className="w-5 h-5 text-[#2563EB] animate-spin" />
      </div>
      <p className="text-sm font-medium text-[#0F172A]">{message}</p>
      {subtext && <p className="text-xs text-[#64748B] mt-1">{subtext}</p>}
    </div>
  );
}
