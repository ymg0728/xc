<template>
  <div class="data-overview">
    <!-- 页面标题 -->
    <div class="page-header">
      <h1>📊 数据概览</h1>
      <p>实时监控小程序运营数据</p>
    </div>

    <!-- 快速统计卡片 -->
    <div class="stats-cards">
      <el-row :gutter="20">
        <el-col :span="6">
          <div class="stat-card">
            <div class="stat-icon">👥</div>
            <div class="stat-content">
              <div class="stat-number">{{ formatNumber(stats.totalUsers) }}</div>
              <div class="stat-label">总用户数</div>
              <div class="stat-change" :class="stats.userGrowth >= 0 ? 'positive' : 'negative'">
                {{ stats.userGrowth >= 0 ? '+' : '' }}{{ stats.userGrowth }}%
              </div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card">
            <div class="stat-icon">📦</div>
            <div class="stat-content">
              <div class="stat-number">{{ formatNumber(stats.totalOrders) }}</div>
              <div class="stat-label">总订单数</div>
              <div class="stat-change" :class="stats.orderGrowth >= 0 ? 'positive' : 'negative'">
                {{ stats.orderGrowth >= 0 ? '+' : '' }}{{ stats.orderGrowth }}%
              </div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card">
            <div class="stat-icon">💰</div>
            <div class="stat-content">
              <div class="stat-number">¥{{ formatNumber(stats.totalRevenue) }}</div>
              <div class="stat-label">总营业额</div>
              <div class="stat-change" :class="stats.revenueGrowth >= 0 ? 'positive' : 'negative'">
                {{ stats.revenueGrowth >= 0 ? '+' : '' }}{{ stats.revenueGrowth }}%
              </div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card">
            <div class="stat-icon">🛍️</div>
            <div class="stat-content">
              <div class="stat-number">{{ formatNumber(stats.totalProducts) }}</div>
              <div class="stat-label">商品总数</div>
              <div class="stat-change" :class="stats.productGrowth >= 0 ? 'positive' : 'negative'">
                {{ stats.productGrowth >= 0 ? '+' : '' }}{{ stats.productGrowth }}%
              </div>
            </div>
          </div>
        </el-col>
      </el-row>
    </div>

    <!-- 图表区域 -->
    <div class="charts-section">
      <el-row :gutter="20">
        <!-- 趋势图表 -->
        <el-col :span="16">
          <el-card class="chart-card">
            <template #header>
              <div class="chart-header">
                <span>📈 销售趋势</span>
                <el-select v-model="trendPeriod" @change="updateTrendChart" style="width: 120px">
                  <el-option label="7天" value="7d" />
                  <el-option label="30天" value="30d" />
                  <el-option label="90天" value="90d" />
                </el-select>
              </div>
            </template>
            <div ref="trendChart" class="chart-container"></div>
          </el-card>
        </el-col>

        <!-- 饼图统计 -->
        <el-col :span="8">
          <el-card class="chart-card">
            <template #header>
              <span>🥧 订单状态分布</span>
            </template>
            <div ref="pieChart" class="chart-container"></div>
          </el-card>
        </el-col>
      </el-row>

      <el-row :gutter="20" style="margin-top: 20px">
        <!-- 热门商品 -->
        <el-col :span="12">
          <el-card class="chart-card">
            <template #header>
              <span>🔥 热门商品排行</span>
            </template>
            <div ref="productChart" class="chart-container"></div>
          </el-card>
        </el-col>

        <!-- 用户增长 -->
        <el-col :span="12">
          <el-card class="chart-card">
            <template #header>
              <span>👤 用户增长趋势</span>
            </template>
            <div ref="userChart" class="chart-container"></div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 详细数据表格 -->
    <div class="data-tables">
      <el-row :gutter="20">
        <el-col :span="12">
          <el-card>
            <template #header>
              <span>🏆 今日订单排行</span>
            </template>
            <el-table :data="todayOrders" style="width: 100%">
              <el-table-column prop="orderNo" label="订单号" width="120" />
              <el-table-column prop="user" label="用户" width="100" />
              <el-table-column prop="amount" label="金额">
                <template #default="scope">
                  ¥{{ scope.row.amount }}
                </template>
              </el-table-column>
              <el-table-column prop="time" label="时间" width="120" />
            </el-table>
          </el-card>
        </el-col>

        <el-col :span="12">
          <el-card>
            <template #header>
              <span>⭐ 热门商品</span>
            </template>
            <el-table :data="hotProducts" style="width: 100%">
              <el-table-column prop="name" label="商品名称" />
              <el-table-column prop="sales" label="销量" width="80" />
              <el-table-column prop="revenue" label="营收">
                <template #default="scope">
                  ¥{{ scope.row.revenue }}
                </template>
              </el-table-column>
              <el-table-column prop="trend" label="趋势" width="60">
                <template #default="scope">
                  <span :class="scope.row.trend > 0 ? 'trend-up' : 'trend-down'">
                    {{ scope.row.trend > 0 ? '📈' : '📉' }}
                  </span>
                </template>
              </el-table-column>
            </el-table>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 实时数据刷新提示 -->
    <div class="refresh-indicator" v-if="isRefreshing">
      <el-icon class="is-loading"><Loading /></el-icon>
      <span>数据更新中...</span>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { Loading } from '@element-plus/icons-vue'
