"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Flag, AlertTriangle } from "lucide-react";

interface ReviewReportProps {
  reviewId: string;
  onReport: (reviewId: string, reason: string) => Promise<void>;
}

const REPORT_REASONS = [
  "不適切な内容",
  "スパム",
  "誹謗中傷",
  "個人情報の漏洩",
  "その他",
] as const;

export function ReviewReport({ reviewId, onReport }: ReviewReportProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedReason, setSelectedReason] = useState<string>("");
  const [customReason, setCustomReason] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (!selectedReason) {
      setError("報告理由を選択してください");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const reason = selectedReason === "その他" ? customReason : selectedReason;
      await onReport(reviewId, reason);
      setIsOpen(false);
      setSelectedReason("");
      setCustomReason("");
    } catch (err) {
      setError("報告の送信に失敗しました");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700"
      >
        <Flag className="w-4 h-4" />
        <span>報告</span>
      </button>

      {isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-white rounded-lg p-6 w-full max-w-md"
          >
            <div className="flex items-center gap-2 mb-4">
              <AlertTriangle className="w-5 h-5 text-yellow-500" />
              <h3 className="text-lg font-semibold">レビューを報告</h3>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  報告理由
                </label>
                <select
                  value={selectedReason}
                  onChange={(e) => setSelectedReason(e.target.value)}
                  className="w-full p-2 border rounded-md"
                >
                  <option value="">選択してください</option>
                  {REPORT_REASONS.map((reason) => (
                    <option key={reason} value={reason}>
                      {reason}
                    </option>
                  ))}
                </select>
              </div>

              {selectedReason === "その他" && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    詳細な理由
                  </label>
                  <textarea
                    value={customReason}
                    onChange={(e) => setCustomReason(e.target.value)}
                    className="w-full p-2 border rounded-md"
                    rows={3}
                    placeholder="報告理由の詳細を入力してください"
                  />
                </div>
              )}

              {error && (
                <p className="text-sm text-red-500">{error}</p>
              )}

              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setIsOpen(false)}
                  className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800"
                  disabled={isSubmitting}
                >
                  キャンセル
                </button>
                <button
                  onClick={handleSubmit}
                  className="px-4 py-2 text-sm text-white bg-red-500 rounded-md hover:bg-red-600 disabled:opacity-50"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "送信中..." : "報告する"}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </>
  );
} 