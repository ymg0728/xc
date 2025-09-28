// app.js
const authManager = require('./utils/authManager');
const realTimeSyncService = require('./utils/realTimeSync');
const versionManager = require('./utils/versionManager');

App({
  globalData: {
    userInfo: null,
    userLevel: 'bronze', // bronze, silver, gold, platinum - 统一前后台会员制度
    products: [
      {
        id: 1,
        name: '精品商品A',
        price: 299,
        image: '/images/product1.jpg',
        description: '高品质商品，会员专享优惠'
      },
      {
        id: 2,
        name: '热销商品B',
        price: 499,
        image: '/images/product2.jpg',
        description: '畅销爆款，限时特惠'
      },
      {
        id: 3,
        name: '新品上市C',
        price: 699,
        image: '/images/product3.jpg',
        description: '全新上市，VIP会员8折'
      }
    ]
  },

  onLaunch() {
    console.log('🚀 小程序启动 - 开始自动登录流程');

    // 环境兼容性检查
    this.checkEnvironment();

    // 🔄 版本检查和升级管理
    this.checkVersionUpdate();

    // 🎯 小程序启动时自动登录
    this.autoLoginOnStartup();

    // 初始化实时数据同步（如果用户已登录）
    this.initRealTimeSync();
  },

  // 🔄 会员配置缓存
  memberConfigCache: null,

  // 环境兼容性检查
  checkEnvironment() {
    try {
      // 使用新的API替代废弃的getSystemInfoSync
      const systemInfo = wx.getWindowInfo();
      const appBaseInfo = wx.getAppBaseInfo();
      const SDKVersion = appBaseInfo.SDKVersion;

      console.log('📱 系统环境信息:', {
        platform: appBaseInfo.platform,
        version: appBaseInfo.version,
        SDKVersion: SDKVersion
      });

      // 基础库版本检查
      if (this.compareVersion(SDKVersion, '2.0.0') < 0) {
        wx.showModal({
          title: '提示',
          content: '当前微信版本过低，可能无法使用该小程序。请升级到最新微信版本后重试。',
          showCancel: false
        });
      }

      // 性能优化建议
      if (appBaseInfo.platform === 'devtools') {
        console.warn('开发工具环境，某些API可能不可用');
      }

    } catch (error) {
      console.error('环境检查失败:', error);
      // 如果新API不可用，降级使用旧API
      try {
        const systemInfo = wx.getSystemInfoSync();
        const SDKVersion = systemInfo.SDKVersion;
        console.log('💡 降级使用getSystemInfoSync:', SDKVersion);
      } catch (fallbackError) {
        console.error('降级API也失败:', fallbackError);
      }
    }
  },

  // 版本比较
  compareVersion(v1, v2) {
    v1 = v1.split('.');
    v2 = v2.split('.');
    const len = Math.max(v1.length, v2.length);

    while (v1.length < len) {
      v1.push('0');
    }
    while (v2.length < len) {
      v2.push('0');
    }

    for (let i = 0; i < len; i++) {
      const num1 = parseInt(v1[i]);
      const num2 = parseInt(v2[i]);

      if (num1 > num2) {
        return 1;
      } else if (num1 < num2) {
        return -1;
      }
    }
    return 0;
  },

  // 🔄 版本检查和升级管理
  async checkVersionUpdate() {
    try {
      console.log('🔍 开始检查版本更新...');

      // 延迟执行版本检查，避免阻塞启动流程
      setTimeout(async () => {
        try {
          await versionManager.checkAndPromptUpgrade();
        } catch (error) {
          console.error('版本检查过程中发生错误:', error);
          // 静默失败，不影响应用正常使用
        }
      }, 2000);

    } catch (error) {
      console.error('版本检查初始化失败:', error);
    }
  },

  // 🎯 小程序启动时显示现代化登录弹窗
  async autoLoginOnStartup() {
    console.log('🎯 开始小程序启动登录流程');

    try {
      // 1. 首先检查是否已经登录
      const loginStatus = authManager.checkLoginStatus();

      if (loginStatus.isLoggedIn) {
        console.log('✅ 用户已登录，初始化用户数据');
        this.globalData.userInfo = loginStatus.userInfo;
        this.initUserLevel();

        // 自动刷新登录状态（如果即将过期）
        authManager.refreshLogin().then(result => {
          if (!result.success) {
            console.log('🔄 登录状态需要刷新');
          }
        });
        return;
      }

      // 2. 用户未登录，显示现代化登录弹窗
      console.log('🚀 用户未登录，显示登录弹窗');

      // 初始化基础数据（即使未登录也要初始化）
      this.globalData.userInfo = null;
      this.initUserLevel();

      // 延迟一下，让首页加载完成后再显示登录弹窗
      setTimeout(() => {
        this.showModernLogin();
      }, 1000);

    } catch (error) {
      console.error('❌ 启动登录流程异常:', error);

      // 异常情况下也要初始化基础数据
      this.globalData.userInfo = null;
      this.initUserLevel();

      // 显示传统登录提示
      wx.showModal({
        title: '登录提示',
        content: '检测到异常，是否立即登录？',
        confirmText: '立即登录',
        cancelText: '稍后登录',
        success: (res) => {
          if (res.confirm) {
            this.showModernLogin();
          }
        }
      });
    }
  },

  // 🎨 显示现代化登录弹窗
  showModernLogin() {
    console.log('🎨 显示现代化登录弹窗');

    // 通过全局事件通知页面显示登录弹窗
    this.globalData.showLoginModal = true;

    // 获取当前页面实例
    const pages = getCurrentPages();
    if (pages.length > 0) {
      const currentPage = pages[pages.length - 1];

      // 如果当前页面有显示登录弹窗的方法，直接调用
      if (currentPage.showModernLogin) {
        currentPage.showModernLogin();
      } else {
        // 否则通过页面数据更新触发
        if (currentPage.setData) {
          currentPage.setData({
            showModernLogin: true
          });
        }
      }
    }
  },

  // 🎉 处理登录成功
  onLoginSuccess(userInfo) {
    console.log('🎉 应用层处理登录成功', userInfo);

    this.globalData.userInfo = userInfo;
    this.globalData.showLoginModal = false;
    this.initUserLevel();

    // 连接实时数据同步服务
    this.connectRealTimeSync(userInfo);

    // 刷新所有页面的登录状态
    const pages = getCurrentPages();
    pages.forEach(page => {
      if (page.refreshLoginStatus) {
        page.refreshLoginStatus();
      }
    });
  },

  // 延迟工具
  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  },

  // 初始化用户等级
  initUserLevel() {
    const userLevel = wx.getStorageSync('userLevel') || 'normal';
    this.globalData.userLevel = userLevel;
    console.log('用户等级:', userLevel);
  },

  // 🔄 获取用户等级配置 - 从API服务器获取最新配置
  async getMemberConfig(level = null) {
    const currentLevel = level || this.globalData.userLevel;

    // 检查缓存
    if (this.memberConfigCache && this.memberConfigCache[currentLevel]) {
      return this.memberConfigCache[currentLevel];
    }

    try {
      // 从API获取会员配置 - 使用模拟数据
      const response = await this.simulateApiRequest({
        url: '/api/member-sync/levels',
        method: 'GET'
      });

      if (response.success && response.data) {
        // 转换为对象格式以便快速查找
        this.memberConfigCache = {};
        response.data.forEach(config => {
          this.memberConfigCache[config.level] = config;
        });

        console.log('✅ 会员配置已从服务器更新', this.memberConfigCache);
        return this.memberConfigCache[currentLevel];
      }
    } catch (error) {
      console.error('❌ 获取会员配置失败，使用本地缓存:', error);
    }

    // 📋 本地默认配置作为降级方案
    const fallbackConfigs = {
      bronze: {
        id: 1,
        level: 'bronze',
        name: '青铜会员',
        icon: '🥉',
        color: '#CD7F32',
        discount: 0.99,
        pointsMultiplier: 1.0,
        privileges: ['生日特权', '积分奖励', '专属客服'],
        requirements: { totalSpent: 0, orderCount: 0, points: 0 },
        description: '新用户默认等级，享受基础会员权益'
      },
      silver: {
        id: 2,
        level: 'silver',
        name: '白银会员',
        icon: '🥈',
        color: '#C0C0C0',
        discount: 0.95,
        pointsMultiplier: 1.2,
        privileges: ['生日特权', '积分奖励', '专属客服', '免运费', '优先发货'],
        requirements: { totalSpent: 1000, orderCount: 0, points: 0 },
        description: '消费满1000元即可升级，享受更多优惠特权'
      },
      gold: {
        id: 3,
        level: 'gold',
        name: '黄金会员',
        icon: '🥇',
        color: '#FFD700',
        discount: 0.9,
        pointsMultiplier: 1.5,
        privileges: ['生日特权', '积分奖励', '专属客服', '免运费', '优先发货', '专属折扣', '节日礼品'],
        requirements: { totalSpent: 5000, orderCount: 0, points: 0 },
        description: '高级会员享受黄金特权，购物更划算'
      },
      platinum: {
        id: 4,
        level: 'platinum',
        name: '铂金会员',
        icon: '💎',
        color: '#E5E4E2',
        discount: 0.85,
        pointsMultiplier: 2.0,
        privileges: ['生日特权', '积分奖励', '专属客服', '免运费', '优先发货', '专属折扣', '节日礼品', '尊享服务', '优先退换'],
        requirements: { totalSpent: 15000, orderCount: 0, points: 0 },
        description: '顶级会员享受铂金尊贵特权，购物体验全面升级'
      }
    };

    return fallbackConfigs[currentLevel];
  },

  // 获取用户统计数据
  getUserStats() {
    return wx.getStorageSync('userStats') || {
      totalSpent: 0,
      orderCount: 0,
      points: 0,
      registerDate: Date.now()
    };
  },

  // 更新用户统计数据
  updateUserStats(newOrderAmount, points = 0) {
    const stats = this.getUserStats();
    stats.totalSpent += newOrderAmount;
    stats.orderCount += 1;
    stats.points += points;

    wx.setStorageSync('userStats', stats);

    // 检查并更新会员等级
    this.checkAndUpdateMemberLevel(stats);

    return stats;
  },

  // 检查并更新会员等级
  checkAndUpdateMemberLevel(stats) {
    const currentLevel = this.globalData.userLevel;
    let newLevel = currentLevel;

    // 检查升级条件
    if (stats.totalSpent >= 10000 && stats.orderCount >= 30 && stats.points >= 5000) {
      newLevel = 'supreme';
    } else if (stats.totalSpent >= 5000 && stats.orderCount >= 15 && stats.points >= 2000) {
      newLevel = 'premium';
    } else if (stats.totalSpent >= 1000 && stats.orderCount >= 5 && stats.points >= 500) {
      newLevel = 'vip';
    }

    // 如果等级有变化
    if (newLevel !== currentLevel) {
      this.globalData.userLevel = newLevel;
      wx.setStorageSync('userLevel', newLevel);

      // 显示升级提示
      const config = this.getMemberConfig(newLevel);
      wx.showModal({
        title: '🎉 会员升级成功！',
        content: `恭喜您升级为 ${config.name}！\n享受更多专属权益`,
        confirmText: '查看权益',
        cancelText: '知道了',
        success: (res) => {
          if (res.confirm) {
            wx.navigateTo({
              url: '/pages/member/member'
            });
          }
        }
      });
    }
  },

  // 获取升级进度信息
  getUpgradeProgress() {
    const currentLevel = this.globalData.userLevel;
    const stats = this.getUserStats();
    const allLevels = ['normal', 'vip', 'premium', 'supreme'];
    const currentIndex = allLevels.indexOf(currentLevel);

    if (currentIndex >= allLevels.length - 1) {
      return {
        isMaxLevel: true,
        currentLevel,
        progress: 100
      };
    }

    const nextLevel = allLevels[currentIndex + 1];
    const nextConfig = this.getMemberConfig(nextLevel);
    const requirements = nextConfig.requirements;

    const progress = {
      isMaxLevel: false,
      currentLevel,
      nextLevel,
      nextLevelName: nextConfig.name,
      requirements: requirements,
      current: stats,
      progress: {
        totalSpent: Math.min(100, (stats.totalSpent / requirements.totalSpent) * 100),
        orderCount: Math.min(100, (stats.orderCount / requirements.orderCount) * 100),
        points: Math.min(100, (stats.points / requirements.points) * 100)
      },
      canUpgrade: stats.totalSpent >= requirements.totalSpent &&
                  stats.orderCount >= requirements.orderCount &&
                  stats.points >= requirements.points
    };

    return progress;
  },

  // 更新用户等级
  updateUserLevel(level) {
    this.globalData.userLevel = level;
    wx.setStorageSync('userLevel', level);
    console.log('用户等级已更新为:', level);
  },

  // 初始化实时数据同步
  initRealTimeSync() {
    console.log('🔄 初始化实时数据同步服务');

    // 如果用户已登录，则连接实时同步
    const loginStatus = authManager.checkLoginStatus();
    if (loginStatus.isLoggedIn && loginStatus.userInfo) {
      // 延迟连接，确保小程序完全启动
      setTimeout(() => {
        this.connectRealTimeSync(loginStatus.userInfo);
      }, 2000);
    }
  },

  // 连接实时数据同步服务
  connectRealTimeSync(userInfo) {
    console.log('🔗 连接实时数据同步服务', userInfo);

    try {
      // 连接到实时同步服务
      realTimeSyncService.connect(userInfo.id || userInfo.openid, 'user')
        .then(() => {
          console.log('✅ 实时数据同步连接成功');

          // 添加数据变更监听器
          this.setupRealTimeSyncListeners();
        })
        .catch(error => {
          console.error('❌ 实时数据同步连接失败:', error);
        });
    } catch (error) {
      console.error('❌ 实时数据同步初始化异常:', error);
    }
  },

  // 设置实时数据同步监听器
  setupRealTimeSyncListeners() {
    console.log('📡 设置实时数据同步监听器');

    // 订单更新监听
    realTimeSyncService.addListener('orderUpdates', (action, payload) => {
      console.log('🔔 订单更新:', action, payload);

      // 更新本地订单数据
      this.updateLocalOrderData(action, payload);
    });

    // 积分变化监听
    realTimeSyncService.addListener('pointsUpdates', (action, payload) => {
      console.log('🔔 积分更新:', action, payload);

      // 更新本地积分数据
      this.updateLocalPointsData(action, payload);
    });

    // 优惠券更新监听
    realTimeSyncService.addListener('couponUpdates', (action, payload) => {
      console.log('🔔 优惠券更新:', action, payload);

      // 更新本地优惠券数据
      this.updateLocalCouponData(action, payload);
    });

    // 物流更新监听
    realTimeSyncService.addListener('logisticsUpdates', (action, payload) => {
      console.log('🔔 物流更新:', action, payload);

      // 更新本地物流数据
      this.updateLocalLogisticsData(action, payload);
    });
  },

  // 更新本地订单数据
  updateLocalOrderData(action, payload) {
    try {
      // 通知所有页面更新订单数据
      const pages = getCurrentPages();
      pages.forEach(page => {
        if (page.updateOrderData) {
          page.updateOrderData(action, payload);
        }
      });

      // 触发订单相关的数据同步
      if (action === 'order_updated' && payload.status) {
        this.triggerDataSync('order_status_changed', {
          orderId: payload.orderId,
          newStatus: payload.status,
          userId: this.globalData.userInfo?.id
        });
      }
    } catch (error) {
      console.error('更新本地订单数据失败:', error);
    }
  },

  // 更新本地积分数据
  updateLocalPointsData(action, payload) {
    try {
      // 更新用户积分
      if (this.globalData.userInfo && payload.newPoints !== undefined) {
        this.globalData.userInfo.points = payload.newPoints;

        // 更新本地存储
        const userInfo = this.globalData.userInfo;
        wx.setStorageSync('userInfo', userInfo);

        // 通知所有页面更新积分显示
        const pages = getCurrentPages();
        pages.forEach(page => {
          if (page.updatePointsDisplay) {
            page.updatePointsDisplay(payload.newPoints);
          }
        });
      }
    } catch (error) {
      console.error('更新本地积分数据失败:', error);
    }
  },

  // 更新本地优惠券数据
  updateLocalCouponData(action, payload) {
    try {
      // 通知优惠券相关页面更新数据
      const pages = getCurrentPages();
      pages.forEach(page => {
        if (page.updateCouponData) {
          page.updateCouponData(action, payload);
        }
      });
    } catch (error) {
      console.error('更新本地优惠券数据失败:', error);
    }
  },

  // 更新本地物流数据
  updateLocalLogisticsData(action, payload) {
    try {
      // 通知物流相关页面更新数据
      const pages = getCurrentPages();
      pages.forEach(page => {
        if (page.updateLogisticsData) {
          page.updateLogisticsData(action, payload);
        }
      });
    } catch (error) {
      console.error('更新本地物流数据失败:', error);
    }
  },

  // 触发数据同步
  triggerDataSync(action, payload) {
    try {
      realTimeSyncService.triggerDataSync(action, payload);
    } catch (error) {
      console.error('触发数据同步失败:', error);
    }
  },

  // 断开实时数据同步
  disconnectRealTimeSync() {
    console.log('🔌 断开实时数据同步连接');

    try {
      realTimeSyncService.disconnect();
    } catch (error) {
      console.error('断开实时数据同步失败:', error);
    }
  },

  // 获取实时数据同步状态
  getRealTimeSyncStatus() {
    try {
      return realTimeSyncService.getConnectionStatus();
    } catch (error) {
      console.error('获取实时数据同步状态失败:', error);
      return { isConnected: false, status: 'error' };
    }
  },

  // 模拟API请求 - 开发阶段使用
  async simulateApiRequest(options) {
    return new Promise((resolve) => {
      console.log('🔧 模拟API请求:', options.url);

      // 模拟会员等级配置数据
      if (options.url === '/api/member-sync/levels') {
        setTimeout(() => {
          resolve({
            success: true,
            data: [
              { level: 'normal', name: '普通会员', discount: 1.0, color: '#999999', benefits: ['基础服务'] },
              { level: 'bronze', name: '青铜会员', discount: 0.98, color: '#CD7F32', benefits: ['98折优惠', '免运费'] },
              { level: 'silver', name: '白银会员', discount: 0.95, color: '#C0C0C0', benefits: ['95折优惠', '免运费', '专属客服'] },
              { level: 'gold', name: '黄金会员', discount: 0.90, color: '#FFD700', benefits: ['9折优惠', '免运费', '专属客服', '生日礼品'] },
              { level: 'platinum', name: '铂金会员', discount: 0.85, color: '#E5E4E2', benefits: ['85折优惠', '免运费', '专属客服', '生日礼品', '优先发货'] }
            ]
          });
        }, 300); // 模拟网络延迟
      } else {
        // 其他API的默认响应
        setTimeout(() => {
          resolve({
            success: false,
            message: '模拟API暂不支持此接口'
          });
        }, 100);
      }
    });
  }
});