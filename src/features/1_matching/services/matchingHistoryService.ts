import { prisma } from "@/lib/prisma";
import { MatchingHistory, MatchingStats } from "@/shared/models/MatchingHistory";

export const matchingHistoryService = {
  // マッチング履歴の作成
  async createHistory(data: {
    productId: string;
    userId: string;
    action: "like" | "dislike";
  }): Promise<MatchingHistory> {
    const history = await prisma.matchingHistory.create({
      data,
      include: {
        product: true,
      },
    });
    return {
      ...history,
      action: history.action as "like" | "dislike",
      product: {
        ...history.product,
        tags: JSON.parse(history.product.tags) as string[],
      },
    };
  },

  // ユーザーのマッチング履歴を取得
  async getUserHistory(userId: string): Promise<MatchingHistory[]> {
    const history = await prisma.matchingHistory.findMany({
      where: { userId },
      include: {
        product: true
      }
    });
    return history.map(h => ({
      ...h,
      action: h.action as "like" | "dislike",
      product: {
        ...h.product,
        tags: JSON.parse(h.product.tags) as string[],
      },
    })) as MatchingHistory[];
  },

  // マッチング統計を取得
  async getMatchingStats(userId: string): Promise<MatchingStats> {
    const histories = await prisma.matchingHistory.findMany({
      where: { userId },
      include: {
        product: true,
      },
    });

    const parsedHistories = histories.map((h) => ({
      ...h,
      action: h.action as "like" | "dislike",
      product: {
        ...h.product,
        tags: JSON.parse(h.product.tags) as string[],
      },
    })) as MatchingHistory[];

    const totalMatches = parsedHistories.length;
    const likes = parsedHistories.filter((h: { action: string }) => h.action === "like").length;
    const dislikes = parsedHistories.filter((h: { action: string }) => h.action === "dislike").length;
    const matchRate = totalMatches > 0 ? (likes / totalMatches) * 100 : 0;

    // カテゴリー別統計
    const categoryMap = new Map<string, number>();
    parsedHistories.forEach((history) => {
      const category = history.product.category;
      categoryMap.set(category, (categoryMap.get(category) || 0) + 1);
    });

    const categoryStats = Array.from(categoryMap.entries()).map(([category, count]) => ({
      category,
      count,
      percentage: (count / totalMatches) * 100,
    }));

    // タグ別統計
    const tagMap = new Map<string, number>();
    parsedHistories.forEach((history) => {
      const tags = history.product.tags as string[];
      tags.forEach((tag) => {
        tagMap.set(tag, (tagMap.get(tag) || 0) + 1);
      });
    });

    const tagStats = Array.from(tagMap.entries()).map(([tag, count]) => ({
      tag,
      count,
      percentage: (count / totalMatches) * 100,
    }));

    return {
      totalMatches,
      likes,
      dislikes,
      matchRate,
      recentMatches: parsedHistories.slice(0, 10),
      categoryStats,
      tagStats,
    };
  },

  // マッチング履歴の削除
  async deleteHistory(id: string): Promise<MatchingHistory> {
    const history = await prisma.matchingHistory.delete({
      where: { id },
      include: {
        product: true,
      },
    });
    return {
      ...history,
      action: history.action as "like" | "dislike",
      product: {
        ...history.product,
        tags: JSON.parse(history.product.tags) as string[],
      },
    };
  },

  async analyzeMatchingAccuracy(characterId: string): Promise<{
    totalMatches: number;
    successfulMatches: number;
    accuracyRate: number;
    categoryAccuracy: Map<string, number>;
    tagAccuracy: Map<string, number>;
  }> {
    const character = await prisma.character.findUnique({
      where: { id: characterId }
    });

    if (!character) {
      throw new Error('キャラクターが見つかりません。');
    }

    const history = await prisma.matchingHistory.findMany({
      where: { userId: character.userId },
      include: { product: true },
    });

    const parsedHistories = history.map((h) => ({
      ...h,
      action: h.action as "like" | "dislike",
      product: {
        ...h.product,
        tags: JSON.parse(h.product.tags) as string[],
      },
    })) as MatchingHistory[];

    const totalMatches = parsedHistories.filter((h) => h.action === "like").length;
    const successfulMatches = parsedHistories.filter((h) => h.action === "dislike").length;
    const accuracyRate = totalMatches > 0 ? (successfulMatches / totalMatches) * 100 : 0;

    const categoryAccuracy = new Map<string, { total: number; success: number }>();
    const tagAccuracy = new Map<string, { total: number; success: number }>();

    parsedHistories.forEach((item: MatchingHistory) => {
      // カテゴリー精度
      const category = item.product.category;
      const categoryStats = categoryAccuracy.get(category) || { total: 0, success: 0 };
      categoryStats.total++;
      if (item.action === "like") categoryStats.success++;
      categoryAccuracy.set(category, categoryStats);

      // タグ精度
      const tags = item.product.tags;
      tags.forEach((tag: string) => {
        const tagStats = tagAccuracy.get(tag) || { total: 0, success: 0 };
        tagStats.total++;
        if (item.action === "like") tagStats.success++;
        tagAccuracy.set(tag, tagStats);
      });
    });

    return {
      totalMatches,
      successfulMatches,
      accuracyRate,
      categoryAccuracy: new Map(
        Array.from(categoryAccuracy.entries()).map(([category, stats]) => [
          category,
          (stats.success / stats.total) * 100,
        ])
      ),
      tagAccuracy: new Map(
        Array.from(tagAccuracy.entries()).map(([tag, stats]) => [
          tag,
          (stats.success / stats.total) * 100,
        ])
      ),
    };
  }
}; 