// 📊 数据统计分析路由
const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/wechatAuth');

// 导入控制器
const analyticsController = require('../controllers/analyticsController');

// ===== 数据概览接口 =====

// 获取数据概览
router.get('/overview', auth, analyticsController.getDataOverview);

// 获取实时数据
router.get('/realtime', auth, analyticsController.getRealTimeData);

// ===== 销售分析接口 =====

// 获取销售分析数据
router.get('/sales', auth, analyticsController.getSalesAnalysis);

// ===== 用户分析接口 =====

// 获取用户行为分析数据
router.get('/users', auth, analyticsController.getUserAnalysis);

// 获取用户路径分析
router.get('/user-path', auth, analyticsController.getUserPathAnalysis);

// ===== 报告导出接口 =====

// 导出数据报告
router.post('/export', auth, analyticsController.exportReport);

module.exports = router;