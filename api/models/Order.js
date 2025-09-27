// 📦 订单模型
const mongoose = require('mongoose');

// 订单商品子模式
const orderItemSchema = new mongoose.Schema({
  // 商品ID
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },

  // 商品快照信息（下单时的商品信息）
  productSnapshot: {
    name: { type: String, required: true },
    description: String,
    images: [String],
    price: { type: Number, required: true },
    originalPrice: Number,
    specifications: [{
      name: String,
      value: String
    }],
    category: String,
    brand: String,
    unit: String
  },

  // 商品规格选择
  selectedSpecs: [{
    name: String,
    value: String
  }],

  // 购买数量
  quantity: {
    type: Number,
    required: true,
    min: 1
  },

  // 单价（下单时的价格）
  price: {
    type: Number,
    required: true,
    min: 0
  },

  // 小计金额
  subtotal: {
    type: Number,
    required: true,
    min: 0
  }
}, { _id: false });

const orderSchema = new mongoose.Schema({
  // 订单号
  orderNumber: {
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

  // 订单状态
  status: {
    type: String,
    enum: [
      'pending_payment',    // 待付款
      'paid',              // 已付款
      'processing',        // 处理中
      'shipped',           // 已发货
      'delivered',         // 已送达
      'completed',         // 已完成
      'cancelled',         // 已取消
      'refunding',         // 退款中
      'refunded'           // 已退款
    ],
    default: 'pending_payment',
    index: true
  },

  // 订单类型
  type: {
    type: String,
    enum: ['normal', 'group_buy', 'pre_order', 'gift'],
    default: 'normal'
  },

  // 订单商品列表
  items: [orderItemSchema],

  // 商品总金额
  itemsAmount: {
    type: Number,
    required: true,
    min: 0
  },

  // 运费
  shippingFee: {
    type: Number,
    default: 0,
    min: 0
  },

  // 优惠券优惠金额
  couponDiscount: {
    type: Number,
    default: 0,
    min: 0
  },

  // 会员折扣金额
  memberDiscount: {
    type: Number,
    default: 0,
    min: 0
  },

  // 其他优惠金额
  otherDiscount: {
    type: Number,
    default: 0,
    min: 0
  },

  // 订单总金额
  totalAmount: {
    type: Number,
    required: true,
    min: 0
  },

  // 实际支付金额
  paidAmount: {
    type: Number,
    default: 0,
    min: 0
  },

  // 支付方式
  paymentMethod: {
    type: String,
    enum: ['wechat', 'alipay', 'bank_card', 'balance', 'cod'], // cod: 货到付款
    index: true
  },

  // 支付状态
  paymentStatus: {
    type: String,
    enum: ['unpaid', 'paid', 'partial', 'refunded'],
    default: 'unpaid',
    index: true
  },

  // 第三方支付订单号
  paymentOrderId: {
    type: String,
    index: true
  },

  // 支付时间
  paidAt: {
    type: Date,
    index: true
  },

  // 使用的优惠券
  usedCoupons: [{
    userCouponId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'UserCoupon'
    },
    couponName: String,
    discountAmount: Number
  }],

  // 收货地址信息
  shippingAddress: {
    receiverName: { type: String, required: true },
    phone: { type: String, required: true },
    province: { type: String, required: true },
    city: { type: String, required: true },
    district: { type: String, required: true },
    detail: { type: String, required: true },
    zipCode: String,
    fullAddress: String
  },

  // 物流信息
  shipping: {
    // 物流公司
    company: String,
    // 运单号
    trackingNumber: String,
    // 发货时间
    shippedAt: Date,
    // 预计送达时间
    estimatedDelivery: Date,
    // 实际送达时间
    deliveredAt: Date,
    // 物流状态
    status: {
      type: String,
      enum: ['pending', 'picked_up', 'in_transit', 'out_for_delivery', 'delivered', 'failed'],
      default: 'pending'
    },
    // 物流轨迹
    tracks: [{
      time: Date,
      location: String,
      description: String,
      status: String
    }]
  },

  // 订单备注
  note: {
    type: String,
    maxlength: 500
  },

  // 管理员备注
  adminNote: {
    type: String,
    maxlength: 500
  },

  // 评价状态
  reviewStatus: {
    type: String,
    enum: ['pending', 'reviewed', 'expired'],
    default: 'pending'
  },

  // 自动完成时间（发货后多少天自动确认收货）
  autoCompleteAt: {
    type: Date
  },

  // 订单来源
  source: {
    type: String,
    enum: ['miniprogram', 'app', 'web', 'admin'],
    default: 'miniprogram'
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

  // 取消原因
  cancelReason: {
    type: String,
    maxlength: 200
  },

  // 取消时间
  cancelledAt: {
    type: Date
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
      enum: ['pending', 'approved', 'rejected', 'completed']
    },
    // 申请时间
    appliedAt: Date,
    // 处理时间
    processedAt: Date,
    // 完成时间
    completedAt: Date,
    // 退款到账方式
    refundMethod: String,
    // 第三方退款单号
    refundOrderId: String
  }
});

