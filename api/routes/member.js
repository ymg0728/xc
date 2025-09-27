// 🏆 会员系统路由
const express = require('express');
const router = express.Router();
const { auth, adminAuth } = require('../middleware/wechatAuth');

// 导入控制器
const memberController = require('../controllers/memberController');

// ===== 会员信息查询 =====

// 获取会员信息
router.get('/info', auth, memberController.getMemberInfo);

// 获取会员配置
router.get('/config', memberController.getMemberConfig);

// 获取等级升级进度
router.get('/level-progress', auth, memberController.getLevelProgress);

// 获取会员权益
router.get('/benefits', auth, memberController.getMemberBenefits);

// ===== 积分管理 =====

// 获取积分历史
router.get('/points/history', auth, memberController.getPointsHistory);

// 获取积分兑换选项
router.get('/points/redemption', auth, memberController.getPointsRedemption);

// 使用积分
router.post('/points/use', auth, memberController.usePoints);

// ===== 管理员功能 =====

// 手动添加积分
router.post('/points/add', adminAuth, memberController.addPoints);

// 更新会员统计 (系统内部调用)
router.post('/stats/update', auth, memberController.updateMemberStats);

module.exports = router;