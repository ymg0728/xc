<template>
  <div class="user-analysis">
    <!-- 页面标题 -->
    <div class="page-header">
      <h1>👥 用户行为分析</h1>
      <p>深入了解用户行为，优化用户体验</p>
    </div>

    <!-- 用户概览 -->
    <div class="user-overview">
      <el-row :gutter="20">
        <el-col :span="8">
          <div class="overview-card">
            <div class="card-header">
              <div class="card-icon">
                <div class="icon-bg total-users">👥</div>
              </div>
              <div class="card-info">
                <div class="card-title">总用户数</div>
                <div class="card-value">{{ formatNumber(userStats.totalUsers) }}</div>
                <div class="card-trend positive">
                  <el-icon><ArrowUp /></el-icon>
                  较上周 +{{ userStats.userGrowth }}%
                </div>
              </div>
            </div>
            <div class="card-chart">
              <div ref="userGrowthMini" class="mini-chart"></div>
            </div>
          </div>
        </el-col>

        <el-col :span="8">
          <div class="overview-card">
            <div class="card-header">
              <div class="card-icon">
                <div class="icon-bg active-users">⚡</div>
              </div>
              <div class="card-info">
                <div class="card-title">活跃用户</div>
                <div class="card-value">{{ formatNumber(userStats.activeUsers) }}</div>
                <div class="card-trend positive">
                  <el-icon><ArrowUp /></el-icon>
                  较上周 +{{ userStats.activeGrowth }}%
                </div>
              </div>
            </div>
            <div class="card-chart">
              <div ref="activeUsersMini" class="mini-chart"></div>
            </div>
          </div>
        </el-col>

        <el-col :span="8">
          <div class="overview-card">
            <div class="card-header">
              <div class="card-icon">
                <div class="icon-bg retention-rate">🔄</div>
              </div>
              <div class="card-info">
                <div class="card-title">留存率</div>
                <div class="card-value">{{ userStats.retentionRate }}%</div>
                <div class="card-trend negative">
                  <el-icon><ArrowDown /></el-icon>
                  较上周 {{ userStats.retentionChange }}%
                </div>
              </div>
            </div>
            <div class="card-chart">
              <div ref="retentionMini" class="mini-chart"></div>
            </div>
          </div>
        </el-col>
      </el-row>
    </div>

    <!-- 用户行为分析图表 -->
    <div class="behavior-analysis">
      <el-row :gutter="20">
        <!-- 用户活跃度热力图 -->
        <el-col :span="16">
          <el-card class="chart-card">
            <template #header>
              <div class="chart-header">
                <span>🔥 用户活跃度热力图</span>
                <el-select v-model="heatmapPeriod" @change="updateHeatmapChart" style="width: 120px">
                  <el-option label="本周" value="week" />
                  <el-option label="本月" value="month" />
                  <el-option label="近3月" value="quarter" />
                </el-select>
              </div>
            </template>
            <div ref="heatmapChart" class="chart-container"></div>
          </el-card>
        </el-col>

        <!-- 用户来源分析 -->
        <el-col :span="8">
          <el-card class="chart-card">
            <template #header>
              <span>📱 用户来源分析</span>
            </template>
            <div ref="sourceChart" class="chart-container"></div>
          </el-card>
        </el-col>
      </el-row>

      <el-row :gutter="20" style="margin-top: 20px">
        <!-- 用户生命周期 -->
        <el-col :span="12">
          <el-card class="chart-card">
            <template #header>
              <span>⏳ 用户生命周期分析</span>
            </template>
            <div ref="lifecycleChart" class="chart-container"></div>
          </el-card>
        </el-col>

        <!-- 页面访问排行 -->
        <el-col :span="12">
          <el-card class="chart-card">
            <template #header>
              <span>📄 页面访问排行</span>
            </template>
            <div ref="pageViewChart" class="chart-container"></div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 用户细分分析 -->
    <div class="user-segmentation">
      <el-card>
        <template #header>
          <div class="segmentation-header">
            <span>🎯 用户细分分析</span>
            <div class="segmentation-controls">
              <el-select v-model="segmentType" @change="updateSegmentation" style="width: 150px">
                <el-option label="按地区" value="region" />
                <el-option label="按年龄" value="age" />
                <el-option label="按性别" value="gender" />
                <el-option label="按消费等级" value="consumption" />
              </el-select>
              <el-button type="primary" @click="exportSegmentData">
                <el-icon><Download /></el-icon>
                导出数据
              </el-button>
            </div>
          </div>
        </template>

        <div class="segmentation-content">
          <el-row :gutter="20">
            <el-col :span="16">
              <div ref="segmentChart" class="segment-chart"></div>
            </el-col>
            <el-col :span="8">
              <div class="segment-details">
                <h3>细分详情</h3>
                <div class="segment-list">
                  <div
                    v-for="(segment, index) in segmentData"
                    :key="index"
                    class="segment-item"
                  >
                    <div class="segment-color" :style="{ backgroundColor: segment.color }"></div>
                    <div class="segment-info">
                      <div class="segment-name">{{ segment.name }}</div>
                      <div class="segment-metrics">
                        <span>用户数: {{ segment.userCount }}</span>
                        <span>占比: {{ segment.percentage }}%</span>
                      </div>
                    </div>
                    <div class="segment-value">
                      <div class="value-number">{{ formatNumber(segment.value) }}</div>
                      <div class="value-label">{{ segment.valueLabel }}</div>
                    </div>
                  </div>
                </div>
              </div>
            </el-col>
          </el-row>
        </div>
      </el-card>
    </div>

    <!-- 用户行为路径分析 -->
    <div class="user-path-analysis">
      <el-card>
        <template #header>
          <span>🛤️ 用户行为路径分析</span>
        </template>
        <div class="path-content">
          <div class="path-filters">
            <el-select v-model="pathStartPage" placeholder="选择起始页面" style="width: 200px">
              <el-option label="首页" value="home" />
              <el-option label="商品列表" value="products" />
              <el-option label="商品详情" value="product-detail" />
              <el-option label="购物车" value="cart" />
              <el-option label="订单页" value="order" />
            </el-select>
            <el-button type="primary" @click="analyzeUserPath">分析路径</el-button>
          </div>

          <div class="path-visualization">
            <div ref="pathChart" class="path-chart"></div>
          </div>

          <div class="path-insights">
            <h4>路径洞察</h4>
            <el-row :gutter="20">
              <el-col :span="8">
                <div class="insight-card">
                  <div class="insight-icon">🎯</div>
                  <div class="insight-content">
                    <div class="insight-title">转化率最高路径</div>
                    <div class="insight-value">首页 → 商品详情 → 购物车 → 订单</div>
                    <div class="insight-rate">转化率: 8.5%</div>
                  </div>
                </div>
              </el-col>
              <el-col :span="8">
                <div class="insight-card">
                  <div class="insight-icon">⚠️</div>
                  <div class="insight-content">
                    <div class="insight-title">流失率最高节点</div>
                    <div class="insight-value">购物车页面</div>
                    <div class="insight-rate">流失率: 32.1%</div>
                  </div>
                </div>
              </el-col>
              <el-col :span="8">
                <div class="insight-card">
                  <div class="insight-icon">📈</div>
                  <div class="insight-content">
                    <div class="insight-title">优化建议</div>
                    <div class="insight-value">优化购物车体验</div>
                    <div class="insight-rate">预期提升: 15%</div>
                  </div>
                </div>
              </el-col>
            </el-row>
          </div>
        </div>
      </el-card>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { ArrowUp, ArrowDown, Download } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import * as echarts from 'echarts'

