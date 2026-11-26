import React from "react";
import { AlertCircle, RefreshCw } from "lucide-react";
import Button from "./Button";

export default function ErrorState({
  title = "Unable to load data",
  message = "An error occurred while communicating with the backend server.",
  onRetry,
  className = "py-16",
}) {
  return (
    <div className={`flex flex-col items-center justify-center text-center px-4 ${className}`}>
      <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center mb-3 border border-red-200">
        <AlertCircle className="w-6 h-6 text-[#DC2626]" />
      </div>
      <h3 className="text-base font-semibold text-[#0F172A]">{title}</h3>
      <p className="text-sm text-[#64748B] max-w-md mt-1 mb-5">{message}</p>
      {onRetry && (
        <Button onClick={onRetry} variant="outline" size="sm" icon={RefreshCw}>
          Try Again
        </Button>
      )}
    </div>
  );
}
