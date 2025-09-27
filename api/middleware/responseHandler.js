// 📋 统一响应格式中间件
const logger = require('../utils/logger');

// 成功响应格式化
const sendSuccess = (res, data = null, message = '操作成功', code = null) => {
  const response = {
    success: true,
    timestamp: new Date().toISOString(),
    message,
    ...(code && { code }),
    ...(data && { data })
  };

  return res.json(response);
};

// 分页响应格式化
const sendPaginated = (res, data, pagination, message = '获取成功') => {
  const response = {
    success: true,
    timestamp: new Date().toISOString(),
    message,
    data,
    pagination: {
      current: pagination.current || 1,
      pageSize: pagination.pageSize || 20,
      total: pagination.total || 0,
      totalPages: Math.ceil((pagination.total || 0) / (pagination.pageSize || 20)),
      hasNext: pagination.current < Math.ceil((pagination.total || 0) / (pagination.pageSize || 20)),
      hasPrev: pagination.current > 1
    }
  };

  return res.json(response);
};

// 错误响应格式化
const sendError = (res, message = '操作失败', statusCode = 400, code = null, details = null) => {
  const response = {
    success: false,
    timestamp: new Date().toISOString(),
    message,
    ...(code && { code }),
    ...(details && { details })
  };

  return res.status(statusCode).json(response);
};

// 数据创建响应
const sendCreated = (res, data, message = '创建成功') => {
  return res.status(201).json({
    success: true,
    timestamp: new Date().toISOString(),
    message,
    data
  });
};

// 无内容响应
const sendNoContent = (res, message = '操作成功') => {
  return res.status(204).json({
    success: true,
    timestamp: new Date().toISOString(),
    message
  });
};

// 响应处理中间件
const responseHandler = (req, res, next) => {
  // 绑定响应方法到 res 对象
  res.success = (data, message, code) => sendSuccess(res, data, message, code);
  res.paginated = (data, pagination, message) => sendPaginated(res, data, pagination, message);
  res.error = (message, statusCode, code, details) => sendError(res, message, statusCode, code, details);
  res.created = (data, message) => sendCreated(res, data, message);
  res.noContent = (message) => sendNoContent(res, message);

  // 记录请求日志
  const startTime = Date.now();

  // 监听响应完成
  res.on('finish', () => {
    const duration = Date.now() - startTime;
    const logLevel = res.statusCode >= 400 ? 'warn' : 'info';

    logger[logLevel](`${req.method} ${req.originalUrl} - ${res.statusCode} - ${duration}ms`, {
      ip: req.ip,
      userAgent: req.get('User-Agent'),
      userId: req.user?.userId || 'anonymous',
      requestId: req.headers['x-request-id'] || 'unknown'
    });
  });

  next();
};

module.exports = responseHandler;