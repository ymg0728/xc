// 📱 用户管理路由
const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/wechatAuth');

// 导入控制器
const userController = require('../controllers/userController');

// 📋 用户基本信息管理
router.get('/profile', auth, userController.getProfile);
router.put('/profile', auth, userController.updateProfile);
router.post('/avatar', auth, userController.uploadAvatar);

// 📍 收货地址管理
router.get('/addresses', auth, userController.getAddresses);
router.post('/addresses', auth, userController.addAddress);
router.put('/addresses/:id', auth, userController.updateAddress);
router.delete('/addresses/:id', auth, userController.deleteAddress);
router.put('/addresses/:id/default', auth, userController.setDefaultAddress);

// ❤️ 收藏管理
router.get('/favorites', auth, userController.getFavorites);
router.post('/favorites', auth, userController.addFavorite);
router.delete('/favorites/:productId', auth, userController.removeFavorite);

// 💰 余额管理
router.get('/balance', auth, userController.getBalance);
router.get('/balance/records', auth, userController.getBalanceRecords);

// 🏦 银行卡管理
router.get('/bank-cards', auth, userController.getBankCards);
router.post('/bank-cards', auth, userController.addBankCard);
router.put('/bank-cards/:id', auth, userController.updateBankCard);
router.delete('/bank-cards/:id', auth, userController.deleteBankCard);
router.put('/bank-cards/:id/default', auth, userController.setDefaultBankCard);

// 🎫 优惠券管理
router.get('/coupons', auth, userController.getCoupons);
router.post('/coupons/receive/:couponId', auth, userController.receiveCoupon);
router.get('/coupons/available', auth, userController.getAvailableCoupons);

// 📊 用户统计
router.get('/stats', auth, userController.getUserStats);

module.exports = router;