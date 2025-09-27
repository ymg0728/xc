// pages/faq/faq.js
Page({
  data: {
    // 搜索关键词
    searchKeyword: '',

    // 当前选择的分类
    currentCategory: 'all',

    // 问题分类
    categories: [
      { key: 'all', name: '全部', icon: '📋' },
      { key: 'order', name: '订单问题', icon: '📦' },
      { key: 'payment', name: '支付问题', icon: '💳' },
      { key: 'member', name: '会员问题', icon: '👑' },
      { key: 'product', name: '商品问题', icon: '🛍️' },
      { key: 'logistics', name: '物流问题', icon: '🚚' },
      { key: 'refund', name: '退款问题', icon: '💰' },
      { key: 'account', name: '账户问题', icon: '👤' }
    ],

    // FAQ数据
    faqList: [
      // 订单相关问题
      {
        id: 1,
        category: 'order',
        question: '如何查看我的订单状态？',
        answer: '您可以通过以下方式查看订单状态：进入"我的"->"订单管理"，选择对应的订单状态查看详细信息。',
        steps: [
          '打开小程序，点击底部"我的"',
          '在个人中心页面点击"我的订单"',
          '选择对应的订单状态标签',
          '点击具体订单查看详细信息'
        ],
        views: 1580,
        expanded: false
      },
      {
        id: 2,
        category: 'order',
        question: '订单提交后可以修改收货地址吗？',
        answer: '订单提交后，如果订单状态为"待发货"，您可以联系客服协助修改收货地址。如果订单已发货，则无法修改地址。',
        steps: [
          '进入"我的订单"页面',
          '找到需要修改地址的订单',
          '点击"联系客服"按钮',
          '向客服说明需要修改的新地址信息'
        ],
        views: 1240,
        expanded: false
      },
      {
        id: 3,
        category: 'order',
        question: '如何取消订单？',
        answer: '待付款状态的订单可以直接取消，已付款订单需要申请退款。',
        steps: [
          '进入"我的订单"页面',
          '找到需要取消的订单',
          '如果是待付款订单，点击"取消订单"',
          '如果是已付款订单，点击"申请退款"'
        ],
        views: 890,
        expanded: false
      },

      // 支付相关问题
      {
        id: 4,
        category: 'payment',
        question: '支持哪些支付方式？',
        answer: '我们支持微信支付、支付宝、银行卡支付以及余额支付等多种支付方式。',
        steps: [
          '选择商品加入购物车',
          '进入结算页面',
          '选择您偏好的支付方式',
          '完成支付流程'
        ],
        views: 2100,
        expanded: false
      },
      {
        id: 5,
        category: 'payment',
        question: '支付失败怎么办？',
        answer: '支付失败可能由网络问题、银行卡余额不足等原因造成。请检查网络连接和账户余额后重试。',
        steps: [
          '检查网络连接是否正常',
          '确认银行卡或支付账户余额充足',
          '重新发起支付',
          '如问题持续存在，请联系客服'
        ],
        views: 760,
        expanded: false
      },

      // 会员相关问题
      {
        id: 6,
        category: 'member',
        question: '如何升级会员等级？',
        answer: '会员等级根据您的消费金额和积分自动升级，您也可以直接购买对应等级的会员套餐。',
        steps: [
          '进入"个人中心"页面',
          '点击"我的会员"查看当前等级',
          '点击"立即升级"查看升级条件',
          '完成消费或购买会员套餐'
        ],
        relatedLinks: [
          { title: '会员等级详情', url: '/pages/member/member' },
          { title: '会员权益说明', url: '/pages/member-upgrade/member-upgrade' }
        ],
        views: 1950,
        expanded: false
      },
      {
        id: 7,
        category: 'member',
        question: '会员有什么特权？',
        answer: '会员享有专属折扣、优先客服、生日特权、积分翻倍等多项特权。不同等级享受不同特权。',
        views: 1420,
        expanded: false
      },

      // 商品相关问题
      {
        id: 8,
        category: 'product',
        question: '商品图片与实物不符怎么办？',
        answer: '如果收到的商品与描述不符，您可以申请退换货。我们承诺7天无理由退换货。',
        steps: [
          '进入"我的订单"页面',
          '找到对应的订单',
          '点击"申请退款"或"申请退货"',
          '填写退货原因并上传照片',
          '等待客服审核处理'
        ],
        views: 680,
        expanded: false
      },
      {
        id: 9,
        category: 'product',
        question: '如何查看商品的详细规格？',
        answer: '点击商品进入详情页，向下滑动可以看到详细的商品规格、参数和说明。',
        steps: [
          '在商品列表点击感兴趣的商品',
          '进入商品详情页面',
          '向下滑动查看商品介绍',
          '查看规格参数和详细说明'
        ],
        views: 520,
        expanded: false
      },

      // 物流相关问题
      {
        id: 10,
        category: 'logistics',
        question: '如何查看物流信息？',
        answer: '订单发货后，您可以在订单详情页面查看物流跟踪信息。',
        steps: [
          '进入"我的订单"页面',
          '找到已发货的订单',
          '点击"查看物流"',
          '查看详细的物流跟踪信息'
        ],
        views: 1350,
        expanded: false
      },
      {
        id: 11,
        category: 'logistics',
        question: '一般多久可以收到商品？',
        answer: '一般情况下，您的订单会在1-2个工作日内发货，发货后2-5个工作日内送达。具体时间因地区而异。',
        views: 1100,
        expanded: false
      },

      // 退款相关问题
      {
        id: 12,
        category: 'refund',
        question: '退款多久到账？',
        answer: '退款申请审核通过后，资金会在1-7个工作日内退回到您的原支付账户。',
        steps: [
          '提交退款申请',
          '等待客服审核（1-2个工作日）',
          '审核通过后自动发起退款',
          '资金退回原支付账户（1-7个工作日）'
        ],
        views: 980,
        expanded: false
      },

      // 账户相关问题
      {
        id: 13,
        category: 'account',
        question: '如何修改个人资料？',
        answer: '您可以在个人中心页面点击头像进入个人资料页面进行修改。',
        steps: [
          '进入"个人中心"页面',
          '点击头像区域',
          '进入个人资料编辑页面',
          '修改需要更新的信息',
          '保存修改'
        ],
        views: 640,
        expanded: false
      },
      {
        id: 14,
        category: 'account',
        question: '忘记密码怎么办？',
        answer: '如果忘记密码，可以通过手机验证码重置密码。',
        steps: [
          '在登录页面点击"忘记密码"',
          '输入注册时的手机号',
          '获取并输入手机验证码',
          '设置新密码',
          '完成密码重置'
        ],
        views: 450,
        expanded: false
      }
    ],

    // 热门问题
    hotQuestions: [],

    // 筛选后的FAQ列表
    filteredFAQs: []
  },

  onLoad() {
    console.log('FAQ页面加载');
    this.initData();
  },

  // 初始化数据
  initData() {
    // 设置热门问题（按浏览量排序前5个）
    const hotQuestions = this.data.faqList
      .sort((a, b) => b.views - a.views)
      .slice(0, 5);

    this.setData({
      hotQuestions,
      filteredFAQs: this.data.faqList
    });
  },

  // 搜索输入
  onSearchInput(e) {
    const searchKeyword = e.detail.value;
    this.setData({ searchKeyword });
    this.filterFAQs();
  },

  // 搜索确认
  onSearchConfirm() {
    this.filterFAQs();
  },

  // 分类切换
  onCategoryChange(e) {
    const category = e.currentTarget.dataset.category;
    this.setData({ currentCategory: category });
    this.filterFAQs();
  },

  // 筛选FAQ
  filterFAQs() {
    const { faqList, currentCategory, searchKeyword } = this.data;
    let filteredFAQs = faqList;

    // 按分类筛选
    if (currentCategory !== 'all') {
      filteredFAQs = filteredFAQs.filter(faq => faq.category === currentCategory);
    }

    // 按关键词搜索
    if (searchKeyword.trim()) {
      const keyword = searchKeyword.trim().toLowerCase();
      filteredFAQs = filteredFAQs.filter(faq =>
        faq.question.toLowerCase().includes(keyword) ||
        faq.answer.toLowerCase().includes(keyword)
      );
    }

    this.setData({ filteredFAQs });
  },

  // 切换FAQ展开/收起
  onToggleFAQ(e) {
    const index = e.currentTarget.dataset.index;
    const filteredFAQs = this.data.filteredFAQs;

    filteredFAQs[index].expanded = !filteredFAQs[index].expanded;

    this.setData({ filteredFAQs });

    // 记录查看次数
    this.recordView(filteredFAQs[index].id);
  },

  // 记录查看次数
  recordView(faqId) {
    const faqList = this.data.faqList;
    const faqIndex = faqList.findIndex(faq => faq.id === faqId);

    if (faqIndex > -1) {
      faqList[faqIndex].views += 1;
      this.setData({ faqList });
    }
  },

  // 反馈按钮
  onFeedback(e) {
    const { index, type } = e.currentTarget.dataset;
    const filteredFAQs = this.data.filteredFAQs;

    filteredFAQs[index].userFeedback = type;
    this.setData({ filteredFAQs });

    wx.showToast({
      title: type === 'yes' ? '感谢您的反馈！' : '我们会继续改进',
      icon: 'success',
      duration: 2000
    });

    // 如果用户反馈没帮助，询问是否需要联系客服
    if (type === 'no') {
      setTimeout(() => {
        wx.showModal({
          title: '需要更多帮助吗？',
          content: '看起来这个回答没有解决您的问题，是否需要联系客服获得更专业的帮助？',
          confirmText: '联系客服',
          cancelText: '暂不需要',
          success: (res) => {
            if (res.confirm) {
              this.contactService();
            }
          }
        });
      }, 2000);
    }
  },

  // 相关链接点击
  onLinkTap(e) {
    const link = e.currentTarget.dataset.link;

    if (link.url) {
      wx.navigateTo({
        url: link.url,
        fail: (err) => {
          console.error('页面跳转失败:', err);
          wx.showToast({
            title: '页面跳转失败',
            icon: 'none'
          });
        }
      });
    }
  },

  // 热门问题点击
  onHotQuestionTap(e) {
    const question = e.currentTarget.dataset.question;

    // 找到对应的FAQ并展开
    const filteredFAQs = this.data.faqList;
    const targetIndex = filteredFAQs.findIndex(faq => faq.id === question.id);

    if (targetIndex > -1) {
      // 重置所有展开状态
      filteredFAQs.forEach(faq => faq.expanded = false);

      // 展开目标问题
      filteredFAQs[targetIndex].expanded = true;

      this.setData({
        filteredFAQs,
        currentCategory: 'all',
        searchKeyword: ''
      });

      // 滚动到对应位置
      wx.pageScrollTo({
        selector: `.faq-item:nth-child(${targetIndex + 1})`,
        duration: 300
      });

      // 记录查看次数
      this.recordView(question.id);
    }
  },

  // 在线客服
  onlineService() {
    wx.navigateTo({
      url: '/pages/customer-service/customer-service',
      success: () => {
        console.log('跳转到在线客服');
      },
      fail: (err) => {
        console.error('跳转失败:', err);
        wx.showToast({
          title: '页面跳转失败',
          icon: 'none'
        });
      }
    });
  },

  // 电话客服
  phoneService() {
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

  // 联系客服
  contactService() {
    wx.showActionSheet({
      itemList: ['在线客服', '电话客服'],
      success: (res) => {
        if (res.tapIndex === 0) {
          this.onlineService();
        } else if (res.tapIndex === 1) {
          this.phoneService();
        }
      }
    });
  },

  // 分享功能
  onShareAppMessage() {
    return {
      title: '常见问题解答 - 快速找到您需要的答案',
      path: '/pages/faq/faq'
    };
  }
});