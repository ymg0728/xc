// ⭐ 商品评价路由
const express = require('express');
const router = express.Router();
const { auth, adminAuth } = require('../middleware/wechatAuth');

// 导入控制器
const reviewController = require('../controllers/reviewController');

// ===== 用户评价功能 =====

// 创建商品评价
router.post('/', auth, reviewController.createReview);

// 获取用户的评价列表
router.get('/my', auth, reviewController.getUserReviews);

// 点赞/取消点赞评价
router.post('/:reviewId/like', auth, reviewController.likeReview);

// 删除评价（软删除）
router.delete('/:reviewId', auth, reviewController.deleteReview);

// ===== 商品评价查询 =====

// 获取商品评价列表
router.get('/product/:productId', reviewController.getProductReviews);

// 获取商品评分统计
router.get('/product/:productId/stats', reviewController.getProductRatingStats);

// 获取评价详情
router.get('/:reviewId', reviewController.getReviewDetail);

// ===== 商家功能 =====

// 商家回复评价
router.post('/:reviewId/reply', auth, reviewController.replyToReview);

// ===== 管理员功能 =====

// 获取评价统计分析
router.get('/admin/analytics', adminAuth, reviewController.getReviewAnalytics);

module.exports = router;