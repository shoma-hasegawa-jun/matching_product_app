import { PrismaClient, Prisma, effectHistory } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { Effect, EffectInstance } from '@/shared/models/Effect';
import { Character } from '@/shared/models/Character';
import { Redis } from 'ioredis';
// import { logger } from '@/lib/logger';
import console from 'console';
import { effects } from '@/features/2_character/components/effects';

const logger = {
  info: (...args: any[]) => console.info(...args),
  error: (...args: any[]) => console.error(...args)
};

const redis = new Redis(process.env.REDIS_URL ?? '');
const CACHE_TTL = 300; // 5分

export const effectService = {
  async applyEffect(characterId: string, effect: Effect): Promise<EffectInstance> {
    const cacheKey = `character:${characterId}:effects`;
    
    try {
      // キャラクターの条件チェック
      const character = await prisma.character.findUnique({
        where: { id: characterId }
      });

      if (!character) {
        throw new Error('Character not found');
      }

      // 効果の条件チェック
      if (effect.conditions) {
        if (effect.conditions.level && character.level < effect.conditions.level) {
          throw new Error('Character level too low');
        }
        if (effect.conditions.class && !effect.conditions.class.includes(character.mainClassId)) {
          throw new Error('Character class not allowed');
        }
      }

      await redis.del(cacheKey);
      // 既存の効果をチェック
      const existingEffect = await prisma.effectHistory.findFirst({
        where: {
          characterId,
          effectId: effect.id,
          isActive: true
        }
      });

      let newEffectHistory: effectHistory;

      if (existingEffect) {
        // スタック可能な効果の場合
        if (effect.metadata.tags.includes('stackable')) {
          // Manually increment stacks if Prisma does not support { increment: 1 }
          newEffectHistory = await prisma.effectHistory.update({
            where: { id: existingEffect.id },
            data: { /* ... */ }
          });
        } else {
            // スタック不可の効果の場合、効果時間を更新
          newEffectHistory = await prisma.effectHistory.update({
            where: { id: existingEffect.id },
            data: { /* ... */ }
          });
        }
      } else {
        // 新しい効果を適用
        newEffectHistory = await prisma.effectHistory.create({
          data: {
            userId: character.userId,
            characterId,
            effectId: effect.id,
            source: 'system',
            startTime: new Date(),
            endTime: new Date(Date.now() + effect.duration * 1000),
            remainingDuration: effect.duration,
            remainingCooldown: effect.cooldown,
            stacks: 1,
            maxStacks: effect.metadata.tags.includes('stackable') ? 5 : 1,
            isActive: true,
            isPermanent: effect.duration === 0,
            isHidden: false,
            isRemovable: true,
            isDispellable: true,
            isRefreshable: true,
            isStackable: effect.metadata.tags.includes('stackable'),
            isUnique: effect.metadata.tags.includes('unique'),
            isBound: false,
            isLocked: false,
            isExpired: false,
            isEnabled: true,
            isVisible: true,
            isDeleted: false,
            createdAt: new Date(),
            updatedAt: new Date(),
            version: 1,
            metadata: JSON.stringify(effect.metadata ?? {})
          }
        });
      }

      // キャッシュを更新
      await redis.del(cacheKey);
      
      const effectInstance: EffectInstance = {
        ...effect,
        ...newEffectHistory,
        metadata: JSON.parse(newEffectHistory.metadata ?? '{}')
      }
      // ログ記録
      logger.info('Effect applied', {
        stacks: effectInstance.stacks
      });

      return effectInstance;
    } catch (error) {
      logger.error('Error applying effect', {
        characterId,
        effectId: effect.id,
        error: (error as Error).message
      });
      throw error;
    }
  },

  async removeEffect(characterId: string, effectId: string): Promise<boolean> {
    const cacheKey = `character:${characterId}:effects`;
    
    try {
      const result = await prisma.effectHistory.updateMany({
        where: {
          characterId,
          effectId,
          isActive: true
        },
        data: {
          isActive: false,
          isExpired: true,
          updatedAt: new Date()
        }
      });

      if (result.count > 0) {
        await redis.del(cacheKey);
        logger.info('Effect removed', { characterId, effectId });
        return true;
      }

      return false;
    } catch (error) {
      logger.error('Error removing effect', {
        characterId,
        effectId,
        error: (error as Error).message
      });
      throw error;
    }
  },

  // getActiveEffects 関数を一時的に以下に書き換えてください

async getActiveEffects(characterId: string): Promise<EffectInstance[]> {
  const cacheKey = `character:${characterId}:effects`;
  
  try {
    const cachedEffects = await redis.get(cacheKey);
    if (cachedEffects) {
      return JSON.parse(cachedEffects, (key, value) => {
        if (['startTime', 'endTime', 'createdAt', 'updatedAt'].includes(key)) return new Date(value);
        return value;
      });
    }

    const histories = await prisma.effectHistory.findMany({
      where: { characterId, isActive: true, isExpired: false },
      orderBy: { startTime: 'desc' }
    });

    if (histories.length === 0) {
      return [];
    }

    console.log('★★★ デバッグ開始 ★★★');

    const effectInstances = histories.map(history => {
      console.log('--- 1. 処理中のDBレコード (history) ---');
      console.log(history); // DBから取得した生のデータを確認

      const baseEffect = effects.get(history.effectId);
      
      console.log(`--- 2. 静的データを検索 (ID: ${history.effectId}) ---`);
      console.log(baseEffect); // 静的データが見つかったか？(undefinedになっていないか？)

      if (!baseEffect) {
        logger.error(`Effect definition not found for id: ${history.effectId}`);
        return null;
      }

      // データをマージ
      const finalObject = {
        ...baseEffect,
        ...history,
        metadata: JSON.parse(history.metadata ?? '{}')
      };
      
      console.log('--- 3. 最終的に生成されたオブジェクト ---');
      console.log(finalObject); // 合体後のデータを確認

      return finalObject;
    }).filter(instance => instance !== null);

    console.log('★★★ デバッグ終了 ★★★');

    await redis.setex(cacheKey, CACHE_TTL, JSON.stringify(effectInstances));
    return effectInstances;

  } catch (error) {
    logger.error('Error getting active effects', {
      characterId,
      error: (error as Error).message
    });
    throw error;
  }
}
}