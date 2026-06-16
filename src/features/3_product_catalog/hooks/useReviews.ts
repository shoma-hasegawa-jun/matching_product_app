"use client";

import { useState, useCallback, useMemo } from "react";
import { Review, CreateReviewInput, UpdateReviewInput } from "@/shared/models/Review";
import { ReviewFilters } from "../components/ReviewFilter";

// モックデータ
const mockReviews: Review[] = [
  {
    id: "1",
    productId: "1",
    userId: "user1",
    userName: "山田太郎",
    rating: 5,
    title: "とても良い商品です",
    content: "期待以上の品質で満足しています。",
    images: ["/images/review1.jpg"],
    createdAt: new Date("2024-03-01").toISOString(),
    updatedAt: new Date("2024-03-01").toISOString(),
    helpfulCount: 10,
    isVerifiedPurchase: true,
  },
  {
    id: "2",
    productId: "1",
    userId: "user2",
    userName: "鈴木花子",
    rating: 4,
    title: "良い商品ですが...",
    content: "全体的に良い商品ですが、少し値段が高い気がします。",
    images: [],
    createdAt: new Date("2024-03-02").toISOString(),
    updatedAt: new Date("2024-03-02").toISOString(),
    helpfulCount: 5,
    isVerifiedPurchase: true,
  },
];

export function useReviews(productId: string) {
  const [reviews, setReviews] = useState<Review[]>(
    mockReviews.filter((review) => review.productId === productId)
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<ReviewFilters>({
    search: "",
    rating: null,
    hasImages: false,
    sortBy: "newest",
  });

  // レビューの作成
  const createReview = useCallback(
    async (input: CreateReviewInput) => {
      setLoading(true);
      setError(null);

      try {
        // TODO: API実装
        const newReview: Review = {
          id: crypto.randomUUID(),
          productId,
          userId: "current-user", // TODO: 認証実装
          userName: "現在のユーザー", // TODO: 認証実装
          rating: input.rating,
          title: input.title,
          content: input.content,
          images: input.images || [],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          helpfulCount: 0,
          isVerifiedPurchase: false, // TODO: 購入履歴確認実装
        };

        setReviews((prev) => [newReview, ...prev]);
        return newReview;
      } catch (err) {
        setError("レビューの投稿に失敗しました");
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [productId]
  );

  // レビューの更新
  const updateReview = useCallback(
    async (reviewId: string, input: UpdateReviewInput) => {
      setLoading(true);
      setError(null);

      try {
        // TODO: API実装
        setReviews((prev) =>
          prev.map((review) =>
            review.id === reviewId
              ? {
                  ...review,
                  ...input,
                  updatedAt: new Date().toISOString(),
                }
              : review
          )
        );
      } catch (err) {
        setError("レビューの更新に失敗しました");
        throw err;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  // レビューの削除
  const deleteReview = useCallback(async (reviewId: string) => {
    setLoading(true);
    setError(null);

    try {
      // TODO: API実装
      setReviews((prev) => prev.filter((review) => review.id !== reviewId));
    } catch (err) {
      setError("レビューの削除に失敗しました");
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // レビューを参考になったとマーク
  const markHelpful = useCallback(async (reviewId: string) => {
    setLoading(true);
    setError(null);

    try {
      // TODO: API実装
      setReviews((prev) =>
        prev.map((review) =>
          review.id === reviewId
            ? { ...review, helpfulCount: review.helpfulCount + 1 }
            : review
        )
      );
    } catch (err) {
      setError("操作に失敗しました");
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // フィルターの更新
  const updateFilters = useCallback((newFilters: ReviewFilters) => {
    setFilters(newFilters);
  }, []);

  // フィルタリングとソート
  const filteredReviews = useMemo(() => {
    let result = [...reviews];

    // 検索
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      result = result.filter(
        (review) =>
          review.title.toLowerCase().includes(searchLower) ||
          review.content.toLowerCase().includes(searchLower)
      );
    }

    // 評価フィルター
    if (filters.rating !== null) {
      result = result.filter((review) => review.rating >= filters.rating!);
    }

    // 画像ありフィルター
    if (filters.hasImages) {
      result = result.filter((review) => (review.images?.length ?? 0) > 0);
    }

    // ソート
    switch (filters.sortBy) {
      case "newest":
        result.sort((a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        break;
      case "oldest":
        result.sort((a, b) =>
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        );
        break;
      case "highest":
        result.sort((a, b) => b.rating - a.rating);
        break;
      case "lowest":
        result.sort((a, b) => a.rating - b.rating);
        break;
      case "helpful":
        result.sort((a, b) => b.helpfulCount - a.helpfulCount);
        break;
    }

    return result;
  }, [reviews, filters]);

  // 平均評価の計算
  const averageRating = useMemo(() => {
    if (reviews.length === 0) return 0;
    const sum = reviews.reduce((acc, review) => acc + review.rating, 0);
    return sum / reviews.length;
  }, [reviews]);

  return {
    reviews: filteredReviews,
    loading,
    error,
    filters,
    averageRating,
    createReview,
    updateReview,
    deleteReview,
    markHelpful,
    updateFilters,
  };
} 