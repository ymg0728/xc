// 💳 支付记录模型
const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  // 支付单号（系统生成）
  paymentNumber: {
    type: String,
    required: true,
    unique: true,
    index: true
  },

  // 关联订单ID
  orderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order',
    required: true,
    index: true
  },

  // 用户ID
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },

  // 支付金额
  amount: {
    type: Number,
    required: true,
    min: 0.01
  },

  // 支付方式
  paymentMethod: {
    type: String,
    enum: ['wechat', 'alipay', 'bank_card', 'balance'],
    required: true,
    index: true
  },

  // 支付状态
  status: {
    type: String,
    enum: ['pending', 'processing', 'success', 'failed', 'cancelled', 'refunded'],
    default: 'pending',
    index: true
  },

  // 第三方支付平台订单号
  thirdPartyOrderId: {
    type: String,
    index: true
  },

  // 第三方支付平台交易号
  thirdPartyTransactionId: {
    type: String,
    index: true
  },

  // 支付平台相关信息
  paymentProvider: {
    // 支付平台名称
    name: String,
    // 支付平台商户号
    merchantId: String,
    // 支付平台应用ID
    appId: String,
    // 支付终端类型
    terminal: {
      type: String,
      enum: ['miniprogram', 'app', 'web', 'h5']
    }
  },

  // 支付请求参数（脱敏后的）
  paymentRequest: {
    // 请求时间
    requestTime: Date,
    // 请求IP
    clientIp: String,
    // 用户代理
    userAgent: String,
    // 设备信息
    deviceInfo: String,
    // 支付场景
    scene: String
  },

  // 支付响应信息
  paymentResponse: {
    // 响应时间
    responseTime: Date,
    // 支付凭证
    paymentCredential: String,
    // 支付二维码
    qrCode: String,
    // 支付链接
    paymentUrl: String,
    // 过期时间
    expiryTime: Date
  },

  // 支付回调信息
  callbackInfo: {
    // 回调时间
    callbackTime: Date,
    // 回调状态
    callbackStatus: String,
    // 回调数据（脱敏后的）
    callbackData: mongoose.Schema.Types.Mixed,
    // 验签结果
    signatureVerified: Boolean
  },

  // 支付完成时间
  paidAt: {
    type: Date,
    index: true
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

  // 退款信息
  refund: {
    // 退款金额
    amount: Number,
    // 退款原因
    reason: String,
    // 退款状态
    status: {
      type: String,
      enum: ['pending', 'processing', 'success', 'failed']
    },
    // 第三方退款单号
    thirdPartyRefundId: String,
    // 退款申请时间
    appliedAt: Date,
    // 退款完成时间
    completedAt: Date
  },

  // 手续费
  fee: {
    // 手续费金额
    amount: {
      type: Number,
      default: 0
    },
    // 手续费率
    rate: {
      type: Number,
      default: 0
    },
    // 手续费说明
    description: String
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

  // 附加信息
  metadata: {
    type: mongoose.Schema.Types.Mixed
  }
});

// 复合索引
paymentSchema.index({ userId: 1, createdAt: -1 });
paymentSchema.index({ status: 1, createdAt: -1 });
paymentSchema.index({ paymentMethod: 1, status: 1 });
paymentSchema.index({ thirdPartyOrderId: 1 }, { sparse: true });
paymentSchema.index({ expiresAt: 1 }, { sparse: true });

// 中间件：保存前处理
paymentSchema.pre('save', function(next) {
  this.updatedAt = new Date();

  // 生成支付单号
  if (this.isNew && !this.paymentNumber) {
    const timestamp = Date.now().toString();
    const random = Math.random().toString(36).substr(2, 6).toUpperCase();
    this.paymentNumber = `PAY${timestamp}${random}`;
  }

  // 设置过期时间（默认30分钟）
  if (this.isNew && !this.expiresAt) {
    this.expiresAt = new Date(Date.now() + 30 * 60 * 1000);
  }

  // 设置支付完成时间
  if (this.status === 'success' && !this.paidAt) {
    this.paidAt = new Date();
  }

  next();
});

// 静态方法：创建支付记录
paymentSchema.statics.createPayment = async function(paymentData) {
  try {
    const payment = new this(paymentData);
    await payment.save();
    return payment;
  } catch (error) {
    throw new Error(`创建支付记录失败: ${error.message}`);
  }
};

