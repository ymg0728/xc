// 🏆 会员系统模型
const mongoose = require('mongoose');

// 会员等级配置模式
const memberLevelSchema = new mongoose.Schema({
  // 等级代码
  level: {
    type: String,
    required: true,
    enum: ['normal', 'vip', 'premium', 'supreme'],
    index: true
  },

  // 等级名称
  name: {
    type: String,
    required: true,
    trim: true
  },

  // 等级颜色
  color: {
    type: String,
    required: true,
    default: '#999999'
  },

  // 折扣率
  discount: {
    type: Number,
    required: true,
    min: 0,
    max: 1,
    default: 1.0
  },

  // 升级条件
  upgradeConditions: {
    // 累计消费金额
    totalSpent: {
      type: Number,
      default: 0,
      min: 0
    },

    // 订单数量
    orderCount: {
      type: Number,
      default: 0,
      min: 0
    },

    // 积分要求
    points: {
      type: Number,
      default: 0,
      min: 0
    }
  },

  // 会员权益
  benefits: {
    // 专享折扣
    exclusiveDiscount: {
      type: Number,
      default: 0,
      min: 0,
      max: 1
    },

    // 积分倍率
    pointsMultiplier: {
      type: Number,
      default: 1,
      min: 1
    },

    // 免邮门槛
    freeShippingThreshold: {
      type: Number,
      default: 99,
      min: 0
    },

    // 专享客服
    dedicatedSupport: {
      type: Boolean,
      default: false
    },

    // 生日礼品
    birthdayGift: {
      type: Boolean,
      default: false
    },

    // 优先发货
    priorityShipping: {
      type: Boolean,
      default: false
    },

    // 专享活动
    exclusiveEvents: {
      type: Boolean,
      default: false
    }
  },

  // 等级排序
  order: {
    type: Number,
    required: true,
    default: 0
  },

  // 是否启用
  isActive: {
    type: Boolean,
    default: true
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
  }
}, { _id: false });

// 会员统计模式
const memberStatsSchema = new mongoose.Schema({
  // 用户ID
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
    index: true
  },

  // 当前会员等级
  currentLevel: {
    type: String,
    enum: ['normal', 'vip', 'premium', 'supreme'],
    default: 'normal',
    index: true
  },

  // 累计消费金额
  totalSpent: {
    type: Number,
    default: 0,
    min: 0
  },

  // 累计订单数量
  orderCount: {
    type: Number,
    default: 0,
    min: 0
  },

  // 当前积分
  currentPoints: {
    type: Number,
    default: 0,
    min: 0
  },

  // 累计积分
  totalPoints: {
    type: Number,
    default: 0,
    min: 0
  },

  // 等级升级历史
  levelHistory: [{
    level: {
      type: String,
      enum: ['normal', 'vip', 'premium', 'supreme'],
      required: true
    },
    upgradeDate: {
      type: Date,
      default: Date.now
    },
    upgradeReason: {
      type: String,
      enum: ['purchase', 'manual', 'system'],
      default: 'purchase'
    }
  }],

  // 积分变动历史
  pointsHistory: [{
    amount: {
      type: Number,
      required: true
    },
    type: {
      type: String,
      enum: ['earn', 'redeem', 'expire', 'adjust'],
      required: true
    },
    source: {
      type: String,
      enum: ['purchase', 'review', 'referral', 'birthday', 'manual', 'system'],
      required: true
    },
    description: {
      type: String,
      required: true
    },
    date: {
      type: Date,
      default: Date.now
    },
    orderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order'
    }
  }],

  // 下次等级升级条件
  nextLevelProgress: {
    targetLevel: {
      type: String,
      enum: ['vip', 'premium', 'supreme']
    },

    // 消费金额进度
    spentProgress: {
      current: {
        type: Number,
        default: 0
      },
      required: {
        type: Number,
        default: 0
      },
      percentage: {
        type: Number,
        default: 0
      }
    },

    // 订单数量进度
    orderProgress: {
      current: {
        type: Number,
        default: 0
      },
      required: {
        type: Number,
        default: 0
      },
      percentage: {
        type: Number,
        default: 0
      }
    },

    // 积分进度
    pointsProgress: {
      current: {
        type: Number,
        default: 0
      },
      required: {
        type: Number,
        default: 0
      },
      percentage: {
        type: Number,
        default: 0
      }
    }
  },

  // 年度统计
  annualStats: {
    year: {
      type: Number,
      default: () => new Date().getFullYear()
    },
    spending: {
      type: Number,
      default: 0
    },
    orders: {
      type: Number,
      default: 0
    },
    pointsEarned: {
      type: Number,
      default: 0
    }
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
  }
});

// 会员配置模式
const memberConfigSchema = new mongoose.Schema({
  // 配置名称
  name: {
    type: String,
    required: true,
    default: 'default'
  },

  // 等级配置
  levels: [memberLevelSchema],

  // 积分规则
  pointsRules: {
    // 消费积分比例 (1元 = ? 积分)
    earnRate: {
      type: Number,
      default: 1,
      min: 0
    },

    // 积分兑换比例 (多少积分 = 1元)
    redeemRate: {
      type: Number,
      default: 100,
      min: 1
    },

    // 积分过期时间 (天)
    expireDays: {
      type: Number,
      default: 365,
      min: 0
    },

    // 单次最大使用积分
    maxUsePoints: {
      type: Number,
      default: 10000,
      min: 0
    },

    // 积分使用比例限制
    maxUsePercentage: {
      type: Number,
      default: 0.5,
      min: 0,
      max: 1
    }
  },

  // 是否启用
  isActive: {
    type: Boolean,
    default: true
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
  }
});

