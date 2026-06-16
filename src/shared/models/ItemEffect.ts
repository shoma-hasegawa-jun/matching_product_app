export type EffectType = 
  | 'buff'          // バフ効果
  | 'debuff'        // デバフ効果
  | 'heal'          // 回復効果
  | 'exp'           // 経験値効果
  | 'currency'      // 通貨効果
  | 'proficiency'   // 熟練度効果
  | 'matching'      // マッチング効果
  | 'quest';        // クエスト効果

export type EffectTarget = 
  | 'self'          // 自分自身
  | 'party'         // パーティ全体
  | 'enemy'         // 敵
  | 'matching'      // マッチング
  | 'quest';        // クエスト

export interface ItemEffect {
  type: EffectType;
  value: number;
  duration?: number;  // 効果持続時間（秒）
  target: EffectTarget;
  description: string;
}

export const EFFECT_TYPES: Record<EffectType, {
  name: string;
  description: string;
}> = {
  buff: {
    name: 'バフ',
    description: '能力値を一時的に上昇させます'
  },
  debuff: {
    name: 'デバフ',
    description: '能力値を一時的に低下させます'
  },
  heal: {
    name: '回復',
    description: 'HPを回復します'
  },
  exp: {
    name: '経験値',
    description: '経験値を獲得します'
  },
  currency: {
    name: '通貨',
    description: 'コインを獲得します'
  },
  proficiency: {
    name: '熟練度',
    description: '熟練度を獲得します'
  },
  matching: {
    name: 'マッチング',
    description: 'マッチングの成功率を上昇させます'
  },
  quest: {
    name: 'クエスト',
    description: 'クエストの報酬を増加させます'
  }
};

export const EFFECT_TARGETS: Record<EffectTarget, {
  name: string;
  description: string;
}> = {
  self: {
    name: '自分自身',
    description: '効果は自分自身に適用されます'
  },
  party: {
    name: 'パーティ全体',
    description: '効果はパーティ全体に適用されます'
  },
  enemy: {
    name: '敵',
    description: '効果は敵に適用されます'
  },
  matching: {
    name: 'マッチング',
    description: '効果はマッチングに適用されます'
  },
  quest: {
    name: 'クエスト',
    description: '効果はクエストに適用されます'
  }
}; 