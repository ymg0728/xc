// 🎟️ 优惠券系统控制器
const Coupon = require('../models/Coupon');
const UserCoupon = require('../models/UserCoupon');
const { CacheKeys, CacheExpiry } = require('../config/cache');
const { getRedisClient } = require('../utils/redis');

class CouponController {
  // 获取可领取的优惠券列表
  async getAvailableCoupons(req, res) {
    try {
      const { userId } = req.user || {};
      const { productId, categoryId, orderAmount = 0 } = req.query;

      // 检查缓存
      const redis = getRedisClient();
      const cacheKey = `available_coupons:${userId || 'guest'}:${productId || 'all'}:${categoryId || 'all'}:${orderAmount}`;

      if (redis) {
        const cached = await redis.get(cacheKey);
        if (cached) {
          return res.success(JSON.parse(cached));
        }
      }

      // 获取用户信息
      let userLevel = 'normal';
      let isNewUser = true;

      if (userId) {
        const User = require('../models/User');
        const user = await User.findById(userId);
        if (user) {
          userLevel = user.memberLevel || 'normal';
        }

        // 检查是否新用户（没有订单记录）
        const Order = require('../models/Order');
        const orderCount = await Order.countDocuments({ userId });
        isNewUser = orderCount === 0;
      }

      // 获取可用优惠券
      const coupons = await Coupon.getAvailableCoupons({
        userId,
        productId,
        categoryId,
        orderAmount: parseFloat(orderAmount),
        memberLevel: userLevel
      });

      // 如果用户已登录，过滤已领取的优惠券
      let availableCoupons = coupons;
      if (userId) {
        const receivedCouponIds = await UserCoupon.distinct('couponId', { userId });
        availableCoupons = coupons.filter(coupon =>
          !receivedCouponIds.some(id => id.toString() === coupon._id.toString())
        );
      }

      // 进一步过滤新用户限制
      availableCoupons = availableCoupons.filter(coupon => {
        if (coupon.applicableUsers === 'new' && !isNewUser) {
          return false;
        }
        return true;
      });

      // 格式化返回数据
      const result = {
        coupons: availableCoupons.map(coupon => ({
          id: coupon._id,
          name: coupon.name,
          description: coupon.description,
          type: coupon.type,
          value: coupon.value,
          minAmount: coupon.minAmount,
          maxDiscount: coupon.maxDiscount,
          validityDays: Math.ceil((coupon.endTime - coupon.startTime) / (1000 * 60 * 60 * 24)),
          remainingCount: coupon.remainingCount,
          totalCount: coupon.totalCount,
          displayText: coupon.formatDisplay(),
          isExpiringSoon: coupon.isExpiringSoon,
          startTime: coupon.startTime,
          endTime: coupon.endTime,
          rules: coupon.rules
        })),
        total: availableCoupons.length
      };

      // 缓存结果
      if (redis) {
        await redis.setex(cacheKey, CacheExpiry.SHORT, JSON.stringify(result));
      }

      res.success(result);
    } catch (error) {
      console.error('获取可领取优惠券失败:', error);
      res.error('获取可领取优惠券失败', 500);
    }
  }

  // 领取优惠券
  async receiveCoupon(req, res) {
    try {
      const { userId } = req.user;
      const { couponId } = req.body;

      if (!couponId) {
        return res.error('优惠券ID不能为空', 400);
      }

      // 领取优惠券
      const userCoupon = await UserCoupon.receiveCoupon(userId, couponId, 'manual', '用户主动领取');

      // 清除相关缓存
      const redis = getRedisClient();
      if (redis) {
        const cachePattern = `available_coupons:${userId}:*`;
        const keys = await redis.keys(cachePattern);
        if (keys.length > 0) {
          await redis.del(...keys);
        }
        await redis.del(CacheKeys.USER_COUPONS(userId));
      }

      res.success({
        message: '优惠券领取成功',
        userCoupon: {
          id: userCoupon._id,
          couponId: userCoupon.couponId,
          name: userCoupon.couponSnapshot.name,
          description: userCoupon.couponSnapshot.description,
          type: userCoupon.couponSnapshot.type,
          value: userCoupon.couponSnapshot.value,
          minAmount: userCoupon.couponSnapshot.minAmount,
          displayText: userCoupon.couponSnapshot.displayText,
          validFrom: userCoupon.validFrom,
          validUntil: userCoupon.validUntil,
          status: userCoupon.status,
          receivedAt: userCoupon.receivedAt
        }
      });
    } catch (error) {
      console.error('领取优惠券失败:', error);
      res.error(error.message || '领取优惠券失败', 400);
    }
  }

