<template>
  <div class="dashboard">
    <!-- 标题栏 -->
    <div class="dashboard-header">
      <h1>📊 管理后台仪表板</h1>
      <div class="time-selector">
        <el-select v-model="timeRange" @change="loadDashboard" placeholder="选择时间范围">
          <el-option label="最近7天" value="7d" />
          <el-option label="最近30天" value="30d" />
          <el-option label="最近90天" value="90d" />
          <el-option label="最近一年" value="1y" />
        </el-select>
      </div>
    </div>

    <!-- 核心指标卡片 -->
    <div class="metrics-grid">
      <div class="metric-card">
        <div class="metric-icon users">👥</div>
        <div class="metric-info">
          <h3>用户总数</h3>
          <div class="metric-value">{{ dashboard.metrics?.users?.total || 0 }}</div>
          <div class="metric-growth" :class="getGrowthClass(dashboard.metrics?.users?.growth)">
            <span>新增: {{ dashboard.metrics?.users?.new || 0 }}</span>
            <span class="growth-rate">{{ dashboard.metrics?.users?.growth || 0 }}%</span>
          </div>
        </div>
      </div>

      <div class="metric-card">
        <div class="metric-icon orders">📦</div>
        <div class="metric-info">
          <h3>订单总数</h3>
          <div class="metric-value">{{ dashboard.metrics?.orders?.total || 0 }}</div>
          <div class="metric-growth" :class="getGrowthClass(dashboard.metrics?.orders?.growth)">
            <span>新增: {{ dashboard.metrics?.orders?.new || 0 }}</span>
            <span class="growth-rate">{{ dashboard.metrics?.orders?.growth || 0 }}%</span>
          </div>
        </div>
      </div>

      <div class="metric-card">
        <div class="metric-icon revenue">💰</div>
        <div class="metric-info">
          <h3>总收入</h3>
          <div class="metric-value">¥{{ formatNumber(dashboard.metrics?.revenue?.total || 0) }}</div>
          <div class="metric-growth" :class="getGrowthClass(dashboard.metrics?.revenue?.growth)">
            <span>新增: ¥{{ formatNumber(dashboard.metrics?.revenue?.new || 0) }}</span>
            <span class="growth-rate">{{ dashboard.metrics?.revenue?.growth || 0 }}%</span>
          </div>
        </div>
      </div>

      <div class="metric-card">
        <div class="metric-icon products">🛍️</div>
        <div class="metric-info">
          <h3>商品总数</h3>
          <div class="metric-value">{{ dashboard.metrics?.products?.total || 0 }}</div>
          <div class="metric-growth positive">
            <span>在售: {{ dashboard.metrics?.products?.active || 0 }}</span>
            <span class="growth-rate">{{ dashboard.metrics?.products?.activeRate || 0 }}%</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 图表区域 -->
    <div class="charts-section">
      <div class="chart-container">
        <div class="chart-header">
          <h3>📈 收入趋势</h3>
        </div>
        <div class="chart-content">
          <canvas ref="revenueChart" width="800" height="400"></canvas>
        </div>
      </div>

      <div class="chart-container">
        <div class="chart-header">
          <h3>📊 订单趋势</h3>
        </div>
        <div class="chart-content">
          <canvas ref="orderChart" width="800" height="400"></canvas>
        </div>
      </div>
    </div>

    <!-- 数据表格区域 -->
    <div class="tables-section">
      <div class="table-container">
        <div class="table-header">
          <h3>🔥 热门商品</h3>
        </div>
        <el-table :data="dashboard.topProducts" stripe style="width: 100%">
          <el-table-column prop="name" label="商品名称" />
          <el-table-column prop="totalSales" label="销量" width="120" />
          <el-table-column prop="totalRevenue" label="收入" width="150">
            <template #default="{ row }">
              ¥{{ formatNumber(row.totalRevenue) }}
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div class="table-container">
        <div class="table-header">
          <h3>📋 最近订单</h3>
        </div>
        <el-table :data="dashboard.recentOrders" stripe style="width: 100%">
          <el-table-column prop="orderNumber" label="订单号" width="180" />
          <el-table-column prop="userId.nickname" label="用户" width="120" />
          <el-table-column prop="totalAmount" label="金额" width="120">
            <template #default="{ row }">
              ¥{{ formatNumber(row.totalAmount) }}
            </template>
          </el-table-column>
          <el-table-column prop="status" label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="getStatusType(row.status)">{{ getStatusText(row.status) }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="createdAt" label="创建时间">
            <template #default="{ row }">
              {{ formatDate(row.createdAt) }}
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>

    <!-- 加载状态 -->
    <div v-if="loading" class="loading-overlay">
      <el-icon class="is-loading" size="32"><loading /></el-icon>
      <span>正在加载数据...</span>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick } from 'vue'
