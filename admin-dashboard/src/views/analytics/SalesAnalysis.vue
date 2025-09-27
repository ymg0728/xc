<template>
  <div class="sales-analysis">
    <!-- 页面标题和筛选 -->
    <div class="page-header">
      <div class="header-left">
        <h1>💹 销售分析</h1>
        <p>深度分析销售数据，洞察业务趋势</p>
      </div>
      <div class="header-right">
        <el-date-picker
          v-model="dateRange"
          type="datetimerange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          @change="loadSalesData"
        />
        <el-button type="primary" @click="exportReport">
          <el-icon><Download /></el-icon>
          导出报告
        </el-button>
      </div>
    </div>

    <!-- 销售概览卡片 -->
    <div class="overview-cards">
      <el-row :gutter="20">
        <el-col :span="6">
          <div class="overview-card">
            <div class="card-icon" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%)">
              💰
            </div>
            <div class="card-content">
              <div class="card-title">总销售额</div>
              <div class="card-value">¥{{ formatCurrency(salesData.totalRevenue) }}</div>
              <div class="card-change positive">
                <el-icon><ArrowUp /></el-icon>
                {{ salesData.revenueGrowth }}%
              </div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="overview-card">
            <div class="card-icon" style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%)">
              📦
            </div>
            <div class="card-content">
              <div class="card-title">总订单数</div>
              <div class="card-value">{{ salesData.totalOrders }}</div>
              <div class="card-change positive">
                <el-icon><ArrowUp /></el-icon>
                {{ salesData.orderGrowth }}%
              </div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="overview-card">
            <div class="card-icon" style="background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)">
              💳
            </div>
            <div class="card-content">
              <div class="card-title">平均客单价</div>
              <div class="card-value">¥{{ formatCurrency(salesData.avgOrderValue) }}</div>
              <div class="card-change negative">
                <el-icon><ArrowDown /></el-icon>
                {{ salesData.avgOrderGrowth }}%
              </div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="overview-card">
            <div class="card-icon" style="background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)">
              🔄
            </div>
            <div class="card-content">
              <div class="card-title">转化率</div>
              <div class="card-value">{{ salesData.conversionRate }}%</div>
              <div class="card-change positive">
                <el-icon><ArrowUp /></el-icon>
                {{ salesData.conversionGrowth }}%
              </div>
            </div>
          </div>
        </el-col>
      </el-row>
    </div>

    <!-- 销售趋势分析 -->
    <div class="analysis-section">
      <el-row :gutter="20">
        <el-col :span="16">
          <el-card class="chart-card">
            <template #header>
              <div class="chart-header">
                <span>📈 销售趋势分析</span>
                <div class="chart-controls">
                  <el-radio-group v-model="trendType" @change="updateTrendChart">
                    <el-radio-button label="revenue">销售额</el-radio-button>
                    <el-radio-button label="orders">订单数</el-radio-button>
                    <el-radio-button label="both">对比</el-radio-button>
                  </el-radio-group>
                  <el-select v-model="trendPeriod" @change="updateTrendChart" style="width: 120px; margin-left: 10px">
                    <el-option label="7天" value="7d" />
                    <el-option label="30天" value="30d" />
                    <el-option label="90天" value="90d" />
                    <el-option label="1年" value="1y" />
                  </el-select>
                </div>
              </div>
            </template>
            <div ref="trendChart" class="chart-container"></div>
          </el-card>
        </el-col>

        <el-col :span="8">
          <el-card class="chart-card">
            <template #header>
              <span>🎯 销售渠道分布</span>
            </template>
            <div ref="channelChart" class="chart-container"></div>
          </el-card>
        </el-col>
      </el-row>

      <el-row :gutter="20" style="margin-top: 20px">
        <el-col :span="12">
          <el-card class="chart-card">
            <template #header>
              <span>🏆 商品销售排行</span>
            </template>
            <div ref="productRankChart" class="chart-container"></div>
          </el-card>
        </el-col>

        <el-col :span="12">
          <el-card class="chart-card">
            <template #header>
              <span>⏰ 销售时段分析</span>
            </template>
            <div ref="timeChart" class="chart-container"></div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 详细数据表格 -->
    <div class="data-table-section">
      <el-card>
        <template #header>
          <div class="table-header">
            <span>📊 销售明细数据</span>
            <div class="table-controls">
              <el-input
                v-model="searchText"
                placeholder="搜索商品/订单号"
                style="width: 200px"
                clearable
              >
                <template #prefix>
                  <el-icon><Search /></el-icon>
                </template>
              </el-input>
              <el-select v-model="statusFilter" placeholder="状态筛选" style="width: 120px; margin-left: 10px">
                <el-option label="全部" value="" />
                <el-option label="已完成" value="completed" />
                <el-option label="进行中" value="processing" />
                <el-option label="已取消" value="cancelled" />
              </el-select>
            </div>
          </div>
        </template>

        <el-table
          :data="filteredSalesData"
          style="width: 100%"
          :default-sort="{ prop: 'date', order: 'descending' }"
          stripe
        >
          <el-table-column prop="orderNo" label="订单号" width="150" />
          <el-table-column prop="product" label="商品">
            <template #default="scope">
              <div class="product-info">
                <img :src="scope.row.productImage" alt="" class="product-image" />
                <span>{{ scope.row.product }}</span>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="quantity" label="数量" width="80" align="center" />
          <el-table-column prop="price" label="单价" width="100" align="right">
            <template #default="scope">
              ¥{{ scope.row.price }}
            </template>
          </el-table-column>
          <el-table-column prop="totalAmount" label="总金额" width="120" align="right">
            <template #default="scope">
              ¥{{ scope.row.totalAmount }}
            </template>
          </el-table-column>
          <el-table-column prop="channel" label="渠道" width="100" />
          <el-table-column prop="status" label="状态" width="100">
            <template #default="scope">
              <el-tag :type="getStatusType(scope.row.status)">
                {{ getStatusText(scope.row.status) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="date" label="日期" width="180" sortable>
            <template #default="scope">
              {{ formatDate(scope.row.date) }}
            </template>
          </el-table-column>
        </el-table>

        <!-- 分页 -->
        <div class="table-pagination">
          <el-pagination
            v-model:current-page="currentPage"
            v-model:page-size="pageSize"
            :page-sizes="[10, 20, 50, 100]"
            :total="totalRecords"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
          />
        </div>
      </el-card>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed, onUnmounted } from 'vue'
import { Download, ArrowUp, ArrowDown, Search } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import * as echarts from 'echarts'

// 响应式数据
const dateRange = ref([
  new Date(new Date().getTime() - 30 * 24 * 60 * 60 * 1000),
  new Date()
])

const salesData = ref({
  totalRevenue: 2856790,
  revenueGrowth: 18.5,
  totalOrders: 12580,
  orderGrowth: 23.1,
  avgOrderValue: 227,
  avgOrderGrowth: -4.2,
  conversionRate: 8.3,
  conversionGrowth: 12.7
})

const trendType = ref('both')
const trendPeriod = ref('30d')
const searchText = ref('')
const statusFilter = ref('')
const currentPage = ref(1)
const pageSize = ref(20)
const totalRecords = ref(1580)

// 模拟销售明细数据
const salesDetailData = ref([
  {
    orderNo: 'WX2024001',
    product: 'iPhone 15 Pro Max',
    productImage: '/api/placeholder/40/40',
    quantity: 1,
    price: 9999,
    totalAmount: 9999,
    channel: '小程序',
    status: 'completed',
    date: new Date('2024-01-15 14:30:00')
  },
  {
    orderNo: 'WX2024002',
    product: 'AirPods Pro',
    productImage: '/api/placeholder/40/40',
    quantity: 2,
    price: 1899,
    totalAmount: 3798,
    channel: '小程序',
    status: 'processing',
    date: new Date('2024-01-15 14:25:00')
  },
  {
    orderNo: 'WX2024003',
    product: 'MacBook Air M2',
    productImage: '/api/placeholder/40/40',
    quantity: 1,
    price: 8999,
    totalAmount: 8999,
    channel: '小程序',
    status: 'completed',
    date: new Date('2024-01-15 14:20:00')
  }
])

// 图表实例
let trendChart = null
let channelChart = null
let productRankChart = null
let timeChart = null

// 计算属性
const filteredSalesData = computed(() => {
  let data = salesDetailData.value

  if (searchText.value) {
    data = data.filter(item =>
      item.orderNo.toLowerCase().includes(searchText.value.toLowerCase()) ||
      item.product.toLowerCase().includes(searchText.value.toLowerCase())
    )
  }

  if (statusFilter.value) {
    data = data.filter(item => item.status === statusFilter.value)
  }

  return data
})

// 方法
const formatCurrency = (value) => {
  return (value / 10000).toFixed(1) + '万'
}

const formatDate = (date) => {
  return date.toLocaleString('zh-CN')
}

const getStatusType = (status) => {
  const types = {
    completed: 'success',
    processing: 'warning',
    cancelled: 'danger'
  }
  return types[status] || 'info'
}

const getStatusText = (status) => {
  const texts = {
    completed: '已完成',
    processing: '进行中',
    cancelled: '已取消'
  }
  return texts[status] || '未知'
}

const loadSalesData = () => {
  ElMessage.success('数据加载完成')
}

const exportReport = () => {
  ElMessage.success('报告导出中...')
}

const handleSizeChange = (size) => {
  pageSize.value = size
}

const handleCurrentChange = (page) => {
  currentPage.value = page
}

// 初始化销售趋势图表
const initTrendChart = () => {
  const chartDom = document.querySelector('[ref="trendChart"]')
  if (!chartDom) return

  trendChart = echarts.init(chartDom)
  updateTrendChart()
}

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
      data: ['销售额', '订单数']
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
      data: ['01-01', '01-07', '01-14', '01-21', '01-28', '02-04', '02-11']
    },
    yAxis: [
      {
        type: 'value',
        name: '销售额(万)',
        position: 'left',
        axisLabel: {
          formatter: '{value}万'
        }
      },
      {
        type: 'value',
        name: '订单数',
        position: 'right',
        axisLabel: {
          formatter: '{value}单'
        }
      }
    ],
    series: [
      {
        name: '销售额',
        type: 'line',
        smooth: true,
        data: [120, 132, 101, 134, 90, 230, 210],
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(64, 158, 255, 0.8)' },
            { offset: 1, color: 'rgba(64, 158, 255, 0.1)' }
          ])
        },
        itemStyle: { color: '#409EFF' }
      },
      {
        name: '订单数',
        type: 'line',
        smooth: true,
        yAxisIndex: 1,
        data: [1200, 1320, 1010, 1340, 900, 2300, 2100],
        itemStyle: { color: '#67C23A' }
      }
    ]
  }

  trendChart.setOption(option)
}

