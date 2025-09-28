// pages/checkout/checkout.js
const app = getApp();

Page({
  data: {
    // 商品信息
    checkoutItems: [],

    // 地址信息
    selectedAddress: null,
    addresses: [],

    // 订单统计
    totalCount: 0,
    totalPrice: 0,
    totalOriginalPrice: 0,
    totalSavings: 0,
    shippingFee: 0,
    finalPrice: 0,

    // 会员信息
    memberConfig: {},
    userInfo: {},

    // 支付方式
    paymentMethods: [
      { id: 'wechat', name: '微信支付', icon: '💳', selected: true },
      { id: 'balance', name: '余额支付', icon: '💰', selected: false }
    ],
    selectedPayment: 'wechat',

    // 订单备注
    remark: '',

    // 优惠券
    availableCoupons: [],
    selectedCoupon: null,
    couponDiscount: 0,

    // 页面状态
    loading: false,
    submitting: false,

    // 免费包邮金额
    freeShippingAmount: 99
  },

  onLoad() {
    wx.setNavigationBarTitle({ title: '确认订单' });

    // 获取购物车传递的商品数据
    this.loadCheckoutItems();

    // 加载用户地址
    this.loadAddresses();

    // 获取会员配置
    this.getMemberConfig();

    // 获取用户信息
    this.getUserInfo();

    // 获取可用优惠券
    this.loadAvailableCoupons();
  },

  // 加载结算商品
  loadCheckoutItems() {
    try {
      const checkoutItems = wx.getStorageSync('checkoutItems') || [];

      if (checkoutItems.length === 0) {
        wx.showModal({
          title: '提示',
          content: '没有选中的商品，请返回购物车重新选择',
          showCancel: false,
          success: () => {
            wx.navigateBack();
          }
        });
        return;
      }

      this.setData({ checkoutItems }, () => {
        this.calculateOrderTotal();
      });

    } catch (error) {
      console.error('加载结算商品失败:', error);
      wx.showToast({
        title: '数据加载失败',
        icon: 'none'
      });
    }
  },

  // 加载用户地址
  loadAddresses() {
    try {
      const addresses = wx.getStorageSync('addresses') || [];

      // 找到默认地址
      const defaultAddress = addresses.find(addr => addr.isDefault);
      const selectedAddress = defaultAddress || addresses[0] || null;

      this.setData({
        addresses,
        selectedAddress
      }, () => {
        this.calculateShippingFee();
      });

    } catch (error) {
      console.error('加载地址失败:', error);
    }
  },

  // 获取会员配置
  getMemberConfig() {
    try {
      const memberConfig = app.getMemberConfig();
      this.setData({ memberConfig });
    } catch (error) {
      console.error('获取会员配置失败:', error);
    }
  },

  // 获取用户信息
  getUserInfo() {
    try {
      const userInfo = app.globalData.userInfo || {};
      this.setData({ userInfo });
    } catch (error) {
      console.error('获取用户信息失败:', error);
    }
  },

  // 获取可用优惠券
  loadAvailableCoupons() {
    // 模拟获取优惠券数据
    const availableCoupons = [
      {
        id: 1,
        name: '满99减10',
        type: 'amount',
        condition: 99,
        discount: 10,
        description: '满99元可用'
      },
      {
        id: 2,
        name: '新用户专享9.5折',
        type: 'percent',
        condition: 0,
        discount: 0.95,
        description: '新用户专享'
      }
    ];

    this.setData({ availableCoupons });
  },

  // 计算订单总计
  calculateOrderTotal() {
    const { checkoutItems, memberConfig } = this.data;

    let totalCount = 0;
    let totalPrice = 0;
    let totalOriginalPrice = 0;

    checkoutItems.forEach(item => {
      const quantity = item.quantity || 1;
      totalCount += quantity;

      // 使用会员价计算
      const itemPrice = item.memberPrice || Math.floor(item.price * memberConfig.discount);
      totalPrice += itemPrice * quantity;
      totalOriginalPrice += item.price * quantity;
    });

    const totalSavings = totalOriginalPrice - totalPrice;

    this.setData({
      totalCount,
      totalPrice,
      totalOriginalPrice,
      totalSavings
    }, () => {
      this.calculateFinalPrice();
    });
  },

  // 计算配送费
  calculateShippingFee() {
    const { totalPrice, freeShippingAmount, selectedAddress } = this.data;

    let shippingFee = 0;

    // 如果有地址且金额不满足免邮条件
    if (selectedAddress && totalPrice < freeShippingAmount) {
      shippingFee = 10; // 固定配送费10元
    }

    this.setData({ shippingFee }, () => {
      this.calculateFinalPrice();
    });
  },

  // 计算最终价格
  calculateFinalPrice() {
    const { totalPrice, shippingFee, couponDiscount } = this.data;
    const finalPrice = Math.max(0, totalPrice + shippingFee - couponDiscount);

    this.setData({ finalPrice });
  },

  // 选择地址
  selectAddress() {
    wx.navigateTo({
      url: '/pages/address/address?from=checkout'
    });
  },

  // 新增地址
  addAddress() {
    wx.navigateTo({
      url: '/pages/address/address?action=add&from=checkout'
    });
  },

  // 选择支付方式
  selectPayment(e) {
    const paymentId = e.currentTarget.dataset.payment;
    const paymentMethods = this.data.paymentMethods.map(method => ({
      ...method,
      selected: method.id === paymentId
    }));

    this.setData({
      paymentMethods,
      selectedPayment: paymentId
    });
  },

  // 选择优惠券
  selectCoupon() {
    wx.showActionSheet({
      itemList: this.data.availableCoupons.map(coupon => coupon.name + ' - ' + coupon.description),
      success: (res) => {
        const selectedCoupon = this.data.availableCoupons[res.tapIndex];
        const couponDiscount = selectedCoupon.type === 'amount'
          ? selectedCoupon.discount
          : this.data.totalPrice * (1 - selectedCoupon.discount);

        this.setData({
          selectedCoupon,
          couponDiscount
        }, () => {
          this.calculateFinalPrice();
        });
      }
    });
  },

  // 输入备注
  onRemarkInput(e) {
    this.setData({
      remark: e.detail.value
    });
  },

  // 提交订单
  async submitOrder() {
    const {
      checkoutItems,
      selectedAddress,
      selectedPayment,
      finalPrice,
      remark,
      selectedCoupon
    } = this.data;

    // 验证必填信息
    if (!selectedAddress) {
      wx.showToast({
        title: '请选择收货地址',
        icon: 'none'
      });
      return;
    }

    if (checkoutItems.length === 0) {
      wx.showToast({
        title: '购物车为空',
        icon: 'none'
      });
      return;
    }

    // 防止重复提交
    if (this.data.submitting) {
      return;
    }

    this.setData({ submitting: true });

    try {
      // 构建订单数据
      const orderData = {
        id: 'ORDER_' + Date.now(),
        items: checkoutItems,
        address: selectedAddress,
        payment: selectedPayment,
        amounts: {
          totalPrice: this.data.totalPrice,
          shippingFee: this.data.shippingFee,
          couponDiscount: this.data.couponDiscount,
          finalPrice: finalPrice
        },
        coupon: selectedCoupon,
        remark: remark,
        status: 'pending_payment',
        createTime: new Date().toISOString(),
        userId: this.data.userInfo.id || 'user_' + Date.now()
      };

      // 创建订单API
      const createdOrder = await this.createOrder(orderData);

      // 如果是余额支付，直接创建支付
      if (selectedPayment === 'balance') {
        try {
          await this.createPayment(createdOrder.id, 'balance');

          // 清除购物车中已结算的商品
          this.removeCheckoutItemsFromCart();

          // 清除结算临时数据
          wx.removeStorageSync('checkoutItems');

          wx.showToast({
            title: '支付成功',
            icon: 'success'
          });

          // 跳转到订单详情
          wx.redirectTo({
            url: `/pages/order-detail/order-detail?id=${createdOrder.id}&from=checkout`
          });
        } catch (payError) {
          wx.showToast({
            title: payError.message || '支付失败',
            icon: 'none'
          });
        }
      } else {
        // 微信支付，先创建订单，然后跳转到支付
        // 清除购物车中已结算的商品
        this.removeCheckoutItemsFromCart();

        // 清除结算临时数据
        wx.removeStorageSync('checkoutItems');

        // 跳转到订单详情，用户可以在那里支付
        wx.redirectTo({
          url: `/pages/order-detail/order-detail?id=${createdOrder.id}&from=checkout`
        });
      }

    } catch (error) {
      console.error('提交订单失败:', error);
      wx.showToast({
        title: '订单提交失败',
        icon: 'none'
      });
    } finally {
      this.setData({ submitting: false });
    }
  },

  // 创建订单
  async createOrder(orderData) {
    return new Promise((resolve, reject) => {
      // 模拟API请求
      setTimeout(() => {
        try {
          // 保存订单到本地存储
          const orders = wx.getStorageSync('orders') || [];
          orders.unshift(orderData);
          wx.setStorageSync('orders', orders);

          wx.showToast({
            title: '订单创建成功',
            icon: 'success'
          });

          resolve(orderData);
        } catch (error) {
          reject(error);
        }
      }, 1000);
    });
  },

  // 从购物车中移除已结算商品
  removeCheckoutItemsFromCart() {
    try {
      const cartItems = wx.getStorageSync('cartItems') || [];
      const checkoutItemIds = this.data.checkoutItems.map(item => item.id);

      // 移除已结算的商品
      const remainingCartItems = cartItems.filter(item =>
        !checkoutItemIds.includes(item.id) || !item.selected
      );

      wx.setStorageSync('cartItems', remainingCartItems);
    } catch (error) {
      console.error('更新购物车失败:', error);
    }
  },

  // 创建支付
  async createPayment(orderId, paymentMethod) {
    return new Promise((resolve, reject) => {
      wx.request({
        url: 'http://localhost:3000/api/payment/order',
        method: 'POST',
        header: {
          'Authorization': `Bearer ${wx.getStorageSync('token') || 'mock_token'}`,
          'Content-Type': 'application/json'
        },
        data: {
          orderId: orderId,
          paymentMethod: paymentMethod
        },
        success: (res) => {
          if (res.data.success) {
            resolve(res.data.data);
          } else {
            reject(new Error(res.data.message || '创建支付失败'));
          }
        },
        fail: (err) => {
          reject(new Error('网络请求失败'));
        }
      });
    });
  },

  // 页面显示时刷新地址
  onShow() {
    // 如果是从地址页面返回，刷新地址信息
    const pages = getCurrentPages();
    const currentPage = pages[pages.length - 1];

    if (currentPage.data.needRefreshAddress) {
      this.loadAddresses();
      this.setData({ needRefreshAddress: false });
    }
  }
});