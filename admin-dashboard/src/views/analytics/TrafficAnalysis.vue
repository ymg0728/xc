<template>
  <div class="traffic-analysis">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-content">
        <div>
          <h1>流量分析</h1>
          <p class="page-description">监控网站访问量、用户来源和页面浏览数据</p>
        </div>
        <div class="header-actions">
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            @change="handleDateRangeChange"
          />
          <el-button type="primary" @click="exportData">
            <el-icon><Download /></el-icon>
            导出数据
          </el-button>
          <el-button @click="refreshData">
            <el-icon><Refresh /></el-icon>
            刷新
          </el-button>
        </div>
      </div>
    </div>

    <!-- 核心指标卡片 -->
    <div class="metrics-grid">
      <div
        v-for="metric in trafficMetrics"
        :key="metric.label"
        class="metric-card"
        :style="{ borderLeft: `4px solid ${metric.color}` }"
      >
        <div class="metric-header">
          <div class="metric-icon" :style="{ background: metric.color + '20', color: metric.color }">
            <el-icon><component :is="metric.icon" /></el-icon>
          </div>
          <div class="metric-info">
            <h3>{{ metric.label }}</h3>
            <div class="metric-value">
              {{ formatNumber(metric.value) }}
              <span class="metric-unit">{{ metric.unit }}</span>
            </div>
            <div class="metric-trend" :class="metric.trend > 0 ? 'positive' : 'negative'">
              <el-icon>
                <component :is="metric.trend > 0 ? 'ArrowUp' : 'ArrowDown'" />
              </el-icon>
              {{ Math.abs(metric.trend) }}%
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 图表区域 -->
    <div class="charts-section">
      <el-row :gutter="20">
        <!-- 流量趋势图 -->
        <el-col :span="16">
          <div class="chart-card">
            <div class="chart-header">
              <h3>流量趋势</h3>
              <el-radio-group v-model="trafficTimeRange" @change="updateTrafficChart">
                <el-radio-button label="7d">7天</el-radio-button>
                <el-radio-button label="30d">30天</el-radio-button>
                <el-radio-button label="90d">90天</el-radio-button>
              </el-radio-group>
            </div>
            <div ref="trafficTrendChart" class="chart-container"></div>
          </div>
        </el-col>

        <!-- 实时流量 -->
        <el-col :span="8">
          <div class="chart-card">
            <div class="chart-header">
              <h3>实时流量</h3>
              <el-tag type="success" effect="plain">
                <el-icon><Connection /></el-icon>
                在线
              </el-tag>
            </div>
            <div class="realtime-stats">
              <div class="realtime-item">
                <div class="realtime-number">{{ realtimeData.currentUsers }}</div>
                <div class="realtime-label">当前在线用户</div>
              </div>
              <div class="realtime-item">
                <div class="realtime-number">{{ realtimeData.todayPV }}</div>
                <div class="realtime-label">今日PV</div>
              </div>
              <div class="realtime-item">
                <div class="realtime-number">{{ realtimeData.todayUV }}</div>
                <div class="realtime-label">今日UV</div>
              </div>
            </div>
            <div ref="realtimeChart" class="chart-container" style="height: 200px;"></div>
          </div>
        </el-col>
      </el-row>

      <el-row :gutter="20" style="margin-top: 20px;">
        <!-- 来源分析 -->
        <el-col :span="12">
          <div class="chart-card">
            <div class="chart-header">
              <h3>流量来源分析</h3>
              <el-button text @click="showSourceDetails = !showSourceDetails">
                详细
              </el-button>
            </div>
            <div ref="sourceChart" class="chart-container"></div>
          </div>
        </el-col>

        <!-- 地域分布 -->
        <el-col :span="12">
          <div class="chart-card">
            <div class="chart-header">
              <h3>地域分布</h3>
              <el-button text @click="showRegionModal = true">
                地图视图
              </el-button>
            </div>
            <div ref="regionChart" class="chart-container"></div>
          </div>
        </el-col>
      </el-row>

      <el-row :gutter="20" style="margin-top: 20px;">
        <!-- 设备分析 -->
        <el-col :span="8">
          <div class="chart-card">
            <div class="chart-header">
              <h3>设备类型</h3>
            </div>
            <div ref="deviceChart" class="chart-container"></div>
          </div>
        </el-col>

        <!-- 浏览器分析 -->
        <el-col :span="8">
          <div class="chart-card">
            <div class="chart-header">
              <h3>浏览器分析</h3>
            </div>
            <div ref="browserChart" class="chart-container"></div>
          </div>
        </el-col>

        <!-- 操作系统 -->
        <el-col :span="8">
          <div class="chart-card">
            <div class="chart-header">
              <h3>操作系统</h3>
            </div>
            <div ref="osChart" class="chart-container"></div>
          </div>
        </el-col>
      </el-row>
    </div>

    <!-- 页面访问排行 -->
    <div class="table-section">
      <el-card>
        <template #header>
          <div class="table-header">
            <h3>页面访问排行</h3>
            <div class="table-actions">
              <el-input
                v-model="searchKeyword"
                placeholder="搜索页面"
                style="width: 200px;"
                @input="handleSearch"
              >
                <template #prefix>
                  <el-icon><Search /></el-icon>
                </template>
              </el-input>
              <el-button @click="exportPageData">导出</el-button>
            </div>
          </div>
        </template>

        <el-table
          :data="filteredPageData"
          v-loading="loading"
          style="width: 100%"
          height="400"
        >
          <el-table-column prop="rank" label="排名" width="80" align="center">
            <template #default="scope">
              <el-tag
                v-if="scope.row.rank <= 3"
                :type="scope.row.rank === 1 ? 'danger' : scope.row.rank === 2 ? 'warning' : 'success'"
                effect="plain"
              >
                {{ scope.row.rank }}
              </el-tag>
              <span v-else>{{ scope.row.rank }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="page" label="页面" min-width="200">
            <template #default="scope">
              <div class="page-info">
                <div class="page-title">{{ scope.row.title }}</div>
                <div class="page-url">{{ scope.row.page }}</div>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="pv" label="PV" width="100" align="center">
            <template #default="scope">
              {{ formatNumber(scope.row.pv) }}
            </template>
          </el-table-column>
          <el-table-column prop="uv" label="UV" width="100" align="center">
            <template #default="scope">
              {{ formatNumber(scope.row.uv) }}
            </template>
          </el-table-column>
          <el-table-column prop="avgDuration" label="平均停留时间" width="120" align="center">
            <template #default="scope">
              {{ formatDuration(scope.row.avgDuration) }}
            </template>
          </el-table-column>
          <el-table-column prop="bounceRate" label="跳出率" width="100" align="center">
            <template #default="scope">
              <span :class="scope.row.bounceRate > 70 ? 'high-bounce' : 'normal-bounce'">
                {{ scope.row.bounceRate }}%
              </span>
            </template>
          </el-table-column>
          <el-table-column prop="trend" label="趋势" width="100" align="center">
            <template #default="scope">
              <div class="trend-indicator" :class="scope.row.trend > 0 ? 'up' : 'down'">
                <el-icon>
                  <component :is="scope.row.trend > 0 ? 'TrendCharts' : 'Minus'" />
                </el-icon>
                {{ Math.abs(scope.row.trend) }}%
              </div>
            </template>
          </el-table-column>
        </el-table>

        <div class="table-pagination">
          <el-pagination
            v-model:current-page="currentPage"
            v-model:page-size="pageSize"
            :page-sizes="[10, 20, 50, 100]"
            :total="totalPages"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
          />
        </div>
      </el-card>
    </div>

    <!-- 地域分布地图模态框 -->
    <el-dialog
      v-model="showRegionModal"
      title="地域分布地图"
      width="80%"
      top="5vh"
    >
      <div ref="regionMapChart" style="height: 500px;"></div>
    </el-dialog>

    <!-- 来源详情模态框 -->
    <el-dialog
      v-model="showSourceDetails"
      title="流量来源详情"
      width="70%"
    >
      <el-table :data="sourceDetailData" style="width: 100%">
        <el-table-column prop="source" label="来源" width="150" />
        <el-table-column prop="medium" label="媒介" width="100" />
        <el-table-column prop="campaign" label="广告系列" width="150" />
        <el-table-column prop="sessions" label="会话数" width="100" align="center" />
        <el-table-column prop="users" label="用户数" width="100" align="center" />
        <el-table-column prop="bounceRate" label="跳出率" width="100" align="center">
          <template #default="scope">
            {{ scope.row.bounceRate }}%
          </template>
        </el-table-column>
        <el-table-column prop="avgDuration" label="平均时长" width="120" align="center">
          <template #default="scope">
            {{ formatDuration(scope.row.avgDuration) }}
          </template>
        </el-table-column>
      </el-table>
    </el-dialog>

    <!-- 流量预警设置 -->
    <el-dialog
      v-model="showAlertSettings"
      title="流量预警设置"
      width="50%"
    >
      <el-form :model="alertForm" label-width="120px">
        <el-form-item label="PV阈值">
          <el-input-number v-model="alertForm.pvThreshold" :min="0" />
        </el-form-item>
        <el-form-item label="UV阈值">
          <el-input-number v-model="alertForm.uvThreshold" :min="0" />
        </el-form-item>
        <el-form-item label="跳出率阈值">
          <el-input-number v-model="alertForm.bounceRateThreshold" :min="0" :max="100" />
        </el-form-item>
        <el-form-item label="通知方式">
          <el-checkbox-group v-model="alertForm.notifyMethods">
            <el-checkbox label="email">邮件</el-checkbox>
            <el-checkbox label="sms">短信</el-checkbox>
            <el-checkbox label="webhook">Webhook</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showAlertSettings = false">取消</el-button>
        <el-button type="primary" @click="saveAlertSettings">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed, nextTick } from 'vue'
