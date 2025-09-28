<template>
  <div class="conversion-analysis">
    <!-- 页面头部 -->
    <div class="page-header">
      <el-row :gutter="20" align="middle">
        <el-col :span="18">
          <h1><el-icon><TrendCharts /></el-icon> 转化分析</h1>
          <p class="page-description">深度分析用户转化漏斗、购买流程和关键转化指标，优化转化路径</p>
        </el-col>
        <el-col :span="6">
          <div class="header-actions">
            <el-button type="primary" :icon="Download" @click="exportData">导出报告</el-button>
            <el-button type="success" :icon="Refresh" @click="refreshData">刷新数据</el-button>
          </div>
        </el-col>
      </el-row>
    </div>

    <!-- 核心指标卡片 -->
    <el-row :gutter="20" class="metrics-row">
      <el-col :span="6" v-for="(metric, index) in conversionMetrics" :key="index">
        <el-card class="metric-card" :body-style="{ padding: '20px' }">
          <div class="metric-content">
            <div class="metric-icon" :style="{ backgroundColor: metric.color + '20', color: metric.color }">
              <el-icon :size="24"><component :is="metric.icon" /></el-icon>
            </div>
            <div class="metric-info">
              <div class="metric-label">{{ metric.label }}</div>
              <div class="metric-value">{{ metric.value }}{{ metric.unit }}</div>
              <div class="metric-trend" :class="metric.trend > 0 ? 'positive' : 'negative'">
                <el-icon><CaretTop v-if="metric.trend > 0" /><CaretBottom v-else /></el-icon>
                {{ Math.abs(metric.trend) }}%
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 转化漏斗图表 -->
    <el-row :gutter="20" class="charts-row">
      <el-col :span="12">
        <el-card class="chart-card">
          <template #header>
            <div class="card-header">
              <span><el-icon><FunnelPlot /></el-icon> 转化漏斗分析</span>
              <el-select v-model="selectedPeriod" placeholder="选择时间段" size="small" style="width: 120px">
                <el-option label="最近7天" value="7d" />
                <el-option label="最近30天" value="30d" />
                <el-option label="最近90天" value="90d" />
              </el-select>
            </div>
          </template>
          <div id="funnelChart" style="width: 100%; height: 400px;"></div>
        </el-card>
      </el-col>

      <el-col :span="12">
        <el-card class="chart-card">
          <template #header>
            <div class="card-header">
              <span><el-icon><Histogram /></el-icon> 转化趋势分析</span>
              <el-button-group size="small">
                <el-button :type="trendType === 'daily' ? 'primary' : 'default'" @click="changeTrendType('daily')">日</el-button>
                <el-button :type="trendType === 'weekly' ? 'primary' : 'default'" @click="changeTrendType('weekly')">周</el-button>
                <el-button :type="trendType === 'monthly' ? 'primary' : 'default'" @click="changeTrendType('monthly')">月</el-button>
              </el-button-group>
            </div>
          </template>
          <div id="trendChart" style="width: 100%; height: 400px;"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 转化路径和用户分群 -->
    <el-row :gutter="20" class="charts-row">
      <el-col :span="8">
        <el-card class="chart-card">
          <template #header>
            <div class="card-header">
              <span><el-icon><Share /></el-icon> 转化路径分析</span>
            </div>
          </template>
          <div id="pathChart" style="width: 100%; height: 350px;"></div>
        </el-card>
      </el-col>

      <el-col :span="8">
        <el-card class="chart-card">
          <template #header>
            <div class="card-header">
              <span><el-icon><UserFilled /></el-icon> 用户分群转化</span>
            </div>
          </template>
          <div id="segmentChart" style="width: 100%; height: 350px;"></div>
        </el-card>
      </el-col>

      <el-col :span="8">
        <el-card class="chart-card">
          <template #header>
            <div class="card-header">
              <span><el-icon><Timer /></el-icon> 时间分布分析</span>
            </div>
          </template>
          <div id="timeChart" style="width: 100%; height: 350px;"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- A/B测试和目标追踪 -->
    <el-row :gutter="20" class="content-row">
      <el-col :span="12">
        <el-card class="data-card">
          <template #header>
            <div class="card-header">
              <span><el-icon><Operation /></el-icon> A/B测试管理</span>
              <el-button type="primary" size="small" @click="showCreateABTest = true">创建测试</el-button>
            </div>
          </template>
          <el-table :data="abTests" style="width: 100%" size="small">
            <el-table-column prop="name" label="测试名称" width="140" />
            <el-table-column prop="type" label="测试类型" width="100" />
            <el-table-column prop="status" label="状态" width="80">
              <template #default="scope">
                <el-tag :type="scope.row.status === '进行中' ? 'success' : scope.row.status === '已完成' ? 'info' : 'warning'" size="small">
                  {{ scope.row.status }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="conversionA" label="版本A转化率" width="100" />
            <el-table-column prop="conversionB" label="版本B转化率" width="100" />
            <el-table-column prop="improvement" label="提升度" width="80">
              <template #default="scope">
                <span :class="scope.row.improvement > 0 ? 'positive' : 'negative'">
                  {{ scope.row.improvement > 0 ? '+' : '' }}{{ scope.row.improvement }}%
                </span>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="120">
              <template #default="scope">
                <el-button type="text" size="small" @click="viewABTest(scope.row)">查看</el-button>
                <el-button type="text" size="small" @click="editABTest(scope.row)">编辑</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>

      <el-col :span="12">
        <el-card class="data-card">
          <template #header>
            <div class="card-header">
              <span><el-icon><Flag /></el-icon> 转化目标追踪</span>
              <el-button type="primary" size="small" @click="showCreateGoal = true">设置目标</el-button>
            </div>
          </template>
          <el-table :data="conversionGoals" style="width: 100%" size="small">
            <el-table-column prop="name" label="目标名称" width="120" />
            <el-table-column prop="target" label="目标值" width="80" />
            <el-table-column prop="current" label="当前值" width="80" />
            <el-table-column prop="progress" label="完成度" width="100">
              <template #default="scope">
                <el-progress :percentage="scope.row.progress" :color="scope.row.progress >= 100 ? '#67c23a' : '#409eff'" size="small" />
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态" width="80">
              <template #default="scope">
                <el-tag :type="scope.row.status === '已达成' ? 'success' : scope.row.status === '进行中' ? 'primary' : 'warning'" size="small">
                  {{ scope.row.status }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="100">
              <template #default="scope">
                <el-button type="text" size="small" @click="editGoal(scope.row)">编辑</el-button>
                <el-button type="text" size="small" @click="deleteGoal(scope.row)" style="color: #f56c6c;">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>

    <!-- 详细转化数据表格 -->
    <el-card class="data-card">
      <template #header>
        <div class="card-header">
          <span><el-icon><Grid /></el-icon> 详细转化数据</span>
          <div class="header-actions">
            <el-input v-model="searchText" placeholder="搜索..." size="small" style="width: 200px; margin-right: 10px;" clearable>
              <template #prefix><el-icon><Search /></el-icon></template>
            </el-input>
            <el-button type="primary" size="small" @click="exportTableData">导出数据</el-button>
          </div>
        </div>
      </template>
      <el-table :data="filteredConversionData" style="width: 100%" size="small" stripe>
        <el-table-column prop="date" label="日期" width="100" sortable />
        <el-table-column prop="channel" label="渠道" width="100" />
        <el-table-column prop="visitors" label="访客数" width="80" sortable />
        <el-table-column prop="productViews" label="商品浏览" width="100" sortable />
        <el-table-column prop="cartAdds" label="加购物车" width="100" sortable />
        <el-table-column prop="checkouts" label="开始结算" width="100" sortable />
        <el-table-column prop="orders" label="完成订单" width="100" sortable />
        <el-table-column prop="conversionRate" label="整体转化率" width="110" sortable>
          <template #default="scope">
            <span style="color: #409eff; font-weight: bold;">{{ scope.row.conversionRate }}%</span>
          </template>
        </el-table-column>
        <el-table-column prop="revenue" label="收入" width="100" sortable>
          <template #default="scope">
            <span style="color: #67c23a; font-weight: bold;">¥{{ scope.row.revenue.toLocaleString() }}</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="100" fixed="right">
          <template #default="scope">
            <el-button type="text" size="small" @click="viewDetail(scope.row)">查看详情</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="conversionData.length"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- A/B测试创建对话框 -->
    <el-dialog v-model="showCreateABTest" title="创建A/B测试" width="600px">
      <el-form :model="newABTest" label-width="100px">
        <el-form-item label="测试名称">
          <el-input v-model="newABTest.name" placeholder="请输入测试名称" />
        </el-form-item>
        <el-form-item label="测试类型">
          <el-select v-model="newABTest.type" placeholder="选择测试类型" style="width: 100%">
            <el-option label="页面设计" value="页面设计" />
            <el-option label="按钮样式" value="按钮样式" />
            <el-option label="文案内容" value="文案内容" />
            <el-option label="价格策略" value="价格策略" />
            <el-option label="推荐算法" value="推荐算法" />
          </el-select>
        </el-form-item>
        <el-form-item label="测试描述">
          <el-input v-model="newABTest.description" type="textarea" rows="3" placeholder="请描述测试内容和目标" />
        </el-form-item>
        <el-form-item label="流量分配">
          <el-slider v-model="newABTest.trafficSplit" range :min="0" :max="100" :step="5" />
          <div style="margin-top: 10px; color: #666; font-size: 12px;">
            版本A: {{ newABTest.trafficSplit[0] }}%, 版本B: {{ 100 - newABTest.trafficSplit[0] }}%
          </div>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="showCreateABTest = false">取消</el-button>
          <el-button type="primary" @click="createABTest">创建测试</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 转化目标创建对话框 -->
    <el-dialog v-model="showCreateGoal" title="设置转化目标" width="500px">
      <el-form :model="newGoal" label-width="100px">
        <el-form-item label="目标名称">
          <el-input v-model="newGoal.name" placeholder="请输入目标名称" />
        </el-form-item>
        <el-form-item label="目标类型">
          <el-select v-model="newGoal.type" placeholder="选择目标类型" style="width: 100%">
            <el-option label="转化率" value="转化率" />
            <el-option label="销售额" value="销售额" />
            <el-option label="订单量" value="订单量" />
            <el-option label="客单价" value="客单价" />
            <el-option label="复购率" value="复购率" />
          </el-select>
        </el-form-item>
        <el-form-item label="目标值">
          <el-input-number v-model="newGoal.target" :min="0" :precision="2" style="width: 100%" />
        </el-form-item>
        <el-form-item label="达成期限">
          <el-date-picker v-model="newGoal.deadline" type="date" placeholder="选择达成期限" style="width: 100%" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="showCreateGoal = false">取消</el-button>
          <el-button type="primary" @click="createGoal">设置目标</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, nextTick } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Download, Refresh, TrendCharts, FunnelPlot, Histogram, Share,
  UserFilled, Timer, Operation, Flag, Grid, Search, CaretTop,
  CaretBottom
} from '@element-plus/icons-vue'
import * as echarts from 'echarts'

