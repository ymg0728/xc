// 📦 订单管理控制器
const Order = require('../models/Order');
const Product = require('../models/Product');
const UserCoupon = require('../models/UserCoupon');
const Address = require('../models/Address');
const User = require('../models/User');
const BalanceRecord = require('../models/BalanceRecord');
const logger = require('../utils/logger');
const cache = require('../utils/cache');
const { CacheKeys, CacheExpiry } = require('../config/cache');

// 创建订单
const createOrder = async (req, res) => {
  try {
    const userId = req.user.id;
    const {
      items,
      addressId,
      paymentMethod,
      couponIds = [],
      note = '',
      useBalance = false
    } = req.body;

    // 验证必需参数
    if (!items || !items.length) {
      return res.status(400).json({
        success: false,
        message: '订单商品不能为空',
        code: 'ITEMS_REQUIRED'
      });
    }

    if (!addressId) {
      return res.status(400).json({
        success: false,
        message: '收货地址不能为空',
        code: 'ADDRESS_REQUIRED'
      });
    }

    // 获取收货地址
    const address = await Address.findOne({ _id: addressId, userId });
    if (!address) {
      return res.status(400).json({
        success: false,
        message: '收货地址不存在',
        code: 'ADDRESS_NOT_FOUND'
      });
    }

    // 验证商品信息
    const productIds = items.map(item => item.productId);
    const products = await Product.find({
      _id: { $in: productIds },
      status: 'active'
    });

    if (products.length !== items.length) {
      return res.status(400).json({
        success: false,
        message: '部分商品不存在或已下架',
        code: 'INVALID_PRODUCTS'
      });
    }

    // 计算订单金额
    let itemsAmount = 0;
    const orderItems = [];

    for (const item of items) {
      const product = products.find(p => p._id.toString() === item.productId);

      if (product.stock < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `商品 ${product.name} 库存不足`,
          code: 'INSUFFICIENT_STOCK'
        });
      }

      const subtotal = product.price * item.quantity;
      itemsAmount += subtotal;

      orderItems.push({
        productId: item.productId,
        selectedSpecs: item.selectedSpecs || [],
        quantity: item.quantity,
        price: product.price
      });
    }

    // 计算运费（简单逻辑：满99免运费，否则10元）
    const shippingFee = itemsAmount >= 99 ? 0 : 10;

    // 处理优惠券
    let couponDiscount = 0;
    const usedCoupons = [];

    if (couponIds.length > 0) {
      const userCoupons = await UserCoupon.find({
        _id: { $in: couponIds },
        userId,
        status: 'unused'
      }).populate('couponId');

      for (const userCoupon of userCoupons) {
        if (userCoupon.isAvailable(itemsAmount)) {
          const discount = userCoupon.calculateDiscount(itemsAmount);
          couponDiscount += discount;

          usedCoupons.push({
            userCouponId: userCoupon._id,
            couponName: userCoupon.couponSnapshot.name,
            discountAmount: discount
          });
        }
      }
    }

    // 计算会员折扣
    const user = await User.findById(userId);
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

    // 计算最终金额
    let totalAmount = itemsAmount + shippingFee - couponDiscount - memberDiscount;
    totalAmount = Math.max(totalAmount, 0.01); // 最低0.01元

    // 检查余额支付
    let balanceUsed = 0;
    if (useBalance && user.balance > 0) {
      balanceUsed = Math.min(user.balance, totalAmount);
      totalAmount -= balanceUsed;
    }

    // 创建订单数据
    const orderData = {
      userId,
      items: orderItems,
      itemsAmount,
      shippingFee,
      couponDiscount,
      memberDiscount,
      totalAmount: totalAmount + balanceUsed, // 总金额包含余额支付部分
      paymentMethod,
      usedCoupons,
      shippingAddress: {
        receiverName: address.receiverName,
        phone: address.phone,
        province: address.province,
        city: address.city,
        district: address.district,
        detail: address.detail,
        zipCode: address.zipCode
      },
      note,
      source: 'miniprogram'
    };

    // 创建订单
    const order = await Order.createOrder(orderData);

    // 如果使用余额支付
    if (balanceUsed > 0) {
      await BalanceRecord.createRecord({
        userId,
        type: 'payment',
        amount: -balanceUsed,
        description: `订单支付 - ${order.orderNumber}`,
        orderId: order._id,
        paymentMethod: 'balance'
      });

      // 如果余额完全支付了订单，直接标记为已支付
      if (totalAmount === 0) {
        await order.updateStatus('paid');
        order.paidAmount = order.totalAmount;
        order.paymentMethod = 'balance';
        await order.save();
      }
    }

    // 清除用户相关缓存
    await cache.del(CacheKeys.USER_INFO(userId));
    await cache.del(CacheKeys.USER_ORDERS(userId));

    logger.info(`订单创建成功: ${order.orderNumber}`, {
      userId,
      orderId: order._id,
      totalAmount: order.totalAmount
    });

    res.json({
      success: true,
      message: '订单创建成功',
      data: {
        orderId: order._id,
        orderNumber: order.orderNumber,
        totalAmount: order.totalAmount,
        needPayment: totalAmount > 0,
        paymentAmount: totalAmount
      }
    });

  } catch (error) {
    logger.error('创建订单失败:', error);
    res.status(500).json({
      success: false,
      message: '创建订单失败',
      code: 'CREATE_ORDER_FAILED'
    });
  }
};

