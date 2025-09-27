// 🎟️ 用户优惠券关联模型
const mongoose = require('mongoose');

const userCouponSchema = new mongoose.Schema({
  // 用户ID
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },

  // 优惠券ID
  couponId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Coupon',
    required: true,
    index: true
  },

  // 优惠券快照信息（防止优惠券被修改影响已领取的券）
  couponSnapshot: {
    name: String,
    description: String,
    type: String,
    value: Number,
    minAmount: Number,
    maxDiscount: Number,
    rules: String,
    displayText: String
  },

  // 领取时间
  receivedAt: {
    type: Date,
    default: Date.now
  },

  // 有效期开始时间
  validFrom: {
    type: Date,
    required: true
  },

  // 有效期结束时间
  validUntil: {
    type: Date,
    required: true
  },

  // 使用状态
  status: {
    type: String,
    enum: ['unused', 'used', 'expired'],
    default: 'unused',
    index: true
  },

  // 使用时间
  usedAt: {
    type: Date
  },

  // 使用的订单ID
  orderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order'
  },

  // 实际优惠金额
  discountAmount: {
    type: Number,
    default: 0
  },

  // 领取来源
  source: {
    type: String,
    enum: ['manual', 'auto', 'event', 'gift', 'exchange'],
    default: 'manual'
  },

  // 来源详情
  sourceDetail: {
    type: String
  }
});

// 复合索引
userCouponSchema.index({ userId: 1, status: 1 });
userCouponSchema.index({ userId: 1, validUntil: 1 });
userCouponSchema.index({ couponId: 1, status: 1 });
userCouponSchema.index({ validUntil: 1, status: 1 });

// 中间件：保存前设置优惠券快照
userCouponSchema.pre('save', async function(next) {
  if (this.isNew && !this.couponSnapshot.name) {
    try {
      const Coupon = mongoose.model('Coupon');
      const coupon = await Coupon.findById(this.couponId);

      if (coupon) {
        this.couponSnapshot = {
          name: coupon.name,
          description: coupon.description,
          type: coupon.type,
          value: coupon.value,
          minAmount: coupon.minAmount,
          maxDiscount: coupon.maxDiscount,
          rules: coupon.rules,
          displayText: coupon.formatDisplay()
        };

        // 设置有效期
        this.validFrom = coupon.startTime;
        this.validUntil = coupon.endTime;
      }
    } catch (error) {
      return next(error);
    }
  }

  // 自动更新过期状态
  if (this.validUntil < new Date() && this.status === 'unused') {
    this.status = 'expired';
  }

  next();
});

// 静态方法：用户领取优惠券
userCouponSchema.statics.receiveCoupon = async function(userId, couponId, source = 'manual', sourceDetail = '') {
  const session = await mongoose.startSession();

  try {
    const result = await session.withTransaction(async () => {
      const Coupon = mongoose.model('Coupon');

      // 检查优惠券是否可用
      const coupon = await Coupon.findById(couponId).session(session);
      if (!coupon) {
        throw new Error('优惠券不存在');
      }

      if (!coupon.isAvailable()) {
        throw new Error('优惠券不可用');
      }

      // 检查用户是否已达到领取上限
      const userCouponCount = await this.countDocuments({
        userId,
        couponId,
        status: { $in: ['unused', 'used'] }
      }).session(session);

      if (userCouponCount >= coupon.maxPerUser) {
        throw new Error(`每人最多可领取${coupon.maxPerUser}张该优惠券`);
      }

      // 检查是否符合用户限制条件
      if (coupon.applicableUsers === 'new') {
        // 检查是否新用户（这里需要根据业务逻辑定义新用户标准）
        const Order = mongoose.model('Order');
        const orderCount = await Order.countDocuments({ userId }).session(session);
        if (orderCount > 0) {
          throw new Error('该优惠券仅限新用户领取');
        }
      }

      if (coupon.applicableUsers === 'vip') {
        const User = mongoose.model('User');
        const user = await User.findById(userId).session(session);
        if (!user || !coupon.memberLevels.includes(user.memberLevel)) {
          throw new Error('您的会员等级不符合领取条件');
        }
      }

      if (coupon.applicableUsers === 'specific') {
        if (!coupon.userIds.some(id => id.toString() === userId.toString())) {
          throw new Error('您不在该优惠券的适用用户范围内');
        }
      }

      // 使用优惠券库存
      await Coupon.useCoupon(couponId);

      // 创建用户优惠券记录
      const userCoupon = new this({
        userId,
        couponId,
        source,
        sourceDetail
      });

      await userCoupon.save({ session });

      return userCoupon;
    });

    return result;
  } finally {
    await session.endSession();
  }
};

