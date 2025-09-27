// 🔐 管理后台控制器
const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Review = require('../models/Review');
const CouponTemplate = require('../models/CouponTemplate');
const UserCoupon = require('../models/UserCoupon');
const BalanceRecord = require('../models/BalanceRecord');
const Withdrawal = require('../models/Withdrawal');
const FileUpload = require('../models/FileUpload');
const SystemConfig = require('../models/SystemConfig');
const { CacheKeys, CacheExpiry } = require('../config/cache');
const { getRedisClient } = require('../utils/redis');
const logger = require('../utils/logger');

class AdminController {
  // ===== 仪表板和统计 =====

  // 获取仪表板数据
  async getDashboard(req, res) {
    try {
      const {
        timeRange = '30d',
        startDate,
        endDate
      } = req.query;

      // 构建时间查询条件
      const timeQuery = this.buildTimeQuery(timeRange, startDate, endDate);

      // 并行获取各项统计数据
      const [
        totalUsers,
        newUsers,
        totalOrders,
        newOrders,
        totalRevenue,
        newRevenue,
        totalProducts,
        activeProducts,
        totalReviews,
        pendingReviews,
        topProducts,
        recentOrders,
        userGrowth,
        orderTrends,
        revenueTrends
      ] = await Promise.all([
        // 用户统计
        User.countDocuments({ status: { $ne: 'deleted' } }),
        User.countDocuments({ createdAt: { $gte: timeQuery.start }, status: { $ne: 'deleted' } }),

        // 订单统计
        Order.countDocuments({}),
        Order.countDocuments({ createdAt: { $gte: timeQuery.start } }),

        // 收入统计
        this.getTotalRevenue(),
        this.getRevenueByTime(timeQuery),

        // 商品统计
        Product.countDocuments({ status: { $ne: 'deleted' } }),
        Product.countDocuments({ status: 'active' }),

        // 评价统计
        Review.countDocuments({ status: 'published' }),
        Review.countDocuments({ status: 'pending' }),

        // 热门商品
        this.getTopProducts(10),

        // 最近订单
        this.getRecentOrders(10),

        // 趋势数据
        this.getUserGrowthTrend(timeRange),
        this.getOrderTrend(timeRange),
        this.getRevenueTrend(timeRange)
      ]);

      const dashboard = {
        // 核心指标
        metrics: {
          users: {
            total: totalUsers,
            new: newUsers,
            growth: newUsers > 0 ? ((newUsers / Math.max(totalUsers - newUsers, 1)) * 100).toFixed(1) : '0'
          },
          orders: {
            total: totalOrders,
            new: newOrders,
            growth: newOrders > 0 ? ((newOrders / Math.max(totalOrders - newOrders, 1)) * 100).toFixed(1) : '0'
          },
          revenue: {
            total: totalRevenue,
            new: newRevenue,
            growth: newRevenue > 0 ? ((newRevenue / Math.max(totalRevenue - newRevenue, 1)) * 100).toFixed(1) : '0'
          },
          products: {
            total: totalProducts,
            active: activeProducts,
            activeRate: totalProducts > 0 ? ((activeProducts / totalProducts) * 100).toFixed(1) : '0'
          },
          reviews: {
            total: totalReviews,
            pending: pendingReviews,
            pendingRate: totalReviews > 0 ? ((pendingReviews / totalReviews) * 100).toFixed(1) : '0'
          }
        },

        // 热门商品
        topProducts,

        // 最近订单
        recentOrders,

        // 趋势图表数据
        charts: {
          userGrowth,
          orderTrends,
          revenueTrends
        },

        // 更新时间
        updatedAt: new Date()
      };

      res.success(dashboard);
    } catch (error) {
      console.error('获取仪表板数据失败:', error);
      res.error('获取仪表板数据失败', 500);
    }
  }

