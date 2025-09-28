<template>
  <div class="behavior-analysis">
    <!-- 页面头部 -->
    <div class="page-header">
      <h1>用户行为分析</h1>
      <p class="page-description">深度分析用户行为模式、路径追踪和交互热点，助力产品优化</p>
      <div class="header-actions">
        <el-date-picker
          v-model="dateRange"
          type="datetimerange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          @change="refreshData"
        />
        <el-button type="primary" @click="exportBehaviorReport">
          <el-icon><Document /></el-icon>
          导出报告
        </el-button>
      </div>
    </div>

    <!-- 核心指标卡片 -->
    <div class="metrics-grid">
      <el-card class="metric-card">
        <div class="metric-content">
          <div class="metric-icon clicks">
            <el-icon><Mouse /></el-icon>
          </div>
          <div class="metric-info">
            <div class="metric-value">{{ formatNumber(behaviorMetrics.totalClicks) }}</div>
            <div class="metric-label">总点击次数</div>
            <div class="metric-change positive">
              <el-icon><TrendCharts /></el-icon>
              +{{ behaviorMetrics.clicksGrowth }}%
            </div>
          </div>
        </div>
      </el-card>

      <el-card class="metric-card">
        <div class="metric-content">
          <div class="metric-icon sessions">
            <el-icon><Monitor /></el-icon>
          </div>
          <div class="metric-info">
            <div class="metric-value">{{ formatNumber(behaviorMetrics.sessions) }}</div>
            <div class="metric-label">用户会话数</div>
            <div class="metric-change positive">
              <el-icon><TrendCharts /></el-icon>
              +{{ behaviorMetrics.sessionsGrowth }}%
            </div>
          </div>
        </div>
      </el-card>

      <el-card class="metric-card">
        <div class="metric-content">
          <div class="metric-icon bounce">
            <el-icon><Position /></el-icon>
          </div>
          <div class="metric-info">
            <div class="metric-value">{{ behaviorMetrics.bounceRate }}%</div>
            <div class="metric-label">跳出率</div>
            <div class="metric-change negative">
              <el-icon><TrendCharts /></el-icon>
              {{ behaviorMetrics.bounceGrowth }}%
            </div>
          </div>
        </div>
      </el-card>

      <el-card class="metric-card">
        <div class="metric-content">
          <div class="metric-icon depth">
            <el-icon><Notebook /></el-icon>
          </div>
          <div class="metric-info">
            <div class="metric-value">{{ behaviorMetrics.avgPageDepth }}</div>
            <div class="metric-label">平均页面深度</div>
            <div class="metric-change positive">
              <el-icon><TrendCharts /></el-icon>
              +{{ behaviorMetrics.depthGrowth }}%
            </div>
          </div>
        </div>
      </el-card>

      <el-card class="metric-card">
        <div class="metric-content">
          <div class="metric-icon duration">
            <el-icon><Timer /></el-icon>
          </div>
          <div class="metric-info">
            <div class="metric-value">{{ formatDuration(behaviorMetrics.avgSessionDuration) }}</div>
            <div class="metric-label">平均会话时长</div>
            <div class="metric-change positive">
              <el-icon><TrendCharts /></el-icon>
              +{{ behaviorMetrics.durationGrowth }}%
            </div>
          </div>
        </div>
      </el-card>

      <el-card class="metric-card">
        <div class="metric-content">
          <div class="metric-icon events">
            <el-icon><Lightning /></el-icon>
          </div>
          <div class="metric-info">
            <div class="metric-value">{{ formatNumber(behaviorMetrics.totalEvents) }}</div>
            <div class="metric-label">触发事件数</div>
            <div class="metric-change positive">
              <el-icon><TrendCharts /></el-icon>
              +{{ behaviorMetrics.eventsGrowth }}%
            </div>
          </div>
        </div>
      </el-card>
    </div>

    <!-- 图表分析区域 -->
    <div class="charts-section">
      <el-row :gutter="20">
        <!-- 用户行为热力图 -->
        <el-col :span="16">
          <el-card class="chart-card">
            <template #header>
              <div class="chart-header">
                <h3>用户行为热力图</h3>
                <el-radio-group v-model="heatmapType" @change="updateHeatmapChart">
                  <el-radio-button label="click">点击热力图</el-radio-button>
                  <el-radio-button label="scroll">滚动热力图</el-radio-button>
                  <el-radio-button label="attention">注意力热力图</el-radio-button>
                </el-radio-group>
              </div>
            </template>
            <div ref="behaviorHeatmapChart" class="chart-container"></div>
          </el-card>
        </el-col>

        <!-- 页面访问路径 -->
        <el-col :span="8">
          <el-card class="chart-card">
            <template #header>
              <h3>页面访问路径</h3>
            </template>
            <div ref="pageFlowChart" class="chart-container-small"></div>
          </el-card>
        </el-col>
      </el-row>

      <el-row :gutter="20" style="margin-top: 20px;">
        <!-- 用户行为漏斗 -->
        <el-col :span="12">
          <el-card class="chart-card">
            <template #header>
              <h3>用户行为漏斗</h3>
            </template>
            <div ref="behaviorFunnelChart" class="chart-container-medium"></div>
          </el-card>
        </el-col>

        <!-- 设备使用分析 -->
        <el-col :span="12">
          <el-card class="chart-card">
            <template #header>
              <h3>设备使用分析</h3>
            </template>
            <div ref="deviceAnalysisChart" class="chart-container-medium"></div>
          </el-card>
        </el-col>
      </el-row>

      <el-row :gutter="20" style="margin-top: 20px;">
        <!-- 操作时间分布 -->
        <el-col :span="16">
          <el-card class="chart-card">
            <template #header>
              <h3>用户操作时间分布</h3>
            </template>
            <div ref="timeDistributionChart" class="chart-container"></div>
          </el-card>
        </el-col>

        <!-- 交互事件统计 -->
        <el-col :span="8">
          <el-card class="chart-card">
            <template #header>
              <h3>交互事件统计</h3>
            </template>
            <div ref="eventStatsChart" class="chart-container-small"></div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 详细数据表格 -->
    <el-card class="table-card">
      <template #header>
        <div class="table-header">
          <h3>用户行为详细记录</h3>
          <div class="table-actions">
            <el-input
              v-model="searchKeyword"
              placeholder="搜索用户ID/页面"
              style="width: 200px; margin-right: 10px;"
              @input="handleSearch"
            >
              <template #prefix>
                <el-icon><Search /></el-icon>
              </template>
            </el-input>
            <el-select v-model="actionFilter" placeholder="行为类型" @change="handleFilter">
              <el-option label="全部行为" value=""></el-option>
              <el-option label="页面访问" value="pageview"></el-option>
              <el-option label="按钮点击" value="click"></el-option>
              <el-option label="表单提交" value="submit"></el-option>
              <el-option label="滚动操作" value="scroll"></el-option>
            </el-select>
          </div>
        </div>
      </template>

      <el-table :data="filteredBehaviorData" style="width: 100%" v-loading="tableLoading">
        <el-table-column prop="userId" label="用户ID" width="120"></el-table-column>
        <el-table-column prop="sessionId" label="会话ID" width="150">
          <template #default="{ row }">
            <el-link type="primary" @click="viewSessionDetail(row.sessionId)">
              {{ row.sessionId.substr(0, 8) }}...
            </el-link>
          </template>
        </el-table-column>
        <el-table-column prop="page" label="页面" width="200"></el-table-column>
        <el-table-column prop="action" label="行为类型" width="120">
          <template #default="{ row }">
            <el-tag :type="getActionType(row.action)" size="small">
              {{ getActionText(row.action) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="element" label="目标元素" width="180"></el-table-column>
        <el-table-column prop="duration" label="停留时长" width="120">
          <template #default="{ row }">
            {{ formatDuration(row.duration) }}
          </template>
        </el-table-column>
        <el-table-column prop="device" label="设备类型" width="100">
          <template #default="{ row }">
            <el-tag :type="getDeviceType(row.device)" size="small">
              {{ row.device }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="timestamp" label="时间" width="150">
          <template #default="{ row }">
            {{ formatTime(row.timestamp) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="120" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="viewActionDetail(row)">
              查看详情
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[20, 50, 100, 200]"
          :total="totalItems"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 会话详情对话框 -->
    <el-dialog v-model="sessionDetailVisible" title="用户会话详情" width="1000px">
      <div v-if="selectedSession" class="session-detail">
        <div class="session-info">
          <el-descriptions :column="3" border>
            <el-descriptions-item label="会话ID">{{ selectedSession.sessionId }}</el-descriptions-item>
            <el-descriptions-item label="用户ID">{{ selectedSession.userId }}</el-descriptions-item>
            <el-descriptions-item label="会话时长">{{ formatDuration(selectedSession.duration) }}</el-descriptions-item>
            <el-descriptions-item label="页面访问数">{{ selectedSession.pageViews }}</el-descriptions-item>
            <el-descriptions-item label="事件触发数">{{ selectedSession.events }}</el-descriptions-item>
            <el-descriptions-item label="设备类型">{{ selectedSession.device }}</el-descriptions-item>
          </el-descriptions>
        </div>
        <div class="session-timeline">
          <h4>会话时间线</h4>
          <div ref="sessionTimelineChart" style="height: 300px;"></div>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed, nextTick } from 'vue'
import * as echarts from 'echarts'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Document,
  Mouse,
  Monitor,
  Position,
  Notebook,
  Timer,
  Lightning,
  TrendCharts,
  Search
} from '@element-plus/icons-vue'

// 响应式数据
const dateRange = ref<[Date, Date]>([
  new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
  new Date()
])
const heatmapType = ref('click')
const searchKeyword = ref('')
const actionFilter = ref('')
const currentPage = ref(1)
const pageSize = ref(20)
const totalItems = ref(0)
const tableLoading = ref(false)
const sessionDetailVisible = ref(false)
const selectedSession = ref(null)

// 图表引用
const behaviorHeatmapChart = ref<HTMLElement>()
const pageFlowChart = ref<HTMLElement>()
const behaviorFunnelChart = ref<HTMLElement>()
const deviceAnalysisChart = ref<HTMLElement>()
const timeDistributionChart = ref<HTMLElement>()
const eventStatsChart = ref<HTMLElement>()
const sessionTimelineChart = ref<HTMLElement>()

// 行为指标数据
const behaviorMetrics = reactive({
  totalClicks: 2847561,
  clicksGrowth: 12.8,
  sessions: 156789,
  sessionsGrowth: 18.5,
  bounceRate: 32.4,
  bounceGrowth: -5.2,
  avgPageDepth: 4.7,
  depthGrowth: 8.9,
  avgSessionDuration: 423,
  durationGrowth: 15.3,
  totalEvents: 1247893,
  eventsGrowth: 22.1
})

// 行为数据
const behaviorData = ref([
  {
    id: 1,
    userId: 'U12345',
    sessionId: 'S789012345',
    page: '/product/detail/101',
    action: 'pageview',
    element: 'body',
    duration: 125,
    device: 'Desktop',
    timestamp: '2024-01-21 14:30:25'
  },
  {
    id: 2,
    userId: 'U12345',
    sessionId: 'S789012345',
    page: '/product/detail/101',
    action: 'click',
    element: 'button.add-to-cart',
    duration: 3,
    device: 'Desktop',
    timestamp: '2024-01-21 14:32:10'
  },
  {
    id: 3,
    userId: 'U67890',
    sessionId: 'S345678901',
    page: '/cart',
    action: 'pageview',
    element: 'body',
    duration: 85,
    device: 'Mobile',
    timestamp: '2024-01-21 15:15:30'
  },
  {
    id: 4,
    userId: 'U67890',
    sessionId: 'S345678901',
    page: '/cart',
    action: 'click',
    element: 'button.checkout',
    duration: 2,
    device: 'Mobile',
    timestamp: '2024-01-21 15:16:45'
  },
  {
    id: 5,
    userId: 'U11111',
    sessionId: 'S111222333',
    page: '/search',
    action: 'submit',
    element: 'form.search-form',
    duration: 5,
    device: 'Tablet',
    timestamp: '2024-01-21 16:20:15'
  },
  {
    id: 6,
    userId: 'U22222',
    sessionId: 'S444555666',
    page: '/category/electronics',
    action: 'scroll',
    element: 'div.product-list',
    duration: 45,
    device: 'Desktop',
    timestamp: '2024-01-21 17:05:40'
  }
])

// 会话数据
const sessionData = {
  'S789012345': {
    sessionId: 'S789012345',
    userId: 'U12345',
    duration: 1247,
    pageViews: 8,
    events: 23,
    device: 'Desktop'
  },
  'S345678901': {
    sessionId: 'S345678901',
    userId: 'U67890',
    duration: 892,
    pageViews: 5,
    events: 15,
    device: 'Mobile'
  }
}

// 计算属性
const filteredBehaviorData = computed(() => {
  let filtered = behaviorData.value

  if (searchKeyword.value) {
    filtered = filtered.filter(item =>
      item.userId.includes(searchKeyword.value) ||
      item.page.includes(searchKeyword.value)
    )
  }

  if (actionFilter.value) {
    filtered = filtered.filter(item => item.action === actionFilter.value)
  }

  totalItems.value = filtered.length
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filtered.slice(start, end)
})

// 方法
const formatNumber = (num: number) => {
  return num.toLocaleString('zh-CN')
}

const formatDuration = (seconds: number) => {
  if (seconds < 60) {
    return `${seconds}秒`
  }
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = seconds % 60
  return `${minutes}分${remainingSeconds}秒`
}

const formatTime = (time: string) => {
  return new Date(time).toLocaleString('zh-CN')
}

const getActionType = (action: string) => {
  const typeMap: Record<string, string> = {
    'pageview': 'info',
    'click': 'primary',
    'submit': 'success',
    'scroll': 'warning'
  }
  return typeMap[action] || 'info'
}

const getActionText = (action: string) => {
  const textMap: Record<string, string> = {
    'pageview': '页面访问',
    'click': '点击操作',
    'submit': '表单提交',
    'scroll': '滚动操作'
  }
  return textMap[action] || action
}

const getDeviceType = (device: string) => {
  const typeMap: Record<string, string> = {
    'Desktop': 'primary',
    'Mobile': 'success',
    'Tablet': 'warning'
  }
  return typeMap[device] || 'info'
}

const refreshData = () => {
  console.log('刷新行为数据，日期范围：', dateRange.value)
}

const exportBehaviorReport = () => {
  ElMessage.success('行为分析报告导出中...')
}

const handleSearch = () => {
  currentPage.value = 1
}

const handleFilter = () => {
  currentPage.value = 1
}

const handleSizeChange = (size: number) => {
  pageSize.value = size
  currentPage.value = 1
}

const handleCurrentChange = (page: number) => {
  currentPage.value = page
}

const viewActionDetail = (action: any) => {
  ElMessage.info(`查看行为详情: ${action.action} - ${action.element}`)
}

const viewSessionDetail = (sessionId: string) => {
  selectedSession.value = sessionData[sessionId] || null
  sessionDetailVisible.value = true
  nextTick(() => {
    initSessionTimelineChart()
  })
}

// 图表初始化
const initBehaviorHeatmapChart = () => {
  if (!behaviorHeatmapChart.value) return

  const chart = echarts.init(behaviorHeatmapChart.value)
  const hours = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11',
                 '12', '13', '14', '15', '16', '17', '18', '19', '20', '21', '22', '23']
  const days = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']

  const data = []
  for (let i = 0; i < 7; i++) {
    for (let j = 0; j < 24; j++) {
      const value = Math.floor(Math.random() * 1000)
      data.push([j, i, value])
    }
  }

  const option = {
    tooltip: {
      position: 'top',
      formatter: function (params) {
        return `${days[params.data[1]]} ${hours[params.data[0]]}:00<br/>用户活跃度: ${params.data[2]}`
      }
    },
    grid: {
      height: '70%',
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
      max: 1000,
      calculable: true,
      orient: 'horizontal',
      left: 'center',
      bottom: '5%',
      inRange: {
        color: ['#e0f3ff', '#87ceeb', '#4682b4', '#1e90ff', '#0066cc']
      }
    },
    series: [{
      name: '用户行为热力图',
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
  chart.setOption(option)
}

const initPageFlowChart = () => {
  if (!pageFlowChart.value) return

  const chart = echarts.init(pageFlowChart.value)
  const option = {
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b} : {c} ({d}%)'
    },
    series: [{
      name: '页面访问路径',
      type: 'pie',
      radius: '65%',
      data: [
        { value: 3456, name: '首页 → 商品详情' },
        { value: 2345, name: '商品详情 → 购物车' },
        { value: 1890, name: '购物车 → 结算' },
        { value: 1234, name: '搜索 → 商品列表' },
        { value: 987, name: '分类 → 商品详情' }
      ],
      emphasis: {
        itemStyle: {
          shadowBlur: 10,
          shadowOffsetX: 0,
          shadowColor: 'rgba(0, 0, 0, 0.5)'
        }
      }
    }]
  }
  chart.setOption(option)
}

const initBehaviorFunnelChart = () => {
  if (!behaviorFunnelChart.value) return

  const chart = echarts.init(behaviorFunnelChart.value)
  const option = {
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b} : {c}'
    },
    series: [{
      name: '用户行为漏斗',
      type: 'funnel',
      left: '10%',
      top: 60,
      bottom: 60,
      width: '80%',
      min: 0,
      max: 100,
      minSize: '0%',
      maxSize: '100%',
      sort: 'descending',
      gap: 2,
      label: {
        show: true,
        position: 'inside'
      },
      labelLine: {
        length: 10,
        lineStyle: {
          width: 1,
          type: 'solid'
        }
      },
      itemStyle: {
        borderColor: '#fff',
        borderWidth: 1
      },
      emphasis: {
        label: {
          fontSize: 20
        }
      },
      data: [
        { value: 100, name: '访问网站' },
        { value: 78, name: '浏览商品' },
        { value: 45, name: '加入购物车' },
        { value: 28, name: '进入结算' },
        { value: 18, name: '完成支付' }
      ]
    }]
  }
  chart.setOption(option)
}

const initDeviceAnalysisChart = () => {
  if (!deviceAnalysisChart.value) return

  const chart = echarts.init(deviceAnalysisChart.value)
  const option = {
    tooltip: {
      trigger: 'item'
    },
    legend: {
      top: '5%',
      left: 'center'
    },
    series: [{
      name: '设备类型',
      type: 'pie',
      radius: ['40%', '70%'],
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
        { value: 4567, name: 'Desktop' },
        { value: 3245, name: 'Mobile' },
        { value: 1234, name: 'Tablet' }
      ]
    }]
  }
  chart.setOption(option)
}

