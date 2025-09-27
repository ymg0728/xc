// 🔐 管理后台路由
const express = require('express');
const router = express.Router();
const { adminAuth, checkPermission, superAdminAuth } = require('../middleware/adminAuth');

// 导入控制器
const adminController = require('../controllers/adminController');

// ===== 仪表板和统计 =====

// 获取仪表板数据
router.get('/dashboard', adminAuth, adminController.getDashboard);

// 获取销售统计
router.get('/statistics/sales', adminAuth, adminController.getSalesStatistics);

// 获取用户统计
router.get('/statistics/users', adminAuth, adminController.getUserStatistics);

// 获取商品统计
router.get('/statistics/products', adminAuth, adminController.getProductStatistics);

// 获取订单统计
router.get('/statistics/orders', adminAuth, adminController.getOrderStatistics);

// ===== 用户管理 =====

// 获取用户列表
router.get('/users', adminAuth, checkPermission('user_manage'), adminController.getUsers);

// 获取用户详情
router.get('/users/:userId', adminAuth, checkPermission('user_view'), adminController.getUserDetail);

// 更新用户状态
router.put('/users/:userId/status', adminAuth, checkPermission('user_manage'), adminController.updateUserStatus);

// 重置用户密码
router.post('/users/:userId/reset-password', adminAuth, checkPermission('user_manage'), adminController.resetUserPassword);

// 用户权限管理
router.put('/users/:userId/permissions', adminAuth, superAdminAuth, adminController.updateUserPermissions);

// ===== 商品管理 =====

// 获取商品列表
router.get('/products', adminAuth, checkPermission('product_view'), adminController.getProducts);

// 创建商品
router.post('/products', adminAuth, checkPermission('product_manage'), adminController.createProduct);

// 更新商品
router.put('/products/:productId', adminAuth, checkPermission('product_manage'), adminController.updateProduct);

// 删除商品
router.delete('/products/:productId', adminAuth, checkPermission('product_manage'), adminController.deleteProduct);

// 商品上下架
router.put('/products/:productId/status', adminAuth, checkPermission('product_manage'), adminController.updateProductStatus);

// 批量操作商品
router.post('/products/batch', adminAuth, checkPermission('product_manage'), adminController.batchUpdateProducts);

// ===== 订单管理 =====

// 获取订单列表
router.get('/orders', adminAuth, checkPermission('order_view'), adminController.getOrders);

// 获取订单详情
router.get('/orders/:orderId', adminAuth, checkPermission('order_view'), adminController.getOrderDetail);

// 更新订单状态
router.put('/orders/:orderId/status', adminAuth, checkPermission('order_manage'), adminController.updateOrderStatus);

// 处理退款
router.post('/orders/:orderId/refund', adminAuth, checkPermission('order_manage'), adminController.processRefund);

// 导出订单数据
router.get('/orders/export', adminAuth, checkPermission('order_view'), adminController.exportOrders);

// ===== 优惠券管理 =====

// 获取优惠券模板列表
router.get('/coupons/templates', adminAuth, checkPermission('coupon_view'), adminController.getCouponTemplates);

// 创建优惠券模板
router.post('/coupons/templates', adminAuth, checkPermission('coupon_manage'), adminController.createCouponTemplate);

// 更新优惠券模板
router.put('/coupons/templates/:templateId', adminAuth, checkPermission('coupon_manage'), adminController.updateCouponTemplate);

// 删除优惠券模板
router.delete('/coupons/templates/:templateId', adminAuth, checkPermission('coupon_manage'), adminController.deleteCouponTemplate);

// 发放优惠券
router.post('/coupons/distribute', adminAuth, checkPermission('coupon_manage'), adminController.distributeCoupons);

// 优惠券使用统计
router.get('/coupons/statistics', adminAuth, checkPermission('coupon_view'), adminController.getCouponStatistics);

// ===== 财务管理 =====

// 获取财务概览
router.get('/finance/overview', adminAuth, checkPermission('finance_view'), adminController.getFinanceOverview);

// 获取交易记录
router.get('/finance/transactions', adminAuth, checkPermission('finance_view'), adminController.getTransactions);

// 获取提现申请
router.get('/finance/withdrawals', adminAuth, checkPermission('finance_view'), adminController.getWithdrawals);

// 处理提现申请
router.put('/finance/withdrawals/:withdrawalId', adminAuth, checkPermission('finance_manage'), adminController.processWithdrawal);

// 财务报表
router.get('/finance/reports', adminAuth, checkPermission('finance_view'), adminController.getFinanceReports);

// ===== 评价管理 =====

// 获取评价列表
router.get('/reviews', adminAuth, checkPermission('review_view'), adminController.getReviews);

// 审核评价
router.put('/reviews/:reviewId/audit', adminAuth, checkPermission('review_manage'), adminController.auditReview);

// 删除评价
router.delete('/reviews/:reviewId', adminAuth, checkPermission('review_manage'), adminController.deleteReview);

// 评价统计
router.get('/reviews/statistics', adminAuth, checkPermission('review_view'), adminController.getReviewStatistics);

// ===== 系统管理 =====

// 获取系统配置
router.get('/system/config', adminAuth, checkPermission('system_view'), adminController.getSystemConfig);

// 更新系统配置
router.put('/system/config', adminAuth, checkPermission('system_manage'), adminController.updateSystemConfig);

// 获取系统日志
router.get('/system/logs', adminAuth, superAdminAuth, adminController.getSystemLogs);

// 清理系统缓存
router.post('/system/cache/clear', adminAuth, checkPermission('system_manage'), adminController.clearCache);

// 数据备份
router.post('/system/backup', adminAuth, superAdminAuth, adminController.createBackup);

// ===== 权限管理 =====

// 获取角色列表
router.get('/roles', adminAuth, superAdminAuth, adminController.getRoles);

// 创建角色
router.post('/roles', adminAuth, superAdminAuth, adminController.createRole);

// 更新角色
router.put('/roles/:roleId', adminAuth, superAdminAuth, adminController.updateRole);

// 删除角色
router.delete('/roles/:roleId', adminAuth, superAdminAuth, adminController.deleteRole);

// 获取权限列表
router.get('/permissions', adminAuth, superAdminAuth, adminController.getPermissions);

// ===== 文件管理 =====

// 获取文件列表
router.get('/files', adminAuth, checkPermission('file_view'), adminController.getFiles);

// 删除文件
router.delete('/files/:fileId', adminAuth, checkPermission('file_manage'), adminController.deleteFile);

// 文件存储统计
router.get('/files/statistics', adminAuth, checkPermission('file_view'), adminController.getFileStatistics);

// ===== 营销管理 =====

// 获取营销活动列表
router.get('/marketing/campaigns', adminAuth, checkPermission('marketing_view'), adminController.getCampaigns);

// 创建营销活动
router.post('/marketing/campaigns', adminAuth, checkPermission('marketing_manage'), adminController.createCampaign);

// 更新营销活动
router.put('/marketing/campaigns/:campaignId', adminAuth, checkPermission('marketing_manage'), adminController.updateCampaign);

// 营销数据分析
router.get('/marketing/analytics', adminAuth, checkPermission('marketing_view'), adminController.getMarketingAnalytics);

module.exports = router;