// 转化指标数据
const conversionMetrics = reactive([
  {
    label: '总转化率',
    value: 3.84,
    unit: '%',
    trend: 12.5,
    icon: 'TrendCharts',
    color: '#409EFF'
  },
  {
    label: '购物车转化',
    value: 15.2,
    unit: '%',
    trend: 8.3,
    icon: 'ShoppingCart',
    color: '#67C23A'
  },
  {
    label: '支付转化',
    value: 78.9,
    unit: '%',
    trend: -2.1,
    icon: 'CreditCard',
    color: '#E6A23C'
  },
  {
    label: '复购转化',
    value: 28.6,
    unit: '%',
    trend: 15.7,
    icon: 'RefreshLeft',
    color: '#F56C6C'
  }
])

// 图表控制
const selectedPeriod = ref('30d')
const trendType = ref('daily')

// 转化数据
const conversionData = reactive([
  {
    date: '2024-01-15',
    channel: '微信小程序',
    visitors: 12845,
    productViews: 8934,
    cartAdds: 2156,
    checkouts: 876,
    orders: 698,
    conversionRate: 5.43,
    revenue: 89456
  },
  {
    date: '2024-01-14',
    channel: '微信搜索',
    visitors: 9876,
    productViews: 7123,
    cartAdds: 1789,
    checkouts: 654,
    orders: 523,
    conversionRate: 5.29,
    revenue: 67234
  },
  {
    date: '2024-01-13',
    channel: '朋友圈分享',
    visitors: 6543,
    productViews: 4567,
    cartAdds: 1234,
    checkouts: 456,
    orders: 387,
    conversionRate: 5.91,
    revenue: 52890
  },
  {
    date: '2024-01-12',
    channel: '公众号引流',
    visitors: 5432,
    productViews: 3876,
    cartAdds: 987,
    checkouts: 345,
    orders: 289,
    conversionRate: 5.32,
    revenue: 41256
  },
  {
    date: '2024-01-11',
    channel: '直播带货',
    visitors: 8765,
    productViews: 6789,
    cartAdds: 2345,
    checkouts: 1234,
    orders: 1067,
    conversionRate: 12.17,
    revenue: 156789
  }
])

