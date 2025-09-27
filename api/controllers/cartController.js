// 🛒 购物车管理控制器
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const User = require('../models/User');
const logger = require('../utils/logger');
const cache = require('../utils/cache');
const { CacheKeys, CacheExpiry } = require('../config/cache');

// 获取购物车
const getCart = async (req, res) => {
  try {
    const userId = req.user.id;

    const cacheKey = CacheKeys.USER_CART(userId);
    let cart = await cache.get(cacheKey);

    if (!cart) {
      // 先同步购物车商品状态
      cart = await Cart.syncCartItems(userId);

      if (!cart) {
        cart = await Cart.getUserCart(userId, true);
      }

      await cache.set(cacheKey, cart, CacheExpiry.CART);
    }

    res.json({
      success: true,
      data: {
        cart: cart,
        summary: cart.summary,
        validation: cart.validate()
      }
    });

  } catch (error) {
    logger.error('获取购物车失败:', error);
    res.status(500).json({
      success: false,
      message: '获取购物车失败',
      code: 'GET_CART_FAILED'
    });
  }
};

// 添加商品到购物车
const addItem = async (req, res) => {
  try {
    const userId = req.user.id;
    const {
      productId,
      selectedSpecs = [],
      quantity = 1,
      skuId = null
    } = req.body;

    // 验证必需参数
    if (!productId) {
      return res.status(400).json({
        success: false,
        message: '商品ID不能为空',
        code: 'PRODUCT_ID_REQUIRED'
      });
    }

    if (quantity <= 0) {
      return res.status(400).json({
        success: false,
        message: '商品数量必须大于0',
        code: 'INVALID_QUANTITY'
      });
    }

    // 添加商品到购物车
    const cart = await Cart.addItem(userId, {
      productId,
      selectedSpecs,
      quantity,
      skuId
    });

    // 清除缓存
    await cache.del(CacheKeys.USER_CART(userId));

    logger.info(`添加商品到购物车成功: ${productId}`, {
      userId,
      productId,
      quantity,
      selectedSpecs
    });

    res.json({
      success: true,
      message: '商品已添加到购物车',
      data: {
        cart: cart,
        summary: cart.summary
      }
    });

  } catch (error) {
    logger.error('添加商品到购物车失败:', error);

    // 根据错误类型返回相应状态码
    if (error.message.includes('不存在') || error.message.includes('下架')) {
      return res.status(404).json({
        success: false,
        message: error.message,
        code: 'PRODUCT_NOT_AVAILABLE'
      });
    }

    if (error.message.includes('库存')) {
      return res.status(400).json({
        success: false,
        message: error.message,
        code: 'INSUFFICIENT_STOCK'
      });
    }

    res.status(500).json({
      success: false,
      message: '添加商品到购物车失败',
      code: 'ADD_ITEM_FAILED'
    });
  }
};

// 更新购物车商品
const updateItem = async (req, res) => {
  try {
    const userId = req.user.id;
    const { itemId } = req.params;
    const updateData = req.body;

    // 验证更新数据
    if (updateData.quantity !== undefined && updateData.quantity < 0) {
      return res.status(400).json({
        success: false,
        message: '商品数量不能为负数',
        code: 'INVALID_QUANTITY'
      });
    }

    const cart = await Cart.updateItem(userId, itemId, updateData);

    // 清除缓存
    await cache.del(CacheKeys.USER_CART(userId));

    logger.info(`更新购物车商品成功: ${itemId}`, {
      userId,
      itemId,
      updateData
    });

    res.json({
      success: true,
      message: '购物车已更新',
      data: {
        cart: cart,
        summary: cart.summary
      }
    });

  } catch (error) {
    logger.error('更新购物车商品失败:', error);

    if (error.message.includes('不存在')) {
      return res.status(404).json({
        success: false,
        message: error.message,
        code: 'ITEM_NOT_FOUND'
      });
    }

    if (error.message.includes('库存')) {
      return res.status(400).json({
        success: false,
        message: error.message,
        code: 'INSUFFICIENT_STOCK'
      });
    }

    res.status(500).json({
      success: false,
      message: '更新购物车失败',
      code: 'UPDATE_ITEM_FAILED'
    });
  }
};

// 删除购物车商品
const removeItem = async (req, res) => {
  try {
    const userId = req.user.id;
    const { itemId } = req.params;

    const cart = await Cart.removeItem(userId, itemId);

    // 清除缓存
    await cache.del(CacheKeys.USER_CART(userId));

    logger.info(`删除购物车商品成功: ${itemId}`, {
      userId,
      itemId
    });

    res.json({
      success: true,
      message: '商品已从购物车删除',
      data: {
        cart: cart,
        summary: cart.summary
      }
    });

  } catch (error) {
    logger.error('删除购物车商品失败:', error);

    if (error.message.includes('不存在')) {
      return res.status(404).json({
        success: false,
        message: error.message,
        code: 'ITEM_NOT_FOUND'
      });
    }

    res.status(500).json({
      success: false,
      message: '删除购物车商品失败',
      code: 'REMOVE_ITEM_FAILED'
    });
  }
};

