// 🔐 微信小程序认证中间件
const jwt = require('jsonwebtoken');
const axios = require('axios');
const User = require('../models/User');
const logger = require('../utils/logger');
const redis = require('../utils/redis');

// 微信小程序配置
const WECHAT_CONFIG = {
  appId: process.env.WECHAT_APP_ID,
  appSecret: process.env.WECHAT_APP_SECRET,
  apiUrl: 'https://api.weixin.qq.com/sns/jscode2session'
};

// 微信登录认证
const wechatLogin = async (req, res, next) => {
  try {
    const { code, userInfo } = req.body;

    if (!code) {
      return res.status(400).json({
        success: false,
        message: '缺少微信授权码',
        code: 'MISSING_WECHAT_CODE'
      });
    }

    // 向微信服务器验证code
    const wechatResponse = await axios.get(WECHAT_CONFIG.apiUrl, {
      params: {
        appid: WECHAT_CONFIG.appId,
        secret: WECHAT_CONFIG.appSecret,
        js_code: code,
        grant_type: 'authorization_code'
      }
    });

    const { openid, session_key, unionid, errcode, errmsg } = wechatResponse.data;

    if (errcode) {
      logger.error('微信登录失败:', { errcode, errmsg });
      return res.status(400).json({
        success: false,
        message: `微信登录失败: ${errmsg}`,
        code: 'WECHAT_AUTH_FAILED'
      });
    }

    if (!openid) {
      return res.status(400).json({
        success: false,
        message: '获取微信用户信息失败',
        code: 'WECHAT_OPENID_MISSING'
      });
    }

    // 查找或创建用户
    let user = await User.findOne({ openid });

    if (!user) {
      // 创建新用户
      user = new User({
        openid,
        unionid,
        sessionKey: session_key,
        nickname: userInfo?.nickName || `用户${openid.slice(-6)}`,
        avatar: userInfo?.avatarUrl || '',
        gender: userInfo?.gender || 0,
        country: userInfo?.country || '',
        province: userInfo?.province || '',
        city: userInfo?.city || '',
        language: userInfo?.language || 'zh_CN',
        registerTime: new Date(),
        lastLoginTime: new Date(),
        status: 'active'
      });

      await user.save();

      logger.info('新用户注册:', {
        userId: user._id,
        openid: user.openid,
        nickname: user.nickname
      });
    } else {
      // 更新现有用户信息
      const updateData = {
        sessionKey: session_key,
        lastLoginTime: new Date()
      };

      // 如果提供了用户信息，更新用户资料
      if (userInfo) {
        if (userInfo.nickName) updateData.nickname = userInfo.nickName;
        if (userInfo.avatarUrl) updateData.avatar = userInfo.avatarUrl;
        if (userInfo.gender !== undefined) updateData.gender = userInfo.gender;
        if (userInfo.country) updateData.country = userInfo.country;
        if (userInfo.province) updateData.province = userInfo.province;
        if (userInfo.city) updateData.city = userInfo.city;
        if (userInfo.language) updateData.language = userInfo.language;
      }

      await User.findByIdAndUpdate(user._id, updateData);

      logger.info('用户登录:', {
        userId: user._id,
        openid: user.openid,
        nickname: user.nickname
      });
    }

    // 生成JWT token
    const token = jwt.sign(
      {
        id: user._id,
        openid: user.openid,
        type: 'user'
      },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    // 缓存session_key用于解密数据
    const sessionCacheKey = `session:${user._id}`;
    await redis.set(sessionCacheKey, session_key, 7 * 24 * 60 * 60); // 7天过期

    // 返回登录结果
    req.user = user;
    req.token = token;
    req.isNewUser = !user.lastLoginTime || user.registerTime.getTime() === user.lastLoginTime.getTime();

    next();

  } catch (error) {
    logger.error('微信登录认证失败:', error);
    return res.status(500).json({
      success: false,
      message: '微信登录认证失败',
      code: 'WECHAT_AUTH_ERROR'
    });
  }
};

// 标准JWT认证中间件
const auth = async (req, res, next) => {
  try {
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

    // 查找用户
    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: '用户不存在',
        code: 'USER_NOT_FOUND'
      });
    }

    // 检查用户状态
    if (user.status !== 'active') {
      return res.status(403).json({
        success: false,
        message: '账户已被禁用',
        code: 'ACCOUNT_DISABLED'
      });
    }

    // 更新最后活跃时间
    await User.findByIdAndUpdate(user._id, {
      lastActiveTime: new Date()
    });

    req.user = user;
    req.userId = user._id;
    req.openid = user.openid;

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

    logger.error('用户认证失败:', error);
    return res.status(500).json({
      success: false,
      message: '认证失败',
      code: 'AUTH_ERROR'
    });
  }
};

