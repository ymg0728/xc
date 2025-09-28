// pages/points-history/points-history.js
const app = getApp();

Page({
  data: {
    // 当前积分余额
    currentPoints: 0,

    // 积分历史记录
    pointsHistory: [],
    filteredHistory: [],

    // 筛选条件
    filterType: 'all', // all, earn, spend
    filterPeriod: 'all', // all, today, week, month

    // 统计数据
    totalEarned: 0,
    totalSpent: 0,
    todayEarned: 0,

    // 分页
    pageSize: 20,
    currentPage: 1,
    hasMore: true,

    // 积分类型映射
    typeMap: {
      'signin': { name: '签到奖励', icon: '📅', color: '#4CAF50' },
      'shopping': { name: '购物返积分', icon: '🛒', color: '#2196F3' },
      'review': { name: '评价奖励', icon: '⭐', color: '#FF9800' },
      'share': { name: '分享奖励', icon: '📤', color: '#9C27B0' },
      'invite': { name: '邀请奖励', icon: '👥', color: '#E91E63' },
      'redeem': { name: '积分兑换', icon: '🎁', color: '#F44336' },
      'expire': { name: '积分过期', icon: '⏰', color: '#757575' },
      'admin': { name: '管理员调整', icon: '⚙️', color: '#607D8B' }
    }
  },

  onLoad() {
    wx.setNavigationBarTitle({ title: '积分明细' });
    this.loadPointsData();
  },

  onShow() {
    // 每次显示时刷新数据
    this.loadPointsData();
  },

  // 加载积分数据
  loadPointsData() {
    try {
      // 获取用户当前积分
      const userInfo = app.globalData.userInfo || {};
      const currentPoints = userInfo.points || 0;

      // 获取积分历史记录
      const pointsHistory = wx.getStorageSync('pointsHistory') || [];

      // 计算统计数据
      const stats = this.calculateStats(pointsHistory);

      this.setData({
        currentPoints,
        pointsHistory,
        totalEarned: stats.totalEarned,
        totalSpent: stats.totalSpent,
        todayEarned: stats.todayEarned
      });

      // 应用筛选
      this.applyFilters();
    } catch (error) {
      console.error('加载积分数据失败:', error);
      wx.showToast({
        title: '数据加载失败',
        icon: 'none'
      });
    }
  },

  // 计算统计数据
  calculateStats(history) {
    const today = new Date().toDateString();
    let totalEarned = 0;
    let totalSpent = 0;
    let todayEarned = 0;

    history.forEach(record => {
      const recordDate = new Date(record.time).toDateString();

      if (record.points > 0) {
        totalEarned += record.points;
        if (recordDate === today) {
          todayEarned += record.points;
        }
      } else {
        totalSpent += Math.abs(record.points);
      }
    });

    return { totalEarned, totalSpent, todayEarned };
  },

  // 切换筛选类型
  onFilterTypeChange(e) {
    const filterType = e.currentTarget.dataset.type;
    this.setData({
      filterType,
      currentPage: 1
    });
    this.applyFilters();
  },

  // 切换筛选时间
  onFilterPeriodChange(e) {
    const filterPeriod = e.detail.value;
    this.setData({
      filterPeriod,
      currentPage: 1
    });
    this.applyFilters();
  },

  // 应用筛选条件
  applyFilters() {
    let filtered = [...this.data.pointsHistory];

    // 按类型筛选
    if (this.data.filterType === 'earn') {
      filtered = filtered.filter(record => record.points > 0);
    } else if (this.data.filterType === 'spend') {
      filtered = filtered.filter(record => record.points < 0);
    }

    // 按时间筛选
    const now = new Date();
    if (this.data.filterPeriod !== 'all') {
      filtered = filtered.filter(record => {
        const recordTime = new Date(record.time);

        switch (this.data.filterPeriod) {
          case 'today':
            return recordTime.toDateString() === now.toDateString();
          case 'week':
            const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
            return recordTime >= weekAgo;
          case 'month':
            const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
            return recordTime >= monthAgo;
          default:
            return true;
        }
      });
    }

    this.setData({
      filteredHistory: filtered,
      hasMore: filtered.length > this.data.pageSize
    });
  },

  // 加载更多数据
  loadMore() {
    if (!this.data.hasMore) return;

    const nextPage = this.data.currentPage + 1;
    const hasMore = this.data.filteredHistory.length > nextPage * this.data.pageSize;

    this.setData({
      currentPage: nextPage,
      hasMore
    });
  },

  // 格式化时间
  formatTime(timeStr) {
    const time = new Date(timeStr);
    const now = new Date();
    const diff = now.getTime() - time.getTime();
    const days = Math.floor(diff / (24 * 60 * 60 * 1000));

    if (days === 0) {
      return time.toLocaleTimeString('zh-CN', {
        hour: '2-digit',
        minute: '2-digit'
      });
    } else if (days === 1) {
      return '昨天 ' + time.toLocaleTimeString('zh-CN', {
        hour: '2-digit',
        minute: '2-digit'
      });
    } else if (days < 7) {
      return `${days}天前`;
    } else {
      return time.toLocaleDateString('zh-CN');
    }
  },

  // 格式化积分变化
  formatPointsChange(points) {
    if (points > 0) {
      return `+${points}`;
    } else {
      return `${points}`;
    }
  },

  // 获取记录显示的数据
  getDisplayedRecords() {
    const start = 0;
    const end = this.data.currentPage * this.data.pageSize;
    return this.data.filteredHistory.slice(start, end);
  },

  // 查看积分兑换商城
  goToPointsMall() {
    wx.navigateTo({
      url: '/pages/points-mall/points-mall'
    });
  },

  // 查看积分获取攻略
  showPointsGuide() {
    const guide = [
      '📅 每日签到：5-20积分',
      '🛒 购物消费：每1元获得1积分',
      '⭐ 商品评价：每次10积分',
      '📤 分享商品：每次20积分',
      '👥 邀请好友：每成功邀请50积分',
      '',
      '💡 小贴士：',
      '• 连续签到有额外奖励',
      '• 会员等级越高积分翻倍越多',
      '• 积分可兑换商品和优惠券'
    ].join('\n');

    wx.showModal({
      title: '📖 积分获取攻略',
      content: guide,
      showCancel: false,
      confirmText: '我知道了'
    });
  },

  // 刷新数据
  onRefresh() {
    this.loadPointsData();
    wx.showToast({
      title: '刷新成功',
      icon: 'success'
    });
  },

  // 分享功能
  onShareAppMessage() {
    return {
      title: `我已经积累了${this.data.currentPoints}积分！快来一起赚积分吧`,
      path: '/pages/signin/signin'
    };
  }
});