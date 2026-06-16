"use client";

import { useState, useCallback } from "react";
import { Search, Star, Image as ImageIcon } from "lucide-react";

interface ReviewFilterProps {
  onFilterChange: (filters: ReviewFilters) => void;
}

export interface ReviewFilters {
  search: string;
  rating: number | null;
  hasImages: boolean;
  sortBy: "newest" | "oldest" | "highest" | "lowest" | "helpful";
}

export function ReviewFilter({ onFilterChange }: ReviewFilterProps) {
  const [filters, setFilters] = useState<ReviewFilters>({
    search: "",
    rating: null,
    hasImages: false,
    sortBy: "newest",
  });

  const handleSearchChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const newFilters = { ...filters, search: e.target.value };
      setFilters(newFilters);
      onFilterChange(newFilters);
    },
    [filters, onFilterChange]
  );

  const handleRatingChange = useCallback(
    (rating: number | null) => {
      const newFilters = { ...filters, rating };
      setFilters(newFilters);
      onFilterChange(newFilters);
    },
    [filters, onFilterChange]
  );

  const handleHasImagesChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const newFilters = { ...filters, hasImages: e.target.checked };
      setFilters(newFilters);
      onFilterChange(newFilters);
    },
    [filters, onFilterChange]
  );

  const handleSortChange = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => {
      const newFilters = {
        ...filters,
        sortBy: e.target.value as ReviewFilters["sortBy"],
      };
      setFilters(newFilters);
      onFilterChange(newFilters);
    },
    [filters, onFilterChange]
  );

  return (
    <div className="space-y-4">
      {/* 検索バー */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
        <input
          type="text"
          value={filters.search}
          onChange={handleSearchChange}
          placeholder="レビューを検索..."
          className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* フィルターオプション */}
      <div className="flex flex-wrap gap-4">
        {/* 評価フィルター */}
        <div className="flex items-center gap-2">
          <Star className="w-5 h-5 text-yellow-400" />
          <select
            value={filters.rating ?? ""}
            onChange={(e) =>
              handleRatingChange(e.target.value ? Number(e.target.value) : null)
            }
            className="border rounded-lg px-3 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">すべての評価</option>
            <option value="5">5つ星</option>
            <option value="4">4つ星以上</option>
            <option value="3">3つ星以上</option>
            <option value="2">2つ星以上</option>
            <option value="1">1つ星以上</option>
          </select>
        </div>

        {/* 画像ありフィルター */}
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={filters.hasImages}
            onChange={handleHasImagesChange}
            className="rounded border-gray-300 text-blue-500 focus:ring-blue-500"
          />
          <ImageIcon className="w-5 h-5 text-gray-500" />
          <span className="text-sm text-gray-600">画像あり</span>
        </label>

        {/* 並び替え */}
        <select
          value={filters.sortBy}
          onChange={handleSortChange}
          className="border rounded-lg px-3 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="newest">最新順</option>
          <option value="oldest">古い順</option>
          <option value="highest">評価が高い順</option>
          <option value="lowest">評価が低い順</option>
          <option value="helpful">参考になった順</option>
        </select>
      </div>
    </div>
  );
} 