import * as echarts from 'echarts'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Download,
  Refresh,
  Search,
  Connection,
  ArrowUp,
  ArrowDown,
  TrendCharts,
  Minus,
  View,
  Monitor,
  Phone,
  User
} from '@element-plus/icons-vue'

// 响应式数据
const loading = ref(false)
const dateRange = ref<[string, string]>(['2024-01-01', '2024-01-31'])
const trafficTimeRange = ref('30d')
const searchKeyword = ref('')
const currentPage = ref(1)
const pageSize = ref(20)
const totalPages = ref(1000)

// 模态框状态
const showRegionModal = ref(false)
const showSourceDetails = ref(false)
const showAlertSettings = ref(false)

// 图表引用
const trafficTrendChart = ref<HTMLElement>()
const realtimeChart = ref<HTMLElement>()
const sourceChart = ref<HTMLElement>()
const regionChart = ref<HTMLElement>()
const deviceChart = ref<HTMLElement>()
const browserChart = ref<HTMLElement>()
const osChart = ref<HTMLElement>()
const regionMapChart = ref<HTMLElement>()

// 核心流量指标
const trafficMetrics = reactive([
  {
    label: '总访问量',
    value: 2847561,
    unit: 'PV',
    trend: 18.5,
    icon: 'View',
    color: '#409EFF'
  },
  {
    label: '独立访客',
    value: 156789,
    unit: 'UV',
    trend: 12.8,
    icon: 'User',
    color: '#67C23A'
  },
  {
    label: '平均停留时间',
    value: 256,
    unit: '秒',
    trend: 8.3,
    icon: 'Timer',
    color: '#E6A23C'
  },
  {
    label: '跳出率',
    value: 42.8,
    unit: '%',
    trend: -5.2,
    icon: 'Switch',
    color: '#F56C6C'
  },
  {
    label: '新访客比例',
    value: 68.4,
    unit: '%',
    trend: 3.7,
    icon: 'UserFilled',
    color: '#909399'
  },
  {
    label: '移动端占比',
    value: 73.2,
    unit: '%',
    trend: 15.6,
    icon: 'Phone',
    color: '#B370F0'
  }
])

