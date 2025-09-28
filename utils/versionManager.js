// 版本管理系统 - 微信小程序专用
class VersionManager {
  constructor() {
    this.currentVersion = '1.0.0'; // 当前版本
    this.versionKey = 'app_version';
    this.upgradeKey = 'pending_upgrade';
    this.backupKey = 'version_backup';

    // 版本升级历史记录
    this.upgradeHistory = [];

    console.log('🔄 版本管理系统初始化');
  }

  // 版本号比较 (语义化版本 major.minor.patch)
  compareVersions(version1, version2) {
    const v1 = version1.split('.').map(Number);
    const v2 = version2.split('.').map(Number);

    for (let i = 0; i < 3; i++) {
      if (v1[i] > v2[i]) return 1;
      if (v1[i] < v2[i]) return -1;
    }
    return 0;
  }

  // 获取当前版本
  getCurrentVersion() {
    try {
      const storedVersion = wx.getStorageSync(this.versionKey);
      return storedVersion || this.currentVersion;
    } catch (error) {
      console.error('获取版本信息失败:', error);
      return this.currentVersion;
    }
  }

  // 检查是否需要升级
  async checkForUpdates() {
    try {
      const current = this.getCurrentVersion();
      const latest = await this.getLatestVersion();

      const needsUpdate = this.compareVersions(latest, current) > 0;

      if (needsUpdate) {
        console.log(`🆕 发现新版本: ${current} -> ${latest}`);
        return {
          needsUpdate: true,
          currentVersion: current,
          latestVersion: latest,
          updateInfo: await this.getUpdateInfo(latest)
        };
      }

      return {
        needsUpdate: false,
        currentVersion: current,
        latestVersion: latest
      };
    } catch (error) {
      console.error('检查更新失败:', error);
      return { needsUpdate: false, error: error.message };
    }
  }

  // 获取最新版本信息 (模拟API调用)
  async getLatestVersion() {
    return new Promise((resolve) => {
      // 模拟版本检查API
      setTimeout(() => {
        // 在实际应用中，这里应该调用服务器API
        resolve('1.1.0');
      }, 500);
    });
  }

  // 获取更新信息
  async getUpdateInfo(version) {
    const updateInfoMap = {
      '1.1.0': {
        title: '重大功能更新',
        description: '修复前后台数据连接问题，新增实时同步功能',
        features: [
          '🔗 修复前后台数据断开连接问题',
          '🛒 修复购物车数据丢失Bug',
          '⚡ 新增实时数据同步功能',
          '🎨 优化用户界面体验',
          '🛡️ 加强数据安全防护'
        ],
        isForced: true, // 是否强制升级
        migrationRequired: true, // 是否需要数据迁移
        downloadUrl: null // 小程序自动更新
      },
      '1.0.1': {
        title: '问题修复',
        description: 'Bug修复和性能优化',
        features: [
          '🐛 修复已知问题',
          '⚡ 性能优化'
        ],
        isForced: false,
        migrationRequired: false,
        downloadUrl: null
      }
    };

    return updateInfoMap[version] || {
      title: '版本更新',
      description: '包含bug修复和功能改进',
      features: ['📝 功能改进和bug修复'],
      isForced: false,
      migrationRequired: false,
      downloadUrl: null
    };
  }

  // 执行升级前的数据备份
  async backupCurrentData() {
    try {
      console.log('📦 开始备份当前数据...');

      const backupData = {
        version: this.getCurrentVersion(),
        timestamp: Date.now(),
        userData: {
          userInfo: wx.getStorageSync('userInfo') || {},
          shoppingCart: wx.getStorageSync('shoppingCart') || [],
          orderHistory: wx.getStorageSync('orderHistory') || [],
          favorites: wx.getStorageSync('favorites') || [],
          addresses: wx.getStorageSync('addresses') || [],
          memberInfo: wx.getStorageSync('memberInfo') || {}
        },
        appSettings: {
          language: wx.getStorageSync('language') || 'zh-CN',
          theme: wx.getStorageSync('theme') || 'default',
          notifications: wx.getStorageSync('notifications') || true
        }
      };

      wx.setStorageSync(this.backupKey, backupData);
      console.log('✅ 数据备份完成');
      return true;
    } catch (error) {
      console.error('❌ 数据备份失败:', error);
      return false;
    }
  }

  // 数据迁移处理
  async performDataMigration(fromVersion, toVersion) {
    try {
      console.log(`🔄 执行数据迁移: ${fromVersion} -> ${toVersion}`);

      // 根据版本执行不同的迁移策略
      if (this.compareVersions(toVersion, '1.1.0') >= 0) {
        await this.migrateToV11();
      }

      console.log('✅ 数据迁移完成');
      return true;
    } catch (error) {
      console.error('❌ 数据迁移失败:', error);
      return false;
    }
  }

  // 迁移到1.1.0版本的数据处理
  async migrateToV11() {
    // 修复购物车数据结构
    const cart = wx.getStorageSync('shoppingCart') || [];
    const fixedCart = cart.map(item => {
      if (!item.productId) {
        // 为旧版本购物车数据添加缺失字段
        return {
          productId: `product_${Date.now()}`,
          name: '待同步商品',
          price: 0,
          image: '/images/placeholder.png',
          quantity: item.quantity || 1,
          addTime: item.addTime || Date.now()
        };
      }
      return item;
    });

    wx.setStorageSync('shoppingCart', fixedCart);
    console.log('🛒 购物车数据结构已修复');

    // 初始化API配置
    wx.setStorageSync('apiConfig', {
      baseURL: 'http://localhost:3000/api',
      timeout: 10000,
      retryCount: 3
    });
    console.log('🔗 API配置已初始化');
  }

