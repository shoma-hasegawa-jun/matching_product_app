import { SynthesisRecipe } from './Synthesis';
import { Item } from './Item';

export type EvaluationCriteria = 'success_rate' | 'cost_efficiency' | 'complexity' | 'uniqueness' | 'balance';

export interface RecipeEvaluation {
  id: string;
  recipeId: string;
  recipe: SynthesisRecipe;
  userId: string;
  criteria: {
    success_rate: number;
    cost_efficiency: number;
    complexity: number;
    uniqueness: number;
    balance: number;
  };
  overallScore: number;
  comments: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface EvaluationStats {
  averageScore: number;
  totalEvaluations: number;
  criteriaAverages: {
    success_rate: number;
    cost_efficiency: number;
    complexity: number;
    uniqueness: number;
    balance: number;
  };
  ratingDistribution: {
    [key: number]: number;
  };
}

// 評価基準の重み付け
export const EVALUATION_WEIGHTS: Record<EvaluationCriteria, number> = {
  success_rate: 0.3,
  cost_efficiency: 0.25,
  complexity: 0.15,
  uniqueness: 0.15,
  balance: 0.15
};

// 評価基準の説明
export const EVALUATION_CRITERIA_DESCRIPTIONS: Record<EvaluationCriteria, string> = {
  success_rate: 'レシピの成功率。高いほど良い評価。',
  cost_efficiency: 'コスト対効果。低コストで高効果なほど良い評価。',
  complexity: 'レシピの複雑さ。適度な複雑さが良い評価。',
  uniqueness: 'レシピの独自性。ユニークなほど良い評価。',
  balance: '全体的なバランス。バランスが取れているほど良い評価。'
};

// 評価スコアの範囲
export const EVALUATION_SCORE_RANGE = {
  min: 1,
  max: 5
};

// 評価スコアの説明
export const EVALUATION_SCORE_DESCRIPTIONS: Record<number, string> = {
  1: '非常に悪い',
  2: '悪い',
  3: '普通',
  4: '良い',
  5: '非常に良い'
};

// 評価の統計情報
export interface EvaluationStatistics {
  totalEvaluations: number;
  averageScore: number;
  scoreDistribution: {
    [key: number]: number;
  };
  criteriaAverages: {
    [key in EvaluationCriteria]: number;
  };
  recentTrends: {
    [key in EvaluationCriteria]: number[];
  };
}

// 評価の推奨事項
export interface EvaluationRecommendations {
  improvements: {
    criteria: EvaluationCriteria;
    description: string;
    priority: 'high' | 'medium' | 'low';
  }[];
  strengths: {
    criteria: EvaluationCriteria;
    description: string;
  }[];
  overallFeedback: string;
} 