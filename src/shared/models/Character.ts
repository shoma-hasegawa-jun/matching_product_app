import { Item } from './Item';

export interface CharacterStats {
  level: number;
  experience: number;
  health: number;
  maxHealth: number;
  mana: number;
  maxMana: number;
  strength: number;
  dexterity: number;
  intelligence: number;
  vitality: number;
  luck: number;
  attack: number;
  defense: number;
  magicAttack: number;
  magicDefense: number;
  speed: number;
  criticalRate: number;
  criticalDamage: number;
  dodgeRate: number;
  blockRate: number;
  blockDamage: number;
  regenerationRate: number;
  cooldownReduction: number;
  experienceGain: number;
  goldGain: number;
  itemDropRate: number;
  craftingSuccessRate: number;
  synthesisSuccessRate: number;
}

export interface MatchingStats {
  totalMatches: number;
  successfulMatches: number;
  matchAccuracy: number;
  categoryAccuracy: Map<string, number>;
  tagAccuracy: Map<string, number>;
  questsCompleted: number;
  totalExperience: number;
  itemsCollected: number;
  coinsEarned: number;
  proficiencies: Proficiency[];
  learnedPrestigeClasses: string[];
}

export interface CharacterProficiency {
  category: string;
  subCategory: string;
  value: number;
  experience: number;
  level: number;
  maxLevel: number;
  nextLevelExp: number;
  totalExp: number;
  rank: string;
  bonus: number;
  unlocked: boolean;
  lastUpdated: Date;
}

export interface CharacterInventory {
  items: {
    item: Item;
    quantity: number;
    equipped: boolean;
    slot?: string;
    durability?: number;
    maxDurability?: number;
    isLocked: boolean;
    isBound: boolean;
    isExpired: boolean;
    isActive: boolean;
    isVisible: boolean;
    isEnabled: boolean;
    isDeleted: boolean;
    createdAt: Date;
    updatedAt: Date;
    deletedAt?: Date;
    version: number;
    metadata: {
      lastUsed?: Date;
      usageCount?: number;
      customName?: string;
      customDescription?: string;
      [key: string]: unknown;
    };
  }[];
  maxSlots: number;
  usedSlots: number;
  gold: number;
  lastUpdated: Date;
}

export type EffectType = 'buff' | 'debuff' | 'heal' | 'damage' | 'status' | 'resource' | 'special' | 'currency' | 'exp';
export type EffectTarget = 'self' | 'party' | 'enemy' | 'all';

export interface CharacterEffect {
  type: EffectType;
  value: number;
  duration: number;
  target: EffectTarget;
  source: string;
  description: string;
  startTime: Date;
  endTime: Date;
  metadata?: {
    condition?: string;
    trigger?: string;
    cooldown?: number;
    [key: string]: unknown;
  };
}

export interface CharacterQuest {
  id: string;
  status: 'active' | 'completed' | 'failed';
  progress: number;
  startTime: Date;
  endTime?: Date;
  metadata?: {
    objectives?: {
      type: string;
      target: number;
      current: number;
    }[];
    rewards?: {
      type: string;
      value: number;
    }[];
    [key: string]: unknown;
  };
}

export interface CharacterAchievement {
  id: string;
  unlocked: boolean;
  progress: number;
  unlockedAt?: Date;
  metadata?: {
    category?: string;
    tier?: string;
    points?: number;
    [key: string]: unknown;
  };
}

export interface CharacterMetadata {
  lastQuestCompleted?: Date;
  lastAchievementUnlocked?: Date;
  totalPlayTime?: number;
  favoriteCategories?: string[];
  favoriteTags?: string[];
  customTitle?: string;
  customDescription?: string;
  socialLinks?: {
    platform: string;
    url: string;
  }[];
  preferences?: {
    language?: string;
    theme?: string;
    notifications?: boolean;
    [key: string]: unknown;
  };
  [key: string]: unknown;
}

