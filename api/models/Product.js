// 📦 产品数据模型
const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  // 基本信息
  name: {
    type: String,
    required: [true, '产品名称不能为空'],
    trim: true,
    maxlength: [100, '产品名称不能超过100个字符'],
    index: true
  },
  slug: {
    type: String,
    unique: true,
    lowercase: true,
    index: true
  },
  description: {
    type: String,
    required: [true, '产品描述不能为空'],
    maxlength: [2000, '产品描述不能超过2000个字符']
  },
  shortDescription: {
    type: String,
    maxlength: [200, '简短描述不能超过200个字符']
  },

  // 分类信息
  category: {
    type: String,
    required: [true, '产品分类不能为空'],
    index: true
  },
  subCategory: {
    type: String,
    index: true
  },
  tags: [{
    type: String,
    trim: true
  }],
  brand: {
    type: String,
    trim: true,
    index: true
  },

  // 价格信息
  price: {
    type: Number,
    required: [true, '产品价格不能为空'],
    min: [0, '价格不能为负数']
  },
  originalPrice: {
    type: Number,
    min: [0, '原价不能为负数']
  },
  memberPrice: {
    type: Number,
    min: [0, '会员价不能为负数']
  },
  costPrice: {
    type: Number,
    min: [0, '成本价不能为负数']
  },
  currency: {
    type: String,
    default: 'CNY',
    enum: ['CNY', 'USD', 'EUR']
  },

  // 媒体资源
  images: [{
    url: {
      type: String,
      required: true
    },
    alt: String,
    isPrimary: {
      type: Boolean,
      default: false
    },
    order: {
      type: Number,
      default: 0
    }
  }],
  detailImages: [{
    url: {
      type: String,
      required: true
    },
    alt: String,
    order: {
      type: Number,
      default: 0
    }
  }],
  videos: [{
    url: {
      type: String,
      required: true
    },
    poster: String, // 视频封面
    title: String,
    duration: Number, // 视频时长(秒)
    order: {
      type: Number,
      default: 0
    }
  }],

  // 规格参数
  specifications: {
    material: String,      // 材质
    size: String,         // 尺寸
    weight: String,       // 重量
    color: String,        // 颜色
    origin: String,       // 产地
    model: String,        // 型号
    brand: String,        // 品牌
    warranty: String,     // 保修期
    customFields: mongoose.Schema.Types.Mixed // 自定义字段
  },

  // 变体和SKU (如果需要)
  variants: [{
    name: String,         // 变体名称 (如: 颜色, 尺寸)
    options: [String]     // 选项 (如: [红色, 蓝色], [S, M, L])
  }],
  skus: [{
    sku: {
      type: String,
      unique: true,
      sparse: true
    },
    variantCombination: mongoose.Schema.Types.Mixed, // 变体组合
    price: Number,
    stock: Number,
    isActive: {
      type: Boolean,
      default: true
    }
  }],

  // 库存管理
  stock: {
    type: Number,
    required: [true, '库存数量不能为空'],
    min: [0, '库存不能为负数'],
    default: 0
  },
  lowStockThreshold: {
    type: Number,
    default: 10
  },
  stockStatus: {
    type: String,
    enum: ['in_stock', 'low_stock', 'out_of_stock'],
    default: 'in_stock'
  },
  trackInventory: {
    type: Boolean,
    default: true
  },
  allowBackorder: {
    type: Boolean,
    default: false
  },

  // 销售统计
  sales: {
    type: Number,
    default: 0,
    min: [0, '销量不能为负数']
  },
  views: {
    type: Number,
    default: 0,
    min: [0, '浏览次数不能为负数']
  },
  likes: {
    type: Number,
    default: 0,
    min: [0, '点赞数不能为负数']
  },
  reviews: {
    type: Number,
    default: 0,
    min: [0, '评价数不能为负数']
  },
  averageRating: {
    type: Number,
    default: 0,
    min: [0, '评分不能为负数'],
    max: [5, '评分不能超过5分']
  },

  // 状态管理
  status: {
    type: String,
    enum: ['draft', 'active', 'inactive', 'archived'],
    default: 'draft',
    index: true
  },
  isActive: {
    type: Boolean,
    default: true,
    index: true
  },
  isFeatured: {
    type: Boolean,
    default: false,
    index: true
  },
  isDigital: {
    type: Boolean,
    default: false
  },

  // SEO 优化
  seo: {
    title: String,
    description: String,
    keywords: [String],
    slug: String
  },

  // 运费信息
  shipping: {
    weight: Number,         // 重量(克)
    dimensions: {
      length: Number,       // 长度(厘米)
      width: Number,        // 宽度(厘米)
      height: Number        // 高度(厘米)
    },
    freeShipping: {
      type: Boolean,
      default: false
    },
    shippingClass: String   // 运费类别
  },

  // 促销信息
  promotions: [{
    type: {
      type: String,
      enum: ['discount', 'coupon', 'bundle', 'flash_sale']
    },
    value: Number,
    startDate: Date,
    endDate: Date,
    isActive: {
      type: Boolean,
      default: true
    }
  }],

  // 关联产品
  relatedProducts: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product'
  }],
  crossSellProducts: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product'
  }],
  upSellProducts: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product'
  }],

  // 元数据
  meta: {
    importId: String,       // 导入ID
    source: String,         // 数据来源
    lastSyncAt: Date,       // 最后同步时间
    externalId: String      // 外部系统ID
  },

  // 时间戳
  publishedAt: Date,
  lastModifiedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'AdminUser'
  }

}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// 复合索引
productSchema.index({ category: 1, status: 1 });
productSchema.index({ status: 1, isActive: 1, publishedAt: -1 });
productSchema.index({ name: 'text', description: 'text', tags: 'text' });
productSchema.index({ price: 1 });
productSchema.index({ sales: -1 });
productSchema.index({ views: -1 });
productSchema.index({ averageRating: -1 });
productSchema.index({ createdAt: -1 });
productSchema.index({ isFeatured: 1, status: 1 });

