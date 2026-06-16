import redis from '@/lib/redis';
import { gzip, gunzip } from 'zlib';
import { promisify } from 'util';

const gzipAsync = promisify(gzip);
const gunzipAsync = promisify(gunzip);

interface CacheEntry<T> {
  data: T;
  timestamp: number;
  expiresAt: number;
  preferencesHash?: string;
  accessCount: number;
  lastAccessed: number;
}

interface CacheError extends Error {
  code?: string;
  retryable?: boolean;
}

interface BatchOperation {
  type: 'get' | 'set' | 'delete';
  key: string;
  value?: any;
  preferencesHash?: string;
}

export class CacheService {
  private readonly BASE_CACHE_DURATION = 5 * 60; // 5分（秒単位）
  private readonly MAX_CACHE_DURATION = 30 * 60; // 30分（秒単位）
  private readonly MAX_RETRIES = 3;
  private readonly RETRY_DELAY = 100; // ミリ秒
  private readonly BATCH_SIZE = 100;
  private readonly COMPRESSION_THRESHOLD = 1024; // 1KB以上の場合に圧縮
  private readonly MAX_ACCESS_COUNT = 100; // アクセス回数の上限
  private readonly ACCESS_COUNT_DECAY = 0.95; // アクセス回数の減衰率

  private batchQueue: BatchOperation[] = [];
  private batchTimeout: NodeJS.Timeout | null = null;

  private async retry<T>(operation: () => Promise<T>): Promise<T> {
    let lastError: Error | null = null;
    
    for (let i = 0; i < this.MAX_RETRIES; i++) {
      try {
        return await operation();
      } catch (error) {
        lastError = error as Error;
        if (!this.isRetryableError(error)) {
          throw error;
        }
        await new Promise(resolve => setTimeout(resolve, this.RETRY_DELAY * Math.pow(2, i)));
      }
    }
    
    throw lastError;
  }

  private isRetryableError(error: unknown): boolean {
    if (error instanceof Error) {
      const cacheError = error as CacheError;
      return cacheError.retryable ?? true;
    }
    return true;
  }

  private async compress(data: string): Promise<Buffer> {
    if (Buffer.byteLength(data) < this.COMPRESSION_THRESHOLD) {
      return Buffer.from(data);
    }
    return await gzipAsync(data);
  }

  private async decompress(data: Buffer): Promise<string> {
    if (data.length < this.COMPRESSION_THRESHOLD) {
      return data.toString();
    }
    return (await gunzipAsync(data)).toString();
  }

  private async processBatch(): Promise<void> {
    const operations = this.batchQueue.splice(0, this.BATCH_SIZE);
    if (operations.length === 0) return;

    const pipeline = redis.pipeline();
    
    for (const op of operations) {
      switch (op.type) {
        case 'get':
          pipeline.get(op.key);
          break;
        case 'set':
          const compressed = await this.compress(JSON.stringify(op.value));
          pipeline.set(op.key, compressed, 'EX', this.BASE_CACHE_DURATION);
          break;
        case 'delete':
          pipeline.del(op.key);
          break;
      }
    }

    try {
      await this.retry(async () => {
        await pipeline.exec();
      });
    } catch (error) {
      console.error('Batch operation error:', error);
      throw error;
    }
  }

  private scheduleBatch(): void {
    if (this.batchTimeout) {
      clearTimeout(this.batchTimeout);
    }
    this.batchTimeout = setTimeout(() => {
      this.processBatch().catch(console.error);
    }, 50);
  }

  private async getFromRedis<T>(key: string): Promise<CacheEntry<T> | null> {
    try {
      return await this.retry(async () => {
        const data = await redis.get(key);
        if (!data) return null;
        const decompressed = await this.decompress(Buffer.from(data));
        return JSON.parse(decompressed) as CacheEntry<T>;
      });
    } catch (error) {
      console.error('Redis get error:', error);
      return null;
    }
  }

  private async setToRedis<T>(key: string, entry: CacheEntry<T>): Promise<void> {
    try {
      const compressed = await this.compress(JSON.stringify(entry));
      await this.retry(async () => {
        await redis.set(key, compressed, 'EX', this.BASE_CACHE_DURATION);
      });
    } catch (error) {
      console.error('Redis set error:', error);
      throw new Error('キャッシュの保存に失敗しました');
    }
  }

