// 🔐 登录认证管理工具 - 解决真机登录问题
class AuthManager {
  constructor() {
    this.isLogging = false;
    this.retryCount = 0;
    this.maxRetry = 3;
    this.tokenKey = 'userToken';
    this.userInfoKey = 'userInfo';
    this.loginTimeKey = 'loginTime';
    this.tokenExpiry = 7 * 24 * 60 * 60 * 1000; // 7天过期

    // 调试模式配置
    this.debugMode = true; // 开启详细日志
    this.debugPrefix = '🔐 AuthManager';
  }

  // 🛠️ 调试日志
  debugLog(message, data = null) {
    if (this.debugMode) {
      if (data) {
        console.log(`${this.debugPrefix}: ${message}`, data);
      } else {
        console.log(`${this.debugPrefix}: ${message}`);
      }
    }
  }

  // 🧪 清除所有存储数据（调试用）
  clearAllStorageForDebug() {
    this.debugLog('清除所有认证相关存储数据');
    try {
      wx.clearStorageSync();
      this.debugLog('✅ 存储数据清除成功');
      return true;
    } catch (error) {
      this.debugLog('❌ 清除存储数据失败', error);
      return false;
    }
  }

  // 📊 获取当前存储状态（调试用）
  getStorageDebugInfo() {
    try {
      const storageInfo = wx.getStorageInfoSync();
      const token = wx.getStorageSync(this.tokenKey);
      const userInfo = wx.getStorageSync(this.userInfoKey);
      const loginTime = wx.getStorageSync(this.loginTimeKey);

      const debugInfo = {
        storageInfo: storageInfo,
        authData: {
          token: token ? `${token.substring(0, 10)}...` : null,
          userInfo: userInfo ? {
            nickName: userInfo.nickName,
            avatarUrl: userInfo.avatarUrl ? 'exists' : 'null'
          } : null,
          loginTime: loginTime,
          tokenExpiry: this.tokenExpiry
        }
      };

      this.debugLog('存储调试信息', debugInfo);
      return debugInfo;
    } catch (error) {
      this.debugLog('❌ 获取存储调试信息失败', error);
      return null;
    }
  }

  // 🎯 完整的微信登录流程 - 兼容新版小程序
  async wechatLogin() {
    if (this.isLogging) {
      this.debugLog('登录正在进行中...');
      return { success: false, message: '登录正在进行中' };
    }

    this.isLogging = true;
    this.debugLog('🚀 开始微信登录流程');

    try {
      // 第一步：获取微信登录code
      const loginResult = await this.getWechatLoginCode();
      if (!loginResult.success) {
        throw new Error(loginResult.message);
      }

      // 第二步：尝试获取用户信息（兼容新旧版本）
      const userInfoResult = await this.getCompatibleUserInfo();
      if (!userInfoResult.success) {
        throw new Error(userInfoResult.message);
      }

      // 第三步：模拟后端验证（真实项目中应该发送到后端）
      const authResult = await this.simulateBackendAuth({
        code: loginResult.code,
        userInfo: userInfoResult.userInfo
      });

      if (!authResult.success) {
        throw new Error(authResult.message);
      }

      // 第四步：保存登录状态
      await this.saveLoginState(authResult.data);

      this.debugLog('✅ 微信登录成功');
      this.isLogging = false;
      this.retryCount = 0;

      return {
        success: true,
        message: '登录成功',
        data: authResult.data
      };

    } catch (error) {
      this.debugLog('❌ 微信登录失败', error);
      this.isLogging = false;

      // 自动重试机制
      if (this.retryCount < this.maxRetry && !error.message.includes('用户')) {
        this.retryCount++;
        this.debugLog(`🔄 自动重试登录 (${this.retryCount}/${this.maxRetry})`);
        await this.delay(1000 * this.retryCount);
        return this.wechatLogin();
      }

      this.retryCount = 0;
      return {
        success: false,
        message: error.message || '登录失败，请重试'
      };
    }
  }