import * as echarts from 'echarts'

// 响应式数据
const stats = ref({
  totalUsers: 12580,
  userGrowth: 15.2,
  totalOrders: 8965,
  orderGrowth: 23.1,
  totalRevenue: 156780,
  revenueGrowth: 18.5,
  totalProducts: 245,
  productGrowth: 8.3
})

const trendPeriod = ref('30d')
const isRefreshing = ref(false)

const todayOrders = ref([
  { orderNo: 'WX2024001', user: '张三', amount: 299, time: '14:25' },
  { orderNo: 'WX2024002', user: '李四', amount: 159, time: '14:20' },
  { orderNo: 'WX2024003', user: '王五', amount: 89, time: '14:15' },
  { orderNo: 'WX2024004', user: '赵六', amount: 399, time: '14:10' },
  { orderNo: 'WX2024005', user: '钱七', amount: 199, time: '14:05' }
])

const hotProducts = ref([
  { name: '苹果iPhone 15', sales: 156, revenue: 156000, trend: 15 },
  { name: '华为Mate 60', sales: 142, revenue: 142000, trend: 12 },
  { name: '小米14 Pro', sales: 128, revenue: 89600, trend: -8 },
  { name: 'iPad Air', sales: 89, revenue: 53400, trend: 5 },
  { name: '华为手表', sales: 76, revenue: 22800, trend: 20 }
])

// 图表实例
let trendChart = null
let pieChart = null
let productChart = null
let userChart = null

// 数字格式化
const formatNumber = (num) => {
  if (num >= 10000) {
    return (num / 10000).toFixed(1) + 'w'
  }
  return num.toLocaleString()
}

// 初始化趋势图表
const initTrendChart = () => {
  const chartDom = document.querySelector('[ref="trendChart"]')
  if (!chartDom) return

  trendChart = echarts.init(chartDom)
  updateTrendChart()
}

// 更新趋势图表
const updateTrendChart = () => {
  if (!trendChart) return

  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'cross'
      }
    },
    legend: {
      data: ['订单数', '营业额']
    },
    xAxis: {
      type: 'category',
      data: ['01-01', '01-02', '01-03', '01-04', '01-05', '01-06', '01-07']
    },
    yAxis: [
      {
        type: 'value',
        name: '订单数',
        position: 'left'
      },
      {
        type: 'value',
        name: '营业额',
        position: 'right'
      }
    ],
    series: [
      {
        name: '订单数',
        type: 'line',
        data: [120, 132, 101, 134, 90, 230, 210],
        smooth: true,
        itemStyle: { color: '#409EFF' }
      },
      {
        name: '营业额',
        type: 'line',
        yAxisIndex: 1,
        data: [12000, 13200, 10100, 13400, 9000, 23000, 21000],
        smooth: true,
        itemStyle: { color: '#67C23A' }
      }
    ]
  }

  trendChart.setOption(option)
}

// 初始化饼图
const initPieChart = () => {
  const chartDom = document.querySelector('[ref="pieChart"]')
  if (!chartDom) return

  pieChart = echarts.init(chartDom)

  const option = {
    tooltip: {
      trigger: 'item'
    },
    series: [
      {
        type: 'pie',
        radius: '70%',
        data: [
          { value: 1048, name: '已完成' },
          { value: 735, name: '配送中' },
          { value: 580, name: '待付款' },
          { value: 484, name: '已取消' },
          { value: 300, name: '退款中' }
        ],
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        }
      }
    ]
  }

  pieChart.setOption(option)
}

