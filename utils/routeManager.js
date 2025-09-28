// 路由管理工具 - 修复webviewId错误
class RouteManager {
  constructor() {
    this.isNavigating = false;
    this.navigationQueue = [];
    this.lastNavigationTime = 0;
    this.navigationDelay = 300; // 防抖延迟时间

    console.log('🛣️ 路由管理器初始化');
  }

  // 安全导航到指定页面
  navigateTo(options) {
    return this.safeNavigate('navigateTo', options);
  }

  // 安全重定向
  redirectTo(options) {
    return this.safeNavigate('redirectTo', options);
  }

  // 安全重启应用
  reLaunch(options) {
    return this.safeNavigate('reLaunch', options);
  }

  // 安全切换Tab
  switchTab(options) {
    return this.safeNavigate('switchTab', options);
  }

  // 安全返回
  navigateBack(options = {}) {
    return this.safeNavigate('navigateBack', options);
  }

  // 核心安全导航方法
  safeNavigate(method, options) {
    return new Promise((resolve, reject) => {
      try {
        // 检查参数有效性
        if (!options && method !== 'navigateBack') {
          throw new Error('导航参数不能为空');
        }

        // 检查URL有效性
        if (options && options.url && !this.isValidUrl(options.url)) {
          throw new Error(`无效的页面路径: ${options.url}`);
        }

        // 防止重复导航
        if (this.isNavigating) {
          console.warn('🚨 检测到重复导航，已取消', method, options);
          reject(new Error('正在导航中，请勿重复操作'));
          return;
        }

        // 防抖处理
        const now = Date.now();
        if (now - this.lastNavigationTime < this.navigationDelay) {
          console.warn('🚨 导航过于频繁，已延迟执行', method, options);
          setTimeout(() => {
            this.safeNavigate(method, options).then(resolve).catch(reject);
          }, this.navigationDelay);
          return;
        }

        // 设置导航状态
        this.isNavigating = true;
        this.lastNavigationTime = now;

        console.log(`🚀 执行导航: ${method}`, options);

        // 创建增强的导航选项
        const enhancedOptions = this.enhanceNavigationOptions(method, options);

        // 执行导航
        wx[method](enhancedOptions)
          .then((result) => {
            console.log(`✅ 导航成功: ${method}`, result);
            resolve(result);
          })
          .catch((error) => {
            console.error(`❌ 导航失败: ${method}`, error);
            this.handleNavigationError(method, options, error);
            reject(error);
          })
          .finally(() => {
            // 延迟重置导航状态，避免WebView还未完全准备好
            setTimeout(() => {
              this.isNavigating = false;
            }, 500);
          });

      } catch (error) {
        this.isNavigating = false;
        console.error('🚨 导航预检失败:', error);
        reject(error);
      }
    });
  }

  // 增强导航选项
  enhanceNavigationOptions(method, options) {
    if (!options) {
      return options;
    }

    const enhanced = { ...options };

    // 添加成功和失败回调处理
    const originalSuccess = enhanced.success;
    const originalFail = enhanced.fail;
    const originalComplete = enhanced.complete;

    enhanced.success = (res) => {
      console.log(`📍 ${method} 导航成功:`, res);
      if (originalSuccess) {
        try {
          originalSuccess(res);
        } catch (error) {
          console.error('导航成功回调执行出错:', error);
        }
      }
    };

    enhanced.fail = (error) => {
      console.error(`📍 ${method} 导航失败:`, error);
      this.handleNavigationError(method, options, error);
      if (originalFail) {
        try {
          originalFail(error);
        } catch (err) {
          console.error('导航失败回调执行出错:', err);
        }
      }
    };

    enhanced.complete = (res) => {
      console.log(`📍 ${method} 导航完成:`, res);
      if (originalComplete) {
        try {
          originalComplete(res);
        } catch (error) {
          console.error('导航完成回调执行出错:', error);
        }
      }
    };

    return enhanced;
  }

  // 验证URL有效性
  isValidUrl(url) {
    if (!url || typeof url !== 'string') {
      return false;
    }

    // 检查URL格式
    if (!url.startsWith('/pages/')) {
      return false;
    }

    // 获取有效页面列表
    const validPages = this.getValidPages();
    const pagePath = url.split('?')[0]; // 移除查询参数

    return validPages.includes(pagePath);
  }

  // 获取有效页面列表
  getValidPages() {
    // 从app.json中获取页面列表，这里先硬编码常用页面
    return [
      '/pages/index/index',
      '/pages/category/category',
      '/pages/cart/cart',
      '/pages/orders/orders',
      '/pages/profile/profile',
      '/pages/search/search',
      '/pages/product-detail/product-detail',
      '/pages/order-detail/order-detail',
      '/pages/login/login',
      '/pages/register/register',
      '/pages/member-upgrade/member-upgrade',
      '/pages/favorites/favorites',
      '/pages/address/address',
      '/pages/customer-service/customer-service',
      '/pages/coupon/coupon',
      '/pages/bank-card/bank-card',
      '/pages/recharge/recharge',
      '/pages/withdraw/withdraw',
      '/pages/balance-detail/balance-detail',
      '/pages/add-bank-card/add-bank-card',
      '/pages/faq/faq',
      '/pages/return/return',
      '/pages/feedback/feedback',
      '/pages/logistics/logistics',
      '/pages/checkout/checkout',
      '/pages/signin/signin',
      '/pages/points-history/points-history'
    ];
  }

