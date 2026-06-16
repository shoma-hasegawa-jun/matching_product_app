"use client";

import { useState, useEffect } from 'react';
import { Review } from '../types/review';
import { reviewAnalysisService } from '../services/reviewAnalysisService';
import { ReviewReport } from './ReviewReport';
import { ReviewReply } from './ReviewReply';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, ThumbsUp, ThumbsDown, AlertTriangle, CheckCircle } from 'lucide-react';
import Image from "next/image";

interface ReviewListProps {
  reviews: Review[];
  onReport: (reviewId: string, reason: string) => Promise<void>;
  onReply: (reviewId: string, content: string) => Promise<void>;
  onMarkHelpful: (reviewId: string) => void;
  onDelete?: (reviewId: string) => void;
  onEdit?: (reviewId: string) => void;
  isCurrentUser?: (userId: string) => boolean;
}

export const ReviewList: React.FC<ReviewListProps> = ({
  reviews,
  onReport,
  onReply,
  onMarkHelpful,
  onDelete,
  onEdit,
  isCurrentUser,
}) => {
  const [analyzedReviews, setAnalyzedReviews] = useState<Array<Review & {
    analysis: Awaited<ReturnType<typeof reviewAnalysisService.analyzeReview>>;
  }>>([]);
  const [expandedImages, setExpandedImages] = useState<string[]>([]);

  useEffect(() => {
    const analyzeReviews = async () => {
      const analyzed = await Promise.all(
        reviews.map(async (review) => ({
          ...review,
          analysis: await reviewAnalysisService.analyzeReview(review)
        }))
      );
      setAnalyzedReviews(analyzed);
    };

    analyzeReviews();
  }, [reviews]);

  const toggleImage = (imageUrl: string) => {
    setExpandedImages((prev) =>
      prev.includes(imageUrl)
        ? prev.filter((url) => url !== imageUrl)
        : [...prev, imageUrl]
    );
  };

  return (
    <div className="space-y-6">
      <AnimatePresence>
        {analyzedReviews.map((review) => (
          <motion.div
            key={review.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-white rounded-lg shadow-md p-6"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center space-x-4">
                <div className="flex items-center">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-5 h-5 ${
                        i < review.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'
                      }`}
                    />
                  ))}
                </div>
                <div className="flex items-center space-x-2">
                  {review.analysis.isHighQuality && (
                    <CheckCircle className="w-5 h-5 text-green-500" />
                  )}
                  {review.analysis.spam.isSpam && (
                    <AlertTriangle className="w-5 h-5 text-red-500" />
                  )}
                </div>
              </div>
              <ReviewReport reviewId={review.id} onReport={onReport} />
            </div>

            <div className="mt-4">
              <p className="text-gray-800">{review.content}</p>
            </div>

            {review.images && review.images.length > 0 && (
              <div className="mt-4 grid grid-cols-2 gap-4">
                {review.images.map((image, index) => (
                  <img
                    key={index}
                    src={image.url}
                    alt={image.description || `レビュー画像 ${index + 1}`}
                    className="rounded-lg object-cover w-full h-48"
                  />
                ))}
              </div>
            )}

            <div className="mt-4 flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <button className="flex items-center space-x-1 text-gray-600 hover:text-blue-500">
                  <ThumbsUp className="w-5 h-5" />
                  <span>{review.helpfulCount}</span>
                </button>
                <button className="flex items-center space-x-1 text-gray-600 hover:text-red-500">
                  <ThumbsDown className="w-5 h-5" />
                  <span>{review.unhelpfulCount}</span>
                </button>
              </div>
              <div className="text-sm text-gray-500">
                {new Date(review.createdAt).toLocaleDateString('ja-JP')}
              </div>
            </div>

            <div className="mt-4 space-y-2">
              <div className="flex items-center space-x-2">
                <div className="text-sm font-medium">品質スコア:</div>
                <div className="flex-1 h-2 bg-gray-200 rounded-full">
                  <div
                    className="h-2 bg-blue-500 rounded-full"
                    style={{ width: `${review.analysis.quality.score * 100}%` }}
                  />
                </div>
                <div className="text-sm text-gray-600">
                  {Math.round(review.analysis.quality.score * 100)}%
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <div className="text-sm font-medium">感情分析:</div>
                <div className="flex-1 h-2 bg-gray-200 rounded-full">
                  <div
                    className="h-2 bg-green-500 rounded-full"
                    style={{ width: `${review.analysis.sentiment.positive * 100}%` }}
                  />
                  <div
                    className="h-2 bg-red-500 rounded-full -mt-2"
                    style={{ width: `${review.analysis.sentiment.negative * 100}%` }}
                  />
                </div>
              </div>
            </div>

            <ReviewReply
              reviewId={review.id}
              onReply={onReply}
              replies={[]} // TODO: 返信機能の実装
            />

            <div className="mt-4 flex justify-between items-center">
              <button
                onClick={() => onMarkHelpful(review.id)}
                className="flex items-center gap-1 text-gray-600 hover:text-primary transition-colors"
              >
                <ThumbsUp size={16} />
                <span>役に立った ({review.helpfulCount})</span>
              </button>

              {isCurrentUser?.(review.userId) && (
                <div className="flex gap-2">
                  {onEdit && (
                    <button
                      onClick={() => onEdit(review.id)}
                      className="text-sm text-primary hover:underline"
                    >
                      編集
                    </button>
                  )}
                  {onDelete && (
                    <button
                      onClick={() => onDelete(review.id)}
                      className="text-sm text-red-600 hover:underline"
                    >
                      削除
                    </button>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        ))}
      </AnimatePresence>

      {/* 画像プレビューモーダル */}
      <AnimatePresence>
        {expandedImages.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-75 z-50 flex items-center justify-center p-4"
            onClick={() => setExpandedImages([])}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              className="relative max-w-4xl w-full"
              onClick={(e) => e.stopPropagation()}
            >
              <Image
                src={expandedImages[expandedImages.length - 1]}
                alt="レビュー画像"
                width={800}
                height={600}
                className="w-full h-auto rounded-lg"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};