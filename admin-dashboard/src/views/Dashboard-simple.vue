<template>
  <div class="dashboard-simple">
    <!-- 页面标题 -->
    <div class="page-header">
      <h1>📊 微信小程序电商管理仪表板</h1>
      <p>实时监控电商运营数据，掌控业务全局</p>
    </div>

    <!-- 核心指标卡片 -->
    <div class="metrics-grid">
      <div class="metric-card users">
        <div class="metric-icon">👥</div>
        <div class="metric-info">
          <h3>用户总数</h3>
          <div class="metric-value">{{ dashboard.users.total }}</div>
          <div class="metric-growth positive">
            <span>今日新增: {{ dashboard.users.today }}</span>
            <span class="growth-rate">+{{ dashboard.users.growth }}%</span>
          </div>
        </div>
      </div>

      <div class="metric-card orders">
        <div class="metric-icon">📦</div>
        <div class="metric-info">
          <h3>订单总数</h3>
          <div class="metric-value">{{ dashboard.orders.total }}</div>
          <div class="metric-growth positive">
            <span>今日订单: {{ dashboard.orders.today }}</span>
            <span class="growth-rate">+{{ dashboard.orders.growth }}%</span>
          </div>
        </div>
      </div>

      <div class="metric-card revenue">
        <div class="metric-icon">💰</div>
        <div class="metric-info">
          <h3>总收入</h3>
          <div class="metric-value">¥{{ formatNumber(dashboard.revenue.total) }}</div>
          <div class="metric-growth positive">
            <span>今日收入: ¥{{ formatNumber(dashboard.revenue.today) }}</span>
            <span class="growth-rate">+{{ dashboard.revenue.growth }}%</span>
          </div>
        </div>
      </div>

      <div class="metric-card products">
        <div class="metric-icon">🛍️</div>
        <div class="metric-info">
          <h3>商品数量</h3>
          <div class="metric-value">{{ dashboard.products.total }}</div>
          <div class="metric-growth positive">
            <span>新增商品: {{ dashboard.products.today }}</span>
            <span class="growth-rate">+{{ dashboard.products.growth }}%</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 快速操作 -->
    <div class="quick-actions">
      <h2>🚀 快速操作</h2>
      <div class="action-grid">
        <a href="/admin/homepage/banners" class="action-card">
          <div class="action-icon">🖼️</div>
          <div class="action-text">
            <h3>轮播图管理</h3>
            <p>管理首页轮播图片</p>
          </div>
        </a>

        <a href="/admin/products/list" class="action-card">
          <div class="action-icon">📦</div>
          <div class="action-text">
            <h3>商品管理</h3>
            <p>添加和编辑商品</p>
          </div>
        </a>

        <a href="/admin/orders" class="action-card">
          <div class="action-icon">📋</div>
          <div class="action-text">
            <h3>订单管理</h3>
            <p>处理用户订单</p>
          </div>
        </a>

        <a href="/admin/users" class="action-card">
          <div class="action-icon">👥</div>
          <div class="action-text">
            <h3>用户管理</h3>
            <p>管理用户信息</p>
          </div>
        </a>

        <a href="/admin/marketing/coupons" class="action-card">
          <div class="action-icon">🎫</div>
          <div class="action-text">
            <h3>优惠券</h3>
            <p>创建优惠活动</p>
          </div>
        </a>

        <a href="/admin/statistics/sales" class="action-card">
          <div class="action-icon">📊</div>
          <div class="action-text">
            <h3>数据统计</h3>
            <p>查看销售数据</p>
          </div>
        </a>
      </div>
    </div>

    <!-- 最近活动 -->
    <div class="recent-activities">
      <h2>📈 最近活动</h2>
      <div class="activity-list">
        <div v-for="activity in dashboard.activities" :key="activity.id" class="activity-item">
          <div class="activity-icon">{{ activity.icon }}</div>
          <div class="activity-info">
            <div class="activity-title">{{ activity.title }}</div>
            <div class="activity-description">{{ activity.description }}</div>
            <div class="activity-time">{{ activity.time }}</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'

