// 🔴 Redis 缓存工具
let redis;
try {
  redis = require('redis');
} catch (error) {
  console.warn('Redis 依赖未安装，将使用内存缓存');
}
const logger = require('./logger');

let client = null;

// 连接 Redis
const connectRedis = async () => {
  try {
    if (process.env.REDIS_URL && redis) {
      client = redis.createClient({
        url: process.env.REDIS_URL,
        retry_strategy: (options) => {
          if (options.error && options.error.code === 'ECONNREFUSED') {
            // Redis 服务器拒绝连接
            return new Error('Redis 服务器拒绝连接');
          }
          if (options.total_retry_time > 1000 * 60 * 60) {
            // 重试超过 1 小时
            return new Error('Redis 重试时间超时');
          }
          if (options.attempt > 10) {
            // 重试次数超过 10 次
            return undefined;
          }
          // 在一段时间后重新连接
          return Math.min(options.attempt * 100, 3000);
        }
      });

      client.on('error', (err) => {
        logger.error('Redis 客户端错误:', err);
      });

      client.on('connect', () => {
        logger.info('Redis 客户端已连接');
      });

      client.on('ready', () => {
        logger.info('Redis 客户端准备就绪');
      });

      client.on('end', () => {
        logger.info('Redis 连接已断开');
      });

      await client.connect();
    } else {
      logger.warn('未配置 Redis URL，将使用内存缓存');
    }
  } catch (error) {
    logger.error('Redis 连接失败:', error);
    client = null;
  }
};

// 获取 Redis 客户端
const getRedisClient = () => {
  return client;
};

// 关闭 Redis 连接
const closeRedis = async () => {
  if (client) {
    await client.quit();
    client = null;
  }
};

// 缓存工具类
class CacheManager {
  // 获取缓存
  async get(key) {
    try {
      if (client && client.isOpen) {
        const value = await client.get(key);
        return value ? JSON.parse(value) : null;
      }
      return null;
    } catch (error) {
      logger.error(`获取缓存失败 [${key}]:`, error);
      return null;
    }
  }

  // 设置缓存
  async set(key, value, expiry = 3600) {
    try {
      if (client && client.isOpen) {
        await client.setEx(key, expiry, JSON.stringify(value));
        return true;
      }
      return false;
    } catch (error) {
      logger.error(`设置缓存失败 [${key}]:`, error);
      return false;
    }
  }

  // 删除缓存
  async del(key) {
    try {
      if (client && client.isOpen) {
        await client.del(key);
        return true;
      }
      return false;
    } catch (error) {
      logger.error(`删除缓存失败 [${key}]:`, error);
      return false;
    }
  }

  // 检查缓存是否存在
  async exists(key) {
    try {
      if (client && client.isOpen) {
        const result = await client.exists(key);
        return result === 1;
      }
      return false;
    } catch (error) {
      logger.error(`检查缓存存在性失败 [${key}]:`, error);
      return false;
    }
  }

  // 设置过期时间
  async expire(key, seconds) {
    try {
      if (client && client.isOpen) {
        await client.expire(key, seconds);
        return true;
      }
      return false;
    } catch (error) {
      logger.error(`设置缓存过期时间失败 [${key}]:`, error);
      return false;
    }
  }

  // 批量删除缓存 (根据模式)
  async delPattern(pattern) {
    try {
      if (client && client.isOpen) {
        const keys = await client.keys(pattern);
        if (keys.length > 0) {
          await client.del(keys);
        }
        return keys.length;
      }
      return 0;
    } catch (error) {
      logger.error(`批量删除缓存失败 [${pattern}]:`, error);
      return 0;
    }
  }

  // 获取所有匹配的键
  async keys(pattern) {
    try {
      if (client && client.isOpen) {
        return await client.keys(pattern);
      }
      return [];
    } catch (error) {
      logger.error(`获取匹配键失败 [${pattern}]:`, error);
      return [];
    }
  }
}

// 缓存键名常量
const CacheKeys = {
  // 用户相关
  USER_TOKEN: (userId) => `user:token:${userId}`,
  USER_INFO: (userId) => `user:info:${userId}`,
  USER_PERMISSIONS: (userId) => `user:permissions:${userId}`,

  // 产品相关
  PRODUCT_INFO: (productId) => `product:info:${productId}`,
  PRODUCT_LIST: (category, page) => `product:list:${category}:${page}`,
  HOT_PRODUCTS: 'product:hot',
  PRODUCT_CATEGORIES: 'product:categories',

  // 订单相关
  ORDER_INFO: (orderId) => `order:info:${orderId}`,
  USER_ORDERS: (userId, page) => `user:orders:${userId}:${page}`,

  // 系统配置
  SYSTEM_CONFIG: 'system:config',
  API_RATE_LIMIT: (ip) => `rate:limit:${ip}`,

  // 统计数据
  DASHBOARD_STATS: 'dashboard:stats',
  SALES_CHART: 'dashboard:sales_chart',
  CATEGORY_CHART: 'dashboard:category_chart'
};

// 缓存过期时间常量 (秒)
const CacheExpiry = {
  USER_TOKEN: 7 * 24 * 3600,      // 7天
  USER_INFO: 2 * 3600,            // 2小时
  PRODUCT_INFO: 1 * 3600,         // 1小时
  PRODUCT_LIST: 30 * 60,          // 30分钟
  HOT_PRODUCTS: 15 * 60,          // 15分钟
  ORDER_INFO: 1 * 3600,           // 1小时
  DASHBOARD_STATS: 5 * 60,        // 5分钟
  API_RATE_LIMIT: 60,             // 1分钟
  SYSTEM_CONFIG: 24 * 3600        // 24小时
};

const cacheManager = new CacheManager();

module.exports = {
  connectRedis,
  getRedisClient,
  closeRedis,
  cache: cacheManager,
  CacheKeys,
  CacheExpiry
};