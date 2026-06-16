"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import { BarChart, Star, MessageSquare, Image } from "lucide-react";
import { Review } from "@/shared/models/Review";

interface ReviewAnalysisProps {
  reviews: Review[];
}

export function ReviewAnalysis({ reviews }: ReviewAnalysisProps) {
  const analysis = useMemo(() => {
    // 評価分布の計算
    const ratingDistribution = Array(5).fill(0);
    reviews.forEach((review) => {
      ratingDistribution[review.rating - 1]++;
    });

    // キーワード分析
    const keywords = new Map<string, number>();
    reviews.forEach((review) => {
      const words = review.content
        .toLowerCase()
        .replace(/[.,。、]/g, "")
        .split(/\s+/);
      words.forEach((word) => {
        if (word.length > 1) {
          keywords.set(word, (keywords.get(word) || 0) + 1);
        }
      });
    });

    // 上位キーワードの抽出
    const topKeywords = Array.from(keywords.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    // 感情分析（簡易版）
    const positiveWords = ["良い", "最高", "素晴らしい", "満足", "おすすめ"];
    const negativeWords = ["悪い", "最悪", "残念", "不満", "改善"];
    let positiveCount = 0;
    let negativeCount = 0;

    reviews.forEach((review) => {
      positiveWords.forEach((word) => {
        if (review.content.includes(word)) positiveCount++;
      });
      negativeWords.forEach((word) => {
        if (review.content.includes(word)) negativeCount++;
      });
    });

    return {
      ratingDistribution,
      topKeywords,
      sentiment: {
        positive: positiveCount,
        negative: negativeCount,
        neutral: reviews.length - positiveCount - negativeCount,
      },
      totalReviews: reviews.length,
      averageRating:
        reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length,
      imageCount: reviews.filter((review) => (review.images || []).length > 0).length,
    };
  }, [reviews]);

  return (
    <div className="bg-white rounded-lg p-6 shadow-sm">
      <div className="flex items-center gap-2 mb-6">
        <BarChart className="w-5 h-5 text-blue-500" />
        <h3 className="text-lg font-semibold">レビュー分析</h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* 評価分布 */}
        <div>
          <h4 className="text-sm font-medium text-gray-700 mb-3">評価分布</h4>
          <div className="space-y-2">
            {analysis.ratingDistribution.map((count, index) => (
              <div key={index} className="flex items-center gap-2">
                <div className="flex items-center gap-1 w-20">
                  <Star className="w-4 h-4 text-yellow-400" />
                  <span className="text-sm">{index + 1}</span>
                </div>
                <div className="flex-1 h-4 bg-gray-100 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{
                      width: `${(count / analysis.totalReviews) * 100}%`,
                    }}
                    className="h-full bg-yellow-400"
                  />
                </div>
                <span className="text-sm text-gray-500 w-8 text-right">
                  {count}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* キーワード分析 */}
        <div>
          <h4 className="text-sm font-medium text-gray-700 mb-3">よく使われる言葉</h4>
          <div className="space-y-2">
            {analysis.topKeywords.map(([word, count]) => (
              <div
                key={word}
                className="flex items-center justify-between text-sm"
              >
                <span>{word}</span>
                <span className="text-gray-500">{count}回</span>
              </div>
            ))}
          </div>
        </div>

        {/* 感情分析 */}
        <div>
          <h4 className="text-sm font-medium text-gray-700 mb-3">感情分析</h4>
          <div className="grid grid-cols-3 gap-2">
            <div className="text-center p-2 bg-green-50 rounded-lg">
              <div className="text-green-600 font-medium">
                {analysis.sentiment.positive}
              </div>
              <div className="text-xs text-gray-500">ポジティブ</div>
            </div>
            <div className="text-center p-2 bg-red-50 rounded-lg">
              <div className="text-red-600 font-medium">
                {analysis.sentiment.negative}
              </div>
              <div className="text-xs text-gray-500">ネガティブ</div>
            </div>
            <div className="text-center p-2 bg-gray-50 rounded-lg">
              <div className="text-gray-600 font-medium">
                {analysis.sentiment.neutral}
              </div>
              <div className="text-xs text-gray-500">ニュートラル</div>
            </div>
          </div>
        </div>

        {/* 統計情報 */}
        <div>
          <h4 className="text-sm font-medium text-gray-700 mb-3">統計情報</h4>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-gray-500" />
                <span className="text-sm">総レビュー数</span>
              </div>
              <span className="text-sm font-medium">
                {analysis.totalReviews}件
              </span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Star className="w-4 h-4 text-yellow-400" />
                <span className="text-sm">平均評価</span>
              </div>
              <span className="text-sm font-medium">
                {analysis.averageRating.toFixed(1)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Image className="w-4 h-4 text-gray-500" />
                <span className="text-sm">画像付きレビュー</span>
              </div>
              <span className="text-sm font-medium">
                {analysis.imageCount}件
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 