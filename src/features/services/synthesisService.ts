import { prisma } from '@/lib/prisma';
import { SynthesisRecipe, SynthesisAttempt, SynthesisResult, SYNTHESIS_RATE_MODIFIERS, SYNTHESIS_REWARD_MULTIPLIERS, SYNTHESIS_EXP_REWARDS, SYNTHESIS_MESSAGES } from '@/shared/models/Synthesis';
import { characterService } from './characterService';
import { proficiencyService } from './proficiencyService';
import { itemService } from './itemService';
import { PrismaClient } from '@prisma/client';

export const synthesisService = {
  // レシピの取得
  async getRecipe(recipeId: string): Promise<SynthesisRecipe | null> {
    return prisma.synthesisRecipe.findUnique({
      where: { id: recipeId },
      include: { resultItem: true }
    });
  },

  // 利用可能なレシピの取得
  async getAvailableRecipes(characterId: string): Promise<SynthesisRecipe[]> {
    const character = await characterService.getCharacter(characterId);
    if (!character) throw new Error('Character not found');

    const proficiencies = await proficiencyService.getCharacterProficiencies(characterId);
    const synthesisProficiency = proficiencies.find((p: { type: string; level: number }) => p.type === 'synthesis');

    return prisma.synthesisRecipe.findMany({
      where: {
        requiredLevel: { lte: character.level },
        requiredProficiency: { lte: synthesisProficiency?.level || 0 }
      },
      include: { resultItem: true }
    });
  },

  // 合成の実行
  async attemptSynthesis(
    characterId: string,
    recipeId: string
  ): Promise<{ attempt: SynthesisAttempt; message: string }> {
    const character = await characterService.getCharacter(characterId);
    if (!character) throw new Error('Character not found');

    const recipe = await this.getRecipe(recipeId);
    if (!recipe) throw new Error('Recipe not found');

    // 必要アイテムの確認
    const inventory = await itemService.getCharacterInventory(characterId);
    for (const required of recipe.requiredItems) {
      const item = inventory.find((i: { item: { id: string }; quantity: number }) => i.item.id === required.itemId);
      if (!item || item.quantity < required.quantity) {
        throw new Error('Insufficient items');
      }
    }

    // コストの確認
    if (character.coins < recipe.cost) {
      throw new Error('Insufficient coins');
    }

    // 成功率の計算
    const proficiencies = await proficiencyService.getCharacterProficiencies(characterId);
    const synthesisProficiency = proficiencies.find((p: { type: string; level: number }) => p.type === 'synthesis');
    const proficiencyBonus = (synthesisProficiency?.level || 0) * SYNTHESIS_RATE_MODIFIERS.proficiency;
    const levelBonus = character.level * SYNTHESIS_RATE_MODIFIERS.level;

    // 連続失敗回数の取得
    const recentAttempts = await prisma.synthesisAttempt.findMany({
      where: {
        userId: character.userId,
        recipeId: recipe.id,
        result: 'failure'
      },
      orderBy: { timestamp: 'desc' },
      take: 5
    });
    const consecutiveFailures = recentAttempts.length;
    const failureBonus = consecutiveFailures * SYNTHESIS_RATE_MODIFIERS.consecutiveFailures;

    // 最終成功率の計算
    const totalSuccessRate = Math.min(
      recipe.baseSuccessRate + proficiencyBonus + levelBonus + failureBonus,
      0.95 // 最大95%
    );

    // 結果の決定
    const roll = Math.random();
    let result: SynthesisResult;
    let resultItemId: string | undefined;

    if (roll < totalSuccessRate) {
      // 成功時の追加判定
      const successRoll = Math.random();
      if (successRoll < recipe.rankUpRate) {
        result = 'rank_up';
        resultItemId = recipe.resultItemId; // 実際の実装では、ランクアップしたアイテムのIDを返す
      } else if (successRoll < recipe.rankUpRate + recipe.rankDownRate) {
        result = 'rank_down';
        resultItemId = recipe.resultItemId; // 実際の実装では、ランクダウンしたアイテムのIDを返す
      } else if (successRoll < recipe.rankUpRate + recipe.rankDownRate + recipe.transformRate) {
        result = 'transform';
        resultItemId = recipe.transformItemIds[Math.floor(Math.random() * recipe.transformItemIds.length)];
      } else {
        result = 'success';
        resultItemId = recipe.resultItemId;
      }
    } else {
      result = 'failure';
    }

    // トランザクションで処理
    const attempt = await prisma.$transaction(async (tx: PrismaClient) => {
      // アイテムの消費
      for (const required of recipe.requiredItems) {
        await tx.characterItem.updateMany({
          where: {
            characterId,
            itemId: required.itemId
          },
          data: {
            quantity: { decrement: required.quantity }
          }
        });
      }

      // コインの消費
      await tx.character.update({
        where: { id: characterId },
        data: {
          coins: { decrement: recipe.cost }
        }
      });

      // 結果アイテムの付与（成功時）
      if (result !== 'failure' && resultItemId) {
        await tx.characterItem.upsert({
          where: {
            characterId_itemId: {
              characterId,
              itemId: resultItemId
            }
          },
          update: {
            quantity: { increment: 1 }
          },
          create: {
            characterId,
            itemId: resultItemId,
            quantity: 1
          }
        });
      }

      // 経験値の付与
      const expReward = SYNTHESIS_EXP_REWARDS[result];
      await tx.character.update({
        where: { id: characterId },
        data: {
          experience: { increment: expReward }
        }
      });

      // 合成試行の記録
      return tx.synthesisAttempt.create({
        data: {
          userId: character.userId,
          recipeId: recipe.id,
          result,
          resultItemId,
          consumedItems: recipe.requiredItems
        },
        include: {
          recipe: true,
          resultItem: true
        }
      });
    });

    return {
      attempt,
      message: SYNTHESIS_MESSAGES[result]
    };
  },

  // 合成履歴の取得
  async getSynthesisHistory(characterId: string): Promise<SynthesisAttempt[]> {
    const character = await characterService.getCharacter(characterId);
    if (!character) throw new Error('Character not found');

    return prisma.synthesisAttempt.findMany({
      where: {
        userId: character.userId
      },
      include: {
        recipe: true,
        resultItem: true
      },
      orderBy: {
        timestamp: 'desc'
      },
      take: 10
    });
  }
}; 