// 获取订单列表
const getOrders = async (req, res) => {
  try {
    const userId = req.user.id;
    const {
      status,
      type,
      page = 1,
      limit = 10,
      startDate,
      endDate
    } = req.query;

    const cacheKey = CacheKeys.USER_ORDERS(userId, { status, type, page, limit });
    let cachedResult = await cache.get(cacheKey);

    if (!cachedResult) {
      const result = await Order.getUserOrders(userId, {
        status,
        type,
        page: parseInt(page),
        limit: parseInt(limit),
        startDate,
        endDate
      });

      cachedResult = result;
      await cache.set(cacheKey, result, CacheExpiry.ORDER_LIST);
    }

    res.json({
      success: true,
      data: cachedResult
    });

  } catch (error) {
    logger.error('获取订单列表失败:', error);
    res.status(500).json({
      success: false,
      message: '获取订单列表失败',
      code: 'GET_ORDERS_FAILED'
    });
  }
};

// 获取订单详情
const getOrderDetail = async (req, res) => {
  try {
    const { orderId } = req.params;
    const userId = req.user.id;

    const cacheKey = CacheKeys.ORDER_DETAIL(orderId);
    let order = await cache.get(cacheKey);

    if (!order) {
      order = await Order.findOne({ _id: orderId, userId })
        .populate('items.productId', 'name images status')
        .lean();

      if (!order) {
        return res.status(404).json({
          success: false,
          message: '订单不存在',
          code: 'ORDER_NOT_FOUND'
        });
      }

      await cache.set(cacheKey, order, CacheExpiry.ORDER_DETAIL);
    }

    res.json({
      success: true,
      data: order
    });

  } catch (error) {
    logger.error('获取订单详情失败:', error);
    res.status(500).json({
      success: false,
      message: '获取订单详情失败',
      code: 'GET_ORDER_DETAIL_FAILED'
    });
  }
};