// A/B测试数据
const abTests = reactive([
  {
    id: 1,
    name: '商品详情页优化',
    type: '页面设计',
    status: '进行中',
    conversionA: '3.2%',
    conversionB: '4.1%',
    improvement: 28.1,
    description: '优化商品图片展示和购买按钮位置'
  },
  {
    id: 2,
    name: '结算按钮文案测试',
    type: '文案内容',
    status: '已完成',
    conversionA: '15.6%',
    conversionB: '17.8%',
    improvement: 14.1,
    description: '测试不同的结算按钮文案对转化的影响'
  },
  {
    id: 3,
    name: '价格显示策略',
    type: '价格策略',
    status: '准备中',
    conversionA: '5.4%',
    conversionB: '5.9%',
    improvement: 9.3,
    description: '对比原价+优惠价 vs 直接显示最终价格'
  }
])

// 转化目标数据
const conversionGoals = reactive([
  {
    id: 1,
    name: '整体转化率',
    type: '转化率',
    target: 5.0,
    current: 4.2,
    progress: 84,
    status: '进行中',
    deadline: '2024-03-31'
  },
  {
    id: 2,
    name: '月销售额',
    type: '销售额',
    target: 500000,
    current: 425678,
    progress: 85,
    status: '进行中',
    deadline: '2024-02-29'
  },
  {
    id: 3,
    name: '复购率提升',
    type: '复购率',
    target: 35.0,
    current: 28.6,
    progress: 82,
    status: '进行中',
    deadline: '2024-04-30'
  },
  {
    id: 4,
    name: '新用户转化',
    type: '转化率',
    target: 3.5,
    current: 3.8,
    progress: 100,
    status: '已达成',
    deadline: '2024-01-31'
  }
])