  // 执行版本升级
  async performUpgrade(updateInfo) {
    try {
      console.log('🚀 开始执行版本升级...');

      // 显示升级进度
      wx.showLoading({
        title: '升级中...',
        mask: true
      });

      const currentVersion = this.getCurrentVersion();
      const targetVersion = updateInfo.latestVersion;

      // 1. 备份当前数据
      const backupSuccess = await this.backupCurrentData();
      if (!backupSuccess) {
        throw new Error('数据备份失败');
      }

      // 2. 执行数据迁移 (如果需要)
      if (updateInfo.updateInfo.migrationRequired) {
        const migrationSuccess = await this.performDataMigration(currentVersion, targetVersion);
        if (!migrationSuccess) {
          throw new Error('数据迁移失败');
        }
      }

      // 3. 更新版本号
      wx.setStorageSync(this.versionKey, targetVersion);

      // 4. 记录升级历史
      const upgradeRecord = {
        fromVersion: currentVersion,
        toVersion: targetVersion,
        timestamp: Date.now(),
        features: updateInfo.updateInfo.features,
        success: true
      };

      const history = wx.getStorageSync('upgradeHistory') || [];
      history.push(upgradeRecord);
      wx.setStorageSync('upgradeHistory', history);

      wx.hideLoading();

      // 显示升级成功信息
      wx.showModal({
        title: '升级完成',
        content: `恭喜！已成功升级到版本 ${targetVersion}\\n\\n${updateInfo.updateInfo.features.join('\\n')}`,
        showCancel: false,
        confirmText: '立即体验',
        success: (res) => {
          if (res.confirm) {
            // 重启应用或刷新页面
            wx.reLaunch({
              url: '/pages/index/index'
            });
          }
        }
      });

      console.log('✅ 版本升级完成');
      return true;

    } catch (error) {
      wx.hideLoading();
      console.error('❌ 版本升级失败:', error);

      // 尝试回滚
      await this.rollbackUpgrade();

      wx.showModal({
        title: '升级失败',
        content: `升级过程中发生错误：${error.message}\\n\\n已自动回滚到之前版本。`,
        showCancel: false
      });

      return false;
    }
  }

  // 回滚升级
  async rollbackUpgrade() {
    try {
      console.log('🔄 开始回滚升级...');

      const backupData = wx.getStorageSync(this.backupKey);
      if (!backupData) {
        throw new Error('未找到备份数据');
      }

      // 恢复版本号
      wx.setStorageSync(this.versionKey, backupData.version);

      // 恢复用户数据
      Object.keys(backupData.userData).forEach(key => {
        wx.setStorageSync(key, backupData.userData[key]);
      });

      // 恢复应用设置
      Object.keys(backupData.appSettings).forEach(key => {
        wx.setStorageSync(key, backupData.appSettings[key]);
      });

      console.log('✅ 回滚完成');
      return true;
    } catch (error) {
      console.error('❌ 回滚失败:', error);
      return false;
    }
  }

  // 检查并提示升级
  async checkAndPromptUpgrade() {
    const updateInfo = await this.checkForUpdates();

    if (!updateInfo.needsUpdate) {
      return false;
    }

    const info = updateInfo.updateInfo;

    // 如果是强制升级
    if (info.isForced) {
      wx.showModal({
        title: info.title,
        content: `发现重要更新，需要立即升级：\\n\\n${info.description}\\n\\n${info.features.join('\\n')}`,
        showCancel: false,
        confirmText: '立即升级',
        success: (res) => {
          if (res.confirm) {
            this.performUpgrade(updateInfo);
          }
        }
      });
    } else {
      // 可选升级
      wx.showModal({
        title: info.title,
        content: `发现新版本更新：\\n\\n${info.description}\\n\\n${info.features.join('\\n')}\\n\\n是否立即升级？`,
        confirmText: '立即升级',
        cancelText: '稍后提醒',
        success: (res) => {
          if (res.confirm) {
            this.performUpgrade(updateInfo);
          } else {
            // 设置稍后提醒
            wx.setStorageSync('postponeUpgrade', {
              version: updateInfo.latestVersion,
              timestamp: Date.now()
            });
          }
        }
      });
    }

    return true;
  }

  // 获取升级历史
  getUpgradeHistory() {
    return wx.getStorageSync('upgradeHistory') || [];
  }

  // 清理旧的备份数据 (保留最近3个版本)
  cleanupOldBackups() {
    try {
      const history = this.getUpgradeHistory();
      if (history.length > 3) {
        const toKeep = history.slice(-3);
        wx.setStorageSync('upgradeHistory', toKeep);
        console.log('🧹 清理旧版本备份数据');
      }
    } catch (error) {
      console.error('清理备份数据失败:', error);
    }
  }
}

// 创建全局版本管理器实例
const versionManager = new VersionManager();

module.exports = versionManager;