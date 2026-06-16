"use client";

import React from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';
import { Search, Filter } from 'lucide-react';

export interface AuctionFilters {
  searchQuery: string;
  category: string;
  minPrice: number;
  maxPrice: number;
  sortBy: 'newest' | 'oldest' | 'price-asc' | 'price-desc';
}

interface AuctionFiltersProps {
  filters: AuctionFilters;
  onFiltersChange: (filters: AuctionFilters) => void;
  onReset: () => void;
}

const categories = [
  "すべて",
  "ボードゲーム",
  "カードゲーム",
  "ミニチュア",
  "アクセサリー",
  "その他"
];

export const AuctionFilters: React.FC<AuctionFiltersProps> = ({
  filters,
  onFiltersChange,
  onReset,
}) => {
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onFiltersChange({
      ...filters,
      searchQuery: e.target.value,
    });
  };

  const handleCategoryChange = (value: string) => {
    onFiltersChange({
      ...filters,
      category: value,
    });
  };

  const handlePriceRangeChange = (values: number[]) => {
    onFiltersChange({
      ...filters,
      minPrice: values[0],
      maxPrice: values[1],
    });
  };

  const handleSortChange = (value: string) => {
    onFiltersChange({
      ...filters,
      sortBy: value as AuctionFilters['sortBy'],
    });
  };

  return (
    <div className="space-y-4 p-4 bg-card rounded-lg border">
      <div className="flex items-center gap-2">
        <Search className="h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="商品名で検索..."
          value={filters.searchQuery}
          onChange={handleSearchChange}
          className="flex-1"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>カテゴリー</Label>
          <Select
            value={filters.category}
            onValueChange={handleCategoryChange}
          >
            <SelectTrigger>
              <SelectValue placeholder="カテゴリーを選択" />
            </SelectTrigger>
            <SelectContent>
              {categories.map((category) => (
                <SelectItem key={category} value={category}>
                  {category}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>並び替え</Label>
          <Select
            value={filters.sortBy}
            onValueChange={handleSortChange}
          >
            <SelectTrigger>
              <SelectValue placeholder="並び替え" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">新着順</SelectItem>
              <SelectItem value="oldest">古い順</SelectItem>
              <SelectItem value="price-asc">価格が安い順</SelectItem>
              <SelectItem value="price-desc">価格が高い順</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label>価格帯</Label>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">
            ¥{filters.minPrice.toLocaleString()}
          </span>
          <Slider
            value={[filters.minPrice, filters.maxPrice]}
            onValueChange={handlePriceRangeChange}
            min={0}
            max={100000}
            step={1000}
            className="flex-1"
          />
          <span className="text-sm text-muted-foreground">
            ¥{filters.maxPrice.toLocaleString()}
          </span>
        </div>
      </div>

      <Button
        variant="outline"
        onClick={onReset}
        className="w-full"
      >
        <Filter className="h-4 w-4 mr-2" />
        フィルターをリセット
      </Button>
    </div>
  );
}; 