import { ElMessage } from 'element-plus'
import { Loading } from '@element-plus/icons-vue'
// import Chart from 'chart.js/auto'
// import api from '@/utils/api'

// 响应式数据
const loading = ref(false)
const timeRange = ref('30d')
const dashboard = ref({
  metrics: {},
  topProducts: [],
  recentOrders: [],
  charts: {}
})

// 图表实例
const revenueChart = ref(null)
const orderChart = ref(null)
let revenueChartInstance = null
let orderChartInstance = null

// 加载仪表板数据 (使用模拟数据)
const loadDashboard = async () => {
  loading.value = true
  try {
    // 模拟API延迟
    await new Promise(resolve => setTimeout(resolve, 1000))

    // 模拟数据
    dashboard.value = {
      metrics: {
        users: { total: 1234, new: 56, growth: 8.5 },
        orders: { total: 567, new: 23, growth: 12.3 },
        revenue: { total: 123456, new: 5678, growth: 15.7 },
        products: { total: 89, active: 78, activeRate: 87.6 }
      },
      topProducts: [
        { name: '热销商品A', totalSales: 123, totalRevenue: 12345 },
        { name: '热销商品B', totalSales: 98, totalRevenue: 9876 },
        { name: '热销商品C', totalSales: 76, totalRevenue: 7654 },
        { name: '热销商品D', totalSales: 54, totalRevenue: 5432 },
        { name: '热销商品E', totalSales: 32, totalRevenue: 3210 }
      ],
      recentOrders: [
        {
          orderNumber: 'ORD202309270001',
          userId: { nickname: '用户A' },
          totalAmount: 299,
          status: 'pending',
          createdAt: new Date().toISOString()
        },
        {
          orderNumber: 'ORD202309270002',
          userId: { nickname: '用户B' },
          totalAmount: 199,
          status: 'confirmed',
          createdAt: new Date(Date.now() - 3600000).toISOString()
        },
        {
          orderNumber: 'ORD202309270003',
          userId: { nickname: '用户C' },
          totalAmount: 399,
          status: 'completed',
          createdAt: new Date(Date.now() - 7200000).toISOString()
        }
      ],
      charts: {
        revenueTrends: [
          { _id: { year: 2023, month: 9, day: 20 }, revenue: 5000 },
          { _id: { year: 2023, month: 9, day: 21 }, revenue: 5500 },
          { _id: { year: 2023, month: 9, day: 22 }, revenue: 4800 },
          { _id: { year: 2023, month: 9, day: 23 }, revenue: 6200 },
          { _id: { year: 2023, month: 9, day: 24 }, revenue: 7100 },
          { _id: { year: 2023, month: 9, day: 25 }, revenue: 6800 },
          { _id: { year: 2023, month: 9, day: 26 }, revenue: 7500 }
        ],
        orderTrends: [
          { _id: { year: 2023, month: 9, day: 20 }, orderCount: 15, totalAmount: 5000 },
          { _id: { year: 2023, month: 9, day: 21 }, orderCount: 18, totalAmount: 5500 },
          { _id: { year: 2023, month: 9, day: 22 }, orderCount: 12, totalAmount: 4800 },
          { _id: { year: 2023, month: 9, day: 23 }, orderCount: 21, totalAmount: 6200 },
          { _id: { year: 2023, month: 9, day: 24 }, orderCount: 25, totalAmount: 7100 },
          { _id: { year: 2023, month: 9, day: 25 }, orderCount: 23, totalAmount: 6800 },
          { _id: { year: 2023, month: 9, day: 26 }, orderCount: 28, totalAmount: 7500 }
        ]
      }
    }

    // 等待DOM更新后绘制图表
    await nextTick()
    renderCharts()

    ElMessage.success('仪表板数据加载成功！')
  } catch (error) {
    console.error('加载仪表板数据失败:', error)
    ElMessage.error('加载仪表板数据失败')
  } finally {
    loading.value = false
  }
}

