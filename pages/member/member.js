// pages/member/member.js
const app = getApp();

Page({
  data: {
    // 当前等级
    currentLevel: 'normal',

    // 当前会员配置
    currentMemberConfig: {},

    // 下一级会员配置
    nextLevel: null,

    // 进度相关
    currentPoints: 150,
    needPoints: 350,
    progressPercent: 30,

    // 完整会员等级配置
    memberLevels: [
      {
        level: 'normal',
        name: '普通会员',
        color: '#999999',
        discount: 1.0,
        discountText: '无折扣',
        privileges: ['基础服务', '客服支持'],
        minPoints: 0
      },
      {
        level: 'vip',
        name: 'VIP会员',
        color: '#FFD700',
        discount: 0.95,
        discountText: '9.5折',
        privileges: ['95折优惠', '专属客服', '优先发货', '生日礼品'],
        minPoints: 500
      },
      {
        level: 'premium',
        name: '高级会员',
        color: '#FF6B35',
        discount: 0.9,
        discountText: '9折',
        privileges: ['9折优惠', '专属客服', '优先发货', '生日礼品', '免费包邮', '专享活动'],
        minPoints: 1500
      },
      {
        level: 'supreme',
        name: '至尊会员',
        color: '#8A2BE2',
        discount: 0.85,
        discountText: '8.5折',
        privileges: ['85折优惠', '专属客服', '优先发货', '生日礼品', '免费包邮', '专享活动', '免费退换', '一对一服务'],
        minPoints: 3000
      }
    ],

    // 积分获取方式
    pointsMethods: [
      {
        key: 'shopping',
        name: '购物消费',
        desc: '每消费1元获得1积分',
        points: '1/元',
        icon: '🛒',
        color: '#007aff'
      },
      {
        key: 'signin',
        name: '每日签到',
        desc: '连续签到可获得额外奖励',
        points: '5-20',
        icon: '📅',
        color: '#34c759'
      },
      {
        key: 'review',
        name: '商品评价',
        desc: '对已购商品进行评价',
        points: '10',
        icon: '⭐',
        color: '#ff9500'
      },
      {
        key: 'share',
        name: '分享推荐',
        desc: '分享商品或邀请好友',
        points: '20',
        icon: '📤',
        color: '#ff3b30'
      }
    ],

    // 会员权益说明
    benefitsInfo: [
      {
        title: '折扣优惠',
        desc: '根据会员等级享受不同的商品折扣，等级越高折扣越多'
      },
      {
        title: '专属客服',
        desc: 'VIP及以上会员享有专属客服通道，快速解决问题'
      },
      {
        title: '优先权益',
        desc: '新品首发、限量商品、活动报名等享有优先权'
      },
      {
        title: '生日特权',
        desc: '生日月享受专属折扣和生日礼品'
      },
      {
        title: '积分奖励',
        desc: '购物、评价、签到等行为可获得积分，积分可兑换商品'
      }
    ]
  },

  onLoad() {
    console.log('会员等级页面加载');
    this.initMemberData();
  },

  onShow() {
    // 每次显示时刷新会员数据
    this.initMemberData();
  },

  // 初始化会员数据
  initMemberData() {
    const currentLevel = app.globalData.userLevel;
    const currentMemberConfig = app.getMemberConfig();

    // 获取下一等级信息
    const nextLevel = this.getNextLevel(currentLevel);

    // 计算进度
    const { needPoints, progressPercent } = this.calculateProgress(currentLevel, nextLevel);

    this.setData({
      currentLevel,
      currentMemberConfig,
      nextLevel,
      needPoints,
      progressPercent
    });
  },

  // 获取下一等级
  getNextLevel(currentLevel) {
    const levelOrder = ['normal', 'vip', 'premium', 'supreme'];
    const currentIndex = levelOrder.indexOf(currentLevel);

    if (currentIndex >= 0 && currentIndex < levelOrder.length - 1) {
      const nextLevelKey = levelOrder[currentIndex + 1];
      return this.data.memberLevels.find(level => level.level === nextLevelKey);
    }

    return null; // 已经是最高等级
  },

  // 计算升级进度
  calculateProgress(currentLevel, nextLevel) {
    if (!nextLevel) {
      return { needPoints: 0, progressPercent: 100 };
    }

    const currentPoints = this.data.currentPoints;
    const currentLevelConfig = this.data.memberLevels.find(level => level.level === currentLevel);
    const currentMinPoints = currentLevelConfig ? currentLevelConfig.minPoints : 0;

    const needTotalPoints = nextLevel.minPoints - currentMinPoints;
    const earnedPoints = currentPoints - currentMinPoints;
    const needPoints = nextLevel.minPoints - currentPoints;

    const progressPercent = Math.max(0, Math.min(100, (earnedPoints / needTotalPoints) * 100));

    return { needPoints: Math.max(0, needPoints), progressPercent };
  },

  // 升级会员等级
  onUpgradeLevel(e) {
    const targetLevel = e.currentTarget.dataset.level;
    const targetLevelConfig = this.data.memberLevels.find(level => level.level === targetLevel);

    if (!targetLevelConfig) return;

    // 显示升级确认对话框
    wx.showModal({
      title: `升级到${targetLevelConfig.name}`,
      content: `确认升级到${targetLevelConfig.name}吗？升级后将享受以下特权：\n${targetLevelConfig.privileges.slice(0, 3).join('\n')}${targetLevelConfig.privileges.length > 3 ? '\n...' : ''}`,
      confirmText: '立即升级',
      confirmColor: targetLevelConfig.color,
      success: (res) => {
        if (res.confirm) {
          this.performUpgrade(targetLevel);
        }
      }
    });
  },

  // 执行升级
  performUpgrade(targetLevel) {
    wx.showLoading({ title: '升级中...' });

    // 模拟API调用
    setTimeout(() => {
      wx.hideLoading();

      // 更新应用全局状态
      app.updateUserLevel(targetLevel);

      // 刷新页面数据
      this.initMemberData();

      // 显示升级成功动画
      this.showUpgradeSuccess(targetLevel);
    }, 1500);
  },

  // 显示升级成功
  showUpgradeSuccess(targetLevel) {
    const targetLevelConfig = this.data.memberLevels.find(level => level.level === targetLevel);

    wx.showModal({
      title: '🎉 升级成功！',
      content: `恭喜您成为${targetLevelConfig.name}！\n现在您可以享受更多专属特权。`,
      showCancel: false,
      confirmText: '查看特权',
      confirmColor: targetLevelConfig.color
    });
  },

  // 页面分享
  onShareAppMessage() {
    const currentMemberConfig = this.data.currentMemberConfig;
    return {
      title: `我已经是${currentMemberConfig.name}了！快来加入我们的会员体系吧！`,
      path: '/pages/member/member'
    };
  }
});