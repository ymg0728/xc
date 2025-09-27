// 🛒 购物车模型
const mongoose = require('mongoose');

// 购物车商品项模式
const cartItemSchema = new mongoose.Schema({
  // 商品ID
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },

  // 商品快照信息（加入购物车时的商品信息）
  productSnapshot: {
    name: { type: String, required: true },
    images: [String],
    price: { type: Number, required: true },
    originalPrice: Number,
    memberPrice: Number,
    unit: String,
    status: String
  },

  // 选择的规格
  selectedSpecs: [{
    name: String,    // 规格名称：颜色、尺寸等
    value: String,   // 规格值：红色、L等
    image: String    // 规格图片
  }],

  // 规格组合SKU（如果有）
  skuId: String,

  // 购买数量
  quantity: {
    type: Number,
    required: true,
    min: 1,
    default: 1
  },

  // 当前单价（考虑规格、会员价等）
  currentPrice: {
    type: Number,
    required: true,
    min: 0
  },

  // 小计金额
  subtotal: {
    type: Number,
    required: true,
    min: 0
  },

  // 是否选中（用于结算）
  selected: {
    type: Boolean,
    default: true
  },

  // 库存状态
  stockStatus: {
    type: String,
    enum: ['in_stock', 'low_stock', 'out_of_stock'],
    default: 'in_stock'
  },

  // 可用库存数量
  availableStock: {
    type: Number,
    default: 0
  },

  // 添加时间
  addedAt: {
    type: Date,
    default: Date.now
  },

  // 最后更新时间
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, { _id: false });

const cartSchema = new mongoose.Schema({
  // 用户ID
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
    index: true
  },

  // 购物车商品列表
  items: [cartItemSchema],

  // 购物车总计信息
  summary: {
    // 总商品数量
    totalQuantity: {
      type: Number,
      default: 0
    },
    // 总商品金额
    totalAmount: {
      type: Number,
      default: 0
    },
    // 选中商品数量
    selectedQuantity: {
      type: Number,
      default: 0
    },
    // 选中商品金额
    selectedAmount: {
      type: Number,
      default: 0
    },
    // 会员折扣金额
    memberDiscount: {
      type: Number,
      default: 0
    },
    // 预估运费
    estimatedShipping: {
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
  },

  // 最后活跃时间
  lastActiveAt: {
    type: Date,
    default: Date.now
  }
});

// 索引
cartSchema.index({ userId: 1 });
cartSchema.index({ 'items.productId': 1 });
cartSchema.index({ lastActiveAt: 1 });

// 中间件：保存前更新时间和计算总计
cartSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  this.lastActiveAt = new Date();

  // 更新每个商品项的小计
  this.items.forEach(item => {
    item.updatedAt = new Date();
    item.subtotal = item.currentPrice * item.quantity;
  });

  // 计算购物车总计
  this.calculateSummary();

  next();
});

// 实例方法：计算购物车总计
cartSchema.methods.calculateSummary = function() {
  let totalQuantity = 0;
  let totalAmount = 0;
  let selectedQuantity = 0;
  let selectedAmount = 0;

  this.items.forEach(item => {
    totalQuantity += item.quantity;
    totalAmount += item.subtotal;

    if (item.selected) {
      selectedQuantity += item.quantity;
      selectedAmount += item.subtotal;
    }
  });

  // 计算会员折扣（示例：5%折扣）
  const memberDiscount = selectedAmount * 0.05;

  // 计算运费（示例：满99免运费，否则10元）
  const estimatedShipping = selectedAmount >= 99 ? 0 : 10;

  this.summary = {
    totalQuantity,
    totalAmount,
    selectedQuantity,
    selectedAmount,
    memberDiscount,
    estimatedShipping
  };
};

// 静态方法：获取用户购物车
cartSchema.statics.getUserCart = async function(userId, createIfNotExists = true) {
  let cart = await this.findOne({ userId }).populate('items.productId', 'name images price memberPrice stock status');

  if (!cart && createIfNotExists) {
    cart = new this({ userId, items: [] });
    await cart.save();
  }

  return cart;
};

// 静态方法：添加商品到购物车
cartSchema.statics.addItem = async function(userId, itemData) {
  const {
    productId,
    selectedSpecs = [],
    quantity = 1,
    skuId = null
  } = itemData;

  // 获取商品信息
  const Product = mongoose.model('Product');
  const product = await Product.findById(productId);

  if (!product) {
    throw new Error('商品不存在');
  }

  if (product.status !== 'active') {
    throw new Error('商品已下架');
  }

  if (product.stock < quantity) {
    throw new Error('库存不足');
  }

  // 获取或创建购物车
  let cart = await this.getUserCart(userId);

  // 检查是否已存在相同规格的商品
  const existingItemIndex = cart.items.findIndex(item => {
    const sameProduct = item.productId.toString() === productId.toString();
    const sameSpecs = JSON.stringify(item.selectedSpecs) === JSON.stringify(selectedSpecs);
    const sameSku = item.skuId === skuId;
    return sameProduct && sameSpecs && sameSku;
  });

  const currentPrice = product.memberPrice || product.price;

  if (existingItemIndex > -1) {
    // 更新现有商品数量
    const newQuantity = cart.items[existingItemIndex].quantity + quantity;

    if (newQuantity > product.stock) {
      throw new Error('添加数量超过库存限制');
    }

    cart.items[existingItemIndex].quantity = newQuantity;
    cart.items[existingItemIndex].currentPrice = currentPrice;
    cart.items[existingItemIndex].updatedAt = new Date();
  } else {
    // 添加新商品
    const newItem = {
      productId,
      productSnapshot: {
        name: product.name,
        images: product.images,
        price: product.price,
        originalPrice: product.originalPrice,
        memberPrice: product.memberPrice,
        unit: product.unit,
        status: product.status
      },
      selectedSpecs,
      skuId,
      quantity,
      currentPrice,
      selected: true,
      stockStatus: product.stock > 10 ? 'in_stock' : (product.stock > 0 ? 'low_stock' : 'out_of_stock'),
      availableStock: product.stock,
      addedAt: new Date()
    };

    cart.items.push(newItem);
  }

  await cart.save();
  return cart;
};