// 响应式数据
const userStats = ref({
  totalUsers: 25847,
  userGrowth: 12.5,
  activeUsers: 18932,
  activeGrowth: 8.3,
  retentionRate: 72.8,
  retentionChange: -2.1
})

const heatmapPeriod = ref('month')
const segmentType = ref('region')
const pathStartPage = ref('home')

const segmentData = ref([
  { name: '华东地区', userCount: 8547, percentage: 33.1, value: 125600, valueLabel: '消费金额', color: '#409EFF' },
  { name: '华南地区', userCount: 6234, percentage: 24.1, value: 98400, valueLabel: '消费金额', color: '#67C23A' },
  { name: '华北地区', userCount: 5123, percentage: 19.8, value: 87300, valueLabel: '消费金额', color: '#E6A23C' },
  { name: '华中地区', userCount: 3456, percentage: 13.4, value: 56700, valueLabel: '消费金额', color: '#F56C6C' },
  { name: '其他地区', userCount: 2487, percentage: 9.6, value: 34200, valueLabel: '消费金额', color: '#909399' }
])

// 图表实例
let heatmapChart = null
let sourceChart = null
let lifecycleChart = null
let pageViewChart = null
let segmentChart = null
let pathChart = null
let userGrowthMini = null
let activeUsersMini = null
let retentionMini = null

