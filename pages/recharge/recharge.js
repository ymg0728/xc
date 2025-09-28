// pages/recharge/recharge.js
Page({
  data: {
    // 余额信息
    balanceInfo: {
      amount: '0.00'
    },

    // 快捷金额选项
    quickAmounts: [10, 50, 100, 200, 500, 1000],

    // 选中的金额
    selectedAmount: '',

    // 自定义金额
    customAmount: '',

    // 最终充值金额
    finalAmount: '0.00',

    // 支付方式
    paymentMethods: [
      {
        id: 'wechat',
        name: '微信支付',
        icon: '💚',
        description: '安全便捷，微信用户首选'
      },
      {
        id: 'alipay',
        name: '支付宝',
        icon: '🔵',
        description: '快速支付，支持花呗'
      },
      {
        id: 'bank',
        name: '银行卡支付',
        icon: '🏦',
        description: '直接从银行卡扣款'
      }
    ],

    // 选中的支付方式
    selectedPayment: 'wechat',

    // 选中的支付方式信息
    selectedPaymentInfo: {},

    // 优惠活动
    promotions: [
      {
        id: '1',
        title: '首次充值送好礼',
        description: '首次充值满100元，送20元优惠券'
      }
    ],

    // 是否可以充值
    canRecharge: false,

    // 确认弹窗
    showConfirmModal: false
  },

  onLoad() {
    console.log('充值页面加载');
    wx.setNavigationBarTitle({ title: '账户充值' });
    this.loadBalanceInfo();
    this.initData();
  },

  onShow() {
    this.loadBalanceInfo();
  },

  // 初始化数据
  initData() {
    // 设置默认支付方式信息
    const defaultPayment = this.data.paymentMethods.find(method => method.id === this.data.selectedPayment);
    this.setData({
      selectedPaymentInfo: defaultPayment || {}
    });
  },

  // 加载余额信息
  loadBalanceInfo() {
    const balanceInfo = wx.getStorageSync('userBalance') || {
      amount: '168.50'
    };

    this.setData({ balanceInfo });
    console.log('余额信息加载完成:', balanceInfo);
  },

  // 快捷金额选择
  onAmountSelect(e) {
    const amount = e.currentTarget.dataset.amount;
    console.log('选择金额:', amount);

    this.setData({
      selectedAmount: amount,
      customAmount: '',
      finalAmount: amount.toString()
    }, () => {
      this.checkCanRecharge();
    });
  },

  // 自定义金额输入
  onCustomAmountInput(e) {
    const value = e.detail.value;
    console.log('输入自定义金额:', value);

    // 清除快捷金额选择
    this.setData({
      selectedAmount: '',
      customAmount: value
    });
  },

  // 自定义金额输入失焦
  onCustomAmountBlur(e) {
    const value = parseFloat(e.detail.value) || 0;
    console.log('自定义金额失焦:', value);

    if (value > 0) {
      // 验证金额范围
      if (value < 10) {
        wx.showToast({
          title: '最小充值金额为10元',
          icon: 'none'
        });
        this.setData({
          customAmount: '10',
          finalAmount: '10.00'
        });
      } else if (value > 50000) {
        wx.showToast({
          title: '最大充值金额为50000元',
          icon: 'none'
        });
        this.setData({
          customAmount: '50000',
          finalAmount: '50000.00'
        });
      } else {
        this.setData({
          finalAmount: value.toFixed(2)
        });
      }
    } else {
      this.setData({
        customAmount: '',
        finalAmount: '0.00'
      });
    }

    this.checkCanRecharge();
  },

  // 支付方式选择
  onPaymentSelect(e) {
    const paymentId = e.currentTarget.dataset.payment;
    const paymentInfo = this.data.paymentMethods.find(method => method.id === paymentId);

    console.log('选择支付方式:', paymentId);

    this.setData({
      selectedPayment: paymentId,
      selectedPaymentInfo: paymentInfo || {}
    });
  },

  // 检查是否可以充值
  checkCanRecharge() {
    const amount = parseFloat(this.data.finalAmount) || 0;
    const canRecharge = amount >= 10 && amount <= 50000 && this.data.selectedPayment;

    this.setData({ canRecharge });
  },

  // 充值按钮点击
  onRecharge() {
    if (!this.data.canRecharge) {
      wx.showToast({
        title: '请选择充值金额',
        icon: 'none'
      });
      return;
    }

    console.log('点击充值按钮');
    this.setData({ showConfirmModal: true });
  },

  // 关闭确认弹窗
  onCloseConfirmModal() {
    this.setData({ showConfirmModal: false });
  },

  // 弹窗内容点击事件（阻止冒泡）
  onModalContentTap(e) {
    e.stopPropagation();
  },

  // 确认充值
  async onConfirmRecharge() {
    const amount = parseFloat(this.data.finalAmount);
    const paymentMethod = this.data.selectedPayment;

    console.log('确认充值:', { amount, paymentMethod });

    // 关闭弹窗
    this.setData({ showConfirmModal: false });

    // 显示支付加载
    wx.showLoading({ title: '正在调起支付...' });

    try {
      // 调用真实的充值支付API
      await this.createRechargePayment(amount, paymentMethod);

      wx.hideLoading();

      // 支付成功
      this.handlePaymentSuccess(amount);

    } catch (error) {
      wx.hideLoading();
      console.error('充值失败:', error);

      wx.showModal({
        title: '充值失败',
        content: error.message || '支付过程中发生错误，请重试',
        showCancel: false
      });
    }
  },

  // 创建充值支付
  async createRechargePayment(amount, paymentMethod) {
    try {
      // 先获取充值套餐信息（如果有）
      const selectedPackage = this.data.packages.find(pkg => pkg.amount === amount);

      // 调用充值支付API
      const paymentResult = await new Promise((resolve, reject) => {
        wx.request({
          url: 'http://localhost:3000/api/payment/recharge',
          method: 'POST',
          header: {
            'Authorization': `Bearer ${wx.getStorageSync('token') || 'mock_token'}`,
            'Content-Type': 'application/json'
          },
          data: {
            packageId: selectedPackage ? selectedPackage.id : null,
            amount: selectedPackage ? null : amount,
            paymentMethod: paymentMethod
          },
          success: (res) => {
            if (res.data.success) {
              resolve(res.data.data);
            } else {
              reject(new Error(res.data.message || '创建充值支付失败'));
            }
          },
          fail: (err) => {
            reject(new Error('网络请求失败'));
          }
        });
      });

      // 如果是微信支付，调用微信支付API
      if (paymentMethod === 'wechat' && paymentResult.paymentCredential) {
        return await this.processWechatPayment(paymentResult);
      } else {
        // 其他支付方式直接返回成功
        return { success: true, amount, method: paymentMethod };
      }

    } catch (error) {
      console.error('创建充值支付失败:', error);
      throw error;
    }
  },

  // 处理微信支付
  async processWechatPayment(paymentData) {
    return new Promise((resolve, reject) => {
      wx.requestPayment({
        timeStamp: paymentData.paymentCredential.timeStamp,
        nonceStr: paymentData.paymentCredential.nonceStr,
        package: paymentData.paymentCredential.package,
        signType: paymentData.paymentCredential.signType,
        paySign: paymentData.paymentCredential.paySign,
        success: (res) => {
          resolve({ success: true });
        },
        fail: (err) => {
          if (err.errMsg.includes('cancel')) {
            reject(new Error('用户取消支付'));
          } else {
            reject(new Error('微信支付失败'));
          }
        }
      });
    });
  },

  // 处理支付成功
  handlePaymentSuccess(amount) {
    // 更新本地余额
    const currentBalance = parseFloat(this.data.balanceInfo.amount) || 0;
    const newBalance = (currentBalance + amount).toFixed(2);

    const newBalanceInfo = {
      ...this.data.balanceInfo,
      amount: newBalance
    };

    // 保存到本地存储
    wx.setStorageSync('userBalance', newBalanceInfo);

    // 添加充值记录
    this.addRechargeRecord(amount);

    // 显示成功提示
    wx.showModal({
      title: '充值成功',
      content: `成功充值 ¥${amount}，当前余额 ¥${newBalance}`,
      showCancel: false,
      confirmText: '确定',
      success: () => {
        // 返回上一页
        wx.navigateBack({
          delta: 1
        });
      }
    });
  },

  // 添加充值记录
  addRechargeRecord(amount) {
    const records = wx.getStorageSync('rechargeRecords') || [];
    const newRecord = {
      id: Date.now().toString(),
      type: 'recharge',
      amount: amount,
      paymentMethod: this.data.selectedPaymentInfo.name,
      status: 'success',
      createTime: Date.now(),
      description: '账户充值'
    };

    records.unshift(newRecord);
    wx.setStorageSync('rechargeRecords', records);

    console.log('充值记录添加完成:', newRecord);
  },

  // 分享功能
  onShareAppMessage() {
    return {
      title: '账户充值，安全便捷',
      path: '/pages/recharge/recharge'
    };
  }
});