  // 🔑 获取微信登录code
  getWechatLoginCode() {
    console.log('📱 真机环境 - 开始获取微信登录code');
    return new Promise((resolve) => {
      wx.login({
        success: (res) => {
          console.log('📱 真机环境 - wx.login success:', JSON.stringify(res));
          if (res.code) {
            console.log('✅ 获取微信登录code成功:', res.code);
            console.log('📱 真机环境 - code长度:', res.code.length);
            resolve({
              success: true,
              code: res.code
            });
          } else {
            console.error('❌ 获取微信登录code失败 - 无code返回');
            console.error('📱 真机环境 - 完整响应:', JSON.stringify(res));
            resolve({
              success: false,
              message: '获取微信授权码失败'
            });
          }
        },
        fail: (error) => {
          console.error('❌ 微信登录调用失败:', error);
          resolve({
            success: false,
            message: '微信登录接口调用失败'
          });
        }
      });
    });
  }

  // 🔄 兼容新旧版本的用户信息获取
  async getCompatibleUserInfo() {
    this.debugLog('🔄 开始兼容性用户信息获取');
    console.log('📱 真机环境 - 用户信息获取开始');

    // 方案1: 尝试使用getUserProfile (适用于旧版本)
    try {
      console.log('📱 真机环境 - 尝试getUserProfile方法');
      const profileResult = await this.getUserProfile();
      console.log('📱 真机环境 - getUserProfile结果:', JSON.stringify(profileResult));
      if (profileResult.success) {
        this.debugLog('✅ getUserProfile 方法成功');
        return profileResult;
      }
    } catch (error) {
      console.log('📱 真机环境 - getUserProfile失败:', error);
      this.debugLog('⚠️ getUserProfile 方法失败，尝试备选方案', error);
    }

    // 方案2: 使用头像昵称填写组件方案（适用于新版本）
    console.log('📱 真机环境 - 使用简化登录方案');
    this.debugLog('🔄 使用简化登录方案');
    const simplifiedResult = this.getSimplifiedUserInfo();
    console.log('📱 真机环境 - 简化登录结果:', JSON.stringify(simplifiedResult));
    return simplifiedResult;
  }

  // 👤 获取用户授权信息 (原getUserProfile方法)
  getUserProfile() {
    return new Promise((resolve) => {
      this.debugLog('👤 尝试获取用户详细信息授权...');

      wx.getUserProfile({
        desc: '用于完善用户资料', // 声明获取用户个人信息后的用途
        success: (res) => {
          this.debugLog('✅ 获取用户详细信息成功', res.userInfo);
          resolve({
            success: true,
            userInfo: res.userInfo
          });
        },
        fail: (error) => {
          this.debugLog('❌ 获取用户详细信息失败', error);

          // 处理不同的失败情况
          if (error.errMsg && error.errMsg.includes('auth deny')) {
            resolve({
              success: false,
              message: '用户拒绝授权',
              code: 'auth_denied'
            });
          } else if (error.errMsg && error.errMsg.includes('getUserProfile:fail')) {
            resolve({
              success: false,
              message: 'getUserProfile接口已限制使用',
              code: 'api_deprecated'
            });
          } else {
            resolve({
              success: false,
              message: '获取用户信息失败，将使用简化登录',
              code: 'unknown_error'
            });
          }
        }
      });
    });
  }

  // 🆕 简化用户信息获取 (适用于新版微信小程序)
  async getSimplifiedUserInfo() {
    this.debugLog('🆕 使用简化登录方案');

    // 生成默认用户信息
    const timestamp = Date.now();
    const randomSuffix = Math.random().toString(36).substring(2, 8);

    const simplifiedUserInfo = {
      nickName: `用户${randomSuffix}`,
      avatarUrl: '/images/default-avatar.svg',
      gender: 0,
      country: '中国',
      province: '',
      city: '',
      language: 'zh_CN',
      // 标记为简化登录
      isSimplified: true,
      createTime: timestamp
    };

    this.debugLog('✅ 生成简化用户信息', simplifiedUserInfo);

    return {
      success: true,
      userInfo: simplifiedUserInfo,
      method: 'simplified'
    };
  }