// 索引
orderSchema.index({ userId: 1, createdAt: -1 });
orderSchema.index({ status: 1, createdAt: -1 });
orderSchema.index({ paymentStatus: 1, createdAt: -1 });
orderSchema.index({ 'shipping.trackingNumber': 1 });
orderSchema.index({ autoCompleteAt: 1 });

// 中间件：保存前生成订单号和更新时间
orderSchema.pre('save', function(next) {
  this.updatedAt = new Date();

  // 生成订单号
  if (this.isNew && !this.orderNumber) {
    const timestamp = Date.now().toString();
    const random = Math.random().toString(36).substr(2, 6).toUpperCase();
    this.orderNumber = `ORD${timestamp}${random}`;
  }

  // 计算商品小计
  this.items.forEach(item => {
    item.subtotal = item.price * item.quantity;
  });

  // 计算商品总金额
  this.itemsAmount = this.items.reduce((total, item) => total + item.subtotal, 0);

  // 计算订单总金额
  this.totalAmount = this.itemsAmount + this.shippingFee - this.couponDiscount - this.memberDiscount - this.otherDiscount;

  // 确保总金额不为负
  if (this.totalAmount < 0) {
    this.totalAmount = 0;
  }

  // 设置收货地址完整地址
  if (this.shippingAddress) {
    this.shippingAddress.fullAddress =
      `${this.shippingAddress.province}${this.shippingAddress.city}${this.shippingAddress.district}${this.shippingAddress.detail}`;
  }

  // 设置自动完成时间（发货后7天）
  if (this.status === 'shipped' && this.shipping.shippedAt && !this.autoCompleteAt) {
    this.autoCompleteAt = new Date(this.shipping.shippedAt.getTime() + 7 * 24 * 60 * 60 * 1000);
  }

  next();
});

// 静态方法：创建订单
orderSchema.statics.createOrder = async function(orderData) {
  const session = await mongoose.startSession();

  try {
    const result = await session.withTransaction(async () => {
      const Product = mongoose.model('Product');
      const UserCoupon = mongoose.model('UserCoupon');

      // 验证商品库存和价格
      for (const item of orderData.items) {
        const product = await Product.findById(item.productId).session(session);
        if (!product) {
          throw new Error(`商品 ${item.productId} 不存在`);
        }

        if (product.stock < item.quantity) {
          throw new Error(`商品 ${product.name} 库存不足`);
        }

        if (product.status !== 'active') {
          throw new Error(`商品 ${product.name} 已下架`);
        }

        // 更新商品库存
        await Product.updateOne(
          { _id: item.productId },
          {
            $inc: { stock: -item.quantity, salesCount: item.quantity },
            updatedAt: new Date()
          },
          { session }
        );

        // 填充商品快照信息
        item.productSnapshot = {
          name: product.name,
          description: product.description,
          images: product.images,
          price: product.price,
          originalPrice: product.originalPrice,
          specifications: product.specifications,
          category: product.category,
          brand: product.brand,
          unit: product.unit
        };

        item.price = product.price;
      }

      // 处理优惠券
      if (orderData.usedCoupons && orderData.usedCoupons.length > 0) {
        for (const couponUsage of orderData.usedCoupons) {
          await UserCoupon.useCoupon(
            orderData.userId,
            couponUsage.userCouponId,
            null, // 订单ID稍后更新
            couponUsage.discountAmount
          );
        }
      }

      // 创建订单
      const order = new this(orderData);
      await order.save({ session });

      // 更新优惠券的订单ID
      if (orderData.usedCoupons && orderData.usedCoupons.length > 0) {
        for (const couponUsage of orderData.usedCoupons) {
          await UserCoupon.updateOne(
            { _id: couponUsage.userCouponId },
            { orderId: order._id },
            { session }
          );
        }
      }

      return order;
    });

    return result;
  } finally {
    await session.endSession();
  }
};

