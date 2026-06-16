import { Effect } from './Effect';

export interface EffectCombination {
  effects: Effect[];
  result: {
    value: number;
    duration: number;
    cooldown: number;
  };
  accuracy: number;
  successRate: number;
  specialEffects: string[];
}

export interface SimulatorConfig {
  characterLevel: number;
  itemLevel: number;
  accuracyParams: {
    baseAccuracy: number;
    maxAccuracy: number;
    minAccuracy: number;
  };
}

export interface SimulatorResult {
  averageAccuracy: number;
  averageSuccessRate: number;
  specialEffectRate: number;
  bestResult: {
    value: number;
    duration: number;
    cooldown: number;
  };
  worstResult: {
    value: number;
    duration: number;
    cooldown: number;
  };
}

// シミュレーターの定数
export const SIMULATOR_CONSTANTS = {
  BASE_ACCURACY: 0.7,
  MAX_ACCURACY: 0.95,
  MIN_ACCURACY: 0.3,
  LEVEL_DIFF_PENALTY: 0.05,
  SPECIAL_EFFECT_THRESHOLD: 0.8,
  SPECIAL_EFFECTS: [
    'クリティカル成功',
    '追加効果発生',
    '効果強化',
    '持続時間延長',
    '消費MP減少'
  ]
};

// レベル差による正確度の計算
export function calculateAccuracy(
  characterLevel: number,
  itemLevel: number,
  baseAccuracy: number
): number {
  const levelDiff = Math.abs(characterLevel - itemLevel);
  const penalty = levelDiff * SIMULATOR_CONSTANTS.LEVEL_DIFF_PENALTY;
  return Math.max(
    Math.min(baseAccuracy - penalty, SIMULATOR_CONSTANTS.MAX_ACCURACY),
    SIMULATOR_CONSTANTS.MIN_ACCURACY
  );
}

// 特殊効果の生成
export function generateSpecialEffects(accuracy: number): string[] {
  if (accuracy < SIMULATOR_CONSTANTS.SPECIAL_EFFECT_THRESHOLD) {
    return [];
  }

  const effects: string[] = [];
  const numEffects = Math.floor((accuracy - SIMULATOR_CONSTANTS.SPECIAL_EFFECT_THRESHOLD) * 5) + 1;

  for (let i = 0; i < numEffects; i++) {
    const randomIndex = Math.floor(Math.random() * SIMULATOR_CONSTANTS.SPECIAL_EFFECTS.length);
    effects.push(SIMULATOR_CONSTANTS.SPECIAL_EFFECTS[randomIndex]);
  }

  return [...new Set(effects)];
}

// シミュレーション結果の集計
export function aggregateSimulationResults(
  results: EffectCombination[]
): SimulatorResult {
  const accuracies = results.map(r => r.accuracy);
  const averageAccuracy = accuracies.reduce((a, b) => a + b, 0) / accuracies.length;
  const successRate = accuracies.filter(a => a >= 0.7).length / accuracies.length;

  const allSpecialEffects = results.flatMap(r => r.specialEffects || []);
  const uniqueSpecialEffects = [...new Set(allSpecialEffects)];

  const bestCombination = results.reduce((a, b) => 
    a.accuracy > b.accuracy ? a : b
  );
  const worstCombination = results.reduce((a, b) => 
    a.accuracy < b.accuracy ? a : b
  );

  return {
    averageAccuracy,
    averageSuccessRate: successRate,
    specialEffectRate: successRate,
    bestResult: bestCombination.result,
    worstResult: worstCombination.result
  };
} 