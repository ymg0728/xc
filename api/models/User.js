// 👤 用户数据模型
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  // 微信相关信息
  openid: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  unionid: {
    type: String,
    sparse: true,
    index: true
  },
  sessionKey: String, // 微信会话密钥 (敏感信息，仅用于解密)

  // 基本信息
  nickname: {
    type: String,
    default: '微信用户',
    maxlength: 50
  },
  avatar: {
    type: String,
    default: ''
  },
  gender: {
    type: Number,
    enum: [0, 1, 2], // 0: 未知, 1: 男, 2: 女
    default: 0
  },
  language: {
    type: String,
    default: 'zh_CN'
  },
  country: String,
  province: String,
  city: String,

  // 联系信息
  phone: {
    type: String,
    sparse: true,
    index: true,
    validate: {
      validator: function(v) {
        return !v || /^1[3-9]\d{9}$/.test(v);
      },
      message: '手机号格式不正确'
    }
  },
  email: {
    type: String,
    sparse: true,
    lowercase: true,
    validate: {
      validator: function(v) {
        return !v || /^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/.test(v);
      },
      message: '邮箱格式不正确'
    }
  },

  // 会员信息
  memberLevel: {
    type: String,
    enum: ['normal', 'vip', 'premium', 'supreme'],
    default: 'normal',
    index: true
  },
  memberExpireAt: Date, // 会员到期时间
  memberPoints: { // 会员积分
    type: Number,
    default: 0,
    min: 0
  },

  // 消费统计
  totalSpent: {
    type: Number,
    default: 0,
    min: 0
  },
  totalOrders: {
    type: Number,
    default: 0,
    min: 0
  },

  // 收货地址
  addresses: [{
    name: {
      type: String,
      required: true,
      maxlength: 20
    },
    phone: {
      type: String,
      required: true,
      validate: {
        validator: function(v) {
          return /^1[3-9]\d{9}$/.test(v);
        },
        message: '手机号格式不正确'
      }
    },
    province: {
      type: String,
      required: true
    },
    city: {
      type: String,
      required: true
    },
    district: {
      type: String,
      required: true
    },
    detail: {
      type: String,
      required: true,
      maxlength: 200
    },
    postalCode: String,
    isDefault: {
      type: Boolean,
      default: false
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],

  // 偏好设置
  preferences: {
    notifications: {
      orderUpdate: { type: Boolean, default: true },
      promotions: { type: Boolean, default: true },
      newProducts: { type: Boolean, default: false }
    },
    language: {
      type: String,
      default: 'zh-CN'
    },
    currency: {
      type: String,
      default: 'CNY'
    }
  },

  // 状态信息
  status: {
    type: String,
    enum: ['active', 'inactive', 'banned'],
    default: 'active',
    index: true
  },
  isEmailVerified: {
    type: Boolean,
    default: false
  },
  isPhoneVerified: {
    type: Boolean,
    default: false
  },

  // 登录信息
  lastLoginAt: Date,
  lastLoginIP: String,
  loginCount: {
    type: Number,
    default: 0
  },

  // 安全信息
  passwordHash: String, // 如果需要额外密码
  twoFactorEnabled: {
    type: Boolean,
    default: false
  },

  // 统计信息
  profileCompleteness: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  }

}, {
  timestamps: true,
  toJSON: {
    virtuals: true,
    transform: function(doc, ret) {
      // 删除敏感信息
      delete ret.sessionKey;
      delete ret.passwordHash;
      delete ret.__v;
      return ret;
    }
  },
  toObject: { virtuals: true }
});

// 索引定义
userSchema.index({ openid: 1 }, { unique: true });
userSchema.index({ phone: 1 }, { sparse: true });
userSchema.index({ email: 1 }, { sparse: true });
userSchema.index({ memberLevel: 1, status: 1 });
userSchema.index({ createdAt: -1 });
userSchema.index({ lastLoginAt: -1 });

