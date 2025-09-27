// 🏆 会员系统控制器
const { MemberConfig, MemberStats } = require('../models/MemberSystem');
const User = require('../models/User');
const Order = require('../models/Order');
const { CacheKeys, CacheExpiry } = require('../config/cache');
const { getRedisClient } = require('../utils/redis');

class MemberController {
  // 获取会员信息
  async getMemberInfo(req, res) {
    try {
      const { userId } = req.user;

      // 检查缓存
      const redis = getRedisClient();
      const cacheKey = CacheKeys.USER_INFO(userId);

      if (redis) {
        const cached = await redis.get(cacheKey);
        if (cached) {
          const memberData = JSON.parse(cached);
          if (memberData.memberInfo) {
            return res.success(memberData.memberInfo);
          }
        }
      }

      // 获取或创建会员统计
      let memberStats = await MemberStats.findOne({ userId });
      if (!memberStats) {
        memberStats = new MemberStats({ userId });
        await memberStats.save();
      }

      // 获取会员配置
      const config = await MemberConfig.getActiveConfig();
      const currentLevelConfig = config.levels.find(l => l.level === memberStats.currentLevel);

      // 更新升级进度
      await memberStats.updateNextLevelProgress();

      const memberInfo = {
        userId,
        currentLevel: memberStats.currentLevel,
        levelConfig: currentLevelConfig,
        totalSpent: memberStats.totalSpent,
        orderCount: memberStats.orderCount,
        currentPoints: memberStats.currentPoints,
        totalPoints: memberStats.totalPoints,
        nextLevelProgress: memberStats.nextLevelProgress,
        annualStats: memberStats.annualStats,
        levelHistory: memberStats.levelHistory.slice(-5), // 最近5次升级记录
        pointsHistory: memberStats.pointsHistory.slice(-10) // 最近10次积分记录
      };

      // 缓存结果
      if (redis) {
        await redis.setex(cacheKey, CacheExpiry.USER_INFO, JSON.stringify({
          memberInfo,
          updatedAt: new Date()
        }));
      }

      res.success(memberInfo);
    } catch (error) {
      console.error('获取会员信息失败:', error);
      res.error('获取会员信息失败', 500);
    }
  }

  // 获取会员配置
  async getMemberConfig(req, res) {
    try {
      // 检查缓存
      const redis = getRedisClient();
      const cacheKey = CacheKeys.SYSTEM_CONFIGS();

      if (redis) {
        const cached = await redis.get(cacheKey);
        if (cached) {
          const configData = JSON.parse(cached);
          if (configData.memberConfig) {
            return res.success(configData.memberConfig);
          }
        }
      }

      const config = await MemberConfig.getActiveConfig();

      const memberConfig = {
        levels: config.levels.map(level => ({
          level: level.level,
          name: level.name,
          color: level.color,
          discount: level.discount,
          upgradeConditions: level.upgradeConditions,
          benefits: level.benefits,
          order: level.order
        })),
        pointsRules: config.pointsRules
      };

      // 缓存结果
      if (redis) {
        await redis.setex(cacheKey, CacheExpiry.SYSTEM_CONFIG, JSON.stringify({
          memberConfig,
          updatedAt: new Date()
        }));
      }

      res.success(memberConfig);
    } catch (error) {
      console.error('获取会员配置失败:', error);
      res.error('获取会员配置失败', 500);
    }
  }

  // 获取积分历史
  async getPointsHistory(req, res) {
    try {
      const { userId } = req.user;
      const { page = 1, pageSize = 20, type } = req.query;

      const memberStats = await MemberStats.findOne({ userId });
      if (!memberStats) {
        return res.success({
          history: [],
          pagination: {
            page: 1,
            pageSize: 20,
            total: 0,
            totalPages: 0
          }
        });
      }

      let history = memberStats.pointsHistory;

      // 按类型筛选
      if (type) {
        history = history.filter(item => item.type === type);
      }

      // 按时间倒序排序
      history.sort((a, b) => new Date(b.date) - new Date(a.date));

      // 分页
      const skip = (parseInt(page) - 1) * parseInt(pageSize);
      const total = history.length;
      const paginatedHistory = history.slice(skip, skip + parseInt(pageSize));

      res.success({
        history: paginatedHistory,
        currentPoints: memberStats.currentPoints,
        totalPoints: memberStats.totalPoints,
        pagination: {
          page: parseInt(page),
          pageSize: parseInt(pageSize),
          total,
          totalPages: Math.ceil(total / parseInt(pageSize))
        }
      });
    } catch (error) {
      console.error('获取积分历史失败:', error);
      res.error('获取积分历史失败', 500);
    }
  }

