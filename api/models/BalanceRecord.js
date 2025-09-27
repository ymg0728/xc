// 💰 用户余额变动记录模型
const mongoose = require('mongoose');

const balanceRecordSchema = new mongoose.Schema({
  // 用户ID
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },

  // 交易类型
  type: {
    type: String,
    enum: [
      'recharge',      // 充值
      'refund',        // 退款
      'payment',       // 支付
      'withdrawal',    // 提现
      'transfer_in',   // 转入
      'transfer_out',  // 转出
      'reward',        // 奖励
      'penalty',       // 扣款
      'adjustment'     // 调整
    ],
    required: true,
    index: true
  },

  // 变动金额（正数表示增加，负数表示减少）
  amount: {
    type: Number,
    required: true
  },

  // 变动前余额
  balanceBefore: {
    type: Number,
    required: true,
    min: 0
  },

  // 变动后余额
  balanceAfter: {
    type: Number,
    required: true,
    min: 0
  },

  // 交易描述
  description: {
    type: String,
    required: true,
    maxlength: 200
  },

  // 关联订单ID
  orderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order'
  },

  // 关联充值记录ID
  rechargeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Recharge'
  },

  // 关联提现记录ID
  withdrawalId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Withdrawal'
  },

  // 支付方式（充值和支付时使用）
  paymentMethod: {
    type: String,
    enum: ['wechat', 'alipay', 'bank_card', 'balance', 'admin']
  },

  // 第三方交易号
  transactionId: {
    type: String,
    index: true
  },

  // 交易状态
  status: {
    type: String,
    enum: ['pending', 'completed', 'failed', 'cancelled'],
    default: 'completed',
    index: true
  },

  // 失败原因
  failureReason: {
    type: String,
    maxlength: 200
  },

  // 操作者ID（管理员操作时）
  operatorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },

  // 操作者备注
  operatorNote: {
    type: String,
    maxlength: 500
  },

  // 创建时间
  createdAt: {
    type: Date,
    default: Date.now,
    index: true
  },

  // 处理时间
  processedAt: {
    type: Date
  },

  // 附加数据
  metadata: {
    type: mongoose.Schema.Types.Mixed
  }
});

// 复合索引
balanceRecordSchema.index({ userId: 1, createdAt: -1 });
balanceRecordSchema.index({ userId: 1, type: 1, createdAt: -1 });
balanceRecordSchema.index({ type: 1, status: 1, createdAt: -1 });
balanceRecordSchema.index({ transactionId: 1 }, { sparse: true });

// 中间件：保存前验证余额逻辑
balanceRecordSchema.pre('save', function(next) {
  // 验证余额计算是否正确
  const expectedBalance = this.balanceBefore + this.amount;
  if (Math.abs(expectedBalance - this.balanceAfter) > 0.01) {
    return next(new Error('余额计算错误'));
  }

  // 验证余额不能为负
  if (this.balanceAfter < 0) {
    return next(new Error('余额不能为负'));
  }

  // 设置处理时间
  if (this.status === 'completed' && !this.processedAt) {
    this.processedAt = new Date();
  }

  next();
});

// 静态方法：创建余额记录
balanceRecordSchema.statics.createRecord = async function(data) {
  const session = await mongoose.startSession();

  try {
    const result = await session.withTransaction(async () => {
      const User = mongoose.model('User');

      // 获取用户当前余额
      const user = await User.findById(data.userId).session(session);
      if (!user) {
        throw new Error('用户不存在');
      }

      const balanceBefore = user.balance || 0;
      const balanceAfter = balanceBefore + data.amount;

      // 检查余额是否足够（对于减少余额的操作）
      if (balanceAfter < 0) {
        throw new Error('余额不足');
      }

      // 创建余额记录
      const record = new this({
        ...data,
        balanceBefore,
        balanceAfter,
        status: data.status || 'completed'
      });

      await record.save({ session });

      // 更新用户余额
      await User.updateOne(
        { _id: data.userId },
        {
          balance: balanceAfter,
          updatedAt: new Date()
        },
        { session }
      );

      return record;
    });

    return result;
  } finally {
    await session.endSession();
  }
};