// 虚拟字段
productSchema.virtual('isInStock').get(function() {
  return this.stock > 0;
});

productSchema.virtual('isLowStock').get(function() {
  return this.stock <= this.lowStockThreshold && this.stock > 0;
});

productSchema.virtual('discountPercentage').get(function() {
  if (this.originalPrice && this.price < this.originalPrice) {
    return Math.round(((this.originalPrice - this.price) / this.originalPrice) * 100);
  }
  return 0;
});

productSchema.virtual('primaryImage').get(function() {
  const primary = this.images.find(img => img.isPrimary);
  return primary ? primary.url : (this.images[0] ? this.images[0].url : '');
});

productSchema.virtual('isPublished').get(function() {
  return this.status === 'active' && this.isActive;
});

productSchema.virtual('profitMargin').get(function() {
  if (this.costPrice && this.price > this.costPrice) {
    return ((this.price - this.costPrice) / this.price * 100).toFixed(2);
  }
  return 0;
});

// 实例方法
productSchema.methods.incrementViews = function() {
  this.views += 1;
  return this.save({ validateBeforeSave: false });
};

productSchema.methods.incrementSales = function(quantity = 1) {
  this.sales += quantity;
  return this.save({ validateBeforeSave: false });
};

productSchema.methods.updateStock = function(quantity, operation = 'decrease') {
  if (operation === 'decrease') {
    this.stock = Math.max(0, this.stock - quantity);
  } else {
    this.stock += quantity;
  }

  // 更新库存状态
  this.updateStockStatus();
  return this.save();
};

productSchema.methods.updateStockStatus = function() {
  if (this.stock === 0) {
    this.stockStatus = 'out_of_stock';
  } else if (this.stock <= this.lowStockThreshold) {
    this.stockStatus = 'low_stock';
  } else {
    this.stockStatus = 'in_stock';
  }
};

productSchema.methods.updateRating = function(newRating, reviewCount) {
  // 重新计算平均评分
  const totalRating = this.averageRating * this.reviews + newRating;
  this.reviews = reviewCount || this.reviews + 1;
  this.averageRating = parseFloat((totalRating / this.reviews).toFixed(1));
  return this.save({ validateBeforeSave: false });
};

productSchema.methods.setFeatured = function(featured = true) {
  this.isFeatured = featured;
  return this.save();
};

productSchema.methods.publish = function() {
  this.status = 'active';
  this.isActive = true;
  this.publishedAt = new Date();
  return this.save();
};

productSchema.methods.unpublish = function() {
  this.status = 'inactive';
  this.isActive = false;
  return this.save();
};

// 静态方法
productSchema.statics.findPublished = function() {
  return this.find({
    status: 'active',
    isActive: true
  });
};

productSchema.statics.findByCategory = function(category) {
  return this.find({
    category,
    status: 'active',
    isActive: true
  });
};

productSchema.statics.findFeatured = function(limit = 10) {
  return this.find({
    isFeatured: true,
    status: 'active',
    isActive: true
  }).limit(limit);
};

productSchema.statics.findLowStock = function() {
  return this.find({
    stockStatus: 'low_stock',
    trackInventory: true
  });
};

productSchema.statics.findBestSellers = function(limit = 10) {
  return this.find({
    status: 'active',
    isActive: true
  })
  .sort({ sales: -1 })
  .limit(limit);
};

productSchema.statics.searchProducts = function(query, options = {}) {
  const searchQuery = {
    $text: { $search: query },
    status: 'active',
    isActive: true
  };

  if (options.category) {
    searchQuery.category = options.category;
  }

  if (options.priceRange) {
    searchQuery.price = {
      $gte: options.priceRange.min || 0,
      $lte: options.priceRange.max || Number.MAX_VALUE
    };
  }

  return this.find(searchQuery)
    .sort({ score: { $meta: 'textScore' }, sales: -1 });
};

// 中间件
productSchema.pre('save', function(next) {
  // 生成 slug
  if (this.isModified('name') && !this.slug) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  // 更新库存状态
  if (this.isModified('stock')) {
    this.updateStockStatus();
  }

  // 确保会员价不高于原价
  if (this.memberPrice && this.price && this.memberPrice > this.price) {
    this.memberPrice = this.price;
  }

  next();
});

productSchema.pre('save', function(next) {
  // 确保只有一个主图
  const primaryImages = this.images.filter(img => img.isPrimary);
  if (primaryImages.length > 1) {
    this.images.forEach((img, index) => {
      img.isPrimary = index === 0;
    });
  } else if (primaryImages.length === 0 && this.images.length > 0) {
    this.images[0].isPrimary = true;
  }

  next();
});

module.exports = mongoose.model('Product', productSchema);