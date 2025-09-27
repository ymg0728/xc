// 🔧 商品规格变体路由
const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/wechatAuth');

// 导入控制器
const productVariantController = require('../controllers/productVariantController');

// ===== 商品变体查询操作 =====

// 获取商品的所有变体
router.get('/product/:productId', productVariantController.getProductVariants);

// 根据规格查找变体
router.post('/product/:productId/find', productVariantController.findVariantBySpecs);

// 检查变体库存
router.get('/:variantId/stock', productVariantController.checkVariantStock);

// 获取低库存变体列表 (管理员功能)
router.get('/low-stock', auth, productVariantController.getLowStockVariants);

// ===== 商品变体管理操作 (管理员功能) =====

// 创建商品变体
router.post('/', auth, productVariantController.createVariant);

// 更新商品变体
router.put('/:variantId', auth, productVariantController.updateVariant);

// 删除商品变体
router.delete('/:variantId', auth, productVariantController.deleteVariant);

// 设置默认变体
router.put('/:variantId/default', auth, productVariantController.setDefaultVariant);

// ===== 库存管理操作 (管理员功能) =====

// 批量更新库存
router.put('/stock/batch', auth, productVariantController.batchUpdateStock);

module.exports = router;