  // 使用积分
  async usePoints(req, res) {
    try {
      const { userId } = req.user;
      const { amount, description = '积分兑换' } = req.body;

      if (!amount || amount <= 0) {
        return res.error('使用积分数量不正确', 400);
      }

      const memberStats = await MemberStats.findOne({ userId });
      if (!memberStats) {
        return res.error('会员信息不存在', 404);
      }

      if (memberStats.currentPoints < amount) {
        return res.error('积分不足', 400);
      }

      // 获取积分规则
      const config = await MemberConfig.getActiveConfig();
      const maxUsePoints = config.pointsRules.maxUsePoints;

      if (amount > maxUsePoints) {
        return res.error(`单次最多使用${maxUsePoints}积分`, 400);
      }

      // 扣减积分
      await memberStats.deductPoints(amount, 'manual', description);

      // 清除相关缓存
      const redis = getRedisClient();
      if (redis) {
        await redis.del(CacheKeys.USER_INFO(userId));
      }

      res.success({
        message: '积分使用成功',
        usedPoints: amount,
        remainingPoints: memberStats.currentPoints,
        description
      });
    } catch (error) {
      console.error('使用积分失败:', error);
      if (error.message === '积分不足') {
        res.error('积分不足', 400);
      } else {
        res.error('使用积分失败', 500);
      }
    }
  }

  // 手动添加积分 (管理员功能)
  async addPoints(req, res) {
    try {
      const { userId, amount, description = '管理员添加积分' } = req.body;

      if (!userId || !amount || amount <= 0) {
        return res.error('参数不正确', 400);
      }

      const memberStats = await MemberStats.findOne({ userId });
      if (!memberStats) {
        return res.error('会员信息不存在', 404);
      }

      // 添加积分
      await memberStats.addPoints(amount, 'manual', description);

      // 检查是否升级
      const upgradeResult = await memberStats.checkAndUpdateLevel();

      // 清除相关缓存
      const redis = getRedisClient();
      if (redis) {
        await redis.del(CacheKeys.USER_INFO(userId));
      }

      res.success({
        message: '积分添加成功',
        addedPoints: amount,
        currentPoints: memberStats.currentPoints,
        upgrade: upgradeResult
      });
    } catch (error) {
      console.error('添加积分失败:', error);
      res.error('添加积分失败', 500);
    }
  }

  // 更新会员统计 (订单完成时调用)
  async updateMemberStats(req, res) {
    try {
      const { userId, orderAmount, orderId } = req.body;

      if (!userId || !orderAmount || orderAmount <= 0) {
        return res.error('参数不正确', 400);
      }

      let memberStats = await MemberStats.findOne({ userId });
      if (!memberStats) {
        memberStats = new MemberStats({ userId });
      }

      // 更新统计数据
      memberStats.totalSpent += orderAmount;
      memberStats.orderCount += 1;

      // 更新年度统计
      const currentYear = new Date().getFullYear();
      if (memberStats.annualStats.year !== currentYear) {
        memberStats.annualStats = {
          year: currentYear,
          spending: orderAmount,
          orders: 1,
          pointsEarned: 0
        };
      } else {
        memberStats.annualStats.spending += orderAmount;
        memberStats.annualStats.orders += 1;
      }

      // 获取积分规则并计算积分
      const config = await MemberConfig.getActiveConfig();
      const earnRate = config.pointsRules.earnRate;
      const pointsEarned = Math.floor(orderAmount * earnRate);

      if (pointsEarned > 0) {
        await memberStats.addPoints(
          pointsEarned,
          'purchase',
          `订单消费获得积分`,
          orderId
        );
        memberStats.annualStats.pointsEarned += pointsEarned;
      }

      // 检查是否升级
      const upgradeResult = await memberStats.checkAndUpdateLevel();

      await memberStats.save();

      // 清除相关缓存
      const redis = getRedisClient();
      if (redis) {
        await redis.del(CacheKeys.USER_INFO(userId));
      }

      res.success({
        message: '会员统计更新成功',
        pointsEarned,
        totalSpent: memberStats.totalSpent,
        orderCount: memberStats.orderCount,
        currentPoints: memberStats.currentPoints,
        upgrade: upgradeResult
      });
    } catch (error) {
      console.error('更新会员统计失败:', error);
      res.error('更新会员统计失败', 500);
    }
  }

