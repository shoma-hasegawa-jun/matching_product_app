import { prisma } from '@/lib/prisma';
import { ItemEffect, EffectType, EffectTarget } from '@/shared/models/ItemEffect';
import { 
  EffectCombination, 
  EffectCombinationResult,
  EffectCompatibility,
  EFFECT_COMPATIBILITY_TABLE,
  EFFECT_MULTIPLIER_TABLE,
  EFFECT_DURATION_MODIFIER_TABLE,
  SPECIAL_EFFECT_PROBABILITY_TABLE,
  SPECIAL_EFFECTS
} from '@/shared/models/ItemEffectCombination';

export const effectCombinationService = {
  // 効果の組み合わせを計算
  async combineEffects(
    effect1: ItemEffect,
    effect2: ItemEffect,
    userId: string
  ): Promise<EffectCombinationResult> {
    // 効果の相性を取得
    const compatibility = EFFECT_COMPATIBILITY_TABLE[effect1.type][effect2.type];
    
    // 効果の倍率を取得
    const multiplier = EFFECT_MULTIPLIER_TABLE[compatibility];
    
    // 効果の持続時間調整を取得
    const durationModifier = EFFECT_DURATION_MODIFIER_TABLE[compatibility];
    
    // 特殊効果の発生確率を取得
    const specialEffectProbability = SPECIAL_EFFECT_PROBABILITY_TABLE[compatibility];
    
    // 特殊効果の判定
    let specialEffect;
    if (Math.random() < specialEffectProbability) {
      const effectType = effect1.type;
      const specialEffectInfo = SPECIAL_EFFECTS[effectType];
      specialEffect = {
        type: specialEffectInfo.type,
        description: specialEffectInfo.description,
        isActive: true
      };
    }

    // 組み合わせた効果を計算
    const combinedEffect: ItemEffect = {
      type: effect1.type,
      value: effect1.value * multiplier,
      duration: (effect1.duration ?? 0) * durationModifier,
      target: effect1.target,
      description: effect1.description
    };

    // 組み合わせ履歴を記録
    await this.recordCombination({
      effect1,
      effect2,
      compatibility,
      multiplier,
      durationModifier,
      specialEffect: specialEffect ? {
        type: specialEffect.type,
        description: specialEffect.description,
        probability: specialEffectProbability
      } : undefined
    }, userId);

    return {
      combinedEffect,
      compatibility,
      multiplier,
      durationModifier,
      specialEffect
    };
  },

  // 組み合わせ履歴を記録
  async recordCombination(combination: EffectCombination, userId: string): Promise<void> {
    await prisma.effectCombination.create({
      data: {
        user: { connect: { id: userId } },
        effect1Type: combination.effect1.type,
        effect1Value: combination.effect1.value,
        effect1Duration: combination.effect1.duration ?? 0,
        effect1Target: combination.effect1.target,
        effect2Type: combination.effect2.type,
        effect2Value: combination.effect2.value,
        effect2Duration: combination.effect2.duration ?? 0,
        effect2Target: combination.effect2.target,
        compatibility: combination.compatibility,
        multiplier: combination.multiplier,
        durationModifier: combination.durationModifier,
        specialEffectType: combination.specialEffect?.type,
        specialEffectDescription: combination.specialEffect?.description,
        specialEffectProbability: combination.specialEffect?.probability
      }
    });
  },

  // 組み合わせ履歴を取得
  async getCombinationHistory(
    userId: string,
    limit: number = 10
  ): Promise<EffectCombination[]> {
    const combinations = await prisma.effectCombination.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: limit
    });

    return combinations.map((combo) => ({
      effect1: {
        type: combo.effect1Type as EffectType,
        value: combo.effect1Value,
        duration: combo.effect1Duration,
        target: combo.effect1Target as EffectTarget,
        description: `${combo.effect1Type}効果`
      },
      effect2: {
        type: combo.effect2Type as EffectType,
        value: combo.effect2Value,
        duration: combo.effect2Duration,
        target: combo.effect2Target as EffectTarget,
        description: `${combo.effect2Type}効果`
      },
      compatibility: combo.compatibility as EffectCompatibility,
      multiplier: combo.multiplier,
      durationModifier: combo.durationModifier,
      specialEffect: combo.specialEffectType ? {
        type: combo.specialEffectType,
        description: combo.specialEffectDescription ?? '',
        probability: combo.specialEffectProbability ?? 0
      } : undefined
    }));
  },

  // 効果の相性を取得
  getEffectCompatibility(effect1Type: EffectType, effect2Type: EffectType): EffectCompatibility {
    return EFFECT_COMPATIBILITY_TABLE[effect1Type][effect2Type];
  },

  // 効果の倍率を取得
  getEffectMultiplier(compatibility: EffectCompatibility): number {
    return EFFECT_MULTIPLIER_TABLE[compatibility];
  },

  // 効果の持続時間調整を取得
  getDurationModifier(compatibility: EffectCompatibility): number {
    return EFFECT_DURATION_MODIFIER_TABLE[compatibility];
  }
}; 