// 取消订单
const cancelOrder = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { reason = '用户主动取消' } = req.body;
    const userId = req.user.id;

    const order = await Order.findOne({ _id: orderId, userId });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: '订单不存在',
        code: 'ORDER_NOT_FOUND'
      });
    }

    if (!order.canCancel()) {
      return res.status(400).json({
        success: false,
        message: '订单当前状态不允许取消',
        code: 'CANNOT_CANCEL_ORDER'
      });
    }

    // 取消订单
    await order.updateStatus('cancelled', reason);

    // 恢复商品库存
    for (const item of order.items) {
      await Product.updateOne(
        { _id: item.productId },
        {
          $inc: { stock: item.quantity, salesCount: -item.quantity },
          updatedAt: new Date()
        }
      );
    }

    // 恢复优惠券
    if (order.usedCoupons && order.usedCoupons.length > 0) {
      for (const couponUsage of order.usedCoupons) {
        await UserCoupon.updateOne(
          { _id: couponUsage.userCouponId },
          {
            status: 'unused',
            usedAt: null,
            orderId: null,
            discountAmount: 0
          }
        );
      }
    }

    // 如果已支付，退还余额
    if (order.paymentStatus === 'paid' && order.paidAmount > 0) {
      await BalanceRecord.createRecord({
        userId,
        type: 'refund',
        amount: order.paidAmount,
        description: `订单取消退款 - ${order.orderNumber}`,
        orderId: order._id,
        paymentMethod: order.paymentMethod
      });
    }

    // 清除相关缓存
    await cache.del(CacheKeys.ORDER_DETAIL(orderId));
    await cache.del(CacheKeys.USER_ORDERS(userId));

    logger.info(`订单取消成功: ${order.orderNumber}`, {
      userId,
      orderId,
      reason
    });

    res.json({
      success: true,
      message: '订单取消成功'
    });

  } catch (error) {
    logger.error('取消订单失败:', error);
    res.status(500).json({
      success: false,
      message: '取消订单失败',
      code: 'CANCEL_ORDER_FAILED'
    });
  }
};

// 确认收货
const confirmReceipt = async (req, res) => {
  try {
    const { orderId } = req.params;
    const userId = req.user.id;

    const order = await Order.findOne({ _id: orderId, userId });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: '订单不存在',
        code: 'ORDER_NOT_FOUND'
      });
    }

    if (order.status !== 'shipped' && order.status !== 'delivered') {
      return res.status(400).json({
        success: false,
        message: '订单当前状态不允许确认收货',
        code: 'CANNOT_CONFIRM_RECEIPT'
      });
    }

    // 确认收货
    await order.updateStatus('completed');

    // 清除相关缓存
    await cache.del(CacheKeys.ORDER_DETAIL(orderId));
    await cache.del(CacheKeys.USER_ORDERS(userId));

    logger.info(`确认收货成功: ${order.orderNumber}`, {
      userId,
      orderId
    });

    res.json({
      success: true,
      message: '确认收货成功'
    });

  } catch (error) {
    logger.error('确认收货失败:', error);
    res.status(500).json({
      success: false,
      message: '确认收货失败',
      code: 'CONFIRM_RECEIPT_FAILED'
    });
  }
};

// 申请退款
const requestRefund = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { reason, amount } = req.body;
    const userId = req.user.id;

    const order = await Order.findOne({ _id: orderId, userId });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: '订单不存在',
        code: 'ORDER_NOT_FOUND'
      });
    }

    if (!order.canRefund()) {
      return res.status(400).json({
        success: false,
        message: '订单当前状态不允许申请退款',
        code: 'CANNOT_REFUND_ORDER'
      });
    }

    const maxRefundAmount = order.getRefundableAmount();
    const refundAmount = amount || maxRefundAmount;

    if (refundAmount > maxRefundAmount) {
      return res.status(400).json({
        success: false,
        message: '退款金额超过可退款金额',
        code: 'REFUND_AMOUNT_EXCEEDED'
      });
    }

    // 更新订单退款信息
    order.status = 'refunding';
    order.refund = {
      amount: refundAmount,
      reason: reason || '用户申请退款',
      status: 'pending',
      appliedAt: new Date()
    };

    await order.save();

    // 清除相关缓存
    await cache.del(CacheKeys.ORDER_DETAIL(orderId));
    await cache.del(CacheKeys.USER_ORDERS(userId));

    logger.info(`申请退款成功: ${order.orderNumber}`, {
      userId,
      orderId,
      refundAmount,
      reason
    });

    res.json({
      success: true,
      message: '退款申请提交成功',
      data: {
        refundAmount,
        estimatedTime: '3-7个工作日'
      }
    });

  } catch (error) {
    logger.error('申请退款失败:', error);
    res.status(500).json({
      success: false,
      message: '申请退款失败',
      code: 'REQUEST_REFUND_FAILED'
    });
  }
};

