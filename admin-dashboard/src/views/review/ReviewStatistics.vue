<template>
  <div class="review-statistics">
    <div class="page-header">
      <h1>评价统计</h1>
      <p>查看评价数据统计和分析报告</p>
    </div>

    <!-- 时间筛选 -->
    <el-card class="filter-card">
      <el-form :model="filterForm" inline>
        <el-form-item label="统计周期">
          <el-radio-group v-model="filterForm.period" @change="handlePeriodChange">
            <el-radio-button label="today">今日</el-radio-button>
            <el-radio-button label="week">本周</el-radio-button>
            <el-radio-button label="month">本月</el-radio-button>
            <el-radio-button label="quarter">本季度</el-radio-button>
            <el-radio-button label="year">本年</el-radio-button>
            <el-radio-button label="custom">自定义</el-radio-button>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="时间范围" v-if="filterForm.period === 'custom'">
          <el-date-picker
            v-model="filterForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            @change="loadStatistics"
          />
        </el-form-item>
        <el-form-item label="商品分类">
          <el-select v-model="filterForm.category" placeholder="选择分类" clearable @change="loadStatistics">
            <el-option label="全部分类" value="" />
            <el-option label="手机数码" value="digital" />
            <el-option label="服装鞋包" value="clothing" />
            <el-option label="家居生活" value="home" />
            <el-option label="美妆护肤" value="beauty" />
            <el-option label="运动户外" value="sports" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="exportReport">
            <el-icon><Download /></el-icon>
            导出报表
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 核心指标卡片 -->
    <div class="statistics-overview">
      <el-row :gutter="20">
        <el-col :span="6">
          <el-card class="metric-card">
            <div class="metric-content">
              <div class="metric-icon total">
                <el-icon><ChatDotRound /></el-icon>
              </div>
              <div class="metric-info">
                <div class="metric-number">{{ overviewStats.totalReviews }}</div>
                <div class="metric-label">总评价数</div>
                <div class="metric-trend positive">
                  <el-icon><ArrowUp /></el-icon>
                  +{{ overviewStats.reviewGrowth }}%
                </div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="metric-card">
            <div class="metric-content">
              <div class="metric-icon rating">
                <el-icon><Star /></el-icon>
              </div>
              <div class="metric-info">
                <div class="metric-number">{{ overviewStats.avgRating }}</div>
                <div class="metric-label">平均评分</div>
                <div class="metric-trend positive">
                  <el-icon><ArrowUp /></el-icon>
                  +{{ overviewStats.ratingGrowth }}%
                </div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="metric-card">
            <div class="metric-content">
              <div class="metric-icon response">
                <el-icon><ChatLineRound /></el-icon>
              </div>
              <div class="metric-info">
                <div class="metric-number">{{ overviewStats.responseRate }}%</div>
                <div class="metric-label">回复率</div>
                <div class="metric-trend negative">
                  <el-icon><ArrowDown /></el-icon>
                  -{{ overviewStats.responseDecline }}%
                </div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="metric-card">
            <div class="metric-content">
              <div class="metric-icon satisfaction">
                <el-icon><Promotion /></el-icon>
              </div>
              <div class="metric-info">
                <div class="metric-number">{{ overviewStats.satisfaction }}%</div>
                <div class="metric-label">满意度</div>
                <div class="metric-trend positive">
                  <el-icon><ArrowUp /></el-icon>
                  +{{ overviewStats.satisfactionGrowth }}%
                </div>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 图表分析区域 -->
    <el-row :gutter="20">
      <!-- 评价趋势图表 -->
      <el-col :span="12">
        <el-card class="chart-card">
          <template #header>
            <div class="card-header">
              <span>评价趋势</span>
              <el-tag type="info">近30天</el-tag>
            </div>
          </template>
          <div ref="trendChart" class="chart-container"></div>
        </el-card>
      </el-col>

      <!-- 评分分布图表 -->
      <el-col :span="12">
        <el-card class="chart-card">
          <template #header>
            <div class="card-header">
              <span>评分分布</span>
              <el-tag type="info">{{ filterForm.period === 'today' ? '今日' : '本月' }}</el-tag>
            </div>
          </template>
          <div ref="ratingChart" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20">
      <!-- 分类统计图表 -->
      <el-col :span="12">
        <el-card class="chart-card">
          <template #header>
            <div class="card-header">
              <span>分类评价统计</span>
              <el-button type="text" @click="switchCategoryChart">
                {{ categoryChartType === 'count' ? '切换到评分' : '切换到数量' }}
              </el-button>
            </div>
          </template>
          <div ref="categoryChart" class="chart-container"></div>
        </el-card>
      </el-col>

      <!-- 情感分析图表 -->
      <el-col :span="12">
        <el-card class="chart-card">
          <template #header>
            <div class="card-header">
              <span>情感分析</span>
              <el-tag type="info">智能AI分析</el-tag>
            </div>
          </template>
          <div ref="sentimentChart" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 详细数据表格 -->
    <el-card class="table-card">
      <template #header>
        <div class="card-header">
          <span>商品评价排行</span>
          <div class="header-controls">
            <el-radio-group v-model="rankingType" size="small" @change="loadRankingData">
              <el-radio-button label="rating">评分排行</el-radio-button>
              <el-radio-button label="count">数量排行</el-radio-button>
              <el-radio-button label="growth">增长排行</el-radio-button>
            </el-radio-group>
          </div>
        </div>
      </template>

      <el-table :data="rankingData" stripe v-loading="tableLoading">
        <el-table-column type="index" label="排名" width="60" align="center">
          <template #default="{ $index }">
            <div class="ranking-badge" :class="getRankingClass($index)">
              {{ $index + 1 }}
            </div>
          </template>
        </el-table-column>
        <el-table-column label="商品信息" min-width="200">
          <template #default="{ row }">
            <div class="product-info">
              <el-image
                :src="row.image"
                class="product-image"
                fit="cover"
              />
              <div class="product-details">
                <div class="product-name">{{ row.name }}</div>
                <div class="product-category">{{ row.category }}</div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="总评价数" prop="totalReviews" width="100" align="center" />
        <el-table-column label="平均评分" width="120" align="center">
          <template #default="{ row }">
            <div class="rating-display">
              <el-rate v-model="row.avgRating" disabled size="small" />
              <span class="rating-text">{{ row.avgRating }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="好评率" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="row.positiveRate >= 90 ? 'success' : row.positiveRate >= 70 ? 'warning' : 'danger'">
              {{ row.positiveRate }}%
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="本月增长" width="100" align="center">
          <template #default="{ row }">
            <div class="growth-indicator" :class="row.growth >= 0 ? 'positive' : 'negative'">
              <el-icon>
                <ArrowUp v-if="row.growth >= 0" />
                <ArrowDown v-else />
              </el-icon>
              {{ Math.abs(row.growth) }}%
            </div>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="120" align="center">
          <template #default="{ row }">
            <el-button type="text" @click="viewProductDetails(row)">
              查看详情
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="pagination.currentPage"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 词云分析 -->
    <el-card class="chart-card">
      <template #header>
        <div class="card-header">
          <span>评价关键词云</span>
          <div class="header-controls">
            <el-radio-group v-model="wordCloudType" size="small" @change="generateWordCloud">
              <el-radio-button label="positive">正面词汇</el-radio-button>
              <el-radio-button label="negative">负面词汇</el-radio-button>
              <el-radio-button label="all">全部词汇</el-radio-button>
            </el-radio-group>
          </div>
        </div>
      </template>
      <div ref="wordCloudChart" class="chart-container word-cloud"></div>
    </el-card>

    <!-- 商品详情对话框 -->
    <el-dialog
      v-model="detailDialogVisible"
      title="商品评价详情"
      width="900px"
    >
      <div v-if="selectedProduct" class="product-detail">
        <div class="detail-header">
          <el-image
            :src="selectedProduct.image"
            class="detail-product-image"
            fit="cover"
          />
          <div class="detail-product-info">
            <h3>{{ selectedProduct.name }}</h3>
            <p class="product-category">分类：{{ selectedProduct.category }}</p>
            <div class="product-stats">
              <div class="stat-item">
                <span class="stat-label">总评价：</span>
                <span class="stat-value">{{ selectedProduct.totalReviews }}</span>
              </div>
              <div class="stat-item">
                <span class="stat-label">平均评分：</span>
                <el-rate v-model="selectedProduct.avgRating" disabled size="small" />
                <span class="stat-value">{{ selectedProduct.avgRating }}</span>
              </div>
              <div class="stat-item">
                <span class="stat-label">好评率：</span>
                <span class="stat-value">{{ selectedProduct.positiveRate }}%</span>
              </div>
            </div>
          </div>
        </div>

        <el-divider />

        <div class="detail-charts">
          <el-row :gutter="20">
            <el-col :span="12">
              <h4>评分分布</h4>
              <div ref="detailRatingChart" class="small-chart"></div>
            </el-col>
            <el-col :span="12">
              <h4>评价趋势</h4>
              <div ref="detailTrendChart" class="small-chart"></div>
            </el-col>
          </el-row>
        </div>

        <el-divider />

        <div class="recent-reviews">
          <h4>最新评价</h4>
          <div class="review-list">
            <div v-for="review in selectedProduct.recentReviews" :key="review.id" class="review-item">
              <div class="review-header">
                <span class="reviewer">{{ review.userName }}</span>
                <el-rate v-model="review.rating" disabled size="small" />
                <span class="review-time">{{ review.createTime }}</span>
              </div>
              <div class="review-content">{{ review.content }}</div>
            </div>
          </div>
        </div>
      </div>

      <template #footer>
        <el-button @click="detailDialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, nextTick } from 'vue'
import { ElMessage } from 'element-plus'
import {
  Download,
  ChatDotRound,
  Star,
  ChatLineRound,
  Promotion,
  ArrowUp,
  ArrowDown
} from '@element-plus/icons-vue'
import * as echarts from 'echarts'

const loading = ref(false)
const tableLoading = ref(false)
const detailDialogVisible = ref(false)
const selectedProduct = ref(null)

// 图表实例
const trendChart = ref(null)
const ratingChart = ref(null)
const categoryChart = ref(null)
const sentimentChart = ref(null)
const wordCloudChart = ref(null)
const detailRatingChart = ref(null)
const detailTrendChart = ref(null)

let trendChartInstance = null
let ratingChartInstance = null
let categoryChartInstance = null
let sentimentChartInstance = null
let wordCloudChartInstance = null
let detailRatingChartInstance = null
let detailTrendChartInstance = null

// 筛选表单
const filterForm = reactive({
  period: 'month',
  dateRange: [],
  category: ''
})

// 排行类型
const rankingType = ref('rating')
const categoryChartType = ref('count')
const wordCloudType = ref('all')

// 分页
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 100
})

