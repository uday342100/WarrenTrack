import React, { useState, useEffect, useCallback } from "react";
import {
  Mail,
  Copy,
  Check,
  RefreshCw,
  FileText,
  Shield,
  HelpCircle,
  AlertCircle,
} from "lucide-react";
import Modal from "../common/Modal";
import Button from "../common/Button";
import { messageApi } from "../../api/messages";

export default function MessageGeneratorModal({
  isOpen,
  onClose,
  purchase,
  initialType = "return",
}) {
  const [type, setType] = useState(initialType);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [generatedData, setGeneratedData] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setType(initialType);
      setGeneratedData(null);
      setError(null);
      setCopied(false);
    }
  }, [isOpen, initialType]);

  const handleGenerate = useCallback(async (selectedType = type) => {
    if (!purchase) return;
    setLoading(true);
    setError(null);
    setCopied(false);

    try {
      const data = await messageApi.generateMessage({
        purchaseId: purchase._id,
        purchase: !purchase._id ? purchase : undefined,
        type: selectedType,
      });
      setGeneratedData(data);
    } catch (err) {
      setError(err.message || "Failed to generate message with AI");
    } finally {
      setLoading(false);
    }
  }, [purchase, type]);

  // Auto-generate on modal open or type switch
  useEffect(() => {
    if (isOpen && purchase && !generatedData && !loading && !error) {
      handleGenerate(type);
    }
  }, [isOpen, purchase, type, generatedData, loading, error, handleGenerate]);

  const handleTypeChange = (newType) => {
    setType(newType);
    setGeneratedData(null);
    handleGenerate(newType);
  };

  const handleCopy = async () => {
    if (!generatedData) return;
    const fullText = `Subject: ${generatedData.subject || ""}\n\n${generatedData.body || ""}`;
    try {
      await navigator.clipboard.writeText(fullText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const tabs = [
    { id: "return", label: "Return Request", icon: FileText },
    { id: "warranty", label: "Warranty Claim", icon: Shield },
    { id: "support", label: "Support Inquiry", icon: HelpCircle },
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="AI Message Assistant"
      subtitle={`Generate a formal message for ${purchase?.productName || "your purchase"}`}
      maxWidth="max-w-2xl"
      footer={
        <div className="flex items-center justify-between w-full">
          <div className="text-[11px] text-[#64748B]">
            AI-assisted draft • Please review before sending
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={onClose}>
              Close
            </Button>
            {generatedData && (
              <Button
                variant="primary"
                size="sm"
                onClick={handleCopy}
                icon={copied ? Check : Copy}
              >
                {copied ? "Copied to Clipboard!" : "Copy Full Message"}
              </Button>
            )}
          </div>
        </div>
      }
    >
      <div className="space-y-4">
        {/* Type selector tabs */}
        <div className="flex items-center p-1 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg gap-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = type === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleTypeChange(tab.id)}
                disabled={loading}
                className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-md text-xs font-medium transition-all ${
                  active
                    ? "bg-white text-[#2563EB] shadow-sm font-semibold border border-[#E2E8F0]"
                    : "text-[#64748B] hover:text-[#0F172A]"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Content Area */}
        {loading && (
          <div className="py-12 flex flex-col items-center justify-center text-center">
            <RefreshCw className="w-6 h-6 text-[#2563EB] animate-spin mb-3" />
            <p className="text-sm font-medium text-[#0F172A]">
              Generating {type} message with Gemini AI...
            </p>
            <p className="text-xs text-[#64748B] mt-1">
              Formatting product details, order ID, and policy references
            </p>
          </div>
        )}

        {error && !loading && (
          <div className="p-4 rounded-lg bg-red-50 border border-red-200 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-[#DC2626] shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm font-medium text-[#DC2626]">Generation failed</p>
              <p className="text-xs text-red-700 mt-0.5">{error}</p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleGenerate(type)}
                className="mt-3 bg-white"
                icon={RefreshCw}
              >
                Retry
              </Button>
            </div>
          </div>
        )}

        {generatedData && !loading && (
          <div className="space-y-3">
            {/* Recipient Hint / Context */}
            {generatedData.recipientHint && (
              <div className="flex items-center gap-2 text-xs bg-slate-50 border border-[#E2E8F0] px-3 py-2 rounded-lg text-[#64748B]">
                <Mail className="w-3.5 h-3.5 text-[#2563EB]" />
                <span>
                  <strong>Suggested Recipient:</strong> {generatedData.recipientHint}
                </span>
              </div>
            )}

            {/* Subject Line */}
            {generatedData.subject && (
              <div className="border border-[#E2E8F0] rounded-lg p-3 bg-[#F8FAFC]">
                <div className="text-[11px] font-semibold text-[#64748B] uppercase tracking-wider mb-1">
                  Subject Line
                </div>
                <div className="text-sm font-medium text-[#0F172A]">
                  {generatedData.subject}
                </div>
              </div>
            )}

            {/* Body */}
            <div className="border border-[#E2E8F0] rounded-lg p-3.5 bg-white">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-semibold text-[#64748B] uppercase tracking-wider">
                  Message Body
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleGenerate(type)}
                  icon={RefreshCw}
                  className="text-xs py-1 px-2 h-auto"
                >
                  Regenerate
                </Button>
              </div>
              <div className="text-xs text-[#0F172A] whitespace-pre-wrap leading-relaxed font-mono bg-slate-50 p-3 rounded border border-slate-200">
                {generatedData.body}
              </div>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
