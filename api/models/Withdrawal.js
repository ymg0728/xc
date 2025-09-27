// 💸 提现记录模型
const mongoose = require('mongoose');

const withdrawalSchema = new mongoose.Schema({
  // 提现单号
  withdrawalNumber: {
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

  // 提现金额
  amount: {
    type: Number,
    required: true,
    min: 1
  },

  // 手续费
  feeAmount: {
    type: Number,
    default: 0,
    min: 0
  },

  // 实际到账金额
  actualAmount: {
    type: Number,
    required: true,
    min: 0
  },

  // 收款银行卡信息
  bankCard: {
    // 银行卡ID
    cardId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'BankCard',
      required: true
    },
    // 银行名称
    bankName: {
      type: String,
      required: true
    },
    // 银行代码
    bankCode: String,
    // 卡号后四位
    cardNumberLast4: {
      type: String,
      required: true,
      length: 4
    },
    // 持卡人姓名
    cardholderName: {
      type: String,
      required: true
    },
    // 卡类型
    cardType: {
      type: String,
      enum: ['debit', 'credit'],
      default: 'debit'
    }
  },

  // 提现状态
  status: {
    type: String,
    enum: ['pending', 'processing', 'success', 'failed', 'cancelled'],
    default: 'pending',
    index: true
  },

  // 处理状态描述
  statusDescription: {
    type: String,
    maxlength: 200
  },

  // 申请时间
  appliedAt: {
    type: Date,
    default: Date.now,
    index: true
  },

  // 审核时间
  reviewedAt: {
    type: Date
  },

  // 处理时间
  processedAt: {
    type: Date
  },

  // 到账时间
  completedAt: {
    type: Date
  },

  // 审核人员ID
  reviewerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },

  // 审核备注
  reviewNote: {
    type: String,
    maxlength: 500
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

  // 第三方处理批次号
  batchNumber: {
    type: String,
    index: true
  },

  // 银行流水号
  bankTransactionId: {
    type: String,
    index: true
  },

  // 手续费规则
  feeRule: {
    // 规则类型
    type: {
      type: String,
      enum: ['free', 'fixed', 'percentage'],
      default: 'free'
    },
    // 免费次数
    freeCount: {
      type: Number,
      default: 3
    },
    // 固定费用
    fixedAmount: {
      type: Number,
      default: 2
    },
    // 百分比费用
    percentage: {
      type: Number,
      default: 0
    },
    // 最低费用
    minAmount: {
      type: Number,
      default: 0
    },
    // 最高费用
    maxAmount: {
      type: Number,
      default: 20
    }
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
withdrawalSchema.index({ userId: 1, createdAt: -1 });
withdrawalSchema.index({ status: 1, createdAt: -1 });
withdrawalSchema.index({ appliedAt: 1, status: 1 });

// 中间件：保存前处理
withdrawalSchema.pre('save', function(next) {
  this.updatedAt = new Date();

  // 生成提现单号
  if (this.isNew && !this.withdrawalNumber) {
    const timestamp = Date.now().toString();
    const random = Math.random().toString(36).substr(2, 6).toUpperCase();
    this.withdrawalNumber = `WDW${timestamp}${random}`;
  }

  // 计算实际到账金额
  if (!this.actualAmount || this.actualAmount === this.amount) {
    this.actualAmount = Math.max(0, this.amount - this.feeAmount);
  }

  // 设置各阶段时间
  if (this.status === 'processing' && !this.reviewedAt) {
    this.reviewedAt = new Date();
  }

  if (this.status === 'processing' && !this.processedAt) {
    this.processedAt = new Date();
  }

  if (this.status === 'success' && !this.completedAt) {
    this.completedAt = new Date();
  }

  next();
});

// 静态方法：创建提现申请
withdrawalSchema.statics.createWithdrawal = async function(withdrawalData) {
  const session = await mongoose.startSession();

  try {
    const result = await session.withTransaction(async () => {
      const User = mongoose.model('User');
      const BalanceRecord = mongoose.model('BalanceRecord');

      // 检查用户余额
      const user = await User.findById(withdrawalData.userId).session(session);
      if (!user) {
        throw new Error('用户不存在');
      }

      if (user.balance < withdrawalData.amount) {
        throw new Error('余额不足');
      }

      // 计算手续费
      const feeAmount = await this.calculateFee(withdrawalData.userId, withdrawalData.amount);

      // 创建提现记录
      const withdrawal = new this({
        ...withdrawalData,
        feeAmount,
        actualAmount: withdrawalData.amount - feeAmount,
        appliedAt: new Date()
      });

      await withdrawal.save({ session });

      // 冻结用户余额
      await User.updateOne(
        { _id: withdrawalData.userId },
        {
          $inc: {
            balance: -withdrawalData.amount,
            frozenBalance: withdrawalData.amount
          },
          updatedAt: new Date()
        },
        { session }
      );

      // 创建余额记录
      await BalanceRecord.createRecord({
        userId: withdrawalData.userId,
        type: 'withdrawal',
        amount: -withdrawalData.amount,
        description: `申请提现 - ${withdrawal.withdrawalNumber}`,
        withdrawalId: withdrawal._id,
        status: 'pending'
      });

      return withdrawal;
    });

    return result;
  } finally {
    await session.endSession();
  }
};

// 静态方法：计算手续费
withdrawalSchema.statics.calculateFee = async function(userId, amount) {
  // 获取今日提现次数
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const todayCount = await this.countDocuments({
    userId: new mongoose.Types.ObjectId(userId),
    appliedAt: { $gte: today, $lt: tomorrow },
    status: { $in: ['success', 'processing'] }
  });

  // 每日前3次免费，之后每笔2元
  const freeCount = 3;
  const fixedFee = 2;

  return todayCount >= freeCount ? fixedFee : 0;
};

// 静态方法：处理提现成功
withdrawalSchema.statics.processWithdrawalSuccess = async function(withdrawalId, processInfo = {}) {
  const session = await mongoose.startSession();

  try {
    const result = await session.withTransaction(async () => {
      const User = mongoose.model('User');
      const BalanceRecord = mongoose.model('BalanceRecord');

      // 获取提现记录
      const withdrawal = await this.findById(withdrawalId).session(session);
      if (!withdrawal) {
        throw new Error('提现记录不存在');
      }

      if (withdrawal.status === 'success') {
        throw new Error('提现记录已处理');
      }

      // 更新提现状态
      withdrawal.status = 'success';
      withdrawal.completedAt = new Date();
      withdrawal.statusDescription = '提现成功';

      if (processInfo.bankTransactionId) {
        withdrawal.bankTransactionId = processInfo.bankTransactionId;
      }
      if (processInfo.batchNumber) {
        withdrawal.batchNumber = processInfo.batchNumber;
      }

      await withdrawal.save({ session });

      // 减少冻结余额
      await User.updateOne(
        { _id: withdrawal.userId },
        {
          $inc: { frozenBalance: -withdrawal.amount },
          updatedAt: new Date()
        },
        { session }
      );

      // 更新余额记录状态
      await BalanceRecord.updateOne(
        { withdrawalId: withdrawal._id },
        {
          status: 'completed',
          processedAt: new Date()
        },
        { session }
      );

      return withdrawal;
    });

    return result;
  } finally {
    await session.endSession();
  }
};

// 静态方法：处理提现失败
withdrawalSchema.statics.processWithdrawalFailure = async function(withdrawalId, failureInfo = {}) {
  const session = await mongoose.startSession();

  try {
    const result = await session.withTransaction(async () => {
      const User = mongoose.model('User');
      const BalanceRecord = mongoose.model('BalanceRecord');

      // 获取提现记录
      const withdrawal = await this.findById(withdrawalId).session(session);
      if (!withdrawal) {
        throw new Error('提现记录不存在');
      }

      if (withdrawal.status === 'failed') {
        throw new Error('提现记录已标记为失败');
      }

      // 更新提现状态
      withdrawal.status = 'failed';
      withdrawal.failureReason = failureInfo.reason || '提现失败';
      withdrawal.failureCode = failureInfo.code;
      withdrawal.statusDescription = failureInfo.reason || '提现失败';

      await withdrawal.save({ session });

      // 恢复用户余额
      await User.updateOne(
        { _id: withdrawal.userId },
        {
          $inc: {
            balance: withdrawal.amount,
            frozenBalance: -withdrawal.amount
          },
          updatedAt: new Date()
        },
        { session }
      );

      // 创建退还余额记录
      await BalanceRecord.createRecord({
        userId: withdrawal.userId,
        type: 'refund',
        amount: withdrawal.amount,
        description: `提现失败退还 - ${withdrawal.withdrawalNumber}`,
        withdrawalId: withdrawal._id
      });

      return withdrawal;
    });

    return result;
  } finally {
    await session.endSession();
  }
};

// 静态方法：获取用户提现统计
withdrawalSchema.statics.getUserWithdrawalStats = async function(userId, timeRange = 'month') {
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
        appliedAt: { $gte: startDate }
      }
    },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
        totalAmount: { $sum: '$amount' },
        totalFeeAmount: { $sum: '$feeAmount' },
        totalActualAmount: { $sum: '$actualAmount' }
      }
    }
  ]);

  const result = {
    total: 0,
    totalAmount: 0,
    totalFeeAmount: 0,
    totalActualAmount: 0,
    successCount: 0,
    successAmount: 0,
    byStatus: {}
  };

  stats.forEach(stat => {
    result.byStatus[stat._id] = {
      count: stat.count,
      amount: stat.totalAmount,
      feeAmount: stat.totalFeeAmount,
      actualAmount: stat.totalActualAmount
    };

    result.total += stat.count;
    result.totalAmount += stat.totalAmount;
    result.totalFeeAmount += stat.totalFeeAmount;
    result.totalActualAmount += stat.totalActualAmount;

    if (stat._id === 'success') {
      result.successCount = stat.count;
      result.successAmount = stat.totalAmount;
    }
  });

  return result;
};