// 统计概览数据
const overviewStats = ref({
  totalReviews: 15847,
  reviewGrowth: 12.5,
  avgRating: 4.6,
  ratingGrowth: 3.2,
  responseRate: 87,
  responseDecline: 2.1,
  satisfaction: 92,
  satisfactionGrowth: 5.8
})

// 排行数据
const rankingData = ref([
  {
    id: 1,
    name: 'iPhone 14 Pro 256GB 深空黑色',
    category: '手机数码',
    image: 'https://picsum.photos/60/60?random=1',
    totalReviews: 2847,
    avgRating: 4.8,
    positiveRate: 95,
    growth: 15.3
  },
  {
    id: 2,
    name: '耐克 Air Max 270 运动鞋',
    category: '运动户外',
    image: 'https://picsum.photos/60/60?random=2',
    totalReviews: 1956,
    avgRating: 4.6,
    positiveRate: 89,
    growth: 8.7
  },
  {
    id: 3,
    name: '雅诗兰黛小棕瓶精华液',
    category: '美妆护肤',
    image: 'https://picsum.photos/60/60?random=3',
    totalReviews: 1823,
    avgRating: 4.7,
    positiveRate: 92,
    growth: -2.1
  },
  {
    id: 4,
    name: '小米13 Ultra 512GB',
    category: '手机数码',
    image: 'https://picsum.photos/60/60?random=4',
    totalReviews: 1654,
    avgRating: 4.5,
    positiveRate: 86,
    growth: 11.2
  },
  {
    id: 5,
    name: 'Levi\'s 501 经典牛仔裤',
    category: '服装鞋包',
    image: 'https://picsum.photos/60/60?random=5',
    totalReviews: 1432,
    avgRating: 4.4,
    positiveRate: 83,
    growth: 6.9
  }
])