// 虚拟字段
userSchema.virtual('memberLevelText').get(function() {
  const levels = {
    normal: '普通会员',
    silver: '银牌会员',
    gold: '金牌会员',
    diamond: '钻石会员'
  };
  return levels[this.memberLevel];
});

userSchema.virtual('statusText').get(function() {
  const statuses = {
    active: '正常',
    inactive: '未激活',
    banned: '已禁用'
  };
  return statuses[this.status];
});

userSchema.virtual('defaultAddress').get(function() {
  return this.addresses.find(addr => addr.isDefault) || this.addresses[0];
});

userSchema.virtual('fullAddress').get(function() {
  const addr = this.defaultAddress;
  if (!addr) return '';
  return `${addr.province}${addr.city}${addr.district}${addr.detail}`;
});

// 实例方法
userSchema.methods.isMember = function() {
  return this.memberLevel !== 'normal' &&
         this.memberExpireAt &&
         this.memberExpireAt > new Date();
};

userSchema.methods.isActive = function() {
  return this.status === 'active';
};

userSchema.methods.updateLoginInfo = function(ip) {
  this.lastLoginAt = new Date();
  this.lastLoginIP = ip;
  this.loginCount += 1;
  return this.save();
};

userSchema.methods.addAddress = function(addressData) {
  // 如果是第一个地址或设置为默认，清除其他默认地址
  if (addressData.isDefault || this.addresses.length === 0) {
    this.addresses.forEach(addr => {
      addr.isDefault = false;
    });
    addressData.isDefault = true;
  }

  this.addresses.push(addressData);
  return this.save();
};

userSchema.methods.setDefaultAddress = function(addressId) {
  this.addresses.forEach(addr => {
    addr.isDefault = addr._id.toString() === addressId;
  });
  return this.save();
};

userSchema.methods.calculateProfileCompleteness = function() {
  let score = 20; // 基础分

  if (this.nickname && this.nickname !== '微信用户') score += 10;
  if (this.avatar) score += 10;
  if (this.phone) score += 20;
  if (this.email) score += 15;
  if (this.addresses.length > 0) score += 25;

  this.profileCompleteness = score;
  return score;
};

userSchema.methods.upgradeToMember = function(level, months = 12) {
  this.memberLevel = level;
  this.memberExpireAt = new Date(Date.now() + months * 30 * 24 * 60 * 60 * 1000);
  return this.save();
};

userSchema.methods.addPoints = function(points) {
  this.memberPoints += points;
  return this.save();
};

userSchema.methods.consumePoints = function(points) {
  if (this.memberPoints >= points) {
    this.memberPoints -= points;
    return this.save();
  }
  throw new Error('积分不足');
};

// 静态方法
userSchema.statics.findByOpenid = function(openid) {
  return this.findOne({ openid, status: 'active' });
};

userSchema.statics.findByPhone = function(phone) {
  return this.findOne({ phone, status: 'active' });
};

userSchema.statics.getMemberStats = function() {
  return this.aggregate([
    {
      $group: {
        _id: '$memberLevel',
        count: { $sum: 1 },
        totalSpent: { $sum: '$totalSpent' },
        avgSpent: { $avg: '$totalSpent' }
      }
    }
  ]);
};

userSchema.statics.getActiveUsers = function(days = 30) {
  const date = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  return this.find({
    lastLoginAt: { $gte: date },
    status: 'active'
  });
};

// 中间件
userSchema.pre('save', function(next) {
  // 计算用户档案完整度
  this.calculateProfileCompleteness();
  next();
});

userSchema.pre('save', function(next) {
  // 确保只有一个默认地址
  const defaultAddresses = this.addresses.filter(addr => addr.isDefault);
  if (defaultAddresses.length > 1) {
    this.addresses.forEach((addr, index) => {
      addr.isDefault = index === 0;
    });
  }
  next();
});

// 删除用户时的清理工作
userSchema.pre('remove', function(next) {
  // 这里可以添加删除相关数据的逻辑
  // 例如删除用户的订单、评论等
  next();
});

module.exports = mongoose.model('User', userSchema);