const initTimeDistributionChart = () => {
  if (!timeDistributionChart.value) return

  const chart = echarts.init(timeDistributionChart.value)
  const option = {
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['点击操作', '页面访问', '滚动操作']
    },
    xAxis: {
      type: 'category',
      data: ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00']
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '点击操作',
        type: 'line',
        data: [120, 132, 301, 534, 590, 330],
        smooth: true
      },
      {
        name: '页面访问',
        type: 'line',
        data: [220, 182, 191, 234, 290, 230],
        smooth: true
      },
      {
        name: '滚动操作',
        type: 'line',
        data: [150, 232, 201, 154, 190, 330],
        smooth: true
      }
    ]
  }
  chart.setOption(option)
}

const initEventStatsChart = () => {
  if (!eventStatsChart.value) return

  const chart = echarts.init(eventStatsChart.value)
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
      data: ['点击', '提交', '滚动', '悬停']
    },
    series: [{
      type: 'bar',
      data: [4567, 2345, 3456, 1234],
      itemStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
          { offset: 0, color: '#83bff6' },
          { offset: 0.5, color: '#188df0' },
          { offset: 1, color: '#188df0' }
        ])
      }
    }]
  }
  chart.setOption(option)
}

const initSessionTimelineChart = () => {
  if (!sessionTimelineChart.value) return

  const chart = echarts.init(sessionTimelineChart.value)
  const option = {
    tooltip: {
      trigger: 'axis'
    },
    xAxis: {
      type: 'category',
      data: ['14:30', '14:32', '14:35', '14:38', '14:42', '14:45']
    },
    yAxis: {
      type: 'value',
      name: '事件数量'
    },
    series: [{
      name: '用户操作',
      type: 'line',
      data: [2, 5, 3, 8, 6, 4],
      smooth: true,
      areaStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: 'rgba(24, 144, 255, 0.6)' },
          { offset: 1, color: 'rgba(24, 144, 255, 0.1)' }
        ])
      }
    }]
  }
  chart.setOption(option)
}