// 渲染图表 (简化版本，不使用Chart.js)
const renderCharts = () => {
  console.log('图表渲染已简化 - 显示数据概览')
  renderRevenueChart()
  renderOrderChart()
}

// 渲染收入趋势图表 (简化版本)
const renderRevenueChart = () => {
  const ctx = revenueChart.value?.getContext('2d')
  if (!ctx) return

  const revenueTrends = dashboard.value.charts?.revenueTrends || []

  // 简单的数据可视化
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height)
  ctx.fillStyle = '#409EFF'
  ctx.font = '16px Arial'
  ctx.textAlign = 'center'
  ctx.fillText('收入趋势图', ctx.canvas.width / 2, 30)

  ctx.fillStyle = '#666'
  ctx.font = '14px Arial'
  const avgRevenue = revenueTrends.reduce((sum, item) => sum + item.revenue, 0) / revenueTrends.length
  ctx.fillText(`平均日收入: ¥${formatNumber(avgRevenue)}`, ctx.canvas.width / 2, 60)

  // 绘制简单的条形图
  const barWidth = (ctx.canvas.width - 100) / revenueTrends.length
  const maxRevenue = Math.max(...revenueTrends.map(item => item.revenue))

  revenueTrends.forEach((item, index) => {
    const barHeight = (item.revenue / maxRevenue) * 250
    const x = 50 + index * barWidth
    const y = ctx.canvas.height - 100 - barHeight

    ctx.fillStyle = '#409EFF'
    ctx.fillRect(x, y, barWidth - 5, barHeight)

    ctx.fillStyle = '#333'
    ctx.font = '10px Arial'
    ctx.textAlign = 'center'
    ctx.fillText(`${item._id.day}日`, x + barWidth/2, ctx.canvas.height - 80)
    ctx.fillText(`¥${formatNumber(item.revenue)}`, x + barWidth/2, y - 5)
  })
}

// 渲染订单趋势图表 (简化版本)
const renderOrderChart = () => {
  const ctx = orderChart.value?.getContext('2d')
  if (!ctx) return

  const orderTrends = dashboard.value.charts?.orderTrends || []

  // 简单的数据可视化
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height)
  ctx.fillStyle = '#67C23A'
  ctx.font = '16px Arial'
  ctx.textAlign = 'center'
  ctx.fillText('订单趋势图', ctx.canvas.width / 2, 30)

  ctx.fillStyle = '#666'
  ctx.font = '14px Arial'
  const totalOrders = orderTrends.reduce((sum, item) => sum + item.orderCount, 0)
  ctx.fillText(`总订单数: ${totalOrders}`, ctx.canvas.width / 2, 60)

  // 绘制简单的条形图
  const barWidth = (ctx.canvas.width - 100) / orderTrends.length
  const maxOrders = Math.max(...orderTrends.map(item => item.orderCount))

  orderTrends.forEach((item, index) => {
    const barHeight = (item.orderCount / maxOrders) * 250
    const x = 50 + index * barWidth
    const y = ctx.canvas.height - 100 - barHeight

    ctx.fillStyle = '#67C23A'
    ctx.fillRect(x, y, barWidth - 5, barHeight)

    ctx.fillStyle = '#333'
    ctx.font = '10px Arial'
    ctx.textAlign = 'center'
    ctx.fillText(`${item._id.day}日`, x + barWidth/2, ctx.canvas.height - 80)
    ctx.fillText(`${item.orderCount}单`, x + barWidth/2, y - 5)
  })
}

