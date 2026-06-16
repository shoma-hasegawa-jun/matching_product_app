import { Item } from './Item';

export type ShopType = 'normal' | 'rare' | 'exchange' | 'auction';

export interface ShopItem {
  id: string;
  shopId: string;
  itemId: string;
  item: Item;
  price: number;
  quantity: number;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  sellerId?: string;
  sellerName?: string;
  createdAt: Date;
  expiresAt?: Date;
}

export interface ExchangeOffer {
  id: string;
  offeredItemId: string;
  offeredItem: Item;
  requestedItemId: string;
  requestedItem: Item;
  offeredQuantity: number;
  requestedQuantity: number;
  sellerId: string;
  sellerName: string;
  createdAt: Date;
  expiresAt?: Date;
}

export interface AuctionItem {
  id: string;
  itemId: string;
  item: Item;
  quantity: number;
  startingPrice: number;
  currentPrice: number;
  minimumBid: number;
  sellerId: string;
  sellerName: string;
  highestBidderId?: string;
  highestBidderName?: string;
  createdAt: Date;
  expiresAt: Date;
}

export interface Shop {
  id: string;
  type: ShopType;
  name: string;
  description: string;
  items: ShopItem[];
  offers: ExchangeOffer[];
  auctions: AuctionItem[];
  isActive: boolean;
  createdAt: Date;
  expiresAt?: Date;
}

// ショップの出現確率
export const SHOP_SPAWN_RATES = {
  normal: 1.0, // 100%
  rare: 0.05,  // 5%
  exchange: 0.1, // 10%
  auction: 0.1,  // 10%
} as const;

// ショップの更新間隔（ミリ秒）
export const SHOP_UPDATE_INTERVALS = {
  normal: 3600000,    // 1時間
  rare: 86400000,     // 24時間
  exchange: 7200000,  // 2時間
  auction: 3600000,   // 1時間
} as const;

// オークションの最小入札額の増加率
export const AUCTION_MIN_BID_INCREASE = 0.1; // 10%

// 取引手数料（%）
export const TRANSACTION_FEES = {
  normal: 0,      // 通常ショップは手数料なし
  rare: 0.05,     // レアショップは5%
  exchange: 0.02, // 交換所は2%
  auction: 0.1,   // オークションは10%
} as const; 