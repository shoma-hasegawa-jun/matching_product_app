import { EffectCombination } from './EffectSimulator';
import { Effect } from './Effect';

export interface EffectHistory {
  id: string;
  result: {
    accuracy: number;
    success: boolean;
    specialEffects: string[];
    notes?: string;
  };
  createdAt: Date;
}

export interface EffectHistoryStats {
  totalCombinations: number;
  successRate: number;
  averageAccuracy: number;
  specialEffectRate: number;
  mostUsedEffects: Array<{ effect: Effect; count: number }>;
  bestCombinations: EffectCombination[];
  recentHistory: EffectHistory[];
}

export interface EffectHistoryFilter {
  startDate?: Date;
  endDate?: Date;
  minAccuracy?: number;
  hasSpecialEffects?: boolean;
  effectIds?: string[];
} 