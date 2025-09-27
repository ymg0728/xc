// 💳 支付管理控制器
const Payment = require('../models/Payment');
const Recharge = require('../models/Recharge');
const Order = require('../models/Order');
const User = require('../models/User');
const BalanceRecord = require('../models/BalanceRecord');
const logger = require('../utils/logger');
const cache = require('../utils/cache');
const { CacheKeys, CacheExpiry } = require('../config/cache');

// 微信支付服务（模拟实现）
const WechatPayService = {
  // 创建订单
  async createOrder(orderData) {
    // 这里应该调用微信支付API
    // 目前返回模拟数据
    return {
      prepayId: `prepay_${Date.now()}`,
      paymentCredential: {
        timeStamp: Math.floor(Date.now() / 1000).toString(),
        nonceStr: Math.random().toString(36).substr(2, 15),
        package: `prepay_id=${Date.now()}`,
        signType: 'RSA',
        paySign: 'mock_pay_sign'
      },
      expiryTime: new Date(Date.now() + 30 * 60 * 1000)
    };
  },

  // 查询订单状态
  async queryOrder(orderId) {
    // 模拟查询结果
    return {
      status: 'SUCCESS',
      transactionId: `wx_${Date.now()}`,
      totalFee: 100,
      timeEnd: new Date().toISOString()
    };
  }
};

// 支付宝支付服务（模拟实现）
const AlipayService = {
  // 创建订单
  async createOrder(orderData) {
    return {
      orderId: `alipay_${Date.now()}`,
      paymentUrl: `https://mock-alipay.com/pay?order_id=${Date.now()}`,
      expiryTime: new Date(Date.now() + 30 * 60 * 1000)
    };
  },

  // 查询订单状态
  async queryOrder(orderId) {
    return {
      status: 'TRADE_SUCCESS',
      tradeNo: `alipay_${Date.now()}`,
      totalAmount: '1.00',
      gmtPayment: new Date().toISOString()
    };
  }
};

// 创建订单支付
const createOrderPayment = async (req, res) => {
  try {
    const userId = req.user.id;
    const { orderId, paymentMethod } = req.body;

    // 验证订单
    const order = await Order.findOne({ _id: orderId, userId });
    if (!order) {
      return res.status(404).json({
        success: false,
        message: '订单不存在',
        code: 'ORDER_NOT_FOUND'
      });
    }

    if (order.status !== 'pending_payment') {
      return res.status(400).json({
        success: false,
        message: '订单状态不允许支付',
        code: 'ORDER_STATUS_INVALID'
      });
    }

    // 检查是否已有待支付的支付记录
    const existingPayment = await Payment.findOne({
      orderId,
      status: { $in: ['pending', 'processing'] }
    });

    if (existingPayment) {
      return res.status(400).json({
        success: false,
        message: '订单已有待处理的支付',
        code: 'PAYMENT_EXISTS'
      });
    }

    // 创建支付记录
    const paymentData = {
      orderId,
      userId,
      amount: order.totalAmount,
      paymentMethod,
      paymentRequest: {
        requestTime: new Date(),
        clientIp: req.ip,
        userAgent: req.get('User-Agent'),
        scene: 'order_payment'
      }
    };

    const payment = await Payment.createPayment(paymentData);

    // 根据支付方式调用相应的支付服务
    let paymentResponse;
    try {
      switch (paymentMethod) {
        case 'wechat':
          paymentResponse = await WechatPayService.createOrder({
            orderId: payment.paymentNumber,
            amount: payment.amount,
            description: `订单支付-${order.orderNumber}`,
            userId: userId
          });
          break;

        case 'alipay':
          paymentResponse = await AlipayService.createOrder({
            orderId: payment.paymentNumber,
            amount: payment.amount,
            subject: `订单支付-${order.orderNumber}`,
            userId: userId
          });
          break;

        case 'balance':
          // 余额支付直接处理
          const user = await User.findById(userId);
          if (user.balance < payment.amount) {
            return res.status(400).json({
              success: false,
              message: '余额不足',
              code: 'INSUFFICIENT_BALANCE'
            });
          }

          // 直接完成支付
          await payment.updateStatus('success');
          await processPaymentSuccess(payment);

          return res.json({
            success: true,
            message: '支付成功',
            data: {
              paymentId: payment._id,
              paymentNumber: payment.paymentNumber,
              status: 'success'
            }
          });

        default:
          throw new Error('不支持的支付方式');
      }

      // 更新支付记录
      payment.paymentResponse = {
        responseTime: new Date(),
        ...paymentResponse
      };
      payment.thirdPartyOrderId = paymentResponse.prepayId || paymentResponse.orderId;
      payment.status = 'processing';

      await payment.save();

      logger.info(`创建支付成功: ${payment.paymentNumber}`, {
        userId,
        orderId,
        paymentMethod,
        amount: payment.amount
      });

      res.json({
        success: true,
        message: '支付创建成功',
        data: {
          paymentId: payment._id,
          paymentNumber: payment.paymentNumber,
          paymentCredential: paymentResponse.paymentCredential,
          paymentUrl: paymentResponse.paymentUrl,
          expiryTime: paymentResponse.expiryTime
        }
      });

    } catch (payError) {
      await payment.updateStatus('failed', {
        failureReason: payError.message,
        failureCode: payError.code || 'PAYMENT_CREATE_FAILED'
      });

      throw payError;
    }

  } catch (error) {
    logger.error('创建订单支付失败:', error);
    res.status(500).json({
      success: false,
      message: error.message || '创建支付失败',
      code: 'CREATE_PAYMENT_FAILED'
    });
  }
};

