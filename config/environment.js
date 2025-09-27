// 环境配置管理
// 控制开发/生产环境的数据和功能

const ENV_CONFIG = {
  // 开发环境配置
  development: {
    isDevelopment: true,
    isProduction: false,

    // 数据配置
    useRealData: false,  // 开发时使用虚拟数据
    enableDemoProducts: true,
    enableRealProducts: true,

    // 媒体资源配置
    useLocalMedia: true,  // 使用本地媒体文件
    useCDN: false,

    // 调试配置
    enableDebugLog: true,
    showDemoWarning: true,

    // API配置
    apiBaseUrl: 'http://localhost:3000',

    // 功能开关
    features: {
      memberSystem: true,
      orderSystem: true,
      paymentSystem: false,  // 开发时关闭真实支付
      realTimeUpdates: false
    }
  },

  // 生产环境配置
  production: {
    isDevelopment: false,
    isProduction: true,

    // 数据配置
    useRealData: true,   // 生产时只使用真实数据
    enableDemoProducts: false,
    enableRealProducts: true,

    // 媒体资源配置
    useLocalMedia: false,  // 生产时使用CDN
    useCDN: true,
    cdnBaseUrl: 'https://your-cdn-domain.com',

    // 调试配置
    enableDebugLog: false,
    showDemoWarning: false,

    // API配置
    apiBaseUrl: 'https://your-api-domain.com',

    // 功能开关
    features: {
      memberSystem: true,
      orderSystem: true,
      paymentSystem: true,   // 生产时启用真实支付
      realTimeUpdates: true
    }
  }
};

// 环境管理类
class EnvironmentManager {
  constructor() {
    // 默认开发环境，上线前修改为 'production'
    this.currentEnv = 'development';
  }

  // 获取当前环境配置
  getCurrentConfig() {
    return ENV_CONFIG[this.currentEnv];
  }

  // 切换到生产环境
  switchToProduction() {
    this.currentEnv = 'production';
    console.log('🚀 已切换到生产环境');
  }

  // 切换到开发环境
  switchToDevelopment() {
    this.currentEnv = 'development';
    console.log('🔧 已切换到开发环境');
  }

  // 是否为生产环境
  isProduction() {
    return this.currentEnv === 'production';
  }

  // 是否为开发环境
  isDevelopment() {
    return this.currentEnv === 'development';
  }

  // 获取媒体资源URL
  getMediaUrl(localPath) {
    const config = this.getCurrentConfig();

    if (config.useCDN && config.cdnBaseUrl) {
      // 生产环境：使用CDN
      return config.cdnBaseUrl + localPath;
    } else {
      // 开发环境：使用本地文件
      return localPath;
    }
  }

  // 获取API URL
  getApiUrl(endpoint) {
    const config = this.getCurrentConfig();
    return config.apiBaseUrl + endpoint;
  }

  // 检查功能是否启用
  isFeatureEnabled(featureName) {
    const config = this.getCurrentConfig();
    return config.features[featureName] || false;
  }
}

// 全局环境管理实例
const envManager = new EnvironmentManager();

module.exports = {
  EnvironmentManager,
  ENV_CONFIG,
  envManager
};