  // 获取用户优惠券列表
  async getUserCoupons(req, res) {
    try {
      const { userId } = req.user;
      const { status = 'all', page = 1, pageSize = 20 } = req.query;

      // 检查缓存
      const redis = getRedisClient();
      const cacheKey = CacheKeys.USER_COUPONS(userId);

      let userCoupons;
      if (redis) {
        const cached = await redis.get(cacheKey);
        if (cached) {
          userCoupons = JSON.parse(cached);
        }
      }

      if (!userCoupons) {
        // 构建查询条件
        const query = { userId };

        if (status !== 'all') {
          if (status === 'available') {
            query.status = 'unused';
            query.validUntil = { $gte: new Date() };
          } else {
            query.status = status;
          }
        }

        // 查询用户优惠券
        userCoupons = await UserCoupon.find(query)
          .sort({
            status: 1,  // unused优先
            validUntil: 1  // 即将过期的优先
          })
          .lean();

        // 缓存结果
        if (redis) {
          await redis.setex(cacheKey, CacheExpiry.USER_COUPONS, JSON.stringify(userCoupons));
        }
      }

      // 筛选和分页
      let filteredCoupons = userCoupons;

      if (status !== 'all') {
        const now = new Date();
        filteredCoupons = userCoupons.filter(coupon => {
          switch (status) {
            case 'available':
              return coupon.status === 'unused' && new Date(coupon.validUntil) >= now;
            case 'used':
              return coupon.status === 'used';
            case 'expired':
              return coupon.status === 'expired' || (coupon.status === 'unused' && new Date(coupon.validUntil) < now);
            default:
              return true;
          }
        });
      }

      // 分页
      const total = filteredCoupons.length;
      const start = (parseInt(page) - 1) * parseInt(pageSize);
      const paginatedCoupons = filteredCoupons.slice(start, start + parseInt(pageSize));

      // 获取统计信息
      const stats = await UserCoupon.getUserCouponStats(userId);

      // 格式化返回数据
      const result = {
        coupons: paginatedCoupons.map(coupon => ({
          id: coupon._id,
          couponId: coupon.couponId,
          name: coupon.couponSnapshot.name,
          description: coupon.couponSnapshot.description,
          type: coupon.couponSnapshot.type,
          value: coupon.couponSnapshot.value,
          minAmount: coupon.couponSnapshot.minAmount,
          maxDiscount: coupon.couponSnapshot.maxDiscount,
          displayText: coupon.couponSnapshot.displayText,
          rules: coupon.couponSnapshot.rules,
          status: coupon.status,
          validFrom: coupon.validFrom,
          validUntil: coupon.validUntil,
          receivedAt: coupon.receivedAt,
          usedAt: coupon.usedAt,
          orderId: coupon.orderId,
          discountAmount: coupon.discountAmount,
          isExpiringSoon: new Date(coupon.validUntil) <= new Date(Date.now() + 3 * 24 * 60 * 60 * 1000) && coupon.status === 'unused'
        })),
        pagination: {
          page: parseInt(page),
          pageSize: parseInt(pageSize),
          total,
          totalPages: Math.ceil(total / parseInt(pageSize))
        },
        stats
      };

      res.success(result);
    } catch (error) {
      console.error('获取用户优惠券失败:', error);
      res.error('获取用户优惠券失败', 500);
    }
  }

  // 获取用户可用优惠券（用于订单结算）
  async getUserAvailableCoupons(req, res) {
    try {
      const { userId } = req.user;
      const { orderAmount = 0, productId, categoryId } = req.query;

      const userCoupons = await UserCoupon.getUserAvailableCoupons(userId, {
        orderAmount: parseFloat(orderAmount),
        productId,
        categoryId
      });

      // 计算每个优惠券的折扣金额
      const availableCoupons = userCoupons.map(userCoupon => {
        const discountAmount = userCoupon.calculateDiscount(parseFloat(orderAmount));

        return {
          id: userCoupon._id,
          couponId: userCoupon.couponId,
          name: userCoupon.couponSnapshot.name,
          description: userCoupon.couponSnapshot.description,
          type: userCoupon.couponSnapshot.type,
          value: userCoupon.couponSnapshot.value,
          minAmount: userCoupon.couponSnapshot.minAmount,
          maxDiscount: userCoupon.couponSnapshot.maxDiscount,
          displayText: userCoupon.couponSnapshot.displayText,
          validUntil: userCoupon.validUntil,
          discountAmount,
          isExpiringSoon: userCoupon.isExpiringSoon
        };
      }).sort((a, b) => b.discountAmount - a.discountAmount); // 按折扣金额排序

      res.success({
        coupons: availableCoupons,
        total: availableCoupons.length
      });
    } catch (error) {
      console.error('获取用户可用优惠券失败:', error);
      res.error('获取用户可用优惠券失败', 500);
    }
  }

