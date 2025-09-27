// pages/logistics/logistics.js
Page({
  data: {
    // 物流信息
    logisticsInfo: {
      trackingNumber: '',
      companyName: '',
      status: 'transit', // pending, pickup, transit, delivering, delivered, exception
      statusIcon: '🚚',
      statusText: '运输中',
      statusDesc: '您的包裹正在配送途中',
      progress: 75,
      estimatedTime: '',
      fromAddress: '',
      toAddress: '',
      recipient: '',
      recipientPhone: '',
      canCancel: false,
      canModifyAddress: false,
      courierInfo: null,
      currentLocation: null
    },

    // 物流轨迹
    logisticsTrace: [],

    // 包裹信息
    packageInfo: {
      weight: '',
      volume: '',
      packaging: '',
      insuredValue: ''
    },

    // 相关订单信息
    orderInfo: null,

    // 签收信息
    signInfo: null,

    // 地图相关
    showMap: false,
    mapMarkers: [],

    // 常见问题
    helpQuestions: [
      { id: 1, icon: '❓', question: '包裹配送时间说明' },
      { id: 2, icon: '📍', question: '如何修改收货地址' },
      { id: 3, icon: '📞', question: '联系配送员' },
      { id: 4, icon: '🔄', question: '包裹配送异常处理' }
    ],

    // 页面状态
    refreshing: false,
    loading: true
  },

  onLoad(options) {
    console.log('物流详情页面加载', options);

    // 获取物流单号
    if (options.trackingNumber) {
      this.setData({ 'logisticsInfo.trackingNumber': options.trackingNumber });
    }

    // 获取订单ID（如果是从订单页面跳转过来）
    if (options.orderId) {
      this.setData({ orderId: options.orderId });
    }

    // 加载物流信息
    this.loadLogisticsInfo();
  },

  onShow() {
    // 页面显示时刷新物流信息
    if (this.data.logisticsInfo.trackingNumber) {
      this.refreshLogistics();
    }
  },

  // 加载物流信息
  async loadLogisticsInfo() {
    wx.showLoading({ title: '加载中...' });

    try {
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 1500));

      const mockLogisticsInfo = {
        trackingNumber: this.data.logisticsInfo.trackingNumber || 'SF1234567890123',
        companyName: '顺丰速运',
        companyPhone: '95338',
        status: 'delivering',
        statusIcon: '🚛',
        statusText: '派送中',
        statusDesc: '您的包裹正在派送，请保持电话畅通',
        progress: 85,
        estimatedTime: '今天 18:00前',
        fromAddress: '广东省深圳市南山区科技园',
        toAddress: '北京市朝阳区望京街道望京SOHO',
        recipient: '张三',
        recipientPhone: '138****8888',
        canCancel: false,
        canModifyAddress: false,
        courierInfo: {
          name: '李师傅',
          phone: '136****9999',
          avatar: '/images/courier-avatar.jpg'
        },
        currentLocation: {
          longitude: 116.4074,
          latitude: 39.9042,
          address: '北京市朝阳区望京街道',
          updateTime: '15:30'
        }
      };

      // 模拟物流轨迹
      const mockTrace = [
        {
          time: '2024-12-01 15:30',
          status: '【北京朝阳区望京营业点】快件正在派送中，配送员：李师傅，联系电话：136****9999',
          location: '北京朝阳区望京营业点',
          operator: '李师傅'
        },
        {
          time: '2024-12-01 08:15',
          status: '【北京朝阳区望京营业点】快件已到达北京朝阳区望京营业点',
          location: '北京朝阳区望京营业点'
        },
        {
          time: '2024-11-30 22:30',
          status: '【北京转运中心】快件已离开北京转运中心，下一站北京朝阳区望京营业点',
          location: '北京转运中心'
        },
        {
          time: '2024-11-30 18:45',
          status: '【北京转运中心】快件已到达北京转运中心',
          location: '北京转运中心'
        },
        {
          time: '2024-11-30 14:20',
          status: '【石家庄转运中心】快件已离开石家庄转运中心，下一站北京转运中心',
          location: '石家庄转运中心'
        },
        {
          time: '2024-11-30 10:30',
          status: '【深圳南山区科技园营业点】快件已发出，下一站石家庄转运中心',
          location: '深圳南山区科技园营业点'
        },
        {
          time: '2024-11-30 09:00',
          status: '【深圳南山区科技园营业点】快件已揽收',
          location: '深圳南山区科技园营业点',
          operator: '王师傅'
        }
      ];

      // 模拟包裹信息
      const mockPackageInfo = {
        weight: '0.5kg',
        volume: '30×20×10cm',
        packaging: '标准包装',
        insuredValue: '299.00'
      };

      // 模拟订单信息
      let mockOrderInfo = null;
      if (this.data.orderId) {
        mockOrderInfo = {
          orderNumber: 'ORD20241201001',
          status: '配送中',
          totalAmount: '299.00',
          products: [
            {
              id: 1,
              name: '无线蓝牙耳机',
              spec: '黑色 | 标准版',
              quantity: 1,
              image: '/images/products/earphone.jpg'
            }
          ]
        };
      }

      // 设置地图标记
      const mapMarkers = [];
      if (mockLogisticsInfo.currentLocation) {
        mapMarkers.push({
          id: 1,
          latitude: mockLogisticsInfo.currentLocation.latitude,
          longitude: mockLogisticsInfo.currentLocation.longitude,
          iconPath: '/images/courier-marker.png',
          width: 30,
          height: 30,
          title: '配送员位置'
        });
      }

      this.setData({
        logisticsInfo: mockLogisticsInfo,
        logisticsTrace: mockTrace,
        packageInfo: mockPackageInfo,
        orderInfo: mockOrderInfo,
        showMap: true,
        mapMarkers: mapMarkers,
        loading: false
      });

      wx.hideLoading();

    } catch (error) {
      console.error('加载物流信息失败:', error);
      wx.hideLoading();
      wx.showToast({
        title: '加载失败，请重试',
        icon: 'none'
      });
    }
  },

  // 复制运单号
  copyTrackingNumber() {
    wx.setClipboardData({
      data: this.data.logisticsInfo.trackingNumber,
      success: () => {
        wx.showToast({
          title: '运单号已复制',
          icon: 'success'
        });
      }
    });
  },

  // 拨打物流公司电话
  callLogisticsCompany() {
    const phone = this.data.logisticsInfo.companyPhone || '95338';
    wx.showModal({
      title: '拨打客服电话',
      content: `是否拨打${this.data.logisticsInfo.companyName}客服电话：${phone}？`,
      success: (res) => {
        if (res.confirm) {
          wx.makePhoneCall({
            phoneNumber: phone,
            success: () => {
              console.log('拨打物流公司电话成功');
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

  // 联系配送员
  contactCourier() {
    const courierInfo = this.data.logisticsInfo.courierInfo;
    if (!courierInfo) {
      wx.showToast({
        title: '暂无配送员信息',
        icon: 'none'
      });
      return;
    }

    wx.showActionSheet({
      itemList: ['拨打电话', '发送短信'],
      success: (res) => {
        if (res.tapIndex === 0) {
          // 拨打电话
          wx.makePhoneCall({
            phoneNumber: courierInfo.phone,
            success: () => {
              console.log('联系配送员成功');
            },
            fail: (err) => {
              console.error('拨打配送员电话失败:', err);
              wx.showToast({
                title: '拨打失败',
                icon: 'none'
              });
            }
          });
        } else if (res.tapIndex === 1) {
          // 发送短信
          wx.showToast({
            title: '短信功能开发中',
            icon: 'none'
          });
        }
      }
    });
  },

  // 取消配送
  cancelLogistics() {
    if (!this.data.logisticsInfo.canCancel) {
      wx.showToast({
        title: '当前状态不支持取消',
        icon: 'none'
      });
      return;
    }

    wx.showModal({
      title: '取消配送',
      content: '确定要取消配送吗？取消后包裹将退回发件方。',
      confirmText: '确定取消',
      cancelText: '继续配送',
      success: (res) => {
        if (res.confirm) {
          this.processCancelLogistics();
        }
      }
    });
  },

  // 处理取消配送
  async processCancelLogistics() {
    wx.showLoading({ title: '处理中...' });

    try {
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 2000));

      wx.hideLoading();
      wx.showToast({
        title: '取消配送成功',
        icon: 'success'
      });

      // 更新状态
      this.setData({
        'logisticsInfo.status': 'cancelled',
        'logisticsInfo.statusText': '已取消',
        'logisticsInfo.statusDesc': '配送已取消，包裹将退回',
        'logisticsInfo.canCancel': false
      });

    } catch (error) {
      console.error('取消配送失败:', error);
      wx.hideLoading();
      wx.showToast({
        title: '取消失败，请重试',
        icon: 'none'
      });
    }
  },

  // 修改地址
  modifyAddress() {
    if (!this.data.logisticsInfo.canModifyAddress) {
      wx.showToast({
        title: '当前状态不支持修改地址',
        icon: 'none'
      });
      return;
    }

    wx.navigateTo({
      url: `/pages/modify-address/modify-address?trackingNumber=${this.data.logisticsInfo.trackingNumber}`,
      fail: () => {
        wx.showToast({
          title: '功能开发中',
          icon: 'none'
        });
      }
    });
  },

  // 刷新物流信息
  async refreshLogistics() {
    if (this.data.refreshing) return;

    this.setData({ refreshing: true });

    try {
      // 重新加载物流信息
      await this.loadLogisticsInfo();

      wx.showToast({
        title: '刷新成功',
        icon: 'success',
        duration: 1000
      });

    } catch (error) {
      console.error('刷新失败:', error);
      wx.showToast({
        title: '刷新失败',
        icon: 'none'
      });
    } finally {
      this.setData({ refreshing: false });
    }
  },

  // 分享物流轨迹
  shareLogistics() {
    const { trackingNumber, companyName, statusText } = this.data.logisticsInfo;

    wx.showShareMenu({
      withShareTicket: true,
      title: `${companyName}包裹${statusText}`,
      path: `/pages/logistics/logistics?trackingNumber=${trackingNumber}`,
      success: () => {
        console.log('分享成功');
      }
    });
  },

  // 跳转到订单详情
  goToOrderDetail() {
    if (!this.data.orderInfo) return;

    wx.navigateTo({
      url: `/pages/order-detail/order-detail?orderId=${this.data.orderId}`,
      fail: (err) => {
        console.error('跳转订单详情失败:', err);
        wx.showToast({
          title: '页面跳转失败',
          icon: 'none'
        });
      }
    });
  },

  // 预览签收图片
  previewSignImage() {
    if (!this.data.signInfo || !this.data.signInfo.signImage) return;

    wx.previewImage({
      urls: [this.data.signInfo.signImage],
      current: this.data.signInfo.signImage
    });
  },

  // 跳转到FAQ
  goToFAQ(e) {
    const question = e.currentTarget.dataset.question;
    wx.navigateTo({
      url: `/pages/faq/faq?question=${question.id}`,
      fail: (err) => {
        console.error('跳转FAQ失败:', err);
        wx.navigateTo({
          url: '/pages/faq/faq'
        });
      }
    });
  },

  // 联系在线客服
  contactOnlineService() {
    wx.navigateTo({
      url: '/pages/customer-service/customer-service?source=logistics',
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

  // 下拉刷新
  onPullDownRefresh() {
    this.refreshLogistics().finally(() => {
      wx.stopPullDownRefresh();
    });
  },

  // 页面分享
  onShareAppMessage() {
    const { trackingNumber, companyName, statusText } = this.data.logisticsInfo;

    return {
      title: `${companyName}包裹${statusText} - 物流跟踪`,
      path: `/pages/logistics/logistics?trackingNumber=${trackingNumber}`
    };
  }
});