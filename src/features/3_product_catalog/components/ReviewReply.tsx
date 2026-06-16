"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageSquare, Send, X } from "lucide-react";

interface ReviewReplyProps {
  reviewId: string;
  onReply: (reviewId: string, content: string) => Promise<void>;
  replies?: {
    id: string;
    userId: string;
    userName: string;
    content: string;
    createdAt: string;
  }[];
}

export function ReviewReply({ reviewId, onReply, replies = [] }: ReviewReplyProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [content, setContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (!content.trim()) {
      setError("返信内容を入力してください");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      await onReply(reviewId, content);
      setContent("");
      setIsOpen(false);
    } catch (err) {
      setError("返信の送信に失敗しました");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mt-4">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700"
      >
        <MessageSquare className="w-4 h-4" />
        <span>返信 {replies.length > 0 && `(${replies.length})`}</span>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="mt-4 space-y-4"
          >
            {replies.length > 0 && (
              <div className="space-y-3">
                {replies.map((reply) => (
                  <div
                    key={reply.id}
                    className="bg-gray-50 rounded-lg p-3 text-sm"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-medium">{reply.userName}</span>
                      <span className="text-gray-500 text-xs">
                        {new Date(reply.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-gray-700">{reply.content}</p>
                  </div>
                ))}
              </div>
            )}

            <div className="relative">
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="w-full p-3 border rounded-lg resize-none"
                rows={3}
                placeholder="返信を入力してください"
              />
              <div className="absolute bottom-2 right-2 flex items-center gap-2">
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1 text-gray-500 hover:text-gray-700"
                  aria-label="キャンセル"
                >
                  <X className="w-4 h-4" />
                </button>
                <button
                  onClick={handleSubmit}
                  className="p-1 text-blue-500 hover:text-blue-600 disabled:opacity-50"
                  disabled={isSubmitting}
                  aria-label="送信"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>

            {error && (
              <p className="text-sm text-red-500">{error}</p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
} 