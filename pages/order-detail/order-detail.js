// pages/order-detail/order-detail.js
const app = getApp();

Page({
  data: {
    // 订单信息
    orderInfo: null,

    // 物流信息
    logisticsInfo: {
      company: '顺丰快递',
      trackingNumber: 'SF1234567890',
      latestTime: '2024-01-15 14:30',
      latestStatus: '快件已到达【北京朝阳分拨中心】'
    },

    // 支付弹窗相关
    showPaymentModal: false,
    selectedPaymentMethod: 'wechat',
    paymentMethods: [
      {
        id: 'wechat',
        name: '微信支付',
        desc: '推荐使用微信支付',
        icon: '💚'
      },
      {
        id: 'alipay',
        name: '支付宝',
        desc: '支持花呗、余额宝',
        icon: '🔷'
      },
      {
        id: 'balance',
        name: '余额支付',
        desc: '账户余额：¥128.50',
        icon: '💰'
      }
    ],

    // 加载状态
    loading: true
  },

  onLoad(options) {
    console.log('订单详情页面加载', options);

    // 获取订单ID
    const orderId = options.id || options.orderId;
    if (!orderId) {
      wx.showToast({
        title: '订单信息错误',
        icon: 'none'
      });
      setTimeout(() => {
        wx.navigateBack();
      }, 1500);
      return;
    }

    // 加载订单详情
    this.loadOrderDetail(orderId);
  },

  onShow() {
    // 每次显示时刷新订单状态
    if (this.data.orderInfo) {
      this.refreshOrderStatus();
    }
  },

  // 加载订单详情
  async loadOrderDetail(orderId) {
    wx.showLoading({ title: '加载中...' });

    try {
      // 模拟API调用
      const orderDetail = await this.fetchOrderDetail(orderId);

      this.setData({
        orderInfo: orderDetail,
        loading: false
      });

      // 设置页面标题
      wx.setNavigationBarTitle({
        title: `订单详情`
      });

    } catch (error) {
      console.error('加载订单详情失败:', error);
      wx.showToast({
        title: '加载失败',
        icon: 'none'
      });
      this.setData({ loading: false });
    } finally {
      wx.hideLoading();
    }
  },

  // 模拟获取订单详情
  fetchOrderDetail(orderId) {
    return new Promise((resolve) => {
      setTimeout(() => {
        const mockOrderDetail = {
          id: orderId,
          orderNumber: `ORD${Date.now()}`,
          status: 'pending_payment',
          statusText: '待付款',
          createTime: this.formatTime(Date.now() - 30 * 60 * 1000),
          payTime: null,
          shipTime: null,
          receiveTime: null,
          paymentMethod: '微信支付',

          // 收货地址
          address: {
            name: '张三',
            phone: '138****8888',
            detail: '北京市朝阳区望京街道望京SOHO T1 2008室'
          },

          // 商品列表
          products: [
            {
              productId: 1,
              name: '智能手表 Pro 运动版',
              image: 'https://picsum.photos/300/300?random=1',
              spec: '黑色 | 42mm | 运动表带',
              price: 899,
              originalPrice: 1299,
              quantity: 1,
              isReviewed: false
            },
            {
              productId: 2,
              name: '无线蓝牙耳机',
              image: 'https://picsum.photos/300/300?random=2',
              spec: '白色 | 标准版',
              price: 199,
              originalPrice: 299,
              quantity: 2,
              isReviewed: false
            }
          ],

          // 费用信息
          productAmount: 1297,
          discountAmount: 65,
          couponAmount: 30,
          shippingFee: 0,
          totalAmount: 1202
        };

        resolve(mockOrderDetail);
      }, 500);
    });
  },

  // 刷新订单状态
  async refreshOrderStatus() {
    try {
      const updatedOrder = await this.fetchOrderDetail(this.data.orderInfo.id);
      this.setData({
        orderInfo: updatedOrder
      });
    } catch (error) {
      console.error('刷新订单状态失败:', error);
    }
  },

  // 支付订单
  payOrder() {
    this.setData({ showPaymentModal: true });
  },

  // 显示支付弹窗
  hidePaymentModal() {
    this.setData({ showPaymentModal: false });
  },

  // 选择支付方式
  selectPaymentMethod(e) {
    const method = e.currentTarget.dataset.method;
    this.setData({ selectedPaymentMethod: method });
  },

  // 确认支付
  async confirmPayment() {
    const { selectedPaymentMethod, orderInfo } = this.data;

    wx.showLoading({ title: '支付中...' });

    try {
      // 模拟支付过程
      await this.processPayment(orderInfo.id, selectedPaymentMethod);

      wx.hideLoading();
      this.setData({ showPaymentModal: false });

      wx.showToast({
        title: '支付成功',
        icon: 'success'
      });

      // 更新订单状态
      setTimeout(() => {
        this.updateOrderStatus('pending_shipment', '待发货');
      }, 1500);

    } catch (error) {
      wx.hideLoading();
      wx.showToast({
        title: '支付失败',
        icon: 'none'
      });
    }
  },

  // 模拟支付处理
  processPayment(orderId, paymentMethod) {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (Math.random() > 0.1) { // 90% 成功率
          resolve({ success: true });
        } else {
          reject(new Error('支付失败'));
        }
      }, 2000);
    });
  },

  // 取消订单
  cancelOrder() {
    wx.showModal({
      title: '取消订单',
      content: '确定要取消这个订单吗？取消后无法恢复。',
      confirmText: '确认取消',
      confirmColor: '#ff4757',
      success: (res) => {
        if (res.confirm) {
          wx.showLoading({ title: '取消中...' });

          setTimeout(() => {
            wx.hideLoading();
            wx.showToast({
              title: '订单已取消',
              icon: 'success'
            });

            // 返回上一页
            setTimeout(() => {
              wx.navigateBack();
            }, 1500);
          }, 1000);
        }
      }
    });
  },

  // 确认收货
  confirmReceive() {
    wx.showModal({
      title: '确认收货',
      content: '请确认您已收到商品并验收无误，确认收货后款项将支付给商家。',
      confirmText: '确认收货',
      success: (res) => {
        if (res.confirm) {
          wx.showLoading({ title: '确认中...' });

          setTimeout(() => {
            wx.hideLoading();
            wx.showToast({
              title: '收货成功',
              icon: 'success'
            });

            this.updateOrderStatus('pending_review', '待评价');
          }, 1000);
        }
      }
    });
  },

  // 申请退款
  applyRefund() {
    wx.navigateTo({
      url: `/pages/refund-apply/refund-apply?orderId=${this.data.orderInfo.id}`
    });
  },

  // 申请售后服务
  applyAfterSaleService() {
    wx.navigateTo({
      url: `/pages/after-sale/after-sale?orderId=${this.data.orderInfo.id}`
    });
  },

  // 评价订单
  reviewOrder() {
    wx.navigateTo({
      url: `/pages/review/review?orderId=${this.data.orderInfo.id}`
    });
  },

  // 评价单个商品
  reviewProduct(e) {
    const product = e.currentTarget.dataset.product;
    wx.navigateTo({
      url: `/pages/review/review?orderId=${this.data.orderInfo.id}&productId=${product.productId}`
    });
  },

  // 再次购买
  buyAgain() {
    const { products } = this.data.orderInfo;

    wx.showModal({
      title: '再次购买',
      content: '是否将商品加入购物车？',
      success: (res) => {
        if (res.confirm) {
          // 添加到购物车逻辑
          products.forEach(product => {
            this.addProductToCart(product);
          });

          wx.showToast({
            title: '已加入购物车',
            icon: 'success'
          });
        }
      }
    });
  },

  // 添加商品到购物车
  addProductToCart(product) {
    try {
      const cart = wx.getStorageSync('cartItems') || [];
      const existingIndex = cart.findIndex(item => item.id === product.productId);

      if (existingIndex > -1) {
        cart[existingIndex].quantity += product.quantity;
      } else {
        cart.push({
          id: product.productId,
          name: product.name,
          image: product.image,
          price: product.price,
          quantity: product.quantity,
          selected: true,
          addTime: Date.now()
        });
      }

      wx.setStorageSync('cartItems', cart);
    } catch (error) {
      console.error('添加到购物车失败:', error);
    }
  },

  // 联系客服
  contactService() {
    wx.makePhoneCall({
      phoneNumber: '400-123-4567',
      fail: () => {
        // 如果拨号失败，显示客服信息
        wx.showModal({
          title: '客服热线',
          content: '客服电话：400-123-4567\n服务时间：9:00-18:00',
          showCancel: false
        });
      }
    });
  },

  // 查看完整物流信息
  viewFullLogistics() {
    wx.navigateTo({
      url: `/pages/logistics/logistics?trackingNumber=${this.data.logisticsInfo.trackingNumber}`
    });
  },

  // 跳转到商品详情
  goToProduct(e) {
    const productId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/product-detail/product-detail?id=${productId}`
    });
  },

  // 复制订单号
  copyOrderNumber() {
    wx.setClipboardData({
      data: this.data.orderInfo.orderNumber,
      success: () => {
        wx.showToast({
          title: '订单号已复制',
          icon: 'success'
        });
      }
    });
  },

  // 更新订单状态
  updateOrderStatus(newStatus, newStatusText) {
    const updatedOrderInfo = {
      ...this.data.orderInfo,
      status: newStatus,
      statusText: newStatusText
    };

    // 设置相应的时间戳
    const now = this.formatTime(Date.now());
    switch (newStatus) {
      case 'pending_shipment':
        updatedOrderInfo.payTime = now;
        break;
      case 'shipped':
        updatedOrderInfo.shipTime = now;
        break;
      case 'pending_review':
        updatedOrderInfo.receiveTime = now;
        break;
    }

    this.setData({
      orderInfo: updatedOrderInfo
    });
  },

  // 图片加载错误处理
  onImageError(e) {
    console.error('商品图片加载失败:', e.detail);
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