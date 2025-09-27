// pages/login/login.js
const app = getApp();
const authManager = require('../../utils/authManager');

Page({
  data: {
    // 登录方式：phone 或 wechat
    loginType: 'phone',

    // 手机登录是否使用密码（false为验证码登录）
    usePassword: true,

    // 表单数据
    formData: {
      phone: '',
      password: '',
      code: ''
    },

    // 验证码按钮状态
    codeButtonDisabled: false,
    codeButtonText: '获取验证码',
    countdown: 0,

    // 服务条款同意状态
    agreedToTerms: true,

    // 登录按钮是否可用
    canLogin: false,

    // 加载状态
    showLoading: false,
    loadingText: '登录中...'
  },

  onLoad(options) {
    console.log('登录页面加载', options);
    wx.setNavigationBarTitle({ title: '用户登录' });

    // 检查登录状态
    const loginStatus = authManager.checkLoginStatus();
    if (loginStatus.isLoggedIn) {
      console.log('用户已登录，跳转到个人中心');
      wx.showToast({
        title: '欢迎回来',
        icon: 'success'
      });
      setTimeout(() => {
        wx.switchTab({
          url: '/pages/profile/profile'
        });
      }, 1000);
      return;
    } else {
      console.log('用户未登录，显示登录提示');
      // 显示提示：应该在启动时自动登录
      wx.showModal({
        title: '登录提示',
        content: '正常情况下，小程序启动时会自动登录。如果看到此页面，请重新启动小程序。',
        confirmText: '重启小程序',
        cancelText: '手动登录',
        success: (res) => {
          if (res.confirm) {
            wx.reLaunch({
              url: '/pages/index/index'
            });
          }
          // 用户选择手动登录时继续显示登录页面
        }
      });
    }
  },

  // 切换登录方式
  switchLoginType(e) {
    const type = e.currentTarget.dataset.type;
    console.log('切换登录方式:', type);

    this.setData({
      loginType: type,
      formData: {
        phone: '',
        password: '',
        code: ''
      }
    }, () => {
      this.checkCanLogin();
    });
  },

  // 切换手机登录方式（密码/验证码）
  toggleLoginMethod() {
    const usePassword = !this.data.usePassword;
    console.log('切换登录方式:', usePassword ? '密码登录' : '验证码登录');

    this.setData({
      usePassword: usePassword,
      formData: {
        ...this.data.formData,
        password: '',
        code: ''
      }
    }, () => {
      this.checkCanLogin();
    });
  },

  // 输入框内容变化
  onInputChange(e) {
    const field = e.currentTarget.dataset.field;
    const value = e.detail.value;

    this.setData({
      [`formData.${field}`]: value
    }, () => {
      this.checkCanLogin();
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

    // 检查服务条款同意状态
    if (!this.data.agreedToTerms) {
      wx.showToast({
        title: '请先同意服务协议',
        icon: 'none'
      });
      return;
    }

    console.log('获取验证码:', phone);

    // 显示加载
    this.setData({
      showLoading: true,
      loadingText: '发送验证码中...'
    });

    // 模拟发送验证码
    setTimeout(() => {
      this.setData({ showLoading: false });

      wx.showToast({
        title: '验证码已发送\n模拟验证码: 123456',
        icon: 'none',
        duration: 3000
      });

      // 开始倒计时
      this.startCountdown();
    }, 1500);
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

  // 检查是否可以登录
  checkCanLogin() {
    const { formData, usePassword, agreedToTerms, loginType } = this.data;

    let canLogin = false;

    if (loginType === 'phone') {
      if (usePassword) {
        // 密码登录
        canLogin = this.validatePhone(formData.phone) &&
                   formData.password.length >= 6 &&
                   agreedToTerms;
      } else {
        // 验证码登录
        canLogin = this.validatePhone(formData.phone) &&
                   formData.code.length === 6 &&
                   agreedToTerms;
      }
    } else {
      // 微信登录
      canLogin = agreedToTerms;
    }

    this.setData({ canLogin });
  },

  // 手机号登录
  async onPhoneLogin() {
    if (!this.data.canLogin) return;

    const { formData, usePassword } = this.data;
    console.log('手机号登录:', formData, '使用密码:', usePassword);

    // 验证表单
    if (!this.validateLoginForm()) {
      return;
    }

    this.setData({
      showLoading: true,
      loadingText: '登录中...'
    });

    try {
      // 模拟登录请求
      await this.simulateLogin(formData, usePassword);

      this.setData({ showLoading: false });

      // 登录成功
      this.handleLoginSuccess({
        nickName: '用户' + formData.phone.slice(-4),
        phone: formData.phone,
        loginType: 'phone',
        loginTime: Date.now()
      });

    } catch (error) {
      this.setData({ showLoading: false });
      console.error('登录失败:', error);

      wx.showToast({
        title: error.message || '登录失败',
        icon: 'none'
      });
    }
  },

  // 微信登录 - 使用新的认证管理器
  async wechatLogin() {
    if (!this.data.agreedToTerms) {
      wx.showToast({
        title: '请先同意服务协议',
        icon: 'none'
      });
      return;
    }

    console.log('🚀 开始微信登录');

    this.setData({
      showLoading: true,
      loadingText: '微信登录中...'
    });

    try {
      const result = await authManager.wechatLogin();

      this.setData({ showLoading: false });

      if (result.success) {
        console.log('✅ 微信登录成功');
        this.handleLoginSuccess(result.data.userInfo);
      } else {
        console.error('❌ 微信登录失败:', result.message);
        wx.showModal({
          title: '登录失败',
          content: result.message,
          confirmText: '重试',
          cancelText: '取消',
          success: (res) => {
            if (res.confirm) {
              this.wechatLogin();
            }
          }
        });
      }
    } catch (error) {
      this.setData({ showLoading: false });
      console.error('❌ 微信登录异常:', error);
      wx.showToast({
        title: '登录异常，请重试',
        icon: 'none'
      });
    }
  },

  // 处理登录成功
  handleLoginSuccess(userInfo) {
    console.log('登录成功:', userInfo);

    // 保存用户信息
    wx.setStorageSync('userInfo', userInfo);

    wx.showToast({
      title: '登录成功',
      icon: 'success',
      success: () => {
        setTimeout(() => {
          // 跳转到个人中心
          wx.switchTab({
            url: '/pages/profile/profile',
            success: () => {
              // 刷新个人中心页面
              const pages = getCurrentPages();
              const profilePage = pages.find(page => page.route === 'pages/profile/profile');
              if (profilePage && profilePage.onShow) {
                profilePage.onShow();
              }
            }
          });
        }, 1500);
      }
    });
  },

  // 游客登录
  guestLogin() {
    console.log('游客登录');

    const guestInfo = {
      nickName: '游客用户',
      loginType: 'guest',
      loginTime: Date.now(),
      isGuest: true
    };

    wx.setStorageSync('userInfo', guestInfo);

    wx.showToast({
      title: '以游客身份进入',
      icon: 'success',
      success: () => {
        setTimeout(() => {
          wx.switchTab({
            url: '/pages/index/index'
          });
        }, 1500);
      }
    });
  },

  // 跳转到注册页面
  goToRegister() {
    console.log('跳转到注册页面');
    wx.navigateTo({
      url: '/pages/register/register'
    });
  },

  // 跳转到重置密码页面
  goToResetPassword() {
    wx.showToast({
      title: '忘记密码功能开发中',
      icon: 'none'
    });
  },

  // 服务条款变化
  onTermsChange(e) {
    const agreed = e.detail.value.includes('agreed');
    this.setData({ agreedToTerms: agreed }, () => {
      this.checkCanLogin();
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

  // 验证登录表单
  validateLoginForm() {
    const { formData, usePassword } = this.data;

    if (!this.validatePhone(formData.phone)) {
      wx.showToast({
        title: '手机号格式不正确',
        icon: 'none'
      });
      return false;
    }

    if (usePassword) {
      if (!formData.password || formData.password.length < 6) {
        wx.showToast({
          title: '密码至少6位字符',
          icon: 'none'
        });
        return false;
      }
    } else {
      if (formData.code !== '123456') {
        wx.showToast({
          title: '验证码不正确',
          icon: 'none'
        });
        return false;
      }
    }

    return true;
  },

  // 模拟登录请求
  simulateLogin(formData, usePassword) {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        // 模拟登录逻辑
        if (usePassword) {
          // 密码登录 - 模拟密码验证
          if (formData.password === '123456') {
            resolve({ success: true });
          } else {
            reject(new Error('密码错误'));
          }
        } else {
          // 验证码登录
          if (formData.code === '123456') {
            resolve({ success: true });
          } else {
            reject(new Error('验证码错误'));
          }
        }
      }, 2000);
    });
  },

  // 分享功能
  onShareAppMessage() {
    return {
      title: '会员登录，享受专属优惠',
      path: '/pages/login/login'
    };
  }
});