// 微信小程序实时数据同步服务 - 开发环境模拟版本
class RealTimeSyncService {
  constructor() {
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

  // 初始化连接 - 开发环境模拟
  connect(userId, userType = 'user') {
    if (this.isConnected) {
      console.log('模拟WebSocket已连接，无需重复连接')
      return Promise.resolve()
    }

    this.userId = userId
    this.userType = userType
    this.connectionStatus = 'connecting'

    console.log(`🔗 模拟连接实时数据同步服务... 用户ID: ${userId}`)

    // 开发环境模拟连接成功
    return new Promise((resolve) => {
      try {
        console.log('🔧 开发环境：模拟WebSocket连接成功')
        this.isConnected = true
        this.connectionStatus = 'connected'

        // 模拟连接成功
        setTimeout(() => {
          this.onConnected()
          resolve()
        }, 300)

      } catch (error) {
        console.error('模拟WebSocket连接失败:', error)
        this.connectionStatus = 'error'
        resolve() // 即使失败也resolve，避免阻塞应用
      }
    })
  }

  // 模拟连接成功的回调
  onConnected() {
    console.log('✅ 模拟WebSocket连接成功')

    // 模拟注册客户端
    this.mockRegister()

    // 启动模拟心跳
    this.startMockHeartbeat()

    // 显示连接成功提示
    wx.showToast({
      title: '模拟同步已连接',
      icon: 'success',
      duration: 1000
    })
  }

  // 模拟注册客户端
  mockRegister() {
    console.log('🔧 模拟注册客户端')
  }

  // 启动模拟心跳
  startMockHeartbeat() {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer)
    }

    this.heartbeatTimer = setInterval(() => {
      if (this.isConnected) {
        console.log('💓 模拟心跳检测')
      }
    }, 30000) // 30秒心跳
  }

  // 停止心跳
  stopHeartbeat() {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer)
      this.heartbeatTimer = null
    }
  }

  // 断开连接
  disconnect() {
    console.log('🔌 断开模拟WebSocket连接')
    this.isConnected = false
    this.connectionStatus = 'disconnected'
    this.stopHeartbeat()
  }

  // 获取连接状态
  getConnectionStatus() {
    return {
      isConnected: this.isConnected,
      status: this.connectionStatus,
      userId: this.userId
    }
  }

  // 添加数据更新监听器
  addListener(type, callback) {
    if (this.listeners[type]) {
      this.listeners[type].push(callback)
    }
  }

  // 移除数据更新监听器
  removeListener(type, callback) {
    if (this.listeners[type]) {
      const index = this.listeners[type].indexOf(callback)
      if (index > -1) {
        this.listeners[type].splice(index, 1)
      }
    }
  }

  // 触发数据同步
  triggerDataSync(action, payload) {
    console.log('🔧 模拟数据同步:', action, payload)

    // 模拟通知监听器
    Object.keys(this.listeners).forEach(type => {
      this.listeners[type].forEach(callback => {
        try {
          callback(action, payload)
        } catch (error) {
          console.error('监听器回调错误:', error)
        }
      })
    })
  }

  // 发送消息 - 模拟版本
  sendMessage(message) {
    console.log('🔧 模拟发送消息:', message)
    return Promise.resolve()
  }

  // 尝试重连 - 模拟版本
  attemptReconnect() {
    console.log('🔧 模拟重连')
    return Promise.resolve()
  }
}

// 创建实例
const realTimeSyncService = new RealTimeSyncService()

// 导出实例
module.exports = realTimeSyncService