export interface Character {
  id: string;
  userId: string;
  name: string;
  level: number;
  experience: number;
  wallet: {
    id: string;
    balance: number;
    currency: string;
  };
  coins: number;
  mainClassId: string;
  subClassSlots: string[];
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
  class: string;
  stats: CharacterStats;
  proficiencies: CharacterProficiency[];
  inventory: CharacterInventory;
  equipment: {
    weapon?: Item;
    armor?: Item;
    accessory?: Item;
  };
  activeEffects: CharacterEffect[];
  quests: CharacterQuest[];
  achievements: CharacterAchievement[];
  lastLogin: Date;
  isActive: boolean;
  isDeleted: boolean;
  version: number;
  metadata: CharacterMetadata;
}

export type CoreClassType = 'trend_hunter' | 'gourmet_sommelier' | 'tech_expert' | 'home_decorator' | 'beauty_consultant' | 'sports_master' | 'book_expert' | 'toy_collector';

export interface CoreClass {
  id: string;
  name: string;
  description: string;
  targetCategory: string;
}

export interface PrestigeClass {
  id: string;
  name: string;
  description: string;
  unlockConditions: {
    requiredProficiency: number;
    requiredSubCategory: string;
  };
  passiveSkills: {
    type: 'accuracy_boost' | 'quest_bonus' | 'coin_bonus';
    category: string;
    value: number;
  }[];
}

export interface Proficiency {
  characterId: string;
  subCategory: string;
  value: number;
}

export interface CharacterLevel {
  level: number;
  experienceRequired: number;
  matchingBonus: number;
  questBonus: number;
  coinBonus: number;
}

// レベルごとの必要経験値倍率を上昇させる
export const CHARACTER_LEVELS: CharacterLevel[] = Array.from({ length: 50 }, (_, i) => {
  const level = i + 1;
  const baseExp = 100;
  const multiplier = Math.pow(1.5, level - 1); // 1.5倍ずつ上昇
  const experienceRequired = Math.floor(baseExp * multiplier);
  
  return {
    level,
    experienceRequired,
    matchingBonus: 1 + (level * 0.02), // レベルごとに2%上昇
    questBonus: 1 + (level * 0.02),
    coinBonus: 1 + (level * 0.02)
  };
});

export const CORE_CLASSES: Record<CoreClassType, CoreClass> = {
  trend_hunter: {
    id: 'trend_hunter',
    name: 'トレンドハンター',
    description: '最新のトレンドを追い求める専門家。ファッションアイテムのマッチング精度が高い。',
    targetCategory: 'fashion'
  },
  gourmet_sommelier: {
    id: 'gourmet_sommelier',
    name: 'グルメソムリエ',
    description: '食のプロフェッショナル。食品・飲料のマッチング精度が高い。',
    targetCategory: 'food'
  },
  tech_expert: {
    id: 'tech_expert',
    name: 'テックエキスパート',
    description: '最新テクノロジーに精通した専門家。電子機器のマッチング精度が高い。',
    targetCategory: 'electronics'
  },
  home_decorator: {
    id: 'home_decorator',
    name: 'ホームデコレーター',
    description: '住空間の演出のプロ。家具・インテリアのマッチング精度が高い。',
    targetCategory: 'home'
  },
  beauty_consultant: {
    id: 'beauty_consultant',
    name: 'ビューティーコンサルタント',
    description: '美容のスペシャリスト。コスメ・美容商品のマッチング精度が高い。',
    targetCategory: 'beauty'
  },
  sports_master: {
    id: 'sports_master',
    name: 'スポーツマスター',
    description: 'スポーツ用品のエキスパート。スポーツ・アウトドア商品のマッチング精度が高い。',
    targetCategory: 'sports'
  },
  book_expert: {
    id: 'book_expert',
    name: 'ブックエキスパート',
    description: '書籍・メディアの専門家。書籍のマッチング精度が高い。',
    targetCategory: 'books'
  },
  toy_collector: {
    id: 'toy_collector',
    name: 'トイコレクター',
    description: '玩具・ホビーのスペシャリスト。玩具のマッチング精度が高い。',
    targetCategory: 'toys'
  }
}; 