// 静态方法：获取用户订单列表
orderSchema.statics.getUserOrders = async function(userId, options = {}) {
  const {
    status = null,
    type = null,
    page = 1,
    limit = 10,
    startDate = null,
    endDate = null
  } = options;

  const query = { userId };

  if (status) query.status = status;
  if (type) query.type = type;

  if (startDate || endDate) {
    query.createdAt = {};
    if (startDate) query.createdAt.$gte = new Date(startDate);
    if (endDate) query.createdAt.$lte = new Date(endDate);
  }

  const orders = await this.find(query)
    .populate('userId', 'nickname avatar')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit)
    .lean();

  const total = await this.countDocuments(query);

  return {
    orders,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit)
    }
  };
};

// 静态方法：订单状态统计
orderSchema.statics.getOrderStats = async function(userId = null, timeRange = 'month') {
  const matchQuery = {};
  if (userId) matchQuery.userId = new mongoose.Types.ObjectId(userId);

  // 设置时间范围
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

  matchQuery.createdAt = { $gte: startDate };

  const stats = await this.aggregate([
    { $match: matchQuery },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
        totalAmount: { $sum: '$totalAmount' }
      }
    }
  ]);

  const result = {
    total: 0,
    totalAmount: 0,
    byStatus: {}
  };

  stats.forEach(stat => {
    result.byStatus[stat._id] = {
      count: stat.count,
      totalAmount: stat.totalAmount
    };
    result.total += stat.count;
    result.totalAmount += stat.totalAmount;
  });

  return result;
};

// 实例方法：更新订单状态
orderSchema.methods.updateStatus = async function(newStatus, note = '') {
  const allowedTransitions = {
    'pending_payment': ['paid', 'cancelled'],
    'paid': ['processing', 'cancelled', 'refunding'],
    'processing': ['shipped', 'cancelled', 'refunding'],
    'shipped': ['delivered', 'refunding'],
    'delivered': ['completed', 'refunding'],
    'completed': ['refunding'],
    'cancelled': [],
    'refunding': ['refunded', 'cancelled'],
    'refunded': []
  };

  if (!allowedTransitions[this.status].includes(newStatus)) {
    throw new Error(`不能从 ${this.status} 状态变更为 ${newStatus} 状态`);
  }

  this.status = newStatus;
  this.updatedAt = new Date();

  // 根据状态设置相应的时间字段
  switch (newStatus) {
    case 'paid':
      this.paidAt = new Date();
      this.paymentStatus = 'paid';
      break;
    case 'shipped':
      this.shipping.shippedAt = new Date();
      this.shipping.status = 'picked_up';
      break;
    case 'delivered':
      this.shipping.deliveredAt = new Date();
      this.shipping.status = 'delivered';
      break;
    case 'cancelled':
      this.cancelledAt = new Date();
      if (note) this.cancelReason = note;
      break;
    case 'completed':
      this.reviewStatus = 'pending';
      break;
  }

  if (note && newStatus !== 'cancelled') {
    this.adminNote = note;
  }

  await this.save();
  return this;
};

// 实例方法：计算可退款金额
orderSchema.methods.getRefundableAmount = function() {
  if (['pending_payment', 'cancelled'].includes(this.status)) {
    return 0;
  }

  if (this.status === 'refunded') {
    return 0;
  }

  return this.paidAmount || this.totalAmount;
};

// 实例方法：检查是否可以取消
orderSchema.methods.canCancel = function() {
  return ['pending_payment', 'paid'].includes(this.status);
};

// 实例方法：检查是否可以申请退款
orderSchema.methods.canRefund = function() {
  return ['paid', 'processing', 'shipped', 'delivered', 'completed'].includes(this.status);
};

// 虚拟字段：订单状态文本
orderSchema.virtual('statusText').get(function() {
  const statusMap = {
    'pending_payment': '待付款',
    'paid': '已付款',
    'processing': '处理中',
    'shipped': '已发货',
    'delivered': '已送达',
    'completed': '已完成',
    'cancelled': '已取消',
    'refunding': '退款中',
    'refunded': '已退款'
  };
  return statusMap[this.status] || this.status;
});

// 虚拟字段：商品总数量
orderSchema.virtual('totalQuantity').get(function() {
  return this.items.reduce((total, item) => total + item.quantity, 0);
});

module.exports = mongoose.model('Order', orderSchema);