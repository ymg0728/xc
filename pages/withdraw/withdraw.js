// pages/withdraw/withdraw.js
Page({
  data: {
    // 余额信息
    balanceInfo: {
      amount: '0.00',
      frozenAmount: '0.00'
    },

    // 提现金额
    withdrawAmount: '',

    // 快捷金额
    quickAmounts: [100, 200, 500, 1000],

    // 最大提现金额
    maxWithdrawAmount: '0.00',

    // 银行卡列表
    bankCards: [],

    // 选中的银行卡
    selectedBankCard: '',

    // 选中的银行卡信息
    selectedBankCardInfo: {},

    // 手续费
    feeAmount: 0,

    // 实际到账金额
    actualAmount: '0.00',

    // 是否可以提现
    canWithdraw: false,

    // 确认弹窗
    showConfirmModal: false,

    // 今日提现次数（用于计算手续费）
    todayWithdrawCount: 0
  },

  onLoad() {
    console.log('提现页面加载');
    wx.setNavigationBarTitle({ title: '账户提现' });
    this.loadData();
  },

  onShow() {
    this.loadData();
  },

  // 加载数据
  loadData() {
    this.loadBalanceInfo();
    this.loadBankCards();
    this.loadWithdrawCount();
  },

  // 加载余额信息
  loadBalanceInfo() {
    const balanceInfo = wx.getStorageSync('userBalance') || {
      amount: '168.50',
      frozenAmount: '0.00'
    };

    // 计算最大提现金额
    const availableAmount = parseFloat(balanceInfo.amount) - parseFloat(balanceInfo.frozenAmount);
    const maxWithdrawAmount = Math.max(0, availableAmount).toFixed(2);

    this.setData({
      balanceInfo,
      maxWithdrawAmount
    });

    console.log('余额信息加载完成:', balanceInfo);
  },

  // 加载银行卡列表
  loadBankCards() {
    const bankCards = wx.getStorageSync('userBankCards') || [];

    // 找到默认银行卡
    const defaultCard = bankCards.find(card => card.isDefault);
    const selectedBankCard = defaultCard ? defaultCard.id : (bankCards.length > 0 ? bankCards[0].id : '');
    const selectedBankCardInfo = bankCards.find(card => card.id === selectedBankCard) || {};

    this.setData({
      bankCards,
      selectedBankCard,
      selectedBankCardInfo
    });

    console.log('银行卡列表加载完成:', bankCards.length);
    this.checkCanWithdraw();
  },

  // 加载今日提现次数
  loadWithdrawCount() {
    const today = new Date().toDateString();
    const withdrawRecords = wx.getStorageSync('withdrawRecords') || [];
    const todayRecords = withdrawRecords.filter(record => {
      const recordDate = new Date(record.createTime).toDateString();
      return recordDate === today && record.status === 'success';
    });

    this.setData({
      todayWithdrawCount: todayRecords.length
    });

    console.log('今日提现次数:', todayRecords.length);
  },

  // 提现金额输入
  onAmountInput(e) {
    const value = e.detail.value;
    console.log('输入提现金额:', value);

    this.setData({
      withdrawAmount: value
    });
  },

  // 提现金额输入失焦
  onAmountBlur(e) {
    const value = parseFloat(e.detail.value) || 0;
    console.log('提现金额失焦:', value);

    if (value > 0) {
      const maxAmount = parseFloat(this.data.maxWithdrawAmount);

      // 验证金额范围
      if (value < 1) {
        wx.showToast({
          title: '最小提现金额为1元',
          icon: 'none'
        });
        this.setData({
          withdrawAmount: '1'
        });
      } else if (value > maxAmount) {
        wx.showToast({
          title: `最大提现金额为${maxAmount}元`,
          icon: 'none'
        });
        this.setData({
          withdrawAmount: maxAmount.toString()
        });
      }
    }

    this.calculateFee();
    this.checkCanWithdraw();
  },

  // 快捷金额点击
  onQuickAmountTap(e) {
    const amount = e.currentTarget.dataset.amount;
    const maxAmount = parseFloat(this.data.maxWithdrawAmount);

    if (amount > maxAmount) {
      wx.showToast({
        title: `余额不足，最大提现${maxAmount}元`,
        icon: 'none'
      });
      return;
    }

    console.log('选择快捷金额:', amount);

    this.setData({
      withdrawAmount: amount.toString()
    });

    this.calculateFee();
    this.checkCanWithdraw();
  },

  // 全部金额点击
  onAllAmountTap() {
    const maxAmount = this.data.maxWithdrawAmount;

    if (parseFloat(maxAmount) <= 0) {
      wx.showToast({
        title: '余额不足',
        icon: 'none'
      });
      return;
    }

    console.log('选择全部金额:', maxAmount);

    this.setData({
      withdrawAmount: maxAmount
    });

    this.calculateFee();
    this.checkCanWithdraw();
  },

  // 银行卡选择
  onBankCardSelect(e) {
    const card = e.currentTarget.dataset.card;
    console.log('选择银行卡:', card);

    this.setData({
      selectedBankCard: card.id,
      selectedBankCardInfo: card
    });

    this.checkCanWithdraw();
  },

  // 添加银行卡
  onAddBankCard() {
    wx.navigateTo({
      url: '/pages/add-bank-card/add-bank-card?mode=add',
      fail: (error) => {
        console.error('导航到添加银行卡页面失败:', error);
        wx.showToast({
          title: '页面跳转失败',
          icon: 'none'
        });
      }
    });
  },

  // 计算手续费
  calculateFee() {
    const amount = parseFloat(this.data.withdrawAmount) || 0;
    const todayCount = this.data.todayWithdrawCount;

    // 每日前3次免费，之后每笔2元
    const feeAmount = todayCount >= 3 ? 2 : 0;
    const actualAmount = Math.max(0, amount - feeAmount).toFixed(2);

    this.setData({
      feeAmount,
      actualAmount
    });

    console.log('计算手续费:', { amount, feeAmount, actualAmount });
  },

  // 检查是否可以提现
  checkCanWithdraw() {
    const amount = parseFloat(this.data.withdrawAmount) || 0;
    const maxAmount = parseFloat(this.data.maxWithdrawAmount);
    const hasBankCard = this.data.selectedBankCard && this.data.bankCards.length > 0;

    const canWithdraw = amount >= 1 && amount <= maxAmount && hasBankCard;

    this.setData({ canWithdraw });
  },

  // 提现按钮点击
  onWithdraw() {
    if (!this.data.canWithdraw) {
      if (!this.data.selectedBankCard) {
        wx.showToast({
          title: '请选择收款银行卡',
          icon: 'none'
        });
      } else {
        wx.showToast({
          title: '请输入正确的提现金额',
          icon: 'none'
        });
      }
      return;
    }

    console.log('点击提现按钮');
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

  // 确认提现
  async onConfirmWithdraw() {
    const withdrawAmount = parseFloat(this.data.withdrawAmount);
    const feeAmount = this.data.feeAmount;
    const actualAmount = parseFloat(this.data.actualAmount);
    const bankCard = this.data.selectedBankCardInfo;

    console.log('确认提现:', { withdrawAmount, feeAmount, actualAmount, bankCard });

    // 关闭弹窗
    this.setData({ showConfirmModal: false });

    // 显示处理加载
    wx.showLoading({ title: '正在处理提现...' });

    try {
      // 模拟提现流程
      await this.simulateWithdraw(withdrawAmount, bankCard);

      wx.hideLoading();

      // 提现成功
      this.handleWithdrawSuccess(withdrawAmount, feeAmount, actualAmount);

    } catch (error) {
      wx.hideLoading();
      console.error('提现失败:', error);

      wx.showModal({
        title: '提现失败',
        content: error.message || '提现处理失败，请重试',
        showCancel: false
      });
    }
  },

  // 模拟提现流程
  simulateWithdraw(amount, bankCard) {
    return new Promise((resolve, reject) => {
      // 模拟提现处理延迟
      setTimeout(() => {
        // 95% 成功率
        if (Math.random() > 0.05) {
          resolve({ success: true, amount, bankCard });
        } else {
          reject(new Error('提现失败，请稍后重试'));
        }
      }, 3000);
    });
  },

  // 处理提现成功
  handleWithdrawSuccess(withdrawAmount, feeAmount, actualAmount) {
    // 更新本地余额
    const currentBalance = parseFloat(this.data.balanceInfo.amount) || 0;
    const newBalance = Math.max(0, currentBalance - withdrawAmount).toFixed(2);

    const newBalanceInfo = {
      ...this.data.balanceInfo,
      amount: newBalance
    };

    // 保存到本地存储
    wx.setStorageSync('userBalance', newBalanceInfo);

    // 添加提现记录
    this.addWithdrawRecord(withdrawAmount, feeAmount, actualAmount);

    // 更新页面数据
    this.setData({
      balanceInfo: newBalanceInfo,
      maxWithdrawAmount: newBalance,
      withdrawAmount: '',
      actualAmount: '0.00',
      feeAmount: 0,
      canWithdraw: false
    });

    // 显示成功提示
    wx.showModal({
      title: '提现申请成功',
      content: `提现金额 ¥${withdrawAmount}，预计2小时内到账\n当前余额 ¥${newBalance}`,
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

  // 添加提现记录
  addWithdrawRecord(withdrawAmount, feeAmount, actualAmount) {
    const records = wx.getStorageSync('withdrawRecords') || [];
    const newRecord = {
      id: Date.now().toString(),
      type: 'withdraw',
      amount: withdrawAmount,
      feeAmount: feeAmount,
      actualAmount: actualAmount,
      bankCard: this.data.selectedBankCardInfo,
      status: 'success',
      createTime: Date.now(),
      description: '账户提现'
    };

    records.unshift(newRecord);
    wx.setStorageSync('withdrawRecords', records);

    console.log('提现记录添加完成:', newRecord);
  },

  // 分享功能
  onShareAppMessage() {
    return {
      title: '账户提现，安全快速到账',
      path: '/pages/withdraw/withdraw'
    };
  }
});