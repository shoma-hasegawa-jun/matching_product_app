import { CoreClassType } from './Character';

export type ProficiencyType = 
  | 'matching'      // マッチング熟練度
  | 'quest'         // クエスト熟練度
  | 'product'       // 商品知識熟練度
  | 'category'      // カテゴリ知識熟練度
  | 'tag'          // タグ知識熟練度
  | 'price'        // 価格知識熟練度
  | 'review'       // レビュー熟練度
  | 'social';      // ソーシャル熟練度

export type Proficiency = {
  id: string;
  type: string;
  name: string;
  description: string;
  maxLevel: number;
  experiencePerLevel: number;
  bonuses: {
    matchingAccuracy?: number;
    questRewards?: number;
    experienceGain?: number;
  };
};

export const PROFICIENCIES: Record<ProficiencyType, Proficiency> = {
  matching: {
    id: 'matching',
    type: 'matching',
    name: 'マッチング熟練度',
    description: '商品マッチングの精度を向上させます。',
    maxLevel: 10,
    experiencePerLevel: 1000,
    bonuses: {
      matchingAccuracy: 0.1
    }
  },
  quest: {
    id: 'quest',
    type: 'quest',
    name: 'クエスト熟練度',
    description: 'クエストの報酬を増加させます。',
    maxLevel: 10,
    experiencePerLevel: 1000,
    bonuses: {
      questRewards: 0.1
    }
  },
  product: {
    id: 'product',
    type: 'product',
    name: '商品知識熟練度',
    description: '商品の詳細な知識を深めます。',
    maxLevel: 10,
    experiencePerLevel: 1000,
    bonuses: {
      matchingAccuracy: 0.05,
      questRewards: 0.05
    }
  },
  category: {
    id: 'category',
    type: 'category',
    name: 'カテゴリ知識熟練度',
    description: '特定のカテゴリに関する知識を深めます。',
    maxLevel: 10,
    experiencePerLevel: 1000,
    bonuses: {
      matchingAccuracy: 0.05,
      questRewards: 0.05
    }
  },
  tag: {
    id: 'tag',
    type: 'tag',
    name: 'タグ知識熟練度',
    description: 'タグに関する知識を深めます。',
    maxLevel: 10,
    experiencePerLevel: 1000,
    bonuses: {
      matchingAccuracy: 0.05,
      questRewards: 0.05
    }
  },
  price: {
    id: 'price',
    type: 'price',
    name: '価格知識熟練度',
    description: '価格帯に関する知識を深めます。',
    maxLevel: 10,
    experiencePerLevel: 1000,
    bonuses: {
      matchingAccuracy: 0.05,
      questRewards: 0.05
    }
  },
  review: {
    id: 'review',
    type: 'review',
    name: 'レビュー熟練度',
    description: 'レビューの質を向上させます。',
    maxLevel: 10,
    experiencePerLevel: 1000,
    bonuses: {
      experienceGain: 0.1
    }
  },
  social: {
    id: 'social',
    type: 'social',
    name: 'ソーシャル熟練度',
    description: '他のユーザーとの交流を深めます。',
    maxLevel: 10,
    experiencePerLevel: 1000,
    bonuses: {
      experienceGain: 0.1
    }
  }
}; 