// 实例方法：获取状态文本
withdrawalSchema.methods.getStatusText = function() {
  const statusMap = {
    pending: '审核中',
    processing: '处理中',
    success: '提现成功',
    failed: '提现失败',
    cancelled: '已取消'
  };
  return statusMap[this.status] || this.status;
};

// 实例方法：检查是否可以取消
withdrawalSchema.methods.canCancel = function() {
  return this.status === 'pending';
};

// 实例方法：取消提现
withdrawalSchema.methods.cancel = async function(reason = '用户取消') {
  if (!this.canCancel()) {
    throw new Error('当前状态不允许取消');
  }

  const session = await mongoose.startSession();

  try {
    const result = await session.withTransaction(async () => {
      const User = mongoose.model('User');
      const BalanceRecord = mongoose.model('BalanceRecord');

      // 更新提现状态
      this.status = 'cancelled';
      this.failureReason = reason;
      this.statusDescription = reason;
      await this.save({ session });

      // 恢复用户余额
      await User.updateOne(
        { _id: this.userId },
        {
          $inc: {
            balance: this.amount,
            frozenBalance: -this.amount
          },
          updatedAt: new Date()
        },
        { session }
      );

      // 创建退还余额记录
      await BalanceRecord.createRecord({
        userId: this.userId,
        type: 'refund',
        amount: this.amount,
        description: `取消提现退还 - ${this.withdrawalNumber}`,
        withdrawalId: this._id
      });

      return this;
    });

    return result;
  } finally {
    await session.endSession();
  }
};

// 虚拟字段：状态文本
withdrawalSchema.virtual('statusText').get(function() {
  return this.getStatusText();
});

// 虚拟字段：银行卡显示
withdrawalSchema.virtual('bankCardDisplay').get(function() {
  return `${this.bankCard.bankName}(${this.bankCard.cardNumberLast4})`;
});

module.exports = mongoose.model('Withdrawal', withdrawalSchema);