// 表格控制
const searchText = ref('')
const currentPage = ref(1)
const pageSize = ref(20)

// 对话框控制
const showCreateABTest = ref(false)
const showCreateGoal = ref(false)

// A/B测试表单
const newABTest = reactive({
  name: '',
  type: '',
  description: '',
  trafficSplit: [50, 50]
})

// 目标表单
const newGoal = reactive({
  name: '',
  type: '',
  target: 0,
  deadline: ''
})

// 计算属性
const filteredConversionData = computed(() => {
  if (!searchText.value) return conversionData
  return conversionData.filter(item =>
    Object.values(item).some(value =>
      String(value).toLowerCase().includes(searchText.value.toLowerCase())
    )
  )
})

// 图表初始化
const initCharts = async () => {
  await nextTick()

  // 转化漏斗图
  const funnelChart = echarts.init(document.getElementById('funnelChart'))
  const funnelOption = {
    title: {
      text: '用户转化漏斗',
      left: 'center',
      textStyle: { fontSize: 14, color: '#333' }
    },
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b} : {c}人 ({d}%)'
    },
    series: [{
      name: '转化漏斗',
      type: 'funnel',
      left: '10%',
      top: 60,
      width: '80%',
      height: '75%',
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
        lineStyle: { width: 1, type: 'solid' }
      },
      itemStyle: {
        borderColor: '#fff',
        borderWidth: 1
      },
      emphasis: {
        label: { fontSize: 20 }
      },
      data: [
        { value: 12845, name: '访问用户' },
        { value: 8934, name: '浏览商品' },
        { value: 2156, name: '加入购物车' },
        { value: 876, name: '开始结算' },
        { value: 698, name: '完成支付' }
      ]
    }]
  }
  funnelChart.setOption(funnelOption)

  // 转化趋势图
  const trendChart = echarts.init(document.getElementById('trendChart'))
  const trendOption = {
    title: {
      text: '转化率趋势',
      left: 'center',
      textStyle: { fontSize: 14, color: '#333' }
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'cross' }
    },
    legend: {
      data: ['整体转化率', '支付转化率', '复购转化率'],
      top: 35
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: 70,
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: ['01-11', '01-12', '01-13', '01-14', '01-15']
    },
    yAxis: {
      type: 'value',
      axisLabel: { formatter: '{value}%' }
    },
    series: [
      {
        name: '整体转化率',
        type: 'line',
        stack: 'Total',
        data: [5.32, 5.91, 5.29, 5.43, 5.67],
        smooth: true,
        lineStyle: { color: '#409EFF' },
        areaStyle: { color: 'rgba(64, 158, 255, 0.1)' }
      },
      {
        name: '支付转化率',
        type: 'line',
        stack: 'Total',
        data: [76.8, 78.2, 77.5, 78.9, 79.4],
        smooth: true,
        lineStyle: { color: '#67C23A' }
      },
      {
        name: '复购转化率',
        type: 'line',
        stack: 'Total',
        data: [26.3, 27.1, 28.6, 29.2, 30.1],
        smooth: true,
        lineStyle: { color: '#E6A23C' }
      }
    ]
  }
  trendChart.setOption(trendOption)

  // 转化路径图
  const pathChart = echarts.init(document.getElementById('pathChart'))
  const pathOption = {
    title: {
      text: '转化路径',
      left: 'center',
      textStyle: { fontSize: 14, color: '#333' }
    },
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b} : {c} ({d}%)'
    },
    series: [{
      name: '转化路径',
      type: 'pie',
      radius: ['40%', '70%'],
      center: ['50%', '60%'],
      data: [
        { value: 45.2, name: '直接购买' },
        { value: 28.6, name: '购物车结算' },
        { value: 16.8, name: '收藏后购买' },
        { value: 9.4, name: '分享后购买' }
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
  pathChart.setOption(pathOption)

  // 用户分群转化图
  const segmentChart = echarts.init(document.getElementById('segmentChart'))
  const segmentOption = {
    title: {
      text: '用户分群转化',
      left: 'center',
      textStyle: { fontSize: 14, color: '#333' }
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: 50,
      containLabel: true
    },
    xAxis: {
      type: 'value',
      axisLabel: { formatter: '{value}%' }
    },
    yAxis: {
      type: 'category',
      data: ['新用户', 'VIP用户', '活跃用户', '沉睡用户', '流失用户']
    },
    series: [{
      name: '转化率',
      type: 'bar',
      data: [3.2, 8.9, 6.7, 1.8, 0.5],
      itemStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
          { offset: 0, color: '#83bff6' },
          { offset: 0.5, color: '#188df0' },
          { offset: 1, color: '#188df0' }
        ])
      }
    }]
  }
  segmentChart.setOption(segmentOption)

  // 时间分布图
  const timeChart = echarts.init(document.getElementById('timeChart'))
  const timeOption = {
    title: {
      text: '转化时间分布',
      left: 'center',
      textStyle: { fontSize: 14, color: '#333' }
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'cross' }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: 50,
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: ['00-04', '04-08', '08-12', '12-16', '16-20', '20-24']
    },
    yAxis: {
      type: 'value',
      axisLabel: { formatter: '{value}%' }
    },
    series: [{
      name: '转化率',
      type: 'line',
      data: [2.1, 1.8, 4.2, 6.8, 8.9, 5.3],
      smooth: true,
      lineStyle: { color: '#F56C6C', width: 3 },
      areaStyle: { color: 'rgba(245, 108, 108, 0.2)' },
      markPoint: {
        data: [
          { type: 'max', name: '最大值' },
          { type: 'min', name: '最小值' }
        ]
      }
    }]
  }
  timeChart.setOption(timeOption)

  // 监听窗口变化
  window.addEventListener('resize', () => {
    funnelChart.resize()
    trendChart.resize()
    pathChart.resize()
    segmentChart.resize()
    timeChart.resize()
  })
}

