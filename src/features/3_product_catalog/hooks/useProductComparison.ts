import { useState, useCallback } from "react";
import { Product } from "@/shared/models/Product";

const MAX_COMPARISON_ITEMS = 4;

export function useProductComparison() {
  const [comparisonProducts, setComparisonProducts] = useState<Product[]>([]);
  const [isComparisonOpen, setIsComparisonOpen] = useState(false);

  const addToComparison = useCallback((product: Product) => {
    setComparisonProducts((prev) => {
      if (prev.length >= MAX_COMPARISON_ITEMS) {
        return prev;
      }
      if (prev.some((p) => p.id === product.id)) {
        return prev;
      }
      return [...prev, product];
    });
  }, []);

  const removeFromComparison = useCallback((productId: string) => {
    setComparisonProducts((prev) =>
      prev.filter((product) => product.id !== productId)
    );
  }, []);

  const clearComparison = useCallback(() => {
    setComparisonProducts([]);
    setIsComparisonOpen(false);
  }, []);

  const openComparison = useCallback(() => {
    setIsComparisonOpen(true);
  }, []);

  const closeComparison = useCallback(() => {
    setIsComparisonOpen(false);
  }, []);

  return {
    comparisonProducts,
    isComparisonOpen,
    addToComparison,
    removeFromComparison,
    clearComparison,
    openComparison,
    closeComparison,
    canAddMore: comparisonProducts.length < MAX_COMPARISON_ITEMS,
  };
} 