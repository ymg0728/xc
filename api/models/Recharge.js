// 💰 充值记录模型
const mongoose = require('mongoose');

const rechargeSchema = new mongoose.Schema({
  // 充值单号
  rechargeNumber: {
    type: String,
    required: true,
    unique: true,
    index: true
  },

  // 用户ID
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },

  // 充值金额
  amount: {
    type: Number,
    required: true,
    min: 0.01
  },

  // 实际到账金额（可能有优惠活动）
  actualAmount: {
    type: Number,
    required: true,
    min: 0.01
  },

  // 赠送金额
  bonusAmount: {
    type: Number,
    default: 0,
    min: 0
  },

  // 充值方式
  paymentMethod: {
    type: String,
    enum: ['wechat', 'alipay', 'bank_card'],
    required: true,
    index: true
  },

  // 充值状态
  status: {
    type: String,
    enum: ['pending', 'processing', 'success', 'failed', 'cancelled'],
    default: 'pending',
    index: true
  },

  // 关联支付记录ID
  paymentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Payment'
  },

  // 第三方支付订单号
  thirdPartyOrderId: {
    type: String,
    index: true
  },

  // 第三方交易号
  thirdPartyTransactionId: {
    type: String,
    index: true
  },

  // 充值套餐信息
  rechargePackage: {
    // 套餐ID
    packageId: String,
    // 套餐名称
    packageName: String,
    // 套餐描述
    packageDescription: String,
    // 优惠类型（bonus: 赠送, discount: 折扣）
    promotionType: {
      type: String,
      enum: ['bonus', 'discount', 'none'],
      default: 'none'
    },
    // 优惠值
    promotionValue: {
      type: Number,
      default: 0
    }
  },

  // 支付完成时间
  paidAt: {
    type: Date,
    index: true
  },

  // 到账时间
  creditedAt: {
    type: Date
  },

  // 失败原因
  failureReason: {
    type: String,
    maxlength: 500
  },

  // 失败代码
  failureCode: {
    type: String
  },

  // 客户端信息
  clientInfo: {
    ip: String,
    userAgent: String,
    platform: String,
    source: {
      type: String,
      enum: ['miniprogram', 'app', 'web', 'admin'],
      default: 'miniprogram'
    }
  },

  // 创建时间
  createdAt: {
    type: Date,
    default: Date.now,
    index: true
  },

  // 更新时间
  updatedAt: {
    type: Date,
    default: Date.now
  },

  // 过期时间
  expiresAt: {
    type: Date,
    index: true
  },

  // 备注
  note: {
    type: String,
    maxlength: 200
  },

  // 附加数据
  metadata: {
    type: mongoose.Schema.Types.Mixed
  }
});

// 复合索引
rechargeSchema.index({ userId: 1, createdAt: -1 });
rechargeSchema.index({ status: 1, createdAt: -1 });
rechargeSchema.index({ paymentMethod: 1, status: 1 });

// 中间件：保存前处理
rechargeSchema.pre('save', function(next) {
  this.updatedAt = new Date();

  // 生成充值单号
  if (this.isNew && !this.rechargeNumber) {
    const timestamp = Date.now().toString();
    const random = Math.random().toString(36).substr(2, 6).toUpperCase();
    this.rechargeNumber = `RCH${timestamp}${random}`;
  }

  // 设置过期时间（默认30分钟）
  if (this.isNew && !this.expiresAt) {
    this.expiresAt = new Date(Date.now() + 30 * 60 * 1000);
  }

  // 计算实际到账金额（包含赠送）
  if (!this.actualAmount || this.actualAmount === this.amount) {
    this.actualAmount = this.amount + this.bonusAmount;
  }

  // 设置支付完成时间
  if (this.status === 'success' && !this.paidAt) {
    this.paidAt = new Date();
  }

  // 设置到账时间
  if (this.status === 'success' && !this.creditedAt) {
    this.creditedAt = new Date();
  }

  next();
});

// 静态方法：创建充值记录
rechargeSchema.statics.createRecharge = async function(rechargeData) {
  const session = await mongoose.startSession();

  try {
    const result = await session.withTransaction(async () => {
      // 创建充值记录
      const recharge = new this(rechargeData);
      await recharge.save({ session });

      return recharge;
    });

    return result;
  } finally {
    await session.endSession();
  }
};

// 静态方法：处理充值成功
rechargeSchema.statics.processRechargeSuccess = async function(rechargeId, paymentInfo = {}) {
  const session = await mongoose.startSession();

  try {
    const result = await session.withTransaction(async () => {
      const BalanceRecord = mongoose.model('BalanceRecord');

      // 获取充值记录
      const recharge = await this.findById(rechargeId).session(session);
      if (!recharge) {
        throw new Error('充值记录不存在');
      }

      if (recharge.status === 'success') {
        throw new Error('充值记录已处理');
      }

      // 更新充值状态
      recharge.status = 'success';
      recharge.paidAt = new Date();
      recharge.creditedAt = new Date();

      if (paymentInfo.thirdPartyTransactionId) {
        recharge.thirdPartyTransactionId = paymentInfo.thirdPartyTransactionId;
      }

      await recharge.save({ session });

      // 创建余额记录
      await BalanceRecord.createRecord({
        userId: recharge.userId,
        type: 'recharge',
        amount: recharge.actualAmount,
        description: `账户充值 - ${recharge.rechargeNumber}`,
        rechargeId: recharge._id,
        paymentMethod: recharge.paymentMethod
      });

      return recharge;
    });

    return result;
  } finally {
    await session.endSession();
  }
};