// 实时数据
const realtimeData = reactive({
  currentUsers: 1247,
  todayPV: 34567,
  todayUV: 18234,
  realtimeChart: []
})

// 页面访问数据
const pageData = reactive([
  {
    rank: 1,
    page: '/product/detail/12345',
    title: '热销商品详情页',
    pv: 45678,
    uv: 23456,
    avgDuration: 185,
    bounceRate: 32.5,
    trend: 12.8
  },
  {
    rank: 2,
    page: '/category/electronics',
    title: '电子产品分类页',
    pv: 34567,
    uv: 18234,
    avgDuration: 124,
    bounceRate: 45.6,
    trend: 8.3
  },
  {
    rank: 3,
    page: '/',
    title: '首页',
    pv: 28934,
    uv: 15678,
    avgDuration: 98,
    bounceRate: 58.2,
    trend: -2.1
  },
  {
    rank: 4,
    page: '/search',
    title: '搜索结果页',
    pv: 23456,
    uv: 12345,
    avgDuration: 67,
    bounceRate: 67.8,
    trend: 5.4
  },
  {
    rank: 5,
    page: '/cart',
    title: '购物车页面',
    pv: 18234,
    uv: 9876,
    avgDuration: 156,
    bounceRate: 25.3,
    trend: 18.7
  }
])