// 方法定义
const refreshData = () => {
  ElMessage.success('数据已刷新')
  initCharts()
}

const exportData = () => {
  const csvContent = generateCSV()
  downloadCSV(csvContent, `转化分析报告_${new Date().toISOString().split('T')[0]}.csv`)
  ElMessage.success('报告导出成功')
}

const exportTableData = () => {
  const csvContent = generateTableCSV()
  downloadCSV(csvContent, `转化详细数据_${new Date().toISOString().split('T')[0]}.csv`)
  ElMessage.success('数据导出成功')
}

const generateCSV = () => {
  const headers = ['指标名称', '数值', '趋势', '单位']
  const rows = conversionMetrics.map(metric => [
    metric.label,
    metric.value,
    metric.trend > 0 ? `+${metric.trend}%` : `${metric.trend}%`,
    metric.unit
  ])

  return '\uFEFF' + [headers, ...rows].map(row => row.join(',')).join('\n')
}

const generateTableCSV = () => {
  const headers = ['日期', '渠道', '访客数', '商品浏览', '加购物车', '开始结算', '完成订单', '转化率', '收入']
  const rows = filteredConversionData.value.map(item => [
    item.date,
    item.channel,
    item.visitors,
    item.productViews,
    item.cartAdds,
    item.checkouts,
    item.orders,
    `${item.conversionRate}%`,
    `¥${item.revenue}`
  ])

  return '\uFEFF' + [headers, ...rows].map(row => row.join(',')).join('\n')
}

