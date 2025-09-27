<template>
  <div class="product-analysis">
    <!-- 页面头部 -->
    <div class="page-header">
      <h2>商品分析</h2>
      <div class="header-actions">
        <el-date-picker
          v-model="dateRange"
          type="datetimerange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          @change="refreshData"
        />
        <el-button type="primary" @click="exportProductReport">
          <el-icon><Document /></el-icon>
          导出分析报告
        </el-button>
      </div>
    </div>

    <!-- 商品概览指标 -->
    <div class="metrics-grid">
      <el-card class="metric-card">
        <div class="metric-content">
          <div class="metric-icon total-products">
            <el-icon><Box /></el-icon>
          </div>
          <div class="metric-info">
            <div class="metric-value">{{ formatNumber(productMetrics.totalProducts) }}</div>
            <div class="metric-label">商品总数</div>
            <div class="metric-change positive">
              <el-icon><TrendCharts /></el-icon>
              +{{ productMetrics.productGrowth }}%
            </div>
          </div>
        </div>
      </el-card>

      <el-card class="metric-card">
        <div class="metric-content">
          <div class="metric-icon hot-products">
            <el-icon><Star /></el-icon>
          </div>
          <div class="metric-info">
            <div class="metric-value">{{ productMetrics.hotProducts }}</div>
            <div class="metric-label">热销商品</div>
            <div class="metric-change positive">
              <el-icon><TrendCharts /></el-icon>
              +{{ productMetrics.hotGrowth }}%
            </div>
          </div>
        </div>
      </el-card>

      <el-card class="metric-card">
        <div class="metric-content">
          <div class="metric-icon avg-rating">
            <el-icon><Trophy /></el-icon>
          </div>
          <div class="metric-info">
            <div class="metric-value">{{ productMetrics.avgRating }}</div>
            <div class="metric-label">平均评分</div>
            <div class="metric-change positive">
              <el-icon><TrendCharts /></el-icon>
              +{{ productMetrics.ratingGrowth }}%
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
            <div class="metric-value">{{ productMetrics.conversionRate }}%</div>
            <div class="metric-label">商品转化率</div>
            <div class="metric-change negative">
              <el-icon><TrendCharts /></el-icon>
              {{ productMetrics.conversionChange }}%
            </div>
          </div>
        </div>
      </el-card>
    </div>

    <!-- 图表区域 -->
    <div class="charts-section">
      <el-row :gutter="20">
        <!-- 商品销量趋势 -->
        <el-col :span="16">
          <el-card class="chart-card">
            <template #header>
              <div class="chart-header">
                <h3>商品销量趋势</h3>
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

        <!-- 商品分类分布 -->
        <el-col :span="8">
          <el-card class="chart-card">
            <template #header>
              <h3>商品分类分布</h3>
            </template>
            <div ref="categoryChart" class="chart-container-small"></div>
          </el-card>
        </el-col>
      </el-row>

      <el-row :gutter="20" style="margin-top: 20px;">
        <!-- 价格区间分布 -->
        <el-col :span="12">
          <el-card class="chart-card">
            <template #header>
              <h3>价格区间分布</h3>
            </template>
            <div ref="priceDistributionChart" class="chart-container-medium"></div>
          </el-card>
        </el-col>

        <!-- 库存状态分析 -->
        <el-col :span="12">
          <el-card class="chart-card">
            <template #header>
              <h3>库存状态分析</h3>
            </template>
            <div ref="stockAnalysisChart" class="chart-container-medium"></div>
          </el-card>
        </el-col>
      </el-row>

      <el-row :gutter="20" style="margin-top: 20px;">
        <!-- 商品评分分布 -->
        <el-col :span="16">
          <el-card class="chart-card">
            <template #header>
              <h3>商品评分分布</h3>
            </template>
            <div ref="ratingDistributionChart" class="chart-container"></div>
          </el-card>
        </el-col>

        <!-- 退款率分析 -->
        <el-col :span="8">
          <el-card class="chart-card">
            <template #header>
              <h3>退款率分析</h3>
            </template>
            <div ref="refundAnalysisChart" class="chart-container-small"></div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 商品排行榜 -->
    <el-row :gutter="20" style="margin-bottom: 20px;">
      <el-col :span="8">
        <el-card class="ranking-card">
          <template #header>
            <h3>销量排行榜 TOP10</h3>
          </template>
          <div class="ranking-list">
            <div
              v-for="(item, index) in salesRanking"
              :key="item.id"
              class="ranking-item"
            >
              <div class="ranking-index" :class="getRankingClass(index)">
                {{ index + 1 }}
              </div>
              <el-image :src="item.image" class="product-image"></el-image>
              <div class="product-info">
                <div class="product-name">{{ item.name }}</div>
                <div class="product-sales">销量: {{ formatNumber(item.sales) }}</div>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="8">
        <el-card class="ranking-card">
          <template #header>
            <h3>评分排行榜 TOP10</h3>
          </template>
          <div class="ranking-list">
            <div
              v-for="(item, index) in ratingRanking"
              :key="item.id"
              class="ranking-item"
            >
              <div class="ranking-index" :class="getRankingClass(index)">
                {{ index + 1 }}
              </div>
              <el-image :src="item.image" class="product-image"></el-image>
              <div class="product-info">
                <div class="product-name">{{ item.name }}</div>
                <div class="product-rating">
                  <el-rate v-model="item.rating" disabled show-score></el-rate>
                </div>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="8">
        <el-card class="ranking-card">
          <template #header>
            <h3>收藏排行榜 TOP10</h3>
          </template>
          <div class="ranking-list">
            <div
              v-for="(item, index) in favoriteRanking"
              :key="item.id"
              class="ranking-item"
            >
              <div class="ranking-index" :class="getRankingClass(index)">
                {{ index + 1 }}
              </div>
              <el-image :src="item.image" class="product-image"></el-image>
              <div class="product-info">
                <div class="product-name">{{ item.name }}</div>
                <div class="product-favorites">收藏: {{ formatNumber(item.favorites) }}</div>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 商品详细列表 -->
    <el-card class="table-card">
      <template #header>
        <div class="table-header">
          <h3>商品详细分析</h3>
          <div class="table-actions">
            <el-input
              v-model="searchKeyword"
              placeholder="搜索商品名称"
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
            <el-select v-model="statusFilter" placeholder="商品状态" @change="handleFilter">
              <el-option label="全部状态" value=""></el-option>
              <el-option label="在售" value="active"></el-option>
              <el-option label="下架" value="inactive"></el-option>
              <el-option label="缺货" value="out_of_stock"></el-option>
            </el-select>
          </div>
        </div>
      </template>

      <el-table :data="filteredProductData" style="width: 100%" v-loading="tableLoading">
        <el-table-column prop="name" label="商品名称" width="200">
          <template #default="{ row }">
            <div class="product-info">
              <el-image :src="row.image" class="product-image"></el-image>
              <span>{{ row.name }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="category" label="分类" width="120"></el-table-column>
        <el-table-column prop="price" label="价格" width="100" sortable>
          <template #default="{ row }">
            ¥{{ row.price }}
          </template>
        </el-table-column>
        <el-table-column prop="sales" label="销量" width="100" sortable></el-table-column>
        <el-table-column prop="revenue" label="营收" width="120" sortable>
          <template #default="{ row }">
            ¥{{ formatNumber(row.revenue) }}
          </template>
        </el-table-column>
        <el-table-column prop="views" label="浏览量" width="100" sortable></el-table-column>
        <el-table-column prop="conversionRate" label="转化率" width="100" sortable>
          <template #default="{ row }">
            {{ row.conversionRate }}%
          </template>
        </el-table-column>
        <el-table-column prop="rating" label="评分" width="120">
          <template #default="{ row }">
            <el-rate v-model="row.rating" disabled show-score></el-rate>
          </template>
        </el-table-column>
        <el-table-column prop="stock" label="库存" width="100">
          <template #default="{ row }">
            <el-tag :type="getStockType(row.stock)">
              {{ row.stock }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="viewProductDetail(row)">
              查看详情
            </el-button>
            <el-button type="primary" link @click="viewAnalysisReport(row)">
              分析报告
            </el-button>
            <el-button type="primary" link @click="optimizeSuggestion(row)">
              优化建议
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

    <!-- 商品详情对话框 -->
    <el-dialog v-model="productDetailVisible" title="商品分析详情" width="1000px">
      <div v-if="selectedProduct" class="product-detail">
        <el-row :gutter="20">
          <el-col :span="8">
            <el-image :src="selectedProduct.image" class="detail-image"></el-image>
          </el-col>
          <el-col :span="16">
            <div class="detail-info">
              <h3>{{ selectedProduct.name }}</h3>
              <el-descriptions :column="2" border>
                <el-descriptions-item label="分类">
                  {{ selectedProduct.category }}
                </el-descriptions-item>
                <el-descriptions-item label="价格">
                  ¥{{ selectedProduct.price }}
                </el-descriptions-item>
                <el-descriptions-item label="销量">
                  {{ formatNumber(selectedProduct.sales) }}
                </el-descriptions-item>
                <el-descriptions-item label="营收">
                  ¥{{ formatNumber(selectedProduct.revenue) }}
                </el-descriptions-item>
                <el-descriptions-item label="浏览量">
                  {{ formatNumber(selectedProduct.views) }}
                </el-descriptions-item>
                <el-descriptions-item label="转化率">
                  {{ selectedProduct.conversionRate }}%
                </el-descriptions-item>
                <el-descriptions-item label="评分">
                  {{ selectedProduct.rating }}/5.0
                </el-descriptions-item>
                <el-descriptions-item label="库存">
                  {{ selectedProduct.stock }}
                </el-descriptions-item>
              </el-descriptions>
            </div>
          </el-col>
        </el-row>

        <div class="detail-charts">
          <h4>销售趋势</h4>
          <div ref="productDetailChart" style="height: 300px;"></div>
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
  Box,
  Star,
  Trophy,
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
const statusFilter = ref('')
const currentPage = ref(1)
const pageSize = ref(20)
const totalItems = ref(0)
const tableLoading = ref(false)
const productDetailVisible = ref(false)
const selectedProduct = ref(null)

// 图表引用
const salesTrendChart = ref<HTMLElement>()
const categoryChart = ref<HTMLElement>()
const priceDistributionChart = ref<HTMLElement>()
const stockAnalysisChart = ref<HTMLElement>()
const ratingDistributionChart = ref<HTMLElement>()
const refundAnalysisChart = ref<HTMLElement>()
const productDetailChart = ref<HTMLElement>()

// 商品指标数据
const productMetrics = reactive({
  totalProducts: 3847,
  productGrowth: 8.6,
  hotProducts: 245,
  hotGrowth: 15.2,
  avgRating: 4.3,
  ratingGrowth: 3.8,
  conversionRate: 12.4,
  conversionChange: -1.2
})

// 排行榜数据
const salesRanking = ref([
  { id: 1, name: 'iPhone 14 Pro', image: '/images/products/iphone14.jpg', sales: 2847 },
  { id: 2, name: '华为P50 Pro', image: '/images/products/huawei-p50.jpg', sales: 2156 },
  { id: 3, name: 'MacBook Pro M2', image: '/images/products/macbook.jpg', sales: 1879 },
  { id: 4, name: 'AirPods Pro 2', image: '/images/products/airpods.jpg', sales: 1654 },
  { id: 5, name: '小米13 Ultra', image: '/images/products/xiaomi13.jpg', sales: 1432 }
])

const ratingRanking = ref([
  { id: 1, name: 'iPhone 14 Pro', image: '/images/products/iphone14.jpg', rating: 4.9 },
  { id: 2, name: 'MacBook Pro M2', image: '/images/products/macbook.jpg', rating: 4.8 },
  { id: 3, name: 'AirPods Pro 2', image: '/images/products/airpods.jpg', rating: 4.7 },
  { id: 4, name: '华为P50 Pro', image: '/images/products/huawei-p50.jpg', rating: 4.6 },
  { id: 5, name: '小米13 Ultra', image: '/images/products/xiaomi13.jpg', rating: 4.5 }
])

const favoriteRanking = ref([
  { id: 1, name: 'iPhone 14 Pro', image: '/images/products/iphone14.jpg', favorites: 8745 },
  { id: 2, name: 'MacBook Pro M2', image: '/images/products/macbook.jpg', favorites: 6234 },
  { id: 3, name: '华为P50 Pro', image: '/images/products/huawei-p50.jpg', favorites: 5876 },
  { id: 4, name: 'AirPods Pro 2', image: '/images/products/airpods.jpg', favorites: 4523 },
  { id: 5, name: '小米13 Ultra', image: '/images/products/xiaomi13.jpg', favorites: 3987 }
])

// 商品数据
const productData = ref([
  {
    id: 1,
    name: 'iPhone 14 Pro',
    image: '/images/products/iphone14.jpg',
    category: '数码产品',
    price: 7999,
    sales: 2847,
    revenue: 22772653,
    views: 45632,
    conversionRate: 6.2,
    rating: 4.9,
    stock: 156,
    status: 'active'
  },
  {
    id: 2,
    name: '华为P50 Pro',
    image: '/images/products/huawei-p50.jpg',
    category: '数码产品',
    price: 5999,
    revenue: 12932844,
    sales: 2156,
    views: 38745,
    conversionRate: 5.6,
    rating: 4.6,
    stock: 89,
    status: 'active'
  },
  {
    id: 3,
    name: 'MacBook Pro M2',
    image: '/images/products/macbook.jpg',
    category: '数码产品',
    price: 12999,
    sales: 1879,
    revenue: 24419121,
    views: 28934,
    conversionRate: 6.5,
    rating: 4.8,
    stock: 23,
    status: 'active'
  },
  {
    id: 4,
    name: 'AirPods Pro 2',
    image: '/images/products/airpods.jpg',
    category: '数码产品',
    price: 1899,
    sales: 1654,
    revenue: 3141546,
    views: 19876,
    conversionRate: 8.3,
    rating: 4.7,
    stock: 234,
    status: 'active'
  },
  {
    id: 5,
    name: '小米13 Ultra',
    image: '/images/products/xiaomi13.jpg',
    category: '数码产品',
    price: 4999,
    sales: 1432,
    revenue: 7158568,
    views: 23456,
    conversionRate: 6.1,
    rating: 4.5,
    stock: 67,
    status: 'active'
  },
  {
    id: 6,
    name: 'Nike Air Max',
    image: '/images/products/nike-airmax.jpg',
    category: '运动户外',
    price: 899,
    sales: 987,
    revenue: 887313,
    views: 15432,
    conversionRate: 6.4,
    rating: 4.3,
    stock: 0,
    status: 'out_of_stock'
  },
  {
    id: 7,
    name: 'Adidas Ultraboost',
    image: '/images/products/adidas-ultraboost.jpg',
    category: '运动户外',
    price: 1299,
    sales: 756,
    revenue: 982044,
    views: 12876,
    conversionRate: 5.9,
    rating: 4.4,
    stock: 45,
    status: 'active'
  },
  {
    id: 8,
    name: 'Calvin Klein 衬衫',
    image: '/images/products/ck-shirt.jpg',
    category: '服装配饰',
    price: 599,
    sales: 645,
    revenue: 386355,
    views: 9876,
    conversionRate: 6.5,
    rating: 4.2,
    stock: 123,
    status: 'inactive'
  }
])

// 计算属性
const filteredProductData = computed(() => {
  let filtered = productData.value

  if (searchKeyword.value) {
    filtered = filtered.filter(item =>
      item.name.toLowerCase().includes(searchKeyword.value.toLowerCase())
    )
  }

  if (categoryFilter.value) {
    filtered = filtered.filter(item =>
      item.category === getCategoryName(categoryFilter.value)
    )
  }

  if (statusFilter.value) {
    filtered = filtered.filter(item => item.status === statusFilter.value)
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

const getStockType = (stock: number) => {
  if (stock === 0) return 'danger'
  if (stock < 50) return 'warning'
  return 'success'
}

const getStatusType = (status: string) => {
  const typeMap: Record<string, string> = {
    'active': 'success',
    'inactive': 'warning',
    'out_of_stock': 'danger'
  }
  return typeMap[status] || 'info'
}

const getStatusText = (status: string) => {
  const textMap: Record<string, string> = {
    'active': '在售',
    'inactive': '下架',
    'out_of_stock': '缺货'
  }
  return textMap[status] || '未知'
}

const getRankingClass = (index: number) => {
  if (index === 0) return 'first'
  if (index === 1) return 'second'
  if (index === 2) return 'third'
  return 'normal'
}

const refreshData = () => {
  console.log('刷新商品数据，日期范围：', dateRange.value)
}

const exportProductReport = () => {
  ElMessage.success('商品分析报告导出功能开发中...')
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
    initProductDetailChart()
  })
}

const viewAnalysisReport = (product: any) => {
  ElMessage.info(`查看 ${product.name} 的分析报告`)
}

const optimizeSuggestion = (product: any) => {
  ElMessage.info(`查看 ${product.name} 的优化建议`)
}

// 图表初始化
const initSalesTrendChart = () => {
  if (!salesTrendChart.value) return

  const chart = echarts.init(salesTrendChart.value)
  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'cross'
      }
    },
    legend: {
      data: ['销量', '营收', '浏览量']
    },
    xAxis: {
      type: 'category',
      data: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']
    },
    yAxis: [
      {
        type: 'value',
        name: '销量/浏览量',
        position: 'left'
      },
      {
        type: 'value',
        name: '营收(万元)',
        position: 'right'
      }
    ],
    series: [
      {
        name: '销量',
        type: 'bar',
        data: [1200, 1350, 1180, 1420, 980, 1650, 1480, 1320, 1580, 1720, 1650, 1890],
        itemStyle: {
          color: '#5470c6'
        }
      },
      {
        name: '浏览量',
        type: 'line',
        data: [8500, 9200, 8800, 9600, 8200, 10200, 9800, 9400, 10100, 10800, 10500, 11200],
        smooth: true,
        itemStyle: {
          color: '#91cc75'
        }
      },
      {
        name: '营收',
        type: 'line',
        yAxisIndex: 1,
        data: [150, 180, 165, 195, 140, 220, 210, 185, 225, 240, 235, 265],
        smooth: true,
        itemStyle: {
          color: '#fac858'
        }
      }
    ]
  }
  chart.setOption(option)
}

