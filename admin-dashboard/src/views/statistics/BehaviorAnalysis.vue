<template>
  <div class="behavior-analysis">
    <!-- 页面头部 -->
    <div class="page-header">
      <h2>用户行为分析</h2>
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
          导出行为报告
        </el-button>
      </div>
    </div>

    <!-- 行为概览指标 -->
    <div class="metrics-grid">
      <el-card class="metric-card">
        <div class="metric-content">
          <div class="metric-icon pv">
            <el-icon><View /></el-icon>
          </div>
          <div class="metric-info">
            <div class="metric-value">{{ formatNumber(behaviorMetrics.totalPV) }}</div>
            <div class="metric-label">页面浏览量(PV)</div>
            <div class="metric-change positive">
              <el-icon><TrendCharts /></el-icon>
              +{{ behaviorMetrics.pvGrowth }}%
            </div>
          </div>
        </div>
      </el-card>

      <el-card class="metric-card">
        <div class="metric-content">
          <div class="metric-icon uv">
            <el-icon><User /></el-icon>
          </div>
          <div class="metric-info">
            <div class="metric-value">{{ formatNumber(behaviorMetrics.totalUV) }}</div>
            <div class="metric-label">独立访客数(UV)</div>
            <div class="metric-change positive">
              <el-icon><TrendCharts /></el-icon>
              +{{ behaviorMetrics.uvGrowth }}%
            </div>
          </div>
        </div>
      </el-card>

      <el-card class="metric-card">
        <div class="metric-content">
          <div class="metric-icon avg-time">
            <el-icon><Timer /></el-icon>
          </div>
          <div class="metric-info">
            <div class="metric-value">{{ behaviorMetrics.avgStayTime }}分钟</div>
            <div class="metric-label">平均停留时间</div>
            <div class="metric-change positive">
              <el-icon><TrendCharts /></el-icon>
              +{{ behaviorMetrics.stayTimeGrowth }}%
            </div>
          </div>
        </div>
      </el-card>

      <el-card class="metric-card">
        <div class="metric-content">
          <div class="metric-icon bounce-rate">
            <el-icon><Switch /></el-icon>
          </div>
          <div class="metric-info">
            <div class="metric-value">{{ behaviorMetrics.bounceRate }}%</div>
            <div class="metric-label">跳出率</div>
            <div class="metric-change negative">
              <el-icon><TrendCharts /></el-icon>
              {{ behaviorMetrics.bounceRateChange }}%
            </div>
          </div>
        </div>
      </el-card>
    </div>

    <!-- 图表区域 -->
    <div class="charts-section">
      <el-row :gutter="20">
        <!-- 用户行为流程图 -->
        <el-col :span="16">
          <el-card class="chart-card">
            <template #header>
              <div class="chart-header">
                <h3>用户行为流程分析</h3>
                <el-radio-group v-model="flowPeriod" @change="updateFlowChart">
                  <el-radio-button label="today">今日</el-radio-button>
                  <el-radio-button label="7days">近7天</el-radio-button>
                  <el-radio-button label="30days">近30天</el-radio-button>
                </el-radio-group>
              </div>
            </template>
            <div ref="userFlowChart" class="chart-container"></div>
          </el-card>
        </el-col>

        <!-- 设备类型分析 -->
        <el-col :span="8">
          <el-card class="chart-card">
            <template #header>
              <h3>设备类型分析</h3>
            </template>
            <div ref="deviceChart" class="chart-container-small"></div>
          </el-card>
        </el-col>
      </el-row>

      <el-row :gutter="20" style="margin-top: 20px;">
        <!-- 页面访问热力图 -->
        <el-col :span="12">
          <el-card class="chart-card">
            <template #header>
              <h3>页面访问热力图</h3>
            </template>
            <div ref="pageHeatmapChart" class="chart-container-medium"></div>
          </el-card>
        </el-col>

        <!-- 访问时间分布 -->
        <el-col :span="12">
          <el-card class="chart-card">
            <template #header>
              <h3>访问时间分布</h3>
            </template>
            <div ref="timeDistributionChart" class="chart-container-medium"></div>
          </el-card>
        </el-col>
      </el-row>

      <el-row :gutter="20" style="margin-top: 20px;">
        <!-- 用户路径分析 -->
        <el-col :span="16">
          <el-card class="chart-card">
            <template #header>
              <h3>用户路径分析</h3>
            </template>
            <div ref="userPathChart" class="chart-container"></div>
          </el-card>
        </el-col>

        <!-- 转化漏斗 -->
        <el-col :span="8">
          <el-card class="chart-card">
            <template #header>
              <h3>转化漏斗分析</h3>
            </template>
            <div ref="conversionFunnelChart" class="chart-container-small"></div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 页面性能分析 -->
    <el-card class="performance-card">
      <template #header>
        <h3>页面性能分析</h3>
      </template>
      <div class="performance-grid">
        <div class="performance-item">
          <div class="performance-label">页面加载时间</div>
          <div class="performance-value">{{ performanceMetrics.pageLoadTime }}ms</div>
          <el-progress :percentage="75" :color="getPerformanceColor(75)"></el-progress>
        </div>
        <div class="performance-item">
          <div class="performance-label">首屏渲染时间</div>
          <div class="performance-value">{{ performanceMetrics.firstPaintTime }}ms</div>
          <el-progress :percentage="82" :color="getPerformanceColor(82)"></el-progress>
        </div>
        <div class="performance-item">
          <div class="performance-label">可交互时间</div>
          <div class="performance-value">{{ performanceMetrics.interactiveTime }}ms</div>
          <el-progress :percentage="68" :color="getPerformanceColor(68)"></el-progress>
        </div>
        <div class="performance-item">
          <div class="performance-label">网络延迟</div>
          <div class="performance-value">{{ performanceMetrics.networkLatency }}ms</div>
          <el-progress :percentage="90" :color="getPerformanceColor(90)"></el-progress>
        </div>
      </div>
    </el-card>

    <!-- 行为详细列表 -->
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
            <el-select v-model="behaviorTypeFilter" placeholder="行为类型" @change="handleFilter">
              <el-option label="全部行为" value=""></el-option>
              <el-option label="页面访问" value="page_view"></el-option>
              <el-option label="商品查看" value="product_view"></el-option>
              <el-option label="搜索行为" value="search"></el-option>
              <el-option label="购买行为" value="purchase"></el-option>
              <el-option label="分享行为" value="share"></el-option>
            </el-select>
            <el-select v-model="deviceTypeFilter" placeholder="设备类型" @change="handleFilter">
              <el-option label="全部设备" value=""></el-option>
              <el-option label="手机" value="mobile"></el-option>
              <el-option label="平板" value="tablet"></el-option>
              <el-option label="电脑" value="desktop"></el-option>
            </el-select>
          </div>
        </div>
      </template>

      <el-table :data="filteredBehaviorData" style="width: 100%" v-loading="tableLoading">
        <el-table-column prop="userId" label="用户ID" width="120"></el-table-column>
        <el-table-column prop="userName" label="用户昵称" width="120"></el-table-column>
        <el-table-column prop="behaviorType" label="行为类型" width="120">
          <template #default="{ row }">
            <el-tag :type="getBehaviorTypeColor(row.behaviorType)" size="small">
              {{ getBehaviorTypeText(row.behaviorType) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="pagePath" label="页面路径" width="200">
          <template #default="{ row }">
            <el-tooltip :content="row.pagePath" placement="top">
              <span class="page-path">{{ row.pagePath }}</span>
            </el-tooltip>
          </template>
        </el-table-column>
        <el-table-column prop="deviceType" label="设备类型" width="100">
          <template #default="{ row }">
            <el-icon v-if="row.deviceType === 'mobile'"><Iphone /></el-icon>
            <el-icon v-else-if="row.deviceType === 'tablet'"><Notebook /></el-icon>
            <el-icon v-else><Monitor /></el-icon>
            {{ getDeviceTypeText(row.deviceType) }}
          </template>
        </el-table-column>
        <el-table-column prop="stayTime" label="停留时间" width="120">
          <template #default="{ row }">
            {{ formatStayTime(row.stayTime) }}
          </template>
        </el-table-column>
        <el-table-column prop="referrer" label="来源页面" width="150">
          <template #default="{ row }">
            {{ row.referrer || '直接访问' }}
          </template>
        </el-table-column>
        <el-table-column prop="location" label="地理位置" width="120"></el-table-column>
        <el-table-column prop="timestamp" label="访问时间" width="160">
          <template #default="{ row }">
            {{ formatTime(row.timestamp) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="viewUserBehaviorDetail(row)">
              查看详情
            </el-button>
            <el-button type="primary" link @click="viewUserJourney(row)">
              用户旅程
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="totalItems"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 用户行为详情对话框 -->
    <el-dialog v-model="behaviorDetailVisible" title="用户行为详情" width="900px">
      <div v-if="selectedBehavior" class="behavior-detail">
        <el-descriptions :column="3" border>
          <el-descriptions-item label="用户ID">
            {{ selectedBehavior.userId }}
          </el-descriptions-item>
          <el-descriptions-item label="用户昵称">
            {{ selectedBehavior.userName }}
          </el-descriptions-item>
          <el-descriptions-item label="行为类型">
            <el-tag :type="getBehaviorTypeColor(selectedBehavior.behaviorType)">
              {{ getBehaviorTypeText(selectedBehavior.behaviorType) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="页面路径">
            {{ selectedBehavior.pagePath }}
          </el-descriptions-item>
          <el-descriptions-item label="设备类型">
            {{ getDeviceTypeText(selectedBehavior.deviceType) }}
          </el-descriptions-item>
          <el-descriptions-item label="停留时间">
            {{ formatStayTime(selectedBehavior.stayTime) }}
          </el-descriptions-item>
          <el-descriptions-item label="来源页面">
            {{ selectedBehavior.referrer || '直接访问' }}
          </el-descriptions-item>
          <el-descriptions-item label="地理位置">
            {{ selectedBehavior.location }}
          </el-descriptions-item>
          <el-descriptions-item label="访问时间">
            {{ formatTime(selectedBehavior.timestamp) }}
          </el-descriptions-item>
        </el-descriptions>

        <div class="behavior-timeline">
          <h4>用户行为时间线</h4>
          <div ref="behaviorTimelineChart" style="height: 300px;"></div>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed, nextTick } from 'vue'
import * as echarts from 'echarts'
import { ElMessage } from 'element-plus'
import {
  Document,
  View,
  User,
  Timer,
  Switch,
  TrendCharts,
  Search,
  Iphone,
  Notebook,
  Monitor
} from '@element-plus/icons-vue'

// 响应式数据
const dateRange = ref<[Date, Date]>([
  new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
  new Date()
])
const flowPeriod = ref('7days')
const searchKeyword = ref('')
const behaviorTypeFilter = ref('')
const deviceTypeFilter = ref('')
const currentPage = ref(1)
const pageSize = ref(20)
const totalItems = ref(0)
const tableLoading = ref(false)
const behaviorDetailVisible = ref(false)
const selectedBehavior = ref(null)

// 图表引用
const userFlowChart = ref<HTMLElement>()
const deviceChart = ref<HTMLElement>()
const pageHeatmapChart = ref<HTMLElement>()
const timeDistributionChart = ref<HTMLElement>()
const userPathChart = ref<HTMLElement>()
const conversionFunnelChart = ref<HTMLElement>()
const behaviorTimelineChart = ref<HTMLElement>()

// 行为指标数据
const behaviorMetrics = reactive({
  totalPV: 456789,
  pvGrowth: 18.5,
  totalUV: 28945,
  uvGrowth: 12.3,
  avgStayTime: 4.2,
  stayTimeGrowth: 8.7,
  bounceRate: 28.5,
  bounceRateChange: -3.2
})

// 性能指标数据
const performanceMetrics = reactive({
  pageLoadTime: 1250,
  firstPaintTime: 890,
  interactiveTime: 1680,
  networkLatency: 45
})

// 行为数据
const behaviorData = ref([
  {
    id: 1,
    userId: 'U001',
    userName: '张小明',
    behaviorType: 'page_view',
    pagePath: '/pages/index/index',
    deviceType: 'mobile',
    stayTime: 180,
    referrer: '',
    location: '北京市朝阳区',
    timestamp: '2024-01-21 14:30:25'
  },
  {
    id: 2,
    userId: 'U002',
    userName: '李美女',
    behaviorType: 'product_view',
    pagePath: '/pages/product/detail?id=123',
    deviceType: 'mobile',
    stayTime: 240,
    referrer: '/pages/category/list',
    location: '上海市浦东新区',
    timestamp: '2024-01-21 14:25:18'
  },
  {
    id: 3,
    userId: 'U003',
    userName: '王大力',
    behaviorType: 'search',
    pagePath: '/pages/search/result?q=手机',
    deviceType: 'tablet',
    stayTime: 120,
    referrer: '/pages/index/index',
    location: '广州市天河区',
    timestamp: '2024-01-21 14:20:42'
  },
  {
    id: 4,
    userId: 'U004',
    userName: '刘小红',
    behaviorType: 'purchase',
    pagePath: '/pages/order/confirm',
    deviceType: 'mobile',
    stayTime: 320,
    referrer: '/pages/cart/index',
    location: '深圳市南山区',
    timestamp: '2024-01-21 14:15:33'
  },
  {
    id: 5,
    userId: 'U005',
    userName: '陈大海',
    behaviorType: 'share',
    pagePath: '/pages/product/detail?id=456',
    deviceType: 'desktop',
    stayTime: 90,
    referrer: '/pages/product/detail?id=456',
    location: '杭州市西湖区',
    timestamp: '2024-01-21 14:10:27'
  },
  {
    id: 6,
    userId: 'U006',
    userName: '赵小花',
    behaviorType: 'page_view',
    pagePath: '/pages/user/profile',
    deviceType: 'mobile',
    stayTime: 150,
    referrer: '/pages/index/index',
    location: '成都市锦江区',
    timestamp: '2024-01-21 14:05:16'
  },
  {
    id: 7,
    userId: 'U007',
    userName: '孙小军',
    behaviorType: 'product_view',
    pagePath: '/pages/product/detail?id=789',
    deviceType: 'mobile',
    stayTime: 210,
    referrer: '/pages/search/result',
    location: '武汉市江汉区',
    timestamp: '2024-01-21 14:00:58'
  },
  {
    id: 8,
    userId: 'U008',
    userName: '周美丽',
    behaviorType: 'purchase',
    pagePath: '/pages/order/success',
    deviceType: 'tablet',
    stayTime: 45,
    referrer: '/pages/order/confirm',
    location: '西安市雁塔区',
    timestamp: '2024-01-21 13:55:43'
  }
])

// 计算属性
const filteredBehaviorData = computed(() => {
  let filtered = behaviorData.value

  if (searchKeyword.value) {
    filtered = filtered.filter(item =>
      item.userId.includes(searchKeyword.value) ||
      item.userName.includes(searchKeyword.value) ||
      item.pagePath.includes(searchKeyword.value)
    )
  }

  if (behaviorTypeFilter.value) {
    filtered = filtered.filter(item => item.behaviorType === behaviorTypeFilter.value)
  }

  if (deviceTypeFilter.value) {
    filtered = filtered.filter(item => item.deviceType === deviceTypeFilter.value)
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

const formatTime = (time: string) => {
  return new Date(time).toLocaleString('zh-CN')
}

const formatStayTime = (seconds: number) => {
  const minutes = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${minutes}分${secs}秒`
}

const getBehaviorTypeColor = (type: string) => {
  const colorMap: Record<string, string> = {
    'page_view': 'primary',
    'product_view': 'success',
    'search': 'warning',
    'purchase': 'danger',
    'share': 'info'
  }
  return colorMap[type] || 'info'
}

const getBehaviorTypeText = (type: string) => {
  const textMap: Record<string, string> = {
    'page_view': '页面访问',
    'product_view': '商品查看',
    'search': '搜索行为',
    'purchase': '购买行为',
    'share': '分享行为'
  }
  return textMap[type] || type
}

const getDeviceTypeText = (type: string) => {
  const textMap: Record<string, string> = {
    'mobile': '手机',
    'tablet': '平板',
    'desktop': '电脑'
  }
  return textMap[type] || type
}

const getPerformanceColor = (percentage: number) => {
  if (percentage >= 80) return '#67C23A'
  if (percentage >= 60) return '#E6A23C'
  return '#F56C6C'
}

const refreshData = () => {
  console.log('刷新行为数据，日期范围：', dateRange.value)
}

const exportBehaviorReport = () => {
  ElMessage.success('行为分析报告导出功能开发中...')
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

const viewUserBehaviorDetail = (behavior: any) => {
  selectedBehavior.value = behavior
  behaviorDetailVisible.value = true
  nextTick(() => {
    initBehaviorTimelineChart()
  })
}

const viewUserJourney = (behavior: any) => {
  ElMessage.info(`查看用户 ${behavior.userName} 的完整行为旅程`)
}

// 图表初始化
const initUserFlowChart = () => {
  if (!userFlowChart.value) return

  const chart = echarts.init(userFlowChart.value)
  const option = {
    tooltip: {
      trigger: 'item',
      triggerOn: 'mousemove'
    },
    series: [
      {
        type: 'sankey',
        data: [
          { name: '首页访问' },
          { name: '商品分类' },
          { name: '商品详情' },
          { name: '购物车' },
          { name: '订单确认' },
          { name: '支付成功' },
          { name: '退出' }
        ],
        links: [
          { source: '首页访问', target: '商品分类', value: 1000 },
          { source: '首页访问', target: '商品详情', value: 800 },
          { source: '首页访问', target: '退出', value: 200 },
          { source: '商品分类', target: '商品详情', value: 600 },
          { source: '商品分类', target: '退出', value: 400 },
          { source: '商品详情', target: '购物车', value: 300 },
          { source: '商品详情', target: '退出', value: 1100 },
          { source: '购物车', target: '订单确认', value: 250 },
          { source: '购物车', target: '退出', value: 50 },
          { source: '订单确认', target: '支付成功', value: 200 },
          { source: '订单确认', target: '退出', value: 50 }
        ],
        emphasis: {
          focus: 'adjacency'
        },
        lineStyle: {
          color: 'gradient',
          curveness: 0.5
        }
      }
    ]
  }
  chart.setOption(option)
}

const initDeviceChart = () => {
  if (!deviceChart.value) return

  const chart = echarts.init(deviceChart.value)
  const option = {
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b} : {c} ({d}%)'
    },
    series: [
      {
        name: '设备类型',
        type: 'pie',
        radius: '60%',
        data: [
          { value: 18456, name: '手机端' },
          { value: 6789, name: '平板端' },
          { value: 3700, name: '电脑端' }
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
  chart.setOption(option)
}

const initPageHeatmapChart = () => {
  if (!pageHeatmapChart.value) return

  const chart = echarts.init(pageHeatmapChart.value)

  const pages = ['首页', '分类页', '商品详情', '购物车', '个人中心', '订单页', '搜索页', '支付页']
  const hours = ['00', '02', '04', '06', '08', '10', '12', '14', '16', '18', '20', '22']

  const data = []
  for (let i = 0; i < pages.length; i++) {
    for (let j = 0; j < hours.length; j++) {
      data.push([j, i, Math.floor(Math.random() * 100)])
    }
  }

  const option = {
    tooltip: {
      position: 'top'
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
      data: pages,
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
      bottom: '15%'
    },
    series: [
      {
        name: '访问量',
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
      }
    ]
  }
  chart.setOption(option)
}

const initTimeDistributionChart = () => {
  if (!timeDistributionChart.value) return

  const chart = echarts.init(timeDistributionChart.value)
  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    xAxis: {
      type: 'category',
      data: ['00-02', '02-04', '04-06', '06-08', '08-10', '10-12', '12-14', '14-16', '16-18', '18-20', '20-22', '22-24']
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        type: 'bar',
        data: [120, 80, 60, 200, 450, 800, 1200, 1500, 1800, 2100, 1600, 800],
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#83bff6' },
            { offset: 0.5, color: '#188df0' },
            { offset: 1, color: '#188df0' }
          ])
        }
      }
    ]
  }
  chart.setOption(option)
}

const initUserPathChart = () => {
  if (!userPathChart.value) return

  const chart = echarts.init(userPathChart.value)
  const option = {
    tooltip: {
      trigger: 'item'
    },
    series: [
      {
        type: 'graph',
        layout: 'force',
        symbolSize: 50,
        roam: true,
        label: {
          show: true
        },
        edgeSymbol: ['circle', 'arrow'],
        edgeSymbolSize: [4, 10],
        edgeLabel: {
          fontSize: 12
        },
        data: [
          { name: '首页', x: 300, y: 300, category: 0 },
          { name: '分类页', x: 800, y: 300, category: 1 },
          { name: '商品详情', x: 550, y: 100, category: 2 },
          { name: '购物车', x: 550, y: 500, category: 3 },
          { name: '订单页', x: 100, y: 200, category: 4 },
          { name: '支付页', x: 100, y: 400, category: 5 }
        ],
        links: [
          { source: 0, target: 1, value: 1000 },
          { source: 0, target: 2, value: 800 },
          { source: 1, target: 2, value: 600 },
          { source: 2, target: 3, value: 300 },
          { source: 3, target: 4, value: 250 },
          { source: 4, target: 5, value: 200 }
        ],
        categories: [
          { name: '入口页' },
          { name: '浏览页' },
          { name: '详情页' },
          { name: '购买页' },
          { name: '订单页' },
          { name: '支付页' }
        ],
        force: {
          repulsion: 2000
        }
      }
    ]
  }
  chart.setOption(option)
}

const initConversionFunnelChart = () => {
  if (!conversionFunnelChart.value) return

  const chart = echarts.init(conversionFunnelChart.value)
  const option = {
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b} : {c}'
    },
    series: [
      {
        name: '转化漏斗',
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
            fontSize: 16
          }
        },
        data: [
          { value: 100, name: '访问用户' },
          { value: 80, name: '浏览商品' },
          { value: 60, name: '加入购物车' },
          { value: 40, name: '提交订单' },
          { value: 20, name: '完成支付' }
        ]
      }
    ]
  }
  chart.setOption(option)
}

const initBehaviorTimelineChart = () => {
  if (!behaviorTimelineChart.value) return

  const chart = echarts.init(behaviorTimelineChart.value)
  const option = {
    tooltip: {
      trigger: 'axis'
    },
    xAxis: {
      type: 'category',
      data: ['14:00', '14:05', '14:10', '14:15', '14:20', '14:25', '14:30']
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '页面访问',
        type: 'line',
        data: [1, 2, 1, 3, 2, 1, 1],
        smooth: true
      }
    ]
  }
  chart.setOption(option)
}

const updateFlowChart = () => {
  console.log('更新用户流程图：', flowPeriod.value)
  initUserFlowChart()
}

// 生命周期
onMounted(() => {
  nextTick(() => {
    initUserFlowChart()
    initDeviceChart()
    initPageHeatmapChart()
    initTimeDistributionChart()
    initUserPathChart()
    initConversionFunnelChart()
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
  align-items: center;
  margin-bottom: 20px;

  h2 {
    margin: 0;
    color: #303133;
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

      &.pv {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      }

      &.uv {
        background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
      }

      &.avg-time {
        background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
      }

      &.bounce-rate {
        background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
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

.performance-card {
  margin-bottom: 20px;

  .performance-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    gap: 20px;

    .performance-item {
      .performance-label {
        font-weight: 500;
        color: #303133;
        margin-bottom: 8px;
      }

      .performance-value {
        font-size: 20px;
        font-weight: bold;
        color: #409EFF;
        margin-bottom: 10px;
      }
    }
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

.page-path {
  display: inline-block;
  max-width: 180px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.pagination-wrapper {
  margin-top: 20px;
  display: flex;
  justify-content: center;
}

.behavior-detail {
  .behavior-timeline {
    margin-top: 20px;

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

:deep(.el-progress-bar__outer) {
  border-radius: 10px;
}
</style>