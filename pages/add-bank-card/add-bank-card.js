// pages/add-bank-card/add-bank-card.js
Page({
  data: {
    mode: 'add', // add 或 edit
    formData: {
      cardholderName: '',
      cardNumber: '',
      bankId: '',
      phoneNumber: ''
    },
    bankList: [
      { id: '1', name: '中国工商银行', code: 'ICBC' },
      { id: '2', name: '中国农业银行', code: 'ABC' },
      { id: '3', name: '中国银行', code: 'BOC' },
      { id: '4', name: '中国建设银行', code: 'CCB' },
      { id: '5', name: '交通银行', code: 'BOCOM' },
      { id: '6', name: '招商银行', code: 'CMB' },
      { id: '7', name: '浦发银行', code: 'SPDB' },
      { id: '8', name: '中信银行', code: 'CITIC' },
      { id: '9', name: '中国光大银行', code: 'CEB' },
      { id: '10', name: '华夏银行', code: 'HXB' }
    ],
    selectedBank: {},
    bankIndex: 0,
    canSubmit: false
  },

  onLoad(options) {
    const mode = options.mode || 'add';
    this.setData({ mode });

    // 设置页面标题
    wx.setNavigationBarTitle({
      title: mode === 'add' ? '添加银行卡' : '编辑银行卡'
    });

    // 如果是编辑模式，加载银行卡信息
    if (mode === 'edit' && options.cardId) {
      this.loadBankCardInfo(options.cardId);
    }
  },

  // 加载银行卡信息（编辑模式）
  loadBankCardInfo(cardId) {
    const bankCards = wx.getStorageSync('bankCards') || [];
    const card = bankCards.find(item => item.id === cardId);

    if (card) {
      const bankIndex = this.data.bankList.findIndex(bank => bank.id === card.bankId);

      this.setData({
        formData: {
          cardholderName: card.cardholderName,
          cardNumber: card.cardNumber,
          bankId: card.bankId,
          phoneNumber: card.phoneNumber
        },
        selectedBank: this.data.bankList[bankIndex],
        bankIndex: bankIndex
      }, () => {
        this.validateForm();
      });
    }
  },

  // 输入变化处理
  onInputChange(e) {
    const { field } = e.currentTarget.dataset;
    const value = e.detail.value;

    this.setData({
      [`formData.${field}`]: value
    }, () => {
      this.validateForm();
    });
  },

  // 银行选择变化
  onBankChange(e) {
    const index = parseInt(e.detail.value);
    const selectedBank = this.data.bankList[index];

    this.setData({
      bankIndex: index,
      selectedBank: selectedBank,
      'formData.bankId': selectedBank.id
    }, () => {
      this.validateForm();
    });
  },

  // 表单验证
  validateForm() {
    const { cardholderName, cardNumber, bankId, phoneNumber } = this.data.formData;

    // 基础验证
    const isNameValid = cardholderName && cardholderName.trim().length >= 2;
    const isCardValid = cardNumber && /^\d{16,19}$/.test(cardNumber.replace(/\s/g, ''));
    const isBankValid = bankId && bankId.trim().length > 0;
    const isPhoneValid = phoneNumber && /^1[3-9]\d{9}$/.test(phoneNumber);

    const canSubmit = isNameValid && isCardValid && isBankValid && isPhoneValid;

    this.setData({
      canSubmit: canSubmit
    });

    return canSubmit;
  },

  // 提交表单
  onSubmit() {
    if (!this.data.canSubmit) {
      wx.showToast({
        title: '请完善银行卡信息',
        icon: 'none'
      });
      return;
    }

    if (!this.validateForm()) {
      wx.showToast({
        title: '请检查信息填写是否正确',
        icon: 'none'
      });
      return;
    }

    wx.showLoading({ title: '保存中...' });

    // 模拟API请求
    setTimeout(() => {
      this.saveBankCard();
    }, 1000);
  },

  // 保存银行卡信息
  saveBankCard() {
    const { mode, formData, selectedBank } = this.data;
    const bankCards = wx.getStorageSync('bankCards') || [];

    const cardInfo = {
      id: mode === 'add' ? Date.now().toString() : formData.id,
      cardholderName: formData.cardholderName.trim(),
      cardNumber: formData.cardNumber.replace(/\s/g, ''),
      bankId: formData.bankId,
      bankName: selectedBank.name,
      bankCode: selectedBank.code,
      phoneNumber: formData.phoneNumber,
      createTime: mode === 'add' ? new Date().getTime() : formData.createTime,
      updateTime: new Date().getTime(),
      isDefault: bankCards.length === 0 // 第一张卡设为默认
    };

    if (mode === 'add') {
      bankCards.push(cardInfo);
    } else {
      const index = bankCards.findIndex(card => card.id === cardInfo.id);
      if (index > -1) {
        bankCards[index] = { ...bankCards[index], ...cardInfo };
      }
    }

    // 保存到本地存储
    wx.setStorageSync('bankCards', bankCards);
    wx.hideLoading();

    wx.showToast({
      title: mode === 'add' ? '添加成功' : '修改成功',
      icon: 'success',
      duration: 2000,
      success: () => {
        setTimeout(() => {
          wx.navigateBack();
        }, 2000);
      }
    });
  },

  // 格式化银行卡号显示
  formatCardNumber(cardNumber) {
    return cardNumber.replace(/(.{4})/g, '$1 ').trim();
  }
});