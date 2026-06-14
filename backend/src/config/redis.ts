import Redis from 'ioredis';

const redis = new Redis({
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379'),
  password: process.env.REDIS_PASSWORD || undefined,
  db: parseInt(process.env.REDIS_DB || '0'),
  lazyConnect: true, // Don't connect automatically
  retryStrategy: (times) => {
    // Retry only 5 times, then give up
    if (times > 5) {
      console.log('⚠️  Redis connection failed after 5 retries. Running without Redis (refresh tokens disabled).');
      return null; // Stop retrying
    }
    const delay = Math.min(times * 50, 2000);
    return delay;
  },
  maxRetriesPerRequest: 1,
});

let isRedisConnected = false;

// Try to connect but don't block server startup
redis.connect().then(() => {
  isRedisConnected = true;
  console.log('✅ Redis connected successfully');
}).catch((error) => {
  console.log('⚠️  Redis not available:', error.message);
  console.log('⚠️  Server will run without Redis (refresh tokens disabled)');
  isRedisConnected = false;
});

redis.on('error', (error: any) => {
  // Suppress repeated connection errors
  if (error.code === 'ECONNREFUSED') {
    // Connection refused, already logged
    return;
  }
  console.error('❌ Redis error:', error.message);
});

redis.on('ready', () => {
  isRedisConnected = true;
  console.log('🔥 Redis is ready');
});

// Graceful shutdown
process.on('beforeExit', async () => {
  if (isRedisConnected) {
    await redis.quit();
    console.log('Redis connection closed');
  }
});

export { isRedisConnected };
export default redis;
