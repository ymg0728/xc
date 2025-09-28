// 数据库恢复出厂设置路由
const express = require('express');
const factoryResetController = require('../controllers/factoryResetController');
const adminAuth = require('../middleware/adminAuth');
const { checkPermission, superAdminAuth } = require('../middleware/adminAuth');

const router = express.Router();

/**
 * 📊 获取重置状态
 * GET /api/factory-reset/status
 * 权限: 超级管理员
 */
router.get('/status', superAdminAuth, factoryResetController.getResetStatus);

/**
 * 👁️ 预览重置操作
 * GET /api/factory-reset/preview
 * 权限: 超级管理员
 * 返回: 将要删除的数据统计、默认数据概览、警告信息
 */
router.get('/preview', superAdminAuth, factoryResetController.previewReset);

/**
 * 🔄 执行恢复出厂设置
 * POST /api/factory-reset/execute
 * 权限: 超级管理员
 * Body: {
 *   confirmationCode: "FACTORY_RESET_CONFIRMED"
 * }
 * 警告: 此操作将永久删除所有数据！
 */
router.post('/execute', superAdminAuth, factoryResetController.performFactoryReset);

/**
 * ✅ 验证重置结果
 * GET /api/factory-reset/validate
 * 权限: 超级管理员
 * 返回: 重置后的数据统计、默认数据检查结果
 */
router.get('/validate', superAdminAuth, factoryResetController.validateReset);

/**
 * 🛑 紧急停止重置
 * POST /api/factory-reset/emergency-stop
 * 权限: 超级管理员
 * 用于紧急情况下停止正在进行的重置操作
 */
router.post('/emergency-stop', superAdminAuth, factoryResetController.emergencyStop);

module.exports = router;