  // 获取等级升级进度
  async getLevelProgress(req, res) {
    try {
      const { userId } = req.user;

      const memberStats = await MemberStats.findOne({ userId });
      if (!memberStats) {
        return res.error('会员信息不存在', 404);
      }

      // 更新升级进度
      await memberStats.updateNextLevelProgress();

      const config = await MemberConfig.getActiveConfig();
      const allLevels = config.levels.sort((a, b) => a.order - b.order);
      const currentLevelIndex = allLevels.findIndex(l => l.level === memberStats.currentLevel);

      const progressInfo = {
        currentLevel: memberStats.currentLevel,
        currentLevelConfig: allLevels[currentLevelIndex],
        nextLevelProgress: memberStats.nextLevelProgress,
        allLevels: allLevels.map(level => ({
          level: level.level,
          name: level.name,
          color: level.color,
          upgradeConditions: level.upgradeConditions,
          benefits: level.benefits
        }))
      };

      res.success(progressInfo);
    } catch (error) {
      console.error('获取等级进度失败:', error);
      res.error('获取等级进度失败', 500);
    }
  }

  // 获取会员权益
  async getMemberBenefits(req, res) {
    try {
      const { userId } = req.user;

      const memberStats = await MemberStats.findOne({ userId });
      if (!memberStats) {
        return res.error('会员信息不存在', 404);
      }

      const config = await MemberConfig.getActiveConfig();
      const currentLevelConfig = config.levels.find(l => l.level === memberStats.currentLevel);

      if (!currentLevelConfig) {
        return res.error('会员等级配置不存在', 404);
      }

      const benefits = {
        level: memberStats.currentLevel,
        levelName: currentLevelConfig.name,
        levelColor: currentLevelConfig.color,
        discount: currentLevelConfig.discount,
        benefits: currentLevelConfig.benefits,
        pointsRules: config.pointsRules
      };

      res.success(benefits);
    } catch (error) {
      console.error('获取会员权益失败:', error);
      res.error('获取会员权益失败', 500);
    }
  }

  // 获取积分兑换选项
  async getPointsRedemption(req, res) {
    try {
      const { userId } = req.user;

      const memberStats = await MemberStats.findOne({ userId });
      if (!memberStats) {
        return res.error('会员信息不存在', 404);
      }

      const config = await MemberConfig.getActiveConfig();
      const { redeemRate, maxUsePoints, maxUsePercentage } = config.pointsRules;

      // 模拟兑换选项
      const redemptionOptions = [
        {
          id: 'coupon_5',
          type: 'coupon',
          name: '5元优惠券',
          description: '满50元可用',
          pointsCost: 500,
          value: 5
        },
        {
          id: 'coupon_10',
          type: 'coupon',
          name: '10元优惠券',
          description: '满100元可用',
          pointsCost: 1000,
          value: 10
        },
        {
          id: 'coupon_20',
          type: 'coupon',
          name: '20元优惠券',
          description: '满200元可用',
          pointsCost: 2000,
          value: 20
        },
        {
          id: 'gift_tote',
          type: 'gift',
          name: '专属帆布袋',
          description: '会员专享礼品',
          pointsCost: 800,
          value: 0
        }
      ];

      // 过滤用户可兑换的选项
      const availableOptions = redemptionOptions.filter(option =>
        memberStats.currentPoints >= option.pointsCost
      );

      res.success({
        currentPoints: memberStats.currentPoints,
        redemptionOptions,
        availableOptions,
        rules: {
          redeemRate,
          maxUsePoints,
          maxUsePercentage
        }
      });
    } catch (error) {
      console.error('获取积分兑换选项失败:', error);
      res.error('获取积分兑换选项失败', 500);
    }
  }
}

module.exports = new MemberController();