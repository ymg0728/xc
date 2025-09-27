// 📦 产品路由 - 对应前台所有产品相关功能
const express = require('express');
const productController = require('../controllers/productController');
const { optionalAuthenticate } = require('../middleware/auth');

const router = express.Router();

/**
 * 📋 获取产品列表
 * 对应前台: 首页 loadProducts(), 分类页面
 * GET /api/products?page=1&pageSize=6&category=medical&sort=-sales
 */
router.get('/', optionalAuthenticate, productController.getProducts);

/**
 * 🔥 获取热门产品
 * 对应前台: 首页热门推荐
 * GET /api/products/hot?limit=6
 */
router.get('/hot', productController.getHotProducts);

/**
 * 🏷️ 获取产品分类
 * 对应前台: 首页categories, 分类页面
 * GET /api/products/categories
 */
router.get('/categories', productController.getCategories);

/**
 * 🔍 产品搜索
 * 对应前台: 搜索页面
 * GET /api/products/search?q=防护服&page=1
 */
router.get('/search', productController.searchProducts);

/**
 * 📱 获取产品详情
 * 对应前台: product-detail页面
 * GET /api/products/:id
 * 注意: 这个路由要放在最后，避免被其他路由匹配
 */
router.get('/:id', optionalAuthenticate, productController.getProductDetail);

module.exports = router;