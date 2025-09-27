// 🎟️ 优惠券系统路由
const express = require('express');
const router = express.Router();
const { auth, adminAuth } = require('../middleware/wechatAuth');

// 导入控制器
const couponController = require('../controllers/couponController');

// ===== 用户端优惠券操作 =====

// 获取可领取的优惠券列表
router.get('/available', couponController.getAvailableCoupons);

// 领取优惠券
router.post('/receive', auth, couponController.receiveCoupon);

// 获取用户优惠券列表
router.get('/user', auth, couponController.getUserCoupons);

// 获取用户可用优惠券（用于订单结算）
router.get('/user/available', auth, couponController.getUserAvailableCoupons);

// 验证优惠券
router.post('/validate', auth, couponController.validateCoupon);

// 使用优惠券（订单系统调用）
router.post('/use', auth, couponController.useCoupon);

// 获取优惠券统计
router.get('/stats', auth, couponController.getCouponStats);

// ===== 管理员端优惠券操作 =====

// 创建优惠券
router.post('/', adminAuth, couponController.createCoupon);

module.exports = router;