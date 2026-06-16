"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { X } from "lucide-react";

interface ProductFilterProps {
  filters: {
    category: string;
    priceRange: [number, number];
    tags: string[];
  };
  onFilterChange: (filters: {
    category: string;
    priceRange: [number, number];
    tags: string[];
  }) => void;
  onSortChange: (sort: "price" | "name" | "newest") => void;
  currentSort: "price" | "name" | "newest";
}

const categories = [
  "すべて",
  "ファッション",
  "エレクトロニクス",
  "ホーム",
  "ビューティー",
  "スポーツ",
  "その他",
];

const popularTags = [
  "新着",
  "人気",
  "おすすめ",
  "セール",
  "限定",
  "プレミアム",
];

export function ProductFilter({
  filters,
  onFilterChange,
  onSortChange,
  currentSort,
}: ProductFilterProps) {
  const [priceRange, setPriceRange] = useState<[number, number]>(
    filters.priceRange
  );

  const handlePriceChange = (value: number, index: number) => {
    const newRange = [...priceRange] as [number, number];
    newRange[index] = value;
    setPriceRange(newRange);
    onFilterChange({ ...filters, priceRange: newRange });
  };

  const handleTagToggle = (tag: string) => {
    const newTags = filters.tags.includes(tag)
      ? filters.tags.filter((t) => t !== tag)
      : [...filters.tags, tag];
    onFilterChange({ ...filters, tags: newTags });
  };

  const clearFilters = () => {
    onFilterChange({
      category: "",
      priceRange: [0, 100000],
      tags: [],
    });
    setPriceRange([0, 100000]);
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold">フィルター</h2>
        <button
          onClick={clearFilters}
          className="text-sm text-gray-500 hover:text-gray-700"
        >
          すべてクリア
        </button>
      </div>

      <div className="space-y-6">
        {/* カテゴリー */}
        <div>
          <h3 className="text-sm font-medium text-gray-700 mb-3">カテゴリー</h3>
          <div className="grid grid-cols-2 gap-2">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() =>
                  onFilterChange({
                    ...filters,
                    category: category === "すべて" ? "" : category,
                  })
                }
                className={`px-3 py-2 rounded-full text-sm transition-colors ${
                  (category === "すべて" && !filters.category) ||
                  category === filters.category
                    ? "bg-primary text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        {/* 価格範囲 */}
        <div>
          <h3 className="text-sm font-medium text-gray-700 mb-3">価格範囲</h3>
          <div className="flex items-center gap-4">
            <input
              type="number"
              value={priceRange[0]}
              onChange={(e) => handlePriceChange(Number(e.target.value), 0)}
              className="w-24 px-3 py-2 border rounded-lg"
              min="0"
            />
            <span className="text-gray-500">〜</span>
            <input
              type="number"
              value={priceRange[1]}
              onChange={(e) => handlePriceChange(Number(e.target.value), 1)}
              className="w-24 px-3 py-2 border rounded-lg"
              min="0"
            />
            <span className="text-gray-500">円</span>
          </div>
        </div>

        {/* タグ */}
        <div>
          <h3 className="text-sm font-medium text-gray-700 mb-3">タグ</h3>
          <div className="flex flex-wrap gap-2">
            {popularTags.map((tag) => (
              <button
                key={tag}
                onClick={() => handleTagToggle(tag)}
                className={`px-3 py-1 rounded-full text-sm transition-colors ${
                  filters.tags.includes(tag)
                    ? "bg-primary text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>

        {/* ソート */}
        <div>
          <h3 className="text-sm font-medium text-gray-700 mb-3">並び替え</h3>
          <div className="flex gap-2">
            <button
              onClick={() => onSortChange("newest")}
              className={`px-3 py-2 rounded-full text-sm transition-colors ${
                currentSort === "newest"
                  ? "bg-primary text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              新着順
            </button>
            <button
              onClick={() => onSortChange("price")}
              className={`px-3 py-2 rounded-full text-sm transition-colors ${
                currentSort === "price"
                  ? "bg-primary text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              価格順
            </button>
            <button
              onClick={() => onSortChange("name")}
              className={`px-3 py-2 rounded-full text-sm transition-colors ${
                currentSort === "name"
                  ? "bg-primary text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              名前順
            </button>
          </div>
        </div>
      </div>
    </div>
  );
} 