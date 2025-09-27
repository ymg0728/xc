// 📊 数据统计分析控制器
const path = require('path');
const fs = require('fs').promises;

class AnalyticsController {
  // 获取数据概览
  async getDataOverview(req, res) {
    try {
      // 模拟统计数据
      const overview = {
        totalUsers: 25847,
        userGrowth: 12.5,
        totalOrders: 18932,
        orderGrowth: 23.1,
        totalRevenue: 2856790,
        revenueGrowth: 18.5,
        totalProducts: 245,
        productGrowth: 8.3,

        // 今日实时数据
        todayData: {
          newUsers: 156,
          newOrders: 89,
          revenue: 25680,
          activeUsers: 1234
        },

        // 趋势数据
        trends: {
          daily: {
            labels: ['01-01', '01-02', '01-03', '01-04', '01-05', '01-06', '01-07'],
            orders: [120, 132, 101, 134, 90, 230, 210],
            revenue: [12000, 13200, 10100, 13400, 9000, 23000, 21000]
          },
          weekly: {
            labels: ['第1周', '第2周', '第3周', '第4周'],
            orders: [856, 1024, 890, 1156],
            revenue: [85600, 102400, 89000, 115600]
          }
        }
      };

      res.json({
        success: true,
        data: overview,
        message: '数据概览获取成功'
      });
    } catch (error) {
      console.error('获取数据概览失败:', error);
      res.status(500).json({
        success: false,
        message: '获取数据概览失败',
        error: error.message
      });
    }
  }

  // 获取销售分析数据
  async getSalesAnalysis(req, res) {
    try {
      const { startDate, endDate, type = 'daily' } = req.query;

      const salesData = {
        totalRevenue: 2856790,
        revenueGrowth: 18.5,
        totalOrders: 12580,
        orderGrowth: 23.1,
        avgOrderValue: 227,
        avgOrderGrowth: -4.2,
        conversionRate: 8.3,
        conversionGrowth: 12.7,

        // 销售趋势
        trends: {
          daily: {
            labels: ['01-15', '01-16', '01-17', '01-18', '01-19', '01-20', '01-21'],
            revenue: [125600, 132400, 118900, 156700, 142300, 189500, 167800],
            orders: [156, 164, 147, 189, 171, 234, 201]
          },
          weekly: {
            labels: ['第1周', '第2周', '第3周', '第4周'],
            revenue: [856700, 924300, 1034500, 891200],
            orders: [1056, 1164, 1289, 1091]
          }
        },

        // 渠道分布
        channels: [
          { name: '小程序', value: 68.5, orders: 8617 },
          { name: 'H5', value: 18.2, value: 2290 },
          { name: 'APP', value: 9.1, orders: 1145 },
          { name: '其他', value: 4.2, orders: 528 }
        ],

        // 商品排行
        topProducts: [
          { name: 'iPhone 15 Pro', sales: 234, revenue: 234000 },
          { name: 'MacBook Air', sales: 156, revenue: 156000 },
          { name: 'AirPods Pro', sales: 298, revenue: 59600 },
          { name: 'iPad Air', sales: 189, revenue: 113400 },
          { name: 'Apple Watch', sales: 267, revenue: 80100 }
        ],

        // 时段分析
        timeAnalysis: {
          hourly: [
            { hour: '00:00', orders: 12, revenue: 3600 },
            { hour: '04:00', orders: 8, revenue: 2400 },
            { hour: '08:00', orders: 45, revenue: 13500 },
            { hour: '12:00', orders: 89, revenue: 26700 },
            { hour: '16:00', orders: 67, revenue: 20100 },
            { hour: '20:00', orders: 34, revenue: 10200 }
          ]
        }
      };

      res.json({
        success: true,
        data: salesData,
        message: '销售分析数据获取成功'
      });
    } catch (error) {
      console.error('获取销售分析数据失败:', error);
      res.status(500).json({
        success: false,
        message: '获取销售分析数据失败',
        error: error.message
      });
    }
  }