// 批量删除购物车商品
const removeItems = async (req, res) => {
  try {
    const userId = req.user.id;
    const { itemIds } = req.body;

    if (!itemIds || !Array.isArray(itemIds) || itemIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: '请选择要删除的商品',
        code: 'ITEM_IDS_REQUIRED'
      });
    }

    const cart = await Cart.getUserCart(userId, false);

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: '购物车不存在',
        code: 'CART_NOT_FOUND'
      });
    }

    // 批量删除商品
    cart.items = cart.items.filter(item => !itemIds.includes(item._id.toString()));
    await cart.save();

    // 清除缓存
    await cache.del(CacheKeys.USER_CART(userId));

    logger.info(`批量删除购物车商品成功`, {
      userId,
      itemIds,
      deletedCount: itemIds.length
    });

    res.json({
      success: true,
      message: `已删除${itemIds.length}个商品`,
      data: {
        cart: cart,
        summary: cart.summary
      }
    });

  } catch (error) {
    logger.error('批量删除购物车商品失败:', error);
    res.status(500).json({
      success: false,
      message: '批量删除失败',
      code: 'BATCH_REMOVE_FAILED'
    });
  }
};

// 清空购物车
const clearCart = async (req, res) => {
  try {
    const userId = req.user.id;

    const cart = await Cart.clearCart(userId);

    // 清除缓存
    await cache.del(CacheKeys.USER_CART(userId));

    logger.info(`清空购物车成功`, { userId });

    res.json({
      success: true,
      message: '购物车已清空',
      data: {
        cart: cart,
        summary: cart.summary
      }
    });

  } catch (error) {
    logger.error('清空购物车失败:', error);
    res.status(500).json({
      success: false,
      message: '清空购物车失败',
      code: 'CLEAR_CART_FAILED'
    });
  }
};

// 全选/全不选
const selectAll = async (req, res) => {
  try {
    const userId = req.user.id;
    const { selected = true } = req.body;

    const cart = await Cart.selectAll(userId, selected);

    // 清除缓存
    await cache.del(CacheKeys.USER_CART(userId));

    logger.info(`购物车全选操作成功`, {
      userId,
      selected
    });

    res.json({
      success: true,
      message: selected ? '已全选' : '已取消全选',
      data: {
        cart: cart,
        summary: cart.summary
      }
    });

  } catch (error) {
    logger.error('购物车全选操作失败:', error);
    res.status(500).json({
      success: false,
      message: '全选操作失败',
      code: 'SELECT_ALL_FAILED'
    });
  }
};

// 批量选择/取消选择
const batchSelect = async (req, res) => {
  try {
    const userId = req.user.id;
    const { itemIds, selected = true } = req.body;

    if (!itemIds || !Array.isArray(itemIds)) {
      return res.status(400).json({
        success: false,
        message: '商品ID列表不能为空',
        code: 'ITEM_IDS_REQUIRED'
      });
    }

    const cart = await Cart.batchSelect(userId, itemIds, selected);

    // 清除缓存
    await cache.del(CacheKeys.USER_CART(userId));

    logger.info(`购物车批量选择操作成功`, {
      userId,
      itemIds,
      selected
    });

    res.json({
      success: true,
      message: selected ? '已选中指定商品' : '已取消选中指定商品',
      data: {
        cart: cart,
        summary: cart.summary
      }
    });

  } catch (error) {
    logger.error('购物车批量选择操作失败:', error);
    res.status(500).json({
      success: false,
      message: '批量选择操作失败',
      code: 'BATCH_SELECT_FAILED'
    });
  }
};

// 同步购物车
const syncCart = async (req, res) => {
  try {
    const userId = req.user.id;
    const { localCart = [] } = req.body;

    // 获取服务端购物车
    let serverCart = await Cart.getUserCart(userId, true);

    // 如果有本地购物车数据，进行合并
    if (localCart.length > 0) {
      for (const localItem of localCart) {
        try {
          const existingItemIndex = serverCart.items.findIndex(item => {
            const sameProduct = item.productId.toString() === localItem.productId;
            const sameSpecs = JSON.stringify(item.selectedSpecs) === JSON.stringify(localItem.selectedSpecs || []);
            return sameProduct && sameSpecs;
          });

          if (existingItemIndex > -1) {
            // 合并数量（取较大值）
            const newQuantity = Math.max(serverCart.items[existingItemIndex].quantity, localItem.quantity || 1);
            serverCart.items[existingItemIndex].quantity = newQuantity;
          } else {
            // 添加本地商品到服务端购物车
            await Cart.addItem(userId, {
              productId: localItem.productId,
              selectedSpecs: localItem.selectedSpecs || [],
              quantity: localItem.quantity || 1,
              skuId: localItem.skuId || null
            });
          }
        } catch (itemError) {
          logger.warn(`合并本地购物车商品失败: ${localItem.productId}`, itemError);
          // 继续处理其他商品，不中断整个同步过程
        }
      }

      // 重新获取购物车
      serverCart = await Cart.getUserCart(userId);
    }

    // 同步商品状态
    serverCart = await Cart.syncCartItems(userId);

    // 清除缓存
    await cache.del(CacheKeys.USER_CART(userId));

    logger.info(`购物车同步成功`, {
      userId,
      localItemCount: localCart.length,
      serverItemCount: serverCart.items.length
    });

    res.json({
      success: true,
      message: '购物车同步成功',
      data: {
        cart: serverCart,
        summary: serverCart.summary,
        validation: serverCart.validate()
      }
    });

  } catch (error) {
    logger.error('购物车同步失败:', error);
    res.status(500).json({
      success: false,
      message: '购物车同步失败',
      code: 'SYNC_CART_FAILED'
    });
  }
};