// 初始化渠道分布图表
const initChannelChart = () => {
  const chartDom = document.querySelector('[ref="channelChart"]')
  if (!chartDom) return

  channelChart = echarts.init(chartDom)

  const option = {
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b}: {c} ({d}%)'
    },
    series: [
      {
        name: '销售渠道',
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
          { value: 1048, name: '小程序' },
          { value: 735, name: 'H5' },
          { value: 580, name: 'APP' },
          { value: 484, name: '其他' }
        ]
      }
    ]
  }

  channelChart.setOption(option)
}

// 初始化商品排行图表
const initProductRankChart = () => {
  const chartDom = document.querySelector('[ref="productRankChart"]')
  if (!chartDom) return

  productRankChart = echarts.init(chartDom)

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
      data: ['MacBook', 'AirPods', 'iPad', 'iPhone 14', 'iPhone 15']
    },
    series: [
      {
        type: 'bar',
        data: [76, 89, 128, 142, 156],
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
            { offset: 0, color: '#667eea' },
            { offset: 1, color: '#764ba2' }
          ])
        }
      }
    ]
  }

  productRankChart.setOption(option)
}

// 初始化时段分析图表
const initTimeChart = () => {
  const chartDom = document.querySelector('[ref="timeChart"]')
  if (!chartDom) return

  timeChart = echarts.init(chartDom)

  const option = {
    tooltip: {
      trigger: 'axis'
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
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
        type: 'line',
        data: [12, 8, 45, 89, 67, 34],
        smooth: true,
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(103, 194, 58, 0.8)' },
            { offset: 1, color: 'rgba(103, 194, 58, 0.1)' }
          ])
        },
        itemStyle: { color: '#67C23A' }
      }
    ]
  }

  timeChart.setOption(option)
}

