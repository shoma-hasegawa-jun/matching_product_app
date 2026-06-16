"use client";

import { useProductSort } from "../hooks/useProductSort";
import { Product } from "@/shared/models/Product";

interface ProductSortProps {
  products: Product[];
  onSortChange: (sortedProducts: Product[]) => void;
}

export function ProductSort({ products, onSortChange }: ProductSortProps) {
  const { sortedProducts, sortConfig, handleSort } = useProductSort(products);

  const handleSortClick = (field: "name" | "price" | "createdAt" | "updatedAt") => {
    handleSort(field);
    onSortChange(sortedProducts);
  };

  const getSortIcon = (field: string) => {
    if (sortConfig.field !== field) return "↕";
    return sortConfig.order === "asc" ? "↑" : "↓";
  };

  return (
    <div className="flex items-center gap-4 mb-4">
      <span className="text-sm text-gray-600">並び替え:</span>
      <div className="flex gap-2">
        <button
          onClick={() => handleSortClick("name")}
          className={`btn btn-sm ${
            sortConfig.field === "name" ? "btn-primary" : "btn-secondary"
          }`}
        >
          商品名 {getSortIcon("name")}
        </button>
        <button
          onClick={() => handleSortClick("price")}
          className={`btn btn-sm ${
            sortConfig.field === "price" ? "btn-primary" : "btn-secondary"
          }`}
        >
          価格 {getSortIcon("price")}
        </button>
        <button
          onClick={() => handleSortClick("createdAt")}
          className={`btn btn-sm ${
            sortConfig.field === "createdAt" ? "btn-primary" : "btn-secondary"
          }`}
        >
          登録日 {getSortIcon("createdAt")}
        </button>
        <button
          onClick={() => handleSortClick("updatedAt")}
          className={`btn btn-sm ${
            sortConfig.field === "updatedAt" ? "btn-primary" : "btn-secondary"
          }`}
        >
          更新日 {getSortIcon("updatedAt")}
        </button>
      </div>
    </div>
  );
} 