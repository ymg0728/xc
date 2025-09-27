// 微信小程序实时数据同步服务
class RealTimeSyncService {
  constructor() {
    this.socketTask = null
    this.isConnected = false
    this.reconnectAttempts = 0
    this.maxReconnectAttempts = 5
    this.reconnectDelay = 3000
    this.heartbeatTimer = null
    this.connectionStatus = 'disconnected' // 'connecting', 'connected', 'disconnected', 'error'

    // 数据变更监听器
    this.listeners = {
      orderUpdates: [],
      productUpdates: [],
      userUpdates: [],
      pointsUpdates: [],
      couponUpdates: [],
      logisticsUpdates: []
    }

    // 用户信息
    this.userId = null
    this.userType = 'user' // 'user' 或 'business'

    console.log('🔄 实时数据同步服务初始化')
  }

  // 初始化连接
  connect(userId, userType = 'user') {
    if (this.socketTask && this.isConnected) {
      console.log('WebSocket已连接，无需重复连接')
      return Promise.resolve()
    }

    this.userId = userId
    this.userType = userType
    this.connectionStatus = 'connecting'

    console.log(`🔗 开始连接实时数据同步服务... 用户ID: ${userId}`)

    return new Promise((resolve, reject) => {
      try {
        this.socketTask = wx.connectSocket({
          url: 'ws://localhost:8089',
          success: () => {
            console.log('WebSocket连接请求发送成功')
          },
          fail: (error) => {
            console.error('WebSocket连接请求失败:', error)
            this.connectionStatus = 'error'
            reject(error)
          }
        })

        // 连接打开
        this.socketTask.onOpen(() => {
          console.log('✅ WebSocket连接成功')
          this.isConnected = true
          this.connectionStatus = 'connected'
          this.reconnectAttempts = 0

          // 注册客户端
          this.register()

          // 启动心跳
          this.startHeartbeat()

          // 显示连接成功提示
          wx.showToast({
            title: '实时同步已连接',
            icon: 'success',
            duration: 2000
          })

          resolve()
        })

        // 接收消息
        this.socketTask.onMessage((res) => {
          try {
            const data = JSON.parse(res.data)
            this.handleMessage(data)
          } catch (error) {
            console.error('消息解析错误:', error)
          }
        })

        // 连接关闭
        this.socketTask.onClose(() => {
          console.log('❌ WebSocket连接关闭')
          this.isConnected = false
          this.connectionStatus = 'disconnected'
          this.stopHeartbeat()

          // 尝试重连
          this.attemptReconnect()
        })

        // 连接错误
        this.socketTask.onError((error) => {
          console.error('WebSocket错误:', error)
          this.connectionStatus = 'error'
          this.isConnected = false

          wx.showToast({
            title: '连接异常',
            icon: 'error',
            duration: 3000
          })

          reject(error)
        })

      } catch (error) {
        console.error('WebSocket连接失败:', error)
        this.connectionStatus = 'error'
        reject(error)
      }
    })
  }

  // 注册客户端
  register() {
    this.sendMessage({
      type: 'register',
      clientType: 'miniprogram',
      userId: this.userId,
      userType: this.userType
    })
  }

  // 发送消息
  sendMessage(message) {
    if (this.socketTask && this.isConnected) {
      this.socketTask.send({
        data: JSON.stringify(message),
        success: () => {
          // console.log('消息发送成功')
        },
        fail: (error) => {
          console.error('消息发送失败:', error)
        }
      })
    } else {
      console.warn('WebSocket未连接，无法发送消息')
    }
  }

  // 处理收到的消息
  handleMessage(data) {
    switch (data.type) {
      case 'connection_established':
        console.log('连接确认:', data.message)
        break

      case 'registration_success':
        console.log('注册成功:', data.message)
        break

      case 'data_sync':
        this.handleDataSync(data)
        break

      case 'heartbeat_ack':
        // 心跳响应，无需处理
        break

      case 'error':
        console.error('服务器错误:', data.message)
        wx.showToast({
          title: data.message,
          icon: 'error',
          duration: 3000
        })
        break

      default:
        console.log('未知消息类型:', data)
    }
  }

