<template>
  <div class="main-layout">
    <!-- 侧边栏 -->
    <aside class="sidebar" :class="{ collapsed: sidebarCollapsed }">
      <!-- Logo区域 -->
      <div class="sidebar-header">
        <div class="logo">
          <span class="logo-icon">🚀</span>
          <span v-show="!sidebarCollapsed" class="logo-text">微信小程序后台</span>
        </div>
        <button class="collapse-btn" @click="toggleSidebar">
          <span>{{ sidebarCollapsed ? '»' : '«' }}</span>
        </button>
      </div>

      <!-- 导航菜单 -->
      <nav class="sidebar-nav">
        <div class="nav-section">
          <!-- 仪表板 -->
          <router-link to="/dashboard" class="nav-item single" active-class="active">
            <span class="nav-icon">📊</span>
            <span v-show="!sidebarCollapsed" class="nav-text">仪表板</span>
          </router-link>

          <!-- 首页管理 -->
          <div class="nav-group">
            <div class="nav-item group-header" @click="toggleGroup('homepage')">
              <span class="nav-icon">🏠</span>
              <span v-show="!sidebarCollapsed" class="nav-text">首页管理</span>
              <span v-show="!sidebarCollapsed" class="expand-icon" :class="{ expanded: expandedGroups.homepage }">▼</span>
            </div>
            <div v-show="!sidebarCollapsed && expandedGroups.homepage" class="nav-submenu">
              <router-link to="/dashboard/homepage/banners" class="nav-subitem">轮播图管理</router-link>
              <router-link to="/dashboard/homepage/categories" class="nav-subitem">分类管理</router-link>
              <router-link to="/dashboard/homepage/recommendations" class="nav-subitem">推荐商品</router-link>
            </div>
          </div>

          <!-- 商品管理 -->
          <div class="nav-group">
            <div class="nav-item group-header" @click="toggleGroup('products')">
              <span class="nav-icon">🛍️</span>
              <span v-show="!sidebarCollapsed" class="nav-text">商品管理</span>
              <span v-show="!sidebarCollapsed" class="expand-icon" :class="{ expanded: expandedGroups.products }">▼</span>
            </div>
            <div v-show="!sidebarCollapsed && expandedGroups.products" class="nav-submenu">
              <router-link to="/dashboard/products/list" class="nav-subitem">商品列表</router-link>
              <router-link to="/dashboard/products/add" class="nav-subitem">添加商品</router-link>
              <router-link to="/dashboard/products/inventory" class="nav-subitem">库存管理</router-link>
              <router-link to="/dashboard/products/variants" class="nav-subitem">规格管理</router-link>
            </div>
          </div>

          <!-- 订单管理 -->
          <div class="nav-group">
            <div class="nav-item group-header" @click="toggleGroup('orders')">
              <span class="nav-icon">📋</span>
              <span v-show="!sidebarCollapsed" class="nav-text">订单管理</span>
              <span v-show="!sidebarCollapsed" class="expand-icon" :class="{ expanded: expandedGroups.orders }">▼</span>
            </div>
            <div v-show="!sidebarCollapsed && expandedGroups.orders" class="nav-submenu">
              <router-link to="/dashboard/orders" class="nav-subitem">订单列表</router-link>
              <router-link to="/dashboard/orders/pending" class="nav-subitem">待处理订单</router-link>
              <router-link to="/dashboard/orders/processing" class="nav-subitem">处理中订单</router-link>
              <router-link to="/dashboard/orders/shipped" class="nav-subitem">已发货订单</router-link>
              <router-link to="/dashboard/orders/completed" class="nav-subitem">已完成订单</router-link>
              <router-link to="/dashboard/orders/cancelled" class="nav-subitem">已取消订单</router-link>
              <router-link to="/dashboard/orders/refunds" class="nav-subitem">退款订单</router-link>
              <router-link to="/dashboard/orders/logistics" class="nav-subitem">物流管理</router-link>
            </div>
          </div>

          <!-- 用户管理 -->
          <div class="nav-group">
            <div class="nav-item group-header" @click="toggleGroup('users')">
              <span class="nav-icon">👥</span>
              <span v-show="!sidebarCollapsed" class="nav-text">用户管理</span>
              <span v-show="!sidebarCollapsed" class="expand-icon" :class="{ expanded: expandedGroups.users }">▼</span>
            </div>
            <div v-show="!sidebarCollapsed && expandedGroups.users" class="nav-submenu">
              <router-link to="/dashboard/users" class="nav-subitem">用户列表</router-link>
              <router-link to="/dashboard/users/detail" class="nav-subitem">用户详情</router-link>
              <router-link to="/dashboard/users/verification" class="nav-subitem">用户验证</router-link>
              <router-link to="/dashboard/users/groups" class="nav-subitem">用户分组</router-link>
              <router-link to="/dashboard/users/permissions" class="nav-subitem">用户权限</router-link>
              <router-link to="/dashboard/users/wallet" class="nav-subitem">钱包管理</router-link>
              <router-link to="/dashboard/users/profile" class="nav-subitem">用户资料</router-link>
            </div>
          </div>

          <!-- 营销管理 -->
          <div class="nav-group">
            <div class="nav-item group-header" @click="toggleGroup('marketing')">
              <span class="nav-icon">🎯</span>
              <span v-show="!sidebarCollapsed" class="nav-text">营销管理</span>
              <span v-show="!sidebarCollapsed" class="expand-icon" :class="{ expanded: expandedGroups.marketing }">▼</span>
            </div>
            <div v-show="!sidebarCollapsed && expandedGroups.marketing" class="nav-submenu">
              <router-link to="/dashboard/marketing/coupons" class="nav-subitem">优惠券管理</router-link>
              <router-link to="/dashboard/marketing/coupons/create" class="nav-subitem">创建优惠券</router-link>
              <router-link to="/dashboard/marketing/members" class="nav-subitem">会员管理</router-link>
              <router-link to="/dashboard/marketing/member-levels" class="nav-subitem">会员等级</router-link>
              <router-link to="/dashboard/marketing/campaigns" class="nav-subitem">营销活动</router-link>
              <router-link to="/dashboard/marketing/campaigns/create" class="nav-subitem">创建活动</router-link>
              <router-link to="/dashboard/marketing/promotions" class="nav-subitem">促销管理</router-link>
              <router-link to="/dashboard/marketing/loyalty" class="nav-subitem">积分管理</router-link>
            </div>
          </div>

          <!-- 评价管理 -->
          <div class="nav-group">
            <div class="nav-item group-header" @click="toggleGroup('review')">
              <span class="nav-icon">⭐</span>
              <span v-show="!sidebarCollapsed" class="nav-text">评价管理</span>
              <span v-show="!sidebarCollapsed" class="expand-icon" :class="{ expanded: expandedGroups.review }">▼</span>
            </div>
            <div v-show="!sidebarCollapsed && expandedGroups.review" class="nav-submenu">
              <router-link to="/dashboard/review/list" class="nav-subitem">评价列表</router-link>
              <router-link to="/dashboard/review/audit" class="nav-subitem">评价审核</router-link>
              <router-link to="/dashboard/review/statistics" class="nav-subitem">评价统计</router-link>
              <router-link to="/dashboard/review/management" class="nav-subitem">评价管理</router-link>
            </div>
          </div>

          <!-- 财务管理 -->
          <div class="nav-group">
            <div class="nav-item group-header" @click="toggleGroup('finance')">
              <span class="nav-icon">💰</span>
              <span v-show="!sidebarCollapsed" class="nav-text">财务管理</span>
              <span v-show="!sidebarCollapsed" class="expand-icon" :class="{ expanded: expandedGroups.finance }">▼</span>
            </div>
            <div v-show="!sidebarCollapsed && expandedGroups.finance" class="nav-submenu">
              <router-link to="/dashboard/finance/overview" class="nav-subitem">财务概览</router-link>
              <router-link to="/dashboard/finance/transactions" class="nav-subitem">交易管理</router-link>
              <router-link to="/dashboard/finance/withdrawals" class="nav-subitem">提现管理</router-link>
              <router-link to="/dashboard/finance/balance" class="nav-subitem">余额管理</router-link>
              <router-link to="/dashboard/finance/revenue" class="nav-subitem">收入管理</router-link>
              <router-link to="/dashboard/finance/expenses" class="nav-subitem">支出管理</router-link>
              <router-link to="/dashboard/finance/settlement" class="nav-subitem">结算管理</router-link>
              <router-link to="/dashboard/finance/reports" class="nav-subitem">财务报表</router-link>
            </div>
          </div>

          <!-- 内容管理 -->
          <div class="nav-group">
            <div class="nav-item group-header" @click="toggleGroup('content')">
              <span class="nav-icon">📢</span>
              <span v-show="!sidebarCollapsed" class="nav-text">内容管理</span>
              <span v-show="!sidebarCollapsed" class="expand-icon" :class="{ expanded: expandedGroups.content }">▼</span>
            </div>
            <div v-show="!sidebarCollapsed && expandedGroups.content" class="nav-submenu">
              <router-link to="/dashboard/content/announcements" class="nav-subitem">公告管理</router-link>
              <router-link to="/dashboard/content/articles" class="nav-subitem">文章管理</router-link>
              <router-link to="/dashboard/content/pages" class="nav-subitem">页面管理</router-link>
              <router-link to="/dashboard/content/media" class="nav-subitem">媒体管理</router-link>
              <router-link to="/dashboard/content/comments" class="nav-subitem">评论管理</router-link>
            </div>
          </div>

          <!-- 数据统计 -->
          <div class="nav-group">
            <div class="nav-item group-header" @click="toggleGroup('statistics')">
              <span class="nav-icon">📊</span>
              <span v-show="!sidebarCollapsed" class="nav-text">数据统计</span>
              <span v-show="!sidebarCollapsed" class="expand-icon" :class="{ expanded: expandedGroups.statistics }">▼</span>
            </div>
            <div v-show="!sidebarCollapsed && expandedGroups.statistics" class="nav-submenu">
              <router-link to="/dashboard/statistics/sales" class="nav-subitem">销售分析</router-link>
              <router-link to="/dashboard/statistics/users" class="nav-subitem">用户分析</router-link>
              <router-link to="/dashboard/statistics/products" class="nav-subitem">商品分析</router-link>
              <router-link to="/dashboard/statistics/behavior" class="nav-subitem">行为分析</router-link>
              <router-link to="/dashboard/analytics/traffic" class="nav-subitem">流量分析</router-link>
              <router-link to="/dashboard/analytics/conversion" class="nav-subitem">转化分析</router-link>
              <router-link to="/dashboard/analytics/revenue" class="nav-subitem">收入分析</router-link>
            </div>
          </div>

          <!-- 系统管理 -->
          <div class="nav-group">
            <div class="nav-item group-header" @click="toggleGroup('system')">
              <span class="nav-icon">⚙️</span>
              <span v-show="!sidebarCollapsed" class="nav-text">系统管理</span>
              <span v-show="!sidebarCollapsed" class="expand-icon" :class="{ expanded: expandedGroups.system }">▼</span>
            </div>
            <div v-show="!sidebarCollapsed && expandedGroups.system" class="nav-submenu">
              <router-link to="/dashboard/system/config" class="nav-subitem">系统配置</router-link>
              <router-link to="/dashboard/system/permissions" class="nav-subitem">权限管理</router-link>
              <router-link to="/dashboard/system/roles" class="nav-subitem">角色管理</router-link>
              <router-link to="/dashboard/system/logs" class="nav-subitem">系统日志</router-link>
              <router-link to="/dashboard/system/backup" class="nav-subitem">数据备份</router-link>
            </div>
          </div>

          <!-- 扩展功能 -->
          <div class="nav-group">
            <div class="nav-item group-header" @click="toggleGroup('extensions')">
              <span class="nav-icon">🔧</span>
              <span v-show="!sidebarCollapsed" class="nav-text">扩展功能</span>
              <span v-show="!sidebarCollapsed" class="expand-icon" :class="{ expanded: expandedGroups.extensions }">▼</span>
            </div>
            <div v-show="!sidebarCollapsed && expandedGroups.extensions" class="nav-submenu">
              <router-link to="/dashboard/extensions/customerservice" class="nav-subitem">客服管理</router-link>
              <router-link to="/dashboard/extensions/address" class="nav-subitem">地址管理</router-link>
              <router-link to="/dashboard/extensions/bankcard" class="nav-subitem">银行卡管理</router-link>
              <router-link to="/dashboard/extensions/balance-audit" class="nav-subitem">余额审核</router-link>
              <router-link to="/dashboard/extensions/cart-analytics" class="nav-subitem">购物车分析</router-link>
              <router-link to="/dashboard/extensions/search-analytics" class="nav-subitem">搜索分析</router-link>
              <router-link to="/dashboard/extensions/favorites-analytics" class="nav-subitem">收藏分析</router-link>
              <router-link to="/dashboard/extensions/auth" class="nav-subitem">认证管理</router-link>
            </div>
          </div>
        </div>
      </nav>
    </aside>

    <!-- 主要内容区域 -->
    <main class="main-content" :class="{ expanded: sidebarCollapsed }">
      <!-- 顶部导航栏 -->
      <header class="top-header">
        <div class="header-left">
          <h1 class="page-title">{{ $route.meta.title || '微信小程序管理后台' }}</h1>
        </div>
        <div class="header-right">
          <div class="user-info">
            <span class="username">管理员</span>
            <div class="user-menu">
              <button @click="logout" class="logout-btn">退出</button>
            </div>
          </div>
        </div>
      </header>

      <!-- 页面内容 -->
      <div class="page-content">
        <router-view />
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