  // 获取销售统计
  async getSalesStatistics(req, res) {
    try {
      const {
        timeRange = '30d',
        groupBy = 'day',
        startDate,
        endDate
      } = req.query;

      const timeQuery = this.buildTimeQuery(timeRange, startDate, endDate);

      // 销售统计聚合查询
      const salesStats = await Order.aggregate([
        {
          $match: {
            createdAt: { $gte: timeQuery.start, $lte: timeQuery.end },
            status: { $in: ['completed', 'shipped', 'delivered'] }
          }
        },
        {
          $group: {
            _id: this.getGroupByExpression(groupBy),
            totalOrders: { $sum: 1 },
            totalRevenue: { $sum: '$totalAmount' },
            totalItems: { $sum: { $sum: '$items.quantity' } },
            avgOrderValue: { $avg: '$totalAmount' }
          }
        },
        { $sort: { _id: 1 } }
      ]);

      // 商品销售排行
      const productSales = await Order.aggregate([
        {
          $match: {
            createdAt: { $gte: timeQuery.start, $lte: timeQuery.end },
            status: { $in: ['completed', 'shipped', 'delivered'] }
          }
        },
        { $unwind: '$items' },
        {
          $group: {
            _id: '$items.productId',
            totalQuantity: { $sum: '$items.quantity' },
            totalRevenue: { $sum: { $multiply: ['$items.quantity', '$items.price'] } },
            orderCount: { $sum: 1 }
          }
        },
        {
          $lookup: {
            from: 'products',
            localField: '_id',
            foreignField: '_id',
            as: 'product'
          }
        },
        { $unwind: '$product' },
        {
          $project: {
            productName: '$product.name',
            productImage: { $arrayElemAt: ['$product.images.url', 0] },
            totalQuantity: 1,
            totalRevenue: 1,
            orderCount: 1
          }
        },
        { $sort: { totalRevenue: -1 } },
        { $limit: 20 }
      ]);

      res.success({
        timeRange: {
          start: timeQuery.start,
          end: timeQuery.end,
          groupBy
        },
        salesTrend: salesStats,
        productSales,
        summary: {
          totalOrders: salesStats.reduce((sum, item) => sum + item.totalOrders, 0),
          totalRevenue: salesStats.reduce((sum, item) => sum + item.totalRevenue, 0),
          totalItems: salesStats.reduce((sum, item) => sum + item.totalItems, 0),
          avgOrderValue: salesStats.length > 0 ?
            salesStats.reduce((sum, item) => sum + item.avgOrderValue, 0) / salesStats.length : 0
        }
      });
    } catch (error) {
      console.error('获取销售统计失败:', error);
      res.error('获取销售统计失败', 500);
    }
  }

