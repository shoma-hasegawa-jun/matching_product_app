import { ItemEffect } from './ItemEffect';

export type EffectCompatibility = 'synergy' | 'neutral' | 'conflict';

export interface EffectCombination {
  effect1: ItemEffect;
  effect2: ItemEffect;
  compatibility: EffectCompatibility;
  multiplier: number;
  durationModifier: number;
  specialEffect?: {
    type: string;
    description: string;
    probability: number;
  };
}

export interface EffectCombinationResult {
  combinedEffect: ItemEffect;
  compatibility: EffectCompatibility;
  multiplier: number;
  durationModifier: number;
  specialEffect?: {
    type: string;
    description: string;
    isActive: boolean;
  };
}

// 効果の相性テーブル
export const EFFECT_COMPATIBILITY_TABLE: Record<string, Record<string, EffectCompatibility>> = {
  'buff': {
    'buff': 'synergy',
    'debuff': 'conflict',
    'heal': 'synergy',
    'exp': 'neutral',
    'currency': 'neutral',
    'proficiency': 'synergy',
    'matching': 'neutral',
    'quest': 'neutral'
  },
  'debuff': {
    'buff': 'conflict',
    'debuff': 'synergy',
    'heal': 'conflict',
    'exp': 'neutral',
    'currency': 'neutral',
    'proficiency': 'conflict',
    'matching': 'neutral',
    'quest': 'neutral'
  },
  'heal': {
    'buff': 'synergy',
    'debuff': 'conflict',
    'heal': 'synergy',
    'exp': 'neutral',
    'currency': 'neutral',
    'proficiency': 'neutral',
    'matching': 'neutral',
    'quest': 'neutral'
  },
  'exp': {
    'buff': 'neutral',
    'debuff': 'neutral',
    'heal': 'neutral',
    'exp': 'synergy',
    'currency': 'neutral',
    'proficiency': 'synergy',
    'matching': 'neutral',
    'quest': 'synergy'
  },
  'currency': {
    'buff': 'neutral',
    'debuff': 'neutral',
    'heal': 'neutral',
    'exp': 'neutral',
    'currency': 'synergy',
    'proficiency': 'neutral',
    'matching': 'synergy',
    'quest': 'synergy'
  },
  'proficiency': {
    'buff': 'synergy',
    'debuff': 'conflict',
    'heal': 'neutral',
    'exp': 'synergy',
    'currency': 'neutral',
    'proficiency': 'synergy',
    'matching': 'neutral',
    'quest': 'synergy'
  },
  'matching': {
    'buff': 'neutral',
    'debuff': 'neutral',
    'heal': 'neutral',
    'exp': 'neutral',
    'currency': 'synergy',
    'proficiency': 'neutral',
    'matching': 'synergy',
    'quest': 'synergy'
  },
  'quest': {
    'buff': 'neutral',
    'debuff': 'neutral',
    'heal': 'neutral',
    'exp': 'synergy',
    'currency': 'synergy',
    'proficiency': 'synergy',
    'matching': 'synergy',
    'quest': 'synergy'
  }
};

// 効果の倍率テーブル
export const EFFECT_MULTIPLIER_TABLE: Record<EffectCompatibility, number> = {
  'synergy': 1.5,  // 相乗効果: 150%
  'neutral': 1.0,  // 中立: 100%
  'conflict': 0.5  // 競合: 50%
};

// 効果の持続時間調整テーブル
export const EFFECT_DURATION_MODIFIER_TABLE: Record<EffectCompatibility, number> = {
  'synergy': 1.2,  // 相乗効果: 120%
  'neutral': 1.0,  // 中立: 100%
  'conflict': 0.8  // 競合: 80%
};

// 特殊効果の確率テーブル
export const SPECIAL_EFFECT_PROBABILITY_TABLE: Record<EffectCompatibility, number> = {
  'synergy': 0.3,  // 相乗効果: 30%
  'neutral': 0.1,  // 中立: 10%
  'conflict': 0.05 // 競合: 5%
};

// 特殊効果の種類
export const SPECIAL_EFFECTS = {
  'buff': {
    type: 'enhanced_buff',
    description: '効果が大幅に強化されます'
  },
  'debuff': {
    type: 'enhanced_debuff',
    description: '効果が大幅に強化されます'
  },
  'heal': {
    type: 'regeneration',
    description: '継続的な回復効果が付与されます'
  },
  'exp': {
    type: 'exp_boost',
    description: '経験値獲得量が大幅に増加します'
  },
  'currency': {
    type: 'currency_boost',
    description: '通貨獲得量が大幅に増加します'
  },
  'proficiency': {
    type: 'proficiency_boost',
    description: '熟練度上昇速度が大幅に増加します'
  },
  'matching': {
    type: 'matching_boost',
    description: 'マッチング成功率が大幅に上昇します'
  },
  'quest': {
    type: 'quest_boost',
    description: 'クエスト報酬が大幅に増加します'
  }
} as const; 