import { Shop, ShopItem } from './Shop';

export type UpdateStrategy = 'random' | 'balanced' | 'specialized' | 'event';

export interface ShopUpdateConfig {
  strategy: UpdateStrategy;
  updateInterval: number; // 更新間隔（分）
  itemCount: number; // 更新するアイテム数
  priceRange: {
    min: number;
    max: number;
  };
  rarityDistribution: {
    common: number;
    uncommon: number;
    rare: number;
    epic: number;
    legendary: number;
  };
  specialEventChance: number; // 特殊イベント発生確率
}

export interface ShopUpdate {
  id: string;
  shopId: string;
  shop: Shop;
  config: ShopUpdateConfig;
  lastUpdate: Date;
  nextUpdate: Date;
  updatedItems: {
    itemId: string;
    oldPrice: number;
    newPrice: number;
    oldStock: number;
    newStock: number;
  }[];
}

export interface UpdateResult {
  shop: Shop;
  updatedItems: ShopItem[];
  specialEvent?: {
    type: string;
    description: string;
    duration: number;
  };
}

// 更新戦略の定数
export const UPDATE_STRATEGIES = {
  RANDOM: 'random',
  BALANCED: 'balanced',
  SPECIALIZED: 'specialized',
  EVENT: 'event',
} as const;

// 更新間隔の定数（分）
export const UPDATE_INTERVALS = {
  QUICK: 15,
  NORMAL: 60,
  SLOW: 180,
} as const;

// 価格範囲の定数
export const PRICE_RANGES = {
  BUDGET: { min: 100, max: 1000 },
  STANDARD: { min: 1000, max: 10000 },
  PREMIUM: { min: 10000, max: 100000 },
} as const;

// レアリティ分布の定数
export const RARITY_DISTRIBUTIONS = {
  BALANCED: {
    common: 0.4,
    uncommon: 0.3,
    rare: 0.15,
    epic: 0.1,
    legendary: 0.05,
  },
  RARE_FOCUSED: {
    common: 0.2,
    uncommon: 0.3,
    rare: 0.25,
    epic: 0.15,
    legendary: 0.1,
  },
  COMMON_FOCUSED: {
    common: 0.6,
    uncommon: 0.25,
    rare: 0.1,
    epic: 0.04,
    legendary: 0.01,
  },
} as const;

// 特殊イベントの定数
export const SPECIAL_EVENTS = {
  DISCOUNT: {
    type: 'discount',
    description: '全商品20%オフ',
    duration: 3600, // 1時間
  },
  RARE_ITEMS: {
    type: 'rare_items',
    description: 'レアアイテムの出現率アップ',
    duration: 7200, // 2時間
  },
  DOUBLE_STOCK: {
    type: 'double_stock',
    description: '在庫数2倍',
    duration: 5400, // 1.5時間
  },
} as const; 