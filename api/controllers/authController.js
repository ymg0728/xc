// 🔐 认证控制器 - 基于前台authManager需求设计
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { AppError, catchAsync } = require('../middleware/errorHandler');
const wechatService = require('../services/wechatService');
const { generateToken, logoutUser } = require('../middleware/auth');
const { cache, CacheKeys, CacheExpiry } = require('../utils/redis');
const logger = require('../utils/logger');

class AuthController {
  /**
   * 🎯 微信小程序登录 - 对应前台 authManager.wechatLogin()
   * 前台调用: POST /api/auth/wx-login
   * 前台数据: { code, userInfo, encryptedData, iv }
   */
  wxLogin = catchAsync(async (req, res) => {
    const { code, userInfo, encryptedData, iv } = req.body;

    // 1. 参数验证
    if (!code) {
      throw new AppError('缺少微信登录code', 400, 'MISSING_WX_CODE');
    }

    // 2. 向微信服务器验证code，获取openid和session_key
    const wxResult = await wechatService.code2Session(code);

    if (!wxResult.openid) {
      throw new AppError('微信登录失败，无效的code', 400, 'INVALID_WX_CODE');
    }

    // 3. 查找或创建用户
    let user = await User.findOne({ openid: wxResult.openid });

    if (!user) {
      // 创建新用户
      user = new User({
        openid: wxResult.openid,
        unionid: wxResult.unionid,
        sessionKey: wxResult.sessionKey,
        nickname: userInfo?.nickName || '微信用户',
        avatar: userInfo?.avatarUrl || '',
        gender: userInfo?.gender || 0,
        country: userInfo?.country || '',
        province: userInfo?.province || '',
        city: userInfo?.city || ''
      });

      // 新用户赠送积分
      user.memberPoints = 100;

      await user.save();
      logger.info(`新用户注册: ${user.openid}`);
    } else {
      // 更新现有用户信息
      const updateData = {
        sessionKey: wxResult.sessionKey,
        lastLoginAt: new Date(),
        lastLoginIP: req.ip,
        loginCount: (user.loginCount || 0) + 1
      };

      // 如果有新的用户信息，则更新
      if (userInfo?.nickName && userInfo.nickName !== user.nickname) {
        updateData.nickname = userInfo.nickName;
      }
      if (userInfo?.avatarUrl && userInfo.avatarUrl !== user.avatar) {
        updateData.avatar = userInfo.avatarUrl;
      }

      await User.findByIdAndUpdate(user._id, updateData);
      logger.info(`用户登录: ${user.openid}`);
    }

    // 4. 解密敏感数据 (如果提供)
    if (encryptedData && iv) {
      try {
        const decryptedData = await wechatService.decryptData(wxResult.openid, encryptedData, iv);

        // 更新解密后的用户信息
        await User.findByIdAndUpdate(user._id, {
          phone: decryptedData.phoneNumber,
          isPhoneVerified: true
        });
      } catch (error) {
        logger.warn('解密用户敏感数据失败:', error.message);
        // 不阻塞登录流程
      }
    }

    // 5. 生成JWT token
    const tokenPayload = {
      userId: user._id,
      openid: user.openid,
      role: 'user'
    };

    const token = generateToken(tokenPayload);

    // 6. 缓存token和用户信息
    await cache.set(CacheKeys.USER_TOKEN(user._id), token, CacheExpiry.USER_TOKEN);
    await cache.set(CacheKeys.USER_INFO(user._id), user, CacheExpiry.USER_INFO);

    // 7. 获取会员配置 (对应前台 getMemberConfig)
    const memberConfig = await this.getMemberConfig();

    // 8. 返回登录结果 (对应前台预期格式)
    res.success({
      token,
      user: {
        id: user._id,
        openid: user.openid,
        nickname: user.nickname,
        avatar: user.avatar,
        memberLevel: user.memberLevel,
        memberLevelText: user.memberLevelText,
        memberPoints: user.memberPoints,
        totalSpent: user.totalSpent,
        isMember: user.isMember(),
        profileCompleteness: user.profileCompleteness
      },
      memberConfig
    }, '登录成功');
  });

