import { prisma } from '@/lib/prisma';
import { ItemEffect, EffectType, EffectTarget } from '@/shared/models/ItemEffect';
import { characterService } from './characterService';
import { proficiencyService } from './proficiencyService';

export const itemEffectService = {
  // アイテム効果の適用
  async applyItemEffect(
    characterId: string,
    effect: ItemEffect
  ): Promise<void> {
    const character = await prisma.character.findUnique({
      where: { id: characterId }
    });

    if (!character) {
      throw new Error('キャラクターが見つかりません');
    }

    switch (effect.type) {
      case 'exp':
        await this.applyExpEffect(characterId, effect.value);
        break;
      case 'proficiency':
        await this.applyProficiencyEffect(characterId, effect.value);
        break;
      case 'matching':
        await this.applyMatchingEffect(characterId, effect.value, effect.duration);
        break;
      case 'quest':
        await this.applyQuestEffect(characterId, effect.value, effect.duration);
        break;
      case 'currency':
        await this.applyCurrencyEffect(characterId, effect.value);
        break;
      case 'buff':
      case 'debuff':
        await this.applyBuffEffect(characterId, effect);
        break;
      case 'heal':
        await this.applyHealEffect(characterId, effect.value);
        break;
      default:
        throw new Error('未実装の効果タイプです');
    }
  },

  // 経験値効果の適用
  async applyExpEffect(characterId: string, value: number): Promise<void> {
    await characterService.addExperience(characterId, value);
  },

  // 熟練度効果の適用
  async applyProficiencyEffect(characterId: string, value: number): Promise<void> {
    // すべての熟練度に経験値を追加
    const proficiencies = await proficiencyService.getCharacterProficiencies(characterId);
    for (const proficiency of proficiencies) {
      await proficiencyService.addProficiencyExperience(
        characterId,
        proficiency.id,
        value
      );
    }
  },

  // マッチング効果の適用
  async applyMatchingEffect(
    characterId: string,
    value: number,
    duration?: number
  ): Promise<void> {
    // マッチング成功率の一時的な上昇
    await prisma.character.update({
      where: { id: characterId },
      data: {
        matchingBonus: value,
        matchingBonusExpiresAt: duration ? new Date(Date.now() + duration * 1000) : null
      }
    });
  },

  // クエスト効果の適用
  async applyQuestEffect(
    characterId: string,
    value: number,
    duration?: number
  ): Promise<void> {
    // クエスト報酬の一時的な増加
    await prisma.character.update({
      where: { id: characterId },
      data: {
        questBonus: value,
        questBonusExpiresAt: duration ? new Date(Date.now() + duration * 1000) : null
      }
    });
  },

  // 通貨効果の適用
  async applyCurrencyEffect(characterId: string, value: number): Promise<void> {
    await prisma.character.update({
      where: { id: characterId },
      data: {
        coins: {
          increment: value
        }
      }
    });
  },

  // バフ/デバフ効果の適用
  async applyBuffEffect(
    characterId: string,
    effect: ItemEffect
  ): Promise<void> {
    const buffValue = effect.type === 'buff' ? effect.value : -effect.value;
    
    await prisma.character.update({
      where: { id: characterId },
      data: {
        statBonus: buffValue,
        statBonusExpiresAt: effect.duration ? new Date(Date.now() + effect.duration * 1000) : null
      }
    });
  },

  // 回復効果の適用
  async applyHealEffect(characterId: string, value: number): Promise<void> {
    await prisma.character.update({
      where: { id: characterId },
      data: {
        hp: {
          increment: value
        }
      }
    });
  },

  // 効果の期限切れチェック
  async checkExpiredEffects(characterId: string): Promise<void> {
    const character = await prisma.character.findUnique({
      where: { id: characterId },
      select: {
        id: true,
        matchingBonus: true,
        questBonus: true,
        statBonus: true,
        matchingBonusExpiresAt: true,
        questBonusExpiresAt: true,
        statBonusExpiresAt: true,
        hp: true,
        coins: true
      }
    });

    if (!character) {
      throw new Error('キャラクターが見つかりません');
    }

    const now = new Date();
    const updates: any = {};

    // マッチングボーナスの期限切れチェック
    if (character.matchingBonusExpiresAt && character.matchingBonusExpiresAt < now) {
      updates.matchingBonus = 0;
      updates.matchingBonusExpiresAt = null;
    }

    // クエストボーナスの期限切れチェック
    if (character.questBonusExpiresAt && character.questBonusExpiresAt < now) {
      updates.questBonus = 0;
      updates.questBonusExpiresAt = null;
    }

    // ステータスボーナスの期限切れチェック
    if (character.statBonusExpiresAt && character.statBonusExpiresAt < now) {
      updates.statBonus = 0;
      updates.statBonusExpiresAt = null;
    }

    // 更新が必要な場合のみ更新を実行
    if (Object.keys(updates).length > 0) {
      await prisma.character.update({
        where: { id: characterId },
        data: updates
      });
    }
  },

  async getActiveEffects(characterId: string) {
    const character = await prisma.character.findUnique({
      where: { id: characterId },
      select: {
        id: true,
        matchingBonus: true,
        questBonus: true,
        statBonus: true,
        matchingBonusExpiresAt: true,
        questBonusExpiresAt: true,
        statBonusExpiresAt: true,
        hp: true,
        coins: true
      }
    });

    return {
      matchingBonus: character?.matchingBonus || 0,
      questBonus: character?.questBonus || 0,
      statBonus: character?.statBonus || 0,
      matchingBonusExpiresAt: character?.matchingBonusExpiresAt || null,
      questBonusExpiresAt: character?.questBonusExpiresAt || null,
      statBonusExpiresAt: character?.statBonusExpiresAt || null
    };
  }
}; 