// 初始化商品排行图表
const initProductChart = () => {
  const chartDom = document.querySelector('[ref="productChart"]')
  if (!chartDom) return

  productChart = echarts.init(chartDom)

  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    xAxis: {
      type: 'value'
    },
    yAxis: {
      type: 'category',
      data: ['华为手表', 'iPad Air', '小米14 Pro', '华为Mate 60', '苹果iPhone 15']
    },
    series: [
      {
        type: 'bar',
        data: [76, 89, 128, 142, 156],
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
            { offset: 0, color: '#83bff6' },
            { offset: 0.5, color: '#188df0' },
            { offset: 1, color: '#188df0' }
          ])
        }
      }
    ]
  }

  productChart.setOption(option)
}

// 初始化用户增长图表
const initUserChart = () => {
  const chartDom = document.querySelector('[ref="userChart"]')
  if (!chartDom) return

  userChart = echarts.init(chartDom)

  const option = {
    tooltip: {
      trigger: 'axis'
    },
    xAxis: {
      type: 'category',
      data: ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        type: 'line',
        data: [45, 52, 48, 61, 55, 67, 72],
        smooth: true,
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(64, 158, 255, 0.8)' },
            { offset: 1, color: 'rgba(64, 158, 255, 0.1)' }
          ])
        },
        itemStyle: { color: '#409EFF' }
      }
    ]
  }

  userChart.setOption(option)
}

// 自动刷新数据
const autoRefresh = () => {
  isRefreshing.value = true

  setTimeout(() => {
    // 模拟数据更新
    stats.value.totalUsers += Math.floor(Math.random() * 10)
    stats.value.totalOrders += Math.floor(Math.random() * 5)
    stats.value.totalRevenue += Math.floor(Math.random() * 1000)

    isRefreshing.value = false
  }, 2000)
}

let refreshTimer = null

onMounted(() => {
  // 延迟初始化图表，确保DOM已渲染
  setTimeout(() => {
    initTrendChart()
    initPieChart()
    initProductChart()
    initUserChart()
  }, 100)

  // 设置自动刷新
  refreshTimer = setInterval(autoRefresh, 30000) // 30秒刷新一次
})

onUnmounted(() => {
  // 清理定时器和图表实例
  if (refreshTimer) {
    clearInterval(refreshTimer)
  }

  if (trendChart) {
    trendChart.dispose()
  }
  if (pieChart) {
    pieChart.dispose()
  }
  if (productChart) {
    productChart.dispose()
  }
  if (userChart) {
    userChart.dispose()
  }
})
</script>

<style scoped>
.data-overview {
  padding: 20px;
}

.page-header {
  margin-bottom: 30px;
}

.page-header h1 {
  font-size: 28px;
  font-weight: bold;
  color: #303133;
  margin: 0 0 10px 0;
}

.page-header p {
  color: #909399;
  margin: 0;
}

.stats-cards {
  margin-bottom: 30px;
}

.stat-card {
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  gap: 16px;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
}

.stat-icon {
  font-size: 36px;
  width: 60px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #409EFF 0%, #66b1ff 100%);
  border-radius: 50%;
  color: white;
}

.stat-content {
  flex: 1;
}

.stat-number {
  font-size: 32px;
  font-weight: bold;
  color: #303133;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 14px;
  color: #909399;
  margin-bottom: 4px;
}

.stat-change {
  font-size: 12px;
  font-weight: bold;
}

.stat-change.positive {
  color: #67C23A;
}

.stat-change.negative {
  color: #F56C6C;
}

.charts-section {
  margin-bottom: 30px;
}

.chart-card {
  height: 400px;
}

.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.chart-container {
  height: 320px;
  width: 100%;
}

.data-tables .el-card {
  height: 350px;
}

.trend-up {
  color: #67C23A;
}

.trend-down {
  color: #F56C6C;
}

.refresh-indicator {
  position: fixed;
  top: 20px;
  right: 20px;
  background: rgba(64, 158, 255, 0.9);
  color: white;
  padding: 12px 20px;
  border-radius: 20px;
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  z-index: 1000;
}

.refresh-indicator .el-icon {
  font-size: 16px;
}
</style>