// 静态方法：获取充值套餐
rechargeSchema.statics.getRechargePackages = function() {
  return [
    {
      id: 'package_10',
      name: '充值10元',
      amount: 10,
      bonusAmount: 0,
      description: '充值10元',
      promotionType: 'none'
    },
    {
      id: 'package_50',
      name: '充值50元',
      amount: 50,
      bonusAmount: 5,
      description: '充值50元送5元',
      promotionType: 'bonus',
      promotionValue: 5
    },
    {
      id: 'package_100',
      name: '充值100元',
      amount: 100,
      bonusAmount: 15,
      description: '充值100元送15元',
      promotionType: 'bonus',
      promotionValue: 15
    },
    {
      id: 'package_200',
      name: '充值200元',
      amount: 200,
      bonusAmount: 35,
      description: '充值200元送35元',
      promotionType: 'bonus',
      promotionValue: 35
    },
    {
      id: 'package_500',
      name: '充值500元',
      amount: 500,
      bonusAmount: 100,
      description: '充值500元送100元',
      promotionType: 'bonus',
      promotionValue: 100
    },
    {
      id: 'package_1000',
      name: '充值1000元',
      amount: 1000,
      bonusAmount: 250,
      description: '充值1000元送250元',
      promotionType: 'bonus',
      promotionValue: 250
    }
  ];
};

// 静态方法：获取用户充值统计
rechargeSchema.statics.getUserRechargeStats = async function(userId, timeRange = 'month') {
  const now = new Date();
  let startDate;

  switch (timeRange) {
    case 'day':
      startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      break;
    case 'week':
      startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      break;
    case 'month':
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
      break;
    case 'year':
      startDate = new Date(now.getFullYear(), 0, 1);
      break;
    default:
      startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  }

  const stats = await this.aggregate([
    {
      $match: {
        userId: new mongoose.Types.ObjectId(userId),
        createdAt: { $gte: startDate }
      }
    },
    {
      $group: {
        _id: {
          status: '$status',
          method: '$paymentMethod'
        },
        count: { $sum: 1 },
        totalAmount: { $sum: '$amount' },
        totalActualAmount: { $sum: '$actualAmount' },
        totalBonusAmount: { $sum: '$bonusAmount' }
      }
    }
  ]);

  const result = {
    total: 0,
    totalAmount: 0,
    totalActualAmount: 0,
    totalBonusAmount: 0,
    successCount: 0,
    successAmount: 0,
    byMethod: {},
    byStatus: {}
  };

  stats.forEach(stat => {
    const { status, method } = stat._id;

    // 按状态统计
    if (!result.byStatus[status]) {
      result.byStatus[status] = {
        count: 0,
        amount: 0,
        actualAmount: 0,
        bonusAmount: 0
      };
    }
    result.byStatus[status].count += stat.count;
    result.byStatus[status].amount += stat.totalAmount;
    result.byStatus[status].actualAmount += stat.totalActualAmount;
    result.byStatus[status].bonusAmount += stat.totalBonusAmount;

    // 按支付方式统计
    if (!result.byMethod[method]) {
      result.byMethod[method] = {
        count: 0,
        amount: 0,
        actualAmount: 0,
        bonusAmount: 0
      };
    }
    result.byMethod[method].count += stat.count;
    result.byMethod[method].amount += stat.totalAmount;
    result.byMethod[method].actualAmount += stat.totalActualAmount;
    result.byMethod[method].bonusAmount += stat.totalBonusAmount;

    // 总计
    result.total += stat.count;
    result.totalAmount += stat.totalAmount;
    result.totalActualAmount += stat.totalActualAmount;
    result.totalBonusAmount += stat.totalBonusAmount;

    // 成功充值统计
    if (status === 'success') {
      result.successCount += stat.count;
      result.successAmount += stat.totalAmount;
    }
  });

  return result;
};

// 实例方法：获取充值状态文本
rechargeSchema.methods.getStatusText = function() {
  const statusMap = {
    pending: '待支付',
    processing: '处理中',
    success: '充值成功',
    failed: '充值失败',
    cancelled: '已取消'
  };
  return statusMap[this.status] || this.status;
};

// 实例方法：获取支付方式文本
rechargeSchema.methods.getPaymentMethodText = function() {
  const methodMap = {
    wechat: '微信支付',
    alipay: '支付宝',
    bank_card: '银行卡'
  };
  return methodMap[this.paymentMethod] || this.paymentMethod;
};

// 实例方法：检查是否已过期
rechargeSchema.methods.isExpired = function() {
  return this.expiresAt && new Date() > this.expiresAt;
};

// 实例方法：取消充值
rechargeSchema.methods.cancel = async function(reason = '用户取消') {
  if (this.status !== 'pending') {
    throw new Error('只能取消待支付的充值订单');
  }

  this.status = 'cancelled';
  this.failureReason = reason;
  this.updatedAt = new Date();

  await this.save();
  return this;
};

// 虚拟字段：状态文本
rechargeSchema.virtual('statusText').get(function() {
  return this.getStatusText();
});

// 虚拟字段：支付方式文本
rechargeSchema.virtual('methodText').get(function() {
  return this.getPaymentMethodText();
});

// 虚拟字段：优惠金额
rechargeSchema.virtual('discountAmount').get(function() {
  return this.actualAmount - this.amount;
});

module.exports = mongoose.model('Recharge', rechargeSchema);