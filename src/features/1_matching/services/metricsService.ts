import redis from '@/lib/redis';

interface CacheMetrics {
  hits: number;
  misses: number;
  errors: number;
  latency: number[];
  size: number;
  compressionRatio: number;
}

interface OperationMetrics {
  timestamp: number;
  operation: string;
  key: string;
  duration: number;
  success: boolean;
  error?: string;
}

interface OperationRecord {
  operation: string;
  details: Record<string, any>;
  timestamp: number;
}

export class MetricsService {
  private readonly METRICS_KEY = 'metrics';
  private readonly OPERATIONS_KEY = 'operations';
  private readonly MAX_RETRIES = 3;
  private readonly RETRY_DELAY = 1000;

  private async retryOperation<T>(operation: () => Promise<T>): Promise<T> {
    let lastError: Error | null = null;
    for (let i = 0; i < this.MAX_RETRIES; i++) {
      try {
        return await operation();
      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error));
        if (i < this.MAX_RETRIES - 1) {
          await new Promise(resolve => setTimeout(resolve, this.RETRY_DELAY * Math.pow(2, i)));
        }
      }
    }
    throw lastError || new Error('操作の実行に失敗しました');
  }

  async clearMetrics(): Promise<void> {
    try {
      await this.retryOperation(async () => {
        await redis.del(this.METRICS_KEY, this.OPERATIONS_KEY);
      });
    } catch (error) {
      console.error('メトリクスのクリアに失敗しました:', error);
      throw new Error('メトリクスのクリアに失敗しました。後でもう一度お試しください。');
    }
  }

  async incrementMetric(metricName: string, value: number = 1): Promise<void> {
    try {
      await this.retryOperation(async () => {
        await redis.hincrby(this.METRICS_KEY, metricName, value);
      });
    } catch (error) {
      console.error(`メトリクス ${metricName} の更新に失敗しました:`, error);
      throw new Error(`メトリクス ${metricName} の更新に失敗しました。`);
    }
  }

  async recordOperation(operation: string, details: Record<string, any>): Promise<void> {
    try {
      await this.retryOperation(async () => {
        const timestamp = Date.now();
        const operationData = {
          operation,
          details,
          timestamp,
        };
        await redis.lpush(this.OPERATIONS_KEY, JSON.stringify(operationData));
        await redis.ltrim(this.OPERATIONS_KEY, 0, 999); // 最新の1000件のみ保持
      });
    } catch (error) {
      console.error('操作の記録に失敗しました:', error);
      throw new Error('操作の記録に失敗しました。');
    }
  }

  async getMetrics(): Promise<CacheMetrics> {
    try {
      return await this.retryOperation(async () => {
        const metrics = await redis.hgetall(this.METRICS_KEY);
        const parsedMetrics = Object.entries(metrics).reduce((acc, [key, value]) => {
          if (key === 'latency') {
            (acc as any)[key] = JSON.parse(value as string);
          } else {
            (acc as any)[key] = parseInt(value as string, 10);
          }
          return acc;
        }, {} as CacheMetrics);
        return parsedMetrics;
      });
    } catch (error) {
      console.error('メトリクスの取得に失敗しました:', error);
      throw new Error('メトリクスの取得に失敗しました。');
    }
  }

  async getRecentOperations(limit: number = 100): Promise<OperationRecord[]> {
    try {
      return await this.retryOperation(async () => {
        const operations = await redis.lrange(this.OPERATIONS_KEY, 0, limit - 1);
        return operations.map((op: string) => JSON.parse(op) as OperationRecord);
      });
    } catch (error) {
      console.error('最近の操作の取得に失敗しました:', error);
      throw new Error('最近の操作の取得に失敗しました。');
    }
  }

  async updateSizeMetrics(size: number, compressedSize: number): Promise<void> {
    try {
      const metrics = await this.getMetrics();
      metrics.size = size;
      metrics.compressionRatio = compressedSize / size;
      await redis.set(this.METRICS_KEY, JSON.stringify(metrics));
    } catch (error) {
      console.error('Size metrics update error:', error);
    }
  }

  async getHitRate(): Promise<number> {
    const metrics = await this.getMetrics();
    const total = metrics.hits + metrics.misses;
    return total > 0 ? metrics.hits / total : 0;
  }

  async getAverageLatency(): Promise<number> {
    const metrics = await this.getMetrics();
    const latencies = metrics.latency;
    return latencies.length > 0
      ? latencies.reduce((sum, lat) => sum + lat, 0) / latencies.length
      : 0;
  }
}

export const metricsService = new MetricsService(); 