// 来源详情数据
const sourceDetailData = reactive([
  {
    source: 'google',
    medium: 'organic',
    campaign: '(not set)',
    sessions: 15634,
    users: 12456,
    bounceRate: 35.2,
    avgDuration: 195
  },
  {
    source: 'baidu',
    medium: 'organic',
    campaign: '(not set)',
    sessions: 12456,
    users: 9876,
    bounceRate: 42.8,
    avgDuration: 167
  },
  {
    source: 'direct',
    medium: '(none)',
    campaign: '(direct)',
    sessions: 8965,
    users: 7234,
    bounceRate: 28.5,
    avgDuration: 234
  }
])

// 预警设置表单
const alertForm = reactive({
  pvThreshold: 10000,
  uvThreshold: 5000,
  bounceRateThreshold: 80,
  notifyMethods: ['email']
})

// 计算属性
const filteredPageData = computed(() => {
  if (!searchKeyword.value) return pageData
  return pageData.filter(item =>
    item.title.toLowerCase().includes(searchKeyword.value.toLowerCase()) ||
    item.page.toLowerCase().includes(searchKeyword.value.toLowerCase())
  )
})

// 工具函数
const formatNumber = (num: number): string => {
  if (num >= 10000) {
    return (num / 10000).toFixed(1) + 'w'
  }
  return num.toLocaleString()
}

const formatDuration = (seconds: number): string => {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return mins > 0 ? `${mins}分${secs}秒` : `${secs}秒`
}

// 初始化流量趋势图表
const initTrafficTrendChart = () => {
  if (!trafficTrendChart.value) return

  const chart = echarts.init(trafficTrendChart.value)
  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'cross'
      }
    },
    legend: {
      data: ['PV', 'UV', '新用户']
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: Array.from({ length: 30 }, (_, i) => {
        const date = new Date()
        date.setDate(date.getDate() - 29 + i)
        return date.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' })
      })
    },
    yAxis: [
      {
        type: 'value',
        name: 'PV/UV',
        position: 'left',
        axisLine: {
          lineStyle: {
            color: '#409EFF'
          }
        }
      },
      {
        type: 'value',
        name: '新用户',
        position: 'right',
        axisLine: {
          lineStyle: {
            color: '#67C23A'
          }
        }
      }
    ],
    series: [
      {
        name: 'PV',
        type: 'line',
        yAxisIndex: 0,
        data: Array.from({ length: 30 }, () => Math.floor(Math.random() * 5000 + 15000)),
        smooth: true,
        lineStyle: {
          color: '#409EFF'
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(64, 158, 255, 0.3)' },
            { offset: 1, color: 'rgba(64, 158, 255, 0.1)' }
          ])
        }
      },
      {
        name: 'UV',
        type: 'line',
        yAxisIndex: 0,
        data: Array.from({ length: 30 }, () => Math.floor(Math.random() * 3000 + 8000)),
        smooth: true,
        lineStyle: {
          color: '#67C23A'
        }
      },
      {
        name: '新用户',
        type: 'bar',
        yAxisIndex: 1,
        data: Array.from({ length: 30 }, () => Math.floor(Math.random() * 2000 + 3000)),
        itemStyle: {
          color: 'rgba(103, 194, 58, 0.6)'
        }
      }
    ]
  }

  chart.setOption(option)

  // 响应式
  window.addEventListener('resize', () => {
    chart.resize()
  })
}

