import React, { useState, useEffect, useRef } from "react";
import {
  UploadCloud,
  FileText,
  Trash2,
  Send,
  Sparkles,
  Shield,
  RotateCcw,
  BookOpen,
  AlertCircle,
  Loader2,
  ExternalLink,
  CheckCircle2,
  X,
} from "lucide-react";
import Button from "../components/common/Button";
import LoadingState from "../components/common/LoadingState";
import ErrorState from "../components/common/ErrorState";
import { knowledgeApi } from "../api/knowledge";
import { formatDate } from "../utils/dateUtils";

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;

const EXAMPLE_QUESTIONS = [
  "How many total purchases do I have and what is my total spend?",
  "Which of my purchases have return deadlines or warranties expiring soon?",
  "Does my product warranty cover accidental damage?",
  "What conditions are excluded from warranty coverage?",
  "What is the return period and what documents are required?",
  "Can I return a product after opening its packaging?",
];

export default function KnowledgeAssistantPage() {
  // Documents state
  const [documents, setDocuments] = useState([]);
  const [docsLoading, setDocsLoading] = useState(true);
  const [docsError, setDocsError] = useState(null);

  // Upload state
  const [documentType, setDocumentType] = useState("warranty");
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState(null);
  const [uploadSuccess, setUploadSuccess] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const fileInputRef = useRef(null);

  // Chat state
  const [scopeFilter, setScopeFilter] = useState("all"); // "all" | "warranty" | "return"
  const [selectedDocId, setSelectedDocId] = useState(null);
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [isSending, setIsSending] = useState(false);
  const [chatError, setChatError] = useState(null);
  const chatEndRef = useRef(null);
  const nextMessageIdRef = useRef(1);

  const loadDocuments = async () => {
    setDocsLoading(true);
    setDocsError(null);
    try {
      const list = await knowledgeApi.getDocuments();
      setDocuments(list);
    } catch (err) {
      setDocsError(err.message || "Failed to load uploaded policy documents.");
    } finally {
      setDocsLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    (async () => {
      setDocsLoading(true);
      setDocsError(null);
      try {
        const list = await knowledgeApi.getDocuments();
        if (active) setDocuments(list);
      } catch (err) {
        if (active) setDocsError(err.message || "Failed to load uploaded policy documents.");
      } finally {
        if (active) setDocsLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isSending]);

  const validateAndUploadFile = async (file) => {
    if (!file) return;
    setUploadError(null);
    setUploadSuccess(null);

    const isPdf =
      file.type === "application/pdf" ||
      file.name.toLowerCase().endsWith(".pdf");

    if (!isPdf) {
      setUploadError("Only PDF files (.pdf) are supported.");
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setUploadError("File exceeds the 5 MB size limit.");
      return;
    }

    setIsUploading(true);
    try {
      const created = await knowledgeApi.uploadDocument(file, documentType);
      setDocuments((prev) => [created, ...prev]);
      setUploadSuccess(
        `Indexed "${created.fileName}" (${created.pageCount} page${created.pageCount === 1 ? "" : "s"}, ${created.chunkCount} chunks).`
      );
    } catch (err) {
      setUploadError(err.message || "Failed to upload and index PDF.");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleFileInputChange = (e) => {
    const file = e.target.files?.[0];
    if (file) validateAndUploadFile(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) validateAndUploadFile(file);
  };

  const handleDeleteDocument = async (doc) => {
    if (
      !window.confirm(
        `Delete "${doc.fileName}" and remove all of its indexed search chunks?`
      )
    ) {
      return;
    }

    setDeletingId(doc._id);
    setUploadError(null);
    try {
      await knowledgeApi.deleteDocument(doc._id);
      setDocuments((prev) => prev.filter((item) => item._id !== doc._id));
      if (selectedDocId === doc._id) {
        setSelectedDocId(null);
      }
    } catch (err) {
      setUploadError(err.message || "Failed to delete document.");
    } finally {
      setDeletingId(null);
    }
  };

  const handleAskQuestion = async (customQuestion = null) => {
    const text = (customQuestion !== null ? customQuestion : question).trim();
    if (!text || isSending) return;

    setChatError(null);
    if (customQuestion === null) {
      setQuestion("");
    }

    const userMsg = {
      id: `u_${nextMessageIdRef.current++}`,
      role: "user",
      content: text,
    };

    setMessages((prev) => [...prev, userMsg]);
    setIsSending(true);

    try {
      const result = await knowledgeApi.chat({
        question: text,
        documentType: selectedDocId ? "all" : scopeFilter,
        documentId: selectedDocId,
      });

      const assistantMsg = {
        id: `a_${nextMessageIdRef.current++}`,
        role: "assistant",
        content: result.answer,
        sources: result.sources || [],
        retrievedCount: result.retrievedCount || 0,
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      setChatError(err.message || "Failed to get a response from the AI assistant.");
    } finally {
      setIsSending(false);
    }
  };

  const handleChatSubmit = (e) => {
    e.preventDefault();
    handleAskQuestion();
  };

  const selectedDoc = documents.find((d) => d._id === selectedDocId) || null;

  const formatBytes = (bytes) => {
    if (!bytes) return "";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Column: PDF Upload & Uploaded Documents */}
      <div className="lg:col-span-5 xl:col-span-4 space-y-5">
        {/* Upload Card */}
        <section className="bg-white dark:bg-neutral-950 rounded-xl border border-[#E2E8F0] dark:border-neutral-800 p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-[#0F172A] dark:text-slate-100">
                Upload Policy PDF
              </h2>
              <p className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5">
                PDF only, max 5 MB per document
              </p>
            </div>
            <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-[#2563EB] dark:text-blue-400 flex items-center justify-center">
              <FileText className="w-4 h-4" />
            </div>
          </div>

          {/* Document Type Selector */}
          <div>
            <label className="block text-xs font-semibold text-[#0F172A] dark:text-slate-200 mb-2">
              Policy Document Type
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setDocumentType("warranty")}
                disabled={isUploading}
                className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                  documentType === "warranty"
                    ? "bg-blue-50 dark:bg-blue-950/60 border-[#2563EB] text-[#2563EB] dark:text-blue-400"
                    : "bg-white dark:bg-neutral-900 border-[#E2E8F0] dark:border-neutral-700 text-[#64748B] dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-neutral-800"
                }`}
              >
                <Shield className="w-3.5 h-3.5" />
                Warranty Policy
              </button>
              <button
                type="button"
                onClick={() => setDocumentType("return")}
                disabled={isUploading}
                className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                  documentType === "return"
                    ? "bg-emerald-50 dark:bg-emerald-950/50 border-emerald-600 text-emerald-700 dark:text-emerald-400"
                    : "bg-white dark:bg-neutral-900 border-[#E2E8F0] dark:border-neutral-700 text-[#64748B] dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-neutral-800"
                }`}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Return Policy
              </button>
            </div>
          </div>

          {/* Drop Zone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            onClick={() => !isUploading && fileInputRef.current?.click()}
            className={`rounded-xl border-2 border-dashed p-5 text-center cursor-pointer transition-colors ${
              isDragging
                ? "border-[#2563EB] bg-blue-50/70 dark:bg-blue-950/30"
                : "border-[#CBD5E1] dark:border-neutral-700 hover:border-[#2563EB] hover:bg-slate-50/70 dark:hover:bg-neutral-900"
            } ${isUploading ? "opacity-70 cursor-not-allowed" : ""}`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="application/pdf,.pdf"
              onChange={handleFileInputChange}
              className="hidden"
              disabled={isUploading}
            />
            {isUploading ? (
              <div className="flex flex-col items-center gap-2 py-2">
                <Loader2 className="w-7 h-7 text-[#2563EB] animate-spin" />
                <p className="text-xs font-semibold text-[#0F172A] dark:text-slate-100">
                  Extracting text & generating embeddings...
                </p>
                <p className="text-[11px] text-[#64748B] dark:text-slate-400">
                  This may take a few seconds
                </p>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2 py-1">
                <div className="w-10 h-10 rounded-full bg-blue-50 dark:bg-blue-950/50 text-[#2563EB] dark:text-blue-400 flex items-center justify-center">
                  <UploadCloud className="w-5 h-5" />
                </div>
                <p className="text-xs font-semibold text-[#0F172A] dark:text-slate-100">
                  Drop your PDF here, or <span className="text-[#2563EB]">browse</span>
                </p>
                <p className="text-[11px] text-[#64748B] dark:text-slate-400">
                  Supports warranty booklets & return terms PDFs
                </p>
              </div>
            )}
          </div>

          {uploadError && (
            <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 flex items-start gap-2 text-xs text-[#DC2626] dark:text-red-400">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{uploadError}</span>
            </div>
          )}

          {uploadSuccess && (
            <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 flex items-start gap-2 text-xs text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{uploadSuccess}</span>
            </div>
          )}
        </section>

        {/* Uploaded Documents Card */}
        <section className="bg-white dark:bg-neutral-950 rounded-xl border border-[#E2E8F0] dark:border-neutral-800 p-5 shadow-sm space-y-3.5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#0F172A] dark:text-slate-100">
              Uploaded Policies ({documents.length})
            </h2>
            {selectedDocId && (
              <button
                type="button"
                onClick={() => setSelectedDocId(null)}
                className="text-[11px] font-medium text-[#2563EB] hover:underline flex items-center gap-1"
              >
                <X className="w-3 h-3" />
                Clear selection
              </button>
            )}
          </div>

          {docsLoading ? (
            <LoadingState
              message="Loading policy library..."
              subtext=""
              className="py-8"
            />
          ) : docsError ? (
            <ErrorState
              title="Could not load documents"
              message={docsError}
              onRetry={loadDocuments}
              className="py-6"
            />
          ) : documents.length === 0 ? (
            <div className="py-8 text-center border border-dashed border-[#E2E8F0] dark:border-neutral-800 rounded-lg px-4">
              <BookOpen className="w-7 h-7 text-[#94A3B8] mx-auto mb-2" />
              <p className="text-xs font-medium text-[#0F172A] dark:text-slate-200">
                No policy PDFs uploaded yet
              </p>
              <p className="text-[11px] text-[#64748B] dark:text-slate-400 mt-1">
                Upload a warranty or return policy PDF above to start asking questions.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
              {documents.map((doc) => {
                const isWarranty = doc.documentType === "warranty";
                const isSelected = selectedDocId === doc._id;

                return (
                  <div
                    key={doc._id}
                    onClick={() =>
                      setSelectedDocId((prev) => (prev === doc._id ? null : doc._id))
                    }
                    className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                      isSelected
                        ? "border-[#2563EB] bg-blue-50/50 dark:bg-blue-950/30"
                        : "border-[#E2E8F0] dark:border-neutral-800 hover:bg-slate-50 dark:hover:bg-neutral-900"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <p
                          className="text-xs font-semibold text-[#0F172A] dark:text-slate-100 truncate"
                          title={doc.fileName}
                        >
                          {doc.fileName}
                        </p>
                        <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                              isWarranty
                                ? "bg-blue-50 text-[#2563EB] border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800"
                                : "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800"
                            }`}
                          >
                            {isWarranty ? "Warranty Policy" : "Return Policy"}
                          </span>
                          <span className="text-[10px] text-[#64748B] dark:text-slate-400">
                            {doc.pageCount} pg • {doc.chunkCount} chunks
                            {doc.fileSize ? ` • ${formatBytes(doc.fileSize)}` : ""}
                          </span>
                        </div>
                        <p className="text-[10px] text-[#94A3B8] mt-1">
                          Uploaded {formatDate(doc.createdAt)}
                        </p>
                      </div>

                      <div
                        className="flex items-center gap-1 shrink-0"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {doc.fileUrl && (
                          <a
                            href={doc.fileUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="p-1.5 rounded text-[#64748B] hover:text-[#2563EB] hover:bg-blue-50 dark:hover:bg-neutral-800"
                            title="Open PDF"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                        <button
                          type="button"
                          disabled={deletingId === doc._id}
                          onClick={() => handleDeleteDocument(doc)}
                          className="p-1.5 rounded text-[#64748B] hover:text-[#DC2626] hover:bg-red-50 dark:hover:bg-red-950/40 disabled:opacity-50"
                          title="Delete document"
                        >
                          {deletingId === doc._id ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Trash2 className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Right Column: AI Knowledge Chat */}
      <section className="lg:col-span-7 xl:col-span-8 bg-white dark:bg-neutral-950 rounded-xl border border-[#E2E8F0] dark:border-neutral-800 shadow-sm flex flex-col h-[calc(100vh-11rem)] min-h-[540px]">
        {/* Chat Top Bar & Scope Filter */}
        <div className="px-5 py-3.5 border-b border-[#E2E8F0] dark:border-neutral-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#2563EB] text-white flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#0F172A] dark:text-slate-100">
                Policy Q&amp;A Assistant
              </h2>
              <p className="text-[11px] text-[#64748B] dark:text-slate-400">
                {selectedDoc
                  ? `Focused on: ${selectedDoc.fileName}`
                  : "Point-wise answers grounded in your saved purchases & policy PDFs"}
              </p>
            </div>
          </div>

          {!selectedDoc && (
            <div className="flex flex-wrap items-center gap-1 bg-[#F8FAFC] dark:bg-neutral-900 border border-[#E2E8F0] dark:border-neutral-800 rounded-lg p-1 text-xs">
              {[
                { key: "all", label: "All" },
                { key: "purchases", label: "Purchases" },
                { key: "warranty", label: "Warranty PDFs" },
                { key: "return", label: "Return PDFs" },
              ].map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setScopeFilter(opt.key)}
                  className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                    scopeFilter === opt.key
                      ? "bg-white dark:bg-neutral-800 text-[#2563EB] dark:text-blue-400 shadow-sm font-semibold"
                      : "text-[#64748B] dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-slate-200"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center max-w-xl mx-auto py-6">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-[#2563EB] dark:text-blue-400 flex items-center justify-center mb-3 border border-blue-100 dark:border-blue-900">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-[#0F172A] dark:text-slate-100">
                Ask Anything About Your Purchases &amp; Policies
              </h3>
              <p className="text-xs sm:text-sm text-[#64748B] dark:text-slate-400 mt-1 mb-6">
                Ask questions about your total saved purchases in MongoDB or upload warranty and return policy PDFs on the left. All answers are returned point-wise with source references.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 w-full text-left">
                {EXAMPLE_QUESTIONS.map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    disabled={isSending}
                    onClick={() => handleAskQuestion(sample)}
                    className="p-3 rounded-lg border border-[#E2E8F0] dark:border-neutral-800 bg-[#F8FAFC] dark:bg-neutral-900 hover:border-[#2563EB] hover:bg-blue-50/40 dark:hover:bg-blue-950/20 text-xs font-medium text-[#0F172A] dark:text-slate-200 transition-colors text-left"
                  >
                    &ldquo;{sample}&rdquo;
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {messages.map((msg) => {
                const isUser = msg.role === "user";
                return (
                  <div
                    key={msg.id}
                    className={`flex ${isUser ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[88%] rounded-xl px-4 py-3 text-sm ${
                        isUser
                          ? "bg-[#2563EB] text-white"
                          : "bg-[#F8FAFC] dark:bg-neutral-900 border border-[#E2E8F0] dark:border-neutral-800 text-[#0F172A] dark:text-slate-100"
                      }`}
                    >
                      <div className="whitespace-pre-wrap leading-relaxed text-xs sm:text-sm">
                        {msg.content}
                      </div>

                      {!isUser && msg.sources && msg.sources.length > 0 && (
                        <div className="mt-3 pt-3 border-t border-[#E2E8F0] dark:border-neutral-800 space-y-2">
                          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                            Source References
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {msg.sources.map((src, idx) => (
                              <div
                                key={`${src.documentId}_${src.pageNumber}_${idx}`}
                                className="p-2.5 rounded-lg bg-white dark:bg-neutral-950 border border-[#E2E8F0] dark:border-neutral-800 text-xs"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-semibold text-[#0F172A] dark:text-slate-100 truncate">
                                    {src.documentName}
                                  </span>
                                  <span className="shrink-0 px-1.5 py-0.5 rounded bg-blue-50 dark:bg-blue-950/60 text-[#2563EB] dark:text-blue-300 font-semibold text-[10px]">
                                    {src.pageNumber ? `Page ${src.pageNumber}` : "MongoDB"}
                                  </span>
                                </div>
                                {src.excerpt && (
                                  <p className="text-[11px] text-[#64748B] dark:text-slate-400 mt-1 line-clamp-2">
                                    {src.excerpt}
                                  </p>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}

              {isSending && (
                <div className="flex justify-start">
                  <div className="rounded-xl px-4 py-3 bg-[#F8FAFC] dark:bg-neutral-900 border border-[#E2E8F0] dark:border-neutral-800 flex items-center gap-2.5 text-xs text-[#64748B] dark:text-slate-300">
                    <Loader2 className="w-4 h-4 text-[#2563EB] animate-spin" />
                    <span>Searching your policy documents and generating grounded answer...</span>
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </>
          )}
        </div>

        {/* Chat Error Banner */}
        {chatError && (
          <div className="mx-5 mb-2 p-2.5 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 flex items-center justify-between gap-2 text-xs text-[#DC2626] dark:text-red-400">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{chatError}</span>
            </div>
            <button
              type="button"
              onClick={() => setChatError(null)}
              className="text-xs font-semibold hover:underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Question Input Form */}
        <form
          onSubmit={handleChatSubmit}
          className="p-4 border-t border-[#E2E8F0] dark:border-neutral-800 flex items-center gap-2.5"
        >
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask about your saved purchases or uploaded policy PDFs..."
            disabled={isSending}
            maxLength={1000}
            className="flex-1 rounded-lg border border-[#E2E8F0] dark:border-neutral-700 bg-white dark:bg-neutral-900 px-3.5 py-2.5 text-xs sm:text-sm text-[#0F172A] dark:text-slate-100 placeholder-[#94A3B8] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/10"
          />
          <Button
            type="submit"
            variant="primary"
            size="md"
            icon={Send}
            loading={isSending}
            disabled={!question.trim() || isSending}
          >
            Ask
          </Button>
        </form>
      </section>
    </div>
  );
}
