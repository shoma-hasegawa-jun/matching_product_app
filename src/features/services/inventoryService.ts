import { prisma } from '@/lib/prisma';
import { InventoryItem, InventoryAlert, InventoryTransaction, InventoryStats, INVENTORY_CONSTANTS, InventoryStatus } from '@/shared/models/Inventory';
import { ItemType, ItemRarity, ItemEffect } from '@/shared/models/Item';

export const inventoryService = {
  // 在庫アイテムの取得
  async getInventoryItem(itemId: string): Promise<InventoryItem | null> {
    const result = await prisma.inventoryItem.findUnique({
      where: { id: itemId },
      include: {
        item: true,
        alerts: true,
        transactions: {
          orderBy: { createdAt: 'desc' },
          take: 10
        }
      }
    });

    if (!result) return null;

    const { maxStack, buyPrice, requiredLevel, ...restItem } = result.item;

    return {
      ...result,
      status: result.status as InventoryStatus,
      item: {
        ...restItem,
        type: result.item.type as ItemType,
        rarity: result.item.rarity as ItemRarity,
        effects: JSON.parse(result.item.effects) as ItemEffect[],
        maxStack: maxStack ?? 1,
        buyPrice: buyPrice ?? 0,
        requiredLevel: requiredLevel ?? 1,
        iconUrl: result.item.iconUrl ?? '',
        isEquippable: ['weapon', 'armor', 'accessory'].includes(result.item.type),
        isStackable: result.item.maxStack !== null && result.item.maxStack > 1,
        isConsumable: ['consumable', 'food', 'potion'].includes(result.item.type),
        isQuestItem: result.item.rarity === 'quest',
        isTradeable: result.item.rarity !== 'quest' && result.item.rarity !== 'unique',
        isSellable: result.item.rarity !== 'quest' && result.item.rarity !== 'unique',
        isDroppable: result.item.rarity !== 'quest' && result.item.rarity !== 'unique',
        isBuyable: result.item.rarity !== 'quest' && result.item.rarity !== 'unique',
        isUnique: result.item.rarity === 'unique',
        isBound: false, // ここは実装に応じて変更
        isLocked: false, // ここは実装に応じて変更
        isExpired: false, // ここは実装に応じて変更
        isActive: true, // ここは実装に応じて変更
        isVisible: true, // ここは実装に応じて変更
        isEnabled: true, // ここは実装に応じて変更
        isDeleted: false, // ここは実装に応じて変更
        createdAt: result.item.createdAt, 
        version: 1,
        metadata: {
          sellPrice: 0
        }

      }
    };
  },

  // 在庫アイテム一覧の取得
  async getInventoryItems(): Promise<InventoryItem[]> {
    const results = await prisma.inventoryItem.findMany({
      include: {
        item: true,
        alerts: {
          where: { isRead: false }
        }
      },
      orderBy: { lastUpdatedAt: 'desc' }
    });

    return results.map((result: any) => {
      const { maxStack, buyPrice, requiredLevel, ...restItem } = result.item;
      return {
        id: result.id,
        itemId: result.itemId,
        quantity: result.quantity,
        minQuantity: result.minQuantity,
        maxQuantity: result.maxQuantity,
        status: result.status as InventoryStatus,
        lastRestockedAt: result.lastRestockedAt,
        lastUpdatedAt: result.lastUpdatedAt,
        alerts: result.alerts,
        item: {
          ...restItem,
          type: result.item.type as ItemType,
          rarity: result.item.rarity as ItemRarity,
          effects: JSON.parse(result.item.effects) as ItemEffect[],
          maxStack: maxStack ?? undefined,
          buyPrice: buyPrice ?? undefined,
          requiredLevel: requiredLevel ?? undefined
        }
      };
    });
  },

  // 在庫の更新
  async updateInventory(
    itemId: string,
    quantity: number,
    type: 'restock' | 'sale' | 'adjustment' | 'return',
    performedBy: string,
    reason?: string
  ): Promise<InventoryItem> {
    const inventoryItem = await this.getInventoryItem(itemId);
    if (!inventoryItem) {
      throw new Error('在庫アイテムが見つかりません');
    }

    const previousQuantity = inventoryItem.quantity;
    const newQuantity = type === 'sale' ? previousQuantity - quantity : previousQuantity + quantity;

    if (newQuantity < 0) {
      throw new Error('在庫数が0未満になることはできません');
    }

    // 在庫ステータスの更新
    const status = this.calculateInventoryStatus(newQuantity, inventoryItem.maxQuantity);

    // トランザクションの作成
    const transaction = await prisma.inventoryTransaction.create({
      data: {
        itemId,
        type,
        quantity,
        previousQuantity,
        newQuantity,
        reason,
        performedBy
      }
    });

    // 在庫アイテムの更新
    const updatedItem = await prisma.inventoryItem.update({
      where: { id: itemId },
      data: {
        quantity: newQuantity,
        status,
        lastRestockedAt: type === 'restock' ? new Date() : inventoryItem.lastRestockedAt
      },
      include: {
        item: true,
        alerts: true,
        transactions: {
          orderBy: { createdAt: 'desc' },
          take: 10
        }
      }
    });

    const { maxStack, buyPrice, requiredLevel, ...restItem } = updatedItem.item;
    const transformedItem = {
      ...updatedItem,
      status: updatedItem.status as InventoryStatus,
      item: {
        ...restItem,
        type: updatedItem.item.type as ItemType,
        rarity: updatedItem.item.rarity as ItemRarity,
        effects: JSON.parse(updatedItem.item.effects) as ItemEffect[],
        maxStack: maxStack ?? 1,
        buyPrice: buyPrice ?? 0,
        requiredLevel: requiredLevel ?? 1,
        iconUrl: updatedItem.item.iconUrl ?? '',
        isEquippable: ['weapon', 'armor', 'accessory'].includes(updatedItem.item.type),
        isStackable: updatedItem.item.maxStack !== null && updatedItem.item.maxStack > 1,
        isConsumable: ['consumable', 'food', 'potion'].includes(updatedItem.item.type),
        isQuestItem: updatedItem.item.rarity === 'quest',
        isTradeable: updatedItem.item.rarity !== 'quest' && updatedItem.item.rarity !== 'unique',
        isSellable: updatedItem.item.rarity !== 'quest' && updatedItem.item.rarity !== 'unique',
        isDroppable: updatedItem.item.rarity !== 'quest' && updatedItem.item.rarity !== 'unique',
        isBuyable: updatedItem.item.rarity !== 'quest' && updatedItem.item.rarity !== 'unique',
        isUnique: updatedItem.item.rarity === 'unique',
        isBound: false, // ここは実装に応じて変更
        isLocked: false, // ここは実装に応じて変更
        isExpired: false, // ここは実装に応じて変更
        isActive: true, // ここは実装に応じて変更
        isVisible: true, // ここは実装に応じて変更
        isEnabled: true, // ここは実装に応じて変更
        isDeleted: false, // ここは実装に応じて変更
        createdAt: updatedItem.item.createdAt,
        version: 1,
        metadata: {
          createdAt: new Date(),
          updatedAt: new Date()
        },
        sellPrice: updatedItem.item.sellPrice ?? 0
      }
    };

    // アラートの生成
    await this.generateAlerts(transformedItem);

    return transformedItem;
  },

  // 在庫ステータスの計算
  calculateInventoryStatus(quantity: number, maxQuantity: number): string {
    if (quantity === 0) return 'out_of_stock';
    if (quantity <= maxQuantity * INVENTORY_CONSTANTS.STATUS_THRESHOLDS.LOW_STOCK) return 'low_stock';
    if (quantity >= maxQuantity * INVENTORY_CONSTANTS.STATUS_THRESHOLDS.OVERSTOCKED) return 'overstocked';
    return 'in_stock';
  },

  // アラートの生成
  async generateAlerts(inventoryItem: InventoryItem): Promise<void> {
    const alerts: Partial<InventoryAlert>[] = [];

    // 在庫切れアラート
    if (inventoryItem.quantity === 0) {
      alerts.push({
        itemId: inventoryItem.itemId,
        type: 'low_stock',
        message: `${inventoryItem.item.name}の在庫が切れました`,
        severity: INVENTORY_CONSTANTS.ALERT_SEVERITY.LOW_STOCK as 'high' | 'medium' | 'low'
      });
    }
    // 在庫不足アラート
    else if (inventoryItem.quantity <= inventoryItem.minQuantity) {
      alerts.push({
        itemId: inventoryItem.itemId,
        type: 'low_stock',
        message: `${inventoryItem.item.name}の在庫が少なくなっています`,
        severity: INVENTORY_CONSTANTS.ALERT_SEVERITY.LOW_STOCK as 'high' | 'medium' | 'low'
      });
    }
    // 過剰在庫アラート
    else if (inventoryItem.quantity >= inventoryItem.maxQuantity * INVENTORY_CONSTANTS.STATUS_THRESHOLDS.OVERSTOCKED) {
      alerts.push({
        itemId: inventoryItem.itemId,
        type: 'overstock',
        message: `${inventoryItem.item.name}の在庫が多すぎます`,
        severity: INVENTORY_CONSTANTS.ALERT_SEVERITY.OVERSTOCK as 'high' | 'medium' | 'low'
      });
    }

    // アラートの保存
    if (alerts.length > 0) {
      await prisma.inventoryAlert.createMany({
        data: alerts.map(alert => ({
          itemId: alert.itemId!,
          type: alert.type!,
          message: alert.message!,
          severity: alert.severity!,
          isRead: false
        }))
      });
    }
  },

  // アラートの取得
  async getAlerts(isRead?: boolean): Promise<InventoryAlert[]> {
    const results = await prisma.inventoryAlert.findMany({
      where: isRead !== undefined ? { isRead } : undefined,
      include: {
        inventoryItem: {
          include: {
            item: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    return results.map((alert: any) => ({
      id: alert.id,
      itemId: alert.itemId,
      message: alert.message,
      type: alert.type as 'low_stock' | 'overstock' | 'expiring' | 'price_change',
      severity: alert.severity as 'high' | 'medium' | 'low',
      isRead: alert.isRead,
      createdAt: alert.createdAt,
      inventoryItem: alert.inventoryItem
    }));
  },

  // アラートを既読にする
  async markAlertAsRead(alertId: string): Promise<void> {
    await prisma.inventoryAlert.update({
      where: { id: alertId },
      data: { isRead: true }
    });
  },

  // 在庫統計の取得
  async getInventoryStats(): Promise<InventoryStats> {
    const items = await this.getInventoryItems();
    
    const totalItems = items.length;
    const totalValue = items.reduce((sum, item) => sum + (item.item.sellPrice * item.quantity), 0);
    const lowStockItems = items.filter(item => item.status === 'low_stock').length;
    const outOfStockItems = items.filter(item => item.status === 'out_of_stock').length;
    const overstockedItems = items.filter(item => item.status === 'overstocked').length;
    const averageStockLevel = items.reduce((sum, item) => sum + (item.quantity / item.maxQuantity), 0) / totalItems;
    
    // 回転率の計算（過去30日間の売上数 / 平均在庫数）
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const sales = await prisma.inventoryTransaction.count({
      where: {
        type: 'sale',
        createdAt: { gte: thirtyDaysAgo }
      }
    });
    
    const turnoverRate = sales / (totalItems > 0 ? totalItems : 1);

    return {
      totalItems,
      totalValue,
      lowStockItems,
      outOfStockItems,
      overstockedItems,
      averageStockLevel,
      turnoverRate
    };
  },

  // 在庫レポートの生成
  async generateInventoryReport(): Promise<{
    stats: InventoryStats;
    lowStockItems: InventoryItem[];
    outOfStockItems: InventoryItem[];
    overstockedItems: InventoryItem[];
    recentTransactions: InventoryTransaction[];
  }> {
    const [stats, items, transactions] = await Promise.all([
      this.getInventoryStats(),
      this.getInventoryItems(),
      prisma.inventoryTransaction.findMany({
        orderBy: { createdAt: 'desc' },
        take: 50
      })
    ]);

    return {
      stats,
      lowStockItems: items.filter(item => item.status === 'low_stock'),
      outOfStockItems: items.filter(item => item.status === 'out_of_stock'),
      overstockedItems: items.filter(item => item.status === 'overstocked'),
      recentTransactions: transactions.map((tx: any) => ({
        ...tx,
        type: tx.type as 'restock' | 'sale' | 'adjustment' | 'return'
      }))
    };
  }
}; 