// 获取订单统计
const getOrderStats = async (req, res) => {
  try {
    const userId = req.user.id;
    const { timeRange = 'month' } = req.query;

    const cacheKey = CacheKeys.USER_ORDER_STATS(userId, timeRange);
    let stats = await cache.get(cacheKey);

    if (!stats) {
      stats = await Order.getOrderStats(userId, timeRange);
      await cache.set(cacheKey, stats, CacheExpiry.ORDER_STATS);
    }

    res.json({
      success: true,
      data: stats
    });

  } catch (error) {
    logger.error('获取订单统计失败:', error);
    res.status(500).json({
      success: false,
      message: '获取订单统计失败',
      code: 'GET_ORDER_STATS_FAILED'
    });
  }
};

// 获取物流信息
const getShippingInfo = async (req, res) => {
  try {
    const { orderId } = req.params;
    const userId = req.user.id;

    const order = await Order.findOne({ _id: orderId, userId }, 'shipping orderNumber');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: '订单不存在',
        code: 'ORDER_NOT_FOUND'
      });
    }

    if (!order.shipping.trackingNumber) {
      return res.status(400).json({
        success: false,
        message: '订单尚未发货',
        code: 'ORDER_NOT_SHIPPED'
      });
    }

    // 这里可以集成第三方物流查询接口
    // 目前返回订单中保存的物流信息
    res.json({
      success: true,
      data: {
        orderNumber: order.orderNumber,
        shipping: order.shipping
      }
    });

  } catch (error) {
    logger.error('获取物流信息失败:', error);
    res.status(500).json({
      success: false,
      message: '获取物流信息失败',
      code: 'GET_SHIPPING_INFO_FAILED'
    });
  }
};

// ===== 管理员功能 =====

// 获取所有订单（管理员）
const getAllOrders = async (req, res) => {
  try {
    const {
      status,
      paymentStatus,
      page = 1,
      limit = 20,
      startDate,
      endDate,
      keyword
    } = req.query;

    const query = {};

    if (status) query.status = status;
    if (paymentStatus) query.paymentStatus = paymentStatus;

    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    if (keyword) {
      query.$or = [
        { orderNumber: { $regex: keyword, $options: 'i' } },
        { 'shippingAddress.receiverName': { $regex: keyword, $options: 'i' } },
        { 'shippingAddress.phone': { $regex: keyword, $options: 'i' } }
      ];
    }

    const orders = await Order.find(query)
      .populate('userId', 'nickname phone')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .lean();

    const total = await Order.countDocuments(query);

    res.json({
      success: true,
      data: {
        orders,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });

  } catch (error) {
    logger.error('获取所有订单失败:', error);
    res.status(500).json({
      success: false,
      message: '获取订单列表失败',
      code: 'GET_ALL_ORDERS_FAILED'
    });
  }
};

// 更新订单状态（管理员）
const updateOrderStatus = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { status, note, trackingNumber, shippingCompany } = req.body;

    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: '订单不存在',
        code: 'ORDER_NOT_FOUND'
      });
    }

    // 更新物流信息（如果是发货状态）
    if (status === 'shipped' && trackingNumber) {
      order.shipping.trackingNumber = trackingNumber;
      order.shipping.company = shippingCompany || '默认快递';
    }

    await order.updateStatus(status, note);

    // 清除相关缓存
    await cache.del(CacheKeys.ORDER_DETAIL(orderId));
    await cache.del(CacheKeys.USER_ORDERS(order.userId));

    logger.info(`管理员更新订单状态: ${order.orderNumber}`, {
      adminId: req.user.id,
      orderId,
      oldStatus: order.status,
      newStatus: status
    });

    res.json({
      success: true,
      message: '订单状态更新成功'
    });

  } catch (error) {
    logger.error('更新订单状态失败:', error);
    res.status(500).json({
      success: false,
      message: error.message || '更新订单状态失败',
      code: 'UPDATE_ORDER_STATUS_FAILED'
    });
  }
};