// 计算购物车价格
const calculateCart = async (req, res) => {
  try {
    const userId = req.user.id;
    const { couponIds = [], useBalance = false } = req.body;

    const cart = await Cart.getUserCart(userId, false);

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({
        success: false,
        message: '购物车为空',
        code: 'CART_EMPTY'
      });
    }

    const selectedItems = cart.getSelectedItems();

    if (selectedItems.length === 0) {
      return res.status(400).json({
        success: false,
        message: '请选择要结算的商品',
        code: 'NO_SELECTED_ITEMS'
      });
    }

    // 获取用户信息
    const user = await User.findById(userId);

    // 计算商品金额
    let itemsAmount = selectedItems.reduce((total, item) => total + item.subtotal, 0);

    // 计算会员折扣
    let memberDiscount = 0;
    if (user.memberLevel && user.memberLevel !== 'bronze') {
      const discountRates = {
        silver: 0.05,   // 5%折扣
        gold: 0.08,     // 8%折扣
        platinum: 0.12, // 12%折扣
        diamond: 0.15   // 15%折扣
      };
      memberDiscount = itemsAmount * (discountRates[user.memberLevel] || 0);
    }

    // 计算优惠券折扣
    let couponDiscount = 0;
    const usedCoupons = [];

    if (couponIds.length > 0) {
      const UserCoupon = require('../models/UserCoupon');
      const userCoupons = await UserCoupon.find({
        _id: { $in: couponIds },
        userId,
        status: 'unused'
      });

      for (const userCoupon of userCoupons) {
        if (userCoupon.isAvailable(itemsAmount)) {
          const discount = userCoupon.calculateDiscount(itemsAmount);
          couponDiscount += discount;
          usedCoupons.push({
            id: userCoupon._id,
            name: userCoupon.couponSnapshot.name,
            discount: discount
          });
        }
      }
    }

    // 计算运费
    const shippingFee = itemsAmount >= 99 ? 0 : 10;

    // 计算总金额
    let totalAmount = itemsAmount - memberDiscount - couponDiscount + shippingFee;

    // 计算可用余额
    let balanceUsed = 0;
    if (useBalance && user.balance > 0) {
      balanceUsed = Math.min(user.balance, totalAmount);
      totalAmount -= balanceUsed;
    }

    const calculation = {
      items: selectedItems.map(item => ({
        productId: item.productId,
        productName: item.productSnapshot.name,
        quantity: item.quantity,
        price: item.currentPrice,
        subtotal: item.subtotal
      })),
      pricing: {
        itemsAmount,
        memberDiscount,
        couponDiscount,
        shippingFee,
        balanceUsed,
        totalAmount: totalAmount + balanceUsed, // 包含余额部分的总金额
        finalAmount: totalAmount // 实际需要支付的金额
      },
      discounts: {
        memberLevel: user.memberLevel,
        memberDiscount,
        usedCoupons,
        balanceUsed
      },
      validation: cart.validate()
    };

    res.json({
      success: true,
      data: calculation
    });

  } catch (error) {
    logger.error('计算购物车价格失败:', error);
    res.status(500).json({
      success: false,
      message: '计算购物车价格失败',
      code: 'CALCULATE_CART_FAILED'
    });
  }
};

// 验证购物车
const validateCart = async (req, res) => {
  try {
    const userId = req.user.id;

    // 同步购物车商品状态
    const cart = await Cart.syncCartItems(userId);

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: '购物车不存在',
        code: 'CART_NOT_FOUND'
      });
    }

    const validation = cart.validate();

    // 清除缓存
    await cache.del(CacheKeys.USER_CART(userId));

    res.json({
      success: true,
      data: {
        validation,
        cart: cart,
        summary: cart.summary
      }
    });

  } catch (error) {
    logger.error('验证购物车失败:', error);
    res.status(500).json({
      success: false,
      message: '验证购物车失败',
      code: 'VALIDATE_CART_FAILED'
    });
  }
};

module.exports = {
  getCart,
  addItem,
  updateItem,
  removeItem,
  removeItems,
  clearCart,
  selectAll,
  batchSelect,
  syncCart,
  calculateCart,
  validateCart
};