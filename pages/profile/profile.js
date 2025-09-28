// pages/profile/profile.js
const app = getApp();
const authManager = require('../../utils/authManager');
const routeManager = require('../../utils/routeManager');

Page({
  data: {
    // 用户信息
    userInfo: {},

    // 会员配置
    memberConfig: {},

    // 当前等级
    currentLevel: 'normal',

    // 余额信息
    balanceInfo: {
      amount: '0.00',
      frozenAmount: '0.00',
      totalIncome: '0.00',
      totalExpense: '0.00'
    },

    // 银行卡列表
    bankCards: [],

    // 会员等级选项
    memberLevels: [
      { level: 'vip', name: 'VIP会员', color: '#FFD700' },
      { level: 'premium', name: '高级会员', color: '#FF6B35' },
      { level: 'supreme', name: '至尊会员', color: '#8A2BE2' }
    ],

    // 订单菜单
    orderMenus: [
      { key: 'unpaid', name: '待付款', icon: '💰', color: '#ff9500', badge: 2 },
      { key: 'shipping', name: '待发货', icon: '📦', color: '#007aff' },
      { key: 'receiving', name: '待收货', icon: '🚚', color: '#34c759', badge: 1 },
      { key: 'reviewing', name: '待评价', icon: '⭐', color: '#ff3b30' }
    ],

    // 服务菜单
    serviceMenus: [
      { key: 'orders', name: '我的订单', icon: '📋', color: '#007aff', desc: '查看全部订单' },
      { key: 'favorites', name: '我的收藏', icon: '❤️', color: '#ff3b30', desc: '0件商品' },
      { key: 'coupons', name: '优惠券', icon: '🎫', color: '#ff9500', desc: '3张可用' },
      { key: 'address', name: '收货地址', icon: '📍', color: '#34c759' },
      { key: 'service', name: '客服中心', icon: '💬', color: '#007aff' },
      { key: 'logout', name: '退出登录', icon: '🚪', color: '#ff3b30', desc: '安全退出账户' }
    ]
  },

  onLoad() {
    console.log('个人中心页面加载');
    // 获取用户信息
    this.getUserInfo();
    // 获取会员配置
    this.getMemberConfig();
  },

  onShow() {
    // 每次显示时更新会员配置
    this.getMemberConfig();
    // 更新收藏数量
    this.updateFavoritesCount();
    // 加载余额信息
    this.loadBalanceInfo();
    // 加载银行卡信息
    this.loadBankCards();

    // 调试模式：显示存储信息
    if (authManager.debugMode) {
      authManager.getStorageDebugInfo();
    }
  },

  onPullDownRefresh() {
    // 刷新用户信息和会员配置
    this.getUserInfo();
    this.getMemberConfig();
    setTimeout(() => {
      wx.stopPullDownRefresh();
    }, 1000);
  },

  // 获取用户信息 - 使用认证管理器
  getUserInfo() {
    const loginStatus = authManager.checkLoginStatus();

    if (loginStatus.isLoggedIn) {
      console.log('✅ 用户已登录:', loginStatus.userInfo.nickName);
      this.setData({
        userInfo: loginStatus.userInfo
      });
    } else {
      console.log('❌ 用户未登录，原因:', loginStatus.reason);
      // 设置未登录状态的UI
      this.setData({
        userInfo: {
          nickName: '未登录',
          avatarUrl: '/images/default-avatar.png'
        }
      });
    }
  },

  // 获取会员配置
  getMemberConfig() {
    const memberConfig = app.getMemberConfig();
    const currentLevel = app.globalData.userLevel;
    this.setData({
      memberConfig,
      currentLevel
    });
  },

  // 用户登录/注册 - 使用认证管理器
  async onLogin() {
    console.log('🚀 开始登录流程');

    wx.showLoading({ title: '登录中...' });

    try {
      const result = await authManager.wechatLogin();
      wx.hideLoading();

      if (result.success) {
        console.log('✅ 登录成功');
        // 刷新页面数据
        this.getUserInfo();
        this.getMemberConfig();
        this.loadBalanceInfo();

        wx.showToast({
          title: '登录成功',
          icon: 'success'
        });
      } else {
        console.error('❌ 登录失败:', result.message);
        wx.showModal({
          title: '登录失败',
          content: result.message,
          confirmText: '重试',
          cancelText: '取消',
          success: (res) => {
            if (res.confirm) {
              this.onLogin();
            }
          }
        });
      }
    } catch (error) {
      wx.hideLoading();
      console.error('❌ 登录异常:', error);
      wx.showToast({
        title: '登录异常，请重试',
        icon: 'none'
      });
    }
  },

  // 微信授权登录
  wechatLogin() {
    wx.getUserProfile({
      desc: '用于完善会员资料',
      success: (res) => {
        console.log('获取用户信息成功:', res.userInfo);

        const userInfo = {
          ...res.userInfo,
          loginType: 'wechat',
          registerTime: new Date().getTime()
        };

        this.setData({ userInfo });
        wx.setStorageSync('userInfo', userInfo);

        wx.showToast({
          title: '登录成功',
          icon: 'success'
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

  // 手机号注册
  phoneRegister() {
    wx.navigateTo({
      url: '/pages/register/register'
    });
  },

  // 会员升级 - 导航到升级页面
  onUpgradeMember(e) {
    console.log('导航到会员升级页面');
    wx.navigateTo({
      url: '/pages/member-upgrade/member-upgrade',
      fail: (error) => {
        console.error('导航到升级页面失败:', error);
        wx.showToast({
          title: '页面跳转失败',
          icon: 'none'
        });
      }
    });
  },

  // 菜单点击处理
  onMenuTap(e) {
    const key = e.currentTarget.dataset.key;
    console.log('点击菜单:', key);

    // 检查登录状态
    if (!this.data.userInfo.nickName && key !== 'service') {
      wx.showModal({
        title: '提示',
        content: '请先登录后使用此功能',
        confirmText: '去登录',
        success: (res) => {
          if (res.confirm) {
            this.onLogin();
          }
        }
      });
      return;
    }

    // 根据不同的菜单项进行不同的处理
    switch (key) {
      case 'unpaid':
        this.navigateToOrders('pending_payment');
        break;
      case 'shipping':
        this.navigateToOrders('pending_shipment');
        break;
      case 'receiving':
        this.navigateToOrders('shipped');
        break;
      case 'reviewing':
        this.navigateToOrders('pending_review');
        break;
      case 'orders':
        this.navigateToOrders('all');
        break;
      case 'favorites':
        wx.navigateTo({
          url: '/pages/favorites/favorites'
        });
        break;
      case 'coupons':
        wx.navigateTo({
          url: '/pages/coupon/coupon'
        });
        break;
      case 'address':
        wx.navigateTo({
          url: '/pages/address/address'
        });
        break;
      case 'service':
        this.openServiceCenter();
        break;
      case 'logout':
        this.showLogoutConfirm();
        break;
      default:
        wx.showToast({
          title: '功能开发中',
          icon: 'none'
        });
    }
  },

  // 跳转到订单页面
  navigateToOrders(status = 'all') {
    // 🚀 修复：订单页面是TabBar页面，使用switchTab
    routeManager.switchTab({
      url: `/pages/orders/orders`
    }).then(() => {
      // TabBar页面不支持URL参数，改用其他方式传递状态
      if (status !== 'all') {
        // 可以使用全局变量或本地存储传递状态
        getApp().globalData = getApp().globalData || {};
        getApp().globalData.orderStatus = status;
      }
    }).catch(error => {
      console.error(`跳转订单页面失败 (${status}):`, error);
      wx.showToast({
        title: '页面跳转失败',
        icon: 'none'
      });
    });
  },

  // 打开服务中心
  openServiceCenter() {
    const serviceOptions = [
      '在线客服',
      '电话客服',
      '常见问题',
      '退换货申请',
      '投诉建议'
    ];

    wx.showActionSheet({
      itemList: serviceOptions,
      success: (res) => {
        const selectedService = serviceOptions[res.tapIndex];

        switch (res.tapIndex) {
          case 0: // 在线客服
            wx.navigateTo({
              url: '/pages/customer-service/customer-service'
            });
            break;
          case 1: // 电话客服
            wx.makePhoneCall({
              phoneNumber: '400-123-4567'
            });
            break;
          case 2: // 常见问题
            wx.navigateTo({
              url: '/pages/faq/faq'
            });
            break;
          case 3: // 退换货申请
            wx.navigateTo({
              url: '/pages/return/return'
            });
            break;
          case 4: // 投诉建议
            wx.navigateTo({
              url: '/pages/feedback/feedback'
            });
            break;
        }
      }
    });
  },

  // 更新收藏数量
  updateFavoritesCount() {
    const favorites = wx.getStorageSync('userFavorites') || [];
    const serviceMenus = this.data.serviceMenus.map(menu => {
      if (menu.key === 'favorites') {
        return {
          ...menu,
          desc: `${favorites.length}件商品`
        };
      }
      return menu;
    });

    this.setData({ serviceMenus });
  },

  // 上传头像
  uploadAvatar() {
    wx.showActionSheet({
      itemList: ['相机拍照', '从相册选择'],
      success: (res) => {
        const sourceType = res.tapIndex === 0 ? ['camera'] : ['album'];
        this.chooseImage(sourceType);
      }
    });
  },

  // 选择图片
  chooseImage(sourceType) {
    wx.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: sourceType,
      success: (res) => {
        const tempFilePath = res.tempFilePaths[0];
        console.log('选择的图片:', tempFilePath);

        // 显示裁剪预览
        this.cropImage(tempFilePath);
      },
      fail: (err) => {
        console.error('选择图片失败:', err);
        wx.showToast({
          title: '选择图片失败',
          icon: 'none'
        });
      }
    });
  },

  // 图片裁剪预览
  cropImage(imagePath) {
    wx.showLoading({ title: '处理中...' });

    // 这里可以集成图片裁剪功能
    // 简化版本：直接使用选中的图片
    setTimeout(() => {
      wx.hideLoading();
      this.uploadImageToServer(imagePath);
    }, 1000);
  },

  // 上传图片到服务器
  uploadImageToServer(filePath) {
    wx.showLoading({ title: '上传中...' });

    // 模拟上传到服务器
    setTimeout(() => {
      wx.hideLoading();

      // 模拟服务器返回的图片URL
      const avatarUrl = `https://picsum.photos/200/200?random=${Date.now()}`;

      // 更新用户信息
      const userInfo = { ...this.data.userInfo, avatarUrl };
      this.setData({ userInfo });

      // 保存到本地存储
      wx.setStorageSync('userInfo', userInfo);

      wx.showToast({
        title: '头像更新成功',
        icon: 'success'
      });

      console.log('头像更新成功:', avatarUrl);

    }, 2000);

    // 真实项目中的上传代码示例：
    /*
    wx.uploadFile({
      url: 'https://your-server.com/api/upload/avatar',
      filePath: filePath,
      name: 'avatar',
      header: {
        'Authorization': 'Bearer ' + wx.getStorageSync('token')
      },
      success: (res) => {
        wx.hideLoading();
        const data = JSON.parse(res.data);

        if (data.success) {
          const userInfo = { ...this.data.userInfo, avatarUrl: data.avatarUrl };
          this.setData({ userInfo });
          wx.setStorageSync('userInfo', userInfo);

          wx.showToast({
            title: '头像更新成功',
            icon: 'success'
          });
        } else {
          wx.showToast({
            title: '上传失败',
            icon: 'none'
          });
        }
      },
      fail: (err) => {
        wx.hideLoading();
        wx.showToast({
          title: '上传失败',
          icon: 'none'
        });
      }
    });
    */
  },

  // 加载余额信息
  loadBalanceInfo() {
    // 从本地存储获取余额信息
    const balanceInfo = wx.getStorageSync('userBalance') || {
      amount: '168.50',
      frozenAmount: '0.00',
      totalIncome: '1568.50',
      totalExpense: '1400.00'
    };

    this.setData({ balanceInfo });
    console.log('余额信息加载完成:', balanceInfo);
  },

  // 加载银行卡信息
  loadBankCards() {
    // 从本地存储获取银行卡信息
    const bankCards = wx.getStorageSync('userBankCards') || [
      {
        id: '1',
        bankName: '中国工商银行',
        cardNumber: '**** **** **** 1234',
        cardType: '储蓄卡',
        isDefault: true
      },
      {
        id: '2',
        bankName: '中国建设银行',
        cardNumber: '**** **** **** 5678',
        cardType: '信用卡',
        isDefault: false
      }
    ];

    this.setData({ bankCards });
    console.log('银行卡信息加载完成:', bankCards);
  },

  // 余额明细
  onBalanceDetail() {
    console.log('查看余额明细');
    wx.navigateTo({
      url: '/pages/balance-detail/balance-detail',
      fail: (error) => {
        console.error('导航到余额明细页面失败:', error);
        wx.showToast({
          title: '页面跳转失败',
          icon: 'none'
        });
      }
    });
  },

  // 充值
  onRecharge() {
    console.log('充值');
    // 检查登录状态
    if (!this.data.userInfo.nickName) {
      wx.showModal({
        title: '提示',
        content: '请先登录后使用此功能',
        confirmText: '去登录',
        success: (res) => {
          if (res.confirm) {
            this.onLogin();
          }
        }
      });
      return;
    }

    wx.navigateTo({
      url: '/pages/recharge/recharge',
      fail: (error) => {
        console.error('导航到充值页面失败:', error);
        wx.showToast({
          title: '页面跳转失败',
          icon: 'none'
        });
      }
    });
  },

  // 提现
  onWithdraw() {
    console.log('提现');
    // 检查登录状态
    if (!this.data.userInfo.nickName) {
      wx.showModal({
        title: '提示',
        content: '请先登录后使用此功能',
        confirmText: '去登录',
        success: (res) => {
          if (res.confirm) {
            this.onLogin();
          }
        }
      });
      return;
    }

    // 检查是否有绑定银行卡
    if (this.data.bankCards.length === 0) {
      wx.showModal({
        title: '提示',
        content: '请先绑定银行卡后再进行提现',
        confirmText: '去绑定',
        success: (res) => {
          if (res.confirm) {
            this.onBankCardManage();
          }
        }
      });
      return;
    }

    wx.navigateTo({
      url: '/pages/withdraw/withdraw',
      fail: (error) => {
        console.error('导航到提现页面失败:', error);
        wx.showToast({
          title: '页面跳转失败',
          icon: 'none'
        });
      }
    });
  },

  // 银行卡管理
  onBankCardManage() {
    console.log('银行卡管理');
    // 检查登录状态
    if (!this.data.userInfo.nickName) {
      wx.showModal({
        title: '提示',
        content: '请先登录后使用此功能',
        confirmText: '去登录',
        success: (res) => {
          if (res.confirm) {
            this.onLogin();
          }
        }
      });
      return;
    }

    wx.navigateTo({
      url: '/pages/bank-card/bank-card',
      fail: (error) => {
        console.error('导航到银行卡管理页面失败:', error);
        wx.showToast({
          title: '页面跳转失败',
          icon: 'none'
        });
      }
    });
  },

  // 显示退出登录确认对话框
  showLogoutConfirm() {
    const userInfo = wx.getStorageSync('userInfo');

    if (!userInfo || !userInfo.nickName) {
      wx.showToast({
        title: '您尚未登录',
        icon: 'none'
      });
      return;
    }

    console.log('显示退出登录确认对话框');

    wx.showModal({
      title: '退出登录',
      content: `确定要退出当前账户吗？\n用户：${userInfo.nickName}`,
      confirmText: '退出',
      confirmColor: '#ff3b30',
      cancelText: '取消',
      success: (res) => {
        if (res.confirm) {
          this.performLogout();
        }
      }
    });
  },

  // 执行退出登录 - 使用认证管理器
  async performLogout() {
    console.log('🚪 执行退出登录');

    wx.showLoading({ title: '退出中...' });

    try {
      const result = await authManager.logout();
      wx.hideLoading();

      if (result.success) {
        console.log('✅ 退出登录成功');

        wx.showToast({
          title: '已退出登录',
          icon: 'success'
        });

        // 重置全局登录状态
        const app = getApp();
        app.globalData.userInfo = null;
        app.globalData.showLoginModal = false;

        // 刷新页面显示
        this.getUserInfo();
        this.setData({
          userInfo: {
            nickName: '未登录',
            avatarUrl: '/images/default-avatar.png'
          },
          balanceInfo: {
            amount: '0.00',
            frozenAmount: '0.00',
            totalIncome: '0.00',
            totalExpense: '0.00'
          }
        });

      } else {
        console.error('❌ 退出登录失败:', result.message);
        wx.showToast({
          title: result.message,
          icon: 'none'
        });
      }
    } catch (error) {
      wx.hideLoading();
      console.error('❌ 退出登录异常:', error);
      wx.showToast({
        title: '退出登录异常',
        icon: 'none'
      });
    }
  },

  // 检查登录状态并更新界面
  checkLoginStatus() {
    const userInfo = wx.getStorageSync('userInfo');

    if (!userInfo || !userInfo.nickName) {
      // 用户未登录，显示登录提示状态
      this.setData({
        userInfo: {
          nickName: '点击登录',
          avatarUrl: '/images/default-avatar.png'
        },
        memberLevel: '游客',
        memberLevelText: '未登录状态',
        balanceInfo: {
          amount: '0.00',
          frozenAmount: '0.00',
          totalIncome: '0.00',
          totalExpense: '0.00'
        }
      });

      console.log('用户未登录，显示默认状态');
    } else {
      // 用户已登录，加载用户数据
      this.loadUserData();
      console.log('用户已登录:', userInfo.nickName);
    }
  },

  // 🧪 调试功能 - 清除登录数据
  clearLoginForDebug() {
    wx.showModal({
      title: '调试功能',
      content: '确定要清除所有登录数据吗？这将帮助测试登录功能。',
      confirmText: '清除',
      cancelText: '取消',
      success: (res) => {
        if (res.confirm) {
          authManager.clearAllStorageForDebug();
          wx.showToast({
            title: '登录数据已清除',
            icon: 'success'
          });

          // 刷新页面状态
          setTimeout(() => {
            this.onShow();
          }, 1000);
        }
      }
    });
  },

  // 🧪 调试功能 - 显示存储信息
  showStorageDebugInfo() {
    const debugInfo = authManager.getStorageDebugInfo();
    if (debugInfo) {
      wx.showModal({
        title: '存储调试信息',
        content: JSON.stringify(debugInfo, null, 2),
        showCancel: false
      });
    }
  },

  // 🧪 调试功能 - 测试登录流程
  async testLoginFlow() {
    wx.showLoading({ title: '测试登录...' });

    try {
      const result = await authManager.smartLoginGuide('调试测试');
      wx.hideLoading();

      wx.showModal({
        title: '登录测试结果',
        content: `结果: ${result.success ? '成功' : '失败'}\n原因: ${result.reason || '无'}`,
        showCancel: false
      });
    } catch (error) {
      wx.hideLoading();
      wx.showToast({
        title: '测试异常',
        icon: 'none'
      });
    }
  },

  // 分享功能
  onShareAppMessage() {
    return {
      title: '加入我们的会员体系，享受专属特权！',
      path: '/pages/profile/profile'
    };
  }
});