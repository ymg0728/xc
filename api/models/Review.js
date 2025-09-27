// ⭐ 商品评价模型
const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  // 评价者用户ID
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },

  // 关联订单ID
  orderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order',
    required: true,
    index: true
  },

  // 商品ID
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true,
    index: true
  },

  // 商品规格变体ID（如果有）
  variantId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ProductVariant'
  },

  // 评分（1-5星）
  rating: {
    type: Number,
    required: true,
    min: 1,
    max: 5,
    index: true
  },

  // 评价内容
  content: {
    type: String,
    required: true,
    trim: true,
    maxlength: 1000
  },

  // 评价标签
  tags: [{
    type: String,
    trim: true,
    maxlength: 20
  }],

  // 评价图片
  images: [{
    fileId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'FileUpload'
    },
    url: String,
    thumbnailUrl: String
  }],

  // 商品快照（评价时的商品信息）
  productSnapshot: {
    name: String,
    mainImage: String,
    price: Number,
    variant: {
      name: String,
      specs: mongoose.Schema.Types.Mixed
    }
  },

  // 评价状态
  status: {
    type: String,
    enum: ['pending', 'published', 'hidden', 'deleted'],
    default: 'published',
    index: true
  },

  // 是否匿名评价
  isAnonymous: {
    type: Boolean,
    default: false
  },

  // 是否已回复
  hasReply: {
    type: Boolean,
    default: false,
    index: true
  },

  // 商家回复
  merchantReply: {
    content: String,
    replyTime: Date,
    replyBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  },

  // 点赞数
  likesCount: {
    type: Number,
    default: 0,
    min: 0
  },

  // 点赞用户列表
  likedBy: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],

  // 审核信息
  auditInfo: {
    // 审核状态
    auditStatus: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'approved'
    },
    // 审核人
    auditBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    // 审核时间
    auditTime: Date,
    // 审核备注
    auditNote: String
  },

  // 质量评分
  qualityScores: {
    // 有用性评分
    helpfulness: {
      type: Number,
      default: 0,
      min: 0
    },
    // 真实性评分
    authenticity: {
      type: Number,
      default: 0,
      min: 0
    }
  },

  // 评价来源
  source: {
    type: String,
    enum: ['web', 'miniprogram', 'app'],
    default: 'miniprogram'
  },

  // 设备信息
  deviceInfo: {
    ip: String,
    userAgent: String,
    platform: String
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

  // 删除时间
  deletedAt: {
    type: Date,
    index: true
  }
});

// 复合索引
reviewSchema.index({ productId: 1, status: 1, createdAt: -1 });
reviewSchema.index({ userId: 1, status: 1, createdAt: -1 });
reviewSchema.index({ orderId: 1, productId: 1 }, { unique: true }); // 一个订单一个商品只能评价一次
reviewSchema.index({ rating: 1, status: 1, createdAt: -1 });

// 中间件：保存前处理
reviewSchema.pre('save', function(next) {
  this.updatedAt = new Date();

  // 限制标签数量
  if (this.tags && this.tags.length > 10) {
    this.tags = this.tags.slice(0, 10);
  }

  // 限制图片数量
  if (this.images && this.images.length > 9) {
    this.images = this.images.slice(0, 9);
  }

  next();
});

// 中间件：保存后处理
reviewSchema.post('save', async function() {
  // 更新商品评分统计
  await this.constructor.updateProductRatingStats(this.productId);
});

// 静态方法：创建评价
reviewSchema.statics.createReview = async function(reviewData) {
  const session = await mongoose.startSession();

  try {
    const result = await session.withTransaction(async () => {
      const Order = mongoose.model('Order');
      const Product = mongoose.model('Product');

      // 验证订单是否存在且已完成
      const order = await Order.findOne({
        _id: reviewData.orderId,
        userId: reviewData.userId,
        status: 'completed'
      }).session(session);

      if (!order) {
        throw new Error('订单不存在或未完成');
      }

      // 验证商品是否在订单中
      const orderItem = order.items.find(item =>
        item.productId.toString() === reviewData.productId.toString()
      );

      if (!orderItem) {
        throw new Error('该商品不在此订单中');
      }

      // 检查是否已评价
      const existingReview = await this.findOne({
        orderId: reviewData.orderId,
        productId: reviewData.productId,
        status: { $ne: 'deleted' }
      }).session(session);

      if (existingReview) {
        throw new Error('该商品已评价');
      }

      // 获取商品信息作为快照
      const product = await Product.findById(reviewData.productId).session(session);
      if (!product) {
        throw new Error('商品不存在');
      }

      // 创建评价
      const review = new this({
        ...reviewData,
        productSnapshot: {
          name: product.name,
          mainImage: product.images?.[0]?.url || '',
          price: orderItem.price,
          variant: orderItem.variant
        }
      });

      await review.save({ session });

      // 更新订单项评价状态
      await Order.updateOne(
        {
          _id: reviewData.orderId,
          'items.productId': reviewData.productId
        },
        {
          $set: {
            'items.$.isReviewed': true,
            'items.$.reviewId': review._id,
            'items.$.reviewTime': new Date()
          }
        },
        { session }
      );

      return review;
    });

    return result;
  } finally {
    await session.endSession();
  }
};