  // 获取用户行为分析数据
  async getUserAnalysis(req, res) {
    try {
      const { type = 'overview' } = req.query;

      const userData = {
        overview: {
          totalUsers: 25847,
          userGrowth: 12.5,
          activeUsers: 18932,
          activeGrowth: 8.3,
          retentionRate: 72.8,
          retentionChange: -2.1,
          avgSessionDuration: 125, // 秒
          bounceRate: 23.5
        },

        // 用户来源
        sources: [
          { name: '微信分享', value: 35, users: 9046 },
          { name: '搜索引擎', value: 27, users: 6979 },
          { name: '直接访问', value: 18, users: 4652 },
          { name: '社交媒体', value: 12, users: 3102 },
          { name: '其他', value: 8, users: 2068 }
        ],

        // 用户生命周期
        lifecycle: {
          labels: ['第1天', '第7天', '第30天', '第90天', '第180天', '第365天'],
          newUsers: [100, 85, 72, 58, 45, 32],
          activeUsers: [0, 65, 58, 48, 38, 28],
          sleepingUsers: [0, 15, 20, 25, 32, 38],
          churnedUsers: [0, 5, 12, 22, 35, 42]
        },

        // 页面访问排行
        pageViews: [
          { page: '首页', views: 9876, avgTime: 45 },
          { page: '商品列表', views: 7890, avgTime: 89 },
          { page: '商品详情', views: 5678, avgTime: 156 },
          { page: '购物车', views: 3456, avgTime: 67 },
          { page: '订单列表', views: 2345, avgTime: 78 },
          { page: '个人中心', views: 1234, avgTime: 34 }
        ],

        // 用户细分
        segmentation: {
          region: [
            { name: '华东地区', userCount: 8547, percentage: 33.1, value: 125600 },
            { name: '华南地区', userCount: 6234, percentage: 24.1, value: 98400 },
            { name: '华北地区', userCount: 5123, percentage: 19.8, value: 87300 },
            { name: '华中地区', userCount: 3456, percentage: 13.4, value: 56700 },
            { name: '其他地区', userCount: 2487, percentage: 9.6, value: 34200 }
          ],
          age: [
            { name: '18-25岁', userCount: 7754, percentage: 30.0, value: 89600 },
            { name: '26-35岁', userCount: 10339, percentage: 40.0, value: 167800 },
            { name: '36-45岁', userCount: 5169, percentage: 20.0, value: 134500 },
            { name: '46岁以上', userCount: 2585, percentage: 10.0, value: 67800 }
          ]
        },

        // 活跃度热力图数据
        heatmap: this.generateHeatmapData()
      };

      res.json({
        success: true,
        data: userData,
        message: '用户分析数据获取成功'
      });
    } catch (error) {
      console.error('获取用户分析数据失败:', error);
      res.status(500).json({
        success: false,
        message: '获取用户分析数据失败',
        error: error.message
      });
    }
  }

  // 生成热力图数据
  generateHeatmapData() {
    const data = [];
    const days = 7; // 一周
    const hours = 24; // 24小时

    for (let day = 0; day < days; day++) {
      for (let hour = 0; hour < hours; hour++) {
        // 模拟不同时段的活跃度
        let value;
        if (hour >= 0 && hour < 6) {
          value = Math.floor(Math.random() * 20) + 5; // 凌晨活跃度低
        } else if (hour >= 6 && hour < 9) {
          value = Math.floor(Math.random() * 40) + 20; // 早晨活跃度中等
        } else if (hour >= 9 && hour < 12) {
          value = Math.floor(Math.random() * 60) + 40; // 上午活跃度高
        } else if (hour >= 12 && hour < 14) {
          value = Math.floor(Math.random() * 80) + 60; // 午餐时间活跃度很高
        } else if (hour >= 14 && hour < 18) {
          value = Math.floor(Math.random() * 50) + 30; // 下午活跃度中高
        } else if (hour >= 18 && hour < 22) {
          value = Math.floor(Math.random() * 90) + 70; // 晚上活跃度最高
        } else {
          value = Math.floor(Math.random() * 30) + 10; // 深夜活跃度较低
        }

        // 周末活跃度相对更高
        if (day === 0 || day === 6) {
          value = Math.floor(value * 1.2);
        }

        data.push([hour, day, Math.min(value, 100)]);
      }
    }

    return data;
  }

