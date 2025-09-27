// 📍 收货地址模型
const mongoose = require('mongoose');

const addressSchema = new mongoose.Schema({
  // 用户ID
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },

  // 收货人姓名
  receiverName: {
    type: String,
    required: true,
    trim: true,
    maxlength: 20
  },

  // 收货人电话
  phone: {
    type: String,
    required: true,
    match: /^1[3-9]\d{9}$/
  },

  // 省份
  province: {
    type: String,
    required: true,
    trim: true
  },

  // 城市
  city: {
    type: String,
    required: true,
    trim: true
  },

  // 区县
  district: {
    type: String,
    required: true,
    trim: true
  },

  // 详细地址
  detail: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },

  // 邮政编码
  zipCode: {
    type: String,
    match: /^\d{6}$/
  },

  // 地址标签（家、公司、学校等）
  tag: {
    type: String,
    trim: true,
    maxlength: 10
  },

  // 是否为默认地址
  isDefault: {
    type: Boolean,
    default: false
  },

  // 经度
  longitude: {
    type: Number,
    min: -180,
    max: 180
  },

  // 纬度
  latitude: {
    type: Number,
    min: -90,
    max: 90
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

// 索引
addressSchema.index({ userId: 1, isDefault: -1 });

// 中间件：保存前更新时间
addressSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

// 虚拟字段：完整地址
addressSchema.virtual('fullAddress').get(function() {
  return `${this.province}${this.city}${this.district}${this.detail}`;
});

module.exports = mongoose.model('Address', addressSchema);