// 静态方法：更新购物车商品
cartSchema.statics.updateItem = async function(userId, itemId, updateData) {
  const cart = await this.getUserCart(userId, false);

  if (!cart) {
    throw new Error('购物车不存在');
  }

  const itemIndex = cart.items.findIndex(item => item._id.toString() === itemId);

  if (itemIndex === -1) {
    throw new Error('商品不存在于购物车中');
  }

  const item = cart.items[itemIndex];

  // 更新数量
  if (updateData.quantity !== undefined) {
    if (updateData.quantity <= 0) {
      cart.items.splice(itemIndex, 1);
    } else {
      // 检查库存
      if (updateData.quantity > item.availableStock) {
        throw new Error('数量超过可用库存');
      }
      item.quantity = updateData.quantity;
    }
  }

  // 更新选中状态
  if (updateData.selected !== undefined) {
    item.selected = updateData.selected;
  }

  await cart.save();
  return cart;
};

// 静态方法：删除购物车商品
cartSchema.statics.removeItem = async function(userId, itemId) {
  const cart = await this.getUserCart(userId, false);

  if (!cart) {
    throw new Error('购物车不存在');
  }

  const itemIndex = cart.items.findIndex(item => item._id.toString() === itemId);

  if (itemIndex === -1) {
    throw new Error('商品不存在于购物车中');
  }

  cart.items.splice(itemIndex, 1);
  await cart.save();
  return cart;
};

// 静态方法：清空购物车
cartSchema.statics.clearCart = async function(userId) {
  const cart = await this.getUserCart(userId, false);

  if (cart) {
    cart.items = [];
    await cart.save();
  }

  return cart;
};

// 静态方法：同步购物车商品状态
cartSchema.statics.syncCartItems = async function(userId) {
  const cart = await this.getUserCart(userId, false);

  if (!cart || cart.items.length === 0) {
    return cart;
  }

  const Product = mongoose.model('Product');
  let hasChanges = false;

  // 检查每个商品的最新状态
  for (let i = cart.items.length - 1; i >= 0; i--) {
    const item = cart.items[i];
    const product = await Product.findById(item.productId);

    if (!product || product.status !== 'active') {
      // 商品已下架或删除，从购物车移除
      cart.items.splice(i, 1);
      hasChanges = true;
    } else {
      // 更新商品信息
      const currentPrice = product.memberPrice || product.price;

      if (item.currentPrice !== currentPrice ||
          item.availableStock !== product.stock ||
          item.productSnapshot.status !== product.status) {

        item.currentPrice = currentPrice;
        item.availableStock = product.stock;
        item.stockStatus = product.stock > 10 ? 'in_stock' : (product.stock > 0 ? 'low_stock' : 'out_of_stock');
        item.productSnapshot.price = product.price;
        item.productSnapshot.memberPrice = product.memberPrice;
        item.productSnapshot.status = product.status;

        // 如果数量超过库存，调整数量
        if (item.quantity > product.stock) {
          item.quantity = Math.max(1, product.stock);
        }

        hasChanges = true;
      }
    }
  }

  if (hasChanges) {
    await cart.save();
  }

  return cart;
};

// 静态方法：批量选择/取消选择
cartSchema.statics.batchSelect = async function(userId, itemIds, selected) {
  const cart = await this.getUserCart(userId, false);

  if (!cart) {
    throw new Error('购物车不存在');
  }

  let hasChanges = false;

  cart.items.forEach(item => {
    if (itemIds.includes(item._id.toString())) {
      item.selected = selected;
      hasChanges = true;
    }
  });

  if (hasChanges) {
    await cart.save();
  }

  return cart;
};

// 静态方法：全选/全不选
cartSchema.statics.selectAll = async function(userId, selected) {
  const cart = await this.getUserCart(userId, false);

  if (!cart) {
    throw new Error('购物车不存在');
  }

  cart.items.forEach(item => {
    item.selected = selected;
  });

  await cart.save();
  return cart;
};

// 实例方法：验证购物车
cartSchema.methods.validate = function() {
  const errors = [];

  this.items.forEach((item, index) => {
    if (item.quantity > item.availableStock) {
      errors.push({
        itemIndex: index,
        itemId: item._id,
        error: 'quantity_exceeded',
        message: `${item.productSnapshot.name} 数量超过库存`,
        availableStock: item.availableStock
      });
    }

    if (item.stockStatus === 'out_of_stock') {
      errors.push({
        itemIndex: index,
        itemId: item._id,
        error: 'out_of_stock',
        message: `${item.productSnapshot.name} 已售罄`
      });
    }
  });

  return {
    isValid: errors.length === 0,
    errors
  };
};

// 实例方法：获取选中的商品
cartSchema.methods.getSelectedItems = function() {
  return this.items.filter(item => item.selected && item.stockStatus !== 'out_of_stock');
};

module.exports = mongoose.model('Cart', cartSchema);