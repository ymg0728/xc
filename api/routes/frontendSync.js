const express = require('express');
const router = express.Router();
const frontendSyncController = require('../controllers/frontendSyncController');

// 轮播图管理路由
router.get('/banners', frontendSyncController.getBanners);
router.post('/banners', frontendSyncController.updateBanners);

// 分类管理路由
router.get('/categories', frontendSyncController.getCategories);
router.post('/categories', frontendSyncController.updateCategories);

// 推荐商品管理路由
router.get('/recommendations', frontendSyncController.getRecommendations);
router.post('/recommendations', frontendSyncController.updateRecommendations);

// 首页配置管理路由
router.get('/homepage-config', frontendSyncController.getHomepageConfig);
router.post('/homepage-config', frontendSyncController.updateHomepageConfig);

// 同步状态管理路由
router.get('/sync-status', frontendSyncController.getSyncStatus);
router.post('/force-sync', frontendSyncController.forceSyncAll);

module.exports = router;