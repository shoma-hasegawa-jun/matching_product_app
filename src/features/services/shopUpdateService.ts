import { prisma } from '@/lib/prisma';
import { ShopUpdate, ShopUpdateConfig, UpdateResult, UPDATE_STRATEGIES, UPDATE_INTERVALS, PRICE_RANGES, RARITY_DISTRIBUTIONS, SPECIAL_EVENTS } from '@/shared/models/ShopUpdate';
import { Shop, ShopItem } from '@/shared/models/Shop';

export const shopUpdateService = {
  // 更新設定の保存
  async saveConfig(shopId: string, config: ShopUpdateConfig): Promise<ShopUpdate> {
    return prisma.shopUpdate.upsert({
      where: { shopId },
      update: {
        config,
        nextUpdate: new Date(Date.now() + config.updateInterval * 60 * 1000),
      },
      create: {
        shopId,
        config,
        nextUpdate: new Date(Date.now() + config.updateInterval * 60 * 1000),
        updatedItems: [],
      },
    });
  },

  // 更新設定の取得
  async getConfig(shopId: string): Promise<ShopUpdate | null> {
    return prisma.shopUpdate.findUnique({
      where: { shopId },
    });
  },

  // 更新の実行
  async executeUpdate(shopId: string): Promise<UpdateResult> {
    const update = await prisma.shopUpdate.findUnique({
      where: { shopId },
      include: { shop: true },
    });

    if (!update) {
      throw new Error('更新設定が見つかりません');
    }

    const config = update.config as ShopUpdateConfig;
    const shop = update.shop;
    const updatedItems: ShopItem[] = [];
    const updatedItemsData: any[] = [];

    // 更新するアイテムの選択
    const itemsToUpdate = await this.selectItemsToUpdate(shop, config);

    // 各アイテムの更新
    for (const item of itemsToUpdate) {
      const oldPrice = item.price;
      const oldStock = item.quantity;
      const newPrice = this.calculateNewPrice(item, config);
      const newStock = this.calculateNewStock(item, config);

      const updatedItem = await prisma.shopItem.update({
        where: { id: item.id },
        data: {
          price: newPrice,
          stock: newStock,
        },
      });

      updatedItems.push(updatedItem);
      updatedItemsData.push({
        itemId: item.id,
        oldPrice,
        newPrice,
        oldStock,
        newStock,
      });
    }

    // 特殊イベントの判定
    // 特殊イベントの判定
    const specialEvent = await this.determineSpecialEvent(config);

    // 更新情報の保存
    await prisma.shopUpdate.update({
      where: { id: update.id },
      data: {
        lastUpdate: new Date(),
        nextUpdate: new Date(Date.now() + config.updateInterval * 60 * 1000),
        updatedItems: updatedItemsData,
      },
    });

    return {
      shop,
      updatedItems,
      specialEvent,
    };
  },

  // 更新が必要なショップの取得
  async getShopsNeedingUpdate(): Promise<Shop[]> {
    const now = new Date();
    const updates = await prisma.shopUpdate.findMany({
      where: {
        nextUpdate: {
          lte: now,
        },
      },
      include: {
        shop: true,
      },
    });

    return updates.map((update: ShopUpdate) => update.shop);
  },

  // 定期更新の実行
  async runScheduledUpdates(): Promise<UpdateResult[]> {
    const shops = await this.getShopsNeedingUpdate();
    const results: UpdateResult[] = [];

    for (const shop of shops) {
      try {
        const result = await this.executeUpdate(shop.id);
        results.push(result);
      } catch (error) {
        console.error(`ショップ ${shop.id} の更新に失敗しました:`, error);
      }
    }

    return results;
  },

  // 更新履歴の取得
  async getUpdateHistory(shopId: string): Promise<ShopUpdate[]> {
    return prisma.shopUpdate.findMany({
      where: { shopId },
      orderBy: { lastUpdate: 'desc' },
    });
  },

  // 更新するアイテムの選択
  async selectItemsToUpdate(shop: Shop, config: ShopUpdateConfig): Promise<ShopItem[]> {
    const items = await prisma.shopItem.findMany({
      where: { shopId: shop.id },
    });

    // 戦略に基づいてアイテムを選択
    switch (config.strategy) {
      case UPDATE_STRATEGIES.RANDOM:
        return this.selectRandomItems(items, config.itemCount);
      case UPDATE_STRATEGIES.BALANCED:
        return this.selectBalancedItems(items, config);
      case UPDATE_STRATEGIES.SPECIALIZED:
        return this.selectSpecializedItems(items, config);
      case UPDATE_STRATEGIES.EVENT:
        return this.selectEventItems(items, config);
      default:
        return this.selectRandomItems(items, config.itemCount);
    }
  },

  // ランダム選択
  async selectRandomItems(items: ShopItem[], count: number): Promise<ShopItem[]> {
    const shuffled = [...items].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, count);
  },

  // バランス選択
  // バランス選択
  async selectBalancedItems(items: ShopItem[], config: ShopUpdateConfig): Promise<ShopItem[]> {
    const { rarityDistribution } = config;
    const selected: ShopItem[] = [];

    // レアリティごとにアイテムを選択
    for (const [rarity, ratio] of Object.entries(rarityDistribution)) {
      const rarityItems = items.filter(item => item.rarity === rarity);
      const count = Math.ceil(config.itemCount * ratio);
      const randomItems = await this.selectRandomItems(rarityItems, count);
      selected.push(...randomItems);
    }

    return selected.slice(0, config.itemCount);
  },

  // 特化選択
  async selectSpecializedItems(items: ShopItem[], config: ShopUpdateConfig): Promise<ShopItem[]> {
    // 特定のカテゴリやレアリティに特化した選択ロジック
    const specializedItems = items.filter(item => 
      item.rarity === 'rare' || item.rarity === 'epic' || item.rarity === 'legendary'
    );
    return this.selectRandomItems(specializedItems, config.itemCount);
  },

  // イベント選択
  async selectEventItems(items: ShopItem[], config: ShopUpdateConfig): Promise<ShopItem[]> {
    // イベントに適したアイテムを選択
    const eventItems = items.filter(item => 
      item.quantity > 0 && item.price >= config.priceRange.min && item.price <= config.priceRange.max
    );
    return this.selectRandomItems(eventItems, config.itemCount);
  },

  // 新しい価格の計算
  async calculateNewPrice(item: ShopItem, config: ShopUpdateConfig): Promise<number> {
    const { priceRange } = config;
    const basePrice = item.price;
    const variation = (Math.random() - 0.5) * 0.2; // ±10%の変動
    let newPrice = basePrice * (1 + variation);

    // 価格範囲内に収める
    newPrice = Math.max(priceRange.min, Math.min(priceRange.max, newPrice));
    return Math.round(newPrice);
  },

  // 新しい在庫数の計算
  async calculateNewStock(item: ShopItem, config: ShopUpdateConfig): Promise<number> {
    const baseStock = item.quantity;
    const variation = (Math.random() - 0.5) * 0.3; // ±15%の変動
    let newStock = baseStock * (1 + variation);

    // 在庫数は0以上
    newStock = Math.max(0, Math.round(newStock));
    return newStock;
  },

  // 特殊イベントの判定
  async determineSpecialEvent(config: ShopUpdateConfig): Promise<{ type: string; description: string; duration: number; } | undefined> {
    if (Math.random() < config.specialEventChance) {
      const events = Object.values(SPECIAL_EVENTS);
      return events[Math.floor(Math.random() * events.length)];
    }
    return undefined;
  },
}; 