// 获取订单统计（管理员）
const getAdminOrderStats = async (req, res) => {
  try {
    const stats = await Order.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          totalAmount: { $sum: '$totalAmount' }
        }
      }
    ]);

    const totalOrders = await Order.countDocuments();
    const totalRevenue = await Order.aggregate([
      { $match: { status: { $in: ['shipped', 'completed'] } } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } }
    ]);

    res.json({
      success: true,
      data: {
        stats: {
          total: totalOrders,
          pending_payment: stats.find(s => s._id === 'pending_payment')?.count || 0,
          pending_shipment: stats.find(s => s._id === 'pending_shipment')?.count || 0,
          shipped: stats.find(s => s._id === 'shipped')?.count || 0,
          completed: stats.find(s => s._id === 'completed')?.count || 0,
          cancelled: stats.find(s => s._id === 'cancelled')?.count || 0,
          revenue: totalRevenue[0]?.total || 0
        }
      }
    });

  } catch (error) {
    logger.error('获取管理员订单统计失败:', error);
    res.status(500).json({
      success: false,
      message: '获取统计失败',
      code: 'GET_ADMIN_STATS_FAILED'
    });
  }
};

// 批量操作订单（管理员）
const batchUpdateOrders = async (req, res) => {
  try {
    const { orderIds, action } = req.body;

    if (!orderIds || !orderIds.length) {
      return res.status(400).json({
        success: false,
        message: '请选择要操作的订单',
        code: 'ORDER_IDS_REQUIRED'
      });
    }

    let updateData = {};
    switch (action) {
      case 'confirm':
        updateData.status = 'pending_shipment';
        break;
      case 'ship':
        updateData.status = 'shipped';
        break;
      case 'complete':
        updateData.status = 'completed';
        break;
      case 'cancel':
        updateData.status = 'cancelled';
        break;
      default:
        return res.status(400).json({
          success: false,
          message: '不支持的操作类型',
          code: 'INVALID_ACTION'
        });
    }

    const result = await Order.updateMany(
      { _id: { $in: orderIds } },
      { $set: updateData }
    );

    logger.info(`管理员批量操作订单: ${action}`, {
      adminId: req.user.id,
      orderIds,
      modifiedCount: result.modifiedCount
    });

    res.json({
      success: true,
      data: {
        modifiedCount: result.modifiedCount
      }
    });

  } catch (error) {
    logger.error('批量操作订单失败:', error);
    res.status(500).json({
      success: false,
      message: '批量操作失败',
      code: 'BATCH_UPDATE_FAILED'
    });
  }
};

// 导出订单（管理员）
const exportOrders = async (req, res) => {
  try {
    const { status, startDate, endDate } = req.query;

    let query = {};

    if (status && status !== 'all') {
      query.status = status;
    }

    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    const orders = await Order.find(query)
      .populate('userId', 'nickname phone')
      .sort({ createdAt: -1 })
      .lean();

    // 构建CSV数据
    const csvData = orders.map(order => ({
      '订单号': order.orderNumber,
      '用户': order.userId?.nickname || '未知用户',
      '手机号': order.userId?.phone || '',
      '状态': order.status,
      '总金额': order.totalAmount,
      '创建时间': new Date(order.createdAt).toLocaleString('zh-CN')
    }));

    res.json({
      success: true,
      data: {
        orders: csvData,
        total: csvData.length
      }
    });

  } catch (error) {
    logger.error('导出订单失败:', error);
    res.status(500).json({
      success: false,
      message: '导出失败',
      code: 'EXPORT_ORDERS_FAILED'
    });
  }
};

module.exports = {
  createOrder,
  getOrders,
  getOrderDetail,
  cancelOrder,
  confirmReceipt,
  requestRefund,
  getOrderStats,
  getShippingInfo,
  getAllOrders,
  updateOrderStatus,
  getAdminOrderStats,
  batchUpdateOrders,
  exportOrders
};