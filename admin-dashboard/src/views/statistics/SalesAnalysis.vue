<template>
  <div class="sales-analysis">
    <!-- 页面头部 -->
    <div class="page-header">
      <h2>销售分析</h2>
      <div class="header-actions">
        <el-date-picker
          v-model="dateRange"
          type="datetimerange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          @change="refreshData"
        />
        <el-button type="primary" @click="exportReport">
          <el-icon><Document /></el-icon>
          导出报告
        </el-button>
      </div>
    </div>

    <!-- 关键指标卡片 -->
    <div class="metrics-grid">
      <el-card class="metric-card">
        <div class="metric-content">
          <div class="metric-icon revenue">
            <el-icon><Money /></el-icon>
          </div>
          <div class="metric-info">
            <div class="metric-value">¥{{ formatNumber(salesMetrics.totalRevenue) }}</div>
            <div class="metric-label">总营收</div>
            <div class="metric-change positive">
              <el-icon><TrendCharts /></el-icon>
              +{{ salesMetrics.revenueGrowth }}%
            </div>
          </div>
        </div>
      </el-card>

      <el-card class="metric-card">
        <div class="metric-content">
          <div class="metric-icon orders">
            <el-icon><ShoppingCart /></el-icon>
          </div>
          <div class="metric-info">
            <div class="metric-value">{{ formatNumber(salesMetrics.totalOrders) }}</div>
            <div class="metric-label">总订单数</div>
            <div class="metric-change positive">
              <el-icon><TrendCharts /></el-icon>
              +{{ salesMetrics.ordersGrowth }}%
            </div>
          </div>
        </div>
      </el-card>

      <el-card class="metric-card">
        <div class="metric-content">
          <div class="metric-icon avg-order">
            <el-icon><CreditCard /></el-icon>
          </div>
          <div class="metric-info">
            <div class="metric-value">¥{{ salesMetrics.avgOrderValue }}</div>
            <div class="metric-label">平均订单价值</div>
            <div class="metric-change negative">
              <el-icon><TrendCharts /></el-icon>
              {{ salesMetrics.avgOrderGrowth }}%
            </div>
          </div>
        </div>
      </el-card>

      <el-card class="metric-card">
        <div class="metric-content">
          <div class="metric-icon conversion">
            <el-icon><DataLine /></el-icon>
          </div>
          <div class="metric-info">
            <div class="metric-value">{{ salesMetrics.conversionRate }}%</div>
            <div class="metric-label">转化率</div>
            <div class="metric-change positive">
              <el-icon><TrendCharts /></el-icon>
              +{{ salesMetrics.conversionGrowth }}%
            </div>
          </div>
        </div>
      </el-card>
    </div>

    <!-- 图表区域 -->
    <div class="charts-section">
      <el-row :gutter="20">
        <!-- 销售趋势图 -->
        <el-col :span="16">
          <el-card class="chart-card">
            <template #header>
              <div class="chart-header">
                <h3>销售趋势</h3>
                <el-radio-group v-model="trendPeriod" @change="updateTrendChart">
                  <el-radio-button label="7days">近7天</el-radio-button>
                  <el-radio-button label="30days">近30天</el-radio-button>
                  <el-radio-button label="90days">近90天</el-radio-button>
                </el-radio-group>
              </div>
            </template>
            <div ref="salesTrendChart" class="chart-container"></div>
          </el-card>
        </el-col>

        <!-- 销售渠道分布 -->
        <el-col :span="8">
          <el-card class="chart-card">
            <template #header>
              <h3>销售渠道分布</h3>
            </template>
            <div ref="channelChart" class="chart-container-small"></div>
          </el-card>
        </el-col>
      </el-row>

      <el-row :gutter="20" style="margin-top: 20px;">
        <!-- 销售漏斗图 -->
        <el-col :span="12">
          <el-card class="chart-card">
            <template #header>
              <h3>销售漏斗</h3>
            </template>
            <div ref="funnelChart" class="chart-container-medium"></div>
          </el-card>
        </el-col>

        <!-- 产品销量排行 -->
        <el-col :span="12">
          <el-card class="chart-card">
            <template #header>
              <h3>产品销量排行TOP10</h3>
            </template>
            <div ref="productRankingChart" class="chart-container-medium"></div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 详细数据表格 -->
    <el-card class="table-card">
      <template #header>
        <div class="table-header">
          <h3>销售详细数据</h3>
          <div class="table-actions">
            <el-input
              v-model="searchKeyword"
              placeholder="搜索产品名称"
              style="width: 200px; margin-right: 10px;"
              @input="handleSearch"
            >
              <template #prefix>
                <el-icon><Search /></el-icon>
              </template>
            </el-input>
            <el-select v-model="categoryFilter" placeholder="选择分类" @change="handleFilter">
              <el-option label="全部分类" value=""></el-option>
              <el-option label="数码产品" value="digital"></el-option>
              <el-option label="服装配饰" value="fashion"></el-option>
              <el-option label="生活用品" value="lifestyle"></el-option>
              <el-option label="运动户外" value="sports"></el-option>
            </el-select>
          </div>
        </div>
      </template>

      <el-table :data="filteredSalesData" style="width: 100%" v-loading="tableLoading">
        <el-table-column prop="productName" label="产品名称" width="200">
          <template #default="{ row }">
            <div class="product-info">
              <el-image :src="row.productImage" class="product-image"></el-image>
              <span>{{ row.productName }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="category" label="分类" width="120"></el-table-column>
        <el-table-column prop="unitPrice" label="单价" width="100">
          <template #default="{ row }">
            ¥{{ row.unitPrice }}
          </template>
        </el-table-column>
        <el-table-column prop="soldQuantity" label="销量" width="100" sortable></el-table-column>
        <el-table-column prop="totalRevenue" label="总营收" width="120" sortable>
          <template #default="{ row }">
            ¥{{ formatNumber(row.totalRevenue) }}
          </template>
        </el-table-column>
        <el-table-column prop="refundRate" label="退款率" width="100">
          <template #default="{ row }">
            <el-tag :type="row.refundRate > 5 ? 'danger' : row.refundRate > 2 ? 'warning' : 'success'">
              {{ row.refundRate }}%
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="avgRating" label="平均评分" width="120">
          <template #default="{ row }">
            <el-rate v-model="row.avgRating" disabled show-score></el-rate>
          </template>
        </el-table-column>
        <el-table-column prop="stockStatus" label="库存状态" width="120">
          <template #default="{ row }">
            <el-tag :type="getStockStatusType(row.stockStatus)">
              {{ getStockStatusText(row.stockStatus) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="viewProductDetail(row)">
              查看详情
            </el-button>
            <el-button type="primary" link @click="viewSalesHistory(row)">
              销售历史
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

    <!-- 产品详情对话框 -->
    <el-dialog v-model="productDetailVisible" title="产品销售详情" width="800px">
      <div v-if="selectedProduct" class="product-detail">
        <el-row :gutter="20">
          <el-col :span="8">
            <el-image :src="selectedProduct.productImage" class="detail-image"></el-image>
          </el-col>
          <el-col :span="16">
            <div class="detail-info">
              <h3>{{ selectedProduct.productName }}</h3>
              <p><strong>分类：</strong>{{ selectedProduct.category }}</p>
              <p><strong>单价：</strong>¥{{ selectedProduct.unitPrice }}</p>
              <p><strong>总销量：</strong>{{ selectedProduct.soldQuantity }}</p>
              <p><strong>总营收：</strong>¥{{ formatNumber(selectedProduct.totalRevenue) }}</p>
              <p><strong>退款率：</strong>{{ selectedProduct.refundRate }}%</p>
              <p><strong>平均评分：</strong>{{ selectedProduct.avgRating }}/5</p>
            </div>
          </el-col>
        </el-row>

        <div class="detail-charts">
          <h4>销售趋势</h4>
          <div ref="productTrendChart" style="height: 300px;"></div>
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
  Money,
  ShoppingCart,
  CreditCard,
  DataLine,
  TrendCharts,
  Search
} from '@element-plus/icons-vue'

// 响应式数据
const dateRange = ref<[Date, Date]>([
  new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
  new Date()
])
const trendPeriod = ref('30days')
const searchKeyword = ref('')
const categoryFilter = ref('')
const currentPage = ref(1)
const pageSize = ref(20)
const totalItems = ref(0)
const tableLoading = ref(false)
const productDetailVisible = ref(false)
const selectedProduct = ref(null)

// 图表引用
const salesTrendChart = ref<HTMLElement>()
const channelChart = ref<HTMLElement>()
const funnelChart = ref<HTMLElement>()
const productRankingChart = ref<HTMLElement>()
const productTrendChart = ref<HTMLElement>()

// 销售指标数据
const salesMetrics = reactive({
  totalRevenue: 2847593.80,
  revenueGrowth: 15.6,
  totalOrders: 12847,
  ordersGrowth: 23.2,
  avgOrderValue: 221.56,
  avgOrderGrowth: -3.8,
  conversionRate: 3.4,
  conversionGrowth: 8.9
})

// 销售数据
const salesData = ref([
  {
    id: 1,
    productName: '华为P50 Pro',
    productImage: '/images/products/huawei-p50.jpg',
    category: '数码产品',
    unitPrice: 5999,
    soldQuantity: 128,
    totalRevenue: 767872,
    refundRate: 2.3,
    avgRating: 4.8,
    stockStatus: 'in_stock'
  },
  {
    id: 2,
    productName: 'iPhone 14',
    productImage: '/images/products/iphone14.jpg',
    category: '数码产品',
    unitPrice: 6999,
    soldQuantity: 156,
    totalRevenue: 1091844,
    refundRate: 1.8,
    avgRating: 4.9,
    stockStatus: 'low_stock'
  },
  {
    id: 3,
    productName: '小米13 Ultra',
    productImage: '/images/products/xiaomi13.jpg',
    category: '数码产品',
    unitPrice: 4999,
    soldQuantity: 89,
    totalRevenue: 444911,
    refundRate: 3.2,
    avgRating: 4.6,
    stockStatus: 'in_stock'
  },
  {
    id: 4,
    productName: 'MacBook Pro M2',
    productImage: '/images/products/macbook.jpg',
    category: '数码产品',
    unitPrice: 12999,
    soldQuantity: 34,
    totalRevenue: 441966,
    refundRate: 0.8,
    avgRating: 4.9,
    stockStatus: 'in_stock'
  },
  {
    id: 5,
    productName: 'AirPods Pro 2',
    productImage: '/images/products/airpods.jpg',
    category: '数码产品',
    unitPrice: 1899,
    soldQuantity: 267,
    totalRevenue: 507033,
    refundRate: 4.1,
    avgRating: 4.7,
    stockStatus: 'in_stock'
  },
  {
    id: 6,
    productName: 'Nike Air Max',
    productImage: '/images/products/nike-airmax.jpg',
    category: '运动户外',
    unitPrice: 899,
    soldQuantity: 78,
    totalRevenue: 70122,
    refundRate: 6.2,
    avgRating: 4.4,
    stockStatus: 'out_of_stock'
  },
  {
    id: 7,
    productName: 'Adidas Ultraboost',
    productImage: '/images/products/adidas-ultraboost.jpg',
    category: '运动户外',
    unitPrice: 1299,
    soldQuantity: 45,
    totalRevenue: 58455,
    refundRate: 3.8,
    avgRating: 4.5,
    stockStatus: 'low_stock'
  },
  {
    id: 8,
    productName: 'Calvin Klein 衬衫',
    productImage: '/images/products/ck-shirt.jpg',
    category: '服装配饰',
    unitPrice: 599,
    soldQuantity: 123,
    totalRevenue: 73677,
    refundRate: 8.9,
    avgRating: 4.2,
    stockStatus: 'in_stock'
  }
])

// 计算属性
const filteredSalesData = computed(() => {
  let filtered = salesData.value

  if (searchKeyword.value) {
    filtered = filtered.filter(item =>
      item.productName.toLowerCase().includes(searchKeyword.value.toLowerCase())
    )
  }

  if (categoryFilter.value) {
    filtered = filtered.filter(item =>
      item.category === getCategoryName(categoryFilter.value)
    )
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

const getCategoryName = (value: string) => {
  const categoryMap: Record<string, string> = {
    'digital': '数码产品',
    'fashion': '服装配饰',
    'lifestyle': '生活用品',
    'sports': '运动户外'
  }
  return categoryMap[value] || value
}

const getStockStatusType = (status: string) => {
  const statusMap: Record<string, string> = {
    'in_stock': 'success',
    'low_stock': 'warning',
    'out_of_stock': 'danger'
  }
  return statusMap[status] || 'info'
}

const getStockStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    'in_stock': '充足',
    'low_stock': '偏少',
    'out_of_stock': '缺货'
  }
  return statusMap[status] || '未知'
}

const refreshData = () => {
  console.log('刷新数据，日期范围：', dateRange.value)
  // 这里实现数据刷新逻辑
}

const exportReport = () => {
  try {
    const reportData = []
    const currentDate = new Date().toISOString().slice(0, 10)
    const startDate = dateRange.value?.[0] ? new Date(dateRange.value[0]).toISOString().slice(0, 10) : '全部'
    const endDate = dateRange.value?.[1] ? new Date(dateRange.value[1]).toISOString().slice(0, 10) : '全部'

    // 添加报告标题
    reportData.push(['销售分析报告'])
    reportData.push([`生成日期：${currentDate}`])
    reportData.push([`统计期间：${startDate} 至 ${endDate}`])
    reportData.push(['']) // 空行

    // 添加关键指标
    reportData.push(['关键指标汇总'])
    reportData.push(['指标名称', '数值', '增长率'])
    reportData.push(['总营收', `¥${formatNumber(salesMetrics.totalRevenue)}`, `${salesMetrics.revenueGrowth}%`])
    reportData.push(['总订单数', formatNumber(salesMetrics.totalOrders), `${salesMetrics.ordersGrowth}%`])
    reportData.push(['平均订单金额', `¥${salesMetrics.avgOrderValue}`, `${salesMetrics.avgOrderGrowth}%`])
    reportData.push(['转化率', `${salesMetrics.conversionRate}%`, `${salesMetrics.conversionGrowth}%`])
    reportData.push(['']) // 空行

    // 添加产品销售明细
    reportData.push(['产品销售明细'])
    reportData.push([
      '产品名称',
      '产品分类',
      '单价',
      '销售数量',
      '总营收',
      '退款率',
      '平均评分',
      '库存状态'
    ])

    // 添加产品数据
    salesData.value.forEach(product => {
      reportData.push([
        product.productName,
        product.category,
        `¥${formatNumber(product.unitPrice)}`,
        formatNumber(product.soldQuantity),
        `¥${formatNumber(product.totalRevenue)}`,
        `${product.refundRate}%`,
        product.avgRating.toString(),
        getStockStatusText(product.stockStatus)
      ])
    })

    reportData.push(['']) // 空行

    // 添加统计分析
    reportData.push(['统计分析'])
    const totalSold = salesData.value.reduce((sum, product) => sum + product.soldQuantity, 0)
    const totalRevenue = salesData.value.reduce((sum, product) => sum + product.totalRevenue, 0)
    const avgRefundRate = (salesData.value.reduce((sum, product) => sum + product.refundRate, 0) / salesData.value.length).toFixed(2)
    const avgRating = (salesData.value.reduce((sum, product) => sum + product.avgRating, 0) / salesData.value.length).toFixed(1)

    // 库存状态统计
    const stockStats = salesData.value.reduce((stats, product) => {
      stats[product.stockStatus] = (stats[product.stockStatus] || 0) + 1
      return stats
    }, {})

    reportData.push(['统计项目', '数值'])
    reportData.push(['总销售数量', formatNumber(totalSold)])
    reportData.push(['总营收金额', `¥${formatNumber(totalRevenue)}`])
    reportData.push(['平均退款率', `${avgRefundRate}%`])
    reportData.push(['平均评分', avgRating])
    reportData.push(['库存充足产品', (stockStats['in_stock'] || 0).toString()])
    reportData.push(['库存低产品', (stockStats['low_stock'] || 0).toString()])
    reportData.push(['缺货产品', (stockStats['out_of_stock'] || 0).toString()])

    reportData.push(['']) // 空行
    reportData.push(['报告生成时间：', new Date().toLocaleString('zh-CN')])

    // 生成CSV内容
    const csvContent = reportData.map(row => {
      // 处理单元格合并（标题行）
      if (row.length === 1) {
        return `"${row[0]}"`
      }
      return row.map(field => `"${field}"`).join(',')
    }).join('\n')

    // 创建并下载文件
    const BOM = '\uFEFF'
    const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)

    link.setAttribute('href', url)
    link.setAttribute('download', `销售分析报告_${currentDate}.csv`)
    link.style.visibility = 'hidden'

    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)

    ElMessage.success(`成功导出销售分析报告（包含${salesData.value.length}个产品数据）`)

    console.log('销售分析报告导出完成', {
      timestamp: new Date().toISOString(),
      dateRange: { start: startDate, end: endDate },
      productCount: salesData.value.length,
      totalRevenue: totalRevenue,
      totalSold: totalSold,
      avgRefundRate: avgRefundRate,
      stockDistribution: stockStats,
      keyMetrics: {
        totalRevenue: salesMetrics.totalRevenue,
        totalOrders: salesMetrics.totalOrders,
        avgOrderValue: salesMetrics.avgOrderValue,
        conversionRate: salesMetrics.conversionRate
      }
    })

  } catch (error) {
    console.error('导出销售分析报告失败:', error)
    ElMessage.error('导出失败，请重试')
  }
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

const viewProductDetail = (product: any) => {
  selectedProduct.value = product
  productDetailVisible.value = true
  nextTick(() => {
    initProductTrendChart()
  })
}

const viewSalesHistory = (product: any) => {
  ElMessage.info(`查看 ${product.productName} 的销售历史`)
}

// 图表初始化
const initSalesTrendChart = () => {
  if (!salesTrendChart.value) return

  const chart = echarts.init(salesTrendChart.value)
  const option = {
    title: {
      text: '销售趋势分析',
      left: 'center'
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'cross'
      }
    },
    legend: {
      data: ['销售额', '订单数'],
      top: 30
    },
    xAxis: {
      type: 'category',
      data: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']
    },
    yAxis: [
      {
        type: 'value',
        name: '销售额(万元)',
        position: 'left'
      },
      {
        type: 'value',
        name: '订单数',
        position: 'right'
      }
    ],
    series: [
      {
        name: '销售额',
        type: 'line',
        data: [120, 132, 101, 134, 90, 230, 210, 165, 180, 200, 190, 220],
        smooth: true,
        itemStyle: {
          color: '#5470c6'
        }
      },
      {
        name: '订单数',
        type: 'bar',
        yAxisIndex: 1,
        data: [800, 950, 750, 980, 650, 1200, 1100, 920, 1000, 1150, 1080, 1250],
        itemStyle: {
          color: '#91cc75'
        }
      }
    ]
  }
  chart.setOption(option)
}

const initChannelChart = () => {
  if (!channelChart.value) return

  const chart = echarts.init(channelChart.value)
  const option = {
    title: {
      text: '销售渠道',
      left: 'center'
    },
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b} : {c} ({d}%)'
    },
    series: [
      {
        name: '销售渠道',
        type: 'pie',
        radius: '60%',
        data: [
          { value: 1048, name: '小程序商城' },
          { value: 735, name: '微信群分享' },
          { value: 580, name: '朋友圈推广' },
          { value: 484, name: '直播带货' },
          { value: 300, name: '其他渠道' }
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

const initFunnelChart = () => {
  if (!funnelChart.value) return

  const chart = echarts.init(funnelChart.value)
  const option = {
    title: {
      text: '销售转化漏斗',
      left: 'center'
    },
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b} : {c}'
    },
    series: [
      {
        name: '销售漏斗',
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
          { value: 100, name: '访问商品' },
          { value: 80, name: '查看详情' },
          { value: 60, name: '加入购物车' },
          { value: 40, name: '提交订单' },
          { value: 20, name: '完成支付' }
        ]
      }
    ]
  }
  chart.setOption(option)
}

const initProductRankingChart = () => {
  if (!productRankingChart.value) return

  const chart = echarts.init(productRankingChart.value)
  const option = {
    title: {
      text: '热销产品排行',
      left: 'center'
    },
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
      data: ['华为P50 Pro', 'iPhone 14', 'MacBook Pro M2', 'AirPods Pro 2', '小米13 Ultra', 'iPad Air', 'Apple Watch', 'Sony耳机', 'Samsung S23', '联想笔记本']
    },
    series: [
      {
        type: 'bar',
        data: [128, 156, 34, 267, 89, 45, 78, 56, 67, 43],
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
  chart.setOption(option)
}

const initProductTrendChart = () => {
  if (!productTrendChart.value) return

  const chart = echarts.init(productTrendChart.value)
  const option = {
    tooltip: {
      trigger: 'axis'
    },
    xAxis: {
      type: 'category',
      data: ['1月', '2月', '3月', '4月', '5月', '6月']
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '销量',
        type: 'line',
        data: [15, 23, 18, 35, 28, 42],
        smooth: true,
        itemStyle: {
          color: '#5470c6'
        }
      }
    ]
  }
  chart.setOption(option)
}

const updateTrendChart = () => {
  // 根据选择的时间段更新趋势图
  console.log('更新趋势图：', trendPeriod.value)
  initSalesTrendChart()
}

// 生命周期
onMounted(() => {
  nextTick(() => {
    initSalesTrendChart()
    initChannelChart()
    initFunnelChart()
    initProductRankingChart()
  })
})
</script>

<style scoped lang="scss">
.sales-analysis {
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

      &.revenue {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      }

      &.orders {
        background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
      }

      &.avg-order {
        background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
      }

      &.conversion {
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

.product-info {
  display: flex;
  align-items: center;

  .product-image {
    width: 40px;
    height: 40px;
    border-radius: 4px;
    margin-right: 10px;
  }
}

.pagination-wrapper {
  margin-top: 20px;
  display: flex;
  justify-content: center;
}

.product-detail {
  .detail-image {
    width: 100%;
    height: 200px;
    border-radius: 8px;
  }

  .detail-info {
    h3 {
      margin-top: 0;
      color: #303133;
    }

    p {
      margin: 10px 0;
      color: #606266;

      strong {
        color: #303133;
      }
    }
  }

  .detail-charts {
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

:deep(.el-rate) {
  .el-rate__text {
    font-size: 12px;
    margin-left: 5px;
  }
}
</style>