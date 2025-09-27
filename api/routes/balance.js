// 💰 余额管理路由
const express = require('express');
const router = express.Router();
const { auth, adminAuth } = require('../middleware/wechatAuth');

// 导入控制器
const balanceController = require('../controllers/balanceController');

// ===== 用户端余额操作 =====

// 获取用户余额信息
router.get('/', auth, balanceController.getBalance);

// 获取余额统计信息
router.get('/stats', auth, balanceController.getBalanceStats);

// 获取余额交易记录
router.get('/transactions', auth, balanceController.getTransactionRecords);

// ===== 充值相关操作 =====

// 获取充值套餐
router.get('/recharge/packages', balanceController.getRechargePackages);

// 创建充值订单
router.post('/recharge', auth, balanceController.createRecharge);

// 处理充值成功回调（支付系统调用）
router.post('/recharge/success', balanceController.handleRechargeSuccess);

// 获取充值记录
router.get('/recharge/records', auth, balanceController.getRechargeRecords);

// ===== 提现相关操作 =====

// 申请提现
router.post('/withdraw', auth, balanceController.createWithdrawal);

// 取消提现
router.put('/withdraw/:withdrawalId/cancel', auth, balanceController.cancelWithdrawal);

// 获取提现记录
router.get('/withdraw/records', auth, balanceController.getWithdrawalRecords);

// ===== 管理员端操作 =====

// 处理提现申请
router.put('/admin/withdraw/:withdrawalId/process', adminAuth, balanceController.adminProcessWithdrawal);

module.exports = router;