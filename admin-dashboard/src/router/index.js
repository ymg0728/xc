import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    redirect: '/admin'
  },
  {
    path: '/admin',
    component: () => import('@/layouts/SimpleLayout.vue'),
    meta: { requiresAuth: false }, // 暂时关闭认证进行调试
    children: [
      {
        path: '',
        redirect: '/admin/dashboard'
      },
      {
        path: 'dashboard',
        name: 'AdminDashboard',
        component: () => import('@/views/Dashboard-simple.vue'),
        meta: { title: '仪表板', icon: '📊' }
      },
      {
        path: 'homepage/banners',
        name: 'BannerManagement',
        component: () => import('@/views/homepage/BannerManagement-simple.vue'),
        meta: { title: '轮播图管理', icon: '🖼️' }
      },
      {
        path: 'orders',
        name: 'OrderList',
        component: () => import('@/views/orders/OrderList-simple.vue'),
        meta: { title: '订单管理', icon: '📋' }
      },
      {
        path: 'orders/detail/:id',
        name: 'OrderDetail',
        component: () => import('@/views/orders/OrderDetail-simple.vue'),
        meta: { title: '订单详情', icon: '📋' }
      },
      {
        path: 'orders/returns',
        name: 'ReturnManagement',
        component: () => import('@/views/orders/ReturnManagement.vue'),
        meta: { title: '退换货管理', icon: '🔄' }
      },
      {
        path: 'users',
        name: 'UserList',
        component: () => import('@/views/users/UserList-simple.vue'),
        meta: { title: '用户管理', icon: '👥' }
      },
      {
        path: 'users/detail/:id',
        name: 'UserDetail',
        component: () => import('@/views/users/UserDetail-simple.vue'),
        meta: { title: '用户详情', icon: '👥' }
      },
      {
        path: 'users/edit/:id',
        name: 'UserEdit',
        component: () => import('@/views/users/UserEdit-simple.vue'),
        meta: { title: '编辑用户', icon: '👥' }
      },
      {
        path: 'members/levels',
        name: 'MemberLevels',
        component: () => import('@/views/members/MemberLevels.vue'),
        meta: { title: '会员等级管理', icon: '👑' }
      },
      {
        path: 'finance/balance-audit',
        name: 'BalanceAudit',
        component: () => import('@/views/finance/BalanceAudit.vue'),
        meta: { title: '余额审核管理', icon: '💳' }
      },
      {
        path: 'finance/bank-cards',
        name: 'BankCardManagement',
        component: () => import('@/views/finance/BankCardManagement.vue'),
        meta: { title: '银行卡管理', icon: '🏦' }
      },
      {
        path: 'reviews/audit',
        name: 'ReviewAudit',
        component: () => import('@/views/reviews/ReviewAudit.vue'),
        meta: { title: '评价审核管理', icon: '⭐' }
      },
      {
        path: 'products/list',
        name: 'ProductList',
        component: () => import('@/views/products/ProductList-simple.vue'),
        meta: { title: '商品管理', icon: '🛍️' }
      },
      {
        path: 'products/detail/:id',
        name: 'ProductDetail',
        component: () => import('@/views/products/ProductDetail.vue'),
        meta: { title: '商品详情', icon: '🛍️' }
      },
      {
        path: 'products/edit/:id',
        name: 'ProductEdit',
        component: () => import('@/views/products/ProductEdit.vue'),
        meta: { title: '编辑商品', icon: '🛍️' }
      },
      {
        path: 'products/add',
        name: 'ProductAdd',
        component: () => import('@/views/products/ProductEdit.vue'),
        meta: { title: '添加商品', icon: '🛍️' }
      },
      {
        path: 'marketing/coupons',
        name: 'CouponManagement',
        component: () => import('@/views/marketing/CouponManagement-simple.vue'),
        meta: { title: '优惠券管理', icon: '🎫' }
      },
      {
        path: 'finance/overview',
        name: 'FinanceOverview',
        component: () => import('@/views/finance/FinanceOverview-simple.vue'),
        meta: { title: '财务管理', icon: '💰' }
      },
      {
        path: 'content/announcements',
        name: 'ContentManagement',
        component: () => import('@/views/content/ContentManagement-simple.vue'),
        meta: { title: '内容管理', icon: '📢' }
      },
      {
        path: 'statistics/sales',
        name: 'StatisticsOverview',
        component: () => import('@/views/statistics/StatisticsOverview-simple.vue'),
        meta: { title: '数据统计', icon: '📊' }
      },
      {
        path: 'system/config',
        name: 'SystemConfig',
        component: () => import('@/views/system/SystemConfig-simple.vue'),
        meta: { title: '系统管理', icon: '⚙️' }
      },
      {
        path: 'system/version',
        name: 'VersionManagement',
        component: () => import('@/views/system/VersionManagement.vue'),
        meta: { title: '版本管理', icon: '🔄' }
      },
      {
        path: 'system/factory-reset',
        name: 'FactoryReset',
        component: () => import('@/views/system/FactoryReset.vue'),
        meta: { title: '恢复出厂设置', icon: '🔄' }
      },
      {
        path: 'service/messages',
        name: 'CustomerServiceManagement',
        component: () => import('@/views/service/CustomerServiceManagement.vue'),
        meta: { title: '客服消息管理', icon: '💬' }
      },
      {
        path: 'logistics/management',
        name: 'LogisticsManagement',
        component: () => import('@/views/logistics/LogisticsManagement.vue'),
        meta: { title: '物流管理', icon: '🚚' }
      },
      {
        path: 'points/management',
        name: 'PointsManagement',
        component: () => import('@/views/points/PointsManagement.vue'),
        meta: { title: '积分管理', icon: '⭐' }
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 添加路由调试信息
router.beforeEach((to, from, next) => {
  console.log('🚀 路由跳转:', from.path, '->', to.path)
  next() // 暂时放行所有路由
})

router.afterEach((to, from) => {
  console.log('✅ 路由跳转完成:', to.path)
})

export default router