// ⭐ 商品评价控制器
const Review = require('../models/Review');
const Order = require('../models/Order');
const Product = require('../models/Product');
const { CacheKeys, CacheExpiry } = require('../config/cache');
const { getRedisClient } = require('../utils/redis');

class ReviewController {
  // 创建商品评价
  async createReview(req, res) {
    try {
      const { userId } = req.user;
      const {
        orderId,
        productId,
        variantId = null,
        rating,
        content,
        tags = [],
        images = [],
        isAnonymous = false
      } = req.body;

      // 参数验证
      if (!orderId || !productId || !rating || !content) {
        return res.error('缺少必需参数', 400);
      }

      if (rating < 1 || rating > 5) {
        return res.error('评分必须在1-5之间', 400);
      }

      if (content.length > 1000) {
        return res.error('评价内容不能超过1000字', 400);
      }

      // 创建评价数据
      const reviewData = {
        userId,
        orderId,
        productId,
        variantId,
        rating: parseInt(rating),
        content: content.trim(),
        tags: Array.isArray(tags) ? tags.slice(0, 10) : [],
        images: Array.isArray(images) ? images.slice(0, 9) : [],
        isAnonymous: Boolean(isAnonymous),
        source: req.body.source || 'miniprogram',
        deviceInfo: {
          ip: req.ip,
          userAgent: req.get('User-Agent'),
          platform: req.body.platform || 'miniprogram'
        }
      };

      // 创建评价
      const review = await Review.createReview(reviewData);

      // 清除相关缓存
      const redis = getRedisClient();
      if (redis) {
        const cacheKeys = [
          `${CacheKeys.PRODUCT_REVIEWS}:${productId}:*`,
          `${CacheKeys.USER_REVIEWS}:${userId}:*`,
          `${CacheKeys.PRODUCT_RATING_STATS}:${productId}`
        ];

        for (const pattern of cacheKeys) {
          const keys = await redis.keys(pattern);
          if (keys.length > 0) {
            await redis.del(...keys);
          }
        }
      }

      res.success({
        message: '评价创建成功',
        review: {
          id: review._id,
          rating: review.rating,
          content: review.content,
          tags: review.tags,
          images: review.images,
          isAnonymous: review.isAnonymous,
          createdAt: review.createdAt
        }
      }, 201);
    } catch (error) {
      console.error('创建评价失败:', error);
      res.error(error.message || '创建评价失败', 500);
    }
  }

  // 获取商品评价列表
  async getProductReviews(req, res) {
    try {
      const { productId } = req.params;
      const {
        page = 1,
        limit = 10,
        rating = null,
        sortBy = 'createdAt',
        sortOrder = 'desc',
        hasImages = null
      } = req.query;

      // 检查缓存
      const redis = getRedisClient();
      const cacheKey = `${CacheKeys.PRODUCT_REVIEWS}:${productId}:${page}:${limit}:${rating || 'all'}:${sortBy}:${sortOrder}:${hasImages || 'all'}`;

      if (redis) {
        const cached = await redis.get(cacheKey);
        if (cached) {
          return res.success(JSON.parse(cached));
        }
      }

      // 获取评价列表
      const options = {
        page: parseInt(page),
        limit: parseInt(limit),
        rating: rating ? parseInt(rating) : null,
        sortBy,
        sortOrder: sortOrder === 'desc' ? -1 : 1,
        hasImages: hasImages === 'true' ? true : hasImages === 'false' ? false : null
      };

      const result = await Review.getProductReviews(productId, options);

      // 格式化评价数据
      const formattedReviews = result.reviews.map(review => {
        const displayInfo = {
          id: review._id,
          rating: review.rating,
          content: review.content,
          tags: review.tags,
          images: review.images,
          isAnonymous: review.isAnonymous,
          hasReply: review.hasReply,
          merchantReply: review.merchantReply,
          likesCount: review.likesCount,
          productSnapshot: review.productSnapshot,
          createdAt: review.createdAt,
          timeAgo: review.timeAgo,
          starDisplay: review.starDisplay
        };

        // 用户信息处理
        if (review.userId && !review.isAnonymous) {
          displayInfo.user = {
            nickname: review.userId.nickname || '用户',
            avatar: review.userId.avatar || ''
          };
        } else {
          displayInfo.user = {
            nickname: '匿名用户',
            avatar: ''
          };
        }

        return displayInfo;
      });

      const response = {
        reviews: formattedReviews,
        pagination: result.pagination
      };

      // 缓存结果
      if (redis) {
        await redis.setex(cacheKey, CacheExpiry.MEDIUM, JSON.stringify(response));
      }

      res.success(response);
    } catch (error) {
      console.error('获取商品评价失败:', error);
      res.error('获取商品评价失败', 500);
    }
  }

