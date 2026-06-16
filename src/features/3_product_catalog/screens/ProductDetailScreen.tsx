"use client";

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { ReviewList } from '../components/ReviewList';
import { Review } from '../types/review';
import { reviewAnalysisService } from '../services/reviewAnalysisService';
import { motion } from 'framer-motion';
import { Star, MessageSquare, AlertCircle } from 'lucide-react';

export const ProductDetailScreen = () => {
  const { id } = useParams();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showModerationQueue, setShowModerationQueue] = useState(false);

  useEffect(() => {
    fetchReviews();
  }, [id]);

  const fetchReviews = async () => {
    try {
      setIsLoading(true);
      // TODO: APIからレビューデータを取得
      const response = await fetch(`/api/products/${id}/reviews`);
      const data = await response.json();
      setReviews(data);
    } catch (err) {
      setError('レビューの取得に失敗しました');
      console.error('Error fetching reviews:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReport = async (reviewId: string, reason: string) => {
    try {
      await fetch(`/api/reviews/${reviewId}/report`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason }),
      });
      // 報告後の処理（例：レビューの非表示）
      setReviews(reviews.filter(review => review.id !== reviewId));
    } catch (err) {
      console.error('Error reporting review:', err);
      throw new Error('レビューの報告に失敗しました');
    }
  };

  const handleReply = async (reviewId: string, content: string) => {
    try {
      await fetch(`/api/reviews/${reviewId}/reply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content }),
      });
      // 返信後の処理（例：レビューリストの更新）
      await fetchReviews();
    } catch (err) {
      console.error('Error replying to review:', err);
      throw new Error('レビューへの返信に失敗しました');
    }
  };

  const handleMarkHelpful = async (reviewId: string) => {
    try {
      await fetch(`/api/reviews/${reviewId}/helpful`, {
        method: 'POST',
      });
      // 有用性評価後の処理
      await fetchReviews();
    } catch (err) {
      console.error('Error marking review as helpful:', err);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-red-500 flex items-center space-x-2">
          <AlertCircle className="w-6 h-6" />
          <span>{error}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-8"
      >
        {/* 商品情報セクション */}
        <section className="bg-white rounded-lg shadow-md p-6">
          <h1 className="text-2xl font-bold mb-4">商品名</h1>
          {/* 商品の詳細情報 */}
        </section>

        {/* レビューセクション */}
        <section className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold flex items-center space-x-2">
              <MessageSquare className="w-6 h-6" />
              <span>レビュー</span>
            </h2>
            <button
              onClick={() => setShowModerationQueue(!showModerationQueue)}
              className="text-sm text-blue-500 hover:text-blue-700"
            >
              {showModerationQueue ? '通常表示' : 'モデレーション待ち'}
            </button>
          </div>

          <ReviewList
            reviews={reviews}
            onReport={handleReport}
            onReply={handleReply}
            onMarkHelpful={handleMarkHelpful}
          />
        </section>
      </motion.div>
    </div>
  );
}; 