// 静态方法：获取商品评价列表
reviewSchema.statics.getProductReviews = async function(productId, options = {}) {
  const {
    page = 1,
    limit = 10,
    rating = null,
    sortBy = 'createdAt',
    sortOrder = -1,
    hasImages = null
  } = options;

  const query = {
    productId,
    status: 'published'
  };

  if (rating) query.rating = rating;
  if (hasImages === true) query['images.0'] = { $exists: true };

  const reviews = await this.find(query)
    .populate('userId', 'nickname avatar')
    .sort({ [sortBy]: sortOrder })
    .skip((page - 1) * limit)
    .limit(limit)
    .lean();

  const total = await this.countDocuments(query);

  return {
    reviews,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      pages: Math.ceil(total / limit)
    }
  };
};

// 静态方法：获取用户评价列表
reviewSchema.statics.getUserReviews = async function(userId, options = {}) {
  const {
    page = 1,
    limit = 10,
    status = 'published',
    sortBy = 'createdAt',
    sortOrder = -1
  } = options;

  const query = { userId };
  if (status !== 'all') query.status = status;

  const reviews = await this.find(query)
    .populate('productId', 'name images')
    .sort({ [sortBy]: sortOrder })
    .skip((page - 1) * limit)
    .limit(limit)
    .lean();

  const total = await this.countDocuments(query);

  return {
    reviews,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      pages: Math.ceil(total / limit)
    }
  };
};

// 静态方法：获取商品评分统计
reviewSchema.statics.getProductRatingStats = async function(productId) {
  const stats = await this.aggregate([
    {
      $match: {
        productId: new mongoose.Types.ObjectId(productId),
        status: 'published'
      }
    },
    {
      $group: {
        _id: '$rating',
        count: { $sum: 1 }
      }
    }
  ]);

  const totalReviews = await this.countDocuments({
    productId,
    status: 'published'
  });

  const avgRating = await this.aggregate([
    {
      $match: {
        productId: new mongoose.Types.ObjectId(productId),
        status: 'published'
      }
    },
    {
      $group: {
        _id: null,
        avgRating: { $avg: '$rating' }
      }
    }
  ]);

  // 按星级分布
  const ratingDistribution = {};
  for (let i = 1; i <= 5; i++) {
    const stat = stats.find(s => s._id === i);
    ratingDistribution[i] = {
      count: stat ? stat.count : 0,
      percentage: totalReviews > 0 ? Math.round((stat ? stat.count : 0) / totalReviews * 100) : 0
    };
  }

  return {
    totalReviews,
    avgRating: avgRating[0] ? Math.round(avgRating[0].avgRating * 10) / 10 : 0,
    ratingDistribution
  };
};

// 静态方法：更新商品评分统计
reviewSchema.statics.updateProductRatingStats = async function(productId) {
  const Product = mongoose.model('Product');
  const stats = await this.getProductRatingStats(productId);

  await Product.updateOne(
    { _id: productId },
    {
      'rating.average': stats.avgRating,
      'rating.count': stats.totalReviews,
      'rating.distribution': stats.ratingDistribution
    }
  );
};

// 静态方法：点赞评价
reviewSchema.statics.likeReview = async function(reviewId, userId) {
  const review = await this.findById(reviewId);
  if (!review) {
    throw new Error('评价不存在');
  }

  if (review.likedBy.includes(userId)) {
    // 取消点赞
    await this.updateOne(
      { _id: reviewId },
      {
        $pull: { likedBy: userId },
        $inc: { likesCount: -1 }
      }
    );
    return { action: 'unliked', likesCount: review.likesCount - 1 };
  } else {
    // 点赞
    await this.updateOne(
      { _id: reviewId },
      {
        $addToSet: { likedBy: userId },
        $inc: { likesCount: 1 }
      }
    );
    return { action: 'liked', likesCount: review.likesCount + 1 };
  }
};

// 静态方法：商家回复评价
reviewSchema.statics.replyToReview = async function(reviewId, replyData) {
  const result = await this.updateOne(
    { _id: reviewId },
    {
      merchantReply: {
        content: replyData.content,
        replyTime: new Date(),
        replyBy: replyData.replyBy
      },
      hasReply: true,
      updatedAt: new Date()
    }
  );

  return result.modifiedCount > 0;
};

// 实例方法：获取评价显示信息
reviewSchema.methods.getDisplayInfo = function() {
  return {
    id: this._id,
    rating: this.rating,
    content: this.content,
    tags: this.tags,
    images: this.images,
    isAnonymous: this.isAnonymous,
    hasReply: this.hasReply,
    merchantReply: this.merchantReply,
    likesCount: this.likesCount,
    createdAt: this.createdAt,
    productSnapshot: this.productSnapshot
  };
};

// 虚拟字段：评价时长
reviewSchema.virtual('timeAgo').get(function() {
  const now = new Date();
  const diff = now - this.createdAt;
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));

  if (days === 0) return '今天';
  if (days === 1) return '昨天';
  if (days < 30) return `${days}天前`;
  if (days < 365) return `${Math.floor(days / 30)}个月前`;
  return `${Math.floor(days / 365)}年前`;
});

// 虚拟字段：星级显示
reviewSchema.virtual('starDisplay').get(function() {
  return '★'.repeat(this.rating) + '☆'.repeat(5 - this.rating);
});

module.exports = mongoose.model('Review', reviewSchema);