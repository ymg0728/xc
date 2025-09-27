// pages/coupon/coupon.js
const app = getApp();

Page({
  data: {
    // 当前选中的标签
    currentTab: 'all',
    currentTabText: '',

    // 优惠券分类标签
    couponTabs: [
      { key: 'all', name: '全部', count: 0 },
      { key: 'available', name: '可用', count: 0 },
      { key: 'used', name: '已使用', count: 0 },
      { key: 'expired', name: '已过期', count: 0 }
    ],

    // 所有优惠券
    coupons: [],

    // 筛选后的优惠券
    filteredCoupons: [],

    // 统计数据
    availableCoupons: 0,
    expiredCoupons: 0,

    // 加载状态
    loading: false,

    // 领券中心相关
    showCouponModal: false,
    availableToReceive: []
  },

  onLoad() {
    console.log('优惠券页面加载');
    this.loadCoupons();
    this.loadAvailableCoupons();
  },

  onShow() {
    // 每次显示时刷新数据
    this.loadCoupons();
    this.updateTabCounts();
  },

  onPullDownRefresh() {
    this.loadCoupons().then(() => {
      wx.stopPullDownRefresh();
    });
  },

  // 加载用户优惠券
  async loadCoupons() {
    this.setData({ loading: true });

    try {
      // 从本地存储获取用户优惠券
      const userCoupons = wx.getStorageSync('userCoupons') || [];

      // 如果没有优惠券，生成一些模拟数据
      let coupons = userCoupons;
      if (coupons.length === 0) {
        coupons = this.generateMockCoupons();
        wx.setStorageSync('userCoupons', coupons);
      }

      // 更新过期状态
      coupons = this.updateCouponStatus(coupons);

      this.setData({
        coupons,
        loading: false
      }, () => {
        this.filterCoupons();
        this.updateTabCounts();
        this.updateStatistics();
      });

    } catch (error) {
      console.error('加载优惠券失败:', error);
      wx.showToast({
        title: '加载失败',
        icon: 'none'
      });
      this.setData({ loading: false });
    }
  },

  // 生成模拟优惠券数据
  generateMockCoupons() {
    const now = Date.now();
    const oneDay = 24 * 60 * 60 * 1000;

    return [
      {
        id: 1,
        name: '新用户专享券',
        description: '仅限新用户首次购买使用',
        amount: 20,
        minAmount: 99,
        status: 'available',
        expireTime: this.formatTime(now + 7 * oneDay),
        receiveTime: this.formatTime(now - oneDay),
        type: 'discount'
      },
      {
        id: 2,
        name: '会员专属优惠券',
        description: '会员等级越高，优惠越多',
        amount: 50,
        minAmount: 199,
        status: 'available',
        expireTime: this.formatTime(now + 15 * oneDay),
        receiveTime: this.formatTime(now - 2 * oneDay),
        type: 'discount'
      },
      {
        id: 3,
        name: '满减优惠券',
        description: '购物满额立减，优惠多多',
        amount: 100,
        minAmount: 399,
        status: 'available',
        expireTime: this.formatTime(now + 10 * oneDay),
        receiveTime: this.formatTime(now - 3 * oneDay),
        type: 'discount'
      },
      {
        id: 4,
        name: '生日特惠券',
        description: '生日月专享优惠券',
        amount: 30,
        minAmount: 149,
        status: 'used',
        expireTime: this.formatTime(now + 5 * oneDay),
        receiveTime: this.formatTime(now - 10 * oneDay),
        useTime: this.formatTime(now - 5 * oneDay),
        type: 'discount'
      },
      {
        id: 5,
        name: '过期优惠券',
        description: '已过期的优惠券示例',
        amount: 15,
        minAmount: 89,
        status: 'expired',
        expireTime: this.formatTime(now - oneDay),
        receiveTime: this.formatTime(now - 20 * oneDay),
        type: 'discount'
      }
    ];
  },

  // 加载可领取的优惠券
  loadAvailableCoupons() {
    const now = Date.now();
    const oneDay = 24 * 60 * 60 * 1000;

    const availableToReceive = [
      {
        id: 101,
        name: '春季特惠券',
        description: '春季大促，全场通用',
        amount: 25,
        minAmount: 128,
        validityDays: 7,
        type: 'discount'
      },
      {
        id: 102,
        name: '限时满减券',
        description: '限时抢购，数量有限',
        amount: 80,
        minAmount: 299,
        validityDays: 3,
        type: 'discount'
      },
      {
        id: 103,
        name: '免运费券',
        description: '全场包邮，省心购物',
        amount: 10,
        minAmount: 0,
        validityDays: 30,
        type: 'shipping'
      },
      {
        id: 104,
        name: '超值大礼包',
        description: '购物返现，优惠翻倍',
        amount: 200,
        minAmount: 599,
        validityDays: 15,
        type: 'cashback'
      }
    ];

    this.setData({ availableToReceive });
  },

  // 更新优惠券状态
  updateCouponStatus(coupons) {
    const now = Date.now();

    return coupons.map(coupon => {
      const expireTime = new Date(coupon.expireTime).getTime();

      if (coupon.status === 'available' && expireTime < now) {
        return { ...coupon, status: 'expired' };
      }

      return coupon;
    });
  },

  // 切换标签
  onTabChange(e) {
    const tab = e.currentTarget.dataset.tab;
    this.setData({ currentTab: tab }, () => {
      this.filterCoupons();
    });
  },

  // 筛选优惠券
  filterCoupons() {
    const { coupons, currentTab } = this.data;
    let filteredCoupons = coupons;
    let currentTabText = '全部';

    if (currentTab !== 'all') {
      filteredCoupons = coupons.filter(coupon => coupon.status === currentTab);
      const tab = this.data.couponTabs.find(t => t.key === currentTab);
      currentTabText = tab ? tab.name : '';
    }

    this.setData({
      filteredCoupons,
      currentTabText
    });
  },

  // 更新标签统计
  updateTabCounts() {
    const { coupons } = this.data;

    const counts = {
      all: coupons.length,
      available: coupons.filter(c => c.status === 'available').length,
      used: coupons.filter(c => c.status === 'used').length,
      expired: coupons.filter(c => c.status === 'expired').length
    };

    const couponTabs = this.data.couponTabs.map(tab => ({
      ...tab,
      count: counts[tab.key] || 0
    }));

    this.setData({ couponTabs });
  },

  // 更新统计数据
  updateStatistics() {
    const { coupons } = this.data;

    const availableCoupons = coupons.filter(c => c.status === 'available').length;
    const expiredCoupons = coupons.filter(c => c.status === 'expired').length;

    this.setData({
      availableCoupons,
      expiredCoupons
    });
  },

  // 使用优惠券
  useCoupon(e) {
    const coupon = e.currentTarget.dataset.coupon;

    wx.showModal({
      title: '使用优惠券',
      content: `确定要使用 ${coupon.name} 吗？\n优惠金额：¥${coupon.amount}\n使用条件：满${coupon.minAmount}元可用`,
      confirmText: '立即使用',
      success: (res) => {
        if (res.confirm) {
          // 跳转到商城首页使用优惠券
          wx.setStorageSync('selectedCoupon', coupon);
          wx.switchTab({
            url: '/pages/index/index',
            success: () => {
              wx.showToast({
                title: '优惠券已选中',
                icon: 'success'
              });
            }
          });
        }
      }
    });
  },

  // 显示领券中心
  showCouponCenter() {
    this.setData({ showCouponModal: true });
  },

  // 隐藏领券中心
  hideCouponModal() {
    this.setData({ showCouponModal: false });
  },

  // 领取优惠券
  receiveCoupon(e) {
    const coupon = e.currentTarget.dataset.coupon;

    wx.showLoading({ title: '领取中...' });

    // 模拟领取过程
    setTimeout(() => {
      wx.hideLoading();

      // 创建新的优惠券
      const now = Date.now();
      const validityDays = coupon.validityDays;
      const expireTime = now + validityDays * 24 * 60 * 60 * 1000;

      const newCoupon = {
        ...coupon,
        id: Date.now(),
        status: 'available',
        expireTime: this.formatTime(expireTime),
        receiveTime: this.formatTime(now)
      };

      // 添加到用户优惠券
      const userCoupons = wx.getStorageSync('userCoupons') || [];
      userCoupons.unshift(newCoupon);
      wx.setStorageSync('userCoupons', userCoupons);

      // 从可领取列表中移除
      const availableToReceive = this.data.availableToReceive.filter(c => c.id !== coupon.id);

      this.setData({ availableToReceive });

      wx.showToast({
        title: '领取成功！',
        icon: 'success'
      });

      // 刷新优惠券列表
      this.loadCoupons();

    }, 1000);
  },

  // 去领取优惠券
  getCoupons() {
    this.showCouponCenter();
  },

  // 格式化时间
  formatTime(timestamp) {
    const date = new Date(timestamp);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  },

  // 分享优惠券
  onShareAppMessage() {
    return {
      title: '精选优惠券，限时抢购！',
      path: '/pages/coupon/coupon'
    };
  }
});