// 侧边栏状态
const sidebarCollapsed = ref(false)
const expandedGroups = reactive({
  homepage: false,
  products: false,
  orders: false,
  users: false,
  marketing: false,
  review: false,
  finance: false,
  content: false,
  statistics: false,
  analytics: false,
  system: false,
  extensions: false
})

// 切换侧边栏
const toggleSidebar = () => {
  sidebarCollapsed.value = !sidebarCollapsed.value
}

// 切换分组
const toggleGroup = (groupName) => {
  expandedGroups[groupName] = !expandedGroups[groupName]
}

// 退出登录
const logout = () => {
  // 清除认证信息
  localStorage.removeItem('token')
  // 跳转到登录页
  router.push('/login')
}
</script>

<style scoped lang="scss">
.main-layout {
  display: flex;
  height: 100vh;
  overflow: hidden;
}

.sidebar {
  width: 260px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  transition: all 0.3s ease;
  overflow-y: auto;
  position: relative;

  &.collapsed {
    width: 60px;
  }

  &::-webkit-scrollbar {
    width: 4px;
  }

  &::-webkit-scrollbar-track {
    background: rgba(255, 255, 255, 0.1);
  }

  &::-webkit-scrollbar-thumb {
    background: rgba(255, 255, 255, 0.3);
    border-radius: 2px;
  }
}