// 获取排名样式类
const getRankingClass = (index) => {
  if (index === 0) return 'gold'
  if (index === 1) return 'silver'
  if (index === 2) return 'bronze'
  return 'normal'
}

// 处理周期变化
const handlePeriodChange = () => {
  loadStatistics()
}

// 切换分类图表类型
const switchCategoryChart = () => {
  categoryChartType.value = categoryChartType.value === 'count' ? 'rating' : 'count'
  renderCategoryChart()
}

// 加载统计数据
const loadStatistics = async () => {
  loading.value = true
  try {
    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 1000))

    // 重新渲染图表
    nextTick(() => {
      renderTrendChart()
      renderRatingChart()
      renderCategoryChart()
      renderSentimentChart()
      generateWordCloud()
    })

    ElMessage.success('统计数据加载完成')
  } finally {
    loading.value = false
  }
}

// 加载排行数据
const loadRankingData = async () => {
  tableLoading.value = true
  try {
    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 500))
    // 根据排行类型重新排序数据
    if (rankingType.value === 'rating') {
      rankingData.value.sort((a, b) => b.avgRating - a.avgRating)
    } else if (rankingType.value === 'count') {
      rankingData.value.sort((a, b) => b.totalReviews - a.totalReviews)
    } else if (rankingType.value === 'growth') {
      rankingData.value.sort((a, b) => b.growth - a.growth)
    }
  } finally {
    tableLoading.value = false
  }
}

