import { PrismaClient, Prisma, effectHistory } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { EffectHistory, EffectHistoryStats, EffectHistoryFilter } from '@/shared/models/EffectHistory';
import { EffectCombination } from '@/shared/models/EffectSimulator';  
import { Effect } from '@/shared/models/Effect';

const DEFAULT_PAGE_SIZE = 20;
const MAX_HISTORY_ITEMS = 1000;
const CLEANUP_INTERVAL = 30 * 24 * 60 * 60 * 1000; // 30日

export const effectHistoryService = {
  async saveHistory(
    userId: string,
    characterId: string,
    combination: EffectCombination,
    result: {
      success: boolean;
      accuracy: number;
      specialEffects: string[];
      notes?: string;
    }
  ): Promise<EffectHistory> {
    const prismaHistory = await prisma.effectHistory.create({
      data: {
        userId,
        characterId,
        effectId: combination.effects[0].id,
        source: 'system',
        startTime: new Date(),
        endTime: new Date(),
        remainingDuration: 0,
        remainingCooldown: 0,
        stacks: 1,
        maxStacks: 1,
        isPermanent: false,
        isHidden: false,
        isRemovable: false,
        isDispellable: false,
        isRefreshable: false,
        isStackable: false,
        isUnique: false,
        isBound: false,
        isLocked: false,
        isExpired: false,
        isEnabled: true,
        isVisible: true,
        isDeleted: false,
        createdAt: new Date(),
        updatedAt: new Date(),
        version: 1,
        metadata: JSON.stringify(result)
      },
    });

    return {
      ...prismaHistory,
      result: JSON.parse(prismaHistory.metadata) as EffectHistory['result']
    };
  },

  async getHistory(
    userId: string,
    characterId: string,
    filter?: EffectHistoryFilter,
    page = 1,
    pageSize = DEFAULT_PAGE_SIZE
  ): Promise<{ history: EffectHistory[]; total: number }> {
    const where = {
      userId,
      characterId,
      ...(filter?.startDate && { createdAt: { gte: filter.startDate } }),
      ...(filter?.endDate && { createdAt: { lte: filter.endDate } }),
      ...(filter?.minAccuracy && { result: { contains: `"accuracy":${filter.minAccuracy}` } }),
      ...(filter?.hasSpecialEffects && { result: { contains: '"specialEffects":[' } }),
      ...(filter?.effectIds && {
        combination: {
          contains: JSON.stringify({ effects: filter.effectIds.map(id => ({ id })) })
        }
      }),
    };

    const [history, total] = await Promise.all([
      prisma.effectHistory.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.effectHistory.count({ where }),
    ]);

    return {
      history: history.map(h => ({
        ...h,
        result: JSON.parse(h.metadata) as EffectHistory['result']
      })),
      total
    };
  },

  async getStats(userId: string, characterId: string): Promise<EffectHistoryStats> {
    const history = (await prisma.effectHistory.findMany({
      where: { userId, characterId },
      orderBy: { createdAt: 'desc' },
      take: MAX_HISTORY_ITEMS,
    })).map(h => ({
      ...h,
      result: JSON.parse(h.metadata) as EffectHistory['result']
    })) as EffectHistory[];

    const totalCombinations = history.length;
    const successCount = history.filter((h: EffectHistory) => h.result.success).length;
    const successRate = totalCombinations > 0 ? successCount / totalCombinations : 0;
    const averageAccuracy = history.reduce((sum: number, h: EffectHistory) => sum + h.result.accuracy, 0) / totalCombinations;
    const specialEffectCount = history.filter((h: EffectHistory) => h.result.specialEffects.length > 0).length;
    const specialEffectRate = totalCombinations > 0 ? specialEffectCount / totalCombinations : 0;

    // 最も使用された効果の集計
    const effectCounts = new Map<string, { effect: Effect; count: number }>();
    history.forEach(h => {
      const combination = h.result as unknown as EffectCombination;
      combination.effects.forEach((effect: Effect) => {
        const current = effectCounts.get(effect.id) || { effect, count: 0 };
        effectCounts.set(effect.id, { ...current, count: current.count + 1 });
      });
    });

    const mostUsedEffects = Array.from(effectCounts.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    // 最も成功した組み合わせ
    const bestCombinations = history
      .filter(h => h.result.success)
      .sort((a, b) => b.result.accuracy - a.result.accuracy)
      .slice(0, 5)
      .map(h => h.result as unknown as EffectCombination);

    return {
      totalCombinations,
      successRate,
      averageAccuracy,
      specialEffectRate,
      mostUsedEffects,
      bestCombinations,
      recentHistory: history.slice(0, 10),
    };
  },

  async cleanupOldHistory(): Promise<void> {
    const cutoffDate = new Date(Date.now() - CLEANUP_INTERVAL);
    await prisma.effectHistory.deleteMany({
      where: {
        createdAt: { lt: cutoffDate },
      },
    });
  },
}; 