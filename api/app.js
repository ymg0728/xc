// 🚀 正式电商后端API主应用
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const morgan = require('morgan');
const compression = require('compression');
const path = require('path');
require('dotenv').config();

// 导入自定义中间件和工具
const logger = require('./utils/logger');
const { connectRedis } = require('./utils/redis');
const { errorHandler } = require('./middleware/errorHandler');
const responseHandler = require('./middleware/responseHandler');

const app = express();

// 🛡️ 安全中间件
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"]
    }
  }
}));

// 🗜️ 压缩响应
app.use(compression());

// 📊 请求日志
if (process.env.NODE_ENV === 'production') {
  app.use(morgan('combined', { stream: { write: message => logger.info(message.trim()) } }));
} else {
  app.use(morgan('dev'));
}

// 🚦 请求限制
const limiter = rateLimit({
  windowMs: (process.env.RATE_LIMIT_WINDOW || 15) * 60 * 1000, // 默认15分钟
  max: process.env.RATE_LIMIT_MAX || 100, // 默认100次请求
  message: {
    success: false,
    message: '请求过于频繁，请稍后再试',
    code: 'RATE_LIMIT_EXCEEDED'
  },
  standardHeaders: true,
  legacyHeaders: false
});
app.use('/api', limiter);

// 🌐 CORS 配置
const corsOptions = {
  origin: function (origin, callback) {
    // 允许的域名列表
    const allowedOrigins = [
      'http://localhost:3000',
      'https://yourdomain.com',
      // 微信小程序不会发送 origin，所以允许 undefined
      undefined
    ];

    if (allowedOrigins.indexOf(origin) !== -1 || !origin) {
      callback(null, true);
    } else {
      callback(new Error('CORS 策略不允许此来源'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
};
app.use(cors(corsOptions));

// 📦 请求解析中间件
app.use(express.json({
  limit: process.env.UPLOAD_LIMIT || '10mb',
  verify: (req, res, buf) => {
    // 保存原始请求体，用于微信支付回调验证
    req.rawBody = buf;
  }
}));
app.use(express.urlencoded({ extended: true, limit: process.env.UPLOAD_LIMIT || '10mb' }));

// 📁 静态文件服务
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// 🔄 响应格式化中间件
app.use(responseHandler);

// 🗃️ 数据库连接
const connectDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    logger.info('✅ MongoDB 连接成功');
  } catch (error) {
    logger.error('❌ MongoDB 连接失败:', error);
    process.exit(1);
  }
};

// 🔴 Redis 连接
const initializeRedis = async () => {
  try {
    await connectRedis();
    logger.info('✅ Redis 连接成功');
  } catch (error) {
    logger.warn('⚠️ Redis 连接失败，将使用内存缓存:', error.message);
  }
};

// 🛣️ API 路由配置
app.use('/api/auth', require('./routes/auth'));
app.use('/api/products', require('./routes/products'));
app.use('/api/product-variants', require('./routes/productVariants'));
app.use('/api/users', require('./routes/users'));
app.use('/api/cart', require('./routes/cart'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api/member', require('./routes/member'));
app.use('/api/coupons', require('./routes/coupons'));
app.use('/api/balance', require('./routes/balance'));
app.use('/api/bank-cards', require('./routes/bankCards'));
app.use('/api/upload', require('./routes/upload'));
app.use('/api/reviews', require('./routes/reviews'));
app.use('/api/config', require('./routes/config'));
app.use('/api/payment', require('./routes/payment'));

// 管理后台路由
app.use('/api/admin', require('./routes/admin'));

// 前台内容同步路由
app.use('/api/frontend-sync', require('./routes/frontendSync'));

// 数据统计分析路由
app.use('/api/analytics', require('./routes/analytics'));

// 版本管理路由
app.use('/api/version', require('./routes/version'));

// 数据库恢复出厂设置路由
app.use('/api/factory-reset', require('./routes/factoryReset'));

// 🏠 根路径
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: '🚀 正式电商后端API',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV,
    documentation: '/api/docs'
  });
});

