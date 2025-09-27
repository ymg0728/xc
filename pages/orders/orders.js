// pages/orders/orders.js
const app = getApp();

Page({
  data: {
    // 当前选中的状态
    currentStatus: 'all',
    currentStatusText: '',

    // 状态标签
    statusTabs: [
      { key: 'all', name: '全部', count: 0 },
      { key: 'pending_payment', name: '待付款', count: 2 },
      { key: 'pending_shipment', name: '待发货', count: 1 },
      { key: 'shipped', name: '待收货', count: 3 },
      { key: 'pending_review', name: '待评价', count: 1 },
      { key: 'completed', name: '已完成', count: 5 }
    ],

    // 所有订单数据
    orders: [],

    // 筛选后的订单
    filteredOrders: [],

    // 分页参数
    page: 1,
    pageSize: 10,
    hasMore: true,
    loading: false
  },

  onLoad(options) {
    console.log('订单页面加载', options);

    // 获取传入的状态参数
    const status = options.status || 'all';
    this.setData({ currentStatus: status });

    // 加载订单数据
    this.loadOrders();
  },

  onShow() {
    // 每次显示时刷新订单状态统计
    this.updateStatusCounts();
  },

  onPullDownRefresh() {
    this.setData({ page: 1, orders: [], hasMore: true });
    this.loadOrders().then(() => {
      wx.stopPullDownRefresh();
    });
  },

  onReachBottom() {
    if (this.data.hasMore && !this.data.loading) {
      this.setData({ page: this.data.page + 1 });
      this.loadOrders();
    }
  },

  // 加载订单数据
  async loadOrders() {
    if (this.data.loading) return;

    this.setData({ loading: true });

    try {
      // 模拟API请求获取订单数据
      const newOrders = await this.fetchOrders(this.data.page, this.data.pageSize);

      const orders = this.data.page === 1 ? newOrders : [...this.data.orders, ...newOrders];
      const hasMore = newOrders.length === this.data.pageSize;

      this.setData({
        orders,
        hasMore,
        loading: false
      }, () => {
        this.filterOrders();
        this.updateStatusCounts();
      });
    } catch (error) {
      console.error('加载订单失败:', error);
      wx.showToast({
        title: '加载失败',
        icon: 'none'
      });
      this.setData({ loading: false });
    }
  },

  // 模拟获取订单数据
  fetchOrders(page, pageSize) {
    return new Promise((resolve) => {
      setTimeout(() => {
        // 优先从本地存储获取用户真实订单
        const userOrders = wx.getStorageSync('userOrders') || [];
        let allOrders = [...userOrders];

        // 如果用户订单不足，补充模拟数据
        if (allOrders.length < 5) {
          const mockOrders = this.generateMockOrders();
          allOrders = [...allOrders, ...mockOrders];
        }

        const startIndex = (page - 1) * pageSize;
        const endIndex = startIndex + pageSize;
        const pageOrders = allOrders.slice(startIndex, endIndex);
        resolve(pageOrders);
      }, 300);
    });
  },

  // 生成模拟订单数据
  generateMockOrders() {
    const statuses = ['pending_payment', 'pending_shipment', 'shipped', 'pending_review', 'completed'];
    const statusTexts = {
      'pending_payment': '待付款',
      'pending_shipment': '待发货',
      'shipped': '待收货',
      'pending_review': '待评价',
      'completed': '已完成'
    };

    return Array.from({ length: 20 }, (_, index) => {
      const status = statuses[index % statuses.length];
      const orderNumber = `${Date.now()}${String(index + 1).padStart(3, '0')}`;

      return {
        id: index + 1,
        orderNumber,
        status,
        statusText: statusTexts[status],
        createTime: this.formatTime(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000),
        products: [
          {
            productId: 1,
            name: '智能手表 Pro',
            image: 'https://picsum.photos/300/300?random=1',
            spec: '黑色 | 42mm',
            price: 899,
            quantity: 1
          },
          {
            productId: 2,
            name: '无线耳机',
            image: 'https://picsum.photos/300/300?random=2',
            spec: '白色 | 标准版',
            price: 199,
            quantity: 2
          }
        ],
        productAmount: 1297,
        discountAmount: 65,
        shippingFee: 0,
        totalAmount: 1232
      };
    });
  },

  // 切换状态筛选
  onStatusChange(e) {
    const status = e.currentTarget.dataset.status;
    this.setData({ currentStatus: status }, () => {
      this.filterOrders();
    });
  },

  // 筛选订单
  filterOrders() {
    const { orders, currentStatus } = this.data;
    let filteredOrders = orders;
    let currentStatusText = '全部';

    if (currentStatus !== 'all') {
      filteredOrders = orders.filter(order => order.status === currentStatus);
      const statusTab = this.data.statusTabs.find(tab => tab.key === currentStatus);
      currentStatusText = statusTab ? statusTab.name : '';
    }

    this.setData({
      filteredOrders,
      currentStatusText
    });
  },

  // 更新状态统计
  updateStatusCounts() {
    const { orders } = this.data;
    const counts = {
      all: orders.length,
      pending_payment: 0,
      pending_shipment: 0,
      shipped: 0,
      pending_review: 0,
      completed: 0
    };

    orders.forEach(order => {
      if (counts.hasOwnProperty(order.status)) {
        counts[order.status]++;
      }
    });

    const statusTabs = this.data.statusTabs.map(tab => ({
      ...tab,
      count: counts[tab.key] || 0
    }));

    this.setData({ statusTabs });
  },

  // 支付订单
  payOrder(e) {
    const order = e.currentTarget.dataset.order;

    wx.showModal({
      title: '确认支付',
      content: `订单金额：¥${order.totalAmount}`,
      confirmText: '立即支付',
      success: (res) => {
        if (res.confirm) {
          wx.showLoading({ title: '支付中...' });

          // 模拟支付过程
          setTimeout(() => {
            wx.hideLoading();
            wx.showToast({
              title: '支付成功',
              icon: 'success'
            });

            // 更新订单状态
            this.updateOrderStatus(order.id, 'pending_shipment', '待发货');
          }, 1500);
        }
      }
    });
  },

  // 取消订单
  cancelOrder(e) {
    const order = e.currentTarget.dataset.order;

    wx.showModal({
      title: '确认取消',
      content: '确定要取消这个订单吗？',
      confirmText: '确认取消',
      confirmColor: '#ff4757',
      success: (res) => {
        if (res.confirm) {
          wx.showToast({
            title: '订单已取消',
            icon: 'success'
          });

          // 从列表中移除订单
          this.removeOrder(order.id);
        }
      }
    });
  },

  // 确认收货
  confirmReceive(e) {
    const order = e.currentTarget.dataset.order;

    wx.showModal({
      title: '确认收货',
      content: '请确认您已收到商品并验收无误',
      confirmText: '确认收货',
      success: (res) => {
        if (res.confirm) {
          wx.showToast({
            title: '收货成功',
            icon: 'success'
          });

          // 更新订单状态
          this.updateOrderStatus(order.id, 'pending_review', '待评价');
        }
      }
    });
  },

  // 查看物流
  viewLogistics(e) {
    const order = e.currentTarget.dataset.order;
    wx.showModal({
      title: '物流信息',
      content: `订单号: ${order.orderNumber}\n\n最新状态: 商品正在配送中\n预计今日送达`,
      showCancel: false
    });
  },

  // 评价订单
  reviewOrder(e) {
    const order = e.currentTarget.dataset.order;
    wx.navigateTo({
      url: `/pages/review/review?orderId=${order.id}`
    });
  },

  // 再次购买
  buyAgain(e) {
    const order = e.currentTarget.dataset.order;
    wx.showModal({
      title: '再次购买',
      content: '是否将商品加入购物车？',
      success: (res) => {
        if (res.confirm) {
          wx.showToast({
            title: '已加入购物车',
            icon: 'success'
          });
        }
      }
    });
  },

  // 联系客服
  contactService(e) {
    const order = e.currentTarget.dataset.order;
    wx.makePhoneCall({
      phoneNumber: '400-123-4567'
    });
  },

  // 申请退款
  applyRefund(e) {
    const order = e.currentTarget.dataset.order;
    wx.showToast({
      title: '退款申请功能开发中',
      icon: 'none'
    });
  },

  // 查看订单详情
  viewOrder(e) {
    const order = e.currentTarget.dataset.order;
    wx.navigateTo({
      url: `/pages/order-detail/order-detail?id=${order.id}`
    });
  },

  // 去逛逛
  goShopping() {
    wx.switchTab({
      url: '/pages/index/index'
    });
  },

  // 更新订单状态
  updateOrderStatus(orderId, newStatus, newStatusText) {
    const orders = this.data.orders.map(order => {
      if (order.id === orderId) {
        return { ...order, status: newStatus, statusText: newStatusText };
      }
      return order;
    });

    this.setData({ orders }, () => {
      this.filterOrders();
      this.updateStatusCounts();
    });
  },

  // 移除订单
  removeOrder(orderId) {
    const orders = this.data.orders.filter(order => order.id !== orderId);
    this.setData({ orders }, () => {
      this.filterOrders();
      this.updateStatusCounts();
    });
  },

  // 图片加载错误处理
  onImageError(e) {
    const { src } = e.currentTarget.dataset;
    console.error('商品图片加载失败:', src);
  },

  // 图片加载成功
  onImageLoad(e) {
    const { src } = e.currentTarget.dataset;
    console.log('商品图片加载成功:', src);
  },

  // 格式化时间
  formatTime(timestamp) {
    const date = new Date(timestamp);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');

    return `${year}-${month}-${day} ${hours}:${minutes}`;
  }
});