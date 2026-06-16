import { Product } from "@/shared/models/Product";
import { prisma } from "@/lib/prisma";
import { cacheService } from './cacheService';
import { MatchingHistory } from "@/shared/models/MatchingHistory";

interface MatchingScore {
  product: Product;
  score: number;
  reasons: string[];
}

interface UserPreferences {
  categories: Map<string, number>;
  tags: Map<string, number>;
  priceRange: {
    min: number;
    max: number;
    avg: number;
  };
  recentInterests: {
    categories: string[];
    tags: string[];
  };
}

interface CacheEntry<T> {
  data: T;
  timestamp: number;
  expiresAt: number;
  preferencesHash?: string;
}

class MatchingAlgorithmService {
  private cache: Map<string, CacheEntry<unknown>> = new Map();
  private readonly BASE_CACHE_DURATION = 5 * 60 * 1000; // 5分
  private readonly MAX_CACHE_DURATION = 30 * 60 * 1000; // 30分

  private calculatePreferencesHash(preferences: UserPreferences): string {
    const categoryEntries = Array.from(preferences.categories.entries())
      .sort((a, b) => a[0].localeCompare(b[0]));
    const tagEntries = Array.from(preferences.tags.entries())
      .sort((a, b) => a[0].localeCompare(b[0]));
    
    const hashInput = JSON.stringify({
      categories: categoryEntries,
      tags: tagEntries,
      priceRange: preferences.priceRange,
      recentInterests: preferences.recentInterests,
    });
    
    // 簡易的なハッシュ関数
    return hashInput.split('').reduce((hash, char) => {
      return ((hash << 5) - hash) + char.charCodeAt(0) | 0;
    }, 0).toString(36);
  }

  private getFromCache<T>(key: string, preferencesHash?: string): T | null {
    const entry = this.cache.get(key);
    if (!entry) return null;

    if (Date.now() > entry.expiresAt) {
      this.cache.delete(key);
      return null;
    }

    if (preferencesHash && entry.preferencesHash !== preferencesHash) {
      this.cache.delete(key);
      return null;
    }

    return entry.data as T;
  }