// 初始化实时流量图表
const initRealtimeChart = () => {
  if (!realtimeChart.value) return

  const chart = echarts.init(realtimeChart.value)
  const option = {
    tooltip: {
      trigger: 'axis',
      formatter: '{b}: {c} 人'
    },
    xAxis: {
      type: 'category',
      data: Array.from({ length: 24 }, (_, i) => `${i}:00`),
      axisLabel: {
        interval: 2
      }
    },
    yAxis: {
      type: 'value',
      show: false
    },
    grid: {
      left: 10,
      right: 10,
      top: 10,
      bottom: 30
    },
    series: [
      {
        data: Array.from({ length: 24 }, () => Math.floor(Math.random() * 200 + 50)),
        type: 'line',
        smooth: true,
        symbol: 'circle',
        symbolSize: 6,
        lineStyle: {
          color: '#67C23A',
          width: 3
        },
        itemStyle: {
          color: '#67C23A'
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(103, 194, 58, 0.3)' },
            { offset: 1, color: 'rgba(103, 194, 58, 0.1)' }
          ])
        }
      }
    ]
  }

  chart.setOption(option)
}

// 初始化来源分析图表
const initSourceChart = () => {
  if (!sourceChart.value) return

  const chart = echarts.init(sourceChart.value)
  const option = {
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b}: {c} ({d}%)'
    },
    legend: {
      bottom: 0,
      left: 'center'
    },
    series: [
      {
        name: '流量来源',
        type: 'pie',
        radius: ['40%', '70%'],
        center: ['50%', '45%'],
        avoidLabelOverlap: false,
        label: {
          show: false,
          position: 'center'
        },
        emphasis: {
          label: {
            show: true,
            fontSize: '18',
            fontWeight: 'bold'
          }
        },
        labelLine: {
          show: false
        },
        data: [
          { value: 35.6, name: '直接访问', itemStyle: { color: '#409EFF' } },
          { value: 28.4, name: '搜索引擎', itemStyle: { color: '#67C23A' } },
          { value: 18.2, name: '社交媒体', itemStyle: { color: '#E6A23C' } },
          { value: 12.3, name: '邮件营销', itemStyle: { color: '#F56C6C' } },
          { value: 5.5, name: '其他', itemStyle: { color: '#909399' } }
        ]
      }
    ]
  }

  chart.setOption(option)
}

// 初始化地域分布图表
const initRegionChart = () => {
  if (!regionChart.value) return

  const chart = echarts.init(regionChart.value)
  const option = {
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c} 访问量'
    },
    visualMap: {
      min: 0,
      max: 50000,
      left: 'left',
      top: 'bottom',
      text: ['高', '低'],
      calculable: true,
      inRange: {
        color: ['#e0f3ff', '#409EFF']
      }
    },
    series: [
      {
        name: '地域分布',
        type: 'bar',
        data: [
          { name: '北京', value: 45672 },
          { name: '上海', value: 38456 },
          { name: '广东', value: 34567 },
          { name: '浙江', value: 28934 },
          { name: '江苏', value: 23456 },
          { name: '四川', value: 18234 },
          { name: '湖北', value: 15678 },
          { name: '福建', value: 12345 },
          { name: '河南', value: 9876 },
          { name: '山东', value: 8765 }
        ].sort((a, b) => b.value - a.value),
        itemStyle: {
          color: '#409EFF'
        }
      }
    ],
    xAxis: {
      type: 'category',
      axisLabel: {
        rotate: 45
      }
    },
    yAxis: {
      type: 'value'
    },
    grid: {
      bottom: '15%'
    }
  }

  chart.setOption(option)
}

// 初始化设备分析图表
const initDeviceChart = () => {
  if (!deviceChart.value) return

  const chart = echarts.init(deviceChart.value)
  const option = {
    tooltip: {
      trigger: 'item'
    },
    series: [
      {
        type: 'pie',
        radius: '70%',
        data: [
          { value: 73.2, name: '移动端', itemStyle: { color: '#409EFF' } },
          { value: 22.8, name: '桌面端', itemStyle: { color: '#67C23A' } },
          { value: 4.0, name: '平板', itemStyle: { color: '#E6A23C' } }
        ],
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        },
        label: {
          formatter: '{b}\n{d}%'
        }
      }
    ]
  }

  chart.setOption(option)
}

