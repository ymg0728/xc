// 💳 支付管理路由
const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/wechatAuth');
const adminAuth = require('../middleware/adminAuth');

// 导入控制器
const paymentController = require('../controllers/paymentController');

// ===== 用户支付相关路由 =====

// 创建订单支付
router.post('/order', auth, paymentController.createOrderPayment);

// 创建充值支付
router.post('/recharge', auth, paymentController.createRechargePayment);

// 查询支付状态
router.get('/status/:paymentId', auth, paymentController.queryPaymentStatus);

// 获取充值套餐列表
router.get('/recharge/packages', paymentController.getRechargePackages);

// 获取支付记录
router.get('/records', auth, paymentController.getPaymentRecords);

// 获取充值记录
router.get('/recharge/records', auth, paymentController.getRechargeRecords);

// ===== 支付回调路由 =====

// 微信支付回调
router.post('/callback/wechat', paymentController.wechatPayCallback);

// 支付宝回调（待实现）
// router.post('/callback/alipay', paymentController.alipayCallback);

module.exports = router;