// 渲染趋势图表
const renderTrendChart = () => {
  if (trendChartInstance) {
    trendChartInstance.dispose()
  }

  trendChartInstance = echarts.init(trendChart.value)

  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'cross'
      }
    },
    legend: {
      data: ['评价数量', '平均评分']
    },
    xAxis: {
      type: 'category',
      data: ['1/1', '1/5', '1/10', '1/15', '1/20', '1/25', '1/30']
    },
    yAxis: [
      {
        type: 'value',
        name: '评价数量',
        position: 'left'
      },
      {
        type: 'value',
        name: '平均评分',
        position: 'right',
        min: 0,
        max: 5
      }
    ],
    series: [
      {
        name: '评价数量',
        type: 'bar',
        data: [120, 132, 101, 134, 90, 230, 210],
        itemStyle: {
          color: '#3498db'
        }
      },
      {
        name: '平均评分',
        type: 'line',
        yAxisIndex: 1,
        data: [4.2, 4.3, 4.1, 4.5, 4.4, 4.6, 4.7],
        itemStyle: {
          color: '#e74c3c'
        }
      }
    ]
  }

  trendChartInstance.setOption(option)
}

// 渲染评分分布图表
const renderRatingChart = () => {
  if (ratingChartInstance) {
    ratingChartInstance.dispose()
  }

  ratingChartInstance = echarts.init(ratingChart.value)

  const option = {
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b}: {c} ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: 'left',
      data: ['5星', '4星', '3星', '2星', '1星']
    },
    series: [
      {
        name: '评分分布',
        type: 'pie',
        radius: '50%',
        center: ['50%', '60%'],
        data: [
          { value: 1548, name: '5星', itemStyle: { color: '#27ae60' } },
          { value: 735, name: '4星', itemStyle: { color: '#2ecc71' } },
          { value: 234, name: '3星', itemStyle: { color: '#f39c12' } },
          { value: 135, name: '2星', itemStyle: { color: '#e67e22' } },
          { value: 78, name: '1星', itemStyle: { color: '#e74c3c' } }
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

  ratingChartInstance.setOption(option)
}

// 渲染分类统计图表
const renderCategoryChart = () => {
  if (categoryChartInstance) {
    categoryChartInstance.dispose()
  }

  categoryChartInstance = echarts.init(categoryChart.value)

  const categories = ['手机数码', '服装鞋包', '家居生活', '美妆护肤', '运动户外']
  const countData = [2847, 1956, 1432, 1823, 1654]
  const ratingData = [4.6, 4.2, 4.4, 4.7, 4.3]

  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    xAxis: {
      type: 'category',
      data: categories
    },
    yAxis: {
      type: 'value',
      name: categoryChartType.value === 'count' ? '评价数量' : '平均评分',
      max: categoryChartType.value === 'count' ? null : 5
    },
    series: [
      {
        type: 'bar',
        data: categoryChartType.value === 'count' ? countData : ratingData,
        itemStyle: {
          color: categoryChartType.value === 'count' ? '#3498db' : '#e74c3c'
        }
      }
    ]
  }

  categoryChartInstance.setOption(option)
}

// 渲染情感分析图表
const renderSentimentChart = () => {
  if (sentimentChartInstance) {
    sentimentChartInstance.dispose()
  }

  sentimentChartInstance = echarts.init(sentimentChart.value)

  const option = {
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b}: {c} ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: 'left',
      data: ['积极', '中性', '消极']
    },
    series: [
      {
        name: '情感分析',
        type: 'pie',
        radius: ['40%', '70%'],
        center: ['50%', '60%'],
        data: [
          { value: 2156, name: '积极', itemStyle: { color: '#27ae60' } },
          { value: 487, name: '中性', itemStyle: { color: '#95a5a6' } },
          { value: 187, name: '消极', itemStyle: { color: '#e74c3c' } }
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

  sentimentChartInstance.setOption(option)
}

// 生成词云
const generateWordCloud = () => {
  if (wordCloudChartInstance) {
    wordCloudChartInstance.dispose()
  }

  wordCloudChartInstance = echarts.init(wordCloudChart.value)

  // 模拟词云数据
  const wordData = wordCloudType.value === 'positive'
    ? [
        { name: '质量好', value: 1000 },
        { name: '物流快', value: 800 },
        { name: '服务棒', value: 600 },
        { name: '推荐', value: 500 },
        { name: '满意', value: 400 },
        { name: '超值', value: 350 },
        { name: '好评', value: 300 },
        { name: '实用', value: 250 }
      ]
    : wordCloudType.value === 'negative'
    ? [
        { name: '质量差', value: 200 },
        { name: '物流慢', value: 150 },
        { name: '不值', value: 120 },
        { name: '差评', value: 100 },
        { name: '失望', value: 80 },
        { name: '退货', value: 60 }
      ]
    : [
        { name: '质量好', value: 1000 },
        { name: '物流快', value: 800 },
        { name: '服务棒', value: 600 },
        { name: '推荐', value: 500 },
        { name: '满意', value: 400 },
        { name: '质量差', value: 200 },
        { name: '物流慢', value: 150 },
        { name: '不值', value: 120 }
      ]

  const option = {
    tooltip: {
      pointFormat: 'word: <b>{point.name}</b><br>count: <b>{point.weight}</b>'
    },
    series: [{
      type: 'wordCloud',
      gridSize: 2,
      sizeRange: [12, 50],
      rotationRange: [-90, 90],
      shape: 'pentagon',
      width: '100%',
      height: '100%',
      drawOutOfBound: false,
      textStyle: {
        fontFamily: 'sans-serif',
        fontWeight: 'bold',
        color: function () {
          return 'rgb(' + [
            Math.round(Math.random() * 160),
            Math.round(Math.random() * 160),
            Math.round(Math.random() * 160)
          ].join(',') + ')'
        }
      },
      emphasis: {
        textStyle: {
          shadowBlur: 10,
          shadowColor: '#333'
        }
      },
      data: wordData
    }]
  }

  wordCloudChartInstance.setOption(option)
}

// 查看商品详情
const viewProductDetails = (product) => {
  selectedProduct.value = {
    ...product,
    recentReviews: [
      {
        id: 1,
        userName: '张三',
        rating: 5,
        content: '商品质量非常好，包装精美，发货速度快！',
        createTime: '2024-01-15 14:30:00'
      },
      {
        id: 2,
        userName: '李四',
        rating: 4,
        content: '总体满意，性价比不错，值得购买。',
        createTime: '2024-01-15 13:45:00'
      },
      {
        id: 3,
        userName: '王五',
        rating: 5,
        content: '超级好用的产品，强烈推荐！',
        createTime: '2024-01-15 12:20:00'
      }
    ]
  }
  detailDialogVisible.value = true

  // 延迟渲染详情图表
  nextTick(() => {
    renderDetailCharts()
  })
}

// 渲染详情图表
const renderDetailCharts = () => {
  // 详情评分分布图表
  if (detailRatingChartInstance) {
    detailRatingChartInstance.dispose()
  }
  detailRatingChartInstance = echarts.init(detailRatingChart.value)

  const ratingOption = {
    tooltip: {
      trigger: 'item'
    },
    series: [
      {
        type: 'pie',
        radius: '50%',
        data: [
          { value: 1248, name: '5星' },
          { value: 635, name: '4星' },
          { value: 134, name: '3星' },
          { value: 35, name: '2星' },
          { value: 18, name: '1星' }
        ]
      }
    ]
  }
  detailRatingChartInstance.setOption(ratingOption)

  // 详情趋势图表
  if (detailTrendChartInstance) {
    detailTrendChartInstance.dispose()
  }
  detailTrendChartInstance = echarts.init(detailTrendChart.value)

  const trendOption = {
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
        data: [120, 132, 101, 134, 90, 230, 210],
        smooth: true
      }
    ]
  }
  detailTrendChartInstance.setOption(trendOption)
}

// 导出报表
const exportReport = () => {
  ElMessage.success('报表导出功能开发中...')
}

// 分页处理
const handleSizeChange = (val) => {
  pagination.pageSize = val
  loadRankingData()
}

const handleCurrentChange = (val) => {
  pagination.currentPage = val
  loadRankingData()
}

// 初始化图表
const initCharts = () => {
  nextTick(() => {
    renderTrendChart()
    renderRatingChart()
    renderCategoryChart()
    renderSentimentChart()
    generateWordCloud()
  })
}

onMounted(() => {
  loadStatistics()
  loadRankingData()
  initCharts()
})
</script>

<style scoped>
.review-statistics {
  padding: 20px;
}

.page-header {
  margin-bottom: 20px;
}

.page-header h1 {
  margin: 0 0 8px 0;
  color: #303133;
  font-size: 28px;
}

.page-header p {
  margin: 0;
  color: #606266;
  font-size: 14px;
}

.filter-card {
  margin-bottom: 20px;
}

.statistics-overview {
  margin-bottom: 20px;
}

.metric-card {
  border: none;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  transition: transform 0.3s ease;
}

.metric-card:hover {
  transform: translateY(-2px);
}

.metric-content {
  display: flex;
  align-items: center;
  gap: 15px;
}

.metric-icon {
  width: 60px;
  height: 60px;
  border-radius: 15px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  color: white;
}

.metric-icon.total {
  background: linear-gradient(135deg, #3498db, #2980b9);
}

.metric-icon.rating {
  background: linear-gradient(135deg, #f39c12, #e67e22);
}

.metric-icon.response {
  background: linear-gradient(135deg, #9b59b6, #8e44ad);
}

.metric-icon.satisfaction {
  background: linear-gradient(135deg, #27ae60, #2ecc71);
}

.metric-info {
  flex: 1;
}

.metric-number {
  font-size: 32px;
  font-weight: bold;
  color: #303133;
  margin-bottom: 4px;
}

.metric-label {
  font-size: 14px;
  color: #909399;
  margin-bottom: 8px;
}

.metric-trend {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  font-weight: bold;
}

.metric-trend.positive {
  color: #27ae60;
}

.metric-trend.negative {
  color: #e74c3c;
}

.chart-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-controls {
  display: flex;
  gap: 10px;
  align-items: center;
}

.chart-container {
  height: 300px;
}

.chart-container.word-cloud {
  height: 400px;
}

.small-chart {
  height: 200px;
}

.table-card {
  margin-bottom: 20px;
}

.ranking-badge {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: bold;
  color: white;
}

.ranking-badge.gold {
  background: linear-gradient(135deg, #ffd700, #ffb347);
}

.ranking-badge.silver {
  background: linear-gradient(135deg, #c0c0c0, #a8a8a8);
}

.ranking-badge.bronze {
  background: linear-gradient(135deg, #cd7f32, #b87333);
}

.ranking-badge.normal {
  background: linear-gradient(135deg, #95a5a6, #7f8c8d);
}

.product-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.product-image {
  width: 50px;
  height: 50px;
  border-radius: 4px;
}

.product-details {
  flex: 1;
}

.product-name {
  font-weight: bold;
  color: #303133;
  margin-bottom: 4px;
}

.product-category {
  font-size: 12px;
  color: #909399;
}

.rating-display {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.rating-text {
  font-size: 12px;
  color: #606266;
}

.growth-indicator {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  font-weight: bold;
}

.growth-indicator.positive {
  color: #27ae60;
}

.growth-indicator.negative {
  color: #e74c3c;
}

.pagination-wrapper {
  margin-top: 20px;
  display: flex;
  justify-content: center;
}

.product-detail {
  max-height: 70vh;
  overflow-y: auto;
}

.detail-header {
  display: flex;
  gap: 20px;
  margin-bottom: 20px;
}

.detail-product-image {
  width: 120px;
  height: 120px;
  border-radius: 8px;
}

.detail-product-info {
  flex: 1;
}

.detail-product-info h3 {
  margin: 0 0 10px 0;
  color: #303133;
}

.product-category {
  color: #909399;
  margin-bottom: 15px;
}

.product-stats {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.stat-label {
  color: #606266;
  font-size: 14px;
}

.stat-value {
  color: #303133;
  font-weight: bold;
}

.detail-charts h4 {
  margin: 0 0 10px 0;
  color: #303133;
  font-size: 16px;
}

.recent-reviews h4 {
  margin: 0 0 15px 0;
  color: #303133;
  font-size: 16px;
}

.review-list {
  max-height: 300px;
  overflow-y: auto;
}

.review-item {
  padding: 12px;
  border: 1px solid #ebeef5;
  border-radius: 4px;
  margin-bottom: 10px;
}

.review-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 8px;
}

.reviewer {
  font-weight: bold;
  color: #303133;
}

.review-time {
  font-size: 12px;
  color: #909399;
  margin-left: auto;
}

.review-content {
  color: #606266;
  line-height: 1.6;
}

@media (max-width: 768px) {
  .review-statistics {
    padding: 10px;
  }

  .statistics-overview :deep(.el-col) {
    margin-bottom: 10px;
  }

  .metric-content {
    flex-direction: column;
    text-align: center;
    gap: 8px;
  }

  .card-header {
    flex-direction: column;
    gap: 10px;
    align-items: flex-start;
  }

  .chart-container {
    height: 250px;
  }

  .detail-header {
    flex-direction: column;
  }

  .product-stats {
    flex-direction: row;
    flex-wrap: wrap;
  }
}
</style>