  // 🔒 模拟后端认证（真实项目中替换为真实API调用）
  async simulateBackendAuth({ code, userInfo }) {
    console.log('🔒 模拟后端认证...');

    // 模拟网络请求延迟
    await this.delay(1000);

    try {
      // 生成模拟token
      const timestamp = Date.now();
      const token = this.generateToken(code, userInfo, timestamp);

      const authData = {
        token: token,
        userInfo: {
          ...userInfo,
          openid: `mock_openid_${timestamp}`,
          unionid: `mock_unionid_${timestamp}`,
          loginType: 'wechat',
          loginTime: timestamp,
          isVip: false,
          memberLevel: 'normal'
        },
        expiresIn: this.tokenExpiry
      };

      console.log('✅ 后端认证成功');
      return {
        success: true,
        data: authData
      };

    } catch (error) {
      console.error('❌ 后端认证失败:', error);
      return {
        success: false,
        message: '服务器认证失败'
      };
    }
  }

  // 🎫 生成token
  generateToken(code, userInfo, timestamp) {
    const baseString = `${code}_${userInfo.nickName}_${timestamp}`;
    // 简单的token生成（真实项目中应该使用加密算法）
    return btoa(baseString).replace(/[+/=]/g, '');
  }

  // 💾 保存登录状态
  async saveLoginState(authData) {
    try {
      wx.setStorageSync(this.tokenKey, authData.token);
      wx.setStorageSync(this.userInfoKey, authData.userInfo);
      wx.setStorageSync(this.loginTimeKey, Date.now());

      console.log('✅ 登录状态保存成功');
      return true;
    } catch (error) {
      console.error('❌ 登录状态保存失败:', error);
      return false;
    }
  }

  // ✅ 检查登录状态
  checkLoginStatus() {
    try {
      const token = wx.getStorageSync(this.tokenKey);
      const userInfo = wx.getStorageSync(this.userInfoKey);
      const loginTime = wx.getStorageSync(this.loginTimeKey);

      // 详细日志输出，帮助调试
      console.log('🔍 登录状态检查详情:', {
        hasToken: !!token,
        hasUserInfo: !!userInfo,
        hasLoginTime: !!loginTime,
        tokenLength: token ? token.length : 0,
        userNickName: userInfo ? userInfo.nickName : 'null',
        loginTimeValue: loginTime
      });

      if (!token || !userInfo || !loginTime) {
        console.log('❌ 登录信息不完整 - 缺少必要字段');
        return { isLoggedIn: false, reason: 'incomplete_data' };
      }

      // 检查token是否过期
      const now = Date.now();
      const elapsed = now - loginTime;

      console.log('⏰ Token时间检查:', {
        now: now,
        loginTime: loginTime,
        elapsed: elapsed,
        expiryLimit: this.tokenExpiry,
        isExpired: elapsed > this.tokenExpiry
      });

      if (elapsed > this.tokenExpiry) {
        console.log('❌ 登录已过期');
        this.clearLoginState();
        return { isLoggedIn: false, reason: 'token_expired' };
      }

      console.log('✅ 用户已登录:', userInfo.nickName);
      return {
        isLoggedIn: true,
        userInfo: userInfo,
        token: token,
        remainingTime: this.tokenExpiry - elapsed
      };

    } catch (error) {
      console.error('❌ 检查登录状态失败:', error);
      return { isLoggedIn: false, reason: 'check_error' };
    }
  }

  // 🗑️ 清除登录状态
  clearLoginState() {
    try {
      wx.removeStorageSync(this.tokenKey);
      wx.removeStorageSync(this.userInfoKey);
      wx.removeStorageSync(this.loginTimeKey);
      console.log('✅ 登录状态已清除');
      return true;
    } catch (error) {
      console.error('❌ 清除登录状态失败:', error);
      return false;
    }
  }

