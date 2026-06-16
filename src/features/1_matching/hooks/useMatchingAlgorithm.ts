"use client";

import { useState, useCallback, useEffect } from "react";
import { Product } from "@/shared/models/Product";
import { matchingAlgorithmService } from "../services/matchingAlgorithmService";
import { matchingHistoryService } from "../services/matchingHistoryService";
import { MatchingHistory as PrismaMatchingHistory } from "@prisma/client";
import { MatchingHistory } from "@/shared/models/MatchingHistory";

interface UseMatchingAlgorithmProps {
  userId: string;
  userLevel: number;
  limit?: number;
}

interface MatchingResult {
  products: Product[];
  reasons: string[];
  isLoading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

export const useMatchingAlgorithm = ({
  userId,
  userLevel,
  limit = 10,
}: UseMatchingAlgorithmProps): MatchingResult => {
  const [products, setProducts] = useState<Product[]>([]);
  const [reasons, setReasons] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProducts = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      // ユーザーのマッチング履歴を取得
      const history = await matchingHistoryService.getUserHistory(userId);
      
      // マッチング精度を分析
      const accuracy = await matchingAlgorithmService.analyzeMatchingAccuracy(userId);
      
      // ユーザーレベルに基づいて商品を取得
      const matchedProducts = await matchingAlgorithmService.getLevelBasedProducts(
        userId,
        userLevel,
        limit
      );

      // マッチング理由を抽出
      const matchingReasons = matchedProducts
        .map((product) => {
          const score = matchingAlgorithmService.calculateMatchingScore(
            product,
            matchingAlgorithmService.analyzeUserPreferences(history),
            userLevel
          );
          return score.reasons;
        })
        .flat()
        .filter((reason, index, self) => self.indexOf(reason) === index)
        .slice(0, 5);

      setProducts(matchedProducts);
      setReasons(matchingReasons);
    } catch (err) {
      setError("マッチングの取得に失敗しました");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [userId, userLevel, limit]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  return {
    products,
    reasons,
    isLoading,
    error,
    refresh: fetchProducts,
  };
}; 