const initCategoryChart = () => {
  if (!categoryChart.value) return

  const chart = echarts.init(categoryChart.value)
  const option = {
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b} : {c} ({d}%)'
    },
    series: [
      {
        name: '商品分类',
        type: 'pie',
        radius: '60%',
        data: [
          { value: 1548, name: '数码产品' },
          { value: 935, name: '服装配饰' },
          { value: 680, name: '生活用品' },
          { value: 484, name: '运动户外' },
          { value: 200, name: '其他' }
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

const initPriceDistributionChart = () => {
  if (!priceDistributionChart.value) return

  const chart = echarts.init(priceDistributionChart.value)
  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    xAxis: {
      type: 'category',
      data: ['0-100', '100-500', '500-1000', '1000-3000', '3000-5000', '5000+']
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        type: 'bar',
        data: [324, 876, 1234, 987, 456, 234],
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

const initStockAnalysisChart = () => {
  if (!stockAnalysisChart.value) return

  const chart = echarts.init(stockAnalysisChart.value)
  const option = {
    tooltip: {
      trigger: 'item'
    },
    series: [
      {
        type: 'pie',
        radius: ['40%', '70%'],
        data: [
          { value: 2456, name: '库存充足' },
          { value: 987, name: '库存偏少' },
          { value: 234, name: '缺货' },
          { value: 170, name: '待补货' }
        ]
      }
    ]
  }
  chart.setOption(option)
}

const initRatingDistributionChart = () => {
  if (!ratingDistributionChart.value) return

  const chart = echarts.init(ratingDistributionChart.value)
  const option = {
    tooltip: {
      trigger: 'axis'
    },
    xAxis: {
      type: 'category',
      data: ['5星', '4星', '3星', '2星', '1星']
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '商品数量',
        type: 'bar',
        data: [1234, 987, 456, 234, 89],
        itemStyle: {
          color: '#fac858'
        }
      }
    ]
  }
  chart.setOption(option)
}

const initRefundAnalysisChart = () => {
  if (!refundAnalysisChart.value) return

  const chart = echarts.init(refundAnalysisChart.value)
  const option = {
    tooltip: {
      trigger: 'item'
    },
    series: [
      {
        type: 'pie',
        radius: '60%',
        data: [
          { value: 85, name: '正常(<5%)' },
          { value: 12, name: '偏高(5-10%)' },
          { value: 3, name: '异常(>10%)' }
        ]
      }
    ]
  }
  chart.setOption(option)
}

const initProductDetailChart = () => {
  if (!productDetailChart.value) return

  const chart = echarts.init(productDetailChart.value)
  const option = {
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['销量', '浏览量', '收藏量']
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
        data: [120, 132, 101, 134, 90, 230],
        smooth: true
      },
      {
        name: '浏览量',
        type: 'line',
        data: [1200, 1350, 1180, 1420, 980, 1650],
        smooth: true
      },
      {
        name: '收藏量',
        type: 'line',
        data: [450, 520, 380, 580, 420, 760],
        smooth: true
      }
    ]
  }
  chart.setOption(option)
}

const updateTrendChart = () => {
  console.log('更新商品销量趋势图：', trendPeriod.value)
  initSalesTrendChart()
}

// 生命周期
onMounted(() => {
  nextTick(() => {
    initSalesTrendChart()
    initCategoryChart()
    initPriceDistributionChart()
    initStockAnalysisChart()
    initRatingDistributionChart()
    initRefundAnalysisChart()
  })
})
</script>

<style scoped lang="scss">
.product-analysis {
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

      &.total-products {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      }

      &.hot-products {
        background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
      }

      &.avg-rating {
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

.ranking-card {
  .ranking-list {
    .ranking-item {
      display: flex;
      align-items: center;
      padding: 10px 0;
      border-bottom: 1px solid #ebeef5;

      &:last-child {
        border-bottom: none;
      }

      .ranking-index {
        width: 30px;
        height: 30px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-right: 10px;
        font-weight: bold;
        color: white;

        &.first {
          background: linear-gradient(135deg, #FFD700, #FFA500);
        }

        &.second {
          background: linear-gradient(135deg, #C0C0C0, #A9A9A9);
        }

        &.third {
          background: linear-gradient(135deg, #CD7F32, #B8860B);
        }

        &.normal {
          background: #909399;
        }
      }

      .product-image {
        width: 40px;
        height: 40px;
        border-radius: 4px;
        margin-right: 10px;
      }

      .product-info {
        flex: 1;

        .product-name {
          font-weight: 500;
          color: #303133;
          margin-bottom: 5px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .product-sales,
        .product-favorites {
          font-size: 12px;
          color: #909399;
        }

        .product-rating {
          :deep(.el-rate) {
            .el-rate__text {
              font-size: 12px;
              margin-left: 5px;
            }
          }
        }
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
    height: 250px;
    border-radius: 8px;
  }

  .detail-info {
    h3 {
      margin-top: 0;
      color: #303133;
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

:deep(.el-descriptions__body) {
  .el-descriptions__table {
    .el-descriptions__cell {
      padding: 8px 15px;
    }
  }
}
</style>