  // 获取实时数据
  async getRealTimeData(req, res) {
    try {
      const realTimeData = {
        currentOnline: 1234,
        todayVisitors: 5678,
        todayOrders: 89,
        todayRevenue: 25680,

        // 最近订单
        recentOrders: [
          {
            orderNo: 'WX2024' + Date.now(),
            user: '张三',
            amount: 299,
            time: new Date().toLocaleTimeString(),
            status: 'paid'
          },
          {
            orderNo: 'WX2024' + (Date.now() - 1000),
            user: '李四',
            amount: 159,
            time: new Date(Date.now() - 5 * 60 * 1000).toLocaleTimeString(),
            status: 'processing'
          }
        ],

        // 热门商品
        hotProducts: [
          { name: 'iPhone 15', sales: 12, trend: 15 },
          { name: 'MacBook Air', sales: 8, trend: 8 },
          { name: 'AirPods', sales: 15, trend: -3 }
        ]
      };

      res.json({
        success: true,
        data: realTimeData,
        message: '实时数据获取成功'
      });
    } catch (error) {
      console.error('获取实时数据失败:', error);
      res.status(500).json({
        success: false,
        message: '获取实时数据失败',
        error: error.message
      });
    }
  }

  // 导出数据报告
  async exportReport(req, res) {
    try {
      const { type, startDate, endDate } = req.body;

      // 这里应该生成实际的报告文件
      // 暂时返回成功信息
      const reportData = {
        type: type,
        period: `${startDate} 至 ${endDate}`,
        generatedAt: new Date().toISOString(),
        downloadUrl: `/api/downloads/report_${Date.now()}.xlsx`
      };

      res.json({
        success: true,
        data: reportData,
        message: '报告生成成功'
      });
    } catch (error) {
      console.error('导出报告失败:', error);
      res.status(500).json({
        success: false,
        message: '导出报告失败',
        error: error.message
      });
    }
  }

  // 获取用户路径分析
  async getUserPathAnalysis(req, res) {
    try {
      const { startPage = 'home' } = req.query;

      const pathData = {
        nodes: [
          { name: '首页', value: 1000 },
          { name: '商品列表', value: 800 },
          { name: '商品详情', value: 600 },
          { name: '购物车', value: 400 },
          { name: '订单页', value: 200 },
          { name: '支付成功', value: 150 },
          { name: '支付失败', value: 50 }
        ],
        links: [
          { source: '首页', target: '商品列表', value: 800 },
          { source: '首页', target: '商品详情', value: 200 },
          { source: '商品列表', target: '商品详情', value: 600 },
          { source: '商品详情', target: '购物车', value: 400 },
          { source: '商品详情', target: '首页', value: 200 },
          { source: '购物车', target: '订单页', value: 200 },
          { source: '购物车', target: '商品详情', value: 200 },
          { source: '订单页', target: '支付成功', value: 150 },
          { source: '订单页', target: '支付失败', value: 50 }
        ],
        insights: {
          bestPath: {
            path: '首页 → 商品详情 → 购物车 → 订单页 → 支付成功',
            conversionRate: 15.0
          },
          worstNode: {
            node: '购物车',
            churnRate: 50.0
          },
          recommendations: [
            '优化购物车页面用户体验',
            '简化订单提交流程',
            '增加商品推荐功能'
          ]
        }
      };

      res.json({
        success: true,
        data: pathData,
        message: '用户路径分析获取成功'
      });
    } catch (error) {
      console.error('获取用户路径分析失败:', error);
      res.status(500).json({
        success: false,
        message: '获取用户路径分析失败',
        error: error.message
      });
    }
  }
}

module.exports = new AnalyticsController();