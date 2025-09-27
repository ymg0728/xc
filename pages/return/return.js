// pages/return/return.js
Page({
  data: {
    // 当前申请类型
    currentType: 'return', // return: 退货, exchange: 换货

    // 申请类型选项
    typeOptions: [
      {
        type: 'return',
        icon: '↩️',
        title: '退货退款',
        description: '商品不符合预期，申请退货并退款'
      },
      {
        type: 'exchange',
        icon: '🔄',
        title: '换货',
        description: '商品有质量问题，申请换货处理'
      }
    ],

    // 可申请退换货的订单列表
    orders: [],
    selectedOrder: {},

    // 退换货原因选项
    reasonOptions: [
      { reason: 'quality', icon: '⚠️', text: '商品质量问题' },
      { reason: 'damage', icon: '💔', text: '商品损坏/破损' },
      { reason: 'description', icon: '📝', text: '与商品描述不符' },
      { reason: 'size', icon: '📏', text: '尺寸/规格不合适' },
      { reason: 'expectation', icon: '🤔', text: '不符合预期' },
      { reason: 'mistake', icon: '❌', text: '拍错商品' },
      { reason: 'delivery', icon: '🚚', text: '快递配送问题' },
      { reason: 'other', icon: '📋', text: '其他原因' }
    ],
    selectedReason: '',
    customReason: '',

    // 退换货方式选项
    methodOptions: [
      {
        method: 'pickup',
        icon: '🚚',
        title: '快递上门取件',
        description: '我们安排快递员上门取件',
        fee: '免费'
      },
      {
        method: 'send',
        icon: '📦',
        title: '自行寄送',
        description: '您自行将商品寄送给我们',
        fee: '运费自理'
      },
      {
        method: 'store',
        icon: '🏪',
        title: '到店处理',
        description: '携带商品到就近门店处理',
        fee: '免费'
      }
    ],
    selectedMethod: '',

    // 已上传图片
    uploadedImages: [],

    // 联系信息
    contactInfo: {
      name: '',
      phone: '',
      address: ''
    },

    // 退换货政策
    policyItems: [
      { icon: '⏰', text: '7天无理由退换货，从收货日开始计算' },
      { icon: '📦', text: '商品需保持原包装，无人为损坏' },
      { icon: '🏷️', text: '保留商品标签和相关凭证' },
      { icon: '💰', text: '退款将原路返回，3-7个工作日到账' },
      { icon: '🚫', text: '特殊商品（贴身衣物、食品等）不支持退换' }
    ],

    // 提交状态
    submitting: false,
    canSubmit: false
  },

  onLoad(options) {
    console.log('退换货页面加载', options);

    // 如果从订单详情页跳转过来，获取订单ID
    if (options.orderId) {
      this.setData({ preSelectedOrderId: options.orderId });
    }

    // 获取用户信息和订单数据
    this.loadUserInfo();
    this.loadEligibleOrders();
  },

  // 加载用户信息
  loadUserInfo() {
    const userInfo = wx.getStorageSync('userInfo');
    if (userInfo) {
      this.setData({
        'contactInfo.name': userInfo.name || '',
        'contactInfo.phone': userInfo.phone || ''
      });
    }
  },

  // 加载可申请退换货的订单
  loadEligibleOrders() {
    wx.showLoading({ title: '加载中...' });

    // 模拟API调用
    setTimeout(() => {
      const mockOrders = [
        {
          id: 1,
          orderNumber: 'ORD20241201001',
          status: '已完成',
          orderDate: '2024-11-20',
          totalAmount: 299.00,
          canReturn: true,
          products: [
            {
              id: 1,
              name: '无线蓝牙耳机',
              spec: '黑色 | 标准版',
              price: 199.00,
              quantity: 1,
              image: '/images/products/earphone.jpg',
              selected: false
            },
            {
              id: 2,
              name: '手机保护壳',
              spec: '透明 | iPhone 14',
              price: 50.00,
              quantity: 2,
              image: '/images/products/case.jpg',
              selected: false
            }
          ]
        },
        {
          id: 2,
          orderNumber: 'ORD20241128002',
          status: '已完成',
          orderDate: '2024-11-15',
          totalAmount: 499.00,
          canReturn: true,
          products: [
            {
              id: 3,
              name: '智能手环',
              spec: '黑色 | 运动版',
              price: 499.00,
              quantity: 1,
              image: '/images/products/watch.jpg',
              selected: false
            }
          ]
        }
      ];

      // 如果有预选订单，自动选中
      if (this.data.preSelectedOrderId) {
        const preSelectedOrder = mockOrders.find(order =>
          order.id === parseInt(this.data.preSelectedOrderId)
        );
        if (preSelectedOrder) {
          this.setData({ selectedOrder: preSelectedOrder });
        }
      }

      this.setData({ orders: mockOrders });
      wx.hideLoading();
    }, 1000);
  },

  // 申请类型切换
  onTypeChange(e) {
    const type = e.currentTarget.dataset.type;
    this.setData({
      currentType: type,
      selectedReason: '',
      customReason: '',
      selectedMethod: ''
    });
    this.validateForm();
  },

  // 刷新订单列表
  refreshOrders() {
    this.loadEligibleOrders();
  },

  // 跳转到订单页面
  goToOrders() {
    wx.switchTab({
      url: '/pages/orders/orders'
    });
  },

  // 订单选择
  onOrderSelect(e) {
    const order = e.currentTarget.dataset.order;
    this.setData({ selectedOrder: order });
    this.validateForm();
  },

  // 商品选择
  onProductSelect(e) {
    const { orderId, productId } = e.currentTarget.dataset;
    const { value } = e.detail;

    const orders = this.data.orders.map(order => {
      if (order.id === orderId) {
        order.products = order.products.map(product => {
          if (product.id === productId) {
            product.selected = value.length > 0;
          }
          return product;
        });
      }
      return order;
    });

    // 更新选中订单
    const selectedOrder = orders.find(order => order.id === orderId);

    this.setData({
      orders: orders,
      selectedOrder: selectedOrder
    });
    this.validateForm();
  },

  // 原因选择
  onReasonSelect(e) {
    const reason = e.currentTarget.dataset.reason;
    this.setData({ selectedReason: reason });
    this.validateForm();
  },

  // 自定义原因输入
  onCustomReasonInput(e) {
    this.setData({ customReason: e.detail.value });
  },

  // 退换货方式选择
  onMethodSelect(e) {
    const method = e.currentTarget.dataset.method;
    this.setData({ selectedMethod: method });
    this.validateForm();
  },

  // 图片上传
  uploadImage() {
    const maxImages = 6;
    const currentCount = this.data.uploadedImages.length;

    if (currentCount >= maxImages) {
      wx.showToast({
        title: `最多上传${maxImages}张图片`,
        icon: 'none'
      });
      return;
    }

    wx.chooseImage({
      count: maxImages - currentCount,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        const { tempFilePaths } = res;

        // 检查图片大小
        const validImages = [];
        let hasOversize = false;

        tempFilePaths.forEach(path => {
          // 这里应该检查实际文件大小，简化处理
          validImages.push(path);
        });

        if (hasOversize) {
          wx.showToast({
            title: '部分图片超过5MB限制',
            icon: 'none'
          });
        }

        const newImages = [...this.data.uploadedImages, ...validImages];
        this.setData({ uploadedImages: newImages });
      }
    });
  },

  // 删除图片
  deleteImage(e) {
    const index = e.currentTarget.dataset.index;
    const images = this.data.uploadedImages;
    images.splice(index, 1);
    this.setData({ uploadedImages: images });
  },

  // 联系人姓名输入
  onContactNameInput(e) {
    this.setData({ 'contactInfo.name': e.detail.value });
    this.validateForm();
  },

  // 联系电话输入
  onContactPhoneInput(e) {
    this.setData({ 'contactInfo.phone': e.detail.value });
    this.validateForm();
  },

  // 联系地址输入
  onContactAddressInput(e) {
    this.setData({ 'contactInfo.address': e.detail.value });
    this.validateForm();
  },

  // 表单验证
  validateForm() {
    const {
      selectedOrder,
      selectedReason,
      selectedMethod,
      contactInfo
    } = this.data;

    // 检查是否有选中的订单
    const hasSelectedOrder = selectedOrder.id;

    // 检查是否有选中的商品
    const hasSelectedProducts = hasSelectedOrder &&
      selectedOrder.products &&
      selectedOrder.products.some(product => product.selected);

    // 检查基本信息
    const hasBasicInfo = selectedReason && selectedMethod &&
      contactInfo.name.trim() && contactInfo.phone.trim();

    // 检查取件地址（仅在上门取件时需要）
    const needsAddress = selectedMethod === 'pickup';
    const hasAddress = !needsAddress || contactInfo.address.trim();

    const canSubmit = hasSelectedOrder && hasSelectedProducts &&
      hasBasicInfo && hasAddress;

    this.setData({ canSubmit });
  },

  // 提交申请
  async submitApplication() {
    if (!this.data.canSubmit || this.data.submitting) return;

    this.setData({ submitting: true });

    try {
      // 构建提交数据
      const submitData = {
        type: this.data.currentType,
        orderId: this.data.selectedOrder.id,
        products: this.data.selectedOrder.products.filter(p => p.selected),
        reason: this.data.selectedReason,
        customReason: this.data.customReason,
        method: this.data.selectedMethod,
        contactInfo: this.data.contactInfo,
        images: this.data.uploadedImages
      };

      console.log('提交退换货申请:', submitData);

      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 2000));

      wx.showToast({
        title: '申请提交成功',
        icon: 'success',
        duration: 2000
      });

      // 跳转到申请详情页面或返回上一页
      setTimeout(() => {
        wx.navigateBack();
      }, 2000);

    } catch (error) {
      console.error('提交申请失败:', error);
      wx.showToast({
        title: '提交失败，请重试',
        icon: 'none'
      });
    } finally {
      this.setData({ submitting: false });
    }
  },

  // 查看完整政策
  viewFullPolicy() {
    wx.showModal({
      title: '退换货政策',
      content: '1. 7天无理由退换货政策适用于大部分商品\n2. 商品需保持原包装和完好状态\n3. 特殊商品（贴身衣物、食品、定制商品等）不支持退换\n4. 退款将在确认收货后3-7个工作日内原路返回\n5. 换货商品将在收到退货后2-3个工作日内发出',
      showCancel: false,
      confirmText: '我知道了'
    });
  },

  // 联系在线客服
  contactOnlineService() {
    wx.navigateTo({
      url: '/pages/customer-service/customer-service?source=return',
      fail: (err) => {
        console.error('跳转在线客服失败:', err);
        wx.showToast({
          title: '页面跳转失败',
          icon: 'none'
        });
      }
    });
  },

  // 联系电话客服
  contactPhoneService() {
    wx.showModal({
      title: '客服电话',
      content: '客服热线：400-123-4567\n服务时间：周一至周日 9:00-22:00\n\n是否立即拨打？',
      confirmText: '立即拨打',
      cancelText: '取消',
      success: (res) => {
        if (res.confirm) {
          wx.makePhoneCall({
            phoneNumber: '400-123-4567',
            success: () => {
              console.log('拨打客服电话成功');
            },
            fail: (err) => {
              console.error('拨打电话失败:', err);
              wx.showToast({
                title: '拨打失败',
                icon: 'none'
              });
            }
          });
        }
      }
    });
  },

  // 页面分享
  onShareAppMessage() {
    return {
      title: '退换货服务 - 7天无理由退换',
      path: '/pages/return/return'
    };
  }
});