// 静态方法：获取用户可用优惠券
userCouponSchema.statics.getUserAvailableCoupons = async function(userId, options = {}) {
  const { orderAmount = 0, productId = null, categoryId = null } = options;

  const now = new Date();
  const query = {
    userId,
    status: 'unused',
    validFrom: { $lte: now },
    validUntil: { $gte: now },
    'couponSnapshot.minAmount': { $lte: orderAmount }
  };

  let userCoupons = await this.find(query)
    .populate('couponId', 'applicableProducts productIds categoryIds stackable')
    .sort({ validUntil: 1 })
    .lean();

  // 过滤适用的优惠券
  if (productId || categoryId) {
    userCoupons = userCoupons.filter(userCoupon => {
      const coupon = userCoupon.couponId;
      if (!coupon) return false;

      if (coupon.applicableProducts === 'specific' && productId) {
        return coupon.productIds.some(id => id.toString() === productId.toString());
      }

      if (coupon.applicableProducts === 'category' && categoryId) {
        return coupon.categoryIds.some(id => id.toString() === categoryId.toString());
      }

      return coupon.applicableProducts === 'all';
    });
  }

  return userCoupons;
};

// 静态方法：使用优惠券
userCouponSchema.statics.useCoupon = async function(userId, userCouponId, orderId, discountAmount) {
  const userCoupon = await this.findOneAndUpdate(
    {
      _id: userCouponId,
      userId,
      status: 'unused',
      validFrom: { $lte: new Date() },
      validUntil: { $gte: new Date() }
    },
    {
      status: 'used',
      usedAt: new Date(),
      orderId,
      discountAmount
    },
    { new: true }
  );

  if (!userCoupon) {
    throw new Error('优惠券不可用或已过期');
  }

  return userCoupon;
};

// 静态方法：获取用户优惠券统计
userCouponSchema.statics.getUserCouponStats = async function(userId) {
  const now = new Date();

  const stats = await this.aggregate([
    { $match: { userId: new mongoose.Types.ObjectId(userId) } },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 }
      }
    }
  ]);

  const expiringSoon = await this.countDocuments({
    userId,
    status: 'unused',
    validUntil: {
      $gte: now,
      $lte: new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000) // 3天内过期
    }
  });

  const result = {
    total: 0,
    unused: 0,
    used: 0,
    expired: 0,
    expiringSoon
  };

  stats.forEach(stat => {
    result[stat._id] = stat.count;
    result.total += stat.count;
  });

  return result;
};

// 实例方法：计算优惠金额
userCouponSchema.methods.calculateDiscount = function(orderAmount) {
  const coupon = this.couponSnapshot;
  let discount = 0;

  switch (coupon.type) {
    case 'fixed':
      discount = coupon.value;
      break;
    case 'discount':
      discount = orderAmount * (coupon.value / 100);
      if (coupon.maxDiscount && discount > coupon.maxDiscount) {
        discount = coupon.maxDiscount;
      }
      break;
    case 'cashback':
      discount = Math.min(coupon.value, orderAmount);
      if (coupon.maxDiscount && discount > coupon.maxDiscount) {
        discount = coupon.maxDiscount;
      }
      break;
  }

  return Math.min(discount, orderAmount);
};

// 实例方法：检查是否可用
userCouponSchema.methods.isAvailable = function(orderAmount = 0) {
  const now = new Date();

  return (
    this.status === 'unused' &&
    this.validFrom <= now &&
    this.validUntil >= now &&
    this.couponSnapshot.minAmount <= orderAmount
  );
};

// 虚拟字段：是否即将过期
userCouponSchema.virtual('isExpiringSoon').get(function() {
  const threeDaysLater = new Date();
  threeDaysLater.setDate(threeDaysLater.getDate() + 3);
  return this.validUntil <= threeDaysLater && this.status === 'unused';
});

module.exports = mongoose.model('UserCoupon', userCouponSchema);