import { ref, reactive } from 'vue'
import { ElNotification } from 'element-plus'

class RealTimeSyncService {
  constructor() {
    this.ws = null
    this.reconnectAttempts = 0
    this.maxReconnectAttempts = 5
    this.reconnectDelay = 3000
    this.heartbeatInterval = null

    // 响应式状态
    this.isConnected = ref(false)
    this.connectionStatus = ref('disconnected') // 'connecting', 'connected', 'disconnected', 'error'
    this.lastMessage = ref(null)

    // 数据变更监听器
    this.listeners = reactive({
      orderUpdates: [],
      productUpdates: [],
      userUpdates: [],
      reviewUpdates: [],
      logisticsUpdates: [],
      pointsUpdates: [],
      couponUpdates: []
    })

    // 实时统计数据
    this.realTimeStats = reactive({
      totalOrders: 0,
      pendingOrders: 0,
      totalUsers: 0,
      activeUsers: 0,
      totalProducts: 0,
      outOfStockProducts: 0,
      totalRevenue: 0,
      todayRevenue: 0
    })
  }

  // 连接到WebSocket服务器
  connect(adminUserId = 'admin') {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      console.log('WebSocket已连接，无需重复连接')
      return
    }

    this.connectionStatus.value = 'connecting'

    try {
      this.ws = new WebSocket('ws://localhost:8089')

      this.ws.onopen = () => {
        console.log('✅ WebSocket连接成功')
        this.isConnected.value = true
        this.connectionStatus.value = 'connected'
        this.reconnectAttempts = 0

        // 注册为管理端客户端
        this.register(adminUserId)

        // 启动心跳
        this.startHeartbeat()

        // 显示连接成功通知
        ElNotification({
          title: '实时同步',
          message: '数据实时同步连接已建立',
          type: 'success',
          duration: 3000
        })
      }

      this.ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data)
          this.handleMessage(data)
        } catch (error) {
          console.error('消息解析错误:', error)
        }
      }

      this.ws.onclose = () => {
        console.log('❌ WebSocket连接关闭')
        this.isConnected.value = false
        this.connectionStatus.value = 'disconnected'
        this.stopHeartbeat()

        // 尝试重连
        this.attemptReconnect()
      }

      this.ws.onerror = (error) => {
        console.error('WebSocket错误:', error)
        this.connectionStatus.value = 'error'

        ElNotification({
          title: '连接错误',
          message: '实时数据同步连接出现问题',
          type: 'error',
          duration: 5000
        })
      }

    } catch (error) {
      console.error('WebSocket连接失败:', error)
      this.connectionStatus.value = 'error'
    }
  }

  // 注册客户端
  register(userId) {
    this.sendMessage({
      type: 'register',
      clientType: 'admin',
      userId: userId
    })
  }

  // 发送消息
  sendMessage(message) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(message))
    } else {
      console.warn('WebSocket未连接，无法发送消息')
    }
  }

  // 处理收到的消息
  handleMessage(data) {
    this.lastMessage.value = data

    switch (data.type) {
      case 'connection_established':
        console.log('连接确认:', data.message)
        break

      case 'registration_success':
        console.log('注册成功:', data.message)
        this.requestInitialData()
        break

      case 'data_sync':
        this.handleDataSync(data)
        break

      case 'heartbeat_ack':
        // 心跳响应，无需处理
        break

      case 'error':
        console.error('服务器错误:', data.message)
        ElNotification({
          title: '同步错误',
          message: data.message,
          type: 'error',
          duration: 5000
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

    switch (action) {
      case 'order_created':
        this.handleOrderUpdate(payload, '新订单')
        this.updateRealTimeStats('orderCreated', payload)
        break

      case 'order_updated':
        this.handleOrderUpdate(payload, '订单更新')
        break

      case 'order_cancelled':
        this.handleOrderUpdate(payload, '订单取消')
        this.updateRealTimeStats('orderCancelled', payload)
        break

      case 'product_updated':
        this.handleProductUpdate(payload, '商品更新')
        break

      case 'product_stock_changed':
        this.handleProductUpdate(payload, '库存变化')
        this.updateRealTimeStats('stockChanged', payload)
        break

      case 'user_profile_updated':
        this.handleUserUpdate(payload, '用户信息更新')
        break

      case 'review_submitted':
        this.handleReviewUpdate(payload, '新评价')
        break

      case 'review_approved':
        this.handleReviewUpdate(payload, '评价审核通过')
        break

      case 'logistics_updated':
        this.handleLogisticsUpdate(payload, '物流信息更新')
        break

      case 'points_changed':
        this.handlePointsUpdate(payload, '积分变化')
        break

      case 'coupon_used':
        this.handleCouponUpdate(payload, '优惠券使用')
        break

      default:
        console.log('未处理的数据同步:', action, payload)
    }

    // 通知所有监听器
    this.notifyListeners(action, payload)
  }

  // 处理订单更新
  handleOrderUpdate(payload, type) {
    ElNotification({
      title: type,
      message: `订单 #${payload.orderId} - ${payload.status || '状态更新'}`,
      type: 'info',
      duration: 4000
    })
  }

  // 处理商品更新
  handleProductUpdate(payload, type) {
    ElNotification({
      title: type,
      message: `商品 "${payload.productName}" - ${payload.change || '已更新'}`,
      type: 'info',
      duration: 4000
    })
  }

  // 处理用户更新
  handleUserUpdate(payload, type) {
    ElNotification({
      title: type,
      message: `用户 ${payload.userName} - ${payload.change || '信息已更新'}`,
      type: 'info',
      duration: 4000
    })
  }

  // 处理评价更新
  handleReviewUpdate(payload, type) {
    ElNotification({
      title: type,
      message: `商品评价 - ${payload.productName}`,
      type: 'info',
      duration: 4000
    })
  }

  // 处理物流更新
  handleLogisticsUpdate(payload, type) {
    ElNotification({
      title: type,
      message: `订单 #${payload.orderId} - ${payload.status}`,
      type: 'info',
      duration: 4000
    })
  }

  // 处理积分更新
  handlePointsUpdate(payload, type) {
    ElNotification({
      title: type,
      message: `用户 ${payload.userName} - 积分${payload.points > 0 ? '增加' : '减少'} ${Math.abs(payload.points)}`,
      type: 'info',
      duration: 4000
    })
  }

  // 处理优惠券更新
  handleCouponUpdate(payload, type) {
    ElNotification({
      title: type,
      message: `优惠券 "${payload.couponName}" - ${payload.userName}`,
      type: 'info',
      duration: 4000
    })
  }

  // 更新实时统计数据
  updateRealTimeStats(type, payload) {
    switch (type) {
      case 'orderCreated':
        this.realTimeStats.totalOrders++
        this.realTimeStats.pendingOrders++
        this.realTimeStats.todayRevenue += payload.amount || 0
        this.realTimeStats.totalRevenue += payload.amount || 0
        break

      case 'orderCancelled':
        this.realTimeStats.pendingOrders = Math.max(0, this.realTimeStats.pendingOrders - 1)
        break

      case 'stockChanged':
        if (payload.newStock === 0) {
          this.realTimeStats.outOfStockProducts++
        } else if (payload.oldStock === 0) {
          this.realTimeStats.outOfStockProducts = Math.max(0, this.realTimeStats.outOfStockProducts - 1)
        }
        break
    }
  }

  // 请求初始数据
  requestInitialData() {
    // 这里可以请求初始的统计数据
    console.log('请求初始数据...')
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
    if (action.includes('review')) return 'reviewUpdates'
    if (action.includes('logistics')) return 'logisticsUpdates'
    if (action.includes('points')) return 'pointsUpdates'
    if (action.includes('coupon')) return 'couponUpdates'
    return 'orderUpdates' // 默认
  }

  // 启动心跳
  startHeartbeat() {
    this.heartbeatInterval = setInterval(() => {
      this.sendMessage({ type: 'heartbeat' })
    }, 30000) // 每30秒发送一次心跳
  }

  // 停止心跳
  stopHeartbeat() {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval)
      this.heartbeatInterval = null
    }
  }

  // 尝试重连
  attemptReconnect() {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.log('达到最大重连次数，停止重连')
      ElNotification({
        title: '连接失败',
        message: '无法连接到实时数据同步服务，请稍后手动刷新',
        type: 'error',
        duration: 0 // 不自动关闭
      })
      return
    }

    this.reconnectAttempts++
    console.log(`尝试重连... (${this.reconnectAttempts}/${this.maxReconnectAttempts})`)

    setTimeout(() => {
      this.connect()
    }, this.reconnectDelay * this.reconnectAttempts) // 递增延迟
  }

  // 手动触发数据同步
  triggerDataSync(action, payload) {
    this.sendMessage({
      type: 'data_change',
      action: action,
      payload: payload
    })
  }

  // 断开连接
  disconnect() {
    if (this.ws) {
      this.stopHeartbeat()
      this.ws.close()
      this.ws = null
    }
    this.isConnected.value = false
    this.connectionStatus.value = 'disconnected'
  }

  // 获取连接状态
  getConnectionStatus() {
    return {
      isConnected: this.isConnected.value,
      status: this.connectionStatus.value,
      reconnectAttempts: this.reconnectAttempts,
      lastMessage: this.lastMessage.value
    }
  }

  // 获取实时统计数据
  getRealTimeStats() {
    return this.realTimeStats
  }
}

// 创建全局实例
const realTimeSyncService = new RealTimeSyncService()

export default realTimeSyncService