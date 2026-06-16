import { useState, useEffect } from "react";
import { Product } from "@/shared/models/Product";

const ITEMS_PER_PAGE = 20;

export function useProductCatalog() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const fetchProducts = async (pageNumber: number) => {
    try {
      setLoading(true);
      const response = await fetch(`/api/products?page=${pageNumber}&limit=${ITEMS_PER_PAGE}`);
      if (!response.ok) {
        throw new Error("商品データの取得に失敗しました");
      }
      const data = await response.json();
      
      if (pageNumber === 1) {
        setProducts(data);
      } else {
        setProducts(prev => [...prev, ...data]);
      }
      
      setHasMore(data.length === ITEMS_PER_PAGE);
    } catch (err) {
      setError(err instanceof Error ? err : new Error("予期せぬエラーが発生しました"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts(1);
  }, []);

  const loadMore = async () => {
    if (!loading && hasMore) {
      const nextPage = page + 1;
      setPage(nextPage);
      await fetchProducts(nextPage);
    }
  };

  const addProduct = async (product: Omit<Product, "id">) => {
    try {
      const response = await fetch("/api/products", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(product),
      });

      if (!response.ok) {
        throw new Error("商品の追加に失敗しました");
      }

      const newProduct = await response.json();
      setProducts(prev => [newProduct, ...prev]);
      return newProduct;
    } catch (err) {
      throw err instanceof Error ? err : new Error("予期せぬエラーが発生しました");
    }
  };

  const updateProduct = async (id: string, product: Partial<Product>) => {
    try {
      const response = await fetch(`/api/products/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(product),
      });

      if (!response.ok) {
        throw new Error("商品の更新に失敗しました");
      }

      const updatedProduct = await response.json();
      setProducts(prev =>
        prev.map(p => (p.id === id ? updatedProduct : p))
      );
      return updatedProduct;
    } catch (err) {
      throw err instanceof Error ? err : new Error("予期せぬエラーが発生しました");
    }
  };

  const deleteProduct = async (id: string) => {
    try {
      const response = await fetch(`/api/products/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("商品の削除に失敗しました");
      }

      setProducts(prev => prev.filter(p => p.id !== id));
    } catch (err) {
      throw err instanceof Error ? err : new Error("予期せぬエラーが発生しました");
    }
  };

  return {
    products,
    loading,
    error,
    hasMore,
    loadMore,
    addProduct,
    updateProduct,
    deleteProduct,
  };
} 