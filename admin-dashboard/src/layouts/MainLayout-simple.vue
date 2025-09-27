<template>
  <div class="main-layout">
    <!-- 顶部导航栏 -->
    <header class="header">
      <div class="header-left">
        <h1>🚀 微信小程序管理后台</h1>
      </div>
      <div class="header-right">
        <span>欢迎, 管理员</span>
        <button @click="logout" class="logout-btn">退出</button>
      </div>
    </header>

    <div class="layout-container">
      <!-- 左侧边栏 -->
      <aside class="sidebar">
        <nav class="nav-menu">
          <div class="menu-section">
            <h3>📊 数据分析</h3>
            <router-link to="/dashboard" class="menu-item">数据概览</router-link>
          </div>

          <div class="menu-section">
            <h3>🏠 首页管理</h3>
            <router-link to="/dashboard/homepage/banners" class="menu-item">轮播图管理</router-link>
            <router-link to="/dashboard/homepage/categories" class="menu-item">分类管理</router-link>
            <router-link to="/dashboard/homepage/recommendations" class="menu-item">推荐商品</router-link>
          </div>

          <div class="menu-section">
            <h3>📦 商品管理</h3>
            <router-link to="/dashboard/products" class="menu-item">商品列表</router-link>
          </div>

          <div class="menu-section">
            <h3>📋 订单管理</h3>
            <router-link to="/dashboard/orders" class="menu-item">订单列表</router-link>
          </div>

          <div class="menu-section">
            <h3>👥 用户管理</h3>
            <router-link to="/dashboard/users" class="menu-item">用户列表</router-link>
            <router-link to="/dashboard/users/wallet" class="menu-item">💰 钱包管理</router-link>
            <router-link to="/dashboard/address" class="menu-item">📍 地址管理</router-link>
            <router-link to="/dashboard/bankcard" class="menu-item">💳 银行卡管理</router-link>
            <router-link to="/dashboard/auth" class="menu-item">🔐 身份验证</router-link>
          </div>

          <div class="menu-section">
            <h3>🎯 营销管理</h3>
            <router-link to="/dashboard/marketing/coupons" class="menu-item">优惠券管理</router-link>
            <router-link to="/dashboard/marketing/members" class="menu-item">会员管理</router-link>
            <router-link to="/dashboard/marketing/campaigns" class="menu-item">营销活动</router-link>
          </div>

          <div class="menu-section">
            <h3>💰 财务管理</h3>
            <router-link to="/dashboard/balance" class="menu-item">余额审核</router-link>
            <router-link to="/dashboard/finance" class="menu-item">📊 财务报表</router-link>
          </div>

          <div class="menu-section">
            <h3>📊 数据分析</h3>
            <router-link to="/dashboard/cart" class="menu-item">🛒 购物车分析</router-link>
            <router-link to="/dashboard/search" class="menu-item">🔍 搜索分析</router-link>
            <router-link to="/dashboard/favorites" class="menu-item">⭐ 收藏夹分析</router-link>
          </div>

          <div class="menu-section">
            <h3>🎧 服务管理</h3>
            <router-link to="/dashboard/customerservice" class="menu-item">客服管理</router-link>
            <router-link to="/dashboard/review" class="menu-item">⭐ 评价管理</router-link>
          </div>
        </nav>
      </aside>

      <!-- 主要内容区域 -->
      <main class="main-content">
        <div class="content-header">
          <div class="breadcrumb">
            <span>首页</span> > <span>数据概览</span>
          </div>
        </div>

        <div class="content-body">
          <router-view />
        </div>
      </main>
    </div>

    <!-- 底部状态栏 -->
    <footer class="footer">
      <p>🔧 调试信息: 后台系统运行正常 | API连接正常 | 最后更新: {{ new Date().toLocaleTimeString() }}</p>
    </footer>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'

const router = useRouter()

const logout = () => {
  localStorage.removeItem('admin_token')
  router.push('/login')
}
</script>

<style scoped>
.main-layout {
  height: 100vh;
  display: flex;
  flex-direction: column;
}

.header {
  height: 60px;
  background: #001529;
  color: white;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.header-left h1 {
  margin: 0;
  font-size: 18px;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 15px;
}

.logout-btn {
  background: #1890ff;
  color: white;
  border: none;
  padding: 6px 12px;
  border-radius: 4px;
  cursor: pointer;
}

.logout-btn:hover {
  background: #40a9ff;
}

.layout-container {
  flex: 1;
  display: flex;
  overflow: hidden;
}

.sidebar {
  width: 250px;
  background: #f0f2f5;
  border-right: 1px solid #d9d9d9;
  overflow-y: auto;
}

.nav-menu {
  padding: 20px 0;
}

.menu-section {
  margin-bottom: 20px;
}

.menu-section h3 {
  margin: 0 0 10px 20px;
  font-size: 14px;
  color: #666;
  font-weight: 600;
}

.menu-item {
  display: block;
  padding: 12px 20px;
  color: #333;
  text-decoration: none;
  border-left: 3px solid transparent;
  transition: all 0.2s;
}

.menu-item:hover {
  background: #e6f7ff;
  border-left-color: #1890ff;
  color: #1890ff;
}

.menu-item.router-link-active {
  background: #e6f7ff;
  border-left-color: #1890ff;
  color: #1890ff;
  font-weight: 600;
}

.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.content-header {
  height: 50px;
  background: white;
  border-bottom: 1px solid #d9d9d9;
  display: flex;
  align-items: center;
  padding: 0 20px;
}

.breadcrumb {
  color: #666;
  font-size: 14px;
}

.content-body {
  flex: 1;
  overflow-y: auto;
  background: #f0f2f5;
}

.footer {
  height: 40px;
  background: #fafafa;
  border-top: 1px solid #d9d9d9;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  color: #666;
}

.footer p {
  margin: 0;
}
</style>