  // 处理数据同步
  handleDataSync(data) {
    const { action, payload, source } = data

    console.log(`📊 数据同步: ${action}`, payload)

    // 只处理与当前用户相关的数据同步
    switch (action) {
      case 'order_updated':
        if (payload.userId === this.userId) {
          this.handleOrderUpdate(payload, '订单状态更新')
        }
        break

      case 'order_cancelled':
        if (payload.userId === this.userId) {
          this.handleOrderUpdate(payload, '订单已取消')
        }
        break

      case 'product_stock_changed':
        this.handleProductUpdate(payload, '商品库存变化')
        break

      case 'logistics_updated':
        if (payload.userId === this.userId) {
          this.handleLogisticsUpdate(payload, '物流信息更新')
        }
        break

      case 'points_changed':
        if (payload.userId === this.userId) {
          this.handlePointsUpdate(payload, '积分变化')
        }
        break

      case 'coupon_used':
      case 'coupon_expired':
        if (payload.userId === this.userId) {
          this.handleCouponUpdate(payload, action === 'coupon_used' ? '优惠券已使用' : '优惠券已过期')
        }
        break

      case 'review_approved':
        if (payload.userId === this.userId) {
          this.handleReviewUpdate(payload, '评价审核通过')
        }
        break

      // 🔄 会员系统同步处理
      case 'member_level_updated':
        this.handleMemberLevelUpdate(payload, '会员等级配置已更新')
        break

      case 'member_level_added':
        this.handleMemberLevelUpdate(payload, '新增会员等级')
        break

      case 'member_level_deleted':
        this.handleMemberLevelUpdate(payload, '会员等级已删除')
        break

      default:
        console.log('未处理的数据同步:', action, payload)
    }

    // 通知所有监听器
    this.notifyListeners(action, payload)
  }

  // 处理订单更新
  handleOrderUpdate(payload, message) {
    wx.showToast({
      title: message,
      icon: 'none',
      duration: 3000
    })

    // 更新本地订单数据
    this.updateLocalOrderData(payload)
  }

  // 处理商品更新
  handleProductUpdate(payload, message) {
    // 静默更新商品信息，不显示提示
    this.updateLocalProductData(payload)
  }

  // 处理物流更新
  handleLogisticsUpdate(payload, message) {
    wx.showToast({
      title: `${message}: ${payload.status}`,
      icon: 'none',
      duration: 3000
    })

    // 更新本地物流数据
    this.updateLocalLogisticsData(payload)
  }

  // 处理积分更新
  handlePointsUpdate(payload, message) {
    const pointsChange = payload.points > 0 ? `+${payload.points}` : payload.points

    wx.showToast({
      title: `积分${pointsChange}`,
      icon: payload.points > 0 ? 'success' : 'none',
      duration: 3000
    })

    // 更新本地积分数据
    this.updateLocalPointsData(payload)
  }

  // 处理优惠券更新
  handleCouponUpdate(payload, message) {
    wx.showToast({
      title: message,
      icon: 'none',
      duration: 3000
    })

    // 更新本地优惠券数据
    this.updateLocalCouponData(payload)
  }

  // 处理评价更新
  handleReviewUpdate(payload, message) {
    wx.showToast({
      title: message,
      icon: 'success',
      duration: 3000
    })
  }

  // 🔄 处理会员等级更新
  handleMemberLevelUpdate(payload, message) {
    console.log('🔄 会员等级更新:', message, payload)

    wx.showToast({
      title: message,
      icon: 'none',
      duration: 3000
    })

    // 更新本地会员配置缓存
    this.updateLocalMemberConfig(payload)

    // 刷新个人中心页面
    this.refreshProfilePage()
  }

  // 更新本地会员配置
  updateLocalMemberConfig(payload) {
    try {
      // 更新app.js中的会员配置
      const app = getApp()
      if (app && app.getMemberConfig) {
        // 触发重新获取会员配置
        app.memberConfigCache = null
        console.log('🔄 已清理会员配置缓存，下次获取将从服务器重新加载')
      }
    } catch (error) {
      console.error('更新本地会员配置失败:', error)
    }
  }

  // 刷新个人中心页面
  refreshProfilePage() {
    try {
      const pages = getCurrentPages()

      // 查找个人中心页面并刷新
      pages.forEach(page => {
        if (page.route === 'pages/profile/profile') {
          console.log('🔄 刷新个人中心页面数据')
          if (page.onShow) {
            page.onShow() // 重新加载页面数据
          }
        }
      })
    } catch (error) {
      console.error('刷新个人中心页面失败:', error)
    }
  }

  // 更新本地订单数据
  updateLocalOrderData(payload) {
    try {
      const pages = getCurrentPages()
      const currentPage = pages[pages.length - 1]

      // 如果当前页面有订单数据，则更新
      if (currentPage.data.orders) {
        const orders = currentPage.data.orders.map(order => {
          if (order.orderId === payload.orderId) {
            return { ...order, ...payload }
          }
          return order
        })
        currentPage.setData({ orders })
      }

      // 更新订单详情页
      if (currentPage.data.orderDetail && currentPage.data.orderDetail.orderId === payload.orderId) {
        currentPage.setData({
          orderDetail: { ...currentPage.data.orderDetail, ...payload }
        })
      }
    } catch (error) {
      console.error('更新本地订单数据失败:', error)
    }
  }

  // 更新本地商品数据
  updateLocalProductData(payload) {
    try {
      const pages = getCurrentPages()
      const currentPage = pages[pages.length - 1]

      // 更新商品列表
      if (currentPage.data.products) {
        const products = currentPage.data.products.map(product => {
          if (product.productId === payload.productId) {
            return { ...product, ...payload }
          }
          return product
        })
        currentPage.setData({ products })
      }

      // 更新商品详情
      if (currentPage.data.productDetail && currentPage.data.productDetail.productId === payload.productId) {
        currentPage.setData({
          productDetail: { ...currentPage.data.productDetail, ...payload }
        })
      }
    } catch (error) {
      console.error('更新本地商品数据失败:', error)
    }
  }