const downloadCSV = (content: string, filename: string) => {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  const url = URL.createObjectURL(blob)
  link.setAttribute('href', url)
  link.setAttribute('download', filename)
  link.style.visibility = 'hidden'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

const changeTrendType = (type: string) => {
  trendType.value = type
  ElMessage.info(`切换到${type === 'daily' ? '日' : type === 'weekly' ? '周' : '月'}趋势`)
}

const viewDetail = (row: any) => {
  ElMessage.info(`查看 ${row.date} 的详细数据`)
}

const handleSizeChange = (val: number) => {
  pageSize.value = val
}

const handleCurrentChange = (val: number) => {
  currentPage.value = val
}

// A/B测试管理
const createABTest = () => {
  if (!newABTest.name || !newABTest.type) {
    ElMessage.warning('请填写完整信息')
    return
  }

  abTests.push({
    id: Date.now(),
    name: newABTest.name,
    type: newABTest.type,
    status: '准备中',
    conversionA: '0%',
    conversionB: '0%',
    improvement: 0,
    description: newABTest.description
  })

  // 重置表单
  Object.assign(newABTest, {
    name: '',
    type: '',
    description: '',
    trafficSplit: [50, 50]
  })

  showCreateABTest.value = false
  ElMessage.success('A/B测试创建成功')
}

const viewABTest = (test: any) => {
  ElMessage.info(`查看测试: ${test.name}`)
}

const editABTest = (test: any) => {
  ElMessage.info(`编辑测试: ${test.name}`)
}

// 目标管理
const createGoal = () => {
  if (!newGoal.name || !newGoal.type || newGoal.target <= 0) {
    ElMessage.warning('请填写完整信息')
    return
  }

  conversionGoals.push({
    id: Date.now(),
    name: newGoal.name,
    type: newGoal.type,
    target: newGoal.target,
    current: 0,
    progress: 0,
    status: '进行中',
    deadline: newGoal.deadline
  })

  // 重置表单
  Object.assign(newGoal, {
    name: '',
    type: '',
    target: 0,
    deadline: ''
  })

  showCreateGoal.value = false
  ElMessage.success('转化目标设置成功')
}

const editGoal = (goal: any) => {
  ElMessage.info(`编辑目标: ${goal.name}`)
}

const deleteGoal = async (goal: any) => {
  try {
    await ElMessageBox.confirm(`确定要删除目标 "${goal.name}" 吗？`, '确认删除', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })

    const index = conversionGoals.findIndex(g => g.id === goal.id)
    if (index > -1) {
      conversionGoals.splice(index, 1)
      ElMessage.success('目标删除成功')
    }
  } catch {
    ElMessage.info('已取消删除')
  }
}