  // 🚪 退出登录
  async logout() {
    console.log('🚪 开始退出登录');

    try {
      // 清除本地存储
      this.clearLoginState();

      // 清除其他相关数据
      wx.removeStorageSync('shoppingCart');
      wx.removeStorageSync('userBalance');
      wx.removeStorageSync('userBankCards');
      wx.removeStorageSync('withdrawRecords');
      wx.removeStorageSync('orderRecords');
      wx.removeStorageSync('favorites');

      console.log('✅ 退出登录成功');
      return { success: true, message: '退出登录成功' };

    } catch (error) {
      console.error('❌ 退出登录失败:', error);
      return { success: false, message: '退出登录失败' };
    }
  }

  // 🔄 刷新登录状态
  async refreshLogin() {
    console.log('🔄 刷新登录状态');

    const currentStatus = this.checkLoginStatus();
    if (!currentStatus.isLoggedIn) {
      return { success: false, message: '需要重新登录' };
    }

    // 如果剩余时间少于1天，自动刷新
    const oneDayMs = 24 * 60 * 60 * 1000;
    if (currentStatus.remainingTime < oneDayMs) {
      console.log('🔄 自动刷新token');
      return this.wechatLogin();
    }

    return { success: true, message: '登录状态正常' };
  }

  // ⏰ 延迟工具
  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // 📱 真机环境诊断
  diagnoseRealDeviceEnvironment() {
    console.log('📱 ========== 真机环境诊断开始 ==========');

    try {
      // 1. 基础环境信息
      const accountInfo = wx.getAccountInfoSync();
      console.log('📱 账户信息:', JSON.stringify(accountInfo));

      // 2. 系统信息
      const systemInfo = wx.getSystemInfoSync();
      console.log('📱 系统信息:', JSON.stringify({
        platform: systemInfo.platform,
        system: systemInfo.system,
        version: systemInfo.version,
        SDKVersion: systemInfo.SDKVersion,
        model: systemInfo.model
      }));

      // 3. 网络状态
      wx.getNetworkType({
        success: (res) => {
          console.log('📱 网络状态:', JSON.stringify(res));
        }
      });

      // 4. 存储权限测试
      try {
        wx.setStorageSync('test_key', 'test_value');
        const testValue = wx.getStorageSync('test_key');
        console.log('📱 存储测试:', testValue === 'test_value' ? '正常' : '异常');
        wx.removeStorageSync('test_key');
      } catch (error) {
        console.log('📱 存储测试失败:', error);
      }

      // 5. API 可用性检测
      const apiTests = {
        'wx.login': typeof wx.login === 'function',
        'wx.getUserProfile': typeof wx.getUserProfile === 'function',
        'wx.getPhoneNumber': typeof wx.getPhoneNumber === 'function',
        'wx.showModal': typeof wx.showModal === 'function',
        'wx.showToast': typeof wx.showToast === 'function'
      };
      console.log('📱 API可用性:', JSON.stringify(apiTests));

      console.log('📱 ========== 真机环境诊断结束 ==========');
      return true;
    } catch (error) {
      console.log('📱 真机环境诊断失败:', error);
      return false;
    }
  }

  // 📱 检查网络状态
  checkNetworkStatus() {
    console.log('📱 真机环境 - 开始检查网络状态');
    return new Promise((resolve) => {
      wx.getNetworkType({
        success: (res) => {
          console.log('📱 真机环境 - 网络检查结果:', JSON.stringify(res));
          const networkType = res.networkType;
          const isConnected = networkType !== 'none';
          console.log('📱 真机环境 - 网络类型:', networkType, '连接状态:', isConnected);

          resolve({
            isConnected: isConnected,
            networkType: networkType,
            isWifi: networkType === 'wifi'
          });
        },
        fail: (error) => {
          console.log('📱 真机环境 - 网络检查失败:', error);
          resolve({
            isConnected: false,
            networkType: 'unknown',
            isWifi: false
          });
        }
      });
    });
  }