// 方法
const formatNumber = (num) => {
  if (num >= 10000) {
    return (num / 10000).toFixed(1) + 'w'
  }
  return num.toLocaleString()
}

const updateHeatmapChart = () => {
  if (!heatmapChart) return

  // 模拟热力图数据更新
  ElMessage.success('热力图数据已更新')
}

const updateSegmentation = () => {
  if (!segmentChart) return

  // 模拟细分数据更新
  ElMessage.success('用户细分数据已更新')
}

const exportSegmentData = () => {
  ElMessage.success('细分数据导出中...')
}

const analyzeUserPath = () => {
  if (!pathChart) return

  ElMessage.success('用户路径分析中...')
}

// 初始化热力图
const initHeatmapChart = () => {
  const chartDom = document.querySelector('[ref="heatmapChart"]')
  if (!chartDom) return

  heatmapChart = echarts.init(chartDom)

  const hours = ['00', '01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13', '14', '15', '16', '17', '18', '19', '20', '21', '22', '23']
  const days = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']

  const data = []
  for (let i = 0; i < 7; i++) {
    for (let j = 0; j < 24; j++) {
      data.push([j, i, Math.floor(Math.random() * 100)])
    }
  }

  const option = {
    tooltip: {
      position: 'top',
      formatter: function (params) {
        return `${days[params.value[1]]} ${hours[params.value[0]]}:00<br/>活跃度: ${params.value[2]}`
      }
    },
    grid: {
      height: '50%',
      top: '10%'
    },
    xAxis: {
      type: 'category',
      data: hours,
      splitArea: {
        show: true
      }
    },
    yAxis: {
      type: 'category',
      data: days,
      splitArea: {
        show: true
      }
    },
    visualMap: {
      min: 0,
      max: 100,
      calculable: true,
      orient: 'horizontal',
      left: 'center',
      bottom: '5%',
      inRange: {
        color: ['#313695', '#4575b4', '#74add1', '#abd9e9', '#e0f3f8', '#ffffcc', '#fed98e', '#fdae61', '#f46d43', '#d73027', '#a50026']
      }
    },
    series: [{
      name: '活跃度',
      type: 'heatmap',
      data: data,
      label: {
        show: false
      },
      emphasis: {
        itemStyle: {
          shadowBlur: 10,
          shadowColor: 'rgba(0, 0, 0, 0.5)'
        }
      }
    }]
  }

  heatmapChart.setOption(option)
}

// 初始化用户来源图表
const initSourceChart = () => {
  const chartDom = document.querySelector('[ref="sourceChart"]')
  if (!chartDom) return

  sourceChart = echarts.init(chartDom)

  const option = {
    tooltip: {
      trigger: 'item'
    },
    series: [
      {
        type: 'pie',
        radius: ['40%', '70%'],
        center: ['50%', '50%'],
        data: [
          { value: 35, name: '微信分享' },
          { value: 27, name: '搜索引擎' },
          { value: 18, name: '直接访问' },
          { value: 12, name: '社交媒体' },
          { value: 8, name: '其他' }
        ],
        itemStyle: {
          borderRadius: 10,
          borderColor: '#fff',
          borderWidth: 2
        },
        label: {
          show: true,
          formatter: '{b}: {c}%'
        }
      }
    ]
  }

  sourceChart.setOption(option)
}

// 初始化用户生命周期图表
const initLifecycleChart = () => {
  const chartDom = document.querySelector('[ref="lifecycleChart"]')
  if (!chartDom) return

  lifecycleChart = echarts.init(chartDom)

  const option = {
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['新用户', '活跃用户', '沉睡用户', '流失用户']
    },
    xAxis: {
      type: 'category',
      data: ['第1天', '第7天', '第30天', '第90天', '第180天', '第365天']
    },
    yAxis: {
      type: 'value',
      axisLabel: {
        formatter: '{value}%'
      }
    },
    series: [
      {
        name: '新用户',
        type: 'line',
        data: [100, 85, 72, 58, 45, 32],
        smooth: true,
        itemStyle: { color: '#409EFF' }
      },
      {
        name: '活跃用户',
        type: 'line',
        data: [0, 65, 58, 48, 38, 28],
        smooth: true,
        itemStyle: { color: '#67C23A' }
      },
      {
        name: '沉睡用户',
        type: 'line',
        data: [0, 15, 20, 25, 32, 38],
        smooth: true,
        itemStyle: { color: '#E6A23C' }
      },
      {
        name: '流失用户',
        type: 'line',
        data: [0, 5, 12, 22, 35, 42],
        smooth: true,
        itemStyle: { color: '#F56C6C' }
      }
    ]
  }

  lifecycleChart.setOption(option)
}

