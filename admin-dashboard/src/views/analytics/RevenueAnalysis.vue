<template>
  <div class="revenue-analysis">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-content">
        <div>
          <h1>收益分析</h1>
          <p class="page-description">分析收入趋势、利润率和财务指标，优化业务盈利能力</p>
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
          <el-button type="primary" @click="exportFinancialData">
            <el-icon><Download /></el-icon>
            导出财务报表
          </el-button>
          <el-button @click="refreshData">
            <el-icon><Refresh /></el-icon>
            刷新
          </el-button>
        </div>
      </div>
    </div>

    <!-- 核心财务指标 -->
    <div class="metrics-grid">
      <div
        v-for="metric in revenueMetrics"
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
              {{ formatCurrency(metric.value) }}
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
        <!-- 收入趋势图 -->
        <el-col :span="16">
          <div class="chart-card">
            <div class="chart-header">
              <h3>收入趋势分析</h3>
              <div class="chart-controls">
                <el-radio-group v-model="revenueTimeRange" @change="updateRevenueChart">
                  <el-radio-button label="7d">7天</el-radio-button>
                  <el-radio-button label="30d">30天</el-radio-button>
                  <el-radio-button label="90d">90天</el-radio-button>
                  <el-radio-button label="1y">1年</el-radio-button>
                </el-radio-group>
                <el-button text @click="showRevenueDetails = true">
                  详细数据
                </el-button>
              </div>
            </div>
            <div ref="revenueTrendChart" class="chart-container"></div>
          </div>
        </el-col>

        <!-- 利润率分析 -->
        <el-col :span="8">
          <div class="chart-card">
            <div class="chart-header">
              <h3>利润率分析</h3>
              <el-button text @click="showProfitDetails = true">
                详细
              </el-button>
            </div>
            <div class="profit-stats">
              <div class="profit-item">
                <div class="profit-label">毛利润率</div>
                <div class="profit-value">{{ profitData.grossMargin }}%</div>
                <div class="profit-change positive">+{{ profitData.grossMarginChange }}%</div>
              </div>
              <div class="profit-item">
                <div class="profit-label">净利润率</div>
                <div class="profit-value">{{ profitData.netMargin }}%</div>
                <div class="profit-change positive">+{{ profitData.netMarginChange }}%</div>
              </div>
              <div class="profit-item">
                <div class="profit-label">营业利润率</div>
                <div class="profit-value">{{ profitData.operatingMargin }}%</div>
                <div class="profit-change negative">{{ profitData.operatingMarginChange }}%</div>
              </div>
            </div>
            <div ref="profitChart" class="chart-container" style="height: 200px;"></div>
          </div>
        </el-col>
      </el-row>

      <el-row :gutter="20" style="margin-top: 20px;">
        <!-- 产品收益贡献 -->
        <el-col :span="12">
          <div class="chart-card">
            <div class="chart-header">
              <h3>产品收益贡献</h3>
              <el-button text @click="showProductRevenue = true">
                详细分析
              </el-button>
            </div>
            <div ref="productRevenueChart" class="chart-container"></div>
          </div>
        </el-col>

        <!-- 成本结构分析 -->
        <el-col :span="12">
          <div class="chart-card">
            <div class="chart-header">
              <h3>成本结构分析</h3>
              <el-button text @click="showCostBreakdown = true">
                成本明细
              </el-button>
            </div>
            <div ref="costStructureChart" class="chart-container"></div>
          </div>
        </el-col>
      </el-row>

      <el-row :gutter="20" style="margin-top: 20px;">
        <!-- 渠道收益分析 -->
        <el-col :span="8">
          <div class="chart-card">
            <div class="chart-header">
              <h3>渠道收益分析</h3>
            </div>
            <div ref="channelRevenueChart" class="chart-container"></div>
          </div>
        </el-col>

        <!-- 收入预测 -->
        <el-col :span="8">
          <div class="chart-card">
            <div class="chart-header">
              <h3>收入预测</h3>
              <el-tag type="info" size="small">AI预测</el-tag>
            </div>
            <div ref="revenueForecastChart" class="chart-container"></div>
          </div>
        </el-col>

        <!-- 财务健康度 -->
        <el-col :span="8">
          <div class="chart-card">
            <div class="chart-header">
              <h3>财务健康度</h3>
              <el-button text @click="showHealthAnalysis = true">
                详细评估
              </el-button>
            </div>
            <div class="health-score">
              <div class="score-circle">
                <div class="score-number">{{ financialHealth.score }}</div>
                <div class="score-label">健康度评分</div>
              </div>
              <div class="health-indicators">
                <div class="indicator" :class="getHealthLevel(financialHealth.liquidity)">
                  <span>流动性</span>
                  <span>{{ financialHealth.liquidity }}</span>
                </div>
                <div class="indicator" :class="getHealthLevel(financialHealth.profitability)">
                  <span>盈利能力</span>
                  <span>{{ financialHealth.profitability }}</span>
                </div>
                <div class="indicator" :class="getHealthLevel(financialHealth.growth)">
                  <span>增长性</span>
                  <span>{{ financialHealth.growth }}</span>
                </div>
              </div>
            </div>
          </div>
        </el-col>
      </el-row>
    </div>

    <!-- 财务报表 -->
    <div class="table-section">
      <el-card>
        <template #header>
          <div class="table-header">
            <h3>财务明细报表</h3>
            <div class="table-actions">
              <el-select v-model="selectedPeriod" @change="handlePeriodChange" style="width: 120px;">
                <el-option label="本月" value="month" />
                <el-option label="本季度" value="quarter" />
                <el-option label="本年" value="year" />
              </el-select>
              <el-input
                v-model="searchKeyword"
                placeholder="搜索项目"
                style="width: 200px;"
                @input="handleSearch"
              >
                <template #prefix>
                  <el-icon><Search /></el-icon>
                </template>
              </el-input>
              <el-button @click="exportDetailedData">导出明细</el-button>
            </div>
          </div>
        </template>

        <el-table
          :data="filteredFinancialData"
          v-loading="loading"
          style="width: 100%"
          height="400"
          :summary-method="getSummaries"
          show-summary
        >
          <el-table-column prop="category" label="类别" width="120" fixed="left">
            <template #default="scope">
              <el-tag :type="getCategoryType(scope.row.category)">
                {{ scope.row.category }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="item" label="项目" min-width="150" />
          <el-table-column prop="revenue" label="收入" width="120" align="right">
            <template #default="scope">
              <span class="amount revenue">{{ formatCurrency(scope.row.revenue) }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="cost" label="成本" width="120" align="right">
            <template #default="scope">
              <span class="amount cost">{{ formatCurrency(scope.row.cost) }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="profit" label="利润" width="120" align="right">
            <template #default="scope">
              <span class="amount" :class="scope.row.profit > 0 ? 'profit' : 'loss'">
                {{ formatCurrency(scope.row.profit) }}
              </span>
            </template>
          </el-table-column>
          <el-table-column prop="margin" label="利润率" width="100" align="center">
            <template #default="scope">
              <span :class="scope.row.margin > 20 ? 'high-margin' : scope.row.margin > 10 ? 'medium-margin' : 'low-margin'">
                {{ scope.row.margin }}%
              </span>
            </template>
          </el-table-column>
          <el-table-column prop="growth" label="增长率" width="100" align="center">
            <template #default="scope">
              <div class="growth-indicator" :class="scope.row.growth > 0 ? 'up' : 'down'">
                <el-icon>
                  <component :is="scope.row.growth > 0 ? 'TrendCharts' : 'Minus'" />
                </el-icon>
                {{ Math.abs(scope.row.growth) }}%
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="trend" label="趋势" width="120" align="center">
            <template #default="scope">
              <div ref="miniTrendChart" :data-trend="scope.row.trendData" class="mini-trend"></div>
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

    <!-- 收入详情模态框 -->
    <el-dialog
      v-model="showRevenueDetails"
      title="收入详细数据"
      width="80%"
      top="5vh"
    >
      <div ref="detailedRevenueChart" style="height: 400px;"></div>
      <el-table :data="revenueDetailData" style="margin-top: 20px;">
        <el-table-column prop="date" label="日期" width="120" />
        <el-table-column prop="revenue" label="收入" width="120" align="right">
          <template #default="scope">
            {{ formatCurrency(scope.row.revenue) }}
          </template>
        </el-table-column>
        <el-table-column prop="orders" label="订单数" width="100" align="center" />
        <el-table-column prop="avgOrderValue" label="客单价" width="120" align="right">
          <template #default="scope">
            {{ formatCurrency(scope.row.avgOrderValue) }}
          </template>
        </el-table-column>
        <el-table-column prop="profit" label="利润" width="120" align="right">
          <template #default="scope">
            {{ formatCurrency(scope.row.profit) }}
          </template>
        </el-table-column>
      </el-table>
    </el-dialog>

    <!-- 产品收益详情 -->
    <el-dialog
      v-model="showProductRevenue"
      title="产品收益详细分析"
      width="70%"
    >
      <el-table :data="productRevenueData" style="width: 100%">
        <el-table-column prop="product" label="产品" width="200" />
        <el-table-column prop="revenue" label="收入" width="120" align="right">
          <template #default="scope">
            {{ formatCurrency(scope.row.revenue) }}
          </template>
        </el-table-column>
        <el-table-column prop="cost" label="成本" width="120" align="right">
          <template #default="scope">
            {{ formatCurrency(scope.row.cost) }}
          </template>
        </el-table-column>
        <el-table-column prop="profit" label="利润" width="120" align="right">
          <template #default="scope">
            {{ formatCurrency(scope.row.profit) }}
          </template>
        </el-table-column>
        <el-table-column prop="margin" label="利润率" width="100" align="center">
          <template #default="scope">
            {{ scope.row.margin }}%
          </template>
        </el-table-column>
        <el-table-column prop="contribution" label="贡献率" width="100" align="center">
          <template #default="scope">
            {{ scope.row.contribution }}%
          </template>
        </el-table-column>
      </el-table>
    </el-dialog>

    <!-- 成本明细 -->
    <el-dialog
      v-model="showCostBreakdown"
      title="成本明细分析"
      width="60%"
    >
      <div ref="detailedCostChart" style="height: 300px; margin-bottom: 20px;"></div>
      <el-table :data="costBreakdownData" style="width: 100%">
        <el-table-column prop="category" label="成本类别" width="150" />
        <el-table-column prop="amount" label="金额" width="120" align="right">
          <template #default="scope">
            {{ formatCurrency(scope.row.amount) }}
          </template>
        </el-table-column>
        <el-table-column prop="percentage" label="占比" width="100" align="center">
          <template #default="scope">
            {{ scope.row.percentage }}%
          </template>
        </el-table-column>
        <el-table-column prop="change" label="环比变化" width="120" align="center">
          <template #default="scope">
            <span :class="scope.row.change > 0 ? 'cost-increase' : 'cost-decrease'">
              {{ scope.row.change > 0 ? '+' : '' }}{{ scope.row.change }}%
            </span>
          </template>
        </el-table-column>
      </el-table>
    </el-dialog>

    <!-- 财务健康度分析 -->
    <el-dialog
      v-model="showHealthAnalysis"
      title="财务健康度详细分析"
      width="70%"
    >
      <div class="health-analysis">
        <div class="health-section">
          <h4>流动性分析</h4>
          <div class="health-metrics">
            <div class="metric-item">
              <span>流动比率</span>
              <span>{{ healthDetails.currentRatio }}</span>
            </div>
            <div class="metric-item">
              <span>速动比率</span>
              <span>{{ healthDetails.quickRatio }}</span>
            </div>
            <div class="metric-item">
              <span>现金比率</span>
              <span>{{ healthDetails.cashRatio }}</span>
            </div>
          </div>
        </div>
        <div class="health-section">
          <h4>盈利能力分析</h4>
          <div class="health-metrics">
            <div class="metric-item">
              <span>资产收益率</span>
              <span>{{ healthDetails.roa }}%</span>
            </div>
            <div class="metric-item">
              <span>权益收益率</span>
              <span>{{ healthDetails.roe }}%</span>
            </div>
            <div class="metric-item">
              <span>销售净利率</span>
              <span>{{ healthDetails.netProfitMargin }}%</span>
            </div>
          </div>
        </div>
        <div class="health-section">
          <h4>增长性分析</h4>
          <div class="health-metrics">
            <div class="metric-item">
              <span>收入增长率</span>
              <span>{{ healthDetails.revenueGrowth }}%</span>
            </div>
            <div class="metric-item">
              <span>利润增长率</span>
              <span>{{ healthDetails.profitGrowth }}%</span>
            </div>
            <div class="metric-item">
              <span>资产增长率</span>
              <span>{{ healthDetails.assetGrowth }}%</span>
            </div>
          </div>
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
  Download,
  Refresh,
  Search,
  ArrowUp,
  ArrowDown,
  TrendCharts,
  Minus,
  Money,
  Coin,
  PieChart,
  DataBoard
} from '@element-plus/icons-vue'

// 响应式数据
const loading = ref(false)
const dateRange = ref<[string, string]>(['2024-01-01', '2024-01-31'])
const revenueTimeRange = ref('30d')
const selectedPeriod = ref('month')
const searchKeyword = ref('')
const currentPage = ref(1)
const pageSize = ref(20)
const totalPages = ref(1000)

// 模态框状态
const showRevenueDetails = ref(false)
const showProductRevenue = ref(false)
const showCostBreakdown = ref(false)
const showProfitDetails = ref(false)
const showHealthAnalysis = ref(false)

// 图表引用
const revenueTrendChart = ref<HTMLElement>()
const profitChart = ref<HTMLElement>()
const productRevenueChart = ref<HTMLElement>()
const costStructureChart = ref<HTMLElement>()
const channelRevenueChart = ref<HTMLElement>()
const revenueForecastChart = ref<HTMLElement>()
const detailedRevenueChart = ref<HTMLElement>()
const detailedCostChart = ref<HTMLElement>()

// 核心收益指标
const revenueMetrics = reactive([
  {
    label: '总收入',
    value: 2456789,
    unit: '元',
    trend: 25.6,
    icon: 'Money',
    color: '#409EFF'
  },
  {
    label: '月收入',
    value: 234567,
    unit: '元',
    trend: 18.2,
    icon: 'Coin',
    color: '#67C23A'
  },
  {
    label: '毛利润',
    value: 987654,
    unit: '元',
    trend: 12.8,
    icon: 'PieChart',
    color: '#E6A23C'
  },
  {
    label: '净利润',
    value: 543210,
    unit: '元',
    trend: 8.5,
    icon: 'DataBoard',
    color: '#F56C6C'
  },
  {
    label: '利润率',
    value: 32.4,
    unit: '%',
    trend: 3.1,
    icon: 'TrendCharts',
    color: '#909399'
  },
  {
    label: '客单价',
    value: 456,
    unit: '元',
    trend: 12.7,
    icon: 'Money',
    color: '#B370F0'
  }
])

// 利润数据
const profitData = reactive({
  grossMargin: 42.8,
  grossMarginChange: 3.2,
  netMargin: 22.1,
  netMarginChange: 1.8,
  operatingMargin: 28.5,
  operatingMarginChange: -0.5
})

// 财务健康度
const financialHealth = reactive({
  score: 85,
  liquidity: 92,
  profitability: 78,
  growth: 85
})

// 健康度详情
const healthDetails = reactive({
  currentRatio: 2.45,
  quickRatio: 1.89,
  cashRatio: 0.76,
  roa: 12.8,
  roe: 18.5,
  netProfitMargin: 22.1,
  revenueGrowth: 25.6,
  profitGrowth: 18.2,
  assetGrowth: 15.3
})

// 财务明细数据
const financialData = reactive([
  {
    category: '产品销售',
    item: '电子产品',
    revenue: 1245678,
    cost: 876543,
    profit: 369135,
    margin: 29.6,
    growth: 18.5,
    trendData: [100, 120, 110, 135, 150, 165, 180]
  },
  {
    category: '服务收入',
    item: '技术服务',
    revenue: 456789,
    cost: 234567,
    profit: 222222,
    margin: 48.7,
    growth: 25.3,
    trendData: [80, 95, 88, 105, 120, 135, 145]
  },
  {
    category: '产品销售',
    item: '家居用品',
    revenue: 345678,
    cost: 245678,
    profit: 100000,
    margin: 28.9,
    growth: 12.8,
    trendData: [60, 65, 70, 68, 75, 80, 85]
  },
  {
    category: '广告收入',
    item: '平台广告',
    revenue: 234567,
    cost: 123456,
    profit: 111111,
    margin: 47.4,
    growth: 35.2,
    trendData: [30, 45, 40, 55, 65, 75, 90]
  },
  {
    category: '服务收入',
    item: '会员服务',
    revenue: 123456,
    cost: 56789,
    profit: 66667,
    margin: 54.0,
    growth: 42.6,
    trendData: [20, 25, 30, 35, 40, 50, 60]
  }
])

// 收入详情数据
const revenueDetailData = reactive([
  {
    date: '2024-01-28',
    revenue: 89765,
    orders: 234,
    avgOrderValue: 383.5,
    profit: 26929
  },
  {
    date: '2024-01-27',
    revenue: 76543,
    orders: 198,
    avgOrderValue: 386.6,
    profit: 22963
  },
  {
    date: '2024-01-26',
    revenue: 82456,
    orders: 215,
    avgOrderValue: 383.5,
    profit: 24737
  }
])

// 产品收益数据
const productRevenueData = reactive([
  {
    product: '智能手机',
    revenue: 456789,
    cost: 289654,
    profit: 167135,
    margin: 36.6,
    contribution: 18.5
  },
  {
    product: '笔记本电脑',
    revenue: 389654,
    cost: 245678,
    profit: 143976,
    margin: 36.9,
    contribution: 15.8
  },
  {
    product: '智能手表',
    revenue: 234567,
    cost: 145678,
    profit: 88889,
    margin: 37.9,
    contribution: 9.5
  }
])

// 成本明细数据
const costBreakdownData = reactive([
  {
    category: '原材料成本',
    amount: 876543,
    percentage: 45.2,
    change: 8.5
  },
  {
    category: '人工成本',
    amount: 456789,
    percentage: 23.5,
    change: 12.3
  },
  {
    category: '运营成本',
    amount: 345678,
    percentage: 17.8,
    change: -3.2
  },
  {
    category: '营销成本',
    amount: 234567,
    percentage: 12.1,
    change: 15.6
  },
  {
    category: '其他成本',
    amount: 34567,
    percentage: 1.8,
    change: -8.9
  }
])

// 计算属性
const filteredFinancialData = computed(() => {
  if (!searchKeyword.value) return financialData
  return financialData.filter(item =>
    item.item.toLowerCase().includes(searchKeyword.value.toLowerCase()) ||
    item.category.toLowerCase().includes(searchKeyword.value.toLowerCase())
  )
})

// 工具函数
const formatCurrency = (amount: number): string => {
  if (amount >= 10000) {
    return '¥' + (amount / 10000).toFixed(1) + 'w'
  }
  return '¥' + amount.toLocaleString()
}

const getCategoryType = (category: string): string => {
  const typeMap: Record<string, string> = {
    '产品销售': 'primary',
    '服务收入': 'success',
    '广告收入': 'warning',
    '其他收入': 'info'
  }
  return typeMap[category] || 'default'
}

const getHealthLevel = (score: number): string => {
  if (score >= 80) return 'excellent'
  if (score >= 60) return 'good'
  if (score >= 40) return 'fair'
  return 'poor'
}

// 表格汇总方法
const getSummaries = (param: any) => {
  const { columns, data } = param
  const sums: any[] = []
  columns.forEach((column: any, index: number) => {
    if (index === 0) {
      sums[index] = '合计'
      return
    }
    const values = data.map((item: any) => Number(item[column.property]))
    if (!values.every((value: any) => Number.isNaN(value))) {
      sums[index] = formatCurrency(values.reduce((prev: number, curr: number) => {
        const value = Number(curr)
        if (!Number.isNaN(value)) {
          return prev + curr
        } else {
          return prev
        }
      }, 0))
    } else {
      sums[index] = '--'
    }
  })
  return sums
}

// 初始化收入趋势图表
const initRevenueTrendChart = () => {
  if (!revenueTrendChart.value) return

  const chart = echarts.init(revenueTrendChart.value)
  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'cross'
      }
    },
    legend: {
      data: ['收入', '成本', '利润']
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
    yAxis: {
      type: 'value',
      name: '金额(万元)'
    },
    series: [
      {
        name: '收入',
        type: 'line',
        data: Array.from({ length: 30 }, () => Math.floor(Math.random() * 50 + 100)),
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
        name: '成本',
        type: 'line',
        data: Array.from({ length: 30 }, () => Math.floor(Math.random() * 30 + 60)),
        smooth: true,
        lineStyle: {
          color: '#F56C6C'
        }
      },
      {
        name: '利润',
        type: 'line',
        data: Array.from({ length: 30 }, () => Math.floor(Math.random() * 20 + 25)),
        smooth: true,
        lineStyle: {
          color: '#67C23A'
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

// 初始化利润图表
const initProfitChart = () => {
  if (!profitChart.value) return

  const chart = echarts.init(profitChart.value)
  const option = {
    tooltip: {
      trigger: 'item'
    },
    series: [
      {
        type: 'gauge',
        radius: '80%',
        min: 0,
        max: 100,
        detail: {
          formatter: '{value}%',
          fontSize: 16,
          color: '#409EFF'
        },
        data: [
          {
            value: profitData.netMargin,
            name: '净利润率'
          }
        ],
        axisLine: {
          lineStyle: {
            width: 8,
            color: [
              [0.3, '#F56C6C'],
              [0.7, '#E6A23C'],
              [1, '#67C23A']
            ]
          }
        },
        pointer: {
          itemStyle: {
            color: '#409EFF'
          }
        }
      }
    ]
  }

  chart.setOption(option)
}

// 初始化产品收益图表
const initProductRevenueChart = () => {
  if (!productRevenueChart.value) return

  const chart = echarts.init(productRevenueChart.value)
  const option = {
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b}: ¥{c} ({d}%)'
    },
    legend: {
      bottom: 0,
      left: 'center'
    },
    series: [
      {
        name: '产品收益',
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
          { value: 456789, name: '智能手机', itemStyle: { color: '#409EFF' } },
          { value: 389654, name: '笔记本电脑', itemStyle: { color: '#67C23A' } },
          { value: 234567, name: '智能手表', itemStyle: { color: '#E6A23C' } },
          { value: 189234, name: '平板电脑', itemStyle: { color: '#F56C6C' } },
          { value: 123456, name: '其他产品', itemStyle: { color: '#909399' } }
        ]
      }
    ]
  }

  chart.setOption(option)
}

// 初始化成本结构图表
const initCostStructureChart = () => {
  if (!costStructureChart.value) return

  const chart = echarts.init(costStructureChart.value)
  const option = {
    tooltip: {
      trigger: 'item',
      formatter: '{b}: ¥{c} ({d}%)'
    },
    series: [
      {
        type: 'pie',
        radius: '70%',
        data: costBreakdownData.map((item, index) => ({
          value: item.amount,
          name: item.category,
          itemStyle: {
            color: ['#409EFF', '#67C23A', '#E6A23C', '#F56C6C', '#909399'][index]
          }
        })),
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

// 初始化渠道收益图表
const initChannelRevenueChart = () => {
  if (!channelRevenueChart.value) return

  const chart = echarts.init(channelRevenueChart.value)
  const option = {
    tooltip: {
      trigger: 'item'
    },
    series: [
      {
        type: 'pie',
        radius: '70%',
        data: [
          { value: 45.6, name: '线上商城', itemStyle: { color: '#409EFF' } },
          { value: 28.4, name: '实体店', itemStyle: { color: '#67C23A' } },
          { value: 15.8, name: '第三方平台', itemStyle: { color: '#E6A23C' } },
          { value: 10.2, name: '其他渠道', itemStyle: { color: '#F56C6C' } }
        ],
        label: {
          formatter: '{b}\n{d}%'
        }
      }
    ]
  }

  chart.setOption(option)
}

// 初始化收入预测图表
const initRevenueForecastChart = () => {
  if (!revenueForecastChart.value) return

  const chart = echarts.init(revenueForecastChart.value)
  const option = {
    tooltip: {
      trigger: 'axis'
    },
    xAxis: {
      type: 'category',
      data: ['实际', '预测1月', '预测2月', '预测3月', '预测4月', '预测5月', '预测6月']
    },
    yAxis: {
      type: 'value',
      name: '收入(万元)'
    },
    series: [
      {
        type: 'bar',
        data: [
          { value: 234, itemStyle: { color: '#409EFF' } },
          { value: 245, itemStyle: { color: '#E6A23C' } },
          { value: 256, itemStyle: { color: '#E6A23C' } },
          { value: 268, itemStyle: { color: '#E6A23C' } },
          { value: 280, itemStyle: { color: '#E6A23C' } },
          { value: 294, itemStyle: { color: '#E6A23C' } },
          { value: 309, itemStyle: { color: '#E6A23C' } }
        ]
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

const handlePeriodChange = () => {
  console.log('期间变化:', selectedPeriod.value)
  refreshData()
}

const updateRevenueChart = () => {
  console.log('更新收入图表:', revenueTimeRange.value)
  initRevenueTrendChart()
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

const exportFinancialData = () => {
  // 准备导出数据
  const exportData = [
    ['指标', '数值', '单位', '趋势'],
    ...revenueMetrics.map(metric => [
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
  link.download = `财务报表_${new Date().toLocaleDateString()}.csv`
  link.click()

  ElMessage.success('财务报表导出成功')
}

const exportDetailedData = () => {
  const exportData = [
    ['类别', '项目', '收入', '成本', '利润', '利润率', '增长率'],
    ...financialData.map(item => [
      item.category,
      item.item,
      formatCurrency(item.revenue),
      formatCurrency(item.cost),
      formatCurrency(item.profit),
      `${item.margin}%`,
      `${item.growth > 0 ? '+' : ''}${item.growth}%`
    ])
  ]

  const BOM = '\uFEFF'
  const csvContent = BOM + exportData.map(row => row.join(',')).join('\n')

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = `财务明细_${new Date().toLocaleDateString()}.csv`
  link.click()

  ElMessage.success('财务明细导出成功')
}

// 生命周期
onMounted(() => {
  nextTick(() => {
    initRevenueTrendChart()
    initProfitChart()
    initProductRevenueChart()
    initCostStructureChart()
    initChannelRevenueChart()
    initRevenueForecastChart()
  })
})
</script>

<style scoped>
.revenue-analysis {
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

.chart-controls {
  display: flex;
  gap: 12px;
  align-items: center;
}

.chart-container {
  height: 320px;
}

.profit-stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  margin-bottom: 20px;
}

.profit-item {
  text-align: center;
  padding: 12px;
  background: #f8f9fa;
  border-radius: 6px;
}

.profit-label {
  font-size: 12px;
  color: #666;
  margin-bottom: 4px;
}

.profit-value {
  font-size: 20px;
  font-weight: 600;
  color: #333;
  margin-bottom: 4px;
}

.profit-change {
  font-size: 12px;
  padding: 2px 6px;
  border-radius: 4px;
}

.profit-change.positive {
  color: #52c41a;
  background: rgba(82, 196, 26, 0.1);
}

.profit-change.negative {
  color: #f5222d;
  background: rgba(245, 34, 45, 0.1);
}

.health-score {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
}

.score-circle {
  text-align: center;
  padding: 20px;
  border: 4px solid #409EFF;
  border-radius: 50%;
  width: 120px;
  height: 120px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.score-number {
  font-size: 32px;
  font-weight: 600;
  color: #409EFF;
}

.score-label {
  font-size: 12px;
  color: #666;
  margin-top: 4px;
}

.health-indicators {
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
}

.indicator {
  display: flex;
  justify-content: space-between;
  padding: 8px 12px;
  border-radius: 4px;
  font-size: 12px;
}

.indicator.excellent {
  background: rgba(82, 196, 26, 0.1);
  color: #52c41a;
}

.indicator.good {
  background: rgba(64, 158, 255, 0.1);
  color: #409EFF;
}

.indicator.fair {
  background: rgba(230, 162, 60, 0.1);
  color: #E6A23C;
}

.indicator.poor {
  background: rgba(245, 108, 108, 0.1);
  color: #F56C6C;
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

.amount {
  font-weight: 500;
}

.amount.revenue {
  color: #409EFF;
}

.amount.cost {
  color: #F56C6C;
}

.amount.profit {
  color: #67C23A;
}

.amount.loss {
  color: #F56C6C;
}

.high-margin {
  color: #67C23A;
  font-weight: 500;
}

.medium-margin {
  color: #E6A23C;
}

.low-margin {
  color: #F56C6C;
}

.growth-indicator {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
}

.growth-indicator.up {
  color: #52c41a;
}

.growth-indicator.down {
  color: #f5222d;
}

.mini-trend {
  height: 30px;
  width: 80px;
}

.table-pagination {
  margin-top: 16px;
  display: flex;
  justify-content: flex-end;
}

.health-analysis {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
}

.health-section h4 {
  font-size: 16px;
  color: #333;
  margin-bottom: 16px;
  padding-bottom: 8px;
  border-bottom: 2px solid #409EFF;
}

.health-metrics {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.metric-item {
  display: flex;
  justify-content: space-between;
  padding: 8px;
  background: #f8f9fa;
  border-radius: 4px;
}

.cost-increase {
  color: #f5222d;
}

.cost-decrease {
  color: #52c41a;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .revenue-analysis {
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

  .profit-stats {
    grid-template-columns: 1fr;
  }

  .health-analysis {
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