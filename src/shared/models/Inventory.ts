import { Item } from './Item';

export type InventoryStatus = 'in_stock' | 'low_stock' | 'out_of_stock' | 'overstocked';

export interface InventoryItem {
  id: string;
  itemId: string;
  item: Item;
  quantity: number;
  minQuantity: number;
  maxQuantity: number;
  status: InventoryStatus;
  lastRestockedAt: Date;
  lastUpdatedAt: Date;
}

export interface InventoryAlert {
  id: string;
  itemId: string;
  type: 'low_stock' | 'overstock' | 'expiring' | 'price_change';
  message: string;
  severity: 'low' | 'medium' | 'high';
  isRead: boolean;
  createdAt: Date;
}

export interface InventoryTransaction {
  id: string;
  itemId: string;
  type: 'restock' | 'sale' | 'adjustment' | 'return';
  quantity: number;
  previousQuantity: number;
  newQuantity: number;
  reason?: string;
  performedBy: string;
  createdAt: Date;
}

export interface InventoryStats {
  totalItems: number;
  totalValue: number;
  lowStockItems: number;
  outOfStockItems: number;
  overstockedItems: number;
  averageStockLevel: number;
  turnoverRate: number;
}

// 在庫管理の定数
export const INVENTORY_CONSTANTS = {
  // 在庫ステータスの閾値
  STATUS_THRESHOLDS: {
    LOW_STOCK: 0.2, // 最大在庫数の20%以下
    OVERSTOCKED: 0.9, // 最大在庫数の90%以上
  },
  // 在庫アラートの重要度
  ALERT_SEVERITY: {
    LOW_STOCK: 'high',
    OVERSTOCK: 'medium',
    EXPIRING: 'high',
    PRICE_CHANGE: 'low',
  },
  // 在庫更新の間隔（ミリ秒）
  UPDATE_INTERVAL: 1000 * 60 * 60, // 1時間
  // 在庫レポートの生成間隔（ミリ秒）
  REPORT_INTERVAL: 1000 * 60 * 60 * 24, // 24時間
}; 