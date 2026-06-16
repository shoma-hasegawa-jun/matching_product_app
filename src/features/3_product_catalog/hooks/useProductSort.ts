"use client";

import { useState, useMemo } from "react";
import { Product } from "@/shared/models/Product";

type SortField = "name" | "price" | "createdAt" | "updatedAt";
type SortOrder = "asc" | "desc";

interface SortConfig {
  field: SortField;
  order: SortOrder;
}

export function useProductSort(products: Product[]) {
  const [sortConfig, setSortConfig] = useState<SortConfig>({
    field: "createdAt",
    order: "desc",
  });

  const sortedProducts = useMemo(() => {
    const sorted = [...products].sort((a, b) => {
      let comparison = 0;

      switch (sortConfig.field) {
        case "name":
          comparison = a.name.localeCompare(b.name);
          break;
        case "price":
          comparison = a.price - b.price;
          break;
        case "createdAt":
          comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
          break;
        case "updatedAt":
          comparison = new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime();
          break;
      }

      return sortConfig.order === "asc" ? comparison : -comparison;
    });

    return sorted;
  }, [products, sortConfig]);

  const handleSort = (field: SortField) => {
    setSortConfig((prev) => ({
      field,
      order:
        prev.field === field && prev.order === "asc" ? "desc" : "asc",
    }));
  };

  return {
    sortedProducts,
    sortConfig,
    handleSort,
  };
} 