// 生命周期
onMounted(() => {
  initCharts()
})
</script>

<style scoped>
.conversion-analysis {
  padding: 24px;
  background-color: #f5f6fa;
  min-height: 100vh;
}

/* 页面头部样式 */
.page-header {
  margin-bottom: 24px;
  background: white;
  padding: 24px;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.page-header h1 {
  font-size: 28px;
  font-weight: 600;
  color: #1f2937;
  margin: 0 0 8px 0;
  display: flex;
  align-items: center;
  gap: 12px;
}

.page-description {
  color: #6b7280;
  font-size: 15px;
  margin: 0;
  line-height: 1.5;
}

.header-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
}

/* 指标卡片样式 */
.metrics-row {
  margin-bottom: 24px;
}

.metric-card {
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  border: 1px solid #e5e7eb;
  transition: all 0.3s ease;
  overflow: hidden;
}

.metric-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
}

.metric-content {
  display: flex;
  align-items: center;
  gap: 16px;
}

.metric-icon {
  width: 56px;
  height: 56px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
}

.metric-info {
  flex: 1;
  min-width: 0;
}

.metric-label {
  font-size: 14px;
  color: #6b7280;
  margin-bottom: 4px;
  font-weight: 500;
}

.metric-value {
  font-size: 28px;
  font-weight: 700;
  color: #1f2937;
  margin-bottom: 4px;
  line-height: 1;
}

.metric-trend {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  font-weight: 600;
  padding: 4px 8px;
  border-radius: 6px;
}

.metric-trend.positive {
  color: #059669;
  background-color: #d1fae5;
}

.metric-trend.negative {
  color: #dc2626;
  background-color: #fee2e2;
}

/* 图表样式 */
.charts-row {
  margin-bottom: 24px;
}

.chart-card {
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  border: 1px solid #e5e7eb;
  overflow: hidden;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 16px;
  font-weight: 600;
  color: #1f2937;
}

.card-header span {
  display: flex;
  align-items: center;
  gap: 8px;
}

/* 内容行样式 */
.content-row {
  margin-bottom: 24px;
}

.data-card {
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  border: 1px solid #e5e7eb;
  overflow: hidden;
}

/* 表格样式优化 */
.data-card :deep(.el-table) {
  border: none;
}

.data-card :deep(.el-table th) {
  background-color: #f9fafb;
  border-bottom: 1px solid #e5e7eb;
  color: #374151;
  font-weight: 600;
  font-size: 13px;
}

.data-card :deep(.el-table td) {
  border-bottom: 1px solid #f3f4f6;
  color: #4b5563;
  font-size: 13px;
}

.data-card :deep(.el-table--striped .el-table__body tr.el-table__row--striped td) {
  background-color: #fafbfc;
}

.data-card :deep(.el-table__body tr:hover > td) {
  background-color: #f0f9ff !important;
}

/* 状态标签样式 */
.positive {
  color: #059669;
  font-weight: 600;
}

.negative {
  color: #dc2626;
  font-weight: 600;
}

/* 分页样式 */
.pagination-wrapper {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 20px 0;
  background-color: #fafbfc;
  border-top: 1px solid #e5e7eb;
}

.pagination-wrapper :deep(.el-pagination) {
  justify-content: center;
}

/* 对话框样式 */
:deep(.el-dialog) {
  border-radius: 12px;
  overflow: hidden;
}

:deep(.el-dialog__header) {
  background-color: #f9fafb;
  border-bottom: 1px solid #e5e7eb;
  padding: 20px 24px;
}

:deep(.el-dialog__title) {
  font-size: 18px;
  font-weight: 600;
  color: #1f2937;
}

:deep(.el-dialog__body) {
  padding: 24px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding-top: 16px;
  border-top: 1px solid #e5e7eb;
}

/* 表单样式 */
:deep(.el-form-item__label) {
  font-weight: 600;
  color: #374151;
}

:deep(.el-input__inner) {
  border-radius: 8px;
  border: 1px solid #d1d5db;
  transition: all 0.2s ease;
}