// 初始化页面访问排行图表
const initPageViewChart = () => {
  const chartDom = document.querySelector('[ref="pageViewChart"]')
  if (!chartDom) return

  pageViewChart = echarts.init(chartDom)

  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'value'
    },
    yAxis: {
      type: 'category',
      data: ['个人中心', '订单列表', '购物车', '商品详情', '商品列表', '首页']
    },
    series: [
      {
        type: 'bar',
        data: [1234, 2345, 3456, 5678, 7890, 9876],
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
            { offset: 0, color: '#667eea' },
            { offset: 1, color: '#764ba2' }
          ])
        }
      }
    ]
  }

  pageViewChart.setOption(option)
}

// 初始化细分图表
const initSegmentChart = () => {
  const chartDom = document.querySelector('[ref="segmentChart"]')
  if (!chartDom) return

  segmentChart = echarts.init(chartDom)

  const option = {
    tooltip: {
      trigger: 'item'
    },
    series: [
      {
        type: 'pie',
        radius: '70%',
        center: ['50%', '50%'],
        data: segmentData.value.map(item => ({
          value: item.userCount,
          name: item.name,
          itemStyle: { color: item.color }
        })),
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

  segmentChart.setOption(option)
}

// 初始化路径图表
const initPathChart = () => {
  const chartDom = document.querySelector('[ref="pathChart"]')
  if (!chartDom) return

  pathChart = echarts.init(chartDom)

  const option = {
    tooltip: {
      trigger: 'node',
      formatter: function (params) {
        return `${params.data.name}<br/>访问量: ${params.data.value}`
      }
    },
    series: [
      {
        type: 'sankey',
        layout: 'none',
        data: [
          { name: '首页', value: 1000 },
          { name: '商品列表', value: 800 },
          { name: '商品详情', value: 600 },
          { name: '购物车', value: 400 },
          { name: '订单页', value: 200 },
          { name: '支付成功', value: 150 }
        ],
        links: [
          { source: '首页', target: '商品列表', value: 800 },
          { source: '商品列表', target: '商品详情', value: 600 },
          { source: '商品详情', target: '购物车', value: 400 },
          { source: '购物车', target: '订单页', value: 200 },
          { source: '订单页', target: '支付成功', value: 150 }
        ],
        itemStyle: {
          borderWidth: 1,
          borderColor: '#aaa'
        },
        lineStyle: {
          color: 'gradient',
          curveness: 0.5
        }
      }
    ]
  }

  pathChart.setOption(option)
}

// 初始化迷你图表
const initMiniCharts = () => {
  // 用户增长迷你图
  const userGrowthDom = document.querySelector('[ref="userGrowthMini"]')
  if (userGrowthDom) {
    userGrowthMini = echarts.init(userGrowthDom)
    userGrowthMini.setOption({
      xAxis: { type: 'category', show: false, data: ['1', '2', '3', '4', '5', '6', '7'] },
      yAxis: { type: 'value', show: false },
      series: [{
        type: 'line',
        data: [120, 132, 101, 134, 90, 230, 210],
        smooth: true,
        symbol: 'none',
        lineStyle: { color: '#409EFF', width: 2 },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(64, 158, 255, 0.3)' },
            { offset: 1, color: 'rgba(64, 158, 255, 0.1)' }
          ])
        }
      }],
      grid: { left: 0, right: 0, top: 0, bottom: 0 }
    })
  }

  // 活跃用户迷你图
  const activeUsersDom = document.querySelector('[ref="activeUsersMini"]')
  if (activeUsersDom) {
    activeUsersMini = echarts.init(activeUsersDom)
    activeUsersMini.setOption({
      xAxis: { type: 'category', show: false, data: ['1', '2', '3', '4', '5', '6', '7'] },
      yAxis: { type: 'value', show: false },
      series: [{
        type: 'line',
        data: [80, 92, 91, 114, 90, 180, 170],
        smooth: true,
        symbol: 'none',
        lineStyle: { color: '#67C23A', width: 2 },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(103, 194, 58, 0.3)' },
            { offset: 1, color: 'rgba(103, 194, 58, 0.1)' }
          ])
        }
      }],
      grid: { left: 0, right: 0, top: 0, bottom: 0 }
    })
  }

  // 留存率迷你图
  const retentionDom = document.querySelector('[ref="retentionMini"]')
  if (retentionDom) {
    retentionMini = echarts.init(retentionDom)
    retentionMini.setOption({
      xAxis: { type: 'category', show: false, data: ['1', '2', '3', '4', '5', '6', '7'] },
      yAxis: { type: 'value', show: false },
      series: [{
        type: 'line',
        data: [75, 78, 74, 72, 71, 70, 73],
        smooth: true,
        symbol: 'none',
        lineStyle: { color: '#E6A23C', width: 2 },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(230, 162, 60, 0.3)' },
            { offset: 1, color: 'rgba(230, 162, 60, 0.1)' }
          ])
        }
      }],
      grid: { left: 0, right: 0, top: 0, bottom: 0 }
    })
  }
}

