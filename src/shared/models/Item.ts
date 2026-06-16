export type ItemType = 'weapon' | 'armor' | 'accessory' | 'consumable' | 'material' | 'quest' | 'special' | 'equipment';
export type ItemRarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary' | 'mythic';

export type EffectType = 'buff' | 'debuff' | 'heal' | 'damage' | 'exp' | 'status' | 'resource' | 'special' | 'currency';
export type EffectTarget = 'self' | 'party' | 'enemy' | 'all';

export interface ItemEffect {
  type: EffectType;
  value: number;
  duration?: number;
  target?: EffectTarget;
  description: string;
  metadata?: {
    condition?: string;
    trigger?: string;
    cooldown?: number;
    [key: string]: unknown;
  };
}

export interface ItemMetadata {
  questId?: string;
  questStep?: number;
  questRequirement?: {
    type: string;
    value: number;
  };
  craftingRecipe?: {
    materials: {
      itemId: string;
      quantity: number;
    }[];
    result: {
      itemId: string;
      quantity: number;
    };
  };
  equipmentStats?: {
    attack?: number;
    defense?: number;
    magic?: number;
    resistance?: number;
    speed?: number;
    [key: string]: number | undefined;
  };
  consumableEffects?: {
    type: EffectType;
    value: number;
    duration?: number;
  }[];
  specialProperties?: {
    type: string;
    value: unknown;
  }[];
  [key: string]: unknown;
}

export interface Item {
  id: string;
  name: string;
  description: string;
  type: ItemType;
  rarity: ItemRarity;
  effects: ItemEffect[];
  maxStack: number;
  stackable: boolean;
  sellPrice: number;
  buyPrice: number;
  requiredLevel: number;
  iconUrl: string;
  isEquippable: boolean;
  isConsumable: boolean;
  isQuestItem: boolean;
  isTradeable: boolean;
  isDroppable: boolean;
  isSellable: boolean;
  isBuyable: boolean;
  isStackable: boolean;
  isUnique: boolean;
  isBound: boolean;
  isLocked: boolean;
  isExpired: boolean;
  isActive: boolean;
  isVisible: boolean;
  isEnabled: boolean;
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
  version: number;
  metadata: ItemMetadata;
}

export const ITEM_TYPES: Record<ItemType, {
  name: string;
  description: string;
}> = {
  weapon: {
    name: '武器',
    description: '攻撃力を上げるために装備するアイテムです'
  },
  armor: {
    name: '防具',
    description: '防御力を上げるために装備するアイテムです'
  },
  accessory: {
    name: 'アクセサリー',
    description: '特殊な効果を持つ装備品です'
  },
  consumable: {
    name: '消費アイテム',
    description: '使用すると効果が発動し、消費されます'
  },
  equipment: {
    name: '装備品',
    description: 'キャラクターに装備して効果を発揮します'
  },
  quest: {
    name: 'クエストアイテム',
    description: 'クエストの進行に必要なアイテムです'
  },
  material: {
    name: '素材',
    description: '他のアイテムの作成に使用できる素材です'
  },
  special: {
    name: '特殊アイテム',
    description: '特殊な効果を持つアイテムです'
  }
};

export const ITEM_RARITIES: Record<ItemRarity, {
  name: string;
  color: string;
  dropRate: number;
}> = {
  common: {
    name: '一般',
    color: 'gray',
    dropRate: 1.0
  },
  uncommon: {
    name: '珍しい',
    color: 'green',
    dropRate: 0.5
  },
  rare: {
    name: 'レア',
    color: 'blue',
    dropRate: 0.2
  },
  epic: {
    name: 'エピック',
    color: 'purple',
    dropRate: 0.05
  },
  legendary: {
    name: 'レジェンド',
    color: 'orange',
    dropRate: 0.01
  },
  mythic: {
    name: 'ミシック',
    color: 'red',
    dropRate: 0.001
  }
};

// サンプルアイテム
export const SAMPLE_ITEMS: Item[] = [
  {
    id: 'exp_potion_small',
    name: '小さい経験値ポーション',
    description: '使用すると経験値を100獲得できます',
    type: 'consumable',
    rarity: 'common',
    effects: [
      {
        type: 'exp',
        value: 100,
        description: '経験値を100獲得する'
      }
    ],
    maxStack: 99,
    stackable: true,
    sellPrice: 50,
    buyPrice: 100,
    requiredLevel: 1,
    iconUrl: '/items/exp_potion_small.png',
    isEquippable: false,
    isConsumable: true,
    isQuestItem: false,
    isTradeable: true,
    isDroppable: true,
    isSellable: true,
    isBuyable: true,
    isStackable: true,
    isUnique: false,
    isBound: false,
    isLocked: false,
    isExpired: false,
    isActive: true,
    isVisible: true,
    isEnabled: true,
    isDeleted: false,
    createdAt: new Date(),
    updatedAt: new Date(),
    version: 1,
    metadata: {}
  },
  {
    id: 'lucky_charm',
    name: '幸運のお守り',
    description: '装備するとマッチングの成功率が10%上昇します',
    type: 'equipment',
    rarity: 'uncommon',
    effects: [
      {
        type: 'buff',
        value: 10,
        target: 'self',
        description: 'マッチングの成功率が10%上昇する'
      }
    ],
    maxStack: 1,
    stackable: false,
    sellPrice: 200,
    buyPrice: 400,
    requiredLevel: 5,
    iconUrl: '/items/lucky_charm.png',
    isEquippable: true,
    isConsumable: false,
    isQuestItem: false,
    isTradeable: true,
    isDroppable: true,
    isSellable: true,
    isBuyable: true,
    isStackable: false,
    isUnique: false,
    isBound: false,
    isLocked: false,
    isExpired: false,
    isActive: true,
    isVisible: true,
    isEnabled: true,
    isDeleted: false,
    createdAt: new Date(),
    updatedAt: new Date(),
    version: 1,
    metadata: {}
  },
  {
    id: 'quest_scroll',
    name: 'クエストの巻物',
    description: '新しいクエストを開始できます',
    type: 'quest',
    rarity: 'rare',
    effects: [],
    maxStack: 5,
    stackable: true,
    sellPrice: 1000,
    buyPrice: 2000,
    requiredLevel: 1,
    iconUrl: '/items/quest_scroll.png',
    isEquippable: false,
    isConsumable: false,
    isQuestItem: true,
    isTradeable: false,
    isDroppable: false,
    isSellable: false,
    isBuyable: false,
    isStackable: true,
    isUnique: false,
    isBound: true,
    isLocked: false,
    isExpired: false,
    isActive: true,
    isVisible: true,
    isEnabled: true,
    isDeleted: false,
    createdAt: new Date(),
    updatedAt: new Date(),
    version: 1,
    metadata: {}
  }
];