:deep(.el-input__inner:focus) {
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

:deep(.el-select .el-input__inner) {
  cursor: pointer;
}

:deep(.el-textarea__inner) {
  border-radius: 8px;
  border: 1px solid #d1d5db;
  resize: vertical;
}

:deep(.el-textarea__inner:focus) {
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

/* 滑块样式 */
:deep(.el-slider__runway) {
  background-color: #e5e7eb;
  border-radius: 6px;
}

:deep(.el-slider__bar) {
  background-color: #3b82f6;
  border-radius: 6px;
}

:deep(.el-slider__button) {
  border: 2px solid #3b82f6;
  background-color: white;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
}

/* 按钮样式 */
:deep(.el-button) {
  border-radius: 8px;
  font-weight: 500;
  transition: all 0.2s ease;
}

:deep(.el-button--primary) {
  background-color: #3b82f6;
  border-color: #3b82f6;
}

:deep(.el-button--primary:hover) {
  background-color: #2563eb;
  border-color: #2563eb;
}

:deep(.el-button--success) {
  background-color: #059669;
  border-color: #059669;
}

:deep(.el-button--success:hover) {
  background-color: #047857;
  border-color: #047857;
}

/* 进度条样式 */
:deep(.el-progress-bar__outer) {
  background-color: #e5e7eb;
  border-radius: 6px;
}

:deep(.el-progress-bar__inner) {
  border-radius: 6px;
}

/* 标签样式 */
:deep(.el-tag) {
  border-radius: 6px;
  font-weight: 500;
  border: none;
}

:deep(.el-tag--success) {
  background-color: #d1fae5;
  color: #065f46;
}

:deep(.el-tag--primary) {
  background-color: #dbeafe;
  color: #1e40af;
}

:deep(.el-tag--info) {
  background-color: #f3f4f6;
  color: #374151;
}

:deep(.el-tag--warning) {
  background-color: #fef3c7;
  color: #92400e;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .conversion-analysis {
    padding: 16px;
  }

  .page-header {
    padding: 16px;
  }

  .page-header h1 {
    font-size: 24px;
  }

  .header-actions {
    flex-direction: column;
    width: 100%;
  }

  .header-actions .el-button {
    width: 100%;
  }

  .metric-content {
    flex-direction: column;
    text-align: center;
    gap: 12px;
  }

  .metric-value {
    font-size: 24px;
  }

  .card-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  /* 表格在移动端滚动 */
  .data-card :deep(.el-table) {
    font-size: 12px;
  }

  .data-card :deep(.el-table th),
  .data-card :deep(.el-table td) {
    padding: 8px 4px;
  }
}

@media (max-width: 480px) {
  .metrics-row .el-col {
    margin-bottom: 16px;
  }

  .charts-row .el-col {
    margin-bottom: 16px;
  }

  .content-row .el-col {
    margin-bottom: 16px;
  }

  /* 对话框在小屏幕上全屏显示 */
  :deep(.el-dialog) {
    width: 95% !important;
    margin: 0 auto;
    margin-top: 5vh;
  }
}

/* 加载和动画效果 */
.metric-card,
.chart-card,
.data-card {
  animation: slideInUp 0.3s ease-out;
}

@keyframes slideInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 图表容器样式 */
#funnelChart,
#trendChart,
#pathChart,
#segmentChart,
#timeChart {
  background: white;
  border-radius: 8px;
}

/* 搜索框样式 */
.header-actions :deep(.el-input) {
  border-radius: 8px;
}

.header-actions :deep(.el-input__inner) {
  border: 1px solid #d1d5db;
  border-radius: 8px;
}

.header-actions :deep(.el-input__inner:focus) {
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

/* 优化表格操作按钮 */
:deep(.el-button--text) {
  color: #3b82f6;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
}

:deep(.el-button--text:hover) {
  background-color: #eff6ff;
  color: #2563eb;
}

/* 优化按钮组样式 */
:deep(.el-button-group .el-button) {
  border-radius: 0;
}

:deep(.el-button-group .el-button:first-child) {
  border-top-left-radius: 6px;
  border-bottom-left-radius: 6px;
}

:deep(.el-button-group .el-button:last-child) {
  border-top-right-radius: 6px;
  border-bottom-right-radius: 6px;
}
</style>