// 💓 健康检查
app.get('/health', async (req, res) => {
  const health = {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    version: '1.0.0',
    environment: process.env.NODE_ENV,
    services: {
      database: 'unknown',
      redis: 'unknown'
    }
  };

  // 检查数据库连接
  try {
    if (mongoose.connection.readyState === 1) {
      health.services.database = 'connected';
    } else {
      health.services.database = 'disconnected';
    }
  } catch (error) {
    health.services.database = 'error';
  }

  // 检查 Redis 连接
  try {
    const { getRedisClient } = require('./utils/redis');
    const redis = getRedisClient();
    if (redis && redis.isOpen) {
      health.services.redis = 'connected';
    } else {
      health.services.redis = 'disconnected';
    }
  } catch (error) {
    health.services.redis = 'error';
  }

  // 根据服务状态确定整体健康状态
  const allServicesHealthy = Object.values(health.services).every(
    status => status === 'connected'
  );

  if (!allServicesHealthy) {
    health.status = 'degraded';
    return res.status(503).json(health);
  }

  res.json(health);
});

// 📚 API 文档 (简单版本)
app.get('/api/docs', (req, res) => {
  res.json({
    success: true,
    message: '正式电商API文档',
    version: '1.0.0',
    endpoints: {
      auth: {
        'POST /api/auth/wx-login': '微信小程序登录',
        'POST /api/auth/refresh': '刷新token'
      },
      users: {
        'GET /api/users/profile': '获取用户信息',
        'PUT /api/users/profile': '更新用户信息',
        'POST /api/users/address': '添加收货地址'
      },
      products: {
        'GET /api/products': '获取产品列表',
        'GET /api/products/:id': '获取产品详情',
        'GET /api/products/hot': '获取热门产品'
      },
      orders: {
        'POST /api/orders': '创建订单',
        'GET /api/orders': '获取订单列表',
        'GET /api/orders/:id': '获取订单详情'
      },
      admin: {
        'GET /api/admin/dashboard': '管理后台仪表板',
        'GET /api/admin/products': '管理产品',
        'GET /api/admin/orders': '管理订单'
      }
    }
  });
});

// 🚫 404 处理
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: `接口 ${req.originalUrl} 不存在`,
    code: 'ENDPOINT_NOT_FOUND'
  });
});

// 🚨 全局错误处理
app.use(errorHandler);

// 🔄 优雅关闭
process.on('SIGTERM', async () => {
  logger.info('收到 SIGTERM 信号，开始优雅关闭...');

  // 关闭数据库连接
  await mongoose.connection.close();

  // 关闭 Redis 连接
  try {
    const { closeRedis } = require('./utils/redis');
    await closeRedis();
  } catch (error) {
    logger.error('关闭 Redis 连接失败:', error);
  }

  logger.info('✅ 应用已优雅关闭');
  process.exit(0);
});

// 🚀 启动服务器
const startServer = async () => {
  try {
    // 初始化数据库连接
    await connectDatabase();

    // 初始化 Redis 连接
    await initializeRedis();

    const PORT = process.env.PORT || 3000;
    const server = app.listen(PORT, () => {
      logger.info(`🚀 服务器运行在 http://localhost:${PORT}`);
      logger.info(`📚 API文档: http://localhost:${PORT}/api/docs`);
      logger.info(`💓 健康检查: http://localhost:${PORT}/health`);
      logger.info(`🌍 环境: ${process.env.NODE_ENV}`);
    });

    // 优雅关闭处理
    process.on('SIGTERM', () => {
      logger.info('收到 SIGTERM，关闭服务器...');
      server.close(() => {
        logger.info('✅ HTTP 服务器已关闭');
      });
    });

  } catch (error) {
    logger.error('❌ 服务器启动失败:', error);
    process.exit(1);
  }
};

// 如果直接运行此文件，则启动服务器
if (require.main === module) {
  startServer();
}

module.exports = app;