  // 获取商品评分统计
  async getProductRatingStats(req, res) {
    try {
      const { productId } = req.params;

      // 检查缓存
      const redis = getRedisClient();
      const cacheKey = `${CacheKeys.PRODUCT_RATING_STATS}:${productId}`;

      if (redis) {
        const cached = await redis.get(cacheKey);
        if (cached) {
          return res.success(JSON.parse(cached));
        }
      }

      // 获取评分统计
      const stats = await Review.getProductRatingStats(productId);

      // 缓存结果
      if (redis) {
        await redis.setex(cacheKey, CacheExpiry.LONG, JSON.stringify(stats));
      }

      res.success(stats);
    } catch (error) {
      console.error('获取评分统计失败:', error);
      res.error('获取评分统计失败', 500);
    }
  }

  // 获取用户评价列表
  async getUserReviews(req, res) {
    try {
      const { userId } = req.user;
      const {
        page = 1,
        limit = 10,
        status = 'published',
        sortBy = 'createdAt',
        sortOrder = 'desc'
      } = req.query;

      // 检查缓存
      const redis = getRedisClient();
      const cacheKey = `${CacheKeys.USER_REVIEWS}:${userId}:${page}:${limit}:${status}:${sortBy}:${sortOrder}`;

      if (redis) {
        const cached = await redis.get(cacheKey);
        if (cached) {
          return res.success(JSON.parse(cached));
        }
      }

      // 获取用户评价列表
      const options = {
        page: parseInt(page),
        limit: parseInt(limit),
        status,
        sortBy,
        sortOrder: sortOrder === 'desc' ? -1 : 1
      };

      const result = await Review.getUserReviews(userId, options);

      // 格式化评价数据
      const formattedReviews = result.reviews.map(review => ({
        id: review._id,
        rating: review.rating,
        content: review.content,
        tags: review.tags,
        images: review.images,
        status: review.status,
        hasReply: review.hasReply,
        merchantReply: review.merchantReply,
        likesCount: review.likesCount,
        productSnapshot: review.productSnapshot,
        product: review.productId ? {
          id: review.productId._id,
          name: review.productId.name,
          images: review.productId.images
        } : null,
        createdAt: review.createdAt,
        timeAgo: review.timeAgo
      }));

      const response = {
        reviews: formattedReviews,
        pagination: result.pagination
      };

      // 缓存结果
      if (redis) {
        await redis.setex(cacheKey, CacheExpiry.MEDIUM, JSON.stringify(response));
      }

      res.success(response);
    } catch (error) {
      console.error('获取用户评价失败:', error);
      res.error('获取用户评价失败', 500);
    }
  }

  // 点赞/取消点赞评价
  async likeReview(req, res) {
    try {
      const { userId } = req.user;
      const { reviewId } = req.params;

      // 执行点赞操作
      const result = await Review.likeReview(reviewId, userId);

      // 清除相关缓存
      const redis = getRedisClient();
      if (redis) {
        // 清除评价相关缓存
        const review = await Review.findById(reviewId);
        if (review) {
          const cacheKeys = [
            `${CacheKeys.PRODUCT_REVIEWS}:${review.productId}:*`
          ];

          for (const pattern of cacheKeys) {
            const keys = await redis.keys(pattern);
            if (keys.length > 0) {
              await redis.del(...keys);
            }
          }
        }
      }

      res.success({
        message: result.action === 'liked' ? '点赞成功' : '取消点赞成功',
        action: result.action,
        likesCount: result.likesCount
      });
    } catch (error) {
      console.error('点赞操作失败:', error);
      res.error(error.message || '点赞操作失败', 500);
    }
  }

  // 商家回复评价
  async replyToReview(req, res) {
    try {
      const { userId } = req.user;
      const { reviewId } = req.params;
      const { content } = req.body;

      // 参数验证
      if (!content || content.trim().length === 0) {
        return res.error('回复内容不能为空', 400);
      }

      if (content.length > 500) {
        return res.error('回复内容不能超过500字', 400);
      }

      // 商家回复数据
      const replyData = {
        content: content.trim(),
        replyBy: userId
      };

      // 执行回复操作
      const success = await Review.replyToReview(reviewId, replyData);

      if (!success) {
        return res.error('回复失败，评价不存在', 404);
      }

      // 清除相关缓存
      const redis = getRedisClient();
      if (redis) {
        const review = await Review.findById(reviewId);
        if (review) {
          const cacheKeys = [
            `${CacheKeys.PRODUCT_REVIEWS}:${review.productId}:*`
          ];

          for (const pattern of cacheKeys) {
            const keys = await redis.keys(pattern);
            if (keys.length > 0) {
              await redis.del(...keys);
            }
          }
        }
      }

      res.success({
        message: '回复成功',
        reply: {
          content: replyData.content,
          replyTime: new Date(),
          replyBy: userId
        }
      });
    } catch (error) {
      console.error('商家回复失败:', error);
      res.error('商家回复失败', 500);
    }
  }

