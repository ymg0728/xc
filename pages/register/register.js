// pages/register/register.js
const app = getApp();

Page({
  data: {
    // 表单数据
    formData: {
      phone: '',
      code: '',
      nickname: '',
      inviteCode: ''
    },

    // 验证码按钮状态
    codeButtonDisabled: false,
    codeButtonText: '获取验证码',
    countdown: 0,

    // 服务条款同意状态
    agreedToTerms: false,

    // 注册按钮是否可用
    canRegister: false
  },

  onLoad(options) {
    console.log('注册页面加载', options);
  },

  // 输入框内容变化处理
  onInputChange(e) {
    const field = e.currentTarget.dataset.field;
    const value = e.detail.value;

    this.setData({
      [`formData.${field}`]: value
    }, () => {
      this.checkCanRegister();
    });
  },

  // 获取验证码
  getVerificationCode() {
    const phone = this.data.formData.phone;

    // 验证手机号
    if (!this.validatePhone(phone)) {
      wx.showToast({
        title: '请输入正确的手机号',
        icon: 'none'
      });
      return;
    }

    // 发送验证码（模拟）
    wx.showLoading({ title: '发送中...' });

    setTimeout(() => {
      wx.hideLoading();

      // 模拟验证码：123456
      wx.showToast({
        title: '验证码已发送\n模拟验证码: 123456',
        icon: 'none',
        duration: 3000
      });

      // 开始倒计时
      this.startCountdown();
    }, 1000);
  },

  // 开始倒计时
  startCountdown() {
    let countdown = 60;
    this.setData({
      codeButtonDisabled: true,
      countdown: countdown,
      codeButtonText: `${countdown}s后重发`
    });

    const timer = setInterval(() => {
      countdown--;
      if (countdown <= 0) {
        clearInterval(timer);
        this.setData({
          codeButtonDisabled: false,
          codeButtonText: '重新获取',
          countdown: 0
        });
      } else {
        this.setData({
          codeButtonText: `${countdown}s后重发`,
          countdown: countdown
        });
      }
    }, 1000);
  },

  // 服务条款复选框变化
  onTermsChange(e) {
    const agreed = e.detail.value.includes('agreed');
    this.setData({ agreedToTerms: agreed }, () => {
      this.checkCanRegister();
    });
  },

  // 检查是否可以注册
  checkCanRegister() {
    const { formData, agreedToTerms } = this.data;
    const canRegister = formData.phone.length === 11 &&
                       formData.code.length === 6 &&
                       formData.nickname.length > 0 &&
                       agreedToTerms;

    this.setData({ canRegister });
  },

  // 注册提交
  onRegister(e) {
    const formData = e.detail.value;
    console.log('提交注册数据:', formData);

    // 验证表单数据
    if (!this.validateForm(formData)) {
      return;
    }

    wx.showLoading({ title: '注册中...' });

    // 模拟注册请求
    setTimeout(() => {
      wx.hideLoading();

      // 模拟注册成功
      const userInfo = {
        nickName: formData.nickname,
        phone: formData.phone,
        loginType: 'phone',
        registerTime: new Date().getTime(),
        inviteCode: formData.inviteCode
      };

      // 保存用户信息
      wx.setStorageSync('userInfo', userInfo);

      wx.showModal({
        title: '注册成功',
        content: '欢迎加入我们！现在享受普通会员特权。',
        showCancel: false,
        confirmText: '开始使用',
        success: () => {
          // 返回个人中心并刷新
          wx.navigateBack({
            delta: 1
          });
        }
      });
    }, 2000);
  },

  // 微信一键登录
  wechatLogin() {
    wx.getUserProfile({
      desc: '用于完善会员资料',
      success: (res) => {
        console.log('微信授权成功:', res.userInfo);

        const userInfo = {
          ...res.userInfo,
          loginType: 'wechat',
          registerTime: new Date().getTime()
        };

        wx.setStorageSync('userInfo', userInfo);

        wx.showToast({
          title: '登录成功',
          icon: 'success',
          success: () => {
            setTimeout(() => {
              wx.navigateBack({ delta: 1 });
            }, 1500);
          }
        });
      },
      fail: () => {
        wx.showToast({
          title: '授权失败',
          icon: 'none'
        });
      }
    });
  },

  // 跳转登录页面
  goToLogin() {
    console.log('跳转到登录页面');
    wx.navigateTo({
      url: '/pages/login/login'
    });
  },

  // 显示服务条款
  showTerms() {
    wx.showModal({
      title: '用户服务协议',
      content: '1. 用户应当遵守法律法规...\n2. 保护用户隐私信息...\n3. 提供优质服务...\n4. 违规处理机制...',
      showCancel: false
    });
  },

  // 显示隐私政策
  showPrivacy() {
    wx.showModal({
      title: '隐私政策',
      content: '1. 信息收集范围...\n2. 信息使用目的...\n3. 信息保护措施...\n4. 用户权利说明...',
      showCancel: false
    });
  },

  // 验证手机号
  validatePhone(phone) {
    const phoneRegex = /^1[3-9]\d{9}$/;
    return phoneRegex.test(phone);
  },

  // 验证表单
  validateForm(formData) {
    if (!this.validatePhone(formData.phone)) {
      wx.showToast({
        title: '手机号格式不正确',
        icon: 'none'
      });
      return false;
    }

    if (formData.code !== '123456') {
      wx.showToast({
        title: '验证码不正确',
        icon: 'none'
      });
      return false;
    }

    if (!formData.nickname || formData.nickname.length < 2) {
      wx.showToast({
        title: '昵称至少2个字符',
        icon: 'none'
      });
      return false;
    }

    return true;
  }
});