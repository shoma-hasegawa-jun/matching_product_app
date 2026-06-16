import { Effect } from '@/shared/models/Effect';
import {
  EffectCombination,
  SimulatorConfig,
  SimulatorResult,
  SIMULATOR_CONSTANTS,
  calculateAccuracy,
  generateSpecialEffects,
  aggregateSimulationResults
} from '@/shared/models/EffectSimulator';

export const effectSimulatorService = {
  // シミュレーションの実行
  async runSimulation(
    effects: Effect[],
    characterLevel: number,
    itemLevel: number
  ): Promise<SimulatorResult> {
    const config: SimulatorConfig = {
      characterLevel,
      itemLevel,
      accuracyParams: {
        baseAccuracy: SIMULATOR_CONSTANTS.BASE_ACCURACY,
        maxAccuracy: SIMULATOR_CONSTANTS.MAX_ACCURACY,
        minAccuracy: SIMULATOR_CONSTANTS.MIN_ACCURACY
      }
    };

    const combinations: EffectCombination[] = [];

    // 効果の組み合わせを生成
    for (let i = 0; i < effects.length; i++) {
      for (let j = i + 1; j < effects.length; j++) {
        const effect1 = effects[i];
        const effect2 = effects[j];

        // 正確度の計算
        const accuracy = calculateAccuracy(
          config.characterLevel,
          config.itemLevel,
          config.accuracyParams.baseAccuracy
        );

        // 成功確率の計算（正確度に基づく）
        const successRate = accuracy;

        // 特殊効果の生成
        const specialEffects = generateSpecialEffects(accuracy);

        // 組み合わせ結果の生成
        const result: Effect = {
          ...effect1,
          value: Math.round((effect1.value + effect2.value) * accuracy),
          duration: Math.round((effect1.duration + effect2.duration) * accuracy),
          cooldown: Math.round((effect1.cooldown + effect2.cooldown) * (1 - accuracy * 0.5))
        };

        combinations.push({
          effects: [effect1, effect2],
          result,
          accuracy,
          successRate,
          specialEffects
        });
      }
    }

    // シミュレーション結果の集計
    return aggregateSimulationResults(combinations);
  },

  // 特定の効果の組み合わせをシミュレート
  async simulateCombination(
    effect1: Effect,
    effect2: Effect,
    characterLevel: number,
    itemLevel: number
  ): Promise<EffectCombination> {
    const config: SimulatorConfig = {
      characterLevel,
      itemLevel,
      accuracyParams: {
        baseAccuracy: SIMULATOR_CONSTANTS.BASE_ACCURACY,
        maxAccuracy: SIMULATOR_CONSTANTS.MAX_ACCURACY,
        minAccuracy: SIMULATOR_CONSTANTS.MIN_ACCURACY
      }
    };

    // 正確度の計算
    const accuracy = calculateAccuracy(
      config.characterLevel,
      config.itemLevel,
      config.accuracyParams.baseAccuracy
    );

    // 成功確率の計算
    const successRate = accuracy;

    // 特殊効果の生成
    const specialEffects = generateSpecialEffects(accuracy);

    // 組み合わせ結果の生成
    const result: Effect = {
      ...effect1,
      value: Math.round((effect1.value + effect2.value) * accuracy),
      duration: Math.round((effect1.duration + effect2.duration) * accuracy),
      cooldown: Math.round((effect1.cooldown + effect2.cooldown) * (1 - accuracy * 0.5))
    };

    return {
      effects: [effect1, effect2],
      result,
      accuracy,
      successRate,
      specialEffects
    };
  },

  // 複数回のシミュレーションを実行して統計を取得
  async runMultipleSimulations(
    effect1: Effect,
    effect2: Effect,
    characterLevel: number,
    itemLevel: number,
    count: number = 1000
  ): Promise<{
    averageAccuracy: number;
    averageSuccessRate: number;
    specialEffectDistribution: Record<string, number>;
    bestResult: Effect;
    worstResult: Effect;
  }> {
    const results = await Promise.all(
      Array(count).fill(null).map(() =>
        this.simulateCombination(effect1, effect2, characterLevel, itemLevel)
      )
    );

    const averageAccuracy = results.reduce((sum, r) => sum + r.accuracy, 0) / count;
    const averageSuccessRate = results.reduce((sum, r) => sum + r.successRate, 0) / count;

    // 特殊効果の分布を計算
    const specialEffectDistribution = results.reduce((dist, r) => {
      r.specialEffects.forEach(effect => {
        dist[effect] = (dist[effect] || 0) + 1;
      });
      return dist;
    }, {} as Record<string, number>);

    // 最良・最悪の結果を取得
    const sortedResults = [...results].sort((a, b) => b.accuracy - a.accuracy);
    const bestResult: Effect = {
      ...sortedResults[0].result,
      id: 'best',
      name: '最良の効果',
      description: '最良のシミュレーション結果',
      type: effect1.type,
      category: effect1.category,
      target: effect1.target,
      cost: effect1.cost,
      conditions: effect1.conditions,
      scaling: effect1.scaling,
      interactions: effect1.interactions,
      visual: effect1.visual,
      sound: effect1.sound,
      metadata: effect1.metadata
    };
    const worstResult: Effect = {
      ...sortedResults[sortedResults.length - 1].result,
      id: 'worst',
      name: '最悪の効果',
      description: '最悪のシミュレーション結果',
      type: effect1.type,
      category: effect1.category,
      target: effect1.target,
      cost: effect1.cost,
      conditions: effect1.conditions,
      scaling: effect1.scaling,
      interactions: effect1.interactions,
      visual: effect1.visual,
      sound: effect1.sound,
      metadata: effect1.metadata
    };

    return {
      averageAccuracy,
      averageSuccessRate,
      specialEffectDistribution,
      bestResult,
      worstResult
    };
  }
}; 