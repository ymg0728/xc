// pages/member-upgrade/member-upgrade.js
const app = getApp();

Page({
  data: {
    currentLevel: 'normal',
    currentConfig: {},
    upgradeProgress: {},
    allLevels: []
  },

  onLoad() {
    this.loadMemberData();
  },

  onShow() {
    // 每次显示时刷新数据，以防用户在其他页面有新的购买行为
    this.loadMemberData();
  },

  // 加载会员数据
  loadMemberData() {
    const currentLevel = app.globalData.userLevel || 'normal';
    const currentConfig = app.getMemberConfig();
    const upgradeProgress = app.getUpgradeProgress();

    // 获取所有等级信息
    const allLevels = [
      app.getMemberConfig('normal'),
      app.getMemberConfig('vip'),
      app.getMemberConfig('premium'),
      app.getMemberConfig('supreme')
    ];

    console.log('会员升级页数据:', {
      currentLevel,
      currentConfig,
      upgradeProgress,
      allLevels
    });

    this.setData({
      currentLevel,
      currentConfig,
      upgradeProgress,
      allLevels
    });
  },

  // 执行升级
  performUpgrade() {
    const { upgradeProgress } = this.data;

    if (!upgradeProgress.canUpgrade) {
      wx.showToast({
        title: '暂不满足升级条件',
        icon: 'none'
      });
      return;
    }

    wx.showModal({
      title: '确认升级',
      content: `确定要升级到 ${upgradeProgress.nextLevelName} 吗？`,
      success: (res) => {
        if (res.confirm) {
          // 执行升级操作
          app.updateUserLevel(upgradeProgress.nextLevel);

          wx.showToast({
            title: '升级成功！',
            icon: 'success'
          });

          // 刷新数据
          setTimeout(() => {
            this.loadMemberData();
          }, 1000);
        }
      }
    });
  },

  // 去购物
  goShopping() {
    wx.switchTab({
      url: '/pages/index/index'
    });
  },

  // 查看积分记录
  viewPointsHistory() {
    wx.showModal({
      title: '积分记录',
      content: '积分记录功能正在开发中',
      showCancel: false
    });
  },

  // 分享页面
  onShareAppMessage() {
    return {
      title: '查看我的会员等级',
      path: '/pages/member-upgrade/member-upgrade'
    };
  }
});