  // 获取用户统计
  async getUserStatistics(req, res) {
    try {
      const {
        timeRange = '30d',
        groupBy = 'day'
      } = req.query;

      const timeQuery = this.buildTimeQuery(timeRange);

      // 用户注册趋势
      const userGrowth = await User.aggregate([
        {
          $match: {
            createdAt: { $gte: timeQuery.start, $lte: timeQuery.end },
            status: { $ne: 'deleted' }
          }
        },
        {
          $group: {
            _id: this.getGroupByExpression(groupBy),
            newUsers: { $sum: 1 }
          }
        },
        { $sort: { _id: 1 } }
      ]);

      // 用户活跃度分析
      const userActivity = await User.aggregate([
        {
          $match: { status: { $ne: 'deleted' } }
        },
        {
          $group: {
            _id: null,
            totalUsers: { $sum: 1 },
            activeUsers: {
              $sum: {
                $cond: [
                  { $gte: ['$lastLoginAt', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)] },
                  1,
                  0
                ]
              }
            },
            newUsers: {
              $sum: {
                $cond: [
                  { $gte: ['$createdAt', timeQuery.start] },
                  1,
                  0
                ]
              }
            }
          }
        }
      ]);

      // 用户地域分布
      const userRegions = await User.aggregate([
        {
          $match: { status: { $ne: 'deleted' } }
        },
        {
          $group: {
            _id: '$region',
            count: { $sum: 1 }
          }
        },
        { $sort: { count: -1 } },
        { $limit: 10 }
      ]);

      // 用户消费分层
      const userSpending = await Order.aggregate([
        {
          $match: { status: { $in: ['completed', 'shipped', 'delivered'] } }
        },
        {
          $group: {
            _id: '$userId',
            totalSpent: { $sum: '$totalAmount' },
            orderCount: { $sum: 1 }
          }
        },
        {
          $bucket: {
            groupBy: '$totalSpent',
            boundaries: [0, 100, 500, 1000, 5000, Infinity],
            default: 'Unknown',
            output: {
              count: { $sum: 1 },
              avgOrderValue: { $avg: '$totalSpent' }
            }
          }
        }
      ]);

      res.success({
        timeRange: {
          start: timeQuery.start,
          end: timeQuery.end,
          groupBy
        },
        userGrowth,
        userActivity: userActivity[0] || { totalUsers: 0, activeUsers: 0, newUsers: 0 },
        userRegions,
        userSpending
      });
    } catch (error) {
      console.error('获取用户统计失败:', error);
      res.error('获取用户统计失败', 500);
    }
  }

  // ===== 用户管理 =====

  // 获取用户列表
  async getUsers(req, res) {
    try {
      const {
        page = 1,
        limit = 20,
        search = '',
        status = 'all',
        role = 'all',
        sortBy = 'createdAt',
        sortOrder = 'desc'
      } = req.query;

      // 构建查询条件
      const query = {};

      if (search) {
        query.$or = [
          { nickname: { $regex: search, $options: 'i' } },
          { mobile: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } }
        ];
      }

      if (status !== 'all') {
        query.status = status;
      }

      if (role !== 'all') {
        query.role = role;
      }

      // 执行查询
      const users = await User.find(query)
        .select('-openid -sessionKey')
        .sort({ [sortBy]: sortOrder === 'desc' ? -1 : 1 })
        .skip((page - 1) * limit)
        .limit(parseInt(limit))
        .lean();

      const total = await User.countDocuments(query);

      // 获取用户统计信息
      const usersWithStats = await Promise.all(
        users.map(async (user) => {
          const [orderCount, totalSpent, lastOrder] = await Promise.all([
            Order.countDocuments({ userId: user._id }),
            Order.aggregate([
              { $match: { userId: user._id, status: { $in: ['completed', 'shipped', 'delivered'] } } },
              { $group: { _id: null, total: { $sum: '$totalAmount' } } }
            ]),
            Order.findOne({ userId: user._id }).sort({ createdAt: -1 }).select('createdAt')
          ]);

          return {
            ...user,
            statistics: {
              orderCount,
              totalSpent: totalSpent[0]?.total || 0,
              lastOrderAt: lastOrder?.createdAt
            }
          };
        })
      );

      res.success({
        users: usersWithStats,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      });
    } catch (error) {
      console.error('获取用户列表失败:', error);
      res.error('获取用户列表失败', 500);
    }
  }

  // 获取用户详情
  async getUserDetail(req, res) {
    try {
      const { userId } = req.params;

      const user = await User.findById(userId)
        .select('-openid -sessionKey')
        .lean();

      if (!user) {
        return res.error('用户不存在', 404);
      }

      // 获取用户相关数据
      const [
        orders,
        reviews,
        coupons,
        balanceRecords,
        addresses
      ] = await Promise.all([
        Order.find({ userId }).sort({ createdAt: -1 }).limit(10),
        Review.find({ userId }).sort({ createdAt: -1 }).limit(10),
        UserCoupon.find({ userId }).populate('templateId').limit(10),
        BalanceRecord.find({ userId }).sort({ createdAt: -1 }).limit(10),
        User.findById(userId).select('addresses').lean()
      ]);

      // 统计数据
      const statistics = await this.getUserStatistics(userId);

      res.success({
        user: {
          ...user,
          addresses: addresses?.addresses || []
        },
        statistics,
        recentActivity: {
          orders,
          reviews,
          coupons,
          balanceRecords
        }
      });
    } catch (error) {
      console.error('获取用户详情失败:', error);
      res.error('获取用户详情失败', 500);
    }
  }

  // ===== 工具方法 =====

  // 构建时间查询条件
  buildTimeQuery(timeRange, startDate, endDate) {
    const now = new Date();
    let start, end = now;

    if (startDate && endDate) {
      start = new Date(startDate);
      end = new Date(endDate);
    } else {
      switch (timeRange) {
        case '7d':
          start = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          break;
        case '30d':
          start = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
          break;
        case '90d':
          start = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
          break;
        case '1y':
          start = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
          break;
        default:
          start = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      }
    }

    return { start, end };
  }

  // 获取分组表达式
  getGroupByExpression(groupBy) {
    switch (groupBy) {
      case 'hour':
        return {
          year: { $year: '$createdAt' },
          month: { $month: '$createdAt' },
          day: { $dayOfMonth: '$createdAt' },
          hour: { $hour: '$createdAt' }
        };
      case 'day':
        return {
          year: { $year: '$createdAt' },
          month: { $month: '$createdAt' },
          day: { $dayOfMonth: '$createdAt' }
        };
      case 'week':
        return {
          year: { $year: '$createdAt' },
          week: { $week: '$createdAt' }
        };
      case 'month':
        return {
          year: { $year: '$createdAt' },
          month: { $month: '$createdAt' }
        };
      default:
        return {
          year: { $year: '$createdAt' },
          month: { $month: '$createdAt' },
          day: { $dayOfMonth: '$createdAt' }
        };
    }
  }

  // 获取总收入
  async getTotalRevenue() {
    const result = await Order.aggregate([
      {
        $match: {
          status: { $in: ['completed', 'shipped', 'delivered'] }
        }
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$totalAmount' }
        }
      }
    ]);

    return result[0]?.total || 0;
  }

  // 获取指定时间段收入
  async getRevenueByTime(timeQuery) {
    const result = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: timeQuery.start, $lte: timeQuery.end },
          status: { $in: ['completed', 'shipped', 'delivered'] }
        }
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$totalAmount' }
        }
      }
    ]);

    return result[0]?.total || 0;
  }

  // 获取热门商品
  async getTopProducts(limit = 10) {
    return await Order.aggregate([
      { $match: { status: { $in: ['completed', 'shipped', 'delivered'] } } },
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.productId',
          totalSales: { $sum: '$items.quantity' },
          totalRevenue: { $sum: { $multiply: ['$items.quantity', '$items.price'] } }
        }
      },
      {
        $lookup: {
          from: 'products',
          localField: '_id',
          foreignField: '_id',
          as: 'product'
        }
      },
      { $unwind: '$product' },
      {
        $project: {
          name: '$product.name',
          image: { $arrayElemAt: ['$product.images.url', 0] },
          totalSales: 1,
          totalRevenue: 1
        }
      },
      { $sort: { totalRevenue: -1 } },
      { $limit: limit }
    ]);
  }

  // 获取最近订单
  async getRecentOrders(limit = 10) {
    return await Order.find({})
      .populate('userId', 'nickname avatar')
      .sort({ createdAt: -1 })
      .limit(limit)
      .select('orderNumber totalAmount status createdAt userId')
      .lean();
  }

  // 获取用户增长趋势
  async getUserGrowthTrend(timeRange) {
    const timeQuery = this.buildTimeQuery(timeRange);

    return await User.aggregate([
      {
        $match: {
          createdAt: { $gte: timeQuery.start, $lte: timeQuery.end },
          status: { $ne: 'deleted' }
        }
      },
      {
        $group: {
          _id: this.getGroupByExpression('day'),
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);
  }

  // 获取订单趋势
  async getOrderTrend(timeRange) {
    const timeQuery = this.buildTimeQuery(timeRange);

    return await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: timeQuery.start, $lte: timeQuery.end }
        }
      },
      {
        $group: {
          _id: this.getGroupByExpression('day'),
          orderCount: { $sum: 1 },
          totalAmount: { $sum: '$totalAmount' }
        }
      },
      { $sort: { _id: 1 } }
    ]);
  }

  // 获取收入趋势
  async getRevenueTrend(timeRange) {
    const timeQuery = this.buildTimeQuery(timeRange);

    return await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: timeQuery.start, $lte: timeQuery.end },
          status: { $in: ['completed', 'shipped', 'delivered'] }
        }
      },
      {
        $group: {
          _id: this.getGroupByExpression('day'),
          revenue: { $sum: '$totalAmount' }
        }
      },
      { $sort: { _id: 1 } }
    ]);
  }

  // 获取用户个人统计
  async getUserStatistics(userId) {
    const [orderStats, spendingStats, reviewStats] = await Promise.all([
      Order.aggregate([
        { $match: { userId: mongoose.Types.ObjectId(userId) } },
        {
          $group: {
            _id: null,
            totalOrders: { $sum: 1 },
            completedOrders: {
              $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] }
            },
            totalSpent: {
              $sum: {
                $cond: [
                  { $in: ['$status', ['completed', 'shipped', 'delivered']] },
                  '$totalAmount',
                  0
                ]
              }
            }
          }
        }
      ]),
      BalanceRecord.aggregate([
        { $match: { userId: mongoose.Types.ObjectId(userId) } },
        {
          $group: {
            _id: null,
            totalRecharge: {
              $sum: { $cond: [{ $eq: ['$type', 'recharge'] }, '$amount', 0] }
            },
            totalWithdraw: {
              $sum: { $cond: [{ $eq: ['$type', 'withdraw'] }, '$amount', 0] }
            }
          }
        }
      ]),
      Review.countDocuments({ userId, status: 'published' })
    ]);

    return {
      orders: orderStats[0] || { totalOrders: 0, completedOrders: 0, totalSpent: 0 },
      spending: spendingStats[0] || { totalRecharge: 0, totalWithdraw: 0 },
      reviewCount: reviewStats
    };
  }
}

module.exports = new AdminController();