  /**
   * 🔄 刷新Token - 对应前台token过期处理
   * 前台调用: POST /api/auth/refresh-token
   */
  refreshToken = catchAsync(async (req, res) => {
    const { token } = req.body;

    if (!token) {
      throw new AppError('缺少刷新token', 400, 'MISSING_REFRESH_TOKEN');
    }

    try {
      // 验证旧token (即使过期也要能解析)
      const decoded = jwt.verify(token, process.env.JWT_SECRET, { ignoreExpiration: true });

      // 检查用户是否存在
      const user = await User.findById(decoded.userId);
      if (!user || user.status !== 'active') {
        throw new AppError('用户不存在或已被禁用', 401, 'USER_NOT_FOUND');
      }

      // 生成新token
      const newTokenPayload = {
        userId: user._id,
        openid: user.openid,
        role: decoded.role || 'user'
      };

      const newToken = generateToken(newTokenPayload);

      // 更新缓存
      await cache.set(CacheKeys.USER_TOKEN(user._id), newToken, CacheExpiry.USER_TOKEN);

      res.success({
        token: newToken,
        user: {
          id: user._id,
          openid: user.openid,
          nickname: user.nickname,
          memberLevel: user.memberLevel
        }
      }, 'Token刷新成功');

    } catch (error) {
      if (error.name === 'JsonWebTokenError') {
        throw new AppError('无效的token', 401, 'INVALID_TOKEN');
      }
      throw error;
    }
  });

  /**
   * 🚪 用户登出 - 对应前台logout功能
   * 前台调用: POST /api/auth/logout
   */
  logout = catchAsync(async (req, res) => {
    const userId = req.user.userId;

    // 清除缓存中的token和用户信息
    await logoutUser(userId);

    // 清除微信会话缓存
    if (req.user.openid) {
      await wechatService.clearUserSession(req.user.openid);
    }

    res.success(null, '登出成功');
  });

  /**
   * ✅ 验证登录状态 - 前台用于检查登录状态
   * 前台调用: GET /api/auth/verify
   */
  verifyAuth = catchAsync(async (req, res) => {
    // 如果能到达这里，说明中间件已经验证了token
    const user = await User.findById(req.user.userId);

    if (!user) {
      throw new AppError('用户不存在', 404, 'USER_NOT_FOUND');
    }

    res.success({
      user: {
        id: user._id,
        openid: user.openid,
        nickname: user.nickname,
        avatar: user.avatar,
        memberLevel: user.memberLevel,
        memberLevelText: user.memberLevelText,
        isMember: user.isMember(),
        status: user.status
      }
    }, '认证有效');
  });

  /**
   * 📱 获取微信手机号 - 对应前台手机号授权
   * 前台调用: POST /api/auth/get-phone
   */
  getWechatPhone = catchAsync(async (req, res) => {
    const { code } = req.body;
    const userId = req.user.userId;

    if (!code) {
      throw new AppError('缺少手机号授权code', 400, 'MISSING_PHONE_CODE');
    }

    // 调用微信接口获取手机号
    const phoneInfo = await wechatService.getPhoneNumber(code);

    // 更新用户手机号
    await User.findByIdAndUpdate(userId, {
      phone: phoneInfo.purePhoneNumber,
      isPhoneVerified: true
    });

    // 清除用户缓存，强制重新获取
    await cache.del(CacheKeys.USER_INFO(userId));

    res.success({
      phone: phoneInfo.purePhoneNumber,
      countryCode: phoneInfo.countryCode
    }, '手机号获取成功');
  });

  /**
   * 🏆 获取会员配置 - 对应前台 getMemberConfig()
   * 前台在多个页面调用，需要缓存优化
   */
  getMemberConfig = async () => {
    // 先从缓存获取
    let memberConfig = await cache.get('member_config');

    if (!memberConfig) {
      // 从数据库或配置获取会员配置
      memberConfig = {
        levels: {
          normal: {
            name: '普通会员',
            color: '#999999',
            discount: 1.0,
            benefits: ['基础购买权限']
          },
          vip: {
            name: 'VIP会员',
            color: '#FFD700',
            discount: 0.95,
            benefits: ['95折优惠', '专属客服', '生日特权']
          },
          premium: {
            name: '高级会员',
            color: '#FF6B35',
            discount: 0.90,
            benefits: ['90折优惠', '免运费', '优先发货', '专属活动']
          },
          supreme: {
            name: '至尊会员',
            color: '#8A2BE2',
            discount: 0.85,
            benefits: ['85折优惠', '专享定制', '一对一服务', '年度大礼包']
          }
        },
        upgradeRules: {
          vip: { minSpent: 1000, price: 99 },
          premium: { minSpent: 5000, price: 299 },
          supreme: { minSpent: 10000, price: 599 }
        },
        pointsRules: {
          signIn: 10,
          purchase: 0.01, // 每消费1元获得0.01积分
          invite: 50,
          review: 20
        }
      };

      // 缓存配置
      await cache.set('member_config', memberConfig, CacheExpiry.SYSTEM_CONFIG);
    }

    return memberConfig;
  };

  /**
   * 🏆 获取会员配置接口 - 前台专用
   * 前台调用: GET /api/auth/member-config
   */
  getMemberConfigAPI = catchAsync(async (req, res) => {
    const memberConfig = await this.getMemberConfig();
    res.success(memberConfig, '获取会员配置成功');
  });
}

module.exports = new AuthController();