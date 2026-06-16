import { useState, useCallback, useEffect } from "react";
import { Product } from "@/shared/models/Product";

const FAVORITES_STORAGE_KEY = "product_favorites";

export function useFavorites() {
  const [favorites, setFavorites] = useState<Product[]>([]);

  // ローカルストレージからお気に入りを読み込む
  useEffect(() => {
    const storedFavorites = localStorage.getItem(FAVORITES_STORAGE_KEY);
    if (storedFavorites) {
      try {
        setFavorites(JSON.parse(storedFavorites));
      } catch (error) {
        console.error("Failed to parse favorites from localStorage:", error);
      }
    }
  }, []);

  // お気に入りをローカルストレージに保存
  useEffect(() => {
    localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites));
  }, [favorites]);

  const addToFavorites = useCallback((product: Product) => {
    setFavorites((prev) => {
      if (prev.some((p) => p.id === product.id)) {
        return prev;
      }
      return [...prev, product];
    });
  }, []);

  const removeFromFavorites = useCallback((productId: string) => {
    setFavorites((prev) => prev.filter((product) => product.id !== productId));
  }, []);

  const isFavorite = useCallback(
    (productId: string) => favorites.some((product) => product.id === productId),
    [favorites]
  );

  const clearFavorites = useCallback(() => {
    setFavorites([]);
  }, []);

  return {
    favorites,
    addToFavorites,
    removeFromFavorites,
    isFavorite,
    clearFavorites,
  };
} 