  // 处理导航错误
  handleNavigationError(method, options, error) {
    console.error(`🚨 导航错误详情:`, {
      method,
      options,
      error,
      errorCode: error.errCode,
      errorMsg: error.errMsg
    });

    // 特殊错误处理
    if (error.errMsg && error.errMsg.includes('webviewId')) {
      console.error('🚨 检测到webviewId错误，尝试修复...');
      this.fixWebViewIdError(method, options);
    }

    // 页面不存在错误
    if (error.errMsg && error.errMsg.includes('page not found')) {
      console.error('🚨 页面不存在:', options?.url);
      this.handlePageNotFound(options?.url);
    }

    // Tab页面使用错误的跳转方法
    if (error.errMsg && error.errMsg.includes('cannot navigate to a tabbar page')) {
      console.error('🚨 TabBar页面跳转方法错误，自动修正...');
      this.fixTabBarNavigation(options);
    }
  }

  // 修复webviewId错误
  fixWebViewIdError(originalMethod, originalOptions) {
    console.log('🔧 正在修复webviewId错误...');

    // 延迟重试导航
    setTimeout(() => {
      if (originalMethod === 'navigateTo' || originalMethod === 'redirectTo') {
        // 对于普通页面跳转，改用reLaunch确保成功
        console.log('🔄 使用reLaunch重新导航');
        wx.reLaunch({
          url: originalOptions.url,
          success: (res) => {
            console.log('✅ webviewId错误修复成功');
          },
          fail: (err) => {
            console.error('❌ webviewId错误修复失败:', err);
            this.showNavigationError('页面跳转失败，请重试');
          }
        });
      } else {
        // 对于其他导航方法，显示错误提示
        this.showNavigationError('页面跳转异常，请重启小程序');
      }
    }, 1000);
  }

  // 处理页面不存在
  handlePageNotFound(url) {
    console.error('🚨 页面不存在:', url);

    wx.showModal({
      title: '页面错误',
      content: `页面不存在：${url}\\n\\n将为您跳转到首页`,
      showCancel: false,
      confirmText: '确定',
      success: () => {
        wx.switchTab({
          url: '/pages/index/index'
        });
      }
    });
  }

  // 修复TabBar导航错误
  fixTabBarNavigation(options) {
    const tabBarPages = [
      '/pages/index/index',
      '/pages/category/category',
      '/pages/cart/cart',
      '/pages/orders/orders',
      '/pages/profile/profile'
    ];

    if (tabBarPages.includes(options.url)) {
      console.log('🔄 自动修正为switchTab');
      wx.switchTab({
        url: options.url,
        success: options.success,
        fail: options.fail,
        complete: options.complete
      });
    }
  }

  // 显示导航错误提示
  showNavigationError(message) {
    wx.showToast({
      title: message,
      icon: 'none',
      duration: 2000
    });
  }

  // 获取当前页面栈信息
  getCurrentPageStack() {
    const pages = getCurrentPages();
    return pages.map(page => ({
      route: page.route,
      options: page.options
    }));
  }

  // 检查页面栈深度
  checkPageStackDepth() {
    const pages = getCurrentPages();
    if (pages.length >= 10) {
      console.warn('🚨 页面栈深度过深，建议使用redirectTo或reLaunch');
      return false;
    }
    return true;
  }

  // 智能选择导航方法
  smartNavigate(url, options = {}) {
    // 检查是否为TabBar页面
    const tabBarPages = [
      '/pages/index/index',
      '/pages/category/category',
      '/pages/cart/cart',
      '/pages/orders/orders',
      '/pages/profile/profile'
    ];

    if (tabBarPages.includes(url)) {
      return this.switchTab({ url, ...options });
    }

    // 检查页面栈深度
    if (!this.checkPageStackDepth()) {
      return this.redirectTo({ url, ...options });
    }

    // 默认使用navigateTo
    return this.navigateTo({ url, ...options });
  }

  // 清理导航状态
  clearNavigationState() {
    this.isNavigating = false;
    this.navigationQueue = [];
    this.lastNavigationTime = 0;
    console.log('🧹 导航状态已清理');
  }

  // 获取导航统计信息
  getNavigationStats() {
    return {
      isNavigating: this.isNavigating,
      lastNavigationTime: this.lastNavigationTime,
      queueLength: this.navigationQueue.length,
      pageStackDepth: getCurrentPages().length,
      currentPageStack: this.getCurrentPageStack()
    };
  }
}

// 创建全局路由管理器实例
const routeManager = new RouteManager();

module.exports = routeManager;