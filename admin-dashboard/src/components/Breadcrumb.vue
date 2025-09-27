<template>
  <el-breadcrumb separator="/">
    <el-breadcrumb-item v-for="item in breadcrumbItems" :key="item.path">
      <router-link v-if="item.path && !item.isLast" :to="item.path" class="breadcrumb-link">
        {{ item.title }}
      </router-link>
      <span v-else class="breadcrumb-current">{{ item.title }}</span>
    </el-breadcrumb-item>
  </el-breadcrumb>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()

const breadcrumbItems = computed(() => {
  const items = []
  const pathSegments = route.path.split('/').filter(Boolean)

  // 添加首页
  items.push({
    title: '首页',
    path: '/dashboard'
  })

  // 根据路由生成面包屑
  let currentPath = ''

  pathSegments.forEach((segment, index) => {
    currentPath += `/${segment}`

    // 根据路径段生成标题
    let title = ''
    switch (segment) {
      case 'dashboard':
        title = '仪表板'
        break
      case 'homepage':
        title = '首页管理'
        break
      case 'banners':
        title = '轮播图管理'
        break
      case 'categories':
        title = '分类管理'
        break
      case 'recommendations':
        title = '推荐商品'
        break
      case 'products':
        title = '商品管理'
        break
      case 'list':
        title = '列表'
        break
      case 'add':
        title = '添加'
        break
      case 'edit':
        title = '编辑'
        break
      case 'inventory':
        title = '库存管理'
        break
      case 'variants':
        title = '规格管理'
        break
      case 'orders':
        title = '订单管理'
        break
      case 'detail':
        title = '详情'
        break
      case 'logistics':
        title = '物流管理'
        break
      case 'refunds':
        title = '退款管理'
        break
      case 'users':
        title = '用户管理'
        break
      case 'member-levels':
        title = '会员等级'
        break
      case 'marketing':
        title = '营销管理'
        break
      case 'coupons':
        title = '优惠券管理'
        break
      case 'activities':
        title = '活动管理'
        break
      case 'promotions':
        title = '促销管理'
        break
      case 'finance':
        title = '财务管理'
        break
      case 'overview':
        title = '概览'
        break
      case 'transactions':
        title = '交易管理'
        break
      case 'withdrawals':
        title = '提现管理'
        break
      case 'balance':
        title = '余额管理'
        break
      case 'reviews':
        title = '评价管理'
        break
      case 'audit':
        title = '评价审核'
        break
      case 'statistics':
        title = '统计'
        break
      case 'content':
        title = '内容管理'
        break
      case 'media':
        title = '媒体库'
        break
      case 'pages':
        title = '页面管理'
        break
      case 'announcements':
        title = '公告管理'
        break
      case 'analytics':
        title = '数据统计'
        break
      case 'sales':
        title = '销售分析'
        break
      case 'behavior':
        title = '行为分析'
        break
      case 'system':
        title = '系统设置'
        break
      case 'config':
        title = '系统配置'
        break
      case 'roles':
        title = '角色管理'
        break
      case 'logs':
        title = '系统日志'
        break
      case 'backup':
        title = '数据备份'
        break
      default:
        // 如果是ID，显示为ID
        if (/^\d+$/.test(segment)) {
          title = `ID: ${segment}`
        } else {
          title = segment.charAt(0).toUpperCase() + segment.slice(1)
        }
    }

    // 跳过首页重复添加
    if (currentPath === '/dashboard') return

    items.push({
      title,
      path: currentPath,
      isLast: index === pathSegments.length - 1
    })
  })

  // 标记最后一项
  if (items.length > 0) {
    items[items.length - 1].isLast = true
  }

  return items
})
</script>

<style scoped>
.breadcrumb-link {
  color: #606266;
  text-decoration: none;
  transition: color 0.2s;
}

.breadcrumb-link:hover {
  color: #409EFF;
}

.breadcrumb-current {
  color: #303133;
  font-weight: 500;
}

:deep(.el-breadcrumb__item:last-child .el-breadcrumb__inner) {
  color: #303133;
  font-weight: 500;
}
</style>