// src/data/effects.ts

import { Effect } from '@/shared/models/Effect';

// 1. まず、すべての効果の定義を配列として作成します
// （ここにあなたのゲームに登場する効果をすべて追加・管理します）
const allEffects: Effect[] = [
  {
    id: 'eff_001',
    name: '攻撃力アップ',
    description: '攻撃力が10%上昇する。',
    type: 'buff',
    category: 'combat',
    target: 'self',
    value: 10,
    duration: 30, // 30秒
    cooldown: 0,
    cost: { type: 'none', value: 0 },
    conditions: {},
    scaling: { stat: 'strength', multiplier: 0.1, baseValue: 0 },
    interactions: [],
    visual: { icon: 'path/to/icon_attack_up.png', color: '#FF4500', animation: 'attackUp' },
    sound: { cast: 'sound/cast.mp3', impact: 'sound/impact.mp3' },
    metadata: { tags: ['stackable'], rarity: 'common', source: 'potion', version: 1 }
  },
  {
    id: 'eff_002',
    name: 'ヒールオーバータイム',
    description: '10秒かけてHPが50回復する。',
    type: 'heal',
    category: 'support',
    target: 'self',
    value: 50,
    duration: 10, // 10秒
    cooldown: 0,
    cost: { type: 'none', value: 0 },
    conditions: {},
    scaling: { stat: 'wisdom', multiplier: 0, baseValue: 50 },
    interactions: [],
    visual: { icon: 'path/to/icon_heal.png', color: '#32CD32', animation: 'healLoop' },
    sound: { cast: 'sound/cast_heal.mp3', impact: '' },
    metadata: { tags: [], rarity: 'common', source: 'skill', version: 1 }
  },
  // --- ここに他のすべての効果定義を追加 ---
];

// 2. 配列を元に、<ID, Effectオブジェクト> の形式のMapを生成してエクスポートします
// これにより、他のファイルから `effects` という名前でインポートして使えます
export const effects = new Map<string, Effect>(
  allEffects.map(effect => [effect.id, effect])
);