// 创建充值支付
const createRechargePayment = async (req, res) => {
  try {
    const userId = req.user.id;
    const { packageId, amount, paymentMethod } = req.body;

    // 获取充值套餐信息
    const packages = Recharge.getRechargePackages();
    let rechargePackage = null;

    if (packageId) {
      rechargePackage = packages.find(pkg => pkg.id === packageId);
      if (!rechargePackage) {
        return res.status(400).json({
          success: false,
          message: '充值套餐不存在',
          code: 'PACKAGE_NOT_FOUND'
        });
      }
    } else if (amount) {
      // 自定义金额充值
      if (amount < 1) {
        return res.status(400).json({
          success: false,
          message: '充值金额不能少于1元',
          code: 'AMOUNT_TOO_SMALL'
        });
      }
      if (amount > 10000) {
        return res.status(400).json({
          success: false,
          message: '单次充值金额不能超过10000元',
          code: 'AMOUNT_TOO_LARGE'
        });
      }
    } else {
      return res.status(400).json({
        success: false,
        message: '请选择充值套餐或输入充值金额',
        code: 'PACKAGE_OR_AMOUNT_REQUIRED'
      });
    }

    // 创建充值记录
    const rechargeData = {
      userId,
      amount: rechargePackage ? rechargePackage.amount : amount,
      bonusAmount: rechargePackage ? rechargePackage.bonusAmount : 0,
      paymentMethod,
      rechargePackage: rechargePackage ? {
        packageId: rechargePackage.id,
        packageName: rechargePackage.name,
        packageDescription: rechargePackage.description,
        promotionType: rechargePackage.promotionType,
        promotionValue: rechargePackage.promotionValue
      } : undefined,
      clientInfo: {
        ip: req.ip,
        userAgent: req.get('User-Agent'),
        source: 'miniprogram'
      }
    };

    const recharge = await Recharge.createRecharge(rechargeData);

    // 创建支付记录
    const paymentData = {
      orderId: null, // 充值没有订单
      userId,
      amount: recharge.amount,
      paymentMethod,
      paymentRequest: {
        requestTime: new Date(),
        clientIp: req.ip,
        userAgent: req.get('User-Agent'),
        scene: 'balance_recharge'
      },
      metadata: {
        rechargeId: recharge._id,
        type: 'recharge'
      }
    };

    const payment = await Payment.createPayment(paymentData);

    // 更新充值记录的支付ID
    recharge.paymentId = payment._id;
    await recharge.save();

    // 根据支付方式调用相应的支付服务
    let paymentResponse;
    try {
      switch (paymentMethod) {
        case 'wechat':
          paymentResponse = await WechatPayService.createOrder({
            orderId: payment.paymentNumber,
            amount: payment.amount,
            description: `余额充值-${recharge.amount}元`,
            userId: userId
          });
          break;

        case 'alipay':
          paymentResponse = await AlipayService.createOrder({
            orderId: payment.paymentNumber,
            amount: payment.amount,
            subject: `余额充值-${recharge.amount}元`,
            userId: userId
          });
          break;

        default:
          throw new Error('充值不支持该支付方式');
      }

      // 更新支付记录
      payment.paymentResponse = {
        responseTime: new Date(),
        ...paymentResponse
      };
      payment.thirdPartyOrderId = paymentResponse.prepayId || paymentResponse.orderId;
      payment.status = 'processing';

      await payment.save();

      // 更新充值记录
      recharge.thirdPartyOrderId = payment.thirdPartyOrderId;
      await recharge.save();

      logger.info(`创建充值支付成功: ${recharge.rechargeNumber}`, {
        userId,
        amount: recharge.amount,
        paymentMethod
      });

      res.json({
        success: true,
        message: '支付创建成功',
        data: {
          paymentId: payment._id,
          rechargeId: recharge._id,
          rechargeNumber: recharge.rechargeNumber,
          paymentCredential: paymentResponse.paymentCredential,
          paymentUrl: paymentResponse.paymentUrl,
          expiryTime: paymentResponse.expiryTime
        }
      });

    } catch (payError) {
      await payment.updateStatus('failed', {
        failureReason: payError.message,
        failureCode: payError.code || 'PAYMENT_CREATE_FAILED'
      });

      recharge.status = 'failed';
      recharge.failureReason = payError.message;
      await recharge.save();

      throw payError;
    }

  } catch (error) {
    logger.error('创建充值支付失败:', error);
    res.status(500).json({
      success: false,
      message: error.message || '创建充值支付失败',
      code: 'CREATE_RECHARGE_PAYMENT_FAILED'
    });
  }
};

