"use client";

import { useEffect, useState } from "react";
import { SwipeCard } from "../components/SwipeCard";
import { useSwipeLogic } from "../hooks/useSwipeLogic";
import { Product } from "@/shared/models/Product";
import { productService } from "../services/productService";

export default function MatchingScreen() {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { currentProduct, isLastProduct, handleSwipe, matches } = useSwipeLogic(products);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const data = await productService.getProducts();
        setProducts(data);
      } catch (err) {
        setError("商品データの取得に失敗しました");
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProducts();
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-red-500">{error}</div>
      </div>
    );
  }

  if (isLastProduct) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4">
        <h2 className="text-2xl font-bold mb-4">マッチング完了！</h2>
        <p className="text-gray-600 mb-8">
          お気に入りの商品が{matches.length}件見つかりました
        </p>
        <button
          onClick={() => window.location.reload()}
          className="btn btn-primary"
        >
          もう一度マッチング
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4">
      <div className="w-full max-w-md">
        {currentProduct && (
          <SwipeCard
            product={currentProduct}
            onSwipe={handleSwipe}
          />
        )}
      </div>
      <div className="flex gap-4 mt-8">
        <button
          onClick={() => handleSwipe("left")}
          className="btn btn-secondary"
        >
          スキップ
        </button>
        <button
          onClick={() => handleSwipe("right")}
          className="btn btn-primary"
        >
          いいね
        </button>
      </div>
    </div>
  );
} 