  async get<T>(key: string, preferencesHash?: string): Promise<T | null> {
    try {
      const entry = await this.getFromRedis<T>(key);
      if (!entry) return null;

      if (Date.now() > entry.expiresAt) {
        await this.delete(key);
        return null;
      }

      if (preferencesHash && entry.preferencesHash !== preferencesHash) {
        await this.delete(key);
        return null;
      }

      // アクセス情報を更新
      entry.accessCount = Math.min(entry.accessCount + 1, this.MAX_ACCESS_COUNT);
      entry.lastAccessed = Date.now();
      await this.setToRedis(key, entry);

      return entry.data as T;
    } catch (error) {
      console.error('Cache get error:', error);
      return null;
    }
  }

  async set<T>(key: string, data: T, preferencesHash?: string): Promise<void> {
    try {
      const activityLevel = await this.calculateActivityLevel();
      const cacheDuration = Math.min(
        this.BASE_CACHE_DURATION * (1 + activityLevel),
        this.MAX_CACHE_DURATION
      );

      const entry: CacheEntry<T> = {
        data,
        timestamp: Date.now(),
        expiresAt: Date.now() + cacheDuration * 1000,
        preferencesHash,
        accessCount: 1,
        lastAccessed: Date.now(),
      };

      await this.setToRedis(key, entry);
    } catch (error) {
      console.error('Cache set error:', error);
      throw new Error('キャッシュの保存に失敗しました');
    }
  }

  async delete(key: string): Promise<void> {
    try {
      await this.retry(async () => {
        await redis.del(key);
      });
    } catch (error) {
      console.error('Redis delete error:', error);
      throw new Error('キャッシュの削除に失敗しました');
    }
  }

  async clear(): Promise<void> {
    try {
      await this.retry(async () => {
        await redis.flushall();
      });
    } catch (error) {
      console.error('Redis clear error:', error);
      throw new Error('キャッシュのクリアに失敗しました');
    }
  }

  private async calculateActivityLevel(): Promise<number> {
    try {
      const keys = await this.retry(async () => redis.keys('*'));
      const now = Date.now();
      const recentKeys = await Promise.all(
        keys.map(async (key) => {
          const entry = await this.getFromRedis(key);
          return entry && now - entry.timestamp < this.BASE_CACHE_DURATION * 1000;
        })
      );
      return Math.min(recentKeys.filter(Boolean).length / 10, 1);
    } catch (error) {
      console.error('Activity level calculation error:', error);
      return 0;
    }
  }

  async batchGet<T>(keys: string[]): Promise<(T | null)[]> {
    const pipeline = redis.pipeline();
    keys.forEach(key => pipeline.get(key));
    
    try {
      const results = await this.retry(async () => {
        return await pipeline.exec();
      });
      
      return await Promise.all(
        (results || []).map(async ([err, data]: [Error | null, unknown]) => {
          if (err || !data) return null;
          try {
            const decompressed = await this.decompress(Buffer.from(data as string));
            const entry = JSON.parse(decompressed) as CacheEntry<T>;
            return entry.data;
          } catch {
            return null;
          }
        })
      );
    } catch (error) {
      console.error('Batch get error:', error);
      return keys.map(() => null);
    }
  }

  async batchSet<T>(entries: { key: string; value: T; preferencesHash?: string }[]): Promise<void> {
    const pipeline = redis.pipeline();
    
    for (const { key, value, preferencesHash } of entries) {
      const entry: CacheEntry<T> = {
        data: value,
        timestamp: Date.now(),
        expiresAt: Date.now() + this.BASE_CACHE_DURATION * 1000,
        preferencesHash,
        accessCount: 1,
        lastAccessed: Date.now(),
      };
      const compressed = await this.compress(JSON.stringify(entry));
      pipeline.set(key, compressed, 'EX', this.BASE_CACHE_DURATION);
    }

    try {
      await this.retry(async () => {
        await pipeline.exec();
      });
    } catch (error) {
      console.error('Batch set error:', error);
      throw new Error('バッチ保存に失敗しました');
    }
  }

  // 定期的なキャッシュの最適化
  async optimizeCache(): Promise<void> {
    try {
      const keys = await this.retry(async () => redis.keys('*'));
      const now = Date.now();
      
      for (const key of keys) {
        const entry = await this.getFromRedis(key);
        if (!entry) continue;

        // アクセス回数の減衰
        entry.accessCount = Math.floor(entry.accessCount * this.ACCESS_COUNT_DECAY);
        
        // アクセス回数が低い場合、有効期限を短縮
        if (entry.accessCount < 5) {
          entry.expiresAt = Math.min(
            entry.expiresAt,
            now + this.BASE_CACHE_DURATION * 1000
          );
        }

        await this.setToRedis(key, entry);
      }
    } catch (error) {
      console.error('Cache optimization error:', error);
    }
  }
}

export const cacheService = new CacheService(); 