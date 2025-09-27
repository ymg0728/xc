// 🚨 全局错误处理中间件
const logger = require('../utils/logger');

// 错误类型定义
class AppError extends Error {
  constructor(message, statusCode, code = null) {
    super(message);
    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    this.isOperational = true;
    this.code = code;

    Error.captureStackTrace(this, this.constructor);
  }
}

// 处理 Mongoose 验证错误
const handleValidationError = (err) => {
  const errors = Object.values(err.errors).map(val => val.message);
  const message = `数据验证失败: ${errors.join('. ')}`;
  return new AppError(message, 400, 'VALIDATION_ERROR');
};

// 处理 Mongoose 重复键错误
const handleDuplicateFieldsError = (err) => {
  const field = Object.keys(err.keyValue)[0];
  const value = err.keyValue[field];
  const message = `${field} '${value}' 已存在，请使用其他值`;
  return new AppError(message, 400, 'DUPLICATE_FIELD');
};

// 处理 Mongoose Cast 错误
const handleCastError = (err) => {
  const message = `无效的 ${err.path}: ${err.value}`;
  return new AppError(message, 400, 'INVALID_ID');
};

// 处理 JWT 错误
const handleJWTError = () => {
  return new AppError('Token 无效，请重新登录', 401, 'INVALID_TOKEN');
};

// 处理 JWT 过期错误
const handleJWTExpiredError = () => {
  return new AppError('Token 已过期，请重新登录', 401, 'TOKEN_EXPIRED');
};

// 发送开发环境错误
const sendErrorDev = (err, res) => {
  res.status(err.statusCode).json({
    success: false,
    error: err,
    message: err.message,
    code: err.code,
    stack: err.stack
  });
};

// 发送生产环境错误
const sendErrorProd = (err, res) => {
  // 操作性错误：发送消息给客户端
  if (err.isOperational) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      code: err.code
    });
  } else {
    // 编程错误：不泄露错误详情
    logger.error('系统错误:', err);

    res.status(500).json({
      success: false,
      message: '服务器内部错误',
      code: 'INTERNAL_SERVER_ERROR'
    });
  }
};

// 全局错误处理中间件
const errorHandler = (err, req, res, next) => {
  // 复制错误对象
  let error = { ...err };
  error.message = err.message;

  // 记录错误日志
  logger.error(`错误 ${req.method} ${req.originalUrl} - ${err.message}`, {
    ip: req.ip,
    userAgent: req.get('User-Agent'),
    stack: err.stack
  });

  // Mongoose 验证错误
  if (err.name === 'ValidationError') {
    error = handleValidationError(error);
  }

  // Mongoose 重复键错误
  if (err.code === 11000) {
    error = handleDuplicateFieldsError(error);
  }

  // Mongoose Cast 错误
  if (err.name === 'CastError') {
    error = handleCastError(error);
  }

  // JWT 错误
  if (err.name === 'JsonWebTokenError') {
    error = handleJWTError();
  }

  // JWT 过期错误
  if (err.name === 'TokenExpiredError') {
    error = handleJWTExpiredError();
  }

  // 设置默认错误状态码
  error.statusCode = error.statusCode || 500;

  // 根据环境发送错误响应
  if (process.env.NODE_ENV === 'development') {
    sendErrorDev(error, res);
  } else {
    sendErrorProd(error, res);
  }
};

// 异步错误捕获包装器
const catchAsync = (fn) => {
  return (req, res, next) => {
    fn(req, res, next).catch(next);
  };
};

// 404 错误处理
const notFound = (req, res, next) => {
  const err = new AppError(`接口 ${req.originalUrl} 不存在`, 404, 'NOT_FOUND');
  next(err);
};

module.exports = {
  AppError,
  errorHandler,
  catchAsync,
  notFound
};