// 工具函数
const formatNumber = (num) => {
  if (num >= 10000) {
    return (num / 10000).toFixed(1) + '万'
  }
  return num.toLocaleString()
}

const formatDate = (dateStr) => {
  const date = new Date(dateStr)
  return date.toLocaleDateString() + ' ' + date.toLocaleTimeString()
}

const formatChartDate = (dateObj) => {
  if (dateObj.day) {
    return `${dateObj.month}/${dateObj.day}`
  } else if (dateObj.month) {
    return `${dateObj.year}/${dateObj.month}`
  }
  return `${dateObj.year}`
}

const getGrowthClass = (growth) => {
  const num = parseFloat(growth)
  if (num > 0) return 'positive'
  if (num < 0) return 'negative'
  return 'neutral'
}

const getStatusType = (status) => {
  const types = {
    'pending': 'warning',
    'confirmed': 'info',
    'shipped': 'primary',
    'delivered': 'success',
    'completed': 'success',
    'cancelled': 'danger',
    'refunded': 'danger'
  }
  return types[status] || 'info'
}

const getStatusText = (status) => {
  const texts = {
    'pending': '待付款',
    'confirmed': '已确认',
    'shipped': '已发货',
    'delivered': '已送达',
    'completed': '已完成',
    'cancelled': '已取消',
    'refunded': '已退款'
  }
  return texts[status] || status
}

// 组件挂载
onMounted(() => {
  loadDashboard()
})
</script>

<style scoped>
.dashboard {
  padding: 20px;
  background: #f5f5f5;
  min-height: 100vh;
  position: relative;
}

.dashboard-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.dashboard-header h1 {
  margin: 0;
  color: #303133;
  font-size: 24px;
}

.metrics-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.metric-card {
  background: white;
  padding: 24px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  display: flex;
  align-items: center;
  gap: 16px;
}

.metric-icon {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
}

.metric-icon.users { background: rgba(64, 158, 255, 0.1); }
.metric-icon.orders { background: rgba(103, 194, 58, 0.1); }
.metric-icon.revenue { background: rgba(230, 162, 60, 0.1); }
.metric-icon.products { background: rgba(245, 108, 108, 0.1); }

.metric-info h3 {
  margin: 0 0 8px 0;
  color: #606266;
  font-size: 14px;
  font-weight: normal;
}

.metric-value {
  font-size: 28px;
  font-weight: bold;
  color: #303133;
  margin-bottom: 8px;
}

.metric-growth {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12px;
}

.metric-growth.positive { color: #67C23A; }
.metric-growth.negative { color: #F56C6C; }
.metric-growth.neutral { color: #909399; }

.growth-rate {
  font-weight: bold;
}

.charts-section {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  margin-bottom: 30px;
}

.chart-container {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  overflow: hidden;
}

.chart-header {
  padding: 20px;
  border-bottom: 1px solid #EBEEF5;
}

.chart-header h3 {
  margin: 0;
  color: #303133;
  font-size: 16px;
}

.chart-content {
  padding: 20px;
  height: 400px;
  position: relative;
}

.tables-section {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  margin-bottom: 30px;
}

.table-container {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  overflow: hidden;
}

.table-header {
  padding: 20px;
  border-bottom: 1px solid #EBEEF5;
}

.table-header h3 {
  margin: 0;
  color: #303133;
  font-size: 16px;
}

.loading-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(255, 255, 255, 0.8);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  color: #606266;
}

@media (max-width: 768px) {
  .metrics-grid {
    grid-template-columns: 1fr;
  }

  .charts-section,
  .tables-section {
    grid-template-columns: 1fr;
  }
}
</style>