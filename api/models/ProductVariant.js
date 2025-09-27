// 📦 商品规格变体模型
const mongoose = require('mongoose');

// 规格选项模式
const specOptionSchema = new mongoose.Schema({
  // 规格名称（如：颜色、尺寸、内存等）
  name: {
    type: String,
    required: true,
    trim: true
  },

  // 规格值（如：红色、L、128GB等）
  value: {
    type: String,
    required: true,
    trim: true
  },

  // 规格图片（如颜色样本图）
  image: String,

  // 规格排序
  sort: {
    type: Number,
    default: 0
  },

  // 是否启用
  enabled: {
    type: Boolean,
    default: true
  }
}, { _id: false });

const productVariantSchema = new mongoose.Schema({
  // 商品ID
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true,
    index: true
  },

  // SKU编码（库存量单位）
  sku: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    uppercase: true
  },

  // 变体名称
  name: {
    type: String,
    required: true,
    trim: true
  },

  // 规格组合
  specifications: [specOptionSchema],

  // 变体图片
  images: [String],

  // 变体价格
  price: {
    type: Number,
    required: true,
    min: 0
  },

  // 原价
  originalPrice: {
    type: Number,
    min: 0
  },

  // 会员价
  memberPrice: {
    type: Number,
    min: 0
  },

  // 成本价
  costPrice: {
    type: Number,
    min: 0
  },

  // 库存数量
  stock: {
    type: Number,
    default: 0,
    min: 0
  },

  // 重量（克）
  weight: {
    type: Number,
    default: 0,
    min: 0
  },

  // 体积（立方厘米）
  volume: {
    type: Number,
    default: 0,
    min: 0
  },

  // 条形码
  barcode: String,

  // 销售数量
  salesCount: {
    type: Number,
    default: 0,
    min: 0
  },

  // 变体状态
  status: {
    type: String,
    enum: ['active', 'inactive', 'out_of_stock'],
    default: 'active',
    index: true
  },

  // 是否默认变体
  isDefault: {
    type: Boolean,
    default: false
  },

  // 排序权重
  sort: {
    type: Number,
    default: 0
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

// 复合索引
productVariantSchema.index({ productId: 1, status: 1 });
productVariantSchema.index({ productId: 1, isDefault: -1 });
productVariantSchema.index({ sku: 1 }, { unique: true });

// 中间件：保存前处理
productVariantSchema.pre('save', function(next) {
  this.updatedAt = new Date();

  // 自动设置会员价（如果未设置）
  if (!this.memberPrice && this.price) {
    this.memberPrice = Math.floor(this.price * 0.95); // 95折
  }

  // 根据库存自动更新状态
  if (this.stock <= 0 && this.status === 'active') {
    this.status = 'out_of_stock';
  } else if (this.stock > 0 && this.status === 'out_of_stock') {
    this.status = 'active';
  }

  next();
});

// 中间件：确保每个商品只有一个默认变体
productVariantSchema.pre('save', async function(next) {
  if (this.isDefault && this.isModified('isDefault')) {
    // 将同一商品的其他变体设为非默认
    await this.constructor.updateMany(
      {
        productId: this.productId,
        _id: { $ne: this._id }
      },
      { isDefault: false }
    );
  }
  next();
});

// 静态方法：获取商品的所有变体
productVariantSchema.statics.getProductVariants = async function(productId, options = {}) {
  const {
    includeInactive = false,
    includeOutOfStock = true
  } = options;

  const query = { productId };

  if (!includeInactive) {
    query.status = { $ne: 'inactive' };
  }

  if (!includeOutOfStock) {
    query.status = { $ne: 'out_of_stock' };
  }

  const variants = await this.find(query)
    .sort({ isDefault: -1, sort: 1, createdAt: 1 })
    .lean();

  return variants;
};

// 静态方法：根据规格查找变体
productVariantSchema.statics.findBySpecifications = async function(productId, specifications) {
  // 构建规格匹配查询
  const variant = await this.findOne({
    productId,
    status: { $in: ['active', 'out_of_stock'] },
    specifications: {
      $all: specifications.map(spec => ({
        $elemMatch: {
          name: spec.name,
          value: spec.value
        }
      }))
    }
  });

  return variant;
};

// 静态方法：获取商品的规格选项
productVariantSchema.statics.getProductSpecifications = async function(productId) {
  const variants = await this.find({
    productId,
    status: { $ne: 'inactive' }
  }, 'specifications').lean();

  if (!variants.length) {
    return [];
  }

  // 整理规格选项
  const specMap = new Map();

  variants.forEach(variant => {
    variant.specifications.forEach(spec => {
      if (!specMap.has(spec.name)) {
        specMap.set(spec.name, {
          name: spec.name,
          options: new Set()
        });
      }
      specMap.get(spec.name).options.add(JSON.stringify({
        value: spec.value,
        image: spec.image
      }));
    });
  });

  // 转换为数组格式
  const specifications = Array.from(specMap.values()).map(spec => ({
    name: spec.name,
    options: Array.from(spec.options).map(option => JSON.parse(option))
  }));

  return specifications;
};

// 静态方法：批量更新库存
productVariantSchema.statics.batchUpdateStock = async function(updates) {
  const session = await mongoose.startSession();

  try {
    const results = await session.withTransaction(async () => {
      const updateResults = [];

      for (const update of updates) {
        const { sku, stock, operation = 'set' } = update;

        let updateQuery;
        if (operation === 'increment') {
          updateQuery = { $inc: { stock: stock } };
        } else if (operation === 'decrement') {
          updateQuery = { $inc: { stock: -stock } };
        } else {
          updateQuery = { $set: { stock: stock } };
        }

        updateQuery.$set = { updatedAt: new Date() };

        const result = await this.updateOne(
          { sku },
          updateQuery,
          { session }
        );

        updateResults.push({
          sku,
          success: result.modifiedCount > 0,
          operation,
          amount: stock
        });
      }

      return updateResults;
    });

    return results;
  } finally {
    await session.endSession();
  }
};

// 静态方法：获取低库存变体
productVariantSchema.statics.getLowStockVariants = async function(threshold = 10) {
  const variants = await this.find({
    status: 'active',
    stock: { $lte: threshold, $gt: 0 }
  })
  .populate('productId', 'name category')
  .sort({ stock: 1 })
  .lean();

  return variants;
};

// 实例方法：检查是否可购买
productVariantSchema.methods.isAvailable = function(quantity = 1) {
  return this.status === 'active' && this.stock >= quantity;
};

// 实例方法：计算折扣信息
productVariantSchema.methods.getDiscountInfo = function() {
  const discount = {
    hasDiscount: false,
    discountAmount: 0,
    discountPercentage: 0,
    memberDiscount: 0,
    memberDiscountPercentage: 0
  };

  // 原价折扣
  if (this.originalPrice && this.originalPrice > this.price) {
    discount.hasDiscount = true;
    discount.discountAmount = this.originalPrice - this.price;
    discount.discountPercentage = Math.round((discount.discountAmount / this.originalPrice) * 100);
  }

  // 会员折扣
  if (this.memberPrice && this.memberPrice < this.price) {
    discount.memberDiscount = this.price - this.memberPrice;
    discount.memberDiscountPercentage = Math.round((discount.memberDiscount / this.price) * 100);
  }

  return discount;
};

// 实例方法：生成规格显示文本
productVariantSchema.methods.getSpecificationText = function() {
  return this.specifications
    .map(spec => `${spec.name}: ${spec.value}`)
    .join(', ');
};

// 虚拟字段：库存状态
productVariantSchema.virtual('stockStatus').get(function() {
  if (this.stock <= 0) return 'out_of_stock';
  if (this.stock <= 10) return 'low_stock';
  return 'in_stock';
});

// 虚拟字段：规格文本
productVariantSchema.virtual('specText').get(function() {
  return this.getSpecificationText();
});

module.exports = mongoose.model('ProductVariant', productVariantSchema);