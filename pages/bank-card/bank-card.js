// pages/bank-card/bank-card.js
Page({
  data: {
    bankCards: [],
    showCardModal: false,
    selectedCard: {}
  },

  onLoad() {
    console.log('银行卡管理页面加载');
    wx.setNavigationBarTitle({ title: '银行卡管理' });
    this.loadBankCards();
  },

  onShow() {
    // 页面显示时重新加载银行卡列表
    this.loadBankCards();
  },

  onPullDownRefresh() {
    this.loadBankCards().then(() => {
      wx.stopPullDownRefresh();
    });
  },

  // 加载银行卡列表
  async loadBankCards() {
    try {
      // 从本地存储获取银行卡信息
      const bankCards = wx.getStorageSync('userBankCards') || [
        {
          id: '1',
          bankName: '中国工商银行',
          cardNumber: '**** **** **** 1234',
          fullCardNumber: '6212 2612 3456 1234',
          cardType: '储蓄卡',
          holderName: '张三',
          bindTime: Date.now() - 86400000 * 30,
          isDefault: true
        },
        {
          id: '2',
          bankName: '中国建设银行',
          cardNumber: '**** **** **** 5678',
          fullCardNumber: '4367 4225 1234 5678',
          cardType: '信用卡',
          holderName: '张三',
          bindTime: Date.now() - 86400000 * 15,
          isDefault: false
        }
      ];

      // 格式化绑定时间
      const formattedCards = bankCards.map(card => ({
        ...card,
        bindTimeText: this.formatTime(card.bindTime)
      }));

      this.setData({ bankCards: formattedCards });
      console.log('银行卡列表加载完成:', formattedCards.length);

    } catch (error) {
      console.error('加载银行卡列表失败:', error);
      wx.showToast({
        title: '加载失败',
        icon: 'none'
      });
    }
  },

  // 银行卡点击事件
  onCardTap(e) {
    const card = e.currentTarget.dataset.card;
    console.log('银行卡点击:', card);

    this.setData({
      selectedCard: card,
      showCardModal: true
    });
  },

  // 设为默认银行卡
  onSetDefault(e) {
    e.stopPropagation(); // 阻止事件冒泡
    const cardId = e.currentTarget.dataset.id;
    console.log('设为默认银行卡:', cardId);

    wx.showModal({
      title: '确认操作',
      content: '确定要将此银行卡设为默认吗？',
      success: (res) => {
        if (res.confirm) {
          const bankCards = this.data.bankCards.map(card => ({
            ...card,
            isDefault: card.id === cardId
          }));

          this.setData({ bankCards });

          // 保存到本地存储
          wx.setStorageSync('userBankCards', bankCards);

          wx.showToast({
            title: '设置成功',
            icon: 'success'
          });
        }
      }
    });
  },

  // 编辑银行卡
  onEditCard(e) {
    e.stopPropagation(); // 阻止事件冒泡
    const card = e.currentTarget.dataset.card;
    console.log('编辑银行卡:', card);

    wx.navigateTo({
      url: `/pages/add-bank-card/add-bank-card?mode=edit&cardId=${card.id}`,
      fail: (error) => {
        console.error('导航到编辑页面失败:', error);
        wx.showToast({
          title: '页面跳转失败',
          icon: 'none'
        });
      }
    });
  },

  // 删除银行卡
  onDeleteCard(e) {
    e.stopPropagation(); // 阻止事件冒泡
    const cardId = e.currentTarget.dataset.id;
    const card = this.data.bankCards.find(c => c.id === cardId);
    console.log('删除银行卡:', cardId);

    if (card && card.isDefault && this.data.bankCards.length > 1) {
      wx.showModal({
        title: '无法删除',
        content: '默认银行卡无法删除，请先设置其他银行卡为默认',
        showCancel: false
      });
      return;
    }

    wx.showModal({
      title: '确认删除',
      content: '删除后无法恢复，确定要删除这张银行卡吗？',
      confirmColor: '#d32f2f',
      success: (res) => {
        if (res.confirm) {
          const bankCards = this.data.bankCards.filter(card => card.id !== cardId);

          // 如果删除的是默认卡且还有其他卡，将第一张设为默认
          if (card && card.isDefault && bankCards.length > 0) {
            bankCards[0].isDefault = true;
          }

          this.setData({ bankCards });

          // 保存到本地存储
          wx.setStorageSync('userBankCards', bankCards);

          wx.showToast({
            title: '删除成功',
            icon: 'success'
          });
        }
      }
    });
  },

  // 添加银行卡
  onAddCard() {
    console.log('添加银行卡');
    wx.navigateTo({
      url: '/pages/add-bank-card/add-bank-card?mode=add',
      fail: (error) => {
        console.error('导航到添加页面失败:', error);
        wx.showToast({
          title: '页面跳转失败',
          icon: 'none'
        });
      }
    });
  },

  // 关闭卡片详情弹窗
  onCloseCardModal() {
    this.setData({
      showCardModal: false,
      selectedCard: {}
    });
  },

  // 弹窗内容点击事件（阻止冒泡）
  onModalContentTap(e) {
    e.stopPropagation();
  },

  // 编辑选中的银行卡
  onEditSelectedCard() {
    const card = this.data.selectedCard;
    this.onCloseCardModal();

    wx.navigateTo({
      url: `/pages/add-bank-card/add-bank-card?mode=edit&cardId=${card.id}`,
      fail: (error) => {
        console.error('导航到编辑页面失败:', error);
        wx.showToast({
          title: '页面跳转失败',
          icon: 'none'
        });
      }
    });
  },

  // 格式化时间
  formatTime(timestamp) {
    if (!timestamp) return '';

    const date = new Date(timestamp);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  },

  // 分享功能
  onShareAppMessage() {
    return {
      title: '安全便捷的银行卡管理',
      path: '/pages/bank-card/bank-card'
    };
  }
});