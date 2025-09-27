// pages/balance-detail/balance-detail.js
Page({
  data: {
    // 余额信息
    balanceInfo: {
      amount: '0.00',
      totalIncome: '0.00',
      totalExpense: '0.00'
    },

    // 筛选标签
    filterTabs: [
      { type: 'all', name: '全部' },
      { type: 'income', name: '收入' },
      { type: 'expense', name: '支出' },
      { type: 'recharge', name: '充值' },
      { type: 'withdraw', name: '提现' }
    ],

    // 当前筛选类型
    activeFilter: 'all',
    currentFilterName: '交易',

    // 明细列表
    detailList: [],
    allDetailList: [],

    // 分页相关
    hasMore: true,
    loading: false,
    page: 1,
    pageSize: 20
  },

  onLoad() {
    console.log('余额明细页面加载');
    wx.setNavigationBarTitle({ title: '余额明细' });
    this.loadData();
  },

  onShow() {
    this.loadData();
  },

  // 加载数据
  loadData() {
    this.loadBalanceInfo();
    this.loadDetailList();
  },

  // 加载余额信息
  loadBalanceInfo() {
    const balanceInfo = wx.getStorageSync('userBalance') || {
      amount: '168.50',
      totalIncome: '1568.50',
      totalExpense: '1400.00'
    };

    this.setData({ balanceInfo });
    console.log('余额信息加载完成:', balanceInfo);
  },

  // 加载明细列表
  loadDetailList() {
    // 模拟明细数据
    const mockDetails = this.generateMockDetails();

    this.setData({
      allDetailList: mockDetails,
      detailList: mockDetails,
      hasMore: false
    });

    this.applyFilter(this.data.activeFilter);
    console.log('明细列表加载完成，共', mockDetails.length, '条记录');
  },

  // 生成模拟明细数据
  generateMockDetails() {
    const details = [];
    const types = [
      {
        type: 'recharge',
        icon: '💰',
        title: '充值',
        description: '账户充值',
        status: 'success',
        statusText: '成功'
      },
      {
        type: 'withdraw',
        icon: '💳',
        title: '提现',
        description: '提现到银行卡',
        status: 'success',
        statusText: '成功'
      },
      {
        type: 'income',
        icon: '💸',
        title: '购买返现',
        description: '商品购买返现奖励',
        status: 'success',
        statusText: '已到账'
      },
      {
        type: 'expense',
        icon: '🛒',
        title: '商品购买',
        description: '购买商品消费',
        status: 'success',
        statusText: '已支付'
      },
      {
        type: 'income',
        icon: '🎁',
        title: '推荐奖励',
        description: '邀请好友奖励',
        status: 'success',
        statusText: '已到账'
      }
    ];

    // 生成30条记录
    for (let i = 0; i < 30; i++) {
      const typeIndex = Math.floor(Math.random() * types.length);
      const typeData = types[typeIndex];
      const amount = (Math.random() * 500 + 10).toFixed(2);
      const days = Math.floor(Math.random() * 30);

      const createTime = Date.now() - days * 24 * 60 * 60 * 1000;
      const timeText = this.formatTime(new Date(createTime));

      details.push({
        id: `detail_${i + 1}`,
        ...typeData,
        amount: amount,
        createTime: createTime,
        timeText: timeText
      });
    }

    // 按时间排序（最新的在前）
    return details.sort((a, b) => b.createTime - a.createTime);
  },

  // 筛选切换
  onFilterChange(e) {
    const type = e.currentTarget.dataset.type;
    console.log('切换筛选器:', type);

    this.setData({ activeFilter: type });
    this.applyFilter(type);
  },

  // 应用筛选
  applyFilter(type) {
    let filteredList = this.data.allDetailList;
    let filterName = '交易';

    if (type !== 'all') {
      filteredList = this.data.allDetailList.filter(item => item.type === type);
      const filterTab = this.data.filterTabs.find(tab => tab.type === type);
      filterName = filterTab ? filterTab.name : '交易';
    }

    this.setData({
      detailList: filteredList,
      currentFilterName: filterName
    });

    console.log('筛选结果:', type, filteredList.length, '条记录');
  },

  // 加载更多
  loadMore() {
    if (this.data.loading || !this.data.hasMore) return;

    console.log('加载更多明细');

    this.setData({ loading: true });

    // 模拟加载延迟
    setTimeout(() => {
      // 这里可以请求更多数据
      // 目前使用模拟数据，所以直接设置 hasMore 为 false
      this.setData({
        loading: false,
        hasMore: false
      });

      wx.showToast({
        title: '已加载全部记录',
        icon: 'none'
      });
    }, 1000);
  },

  // 格式化时间
  formatTime(date) {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (24 * 60 * 60 * 1000));

    if (days === 0) {
      return '今天 ' + this.formatTimeString(date);
    } else if (days === 1) {
      return '昨天 ' + this.formatTimeString(date);
    } else if (days < 7) {
      return days + '天前';
    } else {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    }
  },

  // 格式化时间字符串
  formatTimeString(date) {
    const hour = String(date.getHours()).padStart(2, '0');
    const minute = String(date.getMinutes()).padStart(2, '0');
    return `${hour}:${minute}`;
  },

  // 下拉刷新
  onPullDownRefresh() {
    console.log('下拉刷新余额明细');
    this.loadData();
    setTimeout(() => {
      wx.stopPullDownRefresh();
    }, 1000);
  },

  // 分享功能
  onShareAppMessage() {
    return {
      title: '查看我的余额明细',
      path: '/pages/balance-detail/balance-detail'
    };
  }
});