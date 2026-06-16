"use client";

import { useState, useCallback } from "react";
import { Product } from "@/shared/models/Product";

export function useSwipeLogic(initialProducts: Product[]) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [matches, setMatches] = useState<Product[]>([]);

  const handleSwipe = useCallback((direction: "left" | "right") => {
    if (direction === "right") {
      setMatches((prev) => [...prev, products[currentIndex]]);
    }
    setCurrentIndex((prev) => prev + 1);
  }, [currentIndex, products]);

  const currentProduct = products[currentIndex];
  const isLastProduct = currentIndex >= products.length;

  return {
    currentProduct,
    isLastProduct,
    handleSwipe,
    matches,
  };
} 