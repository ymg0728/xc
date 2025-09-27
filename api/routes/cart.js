// 🛒 购物车管理路由
const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/wechatAuth');

// 导入控制器
const cartController = require('../controllers/cartController');

// ===== 购物车基础操作 =====

// 获取购物车
router.get('/', auth, cartController.getCart);

// 添加商品到购物车
router.post('/items', auth, cartController.addItem);

// 更新购物车商品
router.put('/items/:itemId', auth, cartController.updateItem);

// 删除购物车商品
router.delete('/items/:itemId', auth, cartController.removeItem);

// 批量删除购物车商品
router.delete('/items', auth, cartController.removeItems);

// 清空购物车
router.delete('/', auth, cartController.clearCart);

// ===== 购物车选择操作 =====

// 全选/全不选
router.put('/select-all', auth, cartController.selectAll);

// 批量选择/取消选择
router.put('/batch-select', auth, cartController.batchSelect);

// ===== 购物车高级功能 =====

// 同步购物车（合并本地和服务端数据）
router.post('/sync', auth, cartController.syncCart);

// 计算购物车价格
router.post('/calculate', auth, cartController.calculateCart);

// 验证购物车
router.post('/validate', auth, cartController.validateCart);

module.exports = router;