  // 验证优惠券
  async validateCoupon(req, res) {
    try {
      const { userId } = req.user;
      const { userCouponId, orderAmount = 0, productIds = [] } = req.body;

      if (!userCouponId) {
        return res.error('优惠券ID不能为空', 400);
      }

      // 查找用户优惠券
      const userCoupon = await UserCoupon.findOne({
        _id: userCouponId,
        userId
      });

      if (!userCoupon) {
        return res.error('优惠券不存在', 404);
      }

      // 检查是否可用
      const isValid = userCoupon.isAvailable(parseFloat(orderAmount));

      if (!isValid) {
        let reason = '优惠券不可用';
        const now = new Date();

        if (userCoupon.status !== 'unused') {
          reason = '优惠券已使用或已过期';
        } else if (userCoupon.validFrom > now) {
          reason = '优惠券尚未生效';
        } else if (userCoupon.validUntil < now) {
          reason = '优惠券已过期';
        } else if (userCoupon.couponSnapshot.minAmount > parseFloat(orderAmount)) {
          reason = `订单金额不满足使用条件，需满${userCoupon.couponSnapshot.minAmount}元`;
        }

        return res.error(reason, 400);
      }

      // 计算折扣金额
      const discountAmount = userCoupon.calculateDiscount(parseFloat(orderAmount));

      res.success({
        valid: true,
        userCoupon: {
          id: userCoupon._id,
          name: userCoupon.couponSnapshot.name,
          type: userCoupon.couponSnapshot.type,
          value: userCoupon.couponSnapshot.value,
          minAmount: userCoupon.couponSnapshot.minAmount,
          displayText: userCoupon.couponSnapshot.displayText
        },
        discountAmount,
        finalAmount: Math.max(0, parseFloat(orderAmount) - discountAmount)
      });
    } catch (error) {
      console.error('验证优惠券失败:', error);
      res.error('验证优惠券失败', 500);
    }
  }

  // 使用优惠券（订单系统调用）
  async useCoupon(req, res) {
    try {
      const { userId } = req.user;
      const { userCouponId, orderId, discountAmount } = req.body;

      if (!userCouponId || !orderId) {
        return res.error('参数不完整', 400);
      }

      // 使用优惠券
      const userCoupon = await UserCoupon.useCoupon(userId, userCouponId, orderId, discountAmount);

      // 清除相关缓存
      const redis = getRedisClient();
      if (redis) {
        await redis.del(CacheKeys.USER_COUPONS(userId));
      }

      res.success({
        message: '优惠券使用成功',
        userCoupon: {
          id: userCoupon._id,
          status: userCoupon.status,
          usedAt: userCoupon.usedAt,
          orderId: userCoupon.orderId,
          discountAmount: userCoupon.discountAmount
        }
      });
    } catch (error) {
      console.error('使用优惠券失败:', error);
      res.error(error.message || '使用优惠券失败', 400);
    }
  }

  // 获取优惠券统计
  async getCouponStats(req, res) {
    try {
      const { userId } = req.user;

      const stats = await UserCoupon.getUserCouponStats(userId);

      res.success(stats);
    } catch (error) {
      console.error('获取优惠券统计失败:', error);
      res.error('获取优惠券统计失败', 500);
    }
  }

  // 管理员：创建优惠券
  async createCoupon(req, res) {
    try {
      const {
        name,
        description,
        type,
        value,
        minAmount = 0,
        maxDiscount,
        totalCount,
        startTime,
        endTime,
        applicableProducts = 'all',
        productIds = [],
        categoryIds = [],
        applicableUsers = 'all',
        memberLevels = [],
        userIds = [],
        maxPerUser = 1,
        stackable = false,
        rules
      } = req.body;

      // 验证必填字段
      if (!name || !type || !value || !totalCount || !startTime || !endTime) {
        return res.error('缺少必填字段', 400);
      }

      // 创建优惠券
      const coupon = new Coupon({
        name,
        description,
        type,
        value,
        minAmount,
        maxDiscount,
        totalCount,
        startTime: new Date(startTime),
        endTime: new Date(endTime),
        applicableProducts,
        productIds,
        categoryIds,
        applicableUsers,
        memberLevels,
        userIds,
        maxPerUser,
        stackable,
        rules,
        status: 'active',
        createdBy: req.user.userId
      });

      await coupon.save();

      // 清除相关缓存
      const redis = getRedisClient();
      if (redis) {
        const keys = await redis.keys('available_coupons:*');
        if (keys.length > 0) {
          await redis.del(...keys);
        }
      }

      res.success({
        message: '优惠券创建成功',
        coupon: {
          id: coupon._id,
          name: coupon.name,
          type: coupon.type,
          value: coupon.value,
          totalCount: coupon.totalCount,
          status: coupon.status,
          displayText: coupon.formatDisplay()
        }
      }, 201);
    } catch (error) {
      console.error('创建优惠券失败:', error);
      res.error('创建优惠券失败', 500);
    }
  }
}

module.exports = new CouponController();