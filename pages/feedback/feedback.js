// pages/feedback/feedback.js
Page({
  data: {
    // 选中的反馈类型
    selectedType: '',

    // 反馈类型选项
    feedbackTypes: [
      {
        type: 'complaint',
        icon: '😠',
        title: '投诉',
        description: '对服务或商品不满意，需要投诉处理'
      },
      {
        type: 'suggestion',
        icon: '💡',
        title: '建议',
        description: '对我们的产品或服务提出改进建议'
      },
      {
        type: 'compliment',
        icon: '👍',
        title: '表扬',
        description: '对优质服务或商品给予表扬'
      },
      {
        type: 'other',
        icon: '📝',
        title: '其他',
        description: '其他类型的反馈或咨询'
      }
    ],

    // 反馈数据
    feedbackData: {
      subject: '',
      content: '',
      orderNumber: ''
    },

    // 优先级选项
    priorityLevels: [
      { level: 'low', icon: '🟢', text: '一般', color: '#28a745' },
      { level: 'medium', icon: '🟡', text: '重要', color: '#ffc107' },
      { level: 'high', icon: '🔴', text: '紧急', color: '#dc3545' }
    ],
    selectedPriority: 'low',

    // 联系方式
    contactInfo: {
      name: '',
      phone: '',
      email: ''
    },

    // 联系方式偏好
    contactMethods: [
      { method: 'phone', icon: '📞', text: '电话' },
      { method: 'email', icon: '📧', text: '邮箱' },
      { method: 'wechat', icon: '💬', text: '微信' }
    ],
    selectedContactMethod: 'phone',

    // 上传的图片
    uploadedImages: [],

    // 相关订单信息
    relatedOrder: null,

    // 处理流程步骤
    processSteps: [
      {
        step: 1,
        title: '提交反馈',
        description: '填写详细信息并提交',
        timeframe: '立即'
      },
      {
        step: 2,
        title: '系统分配',
        description: '系统自动分配给相关部门',
        timeframe: '5分钟内'
      },
      {
        step: 3,
        title: '专员处理',
        description: '专业客服团队跟进处理',
        timeframe: '24小时内'
      },
      {
        step: 4,
        title: '结果反馈',
        description: '处理结果通知给您',
        timeframe: '3-7个工作日'
      }
    ],

    // 常见问题
    commonQuestions: [
      { id: 1, icon: '📦', question: '订单配送问题' },
      { id: 2, icon: '💰', question: '退款到账时间' },
      { id: 3, icon: '🔄', question: '如何申请退换货' },
      { id: 4, icon: '👑', question: '会员权益说明' }
    ],

    // 历史反馈记录
    historyFeedbacks: [],

    // 提交状态
    submitting: false,
    canSubmit: false
  },

  onLoad(options) {
    console.log('投诉建议页面加载', options);

    // 如果有预设类型，自动选中
    if (options.type) {
      this.setData({ selectedType: options.type });
    }

    // 加载用户信息和历史记录
    this.loadUserInfo();
    this.loadHistoryFeedbacks();
  },

  // 加载用户信息
  loadUserInfo() {
    const userInfo = wx.getStorageSync('userInfo');
    if (userInfo) {
      this.setData({
        'contactInfo.name': userInfo.name || '',
        'contactInfo.phone': userInfo.phone || '',
        'contactInfo.email': userInfo.email || ''
      });
      this.validateForm();
    }
  },

  // 加载历史反馈记录
  loadHistoryFeedbacks() {
    // 模拟API调用
    setTimeout(() => {
      const mockHistory = [
        {
          id: 1,
          subject: '订单配送延迟问题',
          content: '我的订单已经超过预计配送时间3天了...',
          type: 'complaint',
          typeText: '投诉',
          status: 'resolved',
          statusText: '已解决',
          submitDate: '2024-11-25',
          priority: 'medium'
        },
        {
          id: 2,
          subject: '希望增加更多支付方式',
          content: '建议增加花呗、白条等支付方式...',
          type: 'suggestion',
          typeText: '建议',
          status: 'processing',
          statusText: '处理中',
          submitDate: '2024-11-20',
          priority: 'low'
        }
      ];

      this.setData({ historyFeedbacks: mockHistory });
    }, 500);
  },

  // 反馈类型选择
  onTypeSelect(e) {
    const type = e.currentTarget.dataset.type;
    this.setData({ selectedType: type });
    this.validateForm();
  },

  // 主题输入
  onSubjectInput(e) {
    this.setData({ 'feedbackData.subject': e.detail.value });
    this.validateForm();
  },

  // 内容输入
  onContentInput(e) {
    this.setData({ 'feedbackData.content': e.detail.value });
    this.validateForm();
  },

  // 优先级选择
  onPrioritySelect(e) {
    const level = e.currentTarget.dataset.level;
    this.setData({ selectedPriority: level });
  },

  // 订单号输入
  onOrderNumberInput(e) {
    this.setData({ 'feedbackData.orderNumber': e.detail.value });
  },

  // 搜索订单
  searchOrder() {
    const orderNumber = this.data.feedbackData.orderNumber.trim();
    if (!orderNumber) {
      wx.showToast({
        title: '请输入订单号',
        icon: 'none'
      });
      return;
    }

    wx.showLoading({ title: '搜索中...' });

    // 模拟API搜索
    setTimeout(() => {
      const mockOrder = {
        orderNumber: orderNumber,
        date: '2024-11-20',
        amount: '299.00',
        status: '已完成'
      };

      this.setData({ relatedOrder: mockOrder });
      wx.hideLoading();
      wx.showToast({
        title: '订单找到了',
        icon: 'success'
      });
    }, 1000);
  },

  // 联系人姓名输入
  onNameInput(e) {
    this.setData({ 'contactInfo.name': e.detail.value });
    this.validateForm();
  },

  // 联系电话输入
  onPhoneInput(e) {
    this.setData({ 'contactInfo.phone': e.detail.value });
    this.validateForm();
  },

  // 邮箱输入
  onEmailInput(e) {
    this.setData({ 'contactInfo.email': e.detail.value });
  },

  // 联系方式偏好选择
  onContactMethodSelect(e) {
    const method = e.currentTarget.dataset.method;
    this.setData({ selectedContactMethod: method });
  },

  // 图片上传
  uploadImage() {
    const maxImages = 5;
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

        // 简化处理，实际应该检查文件大小和格式
        const newImages = [...this.data.uploadedImages, ...tempFilePaths];
        this.setData({ uploadedImages: newImages });

        wx.showToast({
          title: '图片上传成功',
          icon: 'success'
        });
      },
      fail: (err) => {
        console.error('图片上传失败:', err);
        wx.showToast({
          title: '图片上传失败',
          icon: 'none'
        });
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

  // 表单验证
  validateForm() {
    const {
      selectedType,
      feedbackData,
      contactInfo
    } = this.data;

    const hasType = !!selectedType;
    const hasSubject = feedbackData.subject.trim().length > 0;
    const hasContent = feedbackData.content.trim().length > 0;
    const hasName = contactInfo.name.trim().length > 0;
    const hasPhone = contactInfo.phone.trim().length > 0;

    const canSubmit = hasType && hasSubject && hasContent && hasName && hasPhone;
    this.setData({ canSubmit });
  },

  // 提交反馈
  async submitFeedback() {
    if (!this.data.canSubmit || this.data.submitting) return;

    this.setData({ submitting: true });

    try {
      // 构建提交数据
      const submitData = {
        type: this.data.selectedType,
        subject: this.data.feedbackData.subject.trim(),
        content: this.data.feedbackData.content.trim(),
        priority: this.data.selectedPriority,
        contactInfo: this.data.contactInfo,
        contactMethod: this.data.selectedContactMethod,
        orderNumber: this.data.feedbackData.orderNumber.trim(),
        images: this.data.uploadedImages,
        submitTime: new Date().toISOString()
      };

      console.log('提交反馈数据:', submitData);

      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 2000));

      // 提交成功
      wx.showToast({
        title: '反馈提交成功',
        icon: 'success',
        duration: 2000
      });

      // 清空表单或跳转到结果页
      setTimeout(() => {
        this.showSubmitResult(submitData);
      }, 2000);

    } catch (error) {
      console.error('提交反馈失败:', error);
      wx.showToast({
        title: '提交失败，请重试',
        icon: 'none'
      });
    } finally {
      this.setData({ submitting: false });
    }
  },

  // 显示提交结果
  showSubmitResult(submitData) {
    const feedbackId = 'FB' + Date.now();

    wx.showModal({
      title: '提交成功',
      content: `您的反馈已提交成功！\n\n反馈编号：${feedbackId}\n处理时间：24小时内\n\n我们会通过您选择的联系方式及时反馈处理结果。`,
      confirmText: '查看进度',
      cancelText: '返回',
      success: (res) => {
        if (res.confirm) {
          // 跳转到反馈详情页面
          wx.navigateTo({
            url: `/pages/feedback-detail/feedback-detail?id=${feedbackId}`,
            fail: () => {
              // 如果详情页面不存在，暂时返回上一页
              wx.navigateBack();
            }
          });
        } else {
          wx.navigateBack();
        }
      }
    });
  },

  // 跳转到FAQ页面
  goToFAQPage() {
    wx.navigateTo({
      url: '/pages/faq/faq',
      fail: (err) => {
        console.error('跳转FAQ页面失败:', err);
        wx.showToast({
          title: '页面跳转失败',
          icon: 'none'
        });
      }
    });
  },

  // 跳转到特定FAQ问题
  goToFAQ(e) {
    const question = e.currentTarget.dataset.question;
    wx.navigateTo({
      url: `/pages/faq/faq?question=${question.id}`,
      fail: (err) => {
        console.error('跳转FAQ失败:', err);
        this.goToFAQPage();
      }
    });
  },

  // 查看反馈详情
  viewFeedbackDetail(e) {
    const feedback = e.currentTarget.dataset.feedback;
    wx.navigateTo({
      url: `/pages/feedback-detail/feedback-detail?id=${feedback.id}`,
      fail: () => {
        wx.showToast({
          title: '功能开发中',
          icon: 'none'
        });
      }
    });
  },

  // 查看全部历史记录
  viewAllHistory() {
    wx.navigateTo({
      url: '/pages/feedback-history/feedback-history',
      fail: () => {
        wx.showToast({
          title: '功能开发中',
          icon: 'none'
        });
      }
    });
  },

  // 联系在线客服
  contactOnlineService() {
    wx.navigateTo({
      url: '/pages/customer-service/customer-service?source=feedback',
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
      title: '投诉建议 - 您的声音，我们的改进动力',
      path: '/pages/feedback/feedback'
    };
  }
});