.sidebar-header {
  padding: 15px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  display: flex;
  align-items: center;
  justify-content: space-between;

  .logo {
    display: flex;
    align-items: center;
    gap: 10px;

    .logo-icon {
      font-size: 24px;
    }

    .logo-text {
      font-size: 16px;
      font-weight: 600;
      white-space: nowrap;
    }
  }

  .collapse-btn {
    background: none;
    border: none;
    color: white;
    font-size: 16px;
    cursor: pointer;
    padding: 4px;
    border-radius: 4px;
    transition: background-color 0.2s;

    &:hover {
      background-color: rgba(255, 255, 255, 0.1);
    }
  }
}

.sidebar-nav {
  padding: 10px 0;

  .nav-section {
    .nav-item {
      display: flex;
      align-items: center;
      padding: 12px 20px;
      color: rgba(255, 255, 255, 0.9);
      text-decoration: none;
      transition: all 0.2s ease;
      cursor: pointer;
      position: relative;

      &:hover {
        background-color: rgba(255, 255, 255, 0.1);
        color: white;
      }

      &.active {
        background-color: rgba(255, 255, 255, 0.2);
        color: white;

        &::before {
          content: '';
          position: absolute;
          left: 0;
          top: 0;
          bottom: 0;
          width: 4px;
          background-color: #ffd700;
        }
      }

      .nav-icon {
        font-size: 18px;
        margin-right: 12px;
        width: 20px;
        text-align: center;
      }

      .nav-text {
        flex: 1;
        white-space: nowrap;
      }

      .expand-icon {
        font-size: 12px;
        transition: transform 0.2s ease;

        &.expanded {
          transform: rotate(180deg);
        }
      }
    }

    .nav-group {
      .group-header {
        border: none;
        background: none;
      }

      .nav-submenu {
        background-color: rgba(0, 0, 0, 0.1);

        .nav-subitem {
          display: block;
          padding: 10px 20px 10px 52px;
          color: rgba(255, 255, 255, 0.8);
          text-decoration: none;
          font-size: 14px;
          transition: all 0.2s ease;
          border-left: 2px solid transparent;

          &:hover {
            background-color: rgba(255, 255, 255, 0.1);
            color: white;
            border-left-color: #ffd700;
          }

          &.router-link-active {
            background-color: rgba(255, 255, 255, 0.15);
            color: white;
            border-left-color: #ffd700;
          }
        }
      }
    }
  }
}

.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  background-color: #f5f5f5;
  transition: all 0.3s ease;

  &.expanded {
    margin-left: -200px;
  }
}

.top-header {
  background: white;
  padding: 0 24px;
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  position: relative;
  z-index: 10;

  .header-left {
    .page-title {
      margin: 0;
      font-size: 20px;
      color: #2c3e50;
      font-weight: 600;
    }
  }

  .header-right {
    .user-info {
      display: flex;
      align-items: center;
      gap: 12px;

      .username {
        color: #2c3e50;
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
        transition: background-color 0.2s;

        &:hover {
          background: #c0392b;
        }
      }
    }
  }
}

.page-content {
  flex: 1;
  padding: 24px;
  overflow-y: auto;
  min-height: 0;
}

// 响应式设计
@media (max-width: 768px) {
  .main-layout {
    .sidebar {
      position: fixed;
      left: 0;
      top: 0;
      height: 100vh;
      z-index: 1000;
      transform: translateX(-100%);

      &:not(.collapsed) {
        transform: translateX(0);
      }
    }

    .main-content {
      width: 100%;

      &.expanded {
        margin-left: 0;
      }
    }
  }
}
</style>