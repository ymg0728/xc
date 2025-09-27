// components/modern-login/modern-login.js
const authManager = require('../../utils/authManager');

Component({
  /**
   * 组件的属性列表
   */
  properties: {
    show: {
      type: Boolean,
      value: false
    },
    appName: {
      type: String,
      value: '正式小程序'
    }
  },

  /**
   * 组件的初始数据
   */
  data: {
    showLogin: false,
    loginLoading: false,
    agreedPrivacy: true,
    showOtherOptions: false
  },

  /**
   * 组件生命周期
   */
  lifetimes: {
    attached() {
      console.log('🎨 现代登录组件已加载');
    }
  },

  /**
   * 组件的方法列表
   */
  methods: {
    /**
     * 🎯 显示/隐藏登录弹窗
     */
    toggleLogin(show) {
      this.setData({
        showLogin: show !== undefined ? show : !this.data.showLogin
      });

      if (this.data.showLogin) {
        // 显示登录弹窗时，进行真机环境诊断
        const authManager = require('../../utils/authManager');
        authManager.diagnoseRealDeviceEnvironment();
      }
    },


    /**
     * 📲 微信获取手机号
     */
    async onGetPhoneNumber(e) {
      console.log('📲 用户点击获取手机号按钮');
      console.log('📱 真机环境检测 - errMsg:', e.detail.errMsg);
      console.log('📱 真机环境检测 - 完整detail:', JSON.stringify(e.detail));
      console.log('📱 运行环境:', wx.getAccountInfoSync());

      if (!this.data.agreedPrivacy) {
        wx.showToast({
          title: '请先同意隐私政策',
          icon: 'none'
        });
        return;
      }

      // 增强的手机号获取检查 - 适配真机环境
      if (e.detail.errMsg === 'getPhoneNumber:ok' || (e.detail.encryptedData && e.detail.iv)) {
        this.setData({ loginLoading: true });

        // 设置登录超时保护（30秒）
        const loginTimeout = setTimeout(() => {
          console.log('⚠️ 登录超时，重置状态');
          this.setData({ loginLoading: false });
          wx.showModal({
            title: '登录超时',
            content: '登录时间过长，可能是网络问题或真机环境兼容性问题。请重试或联系技术支持。',
            confirmText: '重试',
            cancelText: '取消'
          });
        }, 30000);

        try {
          // 使用真实的手机号信息进行登录
          const phoneNumberData = e.detail;
          console.log('✅ 获取手机号成功', phoneNumberData);

          // 执行登录流程
          const loginResult = await this.performPhoneLogin(phoneNumberData);

          // 清除超时定时器
          clearTimeout(loginTimeout);

          if (loginResult.success) {
            console.log('✅ 手机号登录成功');

            wx.showToast({
              title: '登录成功',
              icon: 'success',
              duration: 1500
            });

            // 延迟关闭登录弹窗
            setTimeout(() => {
              this.toggleLogin(false);
              this.triggerEvent('loginSuccess', loginResult.data);
            }, 1500);

          } else {
            throw new Error(loginResult.message);
          }

        } catch (error) {
          // 清除超时定时器
          clearTimeout(loginTimeout);
          console.error('❌ 手机号登录失败:', error);
          wx.showModal({
            title: '登录失败',
            content: error.message || '登录失败，请重试',
            confirmText: '重试',
            cancelText: '取消',
            success: (res) => {
              if (res.confirm) {
                // 用户选择重试
                setTimeout(() => {
                  this.onGetPhoneNumber(e);
                }, 500);
              }
            }
          });
        } finally {
          this.setData({ loginLoading: false });
        }

      } else {
        console.log('❌ 获取手机号失败 - errMsg:', e.detail.errMsg);
        console.log('❌ 详细错误信息:', JSON.stringify(e.detail));

        // 根据不同错误提供不同的提示
        let errorMessage = '需要手机号授权才能登录';
        if (e.detail.errMsg.includes('fail')) {
          errorMessage = '获取手机号失败，请重试';
        } else if (e.detail.errMsg.includes('cancel')) {
          errorMessage = '您取消了手机号授权';
        } else if (e.detail.errMsg.includes('deny')) {
          errorMessage = '手机号授权被拒绝';
        }

        wx.showModal({
          title: '登录失败',
          content: `${errorMessage}\n\n错误信息: ${e.detail.errMsg}\n\n这是真机环境调试信息，如需帮助请截图`,
          confirmText: '重试',
          cancelText: '取消',
          success: (res) => {
            if (res.confirm) {
              console.log('👤 用户选择重试获取手机号');
            }
          }
        });
      }
    },

    /**
     * 🔐 执行手机号登录
     */
    async performPhoneLogin(phoneData) {
      console.log('🔐 开始手机号登录流程');

      try {
        // 1. 获取微信登录code
        const loginCode = await authManager.getWechatLoginCode();
        if (!loginCode.success) {
          throw new Error('获取登录凭证失败');
        }

        // 2. 模拟后端验证手机号和登录
        const authResult = await this.simulatePhoneAuth({
          code: loginCode.code,
          phoneData: phoneData
        });

        if (!authResult.success) {
          throw new Error(authResult.message);
        }

        // 3. 保存登录状态
        await authManager.saveLoginState(authResult.data);

        console.log('✅ 手机号登录流程完成');
        return {
          success: true,
          data: authResult.data
        };

      } catch (error) {
        console.error('❌ 手机号登录流程失败:', error);
        return {
          success: false,
          message: error.message || '登录失败'
        };
      }
    },

    /**
     * 🔒 模拟后端手机号认证
     */
    async simulatePhoneAuth({ code, phoneData }) {
      console.log('🔒 模拟后端手机号认证...');

      // 模拟网络请求延迟
      await new Promise(resolve => setTimeout(resolve, 1500));

      try {
        const timestamp = Date.now();
        const phoneNumber = this.data.phoneNumber || '138****8888';

        // 生成用户信息
        const userInfo = {
          nickName: `手机用户${phoneNumber.slice(-4)}`,
          avatarUrl: '/images/default-avatar.svg',
          phoneNumber: phoneNumber,
          loginType: 'phone',
          loginTime: timestamp,
          openid: `phone_${timestamp}`,
          unionid: `phone_union_${timestamp}`
        };

        // 生成认证数据
        const authData = {
          token: this.generateToken(code, phoneNumber, timestamp),
          userInfo: userInfo,
          expiresIn: 7 * 24 * 60 * 60 * 1000 // 7天
        };

        console.log('✅ 后端手机号认证成功');
        return {
          success: true,
          data: authData
        };

      } catch (error) {
        console.error('❌ 后端手机号认证失败:', error);
        return {
          success: false,
          message: '认证失败，请重试'
        };
      }
    },

    /**
     * 🎫 生成登录token
     */
    generateToken(code, phoneNumber, timestamp) {
      console.log('🎫 generateToken 开始执行，参数:', { code, phoneNumber, timestamp });
      const baseString = `${code}_${phoneNumber}_${timestamp}`;
      console.log('🎫 baseString 生成:', baseString);

      try {
        const arrayBuffer = this.stringToArrayBuffer(baseString);
        console.log('🎫 arrayBuffer 生成成功');
        const base64Result = wx.arrayBufferToBase64(arrayBuffer);
        console.log('🎫 base64 编码成功:', base64Result.length);
        const token = base64Result.replace(/[+/=]/g, '') + '_phone';
        console.log('🎫 token 生成成功:', token);
        return token;
      } catch (error) {
        console.error('🎫 generateToken 执行失败:', error);
        throw error;
      }
    },

    /**
     * 🔧 字符串转ArrayBuffer (微信小程序兼容)
     */
    stringToArrayBuffer(str) {
      console.log('🔧 stringToArrayBuffer 开始执行，字符串长度:', str.length);

      try {
        // 优先使用TextEncoder
        if (typeof TextEncoder !== 'undefined') {
          console.log('🔧 使用 TextEncoder 编码');
          const encoder = new TextEncoder();
          const result = encoder.encode(str);
          console.log('🔧 TextEncoder 编码成功，buffer长度:', result.length);
          return result;
        }
      } catch (error) {
        console.log('📱 TextEncoder不可用，使用备用方法:', error);
      }

      // 备用方法：手动转换
      console.log('🔧 使用备用方法手动转换');
      const bytes = new Uint8Array(str.length);
      for (let i = 0; i < str.length; i++) {
        bytes[i] = str.charCodeAt(i);
      }
      console.log('🔧 手动转换完成，buffer长度:', bytes.buffer.byteLength);
      return bytes.buffer;
    },

    /**
     * 💬 微信登录
     */
    async wechatLogin() {
      console.log('💬 用户点击微信登录');
      console.log('📱 真机环境 - 微信登录开始');

      if (!this.data.agreedPrivacy) {
        wx.showToast({
          title: '请先同意隐私政策',
          icon: 'none'
        });
        return;
      }

      this.setData({ loginLoading: true });

      // 设置微信登录超时保护（30秒）
      const wechatLoginTimeout = setTimeout(() => {
        console.log('⚠️ 微信登录超时，重置状态');
        this.setData({ loginLoading: false });
        wx.showModal({
          title: '微信登录超时',
          content: '微信登录时间过长，可能是网络问题或微信接口响应慢。请重试。',
          confirmText: '重试',
          cancelText: '取消'
        });
      }, 30000);

      try {
        console.log('📱 真机环境 - 调用authManager.wechatLogin()');
        const loginResult = await authManager.wechatLogin();
        console.log('📱 真机环境 - 微信登录结果:', JSON.stringify(loginResult));

        // 清除超时定时器
        clearTimeout(wechatLoginTimeout);

        if (loginResult.success) {
          console.log('✅ 微信登录成功');

          wx.showToast({
            title: '登录成功',
            icon: 'success',
            duration: 1500
          });

          setTimeout(() => {
            this.toggleLogin(false);
            this.triggerEvent('loginSuccess', loginResult.data);
          }, 1500);

        } else {
          throw new Error(loginResult.message);
        }

      } catch (error) {
        // 清除超时定时器
        clearTimeout(wechatLoginTimeout);
        console.error('❌ 微信登录失败:', error);
        wx.showToast({
          title: error.message || '登录失败',
          icon: 'none'
        });
      } finally {
        this.setData({ loginLoading: false });
      }
    },

    /**
     * 📋 显示其他登录选项
     */
    showOtherOptions() {
      this.setData({
        showOtherOptions: true
      });
    },

    /**
     * ❌ 隐藏其他登录选项
     */
    hideOtherOptions() {
      this.setData({
        showOtherOptions: false
      });
    },

    /**
     * 📱 手动手机号登录
     */
    manualPhoneLogin() {
      this.hideOtherOptions();
      wx.showToast({
        title: '功能开发中...',
        icon: 'none'
      });
    },

    /**
     * ✅ 隐私协议状态变化
     */
    onPrivacyChange(e) {
      const agreed = e.detail.value.includes('agree');
      this.setData({
        agreedPrivacy: agreed
      });
    },

    /**
     * 📄 显示隐私政策
     */
    showPrivacyPolicy() {
      wx.showModal({
        title: '隐私政策',
        content: '我们重视您的隐私，会严格保护您的个人信息安全...',
        showCancel: false,
        confirmText: '知道了'
      });
    },

    /**
     * 📄 显示用户协议
     */
    showUserAgreement() {
      wx.showModal({
        title: '用户协议',
        content: '欢迎使用本服务！请仔细阅读以下用户协议...',
        showCancel: false,
        confirmText: '知道了'
      });
    },

    /**
     * 📄 显示服务条款
     */
    showServiceTerms() {
      wx.showModal({
        title: '服务条款',
        content: '感谢您使用正式小程序！本服务条款规定了您使用本服务的权利和义务。我们承诺保护您的隐私和数据安全，为您提供优质的购物体验。使用本服务即表示您同意遵守相关条款。',
        showCancel: false,
        confirmText: '知道了'
      });
    }
  },

  /**
   * 监听属性变化
   */
  observers: {
    'show': function(newVal) {
      this.toggleLogin(newVal);
    }
  }
});