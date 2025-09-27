// 🔐 认证中间件
const jwt = require('jsonwebtoken');
const { AppError, catchAsync } = require('./errorHandler');
const User = require('../models/User');
const { cache, CacheKeys, CacheExpiry } = require('../utils/redis');
const logger = require('../utils/logger');

// JWT token 验证中间件
const authenticate = catchAsync(async (req, res, next) => {
  // 1. 获取 token
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  } else if (req.headers['x-access-token']) {
    token = req.headers['x-access-token'];
  }

  if (!token) {
    return next(new AppError('缺少认证token，请先登录', 401, 'TOKEN_MISSING'));
  }

  try {
    // 2. 验证 token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 3. 检查 token 是否在缓存中 (用于实现登出功能)
    const cacheKey = CacheKeys.USER_TOKEN(decoded.userId);
    const cachedToken = await cache.get(cacheKey);

    if (!cachedToken || cachedToken !== token) {
      return next(new AppError('Token已失效，请重新登录', 401, 'TOKEN_INVALID'));
    }

    // 4. 检查用户是否仍然存在
    let user = await cache.get(CacheKeys.USER_INFO(decoded.userId));

    if (!user) {
      user = await User.findById(decoded.userId).select('+status');
      if (!user) {
        return next(new AppError('Token对应的用户不存在', 401, 'USER_NOT_FOUND'));
      }

      // 缓存用户信息
      await cache.set(CacheKeys.USER_INFO(decoded.userId), user, CacheExpiry.USER_INFO);
    }

    // 5. 检查用户状态
    if (user.status !== 'active') {
      return next(new AppError('用户账户已被禁用', 401, 'USER_DISABLED'));
    }

    // 6. 检查 token 是否过期 (额外检查)
    if (decoded.exp * 1000 < Date.now()) {
      return next(new AppError('Token已过期，请重新登录', 401, 'TOKEN_EXPIRED'));
    }

    // 7. 将用户信息添加到请求对象
    req.user = {
      id: user._id,
      userId: user._id,
      openid: user.openid,
      nickname: user.nickname,
      memberLevel: user.memberLevel,
      status: user.status,
      role: decoded.role || 'user'
    };

    // 8. 记录用户活动 (异步，不影响响应速度)
    setImmediate(async () => {
      try {
        await User.findByIdAndUpdate(
          user._id,
          {
            lastLoginAt: new Date(),
            lastLoginIP: req.ip
          },
          { validateBeforeSave: false }
        );
      } catch (error) {
        logger.error('更新用户最后登录信息失败:', error);
      }
    });

    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return next(new AppError('无效的token', 401, 'TOKEN_INVALID'));
    } else if (error.name === 'TokenExpiredError') {
      return next(new AppError('Token已过期，请重新登录', 401, 'TOKEN_EXPIRED'));
    }
    return next(new AppError('Token验证失败', 401, 'TOKEN_VERIFICATION_FAILED'));
  }
});

// 可选认证中间件 (不强制登录，但如果有token则验证)
const optionalAuthenticate = catchAsync(async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return next(); // 没有token，继续处理
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId).select('+status');

    if (user && user.status === 'active') {
      req.user = {
        id: user._id,
        userId: user._id,
        openid: user.openid,
        nickname: user.nickname,
        memberLevel: user.memberLevel,
        status: user.status,
        role: decoded.role || 'user'
      };
    }
  } catch (error) {
    // Token 无效，忽略错误，继续处理
    logger.warn('可选认证失败:', error.message);
  }

  next();
});

// 权限检查中间件
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new AppError('请先登录', 401, 'AUTHENTICATION_REQUIRED'));
    }

    if (!roles.includes(req.user.role)) {
      return next(new AppError('权限不足', 403, 'INSUFFICIENT_PERMISSIONS'));
    }

    next();
  };
};

// 会员身份检查中间件
const requireMember = catchAsync(async (req, res, next) => {
  if (!req.user) {
    return next(new AppError('请先登录', 401, 'AUTHENTICATION_REQUIRED'));
  }

  const user = await User.findById(req.user.userId);
  if (!user || !user.isMember()) {
    return next(new AppError('此功能仅限会员使用', 403, 'MEMBER_REQUIRED'));
  }

  next();
});

// 管理员权限检查
const requireAdmin = authorize('admin', 'super_admin');

// 超级管理员权限检查
const requireSuperAdmin = authorize('super_admin');

// 用户状态检查中间件
const checkUserStatus = catchAsync(async (req, res, next) => {
  if (!req.user) {
    return next(new AppError('请先登录', 401, 'AUTHENTICATION_REQUIRED'));
  }

  const user = await User.findById(req.user.userId).select('+status');
  if (!user) {
    return next(new AppError('用户不存在', 404, 'USER_NOT_FOUND'));
  }

  if (user.status !== 'active') {
    return next(new AppError('账户已被禁用，请联系客服', 403, 'ACCOUNT_DISABLED'));
  }

  // 更新用户信息到请求对象
  req.user.status = user.status;
  req.user.memberLevel = user.memberLevel;

  next();
});

// 限制用户操作频率 (防刷)
const rateLimitUser = (maxRequests = 10, windowMs = 60000) => {
  const userRequests = new Map();

  return (req, res, next) => {
    if (!req.user) {
      return next();
    }

    const userId = req.user.userId;
    const now = Date.now();
    const windowStart = now - windowMs;

    // 获取用户请求记录
    let requests = userRequests.get(userId) || [];

    // 清除过期请求
    requests = requests.filter(timestamp => timestamp > windowStart);

    // 检查是否超过限制
    if (requests.length >= maxRequests) {
      return next(new AppError('操作过于频繁，请稍后再试', 429, 'TOO_MANY_REQUESTS'));
    }

    // 记录当前请求
    requests.push(now);
    userRequests.set(userId, requests);

    // 定期清理过期数据
    if (Math.random() < 0.01) { // 1% 概率清理
      for (const [key, value] of userRequests.entries()) {
        const filtered = value.filter(timestamp => timestamp > windowStart);
        if (filtered.length === 0) {
          userRequests.delete(key);
        } else {
          userRequests.set(key, filtered);
        }
      }
    }

    next();
  };
};

// 生成 JWT token
const generateToken = (payload, expiresIn = null) => {
  const options = {};
  if (expiresIn) {
    options.expiresIn = expiresIn;
  } else {
    options.expiresIn = process.env.JWT_EXPIRES_IN || '7d';
  }

  return jwt.sign(payload, process.env.JWT_SECRET, options);
};

// 验证 token (不通过中间件)
const verifyToken = (token) => {
  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    return null;
  }
};

// 登出用户 (删除缓存中的token)
const logoutUser = async (userId) => {
  try {
    const cacheKey = CacheKeys.USER_TOKEN(userId);
    await cache.del(cacheKey);
    await cache.del(CacheKeys.USER_INFO(userId));
    return true;
  } catch (error) {
    logger.error('登出用户失败:', error);
    return false;
  }
};

// 刷新用户缓存
const refreshUserCache = async (userId) => {
  try {
    const user = await User.findById(userId);
    if (user) {
      await cache.set(CacheKeys.USER_INFO(userId), user, CacheExpiry.USER_INFO);
    }
    return user;
  } catch (error) {
    logger.error('刷新用户缓存失败:', error);
    return null;
  }
};

module.exports = {
  authenticate,
  optionalAuthenticate,
  authorize,
  requireMember,
  requireAdmin,
  requireSuperAdmin,
  checkUserStatus,
  rateLimitUser,
  generateToken,
  verifyToken,
  logoutUser,
  refreshUserCache
};