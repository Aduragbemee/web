"use client";

import React, { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle, Info, Trash2, X } from "lucide-react";

export interface ConfirmModalProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: "danger" | "warning" | "info";
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmModal({
  open,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  tone = "danger",
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !loading) onCancel();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, loading, onCancel]);

  const Icon =
    tone === "danger" ? Trash2 : tone === "warning" ? AlertTriangle : Info;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={() => !loading && onCancel()}
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-modal-title"
          className="fixed inset-0 z-100 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-ink-surface border border-bone/15 shadow-2xl overflow-hidden"
          >
            <div
              className={`h-0.75 w-full ${
                tone === "danger"
                  ? "bg-linear-to-r from-red-600 via-red-500 to-clementine"
                  : "bg-linear-to-r from-[#061C1C] via-clementine to-[#E6B422]"
              }`}
            />

            <div className="p-6 space-y-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3.5">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
                      tone === "danger"
                        ? "bg-red-500/12 border-red-500/30 text-red-400"
                        : "bg-clementine/12 border-clementine/30 text-clementine"
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <p
                      className={`text-[10px] uppercase tracking-[0.22em] font-semibold ${
                        tone === "danger" ? "text-red-400" : "text-clementine"
                      }`}
                    >
                      {tone === "danger"
                        ? "Confirm Deletion"
                        : tone === "warning"
                        ? "Action Required"
                        : "Confirmation"}
                    </p>
                    <h3
                      id="confirm-modal-title"
                      className="mt-1 font-editorial text-2xl text-bone"
                    >
                      {title}
                    </h3>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={loading}
                  onClick={onCancel}
                  aria-label="Close modal"
                  className="p-1.5 rounded-lg text-bone-muted hover:text-bone hover:bg-bone/10 transition cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <p className="text-xs text-bone-muted leading-relaxed">
                {description}
              </p>

              <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-2 border-t border-bone/10">
                <button
                  type="button"
                  disabled={loading}
                  onClick={onCancel}
                  className="rounded-lg border border-bone/15 px-4 py-2.5 text-xs font-medium text-bone-muted hover:text-bone hover:border-bone/30 transition cursor-pointer disabled:opacity-50"
                >
                  {cancelLabel}
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={onConfirm}
                  className={`rounded-lg px-5 py-2.5 text-xs font-semibold transition cursor-pointer disabled:opacity-50 ${
                    tone === "danger"
                      ? "bg-red-500 text-white hover:bg-red-600"
                      : "bg-clementine text-ink hover:bg-glow"
                  }`}
                >
                  {loading ? "Processing..." : confirmLabel}
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