  // 更新本地物流数据
  updateLocalLogisticsData(payload) {
    try {
      const pages = getCurrentPages()
      const currentPage = pages[pages.length - 1]

      // 更新物流信息
      if (currentPage.data.logisticsInfo && currentPage.data.logisticsInfo.orderId === payload.orderId) {
        currentPage.setData({
          logisticsInfo: { ...currentPage.data.logisticsInfo, ...payload }
        })
      }
    } catch (error) {
      console.error('更新本地物流数据失败:', error)
    }
  }

  // 更新本地积分数据
  updateLocalPointsData(payload) {
    try {
      const pages = getCurrentPages()

      // 更新所有页面的用户积分信息
      pages.forEach(page => {
        if (page.data.userInfo) {
          page.setData({
            'userInfo.points': payload.newPoints || page.data.userInfo.points + payload.points
          })
        }
      })

      // 更新本地存储的用户信息
      const userInfo = wx.getStorageSync('userInfo')
      if (userInfo) {
        userInfo.points = payload.newPoints || userInfo.points + payload.points
        wx.setStorageSync('userInfo', userInfo)
      }
    } catch (error) {
      console.error('更新本地积分数据失败:', error)
    }
  }

  // 更新本地优惠券数据
  updateLocalCouponData(payload) {
    try {
      const pages = getCurrentPages()
      const currentPage = pages[pages.length - 1]

      // 更新优惠券列表
      if (currentPage.data.coupons) {
        const coupons = currentPage.data.coupons.map(coupon => {
          if (coupon.couponId === payload.couponId) {
            return { ...coupon, ...payload }
          }
          return coupon
        })
        currentPage.setData({ coupons })
      }
    } catch (error) {
      console.error('更新本地优惠券数据失败:', error)
    }
  }

  // 添加数据变更监听器
  addListener(type, callback) {
    if (this.listeners[type]) {
      this.listeners[type].push(callback)
    }
  }

  // 移除监听器
  removeListener(type, callback) {
    if (this.listeners[type]) {
      const index = this.listeners[type].indexOf(callback)
      if (index > -1) {
        this.listeners[type].splice(index, 1)
      }
    }
  }

  // 通知监听器
  notifyListeners(action, payload) {
    const type = this.getListenerType(action)
    if (this.listeners[type]) {
      this.listeners[type].forEach(callback => {
        try {
          callback(action, payload)
        } catch (error) {
          console.error('监听器回调错误:', error)
        }
      })
    }
  }

  // 获取监听器类型
  getListenerType(action) {
    if (action.includes('order')) return 'orderUpdates'
    if (action.includes('product')) return 'productUpdates'
    if (action.includes('user')) return 'userUpdates'
    if (action.includes('logistics')) return 'logisticsUpdates'
    if (action.includes('points')) return 'pointsUpdates'
    if (action.includes('coupon')) return 'couponUpdates'
    return 'orderUpdates' // 默认
  }

  // 启动心跳
  startHeartbeat() {
    this.heartbeatTimer = setInterval(() => {
      this.sendMessage({ type: 'heartbeat' })
    }, 30000) // 每30秒发送一次心跳
  }

  // 停止心跳
  stopHeartbeat() {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer)
      this.heartbeatTimer = null
    }
  }

  // 尝试重连
  attemptReconnect() {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.log('达到最大重连次数，停止重连')
      wx.showToast({
        title: '连接失败，请重新进入',
        icon: 'error',
        duration: 5000
      })
      return
    }

    this.reconnectAttempts++
    console.log(`尝试重连... (${this.reconnectAttempts}/${this.maxReconnectAttempts})`)

    setTimeout(() => {
      this.connect(this.userId, this.userType)
    }, this.reconnectDelay * this.reconnectAttempts) // 递增延迟
  }

  // 手动触发数据同步
  triggerDataSync(action, payload) {
    this.sendMessage({
      type: 'data_change',
      action: action,
      payload: { ...payload, userId: this.userId }
    })
  }

  // 断开连接
  disconnect() {
    if (this.socketTask) {
      this.stopHeartbeat()
      this.socketTask.close()
      this.socketTask = null
    }
    this.isConnected = false
    this.connectionStatus = 'disconnected'
    console.log('🔌 实时数据同步连接已断开')
  }

  // 获取连接状态
  getConnectionStatus() {
    return {
      isConnected: this.isConnected,
      status: this.connectionStatus,
      reconnectAttempts: this.reconnectAttempts,
      userId: this.userId
    }
  }
}

// 创建全局实例
const realTimeSyncService = new RealTimeSyncService()

module.exports = realTimeSyncService