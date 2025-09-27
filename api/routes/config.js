// 📝 系统配置管理路由
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const adminAuth = require('../middleware/adminAuth'); // 管理员权限中间件

// 导入控制器
const configController = require('../controllers/configController');

// 🎨 前台UI文字配置（前台可访问）
router.get('/ui-texts', configController.getUITexts);

// 🏷️ 商品分类管理（前台可访问）
router.get('/categories', configController.getCategories);

// ===== 以下路由需要管理员权限 =====

// 📋 系统配置管理
router.get('/all', adminAuth, configController.getAllConfigs);
router.post('/', adminAuth, configController.addConfig);
router.put('/:id', adminAuth, configController.updateConfig);
router.delete('/:id', adminAuth, configController.deleteConfig);

// ✏️ UI文字配置管理
router.put('/ui-texts', adminAuth, configController.updateUITexts);

// 🏷️ 商品分类管理
router.post('/categories', adminAuth, configController.addCategory);
router.put('/categories/:id', adminAuth, configController.updateCategory);
router.delete('/categories/:id', adminAuth, configController.deleteCategory);
router.put('/categories/sort', adminAuth, configController.updateCategorySort);

// 🎯 初始化默认数据
router.post('/init/configs', adminAuth, configController.initializeDefaultConfigs);
router.post('/init/categories', adminAuth, configController.initializeDefaultCategories);

module.exports = router;