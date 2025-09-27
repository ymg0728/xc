// 🎫 优惠券模型
const mongoose = require('mongoose');

const couponSchema = new mongoose.Schema({
  // 优惠券名称
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },

  // 优惠券描述
  description: {
    type: String,
    maxlength: 500
  },

  // 优惠券类型
  type: {
    type: String,
    enum: ['discount', 'cashback', 'fixed'], // 折扣券、返现券、立减券
    required: true
  },

  // 优惠值
  value: {
    type: Number,
    required: true,
    min: 0
  },

  // 最低消费金额
  minAmount: {
    type: Number,
    default: 0,
    min: 0
  },

  // 最大优惠金额（折扣券和返现券用）
  maxDiscount: {
    type: Number,
    min: 0
  },

  // 发放总数量
  totalCount: {
    type: Number,
    required: true,
    min: 1
  },

  // 已发放数量
  usedCount: {
    type: Number,
    default: 0,
    min: 0
  },

  // 剩余数量
  remainingCount: {
    type: Number,
    default: function() {
      return this.totalCount;
    }
  },

  // 有效期开始时间
  startTime: {
    type: Date,
    required: true
  },

  // 有效期结束时间
  endTime: {
    type: Date,
    required: true
  },

  // 适用商品范围
  applicableProducts: {
    type: String,
    enum: ['all', 'specific', 'category'], // 全部商品、指定商品、指定分类
    default: 'all'
  },

  // 适用的商品ID列表（当applicableProducts为specific时）
  productIds: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product'
  }],

  // 适用的分类ID列表（当applicableProducts为category时）
  categoryIds: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category'
  }],

  // 适用用户类型
  applicableUsers: {
    type: String,
    enum: ['all', 'new', 'vip', 'specific'], // 全部用户、新用户、VIP用户、指定用户
    default: 'all'
  },

  // 适用的用户等级（当applicableUsers为vip时）
  memberLevels: [{
    type: String,
    enum: ['bronze', 'silver', 'gold', 'platinum', 'diamond']
  }],

  // 指定用户ID列表（当applicableUsers为specific时）
  userIds: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],

  // 每个用户最多领取次数
  maxPerUser: {
    type: Number,
    default: 1,
    min: 1
  },

  // 优惠券状态
  status: {
    type: String,
    enum: ['draft', 'active', 'paused', 'expired', 'completed'],
    default: 'draft'
  },

  // 是否可以与其他优惠叠加使用
  stackable: {
    type: Boolean,
    default: false
  },

  // 使用规则说明
  rules: {
    type: String,
    maxlength: 1000
  },

  // 创建时间
  createdAt: {
    type: Date,
    default: Date.now
  },

  // 更新时间
  updatedAt: {
    type: Date,
    default: Date.now
  },

  // 创建者
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
});

// 索引
couponSchema.index({ status: 1, startTime: 1, endTime: 1 });
couponSchema.index({ applicableProducts: 1 });
couponSchema.index({ applicableUsers: 1 });
couponSchema.index({ createdAt: -1 });

// 中间件：保存前更新时间和剩余数量
couponSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  this.remainingCount = this.totalCount - this.usedCount;

  // 验证有效期
  if (this.startTime >= this.endTime) {
    return next(new Error('优惠券开始时间不能晚于结束时间'));
  }

  // 验证优惠值
  if (this.type === 'discount' && this.value > 100) {
    return next(new Error('折扣值不能超过100'));
  }

  // 自动更新状态
  const now = new Date();
  if (this.endTime < now) {
    this.status = 'expired';
  } else if (this.startTime > now) {
    this.status = this.status === 'draft' ? 'draft' : 'active';
  } else if (this.remainingCount <= 0) {
    this.status = 'completed';
  }

  next();
});

// 静态方法：获取可用优惠券列表
couponSchema.statics.getAvailableCoupons = async function(options = {}) {
  const {
    userId = null,
    productId = null,
    categoryId = null,
    orderAmount = 0,
    memberLevel = null
  } = options;

  const now = new Date();
  const query = {
    status: 'active',
    startTime: { $lte: now },
    endTime: { $gte: now },
    remainingCount: { $gt: 0 },
    minAmount: { $lte: orderAmount }
  };

  let coupons = await this.find(query).sort({ createdAt: -1 }).lean();

  // 过滤适用条件
  coupons = coupons.filter(coupon => {
    // 检查商品适用范围
    if (productId && coupon.applicableProducts === 'specific') {
      if (!coupon.productIds.some(id => id.toString() === productId.toString())) {
        return false;
      }
    }

    if (categoryId && coupon.applicableProducts === 'category') {
      if (!coupon.categoryIds.some(id => id.toString() === categoryId.toString())) {
        return false;
      }
    }

    // 检查用户适用范围
    if (coupon.applicableUsers === 'new' && userId) {
      // 需要额外查询判断是否新用户
      return true; // 暂时返回true，需要在控制器中进一步判断
    }

    if (coupon.applicableUsers === 'vip' && memberLevel) {
      if (!coupon.memberLevels.includes(memberLevel)) {
        return false;
      }
    }

    if (coupon.applicableUsers === 'specific' && userId) {
      if (!coupon.userIds.some(id => id.toString() === userId.toString())) {
        return false;
      }
    }

    return true;
  });

  return coupons;
};

// 静态方法：计算优惠金额
couponSchema.statics.calculateDiscount = function(coupon, orderAmount) {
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

// 静态方法：使用优惠券
couponSchema.statics.useCoupon = async function(couponId) {
  const result = await this.updateOne(
    {
      _id: couponId,
      remainingCount: { $gt: 0 },
      status: 'active'
    },
    {
      $inc: { usedCount: 1, remainingCount: -1 }
    }
  );

  if (result.modifiedCount === 0) {
    throw new Error('优惠券不可用或已用完');
  }

  return result;
};

// 实例方法：检查是否可用
couponSchema.methods.isAvailable = function(orderAmount = 0) {
  const now = new Date();

  return (
    this.status === 'active' &&
    this.startTime <= now &&
    this.endTime >= now &&
    this.remainingCount > 0 &&
    this.minAmount <= orderAmount
  );
};

// 实例方法：格式化优惠券信息
couponSchema.methods.formatDisplay = function() {
  let displayText = '';

  switch (this.type) {
    case 'fixed':
      displayText = `立减${this.value}元`;
      break;
    case 'discount':
      displayText = `${this.value}折优惠`;
      if (this.maxDiscount) {
        displayText += `(最高优惠${this.maxDiscount}元)`;
      }
      break;
    case 'cashback':
      displayText = `返现${this.value}元`;
      break;
  }

  if (this.minAmount > 0) {
    displayText += ` 满${this.minAmount}元可用`;
  }

  return displayText;
};

// 虚拟字段：优惠券显示文本
couponSchema.virtual('displayText').get(function() {
  return this.formatDisplay();
});

// 虚拟字段：是否即将过期（3天内）
couponSchema.virtual('isExpiringSoon').get(function() {
  const threeDaysLater = new Date();
  threeDaysLater.setDate(threeDaysLater.getDate() + 3);
  return this.endTime <= threeDaysLater;
});

module.exports = mongoose.model('Coupon', couponSchema);