  // 🔔 登录提示管理
  showLoginModal(options = {}) {
    const defaultOptions = {
      title: '登录提示',
      content: '请先登录后继续操作',
      confirmText: '去登录',
      cancelText: '取消',
      showCancel: true
    };

    const finalOptions = { ...defaultOptions, ...options };

    return new Promise((resolve) => {
      wx.showModal({
        ...finalOptions,
        success: (res) => {
          resolve({
            confirmed: res.confirm,
            cancelled: res.cancel
          });
        },
        fail: () => {
          resolve({
            confirmed: false,
            cancelled: true
          });
        }
      });
    });
  }

  // 🎯 智能登录引导
  async smartLoginGuide(operation = '此操作') {
    console.log(`🎯 开始智能登录引导 - ${operation}`);

    // 先检查是否已经登录
    const currentStatus = this.checkLoginStatus();
    if (currentStatus.isLoggedIn) {
      console.log('✅ 用户已登录，无需引导');
      return { success: true, data: { userInfo: currentStatus.userInfo } };
    }

    // 检查网络状态
    const networkStatus = await this.checkNetworkStatus();
    if (!networkStatus.isConnected) {
      console.log('❌ 网络未连接');
      wx.showToast({
        title: '网络连接失败，请检查网络设置',
        icon: 'none',
        duration: 2000
      });
      return { success: false, reason: 'no_network' };
    }

    console.log('📱 网络状态良好，显示现代化登录弹窗');

    // 直接触发现代化登录弹窗，不再使用传统弹窗确认
    try {
      // 通过全局应用触发登录弹窗
      const app = getApp();
      if (app && app.showModernLogin) {
        app.showModernLogin();
        console.log('✅ 已触发现代化登录弹窗');
        return { success: false, reason: 'login_popup_shown', message: '请在弹窗中完成登录' };
      } else {
        // 降级处理：使用传统弹窗
        console.log('⚠️ 现代化登录组件不可用，使用传统登录流程');
        const modalResult = await this.showLoginModal({
          title: '登录提示',
          content: `${operation}需要登录账户，是否立即登录？`,
          confirmText: '立即登录',
          cancelText: '取消'
        });

        if (!modalResult.confirmed) {
          console.log('👤 用户取消登录');
          return { success: false, reason: 'user_cancelled' };
        }

        // 开始登录流程
        wx.showLoading({
          title: '登录中...',
          mask: true
        });

        const loginResult = await this.wechatLogin();
        wx.hideLoading();

        if (loginResult.success) {
          console.log('✅ 智能登录引导成功');
          wx.showToast({
            title: '登录成功',
            icon: 'success',
            duration: 1500
          });
          return { success: true, data: loginResult.data };
        } else {
          console.log('❌ 智能登录引导失败:', loginResult.message);

          // 根据不同错误显示不同提示
          let errorTitle = '登录失败';
          if (loginResult.message.includes('取消')) {
            errorTitle = '登录已取消';
          } else if (loginResult.message.includes('网络')) {
            errorTitle = '网络错误，请重试';
          }

          wx.showModal({
            title: errorTitle,
            content: loginResult.message,
            confirmText: '重试',
            cancelText: '取消',
            success: (res) => {
              if (res.confirm) {
                // 重试登录
                setTimeout(() => {
                  this.smartLoginGuide(operation);
                }, 500);
              }
            }
          });

          return { success: false, message: loginResult.message };
        }
      }
    } catch (error) {
      console.error('❌ 登录流程异常:', error);
      wx.showToast({
        title: '登录异常，请重试',
        icon: 'none',
        duration: 2000
      });
      return { success: false, message: '登录流程异常' };
    }
  }
}

// 创建全局实例
const authManager = new AuthManager();

module.exports = authManager;