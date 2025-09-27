// pages/customer-service/customer-service.js
Page({
  data: {
    messages: [],
    inputValue: '',
    scrollIntoView: '',
    quickReplies: [
      { id: 1, content: '订单问题' },
      { id: 2, content: '退换货' },
      { id: 3, content: '支付问题' },
      { id: 4, content: '会员权益' },
      { id: 5, content: '商品咨询' }
    ],
    autoReplies: {
      '订单问题': '您好！关于订单问题，您可以在个人中心-我的订单中查看订单状态。如需进一步帮助，请提供订单号。',
      '退换货': '我们支持7天无理由退换货。商品需保持原包装完好，未使用。具体流程请在订单详情中申请退款。',
      '支付问题': '支付遇到问题可以尝试：1.检查网络连接 2.确认银行卡余额 3.联系银行客服。如仍有问题，请拨打客服热线。',
      '会员权益': '会员享有专属折扣、积分奖励、生日礼品等特权。升级VIP可享受更多优惠，详情请查看会员中心。',
      '商品咨询': '您可以在商品详情页查看详细信息，或者直接告诉我您想了解的商品，我来为您介绍。'
    }
  },

  onLoad() {
    wx.setNavigationBarTitle({ title: '客服中心' });
    this.initChat();
  },

  initChat() {
    const welcomeMessage = {
      id: Date.now(),
      type: 'service',
      content: '您好！欢迎联系客服，我是您的专属助手。请问有什么可以帮助您的吗？',
      time: this.formatTime(new Date())
    };

    this.setData({
      messages: [welcomeMessage]
    }, () => {
      this.scrollToBottom();
    });
  },

  onInput(e) {
    this.setData({
      inputValue: e.detail.value
    });
  },

  sendMessage() {
    const content = this.data.inputValue.trim();
    if (!content) return;

    const userMessage = {
      id: Date.now(),
      type: 'user',
      content: content,
      time: this.formatTime(new Date())
    };

    const messages = [...this.data.messages, userMessage];
    this.setData({
      messages,
      inputValue: ''
    }, () => {
      this.scrollToBottom();
      this.autoReply(content);
    });
  },

  sendQuickReply(e) {
    const content = e.currentTarget.dataset.content;
    this.setData({ inputValue: content }, () => {
      this.sendMessage();
    });
  },

  autoReply(userMessage) {
    setTimeout(() => {
      let replyContent = '感谢您的咨询！我们已收到您的消息，将尽快为您处理。';

      // 检查是否有自动回复
      for (const [key, value] of Object.entries(this.data.autoReplies)) {
        if (userMessage.includes(key)) {
          replyContent = value;
          break;
        }
      }

      const serviceMessage = {
        id: Date.now(),
        type: 'service',
        content: replyContent,
        time: this.formatTime(new Date())
      };

      const messages = [...this.data.messages, serviceMessage];
      this.setData({ messages }, () => {
        this.scrollToBottom();
      });
    }, 1000);
  },

  scrollToBottom() {
    if (this.data.messages.length > 0) {
      const lastMessage = this.data.messages[this.data.messages.length - 1];
      this.setData({
        scrollIntoView: `msg-${lastMessage.id}`
      });
    }
  },

  makePhoneCall() {
    wx.makePhoneCall({
      phoneNumber: '400-123-4567'
    });
  },

  showFAQ() {
    const faqContent = [
      'Q: 如何查看订单状态？',
      'A: 在个人中心-我的订单中可查看',
      '',
      'Q: 退货流程是什么？',
      'A: 订单详情-申请退款-填写退货原因',
      '',
      'Q: 会员有什么特权？',
      'A: 专属折扣、积分奖励、生日礼品等'
    ].join('\n');

    wx.showModal({
      title: '常见问题',
      content: faqContent,
      showCancel: false,
      confirmText: '我知道了'
    });
  },

  submitFeedback() {
    wx.showModal({
      title: '意见反馈',
      content: '感谢您的反馈！请通过以下方式联系我们：\n\n📞 客服热线：400-123-4567\n📧 邮箱：service@company.com\n⏰ 服务时间：9:00-22:00',
      showCancel: false,
      confirmText: '好的'
    });
  },

  formatTime(date) {
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${hours}:${minutes}`;
  }
});