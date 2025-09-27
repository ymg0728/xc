<template>
  <div class="simple-layout">
    <!-- 简化的侧边栏 -->
    <aside class="sidebar">
      <div class="sidebar-header">
        <h2>🚀 管理后台</h2>
        <!-- 实时同步状态指示器 -->
        <div class="sync-status" :class="`status-${connectionStatus}`">
          <span class="status-dot"></span>
          <span class="status-text">{{ getStatusText() }}</span>
        </div>
      </div>
      <nav class="sidebar-nav">
        <a href="/admin/dashboard" class="nav-item">📊 仪表板</a>
        <a href="/admin/homepage/banners" class="nav-item">🖼️ 轮播图管理</a>
        <a href="/admin/products/list" class="nav-item">🛍️ 商品列表</a>
        <a href="/admin/orders" class="nav-item">📋 订单管理</a>
        <a href="/admin/orders/returns" class="nav-item">🔄 退换货管理</a>
        <a href="/admin/users" class="nav-item">👥 用户管理</a>
        <a href="/admin/members/levels" class="nav-item">👑 会员等级管理</a>
        <a href="/admin/marketing/coupons" class="nav-item">🎫 优惠券管理</a>
        <a href="/admin/finance/overview" class="nav-item">💰 财务管理</a>
        <a href="/admin/finance/balance-audit" class="nav-item">💳 余额审核管理</a>
        <a href="/admin/finance/bank-cards" class="nav-item">🏦 银行卡管理</a>
        <a href="/admin/reviews/audit" class="nav-item">⭐ 评价审核管理</a>
        <a href="/admin/content/announcements" class="nav-item">📢 内容管理</a>
        <a href="/admin/statistics/sales" class="nav-item">📊 数据统计</a>
        <a href="/admin/system/config" class="nav-item">⚙️ 系统管理</a>
        <a href="/admin/service/messages" class="nav-item">💬 客服消息管理</a>
        <a href="/admin/logistics/management" class="nav-item">🚚 物流管理</a>
        <a href="/admin/points/management" class="nav-item">⭐ 积分管理</a>
      </nav>
    </aside>

    <!-- 主要内容区域 -->
    <main class="main-content">
      <header class="top-header">
        <h1>{{ $route.meta.title || '微信小程序管理后台' }}</h1>
        <div class="header-actions">
          <!-- 实时统计展示 -->
          <div class="real-time-stats" v-if="isConnected">
            <span class="stat-item">订单: {{ realTimeStats.totalOrders }}</span>
            <span class="stat-item">用户: {{ realTimeStats.totalUsers }}</span>
            <span class="stat-item">收入: ¥{{ realTimeStats.todayRevenue }}</span>
          </div>
          <span>管理员</span>
          <button @click="logout" class="logout-btn">退出</button>
        </div>
      </header>

      <div class="page-content">
        <router-view />
      </div>
    </main>
  </div>
</template>

<script setup>
import { computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import realTimeSyncService from '@/services/realTimeSync.js'

const router = useRouter()

// 从实时同步服务获取响应式数据
const isConnected = computed(() => realTimeSyncService.isConnected.value)
const connectionStatus = computed(() => realTimeSyncService.connectionStatus.value)
const realTimeStats = computed(() => realTimeSyncService.getRealTimeStats())

// 获取状态文本
const getStatusText = () => {
  switch (connectionStatus.value) {
    case 'connected':
      return '实时同步已连接'
    case 'connecting':
      return '正在连接...'
    case 'disconnected':
      return '连接已断开'
    case 'error':
      return '连接错误'
    default:
      return '未连接'
  }
}

// 组件挂载时连接实时同步服务
onMounted(() => {
  console.log('🚀 初始化实时数据同步服务...')

  // 连接到实时同步服务
  realTimeSyncService.connect('admin-' + Date.now())

  // 添加数据变更监听器
  realTimeSyncService.addListener('orderUpdates', (action, payload) => {
    console.log('🔔 订单更新通知:', action, payload)
  })

  realTimeSyncService.addListener('productUpdates', (action, payload) => {
    console.log('🔔 商品更新通知:', action, payload)
  })

  realTimeSyncService.addListener('userUpdates', (action, payload) => {
    console.log('🔔 用户更新通知:', action, payload)
  })
})

// 组件卸载时断开连接
onUnmounted(() => {
  console.log('🔌 断开实时数据同步连接')
  realTimeSyncService.disconnect()
})

const logout = () => {
  // 断开实时同步连接
  realTimeSyncService.disconnect()

  localStorage.removeItem('token')
  router.push('/login')
}
</script>

<style scoped>
.simple-layout {
  display: flex;
  height: 100vh;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

.sidebar {
  width: 280px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  overflow-y: auto;
}

.sidebar-header {
  padding: 20px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.2);
}

.sidebar-header h2 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
}

/* 实时同步状态指示器 */
.sync-status {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 10px;
  padding: 8px 12px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 6px;
  font-size: 12px;
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  animation: pulse 2s infinite;
}

.status-connected .status-dot {
  background: #00d4aa;
  animation: none;
}

.status-connecting .status-dot {
  background: #ffa500;
}

.status-disconnected .status-dot {
  background: #ff6b6b;
  animation: none;
}

.status-error .status-dot {
  background: #ff4757;
  animation: blink 1s infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

@keyframes blink {
  0%, 50% { opacity: 1; }
  51%, 100% { opacity: 0; }
}

.sidebar-nav {
  padding: 10px 0;
}

.nav-item {
  display: block;
  padding: 12px 20px;
  color: rgba(255, 255, 255, 0.9);
  text-decoration: none;
  transition: all 0.2s ease;
  border-left: 3px solid transparent;
}

.nav-item:hover {
  background: rgba(255, 255, 255, 0.1);
  color: white;
  border-left-color: #ffd700;
}

.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  background: #f5f5f5;
}

.top-header {
  background: white;
  padding: 0 24px;
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.top-header h1 {
  margin: 0;
  font-size: 20px;
  color: #2c3e50;
  font-weight: 600;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

/* 实时统计数据 */
.real-time-stats {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 8px 16px;
  background: #f8f9fa;
  border-radius: 6px;
  border: 1px solid #e9ecef;
}

.stat-item {
  font-size: 12px;
  color: #495057;
  font-weight: 500;
}

.logout-btn {
  background: #e74c3c;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
}

.logout-btn:hover {
  background: #c0392b;
}

.page-content {
  flex: 1;
  padding: 24px;
  overflow-y: auto;
}

@media (max-width: 768px) {
  .sidebar {
    width: 100%;
    position: fixed;
    height: 100vh;
    z-index: 1000;
  }

  .main-content {
    margin-left: 0;
  }
}
</style>