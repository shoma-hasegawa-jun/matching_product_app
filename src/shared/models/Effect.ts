export type EffectType = 
  | 'buff'           // 強化効果
  | 'debuff'         // 弱体効果
  | 'heal'           // 回復効果
  | 'damage'         // ダメージ効果
  | 'status'         // 状態異常
  | 'resource'       // リソース効果
  | 'special';       // 特殊効果

export type EffectTarget = 
  | 'self'           // 自身
  | 'party'          // パーティー
  | 'enemy'          // 敵
  | 'area'           // 範囲
  | 'random';        // ランダム

export type EffectCategory =
  | 'combat'         // 戦闘
  | 'support'        // サポート
  | 'utility'        // ユーティリティ
  | 'passive'        // パッシブ
  | 'special';       // 特殊

export interface Effect {
  id: string;
  name: string;
  description: string;
  type: EffectType;
  category: EffectCategory;
  target: EffectTarget;
  value: number;
  duration: number;
  cooldown: number;
  cost: {
    type: 'mana' | 'health' | 'item' | 'none';
    value: number;
  };
  conditions: {
    level?: number;
    class?: string[];
    items?: string[];
    status?: string[];
  };
  scaling: {
    stat: string;
    multiplier: number;
    baseValue: number;
  };
  interactions: {
    effects: string[];
    multiplier: number;
  }[];
  visual: {
    icon: string;
    color: string;
    animation: string;
  };
  sound: {
    cast: string;
    impact: string;
    loop?: string;
  };
  metadata: {
    tags: string[];
    rarity: string;
    source: string;
    version: number;
  };
}

export interface EffectInstance extends Effect {
  userId: string;
  effectId: string;
  characterId: string;
  source: string;
  startTime: Date;
  endTime: Date;
  remainingDuration: number;
  remainingCooldown: number;
  stacks: number;
  maxStacks: number;
  isActive: boolean;
  isPermanent: boolean;
  isHidden: boolean;
  isRemovable: boolean;
  isDispellable: boolean;
  isRefreshable: boolean;
  isStackable: boolean;
  isUnique: boolean;
  isBound: boolean;
  isLocked: boolean;
  isExpired: boolean;
  isEnabled: boolean;
  isVisible: boolean;
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
  version: number;
  metadata: Effect['metadata'] & {
    appliedBy: string; // 例えば「誰によって適用されたか」という追加情報
    expiresAt?: Date; // 例えば「有効期限」という追加情報 (オプショナル)
  };
}