  private setCache<T>(key: string, data: T, preferencesHash?: string): void {
    const activityLevel = this.calculateActivityLevel();
    const cacheDuration = Math.min(
      this.BASE_CACHE_DURATION * (1 + activityLevel),
      this.MAX_CACHE_DURATION
    );

    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      expiresAt: Date.now() + cacheDuration,
      preferencesHash,
    });
  }

  private calculateActivityLevel(): number {
    // キャッシュの使用頻度に基づいてアクティビティレベルを計算
    const now = Date.now();
    const recentEntries = Array.from(this.cache.values()).filter(
      entry => now - entry.timestamp < this.BASE_CACHE_DURATION
    );
    return Math.min(recentEntries.length / 10, 1); // 最大1.0
  }

  private clearCache(): void {
    this.cache.clear();
  }

  async getRandomProducts(limit: number = 10): Promise<Product[]> {
    const cacheKey = `random_products_${limit}`;
    const cached = this.getFromCache<Product[]>(cacheKey);
    if (cached) return cached;

    const products = await prisma.product.findMany({
      take: limit,
      orderBy: {
        id: "asc",
      },
    });
    const result = products.map((p) => ({ ...p, tags: JSON.parse(p.tags) }));
    this.setCache(cacheKey, result);
    return result;
  }

  async getLevelBasedProducts(
    userId: string,
    userLevel: number,
    limit: number = 10
  ): Promise<Product[]> {
    const userHistory = await prisma.matchingHistory.findMany({
      where: { userId },
      include: { 
        product: true
      },
    }).then(histories => histories.map(h => ({
      ...h,
      action: h.action as "like" | "dislike",
      product: {
        ...h.product,
        tags: JSON.parse(h.product.tags) as string[],
      },
    })) as MatchingHistory[]);

    const preferences = this.analyzeUserPreferences(userHistory);
    const preferencesHash = this.calculatePreferencesHash(preferences);
    const cacheKey = `level_products_${userId}_${userLevel}_${limit}`;
    
    const cached = await cacheService.get<Product[]>(cacheKey, preferencesHash);
    if (cached) return cached;

    const products = await prisma.product.findMany({
      take: limit * 3,
    });

    const scoredProducts = products
      .map((p) => ({ ...p, tags: JSON.parse(p.tags) }))
      .map((product) => this.calculateMatchingScore(product, preferences, userLevel))
      .sort((a, b) => b.score - a.score);

    const topCount = Math.floor(limit * 0.8);
    const diversityCount = limit - topCount;
    const topProducts = scoredProducts.slice(0, topCount);

    const diversityCandidates = scoredProducts.filter(({ product }: { product: Product }) => {
      const isNewCategory = !preferences.categories.has(product.category);
      const newTags = product.tags.filter((tag: string) => !preferences.tags.has(tag));
      return isNewCategory || newTags.length > 0;
    });
    const shuffled = diversityCandidates.sort(() => Math.random() - 0.5);
    const diversityProducts = shuffled.slice(0, diversityCount);

    const result = [...topProducts, ...diversityProducts]
      .map((item: MatchingScore) => item.product)
      .slice(0, limit);

    await cacheService.set(cacheKey, result, preferencesHash);
    return result;
  }

  analyzeUserPreferences(history: MatchingHistory[]): UserPreferences {
    const preferences: UserPreferences = {
      categories: new Map<string, number>(),
      tags: new Map<string, number>(),
      priceRange: {
        min: Infinity,
        max: -Infinity,
        avg: 0,
      },
      recentInterests: {
        categories: [],
        tags: [],
      },
    };

    let totalPrice = 0;
    let count = 0;
    const recentHistory = history.slice(-20);

    recentHistory.forEach((item) => {
      if (item.action === "like") {
        preferences.recentInterests.categories.push(item.product.category);
        preferences.recentInterests.tags.push(...item.product.tags);
      }
    });

    history.forEach((item) => {
      if (item.action === "like") {
        const category = item.product.category;
        const timeWeight = this.calculateTimeWeight(item.createdAt);
        preferences.categories.set(
          category,
          (preferences.categories.get(category) || 0) + timeWeight
        );

        item.product.tags.forEach((tag) => {
          preferences.tags.set(
            tag,
            (preferences.tags.get(tag) || 0) + timeWeight
          );
        });

        const price = item.product.price;
        preferences.priceRange.min = Math.min(preferences.priceRange.min, price);
        preferences.priceRange.max = Math.max(preferences.priceRange.max, price);
        totalPrice += price;
        count++;
      }
    });

    if (count > 0) {
      preferences.priceRange.avg = totalPrice / count;
    }

    return preferences;
  }

  private calculateTimeWeight(createdAt: Date): number {
    const now = new Date();
    const diffDays = (now.getTime() - new Date(createdAt).getTime()) / (1000 * 60 * 60 * 24);
    return Math.exp(-diffDays / 30);
  }

  calculateMatchingScore(
    product: Product,
    preferences: UserPreferences,
    userLevel: number
  ): MatchingScore {
    const reasons: string[] = [];
    let score = 0;

    const categoryScore = preferences.categories.get(product.category) || 0;
    const isRecentCategory = preferences.recentInterests.categories.includes(product.category);
    if (categoryScore > 0) {
      score += categoryScore * (isRecentCategory ? 3 : 2);
      reasons.push(`カテゴリー「${product.category}」に興味があります`);
      if (isRecentCategory) {
        reasons.push("最近このカテゴリーに興味を示しています");
      }
    }

    const tagMatches = product.tags.filter(
      (tag) => preferences.tags.get(tag) || 0 > 0
    );
    const recentTagMatches = product.tags.filter(
      (tag) => preferences.recentInterests.tags.includes(tag)
    );
    if (tagMatches.length > 0) {
      score += tagMatches.length * 1.5 + recentTagMatches.length * 2;
      reasons.push(
        `タグ「${tagMatches.join("」「")}」に興味があります`
      );
      if (recentTagMatches.length > 0) {
        reasons.push("最近これらのタグに興味を示しています");
      }
    }

    const priceDiff = Math.abs(product.price - preferences.priceRange.avg);
    const priceRange = preferences.priceRange.max - preferences.priceRange.min;
    const normalizedPriceDiff = priceDiff / (priceRange || 1);
    const priceScore = Math.max(0, 10 * (1 - normalizedPriceDiff));
    score += priceScore;
    if (priceScore > 5) {
      reasons.push("価格帯が好みの範囲内です");
    }

    const levelMultiplier = 1 + Math.log(userLevel + 1) / Math.log(2);
    score *= levelMultiplier;

    const diversityBonus = this.calculateDiversityBonus(product, preferences);
    score += diversityBonus;
    if (diversityBonus > 0) {
      reasons.push("新しい興味の可能性があります");
    }

    return {
      product,
      score,
      reasons,
    };
  }

  private calculateDiversityBonus(product: Product, preferences: UserPreferences): number {
    let bonus = 0;
    const categoryFrequency = new Map(
      Array.from(preferences.categories.entries()).sort((a, b) => b[1] - a[1])
    );
    const topCategories = Array.from(categoryFrequency.keys()).slice(0, 3);

    if (!topCategories.includes(product.category)) {
      bonus += 4;
    }

    const newTagCombinations = product.tags.filter(
      (tag) => !preferences.tags.has(tag)
    ).length;
    bonus += newTagCombinations * 1.0;

    return bonus;
  }

  async analyzeMatchingAccuracy(userId: string): Promise<{
    totalMatches: number;
    successfulMatches: number;
    accuracyRate: number;
    categoryAccuracy: Map<string, number>;
    tagAccuracy: Map<string, number>;
  }> {
    const cacheKey = `matching_accuracy_${userId}`;
    const cached = this.getFromCache<{
      totalMatches: number;
      successfulMatches: number;
      accuracyRate: number;
      categoryAccuracy: Map<string, number>;
      tagAccuracy: Map<string, number>;
    }>(cacheKey);
    if (cached) return cached;

    const history = await prisma.matchingHistory.findMany({
      where: { userId },
      include: { product: true },
    });

    const totalMatches = history.length;
    const successfulMatches = history.filter((h: { action: string }) => h.action === "like").length;
    const accuracyRate = totalMatches > 0 ? (successfulMatches / totalMatches) * 100 : 0;

    const categoryAccuracy = new Map<string, { total: number; success: number }>();
    const tagAccuracy = new Map<string, { total: number; success: number }>();

    history.forEach((item: { product: { category: string; tags: string }; action: string }) => {
      const category = item.product.category;
      const categoryStats = categoryAccuracy.get(category) || { total: 0, success: 0 };
      categoryStats.total++;
      if (item.action === "like") categoryStats.success++;
      categoryAccuracy.set(category, categoryStats);

      const tags = JSON.parse(item.product.tags);
      tags.forEach((tag: string) => {
        const tagStats = tagAccuracy.get(tag) || { total: 0, success: 0 };
        tagStats.total++;
        if (item.action === "like") tagStats.success++;
        tagAccuracy.set(tag, tagStats);
      });
    });

    const result = {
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

    this.setCache(cacheKey, result);
    return result;
  }
}

export const matchingAlgorithmService = new MatchingAlgorithmService(); 