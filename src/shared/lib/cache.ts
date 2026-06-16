import { Redis } from 'ioredis';

const redis = new Redis(process.env.REDIS_URL);

export class CacheManager {
  private static instance: CacheManager;
  private redis: Redis;

  private constructor() {
    this.redis = redis;
  }

  public static getInstance(): CacheManager {
    if (!CacheManager.instance) {
      CacheManager.instance = new CacheManager();
    }
    return CacheManager.instance;
  }

  async get<T>(key: string): Promise<T | null> {
    const data = await this.redis.get(key);
    if (!data) return null;
    return JSON.parse(data) as T;
  }

  async set(key: string, value: any, ttl?: number): Promise<void> {
    const serialized = JSON.stringify(value);
    if (ttl) {
      await this.redis.setex(key, ttl, serialized);
    } else {
      await this.redis.set(key, serialized);
    }
  }

  async delete(key: string): Promise<void> {
    await this.redis.del(key);
  }

  async invalidatePattern(pattern: string): Promise<void> {
    const keys = await this.redis.keys(pattern);
    if (keys.length > 0) {
      await this.redis.del(...keys);
    }
  }

  // キャラクター関連のキャッシュキー
  static getCharacterKey(id: string): string {
    return `character:${id}`;
  }

  static getCharacterStatsKey(id: string): string {
    return `character:${id}:stats`;
  }

  static getCharacterInventoryKey(id: string): string {
    return `character:${id}:inventory`;
  }

  // アイテム関連のキャッシュキー
  static getItemKey(id: string): string {
    return `item:${id}`;
  }

  static getItemListKey(): string {
    return 'items:list';
  }

  // 効果関連のキャッシュキー
  static getEffectKey(id: string): string {
    return `effect:${id}`;
  }

  static getEffectListKey(): string {
    return 'effects:list';
  }
} 