// 仪表板数据
const dashboard = reactive({
  users: {
    total: 12580,
    today: 156,
    growth: 8.5
  },
  orders: {
    total: 3420,
    today: 89,
    growth: 12.3
  },
  revenue: {
    total: 1258900,
    today: 23400,
    growth: 15.7
  },
  products: {
    total: 245,
    today: 8,
    growth: 3.2
  },
  activities: [
    {
      id: 1,
      icon: '🛒',
      title: '新订单',
      description: '用户张三提交了新订单 #12345',
      time: '5分钟前'
    },
    {
      id: 2,
      icon: '👤',
      title: '新用户注册',
      description: '用户李四完成注册',
      time: '10分钟前'
    },
    {
      id: 3,
      icon: '💰',
      title: '支付成功',
      description: '订单 #12344 支付成功，金额 ¥299',
      time: '15分钟前'
    },
    {
      id: 4,
      icon: '📦',
      title: '商品上架',
      description: '新商品"春季新款T恤"已上架',
      time: '20分钟前'
    },
    {
      id: 5,
      icon: '🎫',
      title: '优惠券使用',
      description: '用户王五使用了满减优惠券',
      time: '25分钟前'
    }
  ]
})

// 格式化数字
const formatNumber = (num) => {
  if (num >= 10000) {
    return (num / 10000).toFixed(1) + '万'
  }
  return num.toLocaleString()
}

// 加载仪表板数据
const loadDashboard = async () => {
  // 模拟数据加载
  console.log('仪表板数据加载完成')
}

onMounted(() => {
  loadDashboard()
})
</script>

<style scoped>
.dashboard-simple {
  padding: 24px;
  background: #f5f5f5;
  min-height: calc(100vh - 64px);
}

.page-header {
  background: white;
  padding: 24px;
  border-radius: 8px;
  margin-bottom: 24px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.page-header h1 {
  margin: 0 0 8px 0;
  color: #2c3e50;
  font-size: 28px;
  font-weight: 600;
}

.page-header p {
  margin: 0;
  color: #7f8c8d;
  font-size: 16px;
}

.metrics-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 20px;
  margin-bottom: 32px;
}

.metric-card {
  background: white;
  padding: 24px;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  gap: 16px;
  transition: transform 0.2s ease;
}

.metric-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
}

.metric-icon {
  font-size: 48px;
  width: 80px;
  height: 80px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 12px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.metric-card.users .metric-icon {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.metric-card.orders .metric-icon {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

.metric-card.revenue .metric-icon {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
}

.metric-card.products .metric-icon {
  background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
}

.metric-info {
  flex: 1;
}

.metric-info h3 {
  margin: 0 0 8px 0;
  color: #34495e;
  font-size: 16px;
  font-weight: 500;
}

.metric-value {
  font-size: 32px;
  font-weight: 700;
  color: #2c3e50;
  margin-bottom: 8px;
}

.metric-growth {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 14px;
}

.metric-growth.positive {
  color: #27ae60;
}

.growth-rate {
  font-weight: 600;
}

.quick-actions {
  background: white;
  padding: 24px;
  border-radius: 8px;
  margin-bottom: 32px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.quick-actions h2 {
  margin: 0 0 20px 0;
  color: #2c3e50;
  font-size: 20px;
  font-weight: 600;
}

.action-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
}

.action-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  border: 2px solid #ecf0f1;
  border-radius: 8px;
  text-decoration: none;
  color: inherit;
  transition: all 0.2s ease;
}

.action-card:hover {
  border-color: #3498db;
  background: #f8f9fa;
  transform: translateY(-1px);
}

.action-icon {
  font-size: 32px;
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.action-text h3 {
  margin: 0 0 4px 0;
  color: #2c3e50;
  font-size: 16px;
  font-weight: 600;
}

.action-text p {
  margin: 0;
  color: #7f8c8d;
  font-size: 14px;
}

.recent-activities {
  background: white;
  padding: 24px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.recent-activities h2 {
  margin: 0 0 20px 0;
  color: #2c3e50;
  font-size: 20px;
  font-weight: 600;
}

.activity-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.activity-item {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 12px;
  border-radius: 8px;
  transition: background 0.2s ease;
}

.activity-item:hover {
  background: #f8f9fa;
}

.activity-icon {
  font-size: 24px;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #ecf0f1;
  border-radius: 50%;
  flex-shrink: 0;
}

.activity-title {
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 4px;
}

.activity-description {
  color: #7f8c8d;
  font-size: 14px;
  margin-bottom: 4px;
}

.activity-time {
  color: #95a5a6;
  font-size: 12px;
}

@media (max-width: 768px) {
  .metrics-grid {
    grid-template-columns: 1fr;
  }

  .action-grid {
    grid-template-columns: 1fr;
  }

  .metric-card {
    flex-direction: column;
    text-align: center;
  }

  .action-card {
    justify-content: center;
  }
}
</style>