onMounted(() => {
  setTimeout(() => {
    initHeatmapChart()
    initSourceChart()
    initLifecycleChart()
    initPageViewChart()
    initSegmentChart()
    initPathChart()
    initMiniCharts()
  }, 100)
})

onUnmounted(() => {
  const charts = [heatmapChart, sourceChart, lifecycleChart, pageViewChart, segmentChart, pathChart, userGrowthMini, activeUsersMini, retentionMini]
  charts.forEach(chart => {
    if (chart) chart.dispose()
  })
})
</script>

<style scoped>
.user-analysis {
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

.user-overview {
  margin-bottom: 30px;
}

.overview-card {
  background: white;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
  height: 200px;
  display: flex;
  flex-direction: column;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.overview-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
}

.card-header {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  margin-bottom: 20px;
}

.card-icon .icon-bg {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  color: white;
}

.total-users {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.active-users {
  background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
}

.retention-rate {
  background: linear-gradient(135deg, #fa709a 0%, #fee140 100%);
}

.card-info {
  flex: 1;
}

.card-title {
  font-size: 14px;
  color: #909399;
  margin-bottom: 8px;
}

.card-value {
  font-size: 28px;
  font-weight: bold;
  color: #303133;
  margin-bottom: 8px;
}

.card-trend {
  font-size: 12px;
  font-weight: bold;
  display: flex;
  align-items: center;
  gap: 4px;
}

.card-trend.positive {
  color: #67C23A;
}

.card-trend.negative {
  color: #F56C6C;
}

.card-chart {
  flex: 1;
  min-height: 60px;
}

.mini-chart {
  width: 100%;
  height: 100%;
}

.behavior-analysis {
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

.user-segmentation {
  margin-bottom: 30px;
}

.segmentation-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.segmentation-controls {
  display: flex;
  gap: 10px;
}

.segmentation-content {
  padding: 20px 0;
}

.segment-chart {
  height: 400px;
  width: 100%;
}

.segment-details h3 {
  margin-bottom: 20px;
  color: #303133;
}

.segment-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.segment-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  background: #f8f9fa;
  border-radius: 8px;
}

.segment-color {
  width: 12px;
  height: 12px;
  border-radius: 50%;
}

.segment-info {
  flex: 1;
}

.segment-name {
  font-weight: bold;
  color: #303133;
  margin-bottom: 4px;
}

.segment-metrics {
  font-size: 12px;
  color: #909399;
  display: flex;
  gap: 12px;
}

.segment-value {
  text-align: right;
}

.value-number {
  font-size: 18px;
  font-weight: bold;
  color: #303133;
}

.value-label {
  font-size: 12px;
  color: #909399;
}

.user-path-analysis .path-content {
  padding: 20px 0;
}

.path-filters {
  display: flex;
  gap: 12px;
  margin-bottom: 30px;
}

.path-chart {
  height: 300px;
  width: 100%;
  margin-bottom: 30px;
}

.path-insights h4 {
  margin-bottom: 20px;
  color: #303133;
}

.insight-card {
  background: #f8f9fa;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  height: 100px;
}

.insight-icon {
  font-size: 32px;
}

.insight-content {
  flex: 1;
}

.insight-title {
  font-size: 14px;
  color: #909399;
  margin-bottom: 8px;
}

.insight-value {
  font-size: 16px;
  font-weight: bold;
  color: #303133;
  margin-bottom: 4px;
}

.insight-rate {
  font-size: 12px;
  color: #67C23A;
  font-weight: bold;
}
</style>