// 静态方法：获取用户余额记录
balanceRecordSchema.statics.getUserRecords = async function(userId, options = {}) {
  const {
    type = null,
    status = null,
    startDate = null,
    endDate = null,
    page = 1,
    limit = 20
  } = options;

  const query = { userId };

  if (type) query.type = type;
  if (status) query.status = status;

  if (startDate || endDate) {
    query.createdAt = {};
    if (startDate) query.createdAt.$gte = new Date(startDate);
    if (endDate) query.createdAt.$lte = new Date(endDate);
  }

  const records = await this.find(query)
    .populate('orderId', 'orderNumber totalAmount')
    .populate('operatorId', 'nickname')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit)
    .lean();

  const total = await this.countDocuments(query);

  return {
    records,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit)
    }
  };
};

// 静态方法：获取用户余额统计
balanceRecordSchema.statics.getUserBalanceStats = async function(userId, options = {}) {
  const {
    startDate = null,
    endDate = null
  } = options;

  const matchQuery = { userId };

  if (startDate || endDate) {
    matchQuery.createdAt = {};
    if (startDate) matchQuery.createdAt.$gte = new Date(startDate);
    if (endDate) matchQuery.createdAt.$lte = new Date(endDate);
  }

  const stats = await this.aggregate([
    { $match: matchQuery },
    {
      $group: {
        _id: {
          type: '$type',
          status: '$status'
        },
        count: { $sum: 1 },
        totalAmount: { $sum: '$amount' }
      }
    },
    {
      $group: {
        _id: '$_id.type',
        completed: {
          $sum: {
            $cond: [{ $eq: ['$_id.status', 'completed'] }, '$totalAmount', 0]
          }
        },
        pending: {
          $sum: {
            $cond: [{ $eq: ['$_id.status', 'pending'] }, '$totalAmount', 0]
          }
        },
        count: { $sum: '$count' }
      }
    }
  ]);

  const result = {
    totalIncome: 0,    // 总收入
    totalExpense: 0,   // 总支出
    pendingAmount: 0,  // 待处理金额
    byType: {}
  };

  stats.forEach(stat => {
    result.byType[stat._id] = {
      completed: stat.completed,
      pending: stat.pending,
      count: stat.count
    };

    if (stat.completed > 0) {
      result.totalIncome += stat.completed;
    } else {
      result.totalExpense += Math.abs(stat.completed);
    }

    result.pendingAmount += Math.abs(stat.pending);
  });

  return result;
};

// 静态方法：管理员调整余额
balanceRecordSchema.statics.adminAdjustBalance = async function(data) {
  const {
    userId,
    amount,
    description,
    operatorId,
    operatorNote = ''
  } = data;

  return await this.createRecord({
    userId,
    type: 'adjustment',
    amount,
    description,
    operatorId,
    operatorNote,
    paymentMethod: 'admin'
  });
};

// 实例方法：格式化显示金额
balanceRecordSchema.methods.getFormattedAmount = function() {
  const prefix = this.amount >= 0 ? '+' : '';
  return `${prefix}¥${this.amount.toFixed(2)}`;
};

// 实例方法：获取类型显示文本
balanceRecordSchema.methods.getTypeText = function() {
  const typeMap = {
    recharge: '充值',
    refund: '退款',
    payment: '支付',
    withdrawal: '提现',
    transfer_in: '转入',
    transfer_out: '转出',
    reward: '奖励',
    penalty: '扣款',
    adjustment: '调整'
  };

  return typeMap[this.type] || this.type;
};

// 虚拟字段：格式化金额
balanceRecordSchema.virtual('formattedAmount').get(function() {
  return this.getFormattedAmount();
});

// 虚拟字段：类型文本
balanceRecordSchema.virtual('typeText').get(function() {
  return this.getTypeText();
});

module.exports = mongoose.model('BalanceRecord', balanceRecordSchema);