// 初始化浏览器分析图表
const initBrowserChart = () => {
  if (!browserChart.value) return

  const chart = echarts.init(browserChart.value)
  const option = {
    tooltip: {
      trigger: 'item'
    },
    series: [
      {
        type: 'pie',
        radius: '70%',
        data: [
          { value: 45.6, name: 'Chrome', itemStyle: { color: '#4285f4' } },
          { value: 23.4, name: 'Safari', itemStyle: { color: '#34a853' } },
          { value: 12.8, name: 'Firefox', itemStyle: { color: '#ea4335' } },
          { value: 8.9, name: 'Edge', itemStyle: { color: '#fbbc05' } },
          { value: 9.3, name: '其他', itemStyle: { color: '#909399' } }
        ],
        label: {
          formatter: '{b}\n{d}%'
        }
      }
    ]
  }

  chart.setOption(option)
}

// 初始化操作系统图表
const initOSChart = () => {
  if (!osChart.value) return

  const chart = echarts.init(osChart.value)
  const option = {
    tooltip: {
      trigger: 'item'
    },
    series: [
      {
        type: 'pie',
        radius: '70%',
        data: [
          { value: 42.3, name: 'Android', itemStyle: { color: '#3ddc84' } },
          { value: 31.2, name: 'iOS', itemStyle: { color: '#007aff' } },
          { value: 18.5, name: 'Windows', itemStyle: { color: '#00bcf2' } },
          { value: 5.8, name: 'macOS', itemStyle: { color: '#28cd41' } },
          { value: 2.2, name: '其他', itemStyle: { color: '#909399' } }
        ],
        label: {
          formatter: '{b}\n{d}%'
        }
      }
    ]
  }

  chart.setOption(option)
}

// 事件处理函数
const handleDateRangeChange = (dates: [string, string]) => {
  console.log('日期范围变化:', dates)
  refreshData()
}

const updateTrafficChart = () => {
  console.log('更新流量图表:', trafficTimeRange.value)
  initTrafficTrendChart()
}

const handleSearch = () => {
  console.log('搜索关键词:', searchKeyword.value)
}

const handleSizeChange = (size: number) => {
  pageSize.value = size
  console.log('页面大小变化:', size)
}

const handleCurrentChange = (page: number) => {
  currentPage.value = page
  console.log('当前页变化:', page)
}

const refreshData = () => {
  loading.value = true
  setTimeout(() => {
    ElMessage.success('数据刷新成功')
    loading.value = false
  }, 1000)
}

const exportData = () => {
  // 准备导出数据
  const exportData = [
    ['指标', '数值', '单位', '趋势'],
    ...trafficMetrics.map(metric => [
      metric.label,
      metric.value,
      metric.unit,
      `${metric.trend > 0 ? '+' : ''}${metric.trend}%`
    ])
  ]

  // 添加BOM以支持中文
  const BOM = '\uFEFF'
  const csvContent = BOM + exportData.map(row => row.join(',')).join('\n')

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = `流量分析_${new Date().toLocaleDateString()}.csv`
  link.click()

  ElMessage.success('数据导出成功')
}

const exportPageData = () => {
  const exportData = [
    ['排名', '页面', '标题', 'PV', 'UV', '平均停留时间', '跳出率', '趋势'],
    ...pageData.map(item => [
      item.rank,
      item.page,
      item.title,
      item.pv,
      item.uv,
      formatDuration(item.avgDuration),
      `${item.bounceRate}%`,
      `${item.trend > 0 ? '+' : ''}${item.trend}%`
    ])
  ]

  const BOM = '\uFEFF'
  const csvContent = BOM + exportData.map(row => row.join(',')).join('\n')

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = `页面访问排行_${new Date().toLocaleDateString()}.csv`
  link.click()

  ElMessage.success('页面数据导出成功')
}

