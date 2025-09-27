// 🔒 管理员权限验证中间件
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const logger = require('../utils/logger');

const adminAuth = async (req, res, next) => {
  try {
    // 先进行基础的用户认证
    const token = req.header('Authorization')?.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json({
        success: false,
        message: '访问令牌缺失',
        code: 'TOKEN_MISSING'
      });
    }

    // 验证JWT令牌
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 查找用户并检查权限
    const user = await User.findById(decoded.id).select('+role +permissions');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: '用户不存在',
        code: 'USER_NOT_FOUND'
      });
    }

    // 检查用户是否被禁用
    if (user.status === 'disabled') {
      return res.status(403).json({
        success: false,
        message: '账户已被禁用',
        code: 'ACCOUNT_DISABLED'
      });
    }

    // 检查管理员权限
    if (user.role !== 'admin' && user.role !== 'super_admin') {
      logger.warn(`非管理员用户尝试访问管理接口: ${user.openid} - ${req.originalUrl}`);
      return res.status(403).json({
        success: false,
        message: '权限不足，需要管理员权限',
        code: 'INSUFFICIENT_PERMISSIONS'
      });
    }

    // 将用户信息添加到请求对象
    req.user = user;
    req.userRole = user.role;
    req.userPermissions = user.permissions || [];

    // 记录管理员操作日志
    if (req.method !== 'GET') {
      logger.info(`管理员操作: ${user.openid} ${req.method} ${req.originalUrl}`, {
        userId: user._id,
        role: user.role,
        ip: req.ip,
        userAgent: req.get('User-Agent')
      });
    }

    next();

  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: '访问令牌无效',
        code: 'INVALID_TOKEN'
      });
    }

    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: '访问令牌已过期',
        code: 'TOKEN_EXPIRED'
      });
    }

    logger.error('管理员权限验证失败:', error);
    return res.status(500).json({
      success: false,
      message: '权限验证失败',
      code: 'AUTH_ERROR'
    });
  }
};

// 检查特定权限的中间件工厂函数
const checkPermission = (permission) => {
  return (req, res, next) => {
    // 超级管理员拥有所有权限
    if (req.userRole === 'super_admin') {
      return next();
    }

    // 检查用户是否有特定权限
    if (!req.userPermissions.includes(permission)) {
      logger.warn(`用户权限不足: ${req.user.openid} 需要权限: ${permission}`);
      return res.status(403).json({
        success: false,
        message: `权限不足，需要${permission}权限`,
        code: 'PERMISSION_DENIED'
      });
    }

    next();
  };
};

// 超级管理员权限中间件
const superAdminAuth = (req, res, next) => {
  if (req.userRole !== 'super_admin') {
    logger.warn(`非超级管理员尝试访问超级权限接口: ${req.user.openid} - ${req.originalUrl}`);
    return res.status(403).json({
      success: false,
      message: '权限不足，需要超级管理员权限',
      code: 'SUPER_ADMIN_REQUIRED'
    });
  }
  next();
};

module.exports = adminAuth;
module.exports.checkPermission = checkPermission;
module.exports.superAdminAuth = superAdminAuth;