// 查询支付状态
const queryPaymentStatus = async (req, res) => {
  try {
    const { paymentId } = req.params;
    const userId = req.user.id;

    const payment = await Payment.findOne({ _id: paymentId, userId });

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: '支付记录不存在',
        code: 'PAYMENT_NOT_FOUND'
      });
    }

    // 如果支付还在处理中，查询第三方状态
    if (payment.status === 'processing' && payment.thirdPartyOrderId) {
      try {
        let queryResult;
        switch (payment.paymentMethod) {
          case 'wechat':
            queryResult = await WechatPayService.queryOrder(payment.thirdPartyOrderId);
            if (queryResult.status === 'SUCCESS') {
              await payment.updateStatus('success', {
                thirdPartyTransactionId: queryResult.transactionId,
                callbackInfo: {
                  callbackTime: new Date(),
                  callbackStatus: 'success'
                }
              });
              await processPaymentSuccess(payment);
            }
            break;

          case 'alipay':
            queryResult = await AlipayService.queryOrder(payment.thirdPartyOrderId);
            if (queryResult.status === 'TRADE_SUCCESS') {
              await payment.updateStatus('success', {
                thirdPartyTransactionId: queryResult.tradeNo,
                callbackInfo: {
                  callbackTime: new Date(),
                  callbackStatus: 'success'
                }
              });
              await processPaymentSuccess(payment);
            }
            break;
        }
      } catch (queryError) {
        logger.error('查询第三方支付状态失败:', queryError);
      }
    }

    res.json({
      success: true,
      data: {
        paymentId: payment._id,
        paymentNumber: payment.paymentNumber,
        status: payment.status,
        statusText: payment.getStatusText(),
        amount: payment.amount,
        paymentMethod: payment.paymentMethod,
        methodText: payment.getPaymentMethodText(),
        createdAt: payment.createdAt,
        paidAt: payment.paidAt,
        expiresAt: payment.expiresAt,
        isExpired: payment.isExpired()
      }
    });

  } catch (error) {
    logger.error('查询支付状态失败:', error);
    res.status(500).json({
      success: false,
      message: '查询支付状态失败',
      code: 'QUERY_PAYMENT_STATUS_FAILED'
    });
  }
};