const updateHeatmapChart = () => {
  console.log('更新热力图类型：', heatmapType.value)
  initBehaviorHeatmapChart()
}

// 生命周期
onMounted(() => {
  nextTick(() => {
    initBehaviorHeatmapChart()
    initPageFlowChart()
    initBehaviorFunnelChart()
    initDeviceAnalysisChart()
    initTimeDistributionChart()
    initEventStatsChart()
  })
})
</script>

<style scoped lang="scss">
.behavior-analysis {
  padding: 20px;
  background-color: #f5f5f5;
  min-height: 100vh;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 20px;

  h1 {
    margin: 0;
    color: #303133;
    font-size: 28px;
  }

  .page-description {
    color: #909399;
    font-size: 14px;
    margin: 5px 0 0 0;
  }

  .header-actions {
    display: flex;
    gap: 10px;
    align-items: center;
  }
}

.metrics-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 20px;
  margin-bottom: 20px;
}

.metric-card {
  .metric-content {
    display: flex;
    align-items: center;
    padding: 10px;

    .metric-icon {
      width: 60px;
      height: 60px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-right: 15px;
      font-size: 24px;
      color: white;

      &.clicks {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      }

      &.sessions {
        background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
      }

      &.bounce {
        background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
      }

      &.depth {
        background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
      }

      &.duration {
        background: linear-gradient(135deg, #fa709a 0%, #fee140 100%);
      }

      &.events {
        background: linear-gradient(135deg, #a8edea 0%, #fed6e3 100%);
      }
    }

    .metric-info {
      flex: 1;

      .metric-value {
        font-size: 28px;
        font-weight: bold;
        color: #303133;
        line-height: 1.2;
      }

      .metric-label {
        color: #909399;
        font-size: 14px;
        margin: 5px 0;
      }

      .metric-change {
        display: flex;
        align-items: center;
        font-size: 12px;
        font-weight: 500;

        &.positive {
          color: #67C23A;
        }

        &.negative {
          color: #F56C6C;
        }

        .el-icon {
          margin-right: 4px;
        }
      }
    }
  }
}

.charts-section {
  margin-bottom: 20px;
}

.chart-card {
  .chart-header {
    display: flex;
    justify-content: space-between;
    align-items: center;

    h3 {
      margin: 0;
      color: #303133;
    }
  }

  .chart-container {
    height: 400px;
  }

  .chart-container-small {
    height: 300px;
  }

  .chart-container-medium {
    height: 350px;
  }
}

.table-card {
  .table-header {
    display: flex;
    justify-content: space-between;
    align-items: center;

    h3 {
      margin: 0;
      color: #303133;
    }

    .table-actions {
      display: flex;
      gap: 10px;
      align-items: center;
    }
  }
}

.pagination-wrapper {
  margin-top: 20px;
  display: flex;
  justify-content: center;
}

.session-detail {
  .session-info {
    margin-bottom: 20px;
  }

  .session-timeline {
    h4 {
      color: #303133;
      margin-bottom: 15px;
    }
  }
}

:deep(.el-card__body) {
  padding: 20px;
}

:deep(.el-table) {
  .el-table__header {
    th {
      background-color: #fafafa;
      color: #303133;
      font-weight: 600;
    }
  }
}

:deep(.el-descriptions__body) {
  .el-descriptions__table {
    .el-descriptions__cell {
      padding: 8px 15px;
    }
  }
}
</style>