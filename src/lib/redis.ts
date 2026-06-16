import Redis from 'ioredis';

interface RedisError extends Error {
  code?: string;
}

const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';

const MAX_RETRIES = 5;
const INITIAL_RETRY_DELAY = 1000;

const redis = new Redis(redisUrl, {
  maxRetriesPerRequest: 3,
  retryStrategy: (times) => {
    if (times > MAX_RETRIES) {
      console.error('Redis接続の最大リトライ回数を超えました');
      return null; // リトライを中止
    }
    const delay = Math.min(INITIAL_RETRY_DELAY * Math.pow(2, times - 1), 10000);
    console.log(`Redis接続のリトライ: ${times}回目 (${delay}ms待機)`);
    return delay;
  },
  reconnectOnError: (err) => {
    const targetError = 'READONLY';
    if (err.message.includes(targetError)) {
      return true; // 再接続を試みる
    }
    return false;
  }
});

redis.on('error', (err: RedisError) => {
  console.error('Redis接続エラー:', err);
  // エラーの種類に応じた処理
  if (err.code === 'ECONNREFUSED') {
    console.error('Redisサーバーに接続できません。サーバーが起動しているか確認してください。');
  } else if (err.code === 'ETIMEDOUT') {
    console.error('Redis接続がタイムアウトしました。ネットワーク接続を確認してください。');
  }
});

redis.on('connect', () => {
  console.log('Redis接続が確立されました');
});

redis.on('ready', () => {
  console.log('Redisクライアントが準備完了しました');
});

export default redis; 