  // 获取评价详情
  async getReviewDetail(req, res) {
    try {
      const { reviewId } = req.params;

      const review = await Review.findById(reviewId)
        .populate('userId', 'nickname avatar')
        .populate('productId', 'name images')
        .lean();

      if (!review) {
        return res.error('评价不存在', 404);
      }

      // 格式化评价详情
      const reviewDetail = {
        id: review._id,
        rating: review.rating,
        content: review.content,
        tags: review.tags,
        images: review.images,
        isAnonymous: review.isAnonymous,
        hasReply: review.hasReply,
        merchantReply: review.merchantReply,
        likesCount: review.likesCount,
        productSnapshot: review.productSnapshot,
        status: review.status,
        createdAt: review.createdAt,
        user: review.isAnonymous ?
          { nickname: '匿名用户', avatar: '' } :
          {
            nickname: review.userId?.nickname || '用户',
            avatar: review.userId?.avatar || ''
          },
        product: review.productId ? {
          id: review.productId._id,
          name: review.productId.name,
          images: review.productId.images
        } : null
      };

      res.success({ review: reviewDetail });
    } catch (error) {
      console.error('获取评价详情失败:', error);
      res.error('获取评价详情失败', 500);
    }
  }

  // 删除评价（软删除）
  async deleteReview(req, res) {
    try {
      const { userId } = req.user;
      const { reviewId } = req.params;

      // 查找评价
      const review = await Review.findOne({
        _id: reviewId,
        userId,
        status: { $ne: 'deleted' }
      });

      if (!review) {
        return res.error('评价不存在或无权限删除', 404);
      }

      // 软删除评价
      review.status = 'deleted';
      review.deletedAt = new Date();
      review.updatedAt = new Date();
      await review.save();

      // 更新商品评分统计
      await Review.updateProductRatingStats(review.productId);

      // 清除相关缓存
      const redis = getRedisClient();
      if (redis) {
        const cacheKeys = [
          `${CacheKeys.PRODUCT_REVIEWS}:${review.productId}:*`,
          `${CacheKeys.USER_REVIEWS}:${userId}:*`,
          `${CacheKeys.PRODUCT_RATING_STATS}:${review.productId}`
        ];

        for (const pattern of cacheKeys) {
          const keys = await redis.keys(pattern);
          if (keys.length > 0) {
            await redis.del(...keys);
          }
        }
      }

      res.success({
        message: '评价删除成功',
        reviewId: review._id
      });
    } catch (error) {
      console.error('删除评价失败:', error);
      res.error('删除评价失败', 500);
    }
  }

  // 获取评价统计数据（管理员）
  async getReviewAnalytics(req, res) {
    try {
      const {
        startDate,
        endDate,
        productId = null,
        status = 'published'
      } = req.query;

      // 构建查询条件
      const matchConditions = { status };

      if (startDate || endDate) {
        matchConditions.createdAt = {};
        if (startDate) matchConditions.createdAt.$gte = new Date(startDate);
        if (endDate) matchConditions.createdAt.$lte = new Date(endDate);
      }

      if (productId) {
        matchConditions.productId = productId;
      }

      // 聚合查询统计数据
      const analytics = await Review.aggregate([
        { $match: matchConditions },
        {
          $group: {
            _id: null,
            totalReviews: { $sum: 1 },
            averageRating: { $avg: '$rating' },
            ratingDistribution: {
              $push: '$rating'
            },
            totalLikes: { $sum: '$likesCount' },
            anonymousCount: {
              $sum: { $cond: ['$isAnonymous', 1, 0] }
            },
            withImagesCount: {
              $sum: { $cond: [{ $gt: [{ $size: '$images' }, 0] }, 1, 0] }
            },
            withRepliesCount: {
              $sum: { $cond: ['$hasReply', 1, 0] }
            }
          }
        }
      ]);

      const result = analytics[0] || {
        totalReviews: 0,
        averageRating: 0,
        ratingDistribution: [],
        totalLikes: 0,
        anonymousCount: 0,
        withImagesCount: 0,
        withRepliesCount: 0
      };

      // 计算评分分布
      const ratingCounts = {};
      for (let i = 1; i <= 5; i++) {
        ratingCounts[i] = 0;
      }

      result.ratingDistribution.forEach(rating => {
        ratingCounts[rating] = (ratingCounts[rating] || 0) + 1;
      });

      const response = {
        totalReviews: result.totalReviews,
        averageRating: Math.round(result.averageRating * 10) / 10,
        ratingDistribution: ratingCounts,
        totalLikes: result.totalLikes,
        statistics: {
          anonymousRate: result.totalReviews > 0 ?
            Math.round((result.anonymousCount / result.totalReviews) * 100) : 0,
          withImagesRate: result.totalReviews > 0 ?
            Math.round((result.withImagesCount / result.totalReviews) * 100) : 0,
          replyRate: result.totalReviews > 0 ?
            Math.round((result.withRepliesCount / result.totalReviews) * 100) : 0
        }
      };

      res.success(response);
    } catch (error) {
      console.error('获取评价统计失败:', error);
      res.error('获取评价统计失败', 500);
    }
  }
}

module.exports = new ReviewController();