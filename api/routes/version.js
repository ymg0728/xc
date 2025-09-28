// 版本管理路由
const express = require('express');
const versionController = require('../controllers/versionController');
const { optionalAuthenticate } = require('../middleware/auth');
const adminAuth = require('../middleware/adminAuth');

const router = express.Router();

/**
 * 📱 获取当前版本信息
 * GET /api/version/current
 * 权限: 无需认证
 */
router.get('/current', versionController.getCurrentVersion);

/**
 * 🔍 检查可用更新
 * GET /api/version/check-updates
 * 权限: 无需认证（前台需要）
 */
router.get('/check-updates', versionController.checkForUpdates);

/**
 * 📜 获取版本历史
 * GET /api/version/history?page=1&pageSize=10
 * 权限: 可选认证
 */
router.get('/history', optionalAuthenticate, versionController.getVersionHistory);

/**
 * 📋 获取特定版本详情
 * GET /api/version/detail/:version
 * 权限: 可选认证
 */
router.get('/detail/:version', optionalAuthenticate, versionController.getVersionDetail);

/**
 * 🏥 获取系统健康状态
 * GET /api/version/health
 * 权限: 无需认证
 */
router.get('/health', versionController.getSystemHealth);

/**
 * 📊 获取升级状态
 * GET /api/version/upgrade-status
 * 权限: 管理员
 */
router.get('/upgrade-status', adminAuth, versionController.getUpgradeStatus);

/**
 * ➕ 创建新版本
 * POST /api/version/create
 * 权限: 管理员
 * Body: {
 *   version: "1.1.0",
 *   title: "版本标题",
 *   description: "版本描述",
 *   features: ["功能1", "功能2"],
 *   isForced: false,
 *   migrationRequired: false
 * }
 */
router.post('/create', adminAuth, versionController.createVersion);

/**
 * 🚀 执行版本升级
 * POST /api/version/upgrade
 * 权限: 管理员
 * Body: {
 *   targetVersion: "1.1.0"
 * }
 */
router.post('/upgrade', adminAuth, versionController.performUpgrade);

/**
 * 🔄 回滚到指定版本
 * POST /api/version/rollback
 * 权限: 管理员
 * Body: {
 *   targetVersion: "1.0.0"
 * }
 */
router.post('/rollback', adminAuth, versionController.rollbackVersion);

/**
 * 📤 导出版本配置
 * GET /api/version/export-config
 * 权限: 管理员
 */
router.get('/export-config', adminAuth, versionController.exportVersionConfig);

/**
 * 📥 导入版本配置
 * POST /api/version/import-config
 * 权限: 管理员
 * Body: {
 *   config: { ... }
 * }
 */
router.post('/import-config', adminAuth, versionController.importVersionConfig);

module.exports = router;