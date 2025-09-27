// 🔐 认证路由 - 对应前台authManager的所有需求
const express = require('express');
const authController = require('../controllers/authController');
const { authenticate, rateLimitUser } = require('../middleware/auth');
const { AppError } = require('../middleware/errorHandler');

const router = express.Router();

/**
 * 🎯 微信小程序登录
 * 对应前台: authManager.wechatLogin()
 * 请求数据: { code, userInfo?, encryptedData?, iv? }
 * 返回数据: { token, user, memberConfig }
 */
router.post('/wx-login', rateLimitUser(5, 60000), authController.wxLogin);

/**
 * 🔄 刷新Token
 * 对应前台: token过期时自动调用
 * 请求数据: { token }
 * 返回数据: { token, user }
 */
router.post('/refresh-token', rateLimitUser(10, 60000), authController.refreshToken);

/**
 * 🚪 用户登出
 * 对应前台: logout操作
 * 需要认证: 是
 */
router.post('/logout', authenticate, authController.logout);

/**
 * ✅ 验证登录状态
 * 对应前台: 检查登录状态
 * 需要认证: 是
 */
router.get('/verify', authenticate, authController.verifyAuth);

/**
 * 📱 获取微信手机号
 * 对应前台: 手机号授权后调用
 * 请求数据: { code }
 * 需要认证: 是
 */
router.post('/get-phone', authenticate, rateLimitUser(3, 60000), authController.getWechatPhone);

/**
 * 🏆 获取会员配置
 * 对应前台: getMemberConfig()
 * 公开接口，无需认证
 */
router.get('/member-config', authController.getMemberConfigAPI);

// 错误处理中间件
router.use((err, req, res, next) => {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      code: err.code
    });
  } else {
    next(err);
  }
});

module.exports = router;