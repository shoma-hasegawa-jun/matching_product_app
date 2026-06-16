import { prisma } from '@/lib/prisma';
import { Item, ItemEffect, ItemType, ItemRarity } from '@/shared/models/Item';

interface PrismaItem {
  id: string;
  name: string;
  description: string;
  type: string;
  effects: string;
  maxStack: number | null;
  rarity: string;
  stackable: boolean;
  sellPrice: number;
  buyPrice: number | null;
  requiredLevel: number | null;
  iconUrl: string;
}

interface PrismaInventoryItem {
  id: string;
  characterId: string;
  itemId: string;
  quantity: number;
  item: PrismaItem;
}

interface PrismaEquippedItem {
  id: string;
  characterId: string;
  itemId: string;
  slot: string;
  item: PrismaItem;
}

export const itemService = {
  // アイテムの取得
  async getItem(itemId: string): Promise<Item | null> {
    const item = await prisma.item.findUnique({
      where: { id: itemId }
    });

    if (!item) return null;

    return this.convertToItem(item);
  },

  // キャラクターのインベントリ取得
  async getCharacterInventory(characterId: string): Promise<{
    item: Item;
    quantity: number;
  }[]> {
    const inventory = await prisma.inventoryItem.findMany({
      where: { characterId },
      include: { item: true }
    });

    return inventory.map((inv: PrismaInventoryItem) => ({
      item: this.convertToItem(inv.item),
      quantity: inv.quantity
    }));
  },

  // キャラクターの装備品取得
  async getCharacterEquipment(characterId: string): Promise<{
    item: Item;
    slot: string;
  }[]> {
    const equipment = await prisma.equippedItem.findMany({
      where: { characterId },
      include: { item: true }
    });

    return equipment.map((eq: PrismaEquippedItem) => ({
      item: this.convertToItem(eq.item),
      slot: eq.slot
    }));
  },

  // アイテムの追加
  async addItemToInventory(
    characterId: string,
    itemId: string,
    quantity: number = 1
  ): Promise<void> {
    const item = await prisma.item.findUnique({
      where: { id: itemId }
    });

    if (!item) {
      throw new Error('アイテムが見つかりません');
    }

    const existingItem = await prisma.inventoryItem.findUnique({
      where: {
        id: itemId
      }
    });

    if (existingItem) {
      // スタック可能なアイテムの場合
      if (item.stackable) {
        const newQuantity = existingItem.quantity + quantity;
        if (item.maxStack && newQuantity > item.maxStack) {
          throw new Error('スタック上限を超えています');
        }

        await prisma.inventoryItem.update({
          where: {
            id: itemId
          },
          data: {
            quantity: newQuantity
          }
        });
      } else {
        throw new Error('このアイテムはスタックできません');
      }
    } else {
      // 新しいアイテムを追加
      await prisma.inventoryItem.create({
        data: {
          characterId,
          itemId,
          quantity,
          minQuantity: 0,
          maxQuantity: 999,
          status: "active",
          lastRestockedAt: new Date()
        }
      });
    }
  },

  // アイテムの使用
  async useItem(characterId: string, itemId: string): Promise<void> {
    const inventoryItem = await prisma.inventoryItem.findUnique({
      where: {
        id: itemId
      },
      include: { item: true }
    });

    if (!inventoryItem) {
      throw new Error('アイテムを持っていません');
    }

    const item = inventoryItem.item;

    if (!item) {
      throw new Error('アイテムが見つかりません');
    }

    // 消費アイテムの場合
    if (item.type === 'consumable') {
      if (inventoryItem.quantity <= 1) {
        // 最後の1個を消費した場合、インベントリから削除
        await prisma.inventoryItem.delete({
          where: {
            id: itemId
          }
        });
      } else {
        // 数量を減らす
        await prisma.inventoryItem.update({
          where: {
            id: itemId
          },
          data: {
            quantity: inventoryItem.quantity - 1
          }
        });
      }

      // TODO: アイテムの効果を適用する処理を実装
    } else {
      throw new Error('このアイテムは使用できません');
    }
  },

  // アイテムの装備
  async equipItem(characterId: string, itemId: string, slot: string): Promise<void> {
    const item = await prisma.item.findUnique({
      where: { id: itemId }
    });

    if (!item) {
      throw new Error('アイテムが見つかりません');
    }

    if (item.type !== 'equipment') {
      throw new Error('このアイテムは装備できません');
    }

    // 既存の装備を確認
    const existingEquipment = await prisma.equippedItem.findUnique({
      where: {
        characterId_slot: {
          characterId,
          slot
        }
      }
    });

    if (existingEquipment) {
      // 既存の装備を外す
      await prisma.equippedItem.delete({
        where: {
          characterId_slot: {
            characterId,
            slot
          }
        }
      });
    }

    // 新しい装備を追加
    await prisma.equippedItem.create({
      data: {
        characterId,
        itemId,
        slot
      }
    });
  },

  // アイテムの売却
  async sellItem(characterId: string, itemId: string, quantity: number = 1): Promise<number> {
    const inventoryItem = await prisma.inventoryItem.findUnique({
      where: {
        id: itemId
      },
      include: { item: true }
    });

    if (!inventoryItem) {
      throw new Error('アイテムを持っていません');
    }

    if (inventoryItem.quantity < quantity) {
      throw new Error('所持数が足りません');
    }

    const sellPrice = inventoryItem.item.sellPrice * quantity;

    if (inventoryItem.quantity === quantity) {
      // すべて売却する場合
      await prisma.inventoryItem.delete({
        where: {
          id: itemId
        }
      });
    } else {
      // 一部売却する場合
      await prisma.inventoryItem.update({
        where: {
          id: itemId
        },
        data: {
          quantity: inventoryItem.quantity - quantity
        }
      });
    }

    // TODO: キャラクターの所持金を増やす処理を実装

    return sellPrice;
  },

  convertToItem(prismaItem: PrismaItem): Item {
    return {
      ...prismaItem,
      type: prismaItem.type as ItemType,
      effects: JSON.parse(prismaItem.effects) as ItemEffect[],
      maxStack: prismaItem.maxStack ?? 1,
      rarity: prismaItem.rarity as ItemRarity,
      stackable: prismaItem.stackable,
      sellPrice: prismaItem.sellPrice,
      buyPrice: prismaItem.buyPrice ?? 0,
      requiredLevel: prismaItem.requiredLevel ?? 0,
      iconUrl: prismaItem.iconUrl,
      // Add the missing properties with default or derived values
      isEquippable: prismaItem.type === 'equipment',
      isConsumable: prismaItem.type === 'consumable',
      isQuestItem: prismaItem.type === 'quest',
      isTradeable: true, // or derive from prismaItem if available
      // Add other required properties with default values if needed
      // Example:
      // isUnique: false,
      // cooldown: 0,
      // etc.
    } as Item;
  }
}; 