const saveAlertSettings = () => {
  ElMessage.success('预警设置保存成功')
  showAlertSettings.value = false
}

// 生命周期
onMounted(() => {
  nextTick(() => {
    initTrafficTrendChart()
    initRealtimeChart()
    initSourceChart()
    initRegionChart()
    initDeviceChart()
    initBrowserChart()
    initOSChart()
  })
})
</script>

<style scoped>
.traffic-analysis {
  padding: 20px;
  background-color: #f5f7fa;
  min-height: 100vh;
}

.page-header {
  margin-bottom: 24px;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  background: white;
  padding: 24px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.header-content h1 {
  font-size: 28px;
  color: #333;
  margin: 0 0 8px 0;
  font-weight: 600;
}

.page-description {
  color: #666;
  font-size: 14px;
  margin: 0;
}

.header-actions {
  display: flex;
  gap: 12px;
  align-items: center;
}

.metrics-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
  margin-bottom: 24px;
}

.metric-card {
  background: white;
  padding: 24px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transition: transform 0.2s, box-shadow 0.2s;
}

.metric-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
}

.metric-header {
  display: flex;
  align-items: center;
  gap: 16px;
}

.metric-icon {
  width: 48px;
  height: 48px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
}

.metric-info h3 {
  font-size: 14px;
  color: #666;
  margin: 0 0 8px 0;
  font-weight: 500;
}

.metric-value {
  font-size: 24px;
  font-weight: 600;
  color: #333;
  margin-bottom: 4px;
}

.metric-unit {
  font-size: 14px;
  color: #999;
  font-weight: normal;
  margin-left: 4px;
}

.metric-trend {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  padding: 2px 8px;
  border-radius: 12px;
  width: fit-content;
}

.metric-trend.positive {
  color: #52c41a;
  background: rgba(82, 196, 26, 0.1);
}

.metric-trend.negative {
  color: #f5222d;
  background: rgba(245, 34, 45, 0.1);
}

.charts-section {
  margin-bottom: 24px;
}

.chart-card {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  padding: 24px;
  height: 400px;
}

.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.chart-header h3 {
  font-size: 16px;
  color: #333;
  margin: 0;
  font-weight: 600;
}

.chart-container {
  height: 320px;
}

.realtime-stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  margin-bottom: 20px;
}

.realtime-item {
  text-align: center;
  padding: 12px;
  background: #f8f9fa;
  border-radius: 6px;
}

.realtime-number {
  font-size: 20px;
  font-weight: 600;
  color: #333;
  margin-bottom: 4px;
}

.realtime-label {
  font-size: 12px;
  color: #666;
}

.table-section {
  margin-bottom: 24px;
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.table-header h3 {
  margin: 0;
  font-size: 16px;
  color: #333;
  font-weight: 600;
}

.table-actions {
  display: flex;
  gap: 12px;
  align-items: center;
}

.page-info {
  line-height: 1.4;
}

.page-title {
  font-weight: 500;
  color: #333;
  margin-bottom: 2px;
}

.page-url {
  font-size: 12px;
  color: #999;
}

.high-bounce {
  color: #f5222d;
  font-weight: 500;
}

.normal-bounce {
  color: #52c41a;
}

.trend-indicator {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
}

.trend-indicator.up {
  color: #52c41a;
}

.trend-indicator.down {
  color: #f5222d;
}

.table-pagination {
  margin-top: 16px;
  display: flex;
  justify-content: flex-end;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .traffic-analysis {
    padding: 12px;
  }

  .header-content {
    flex-direction: column;
    gap: 16px;
    align-items: stretch;
  }

  .header-actions {
    justify-content: flex-end;
  }

  .metrics-grid {
    grid-template-columns: 1fr;
  }

  .chart-card {
    height: auto;
    min-height: 300px;
  }

  .realtime-stats {
    grid-template-columns: 1fr;
  }

  .table-header {
    flex-direction: column;
    gap: 12px;
    align-items: stretch;
  }
}

/* 动画效果 */
.metric-card,
.chart-card {
  animation: fadeInUp 0.5s ease-out;
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 滚动条样式 */
::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 3px;
}

::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 3px;
}

::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}
</style>