// 中间件：更新时间
memberStatsSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

memberConfigSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

// 静态方法：获取会员配置
memberConfigSchema.statics.getActiveConfig = async function() {
  const config = await this.findOne({ isActive: true }).lean();

  if (!config) {
    // 创建默认配置
    const defaultConfig = new this({
      name: 'default',
      levels: [
        {
          level: 'normal',
          name: '普通会员',
          color: '#999999',
          discount: 1.0,
          upgradeConditions: { totalSpent: 0, orderCount: 0, points: 0 },
          benefits: {
            pointsMultiplier: 1,
            freeShippingThreshold: 99
          },
          order: 1
        },
        {
          level: 'vip',
          name: 'VIP会员',
          color: '#FFD700',
          discount: 0.95,
          upgradeConditions: { totalSpent: 1000, orderCount: 5, points: 500 },
          benefits: {
            pointsMultiplier: 2,
            freeShippingThreshold: 59,
            birthdayGift: true
          },
          order: 2
        },
        {
          level: 'premium',
          name: '高级会员',
          color: '#FF6B35',
          discount: 0.9,
          upgradeConditions: { totalSpent: 5000, orderCount: 20, points: 2000 },
          benefits: {
            pointsMultiplier: 3,
            freeShippingThreshold: 0,
            birthdayGift: true,
            dedicatedSupport: true,
            priorityShipping: true
          },
          order: 3
        },
        {
          level: 'supreme',
          name: '至尊会员',
          color: '#8A2BE2',
          discount: 0.85,
          upgradeConditions: { totalSpent: 20000, orderCount: 50, points: 8000 },
          benefits: {
            pointsMultiplier: 5,
            freeShippingThreshold: 0,
            birthdayGift: true,
            dedicatedSupport: true,
            priorityShipping: true,
            exclusiveEvents: true
          },
          order: 4
        }
      ]
    });

    return await defaultConfig.save();
  }

  return config;
};

// 实例方法：检查并更新会员等级
memberStatsSchema.methods.checkAndUpdateLevel = async function() {
  const config = await mongoose.model('MemberConfig').getActiveConfig();
  const levels = config.levels.sort((a, b) => b.order - a.order); // 从高到低排序

  let newLevel = 'normal';

  // 检查是否满足更高等级条件
  for (const level of levels) {
    const conditions = level.upgradeConditions;

    if (this.totalSpent >= conditions.totalSpent &&
        this.orderCount >= conditions.orderCount &&
        this.currentPoints >= conditions.points) {
      newLevel = level.level;
      break;
    }
  }

  // 如果等级有变化
  if (newLevel !== this.currentLevel) {
    // 记录等级升级历史
    this.levelHistory.push({
      level: newLevel,
      upgradeDate: new Date(),
      upgradeReason: 'purchase'
    });

    this.currentLevel = newLevel;
    await this.save();

    return {
      upgraded: true,
      oldLevel: this.currentLevel,
      newLevel: newLevel,
      levelConfig: levels.find(l => l.level === newLevel)
    };
  }

  return { upgraded: false };
};

// 实例方法：更新升级进度
memberStatsSchema.methods.updateNextLevelProgress = async function() {
  const config = await mongoose.model('MemberConfig').getActiveConfig();
  const levels = config.levels.sort((a, b) => a.order - b.order);

  const currentLevelIndex = levels.findIndex(l => l.level === this.currentLevel);
  const nextLevel = levels[currentLevelIndex + 1];

  if (!nextLevel) {
    this.nextLevelProgress = {};
    return;
  }

  const conditions = nextLevel.upgradeConditions;

  this.nextLevelProgress = {
    targetLevel: nextLevel.level,
    spentProgress: {
      current: this.totalSpent,
      required: conditions.totalSpent,
      percentage: Math.min((this.totalSpent / conditions.totalSpent) * 100, 100)
    },
    orderProgress: {
      current: this.orderCount,
      required: conditions.orderCount,
      percentage: Math.min((this.orderCount / conditions.orderCount) * 100, 100)
    },
    pointsProgress: {
      current: this.currentPoints,
      required: conditions.points,
      percentage: Math.min((this.currentPoints / conditions.points) * 100, 100)
    }
  };
};

// 实例方法：添加积分
memberStatsSchema.methods.addPoints = function(amount, source, description, orderId = null) {
  this.currentPoints += amount;
  this.totalPoints += amount;

  this.pointsHistory.push({
    amount: amount,
    type: 'earn',
    source: source,
    description: description,
    date: new Date(),
    orderId: orderId
  });

  return this.save();
};

// 实例方法：扣减积分
memberStatsSchema.methods.deductPoints = function(amount, source, description, orderId = null) {
  if (this.currentPoints < amount) {
    throw new Error('积分不足');
  }

  this.currentPoints -= amount;

  this.pointsHistory.push({
    amount: -amount,
    type: 'redeem',
    source: source,
    description: description,
    date: new Date(),
    orderId: orderId
  });

  return this.save();
};

// 创建模型
const MemberConfig = mongoose.model('MemberConfig', memberConfigSchema);
const MemberStats = mongoose.model('MemberStats', memberStatsSchema);

module.exports = {
  MemberConfig,
  MemberStats
};