// 处理支付成功的后续逻辑
const processPaymentSuccess = async (payment) => {
  try {
    if (payment.orderId) {
      // 订单支付成功
      const order = await Order.findById(payment.orderId);
      if (order) {
        await order.updateStatus('paid');
        order.paidAmount = payment.amount;
        order.paymentOrderId = payment.thirdPartyTransactionId;
        await order.save();

        // 清除相关缓存
        await cache.del(CacheKeys.ORDER_DETAIL(payment.orderId));
        await cache.del(CacheKeys.USER_ORDERS(payment.userId));
      }
    } else if (payment.metadata && payment.metadata.rechargeId) {
      // 充值支付成功
      await Recharge.processRechargeSuccess(payment.metadata.rechargeId, {
        thirdPartyTransactionId: payment.thirdPartyTransactionId
      });

      // 清除用户相关缓存
      await cache.del(CacheKeys.USER_INFO(payment.userId));
    }

    logger.info(`支付成功处理完成: ${payment.paymentNumber}`, {
      paymentId: payment._id,
      userId: payment.userId,
      amount: payment.amount
    });

  } catch (error) {
    logger.error('处理支付成功失败:', error);
    throw error;
  }
};

// 获取充值套餐列表
const getRechargePackages = async (req, res) => {
  try {
    const packages = Recharge.getRechargePackages();

    res.json({
      success: true,
      data: packages
    });

  } catch (error) {
    logger.error('获取充值套餐失败:', error);
    res.status(500).json({
      success: false,
      message: '获取充值套餐失败',
      code: 'GET_PACKAGES_FAILED'
    });
  }
};

// 获取支付记录
const getPaymentRecords = async (req, res) => {
  try {
    const userId = req.user.id;
    const {
      type, // order, recharge
      status,
      page = 1,
      limit = 10,
      startDate,
      endDate
    } = req.query;

    const query = { userId };

    if (status) query.status = status;

    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    // 根据类型过滤
    if (type === 'order') {
      query.orderId = { $ne: null };
    } else if (type === 'recharge') {
      query.orderId = null;
    }

    const payments = await Payment.find(query)
      .populate('orderId', 'orderNumber')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .lean();

    const total = await Payment.countDocuments(query);

    res.json({
      success: true,
      data: {
        payments,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });

  } catch (error) {
    logger.error('获取支付记录失败:', error);
    res.status(500).json({
      success: false,
      message: '获取支付记录失败',
      code: 'GET_PAYMENT_RECORDS_FAILED'
    });
  }
};

// 获取充值记录
const getRechargeRecords = async (req, res) => {
  try {
    const userId = req.user.id;
    const {
      status,
      page = 1,
      limit = 10,
      startDate,
      endDate
    } = req.query;

    const query = { userId };

    if (status) query.status = status;

    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    const recharges = await Recharge.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .lean();

    const total = await Recharge.countDocuments(query);

    res.json({
      success: true,
      data: {
        recharges,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });

  } catch (error) {
    logger.error('获取充值记录失败:', error);
    res.status(500).json({
      success: false,
      message: '获取充值记录失败',
      code: 'GET_RECHARGE_RECORDS_FAILED'
    });
  }
};

// 微信支付回调（示例）
const wechatPayCallback = async (req, res) => {
  try {
    // 验证回调签名（实际实现中需要严格验证）
    const callbackData = req.body;

    // 根据订单号查找支付记录
    const payment = await Payment.findByThirdPartyOrderId(callbackData.out_trade_no);

    if (!payment) {
      logger.error('微信支付回调：支付记录不存在', { orderNumber: callbackData.out_trade_no });
      return res.status(400).send('FAIL');
    }

    if (payment.status === 'success') {
      return res.send('SUCCESS');
    }

    // 更新支付状态
    if (callbackData.result_code === 'SUCCESS') {
      await payment.updateStatus('success', {
        thirdPartyTransactionId: callbackData.transaction_id,
        callbackInfo: {
          callbackTime: new Date(),
          callbackStatus: 'success',
          callbackData: callbackData,
          signatureVerified: true
        }
      });

      await processPaymentSuccess(payment);

      logger.info('微信支付回调处理成功', {
        paymentNumber: payment.paymentNumber,
        transactionId: callbackData.transaction_id
      });
    } else {
      await payment.updateStatus('failed', {
        failureReason: callbackData.err_code_des,
        failureCode: callbackData.err_code
      });
    }

    res.send('SUCCESS');

  } catch (error) {
    logger.error('微信支付回调处理失败:', error);
    res.status(500).send('FAIL');
  }
};

module.exports = {
  createOrderPayment,
  createRechargePayment,
  queryPaymentStatus,
  getRechargePackages,
  getPaymentRecords,
  getRechargeRecords,
  wechatPayCallback
};