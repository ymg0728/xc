// 📦 订单管理路由
const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/wechatAuth');
const adminAuth = require('../middleware/adminAuth');

// 导入控制器
const orderController = require('../controllers/orderController');

// ===== 用户订单相关路由 =====

// 创建订单
router.post('/', auth, orderController.createOrder);

// 获取用户订单列表
router.get('/', auth, orderController.getOrders);

// 获取订单详情
router.get('/:orderId', auth, orderController.getOrderDetail);

// 取消订单
router.put('/:orderId/cancel', auth, orderController.cancelOrder);

// 确认收货
router.put('/:orderId/confirm', auth, orderController.confirmReceipt);

// 申请退款
router.put('/:orderId/refund', auth, orderController.requestRefund);

// 获取订单统计
router.get('/stats/summary', auth, orderController.getOrderStats);

// 获取物流信息
router.get('/:orderId/shipping', auth, orderController.getShippingInfo);

// ===== 管理员订单管理路由 =====

// 获取所有订单（管理员）
router.get('/admin/all', adminAuth, orderController.getAllOrders);

// 获取订单统计（管理员）
router.get('/admin/stats', adminAuth, orderController.getAdminOrderStats);

// 更新订单状态（管理员）
router.put('/admin/:orderId/status', adminAuth, orderController.updateOrderStatus);

// 批量操作订单（管理员）
router.post('/admin/batch', adminAuth, orderController.batchUpdateOrders);

// 导出订单（管理员）
router.get('/admin/export', adminAuth, orderController.exportOrders);

module.exports = router;