// 可选认证中间件（不强制要求登录）
const optionalAuth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');

    if (!token) {
      req.user = null;
      req.userId = null;
      return next();
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);

    if (user && user.status === 'active') {
      req.user = user;
      req.userId = user._id;
      req.openid = user.openid;

      // 更新最后活跃时间
      await User.findByIdAndUpdate(user._id, {
        lastActiveTime: new Date()
      });
    } else {
      req.user = null;
      req.userId = null;
    }

    next();

  } catch (error) {
    // 可选认证失败时不返回错误，继续执行
    req.user = null;
    req.userId = null;
    next();
  }
};

// 微信数据解密中间件
const decryptWechatData = async (req, res, next) => {
  try {
    const { encryptedData, iv } = req.body;

    if (!encryptedData || !iv) {
      return res.status(400).json({
        success: false,
        message: '缺少加密数据或初始向量',
        code: 'MISSING_ENCRYPTED_DATA'
      });
    }

    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: '用户未认证',
        code: 'USER_NOT_AUTHENTICATED'
      });
    }

    // 获取session_key
    const sessionCacheKey = `session:${req.user._id}`;
    const sessionKey = await redis.get(sessionCacheKey);

    if (!sessionKey) {
      return res.status(401).json({
        success: false,
        message: '会话已过期，请重新登录',
        code: 'SESSION_EXPIRED'
      });
    }

    // 解密数据
    const crypto = require('crypto');
    const decipher = crypto.createDecipheriv('aes-128-cbc', Buffer.from(sessionKey, 'base64'), Buffer.from(iv, 'base64'));
    decipher.setAutoPadding(true);

    let decrypted = decipher.update(encryptedData, 'base64', 'utf8');
    decrypted += decipher.final('utf8');

    const decryptedData = JSON.parse(decrypted);

    // 验证水印
    if (decryptedData.watermark && decryptedData.watermark.appid !== WECHAT_CONFIG.appId) {
      return res.status(400).json({
        success: false,
        message: '数据来源验证失败',
        code: 'INVALID_WATERMARK'
      });
    }

    req.decryptedData = decryptedData;
    next();

  } catch (error) {
    logger.error('微信数据解密失败:', error);
    return res.status(400).json({
      success: false,
      message: '数据解密失败',
      code: 'DECRYPT_FAILED'
    });
  }
};

// 会员等级检查中间件
const requireMemberLevel = (requiredLevel) => {
  const levelOrder = ['bronze', 'silver', 'gold', 'platinum', 'diamond'];

  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: '用户未认证',
        code: 'USER_NOT_AUTHENTICATED'
      });
    }

    const userLevelIndex = levelOrder.indexOf(req.user.memberLevel);
    const requiredLevelIndex = levelOrder.indexOf(requiredLevel);

    if (userLevelIndex < requiredLevelIndex) {
      return res.status(403).json({
        success: false,
        message: `需要${requiredLevel}或更高等级会员`,
        code: 'INSUFFICIENT_MEMBER_LEVEL'
      });
    }

    next();
  };
};

// 检查用户余额中间件
const checkBalance = (requiredAmount) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: '用户未认证',
        code: 'USER_NOT_AUTHENTICATED'
      });
    }

    if (req.user.balance < requiredAmount) {
      return res.status(400).json({
        success: false,
        message: '余额不足',
        code: 'INSUFFICIENT_BALANCE',
        data: {
          currentBalance: req.user.balance,
          requiredAmount: requiredAmount
        }
      });
    }

    next();
  };
};

module.exports = {
  wechatLogin,
  auth,
  optionalAuth,
  decryptWechatData,
  requireMemberLevel,
  checkBalance
};