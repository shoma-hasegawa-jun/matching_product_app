import { Item } from './Item';
import { SynthesisRecipe } from './Synthesis';

export type RecipeGenerationStrategy = 'random' | 'balanced' | 'specialized' | 'experimental';

export interface RecipeGenerationConfig {
  strategy: RecipeGenerationStrategy;
  minLevel: number;
  maxLevel: number;
  minProficiency: number;
  maxProficiency: number;
  targetRarity?: string;
  targetType?: string;
  specialRequirements?: {
    minSuccessRate?: number;
    maxCost?: number;
    requiredEffects?: string[];
  };
}

export interface GeneratedRecipe extends SynthesisRecipe {
  generationStrategy: RecipeGenerationStrategy;
  generationConfig: RecipeGenerationConfig;
  complexity: number;
  uniqueness: number;
  balance: number;
}

// レシピ生成の戦略ごとの設定
export const RECIPE_GENERATION_STRATEGIES: Record<RecipeGenerationStrategy, {
  successRateRange: [number, number];
  costMultiplier: number;
  effectCountRange: [number, number];
  specialEffectChance: number;
}> = {
  random: {
    successRateRange: [0.3, 0.7],
    costMultiplier: 1.0,
    effectCountRange: [1, 3],
    specialEffectChance: 0.1
  },
  balanced: {
    successRateRange: [0.5, 0.8],
    costMultiplier: 1.2,
    effectCountRange: [2, 4],
    specialEffectChance: 0.2
  },
  specialized: {
    successRateRange: [0.4, 0.6],
    costMultiplier: 1.5,
    effectCountRange: [3, 5],
    specialEffectChance: 0.3
  },
  experimental: {
    successRateRange: [0.2, 0.5],
    costMultiplier: 2.0,
    effectCountRange: [4, 6],
    specialEffectChance: 0.4
  }
};

// レシピの複雑さに基づく報酬倍率
export const RECIPE_COMPLEXITY_REWARDS: Record<number, {
  expMultiplier: number;
  currencyMultiplier: number;
  proficiencyMultiplier: number;
}> = {
  1: { expMultiplier: 1.0, currencyMultiplier: 1.0, proficiencyMultiplier: 1.0 },
  2: { expMultiplier: 1.5, currencyMultiplier: 1.3, proficiencyMultiplier: 1.2 },
  3: { expMultiplier: 2.0, currencyMultiplier: 1.6, proficiencyMultiplier: 1.4 },
  4: { expMultiplier: 2.5, currencyMultiplier: 1.9, proficiencyMultiplier: 1.6 },
  5: { expMultiplier: 3.0, currencyMultiplier: 2.2, proficiencyMultiplier: 1.8 }
};

// レシピの一意性に基づく特殊効果の発生確率
export const RECIPE_UNIQUENESS_EFFECTS: Record<number, {
  specialEffectChance: number;
  effectMultiplier: number;
}> = {
  1: { specialEffectChance: 0.1, effectMultiplier: 1.0 },
  2: { specialEffectChance: 0.2, effectMultiplier: 1.2 },
  3: { specialEffectChance: 0.3, effectMultiplier: 1.4 },
  4: { specialEffectChance: 0.4, effectMultiplier: 1.6 },
  5: { specialEffectChance: 0.5, effectMultiplier: 1.8 }
};

// レシピのバランスに基づく成功率の調整
export const RECIPE_BALANCE_MODIFIERS: Record<number, {
  successRateModifier: number;
  costModifier: number;
}> = {
  1: { successRateModifier: -0.2, costModifier: 0.8 },
  2: { successRateModifier: -0.1, costModifier: 0.9 },
  3: { successRateModifier: 0.0, costModifier: 1.0 },
  4: { successRateModifier: 0.1, costModifier: 1.1 },
  5: { successRateModifier: 0.2, costModifier: 1.2 }
}; 