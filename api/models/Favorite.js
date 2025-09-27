// 💖 用户收藏模型
const mongoose = require('mongoose');

const favoriteSchema = new mongoose.Schema({
  // 用户ID
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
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

  // 收藏时的商品快照信息
  productSnapshot: {
    name: String,
    price: Number,
    originalPrice: Number,
    image: String,
    status: String
  },

  // 收藏时间
  createdAt: {
    type: Date,
    default: Date.now,
    index: true
  },

  // 是否有效（商品可能被删除）
  isValid: {
    type: Boolean,
    default: true
  }
});

// 复合索引：确保用户对同一商品只能收藏一次
favoriteSchema.index({ userId: 1, productId: 1 }, { unique: true });

// 中间件：保存前检查商品是否存在并保存快照
favoriteSchema.pre('save', async function(next) {
  if (this.isNew && !this.productSnapshot.name) {
    try {
      const Product = mongoose.model('Product');
      const product = await Product.findById(this.productId);

      if (product) {
        this.productSnapshot = {
          name: product.name,
          price: product.price,
          originalPrice: product.originalPrice,
          image: product.images?.[0] || '',
          status: product.status
        };
      } else {
        this.isValid = false;
      }
    } catch (error) {
      // 如果查询失败，仍然允许保存但标记为无效
      this.isValid = false;
    }
  }
  next();
});

// 静态方法：获取用户收藏列表
favoriteSchema.statics.getUserFavorites = async function(userId, options = {}) {
  const { page = 1, limit = 20, onlyValid = true } = options;

  const query = { userId };
  if (onlyValid) {
    query.isValid = true;
  }

  const favorites = await this.find(query)
    .populate('productId', 'name price originalPrice images status stock category')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit)
    .lean();

  // 更新商品信息，检查商品是否仍然有效
  const updatedFavorites = favorites.map(favorite => {
    if (favorite.productId) {
      // 商品存在，使用最新信息
      return {
        ...favorite,
        product: favorite.productId,
        isValid: favorite.productId.status === 'active'
      };
    } else {
      // 商品不存在，使用快照信息
      return {
        ...favorite,
        product: favorite.productSnapshot,
        isValid: false
      };
    }
  });

  const total = await this.countDocuments(query);

  return {
    favorites: updatedFavorites,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit)
    }
  };
};

// 静态方法：检查商品是否被用户收藏
favoriteSchema.statics.isProductFavorited = async function(userId, productId) {
  const favorite = await this.findOne({ userId, productId, isValid: true });
  return !!favorite;
};

// 静态方法：获取商品的收藏数
favoriteSchema.statics.getProductFavoriteCount = async function(productId) {
  return await this.countDocuments({ productId, isValid: true });
};

module.exports = mongoose.model('Favorite', favoriteSchema);