// 静态方法：根据第三方订单号查找支付记录
paymentSchema.statics.findByThirdPartyOrderId = async function(thirdPartyOrderId) {
  return await this.findOne({ thirdPartyOrderId });
};

// 静态方法：获取用户支付统计
paymentSchema.statics.getUserPaymentStats = async function(userId, timeRange = 'month') {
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
        totalAmount: { $sum: '$amount' }
      }
    }
  ]);

  const result = {
    total: 0,
    totalAmount: 0,
    successCount: 0,
    successAmount: 0,
    failedCount: 0,
    byMethod: {},
    byStatus: {}
  };

  stats.forEach(stat => {
    const { status, method } = stat._id;

    // 按状态统计
    if (!result.byStatus[status]) {
      result.byStatus[status] = { count: 0, amount: 0 };
    }
    result.byStatus[status].count += stat.count;
    result.byStatus[status].amount += stat.totalAmount;

    // 按支付方式统计
    if (!result.byMethod[method]) {
      result.byMethod[method] = { count: 0, amount: 0 };
    }
    result.byMethod[method].count += stat.count;
    result.byMethod[method].amount += stat.totalAmount;

    // 总计
    result.total += stat.count;
    result.totalAmount += stat.totalAmount;

    // 成功支付统计
    if (status === 'success') {
      result.successCount += stat.count;
      result.successAmount += stat.totalAmount;
    }

    // 失败支付统计
    if (status === 'failed') {
      result.failedCount += stat.count;
    }
  });

  return result;
};

// 实例方法：更新支付状态
paymentSchema.methods.updateStatus = async function(status, additionalData = {}) {
  this.status = status;
  this.updatedAt = new Date();

  // 根据状态设置相应字段
  switch (status) {
    case 'success':
      this.paidAt = new Date();
      if (additionalData.thirdPartyTransactionId) {
        this.thirdPartyTransactionId = additionalData.thirdPartyTransactionId;
      }
      if (additionalData.callbackInfo) {
        this.callbackInfo = {
          ...this.callbackInfo,
          ...additionalData.callbackInfo
        };
      }
      break;

    case 'failed':
      if (additionalData.failureReason) {
        this.failureReason = additionalData.failureReason;
      }
      if (additionalData.failureCode) {
        this.failureCode = additionalData.failureCode;
      }
      break;

    case 'refunded':
      if (additionalData.refund) {
        this.refund = {
          ...this.refund,
          ...additionalData.refund
        };
      }
      break;
  }

  await this.save();
  return this;
};

// 实例方法：检查是否已过期
paymentSchema.methods.isExpired = function() {
  return this.expiresAt && new Date() > this.expiresAt;
};

// 实例方法：获取支付状态文本
paymentSchema.methods.getStatusText = function() {
  const statusMap = {
    pending: '待支付',
    processing: '支付中',
    success: '支付成功',
    failed: '支付失败',
    cancelled: '已取消',
    refunded: '已退款'
  };
  return statusMap[this.status] || this.status;
};

// 实例方法：获取支付方式文本
paymentSchema.methods.getPaymentMethodText = function() {
  const methodMap = {
    wechat: '微信支付',
    alipay: '支付宝',
    bank_card: '银行卡',
    balance: '余额支付'
  };
  return methodMap[this.paymentMethod] || this.paymentMethod;
};

// 实例方法：生成支付凭证
paymentSchema.methods.generatePaymentCredential = function() {
  const crypto = require('crypto');
  const data = `${this.paymentNumber}${this.amount}${this.userId}${Date.now()}`;
  return crypto.createHash('md5').update(data).digest('hex');
};

// 虚拟字段：支付状态文本
paymentSchema.virtual('statusText').get(function() {
  return this.getStatusText();
});

// 虚拟字段：支付方式文本
paymentSchema.virtual('methodText').get(function() {
  return this.getPaymentMethodText();
});

// 虚拟字段：是否可退款
paymentSchema.virtual('canRefund').get(function() {
  return this.status === 'success' && (!this.refund || this.refund.status !== 'success');
});

module.exports = mongoose.model('Payment', paymentSchema);