onMounted(() => {
  setTimeout(() => {
    initTrendChart()
    initChannelChart()
    initProductRankChart()
    initTimeChart()
  }, 100)
})

onUnmounted(() => {
  if (trendChart) trendChart.dispose()
  if (channelChart) channelChart.dispose()
  if (productRankChart) productRankChart.dispose()
  if (timeChart) timeChart.dispose()
})
</script>

<style scoped>
.sales-analysis {
  padding: 20px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 30px;
}

.header-left h1 {
  font-size: 28px;
  font-weight: bold;
  color: #303133;
  margin: 0 0 10px 0;
}

.header-left p {
  color: #909399;
  margin: 0;
}

.header-right {
  display: flex;
  gap: 12px;
  align-items: center;
}

.overview-cards {
  margin-bottom: 30px;
}

.overview-card {
  background: white;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  gap: 20px;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.overview-card:hover {
  transform: translateY(-6px);
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.15);
}

.card-icon {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  color: white;
}

.card-content {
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

.card-change {
  font-size: 12px;
  font-weight: bold;
  display: flex;
  align-items: center;
  gap: 4px;
}

.card-change.positive {
  color: #67C23A;
}

.card-change.negative {
  color: #F56C6C;
}

.analysis-section {
  margin-bottom: 30px;
}

.chart-card {
  height: 420px;
}

.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.chart-controls {
  display: flex;
  align-items: center;
}

.chart-container {
  height: 340px;
  width: 100%;
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.table-controls {
  display: flex;
  gap: 10px;
}

.product-info {
  display: flex;
  align-items: center;
  gap: 10px;
}

.product-image {
  width: 40px;
  height: 40px;
  border-radius: 4px;
  object-fit: cover;
}

.table-pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}
</style>