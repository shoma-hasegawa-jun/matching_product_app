import { Item } from './Item';

export type SynthesisResult = 'success' | 'failure' | 'rank_up' | 'rank_down' | 'transform';

export interface SynthesisRecipe {
  id: string;
  name: string;
  description: string;
  requiredItems: {
    itemId: string;
    quantity: number;
  }[];
  resultItemId: string;
  resultItem: Item;
  baseSuccessRate: number;
  rankUpRate: number;
  rankDownRate: number;
  transformRate: number;
  transformItemIds: string[];
  requiredLevel: number;
  requiredProficiency: number;
  cost: number;
}

export interface SynthesisAttempt {
  id: string;
  userId: string;
  recipeId: string;
  recipe: SynthesisRecipe;
  result: SynthesisResult;
  resultItemId?: string;
  resultItem?: Item;
  consumedItems: {
    itemId: string;
    quantity: number;
  }[];
  timestamp: Date;
}

// 合成結果の確率調整係数
export const SYNTHESIS_RATE_MODIFIERS = {
  proficiency: 0.02,  // 熟練度1レベルごとの成功率上昇
  level: 0.01,        // キャラクターレベル1ごとの成功率上昇
  consecutiveFailures: 0.05  // 連続失敗1回ごとの成功率上昇
};

// 合成結果の報酬倍率
export const SYNTHESIS_REWARD_MULTIPLIERS = {
  success: 1.0,
  rank_up: 1.5,
  rank_down: 0.8,
  transform: 1.2,
  failure: 0.5
};

// 合成結果の経験値獲得量
export const SYNTHESIS_EXP_REWARDS = {
  success: 100,
  rank_up: 150,
  rank_down: 80,
  transform: 120,
  failure: 50
};

// 合成結果のメッセージ
export const SYNTHESIS_MESSAGES = {
  success: '合成に成功しました！',
  rank_up: '合成に成功し、アイテムのランクが上昇しました！',
  rank_down: '合成に成功しましたが、アイテムのランクが下降しました...',
  transform: '合成に成功し、アイテムが変化しました！',
  failure: '合成に失敗しました...'
}; 