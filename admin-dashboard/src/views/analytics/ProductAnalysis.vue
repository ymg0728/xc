<template>
  <div class="product-analysis">
    <!-- 页面头部 -->
    <div class="page-header">
      <el-row :gutter="20" align="middle">
        <el-col :span="18">
          <h1><el-icon><Shop /></el-icon> 商品分析</h1>
          <p class="page-description">深度分析商品销售表现、库存状况和用户偏好数据，优化商品运营策略</p>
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
      <el-col :span="6" v-for="(metric, index) in productMetrics" :key="index">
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

    <!-- 销售趋势和分类分析 -->
    <el-row :gutter="20" class="charts-row">
      <el-col :span="16">
        <el-card class="chart-card">
          <template #header>
            <div class="card-header">
              <span><el-icon><TrendCharts /></el-icon> 销售趋势分析</span>
              <div class="header-controls">
                <el-select v-model="selectedCategory" placeholder="选择分类" size="small" style="width: 120px; margin-right: 10px;">
                  <el-option label="全部分类" value="all" />
                  <el-option label="数码产品" value="digital" />
                  <el-option label="服装配饰" value="fashion" />
                  <el-option label="家居用品" value="home" />
                  <el-option label="美妆护肤" value="beauty" />
                </el-select>
                <el-button-group size="small">
                  <el-button :type="trendPeriod === '7d' ? 'primary' : 'default'" @click="changeTrendPeriod('7d')">7天</el-button>
                  <el-button :type="trendPeriod === '30d' ? 'primary' : 'default'" @click="changeTrendPeriod('30d')">30天</el-button>
                  <el-button :type="trendPeriod === '90d' ? 'primary' : 'default'" @click="changeTrendPeriod('90d')">90天</el-button>
                </el-button-group>
              </div>
            </div>
          </template>
          <div id="salesTrendChart" style="width: 100%; height: 400px;"></div>
        </el-card>
      </el-col>

      <el-col :span="8">
        <el-card class="chart-card">
          <template #header>
            <div class="card-header">
              <span><el-icon><PieChart /></el-icon> 分类销售占比</span>
            </div>
          </template>
          <div id="categoryChart" style="width: 100%; height: 400px;"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 商品排行和库存分析 -->
    <el-row :gutter="20" class="charts-row">
      <el-col :span="8">
        <el-card class="chart-card">
          <template #header>
            <div class="card-header">
              <span><el-icon><Trophy /></el-icon> 热销商品TOP10</span>
            </div>
          </template>
          <div id="topProductsChart" style="width: 100%; height: 350px;"></div>
        </el-card>
      </el-col>

      <el-col :span="8">
        <el-card class="chart-card">
          <template #header>
            <div class="card-header">
              <span><el-icon><Box /></el-icon> 库存状态分析</span>
            </div>
          </template>
          <div id="stockChart" style="width: 100%; height: 350px;"></div>
        </el-card>
      </el-col>

      <el-col :span="8">
        <el-card class="chart-card">
          <template #header>
            <div class="card-header">
              <span><el-icon><Coin /></el-icon> 价格区间分布</span>
            </div>
          </template>
          <div id="priceChart" style="width: 100%; height: 350px;"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 库存预警和商品管理 -->
    <el-row :gutter="20" class="content-row">
      <el-col :span="12">
        <el-card class="data-card">
          <template #header>
            <div class="card-header">
              <span><el-icon><Warning /></el-icon> 库存预警管理</span>
              <el-button type="primary" size="small" @click="showStockSettings = true">预警设置</el-button>
            </div>
          </template>
          <el-table :data="stockAlerts" style="width: 100%" size="small">
            <el-table-column prop="productName" label="商品名称" width="140" />
            <el-table-column prop="category" label="分类" width="80" />
            <el-table-column prop="currentStock" label="当前库存" width="80" />
            <el-table-column prop="minStock" label="最低库存" width="80" />
            <el-table-column prop="alertLevel" label="预警级别" width="80">
              <template #default="scope">
                <el-tag :type="scope.row.alertLevel === '紧急' ? 'danger' : scope.row.alertLevel === '警告' ? 'warning' : 'info'" size="small">
                  {{ scope.row.alertLevel }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="120">
              <template #default="scope">
                <el-button type="text" size="small" @click="restock(scope.row)">补货</el-button>
                <el-button type="text" size="small" @click="adjustAlert(scope.row)">调整</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>

      <el-col :span="12">
        <el-card class="data-card">
          <template #header>
            <div class="card-header">
              <span><el-icon><DataAnalysis /></el-icon> 商品性能分析</span>
              <el-button type="primary" size="small" @click="showPerformanceAnalysis = true">详细分析</el-button>
            </div>
          </template>
          <el-table :data="productPerformance" style="width: 100%" size="small">
            <el-table-column prop="productName" label="商品名称" width="120" />
            <el-table-column prop="revenue" label="销售额" width="80">
              <template #default="scope">
                <span style="color: #67c23a; font-weight: bold;">¥{{ scope.row.revenue.toLocaleString() }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="profit" label="利润率" width="70">
              <template #default="scope">
                <span :style="{ color: scope.row.profit > 30 ? '#67c23a' : scope.row.profit > 20 ? '#e6a23c' : '#f56c6c' }">
                  {{ scope.row.profit }}%
                </span>
              </template>
            </el-table-column>
            <el-table-column prop="turnover" label="周转率" width="70">
              <template #default="scope">
                <span style="color: #409eff;">{{ scope.row.turnover }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="rating" label="评分" width="60">
              <template #default="scope">
                <el-rate v-model="scope.row.rating" disabled size="small" />
              </template>
            </el-table-column>
            <el-table-column label="操作" width="100">
              <template #default="scope">
                <el-button type="text" size="small" @click="viewProductDetail(scope.row)">查看</el-button>
                <el-button type="text" size="small" @click="optimizeProduct(scope.row)">优化</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>

    <!-- 详细商品数据表格 -->
    <el-card class="data-card">
      <template #header>
        <div class="card-header">
          <span><el-icon><Grid /></el-icon> 商品详细数据</span>
          <div class="header-actions">
            <el-input v-model="searchText" placeholder="搜索商品..." size="small" style="width: 200px; margin-right: 10px;" clearable>
              <template #prefix><el-icon><Search /></el-icon></template>
            </el-input>
            <el-select v-model="filterCategory" placeholder="筛选分类" size="small" style="width: 120px; margin-right: 10px;" clearable>
              <el-option label="全部分类" value="" />
              <el-option label="数码产品" value="数码产品" />
              <el-option label="服装配饰" value="服装配饰" />
              <el-option label="家居用品" value="家居用品" />
              <el-option label="美妆护肤" value="美妆护肤" />
            </el-select>
            <el-button type="primary" size="small" @click="exportTableData">导出数据</el-button>
          </div>
        </div>
      </template>
      <el-table :data="filteredProductData" style="width: 100%" size="small" stripe>
        <el-table-column prop="productName" label="商品名称" width="150" sortable />
        <el-table-column prop="category" label="分类" width="100" />
        <el-table-column prop="price" label="价格" width="80" sortable>
          <template #default="scope">
            <span style="color: #409eff; font-weight: bold;">¥{{ scope.row.price }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="sales" label="销量" width="80" sortable />
        <el-table-column prop="revenue" label="销售额" width="100" sortable>
          <template #default="scope">
            <span style="color: #67c23a; font-weight: bold;">¥{{ scope.row.revenue.toLocaleString() }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="stock" label="库存" width="80" sortable>
          <template #default="scope">
            <span :style="{ color: scope.row.stock < 50 ? '#f56c6c' : scope.row.stock < 100 ? '#e6a23c' : '#67c23a' }">
              {{ scope.row.stock }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="profit" label="利润率" width="80" sortable>
          <template #default="scope">
            <span :style="{ color: scope.row.profit > 30 ? '#67c23a' : scope.row.profit > 20 ? '#e6a23c' : '#f56c6c' }">
              {{ scope.row.profit }}%
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="rating" label="评分" width="120">
          <template #default="scope">
            <el-rate v-model="scope.row.rating" disabled size="small" />
            <span style="margin-left: 8px; color: #666;">{{ scope.row.rating }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="lastUpdate" label="更新时间" width="100" />
        <el-table-column label="操作" width="120" fixed="right">
          <template #default="scope">
            <el-button type="text" size="small" @click="viewProductDetail(scope.row)">详情</el-button>
            <el-button type="text" size="small" @click="editProduct(scope.row)">编辑</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="productData.length"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 库存预警设置对话框 -->
    <el-dialog v-model="showStockSettings" title="库存预警设置" width="500px">
      <el-form :model="stockSettings" label-width="100px">
        <el-form-item label="预警级别">
          <el-radio-group v-model="stockSettings.alertType">
            <el-radio label="percentage">按百分比</el-radio>
            <el-radio label="quantity">按数量</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="紧急预警">
          <el-input-number v-model="stockSettings.urgent" :min="1" :max="stockSettings.alertType === 'percentage' ? 100 : 9999" style="width: 100%" />
          <span style="margin-left: 8px; color: #666;">{{ stockSettings.alertType === 'percentage' ? '%' : '件' }}</span>
        </el-form-item>
        <el-form-item label="警告预警">
          <el-input-number v-model="stockSettings.warning" :min="1" :max="stockSettings.alertType === 'percentage' ? 100 : 9999" style="width: 100%" />
          <span style="margin-left: 8px; color: #666;">{{ stockSettings.alertType === 'percentage' ? '%' : '件' }}</span>
        </el-form-item>
        <el-form-item label="通知方式">
          <el-checkbox-group v-model="stockSettings.notifyMethods">
            <el-checkbox label="email">邮件通知</el-checkbox>
            <el-checkbox label="sms">短信通知</el-checkbox>
            <el-checkbox label="system">系统通知</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="showStockSettings = false">取消</el-button>
          <el-button type="primary" @click="saveStockSettings">保存设置</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 商品性能分析对话框 -->
    <el-dialog v-model="showPerformanceAnalysis" title="商品性能分析" width="800px">
      <div class="performance-content">
        <el-row :gutter="20">
          <el-col :span="12">
            <div id="performanceChart1" style="width: 100%; height: 300px;"></div>
          </el-col>
          <el-col :span="12">
            <div id="performanceChart2" style="width: 100%; height: 300px;"></div>
          </el-col>
        </el-row>
        <el-row :gutter="20" style="margin-top: 20px;">
          <el-col :span="24">
            <div id="performanceChart3" style="width: 100%; height: 250px;"></div>
          </el-col>
        </el-row>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="showPerformanceAnalysis = false">关闭</el-button>
          <el-button type="primary" @click="exportPerformanceReport">导出分析报告</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, nextTick } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Download, Refresh, Shop, TrendCharts, PieChart, Trophy, Box, Coin,
  Warning, DataAnalysis, Grid, Search, CaretTop, CaretBottom
} from '@element-plus/icons-vue'
import * as echarts from 'echarts'

// 商品指标数据
const productMetrics = reactive([
  {
    label: '商品总数',
    value: 1256,
    unit: '个',
    trend: 12.5,
    icon: 'Shop',
    color: '#409EFF'
  },
  {
    label: '热销商品',
    value: 89,
    unit: '个',
    trend: 8.3,
    icon: 'Trophy',
    color: '#67C23A'
  },
  {
    label: '库存预警',
    value: 23,
    unit: '个',
    trend: -15.2,
    icon: 'Warning',
    color: '#F56C6C'
  },
  {
    label: '平均客单价',
    value: 298,
    unit: '元',
    trend: 15.7,
    icon: 'Coin',
    color: '#E6A23C'
  }
])

// 图表控制
const selectedCategory = ref('all')
const trendPeriod = ref('30d')

// 商品数据
const productData = reactive([
  {
    id: 1,
    productName: 'iPhone 15 Pro',
    category: '数码产品',
    price: 7999,
    sales: 156,
    revenue: 1247844,
    stock: 23,
    profit: 35.2,
    rating: 4.8,
    lastUpdate: '2024-01-15'
  },
  {
    id: 2,
    productName: '无线蓝牙耳机',
    category: '数码产品',
    price: 299,
    sales: 342,
    revenue: 102258,
    stock: 145,
    profit: 42.1,
    rating: 4.6,
    lastUpdate: '2024-01-15'
  },
  {
    id: 3,
    productName: '运动休闲套装',
    category: '服装配饰',
    price: 199,
    sales: 89,
    revenue: 17711,
    stock: 67,
    profit: 28.4,
    rating: 4.2,
    lastUpdate: '2024-01-14'
  },
  {
    id: 4,
    productName: '智能手表',
    category: '数码产品',
    price: 1299,
    sales: 78,
    revenue: 101322,
    stock: 45,
    profit: 38.7,
    rating: 4.5,
    lastUpdate: '2024-01-14'
  },
  {
    id: 5,
    productName: '护肤精华套装',
    category: '美妆护肤',
    price: 459,
    sales: 234,
    revenue: 107406,
    stock: 89,
    profit: 55.3,
    rating: 4.9,
    lastUpdate: '2024-01-13'
  },
  {
    id: 6,
    productName: '家用咖啡机',
    category: '家居用品',
    price: 899,
    sales: 67,
    revenue: 60233,
    stock: 34,
    profit: 31.5,
    rating: 4.3,
    lastUpdate: '2024-01-13'
  },
  {
    id: 7,
    productName: '时尚女包',
    category: '服装配饰',
    price: 699,
    sales: 156,
    revenue: 109044,
    stock: 78,
    profit: 45.8,
    rating: 4.4,
    lastUpdate: '2024-01-12'
  },
  {
    id: 8,
    productName: '智能音箱',
    category: '数码产品',
    price: 399,
    sales: 123,
    revenue: 49077,
    stock: 56,
    profit: 33.9,
    rating: 4.1,
    lastUpdate: '2024-01-12'
  }
])

// 库存预警数据
const stockAlerts = reactive([
  {
    id: 1,
    productName: 'iPhone 15 Pro',
    category: '数码产品',
    currentStock: 23,
    minStock: 50,
    alertLevel: '紧急'
  },
  {
    id: 2,
    productName: '家用咖啡机',
    category: '家居用品',
    currentStock: 34,
    minStock: 40,
    alertLevel: '警告'
  },
  {
    id: 3,
    productName: '智能手表',
    category: '数码产品',
    currentStock: 45,
    minStock: 50,
    alertLevel: '警告'
  },
  {
    id: 4,
    productName: '智能音箱',
    category: '数码产品',
    currentStock: 56,
    minStock: 80,
    alertLevel: '提醒'
  }
])

// 商品性能数据
const productPerformance = reactive([
  {
    id: 1,
    productName: 'iPhone 15 Pro',
    revenue: 1247844,
    profit: 35.2,
    turnover: 8.5,
    rating: 4.8
  },
  {
    id: 2,
    productName: '护肤精华套装',
    revenue: 107406,
    profit: 55.3,
    turnover: 12.3,
    rating: 4.9
  },
  {
    id: 3,
    productName: '时尚女包',
    revenue: 109044,
    profit: 45.8,
    turnover: 9.7,
    rating: 4.4
  },
  {
    id: 4,
    productName: '无线蓝牙耳机',
    revenue: 102258,
    profit: 42.1,
    turnover: 11.2,
    rating: 4.6
  }
])

// 表格控制
const searchText = ref('')
const filterCategory = ref('')
const currentPage = ref(1)
const pageSize = ref(20)

// 对话框控制
const showStockSettings = ref(false)
const showPerformanceAnalysis = ref(false)

// 库存设置
const stockSettings = reactive({
  alertType: 'percentage',
  urgent: 10,
  warning: 20,
  notifyMethods: ['system']
})

// 计算属性
const filteredProductData = computed(() => {
  let filtered = productData

  if (searchText.value) {
    filtered = filtered.filter(item =>
      item.productName.toLowerCase().includes(searchText.value.toLowerCase()) ||
      item.category.toLowerCase().includes(searchText.value.toLowerCase())
    )
  }

  if (filterCategory.value) {
    filtered = filtered.filter(item => item.category === filterCategory.value)
  }

  return filtered
})

// 图表初始化
const initCharts = async () => {
  await nextTick()

  // 销售趋势图
  const salesTrendChart = echarts.init(document.getElementById('salesTrendChart'))
  const salesTrendOption = {
    title: {
      text: '商品销售趋势',
      left: 'center',
      textStyle: { fontSize: 14, color: '#333' }
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'cross' }
    },
    legend: {
      data: ['销售额', '销量', '利润'],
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
      data: ['01-09', '01-10', '01-11', '01-12', '01-13', '01-14', '01-15']
    },
    yAxis: [
      {
        type: 'value',
        name: '销售额(万元)',
        position: 'left',
        axisLabel: { formatter: '{value}万' }
      },
      {
        type: 'value',
        name: '销量(件)',
        position: 'right',
        axisLabel: { formatter: '{value}件' }
      }
    ],
    series: [
      {
        name: '销售额',
        type: 'line',
        yAxisIndex: 0,
        data: [85.2, 92.1, 101.3, 89.7, 95.4, 108.6, 115.8],
        smooth: true,
        lineStyle: { color: '#409EFF', width: 3 },
        areaStyle: { color: 'rgba(64, 158, 255, 0.1)' }
      },
      {
        name: '销量',
        type: 'line',
        yAxisIndex: 1,
        data: [456, 523, 634, 498, 567, 689, 734],
        smooth: true,
        lineStyle: { color: '#67C23A', width: 3 }
      },
      {
        name: '利润',
        type: 'line',
        yAxisIndex: 0,
        data: [28.3, 31.5, 35.2, 29.8, 33.1, 37.4, 40.2],
        smooth: true,
        lineStyle: { color: '#E6A23C', width: 3 }
      }
    ]
  }
  salesTrendChart.setOption(salesTrendOption)

  // 分类销售占比图
  const categoryChart = echarts.init(document.getElementById('categoryChart'))
  const categoryOption = {
    title: {
      text: '分类销售占比',
      left: 'center',
      textStyle: { fontSize: 14, color: '#333' }
    },
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b} : {c} ({d}%)'
    },
    series: [{
      name: '销售占比',
      type: 'pie',
      radius: ['40%', '70%'],
      center: ['50%', '60%'],
      data: [
        { value: 45.2, name: '数码产品' },
        { value: 28.6, name: '服装配饰' },
        { value: 16.8, name: '美妆护肤' },
        { value: 9.4, name: '家居用品' }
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
    }]
  }
  categoryChart.setOption(categoryOption)

  // 热销商品TOP10图
  const topProductsChart = echarts.init(document.getElementById('topProductsChart'))
  const topProductsOption = {
    title: {
      text: '热销商品TOP10',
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
      type: 'value'
    },
    yAxis: {
      type: 'category',
      data: ['iPhone 15 Pro', '蓝牙耳机', '护肤套装', '智能手表', '时尚女包']
    },
    series: [{
      name: '销量',
      type: 'bar',
      data: [156, 342, 234, 78, 156],
      itemStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
          { offset: 0, color: '#83bff6' },
          { offset: 0.5, color: '#188df0' },
          { offset: 1, color: '#188df0' }
        ])
      }
    }]
  }
  topProductsChart.setOption(topProductsOption)

  // 库存状态图
  const stockChart = echarts.init(document.getElementById('stockChart'))
  const stockOption = {
    title: {
      text: '库存状态分析',
      left: 'center',
      textStyle: { fontSize: 14, color: '#333' }
    },
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b} : {c} ({d}%)'
    },
    series: [{
      name: '库存状态',
      type: 'pie',
      radius: '65%',
      center: ['50%', '60%'],
      data: [
        { value: 756, name: '充足', itemStyle: { color: '#67C23A' } },
        { value: 234, name: '正常', itemStyle: { color: '#409EFF' } },
        { value: 156, name: '偏低', itemStyle: { color: '#E6A23C' } },
        { value: 89, name: '紧急', itemStyle: { color: '#F56C6C' } }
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
  stockChart.setOption(stockOption)

  // 价格区间分布图
  const priceChart = echarts.init(document.getElementById('priceChart'))
  const priceOption = {
    title: {
      text: '价格区间分布',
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
      type: 'category',
      data: ['0-100', '100-300', '300-500', '500-1000', '1000+']
    },
    yAxis: {
      type: 'value'
    },
    series: [{
      name: '商品数量',
      type: 'bar',
      data: [89, 234, 156, 89, 45],
      itemStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: '#ffd080' },
          { offset: 0.5, color: '#ffb347' },
          { offset: 1, color: '#ff8c00' }
        ])
      }
    }]
  }
  priceChart.setOption(priceOption)

  // 监听窗口变化
  window.addEventListener('resize', () => {
    salesTrendChart.resize()
    categoryChart.resize()
    topProductsChart.resize()
    stockChart.resize()
    priceChart.resize()
  })
}

// 方法定义
const refreshData = () => {
  ElMessage.success('数据已刷新')
  initCharts()
}

const exportData = () => {
  const csvContent = generateCSV()
  downloadCSV(csvContent, `商品分析报告_${new Date().toISOString().split('T')[0]}.csv`)
  ElMessage.success('报告导出成功')
}

const exportTableData = () => {
  const csvContent = generateTableCSV()
  downloadCSV(csvContent, `商品详细数据_${new Date().toISOString().split('T')[0]}.csv`)
  ElMessage.success('数据导出成功')
}

const generateCSV = () => {
  const headers = ['指标名称', '数值', '趋势', '单位']
  const rows = productMetrics.map(metric => [
    metric.label,
    metric.value,
    metric.trend > 0 ? `+${metric.trend}%` : `${metric.trend}%`,
    metric.unit
  ])

  return '\uFEFF' + [headers, ...rows].map(row => row.join(',')).join('\n')
}

const generateTableCSV = () => {
  const headers = ['商品名称', '分类', '价格', '销量', '销售额', '库存', '利润率', '评分', '更新时间']
  const rows = filteredProductData.value.map(item => [
    item.productName,
    item.category,
    `¥${item.price}`,
    item.sales,
    `¥${item.revenue}`,
    item.stock,
    `${item.profit}%`,
    item.rating,
    item.lastUpdate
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

const changeTrendPeriod = (period: string) => {
  trendPeriod.value = period
  ElMessage.info(`切换到${period === '7d' ? '7天' : period === '30d' ? '30天' : '90天'}趋势`)
  initCharts()
}

const viewProductDetail = (product: any) => {
  ElMessage.info(`查看商品详情: ${product.productName}`)
}

const editProduct = (product: any) => {
  ElMessage.info(`编辑商品: ${product.productName}`)
}

const handleSizeChange = (val: number) => {
  pageSize.value = val
}

const handleCurrentChange = (val: number) => {
  currentPage.value = val
}

// 库存管理
const restock = (product: any) => {
  ElMessage.success(`${product.productName} 补货申请已提交`)
}

const adjustAlert = (product: any) => {
  ElMessage.info(`调整 ${product.productName} 的预警设置`)
}

const saveStockSettings = () => {
  showStockSettings.value = false
  ElMessage.success('库存预警设置已保存')
}

// 商品性能分析
const optimizeProduct = (product: any) => {
  ElMessage.info(`优化建议: ${product.productName}`)
}

const exportPerformanceReport = () => {
  ElMessage.success('商品性能分析报告导出成功')
}

// 生命周期
onMounted(() => {
  initCharts()
})
</script>

<style scoped>
.product-analysis {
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

.header-controls {
  display: flex;
  align-items: center;
  gap: 12px;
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

/* 评分组件样式 */
.data-card :deep(.el-rate) {
  height: auto;
}

.data-card :deep(.el-rate__item) {
  font-size: 14px;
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

:deep(.el-input-number) {
  width: 100%;
}

:deep(.el-input-number .el-input__inner) {
  text-align: left;
}

/* 复选框组样式 */
:deep(.el-checkbox-group) {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

:deep(.el-checkbox) {
  margin-right: 0;
}

/* 单选框组样式 */
:deep(.el-radio-group) {
  display: flex;
  gap: 20px;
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

/* 标签样式 */
:deep(.el-tag) {
  border-radius: 6px;
  font-weight: 500;
  border: none;
}

:deep(.el-tag--danger) {
  background-color: #fee2e2;
  color: #dc2626;
}

:deep(.el-tag--warning) {
  background-color: #fef3c7;
  color: #92400e;
}

:deep(.el-tag--info) {
  background-color: #f3f4f6;
  color: #374151;
}

/* 性能分析对话框内容 */
.performance-content {
  padding: 0;
}

/* 图表容器样式 */
#salesTrendChart,
#categoryChart,
#topProductsChart,
#stockChart,
#priceChart,
#performanceChart1,
#performanceChart2,
#performanceChart3 {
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

/* 响应式设计 */
@media (max-width: 768px) {
  .product-analysis {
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

  .header-controls {
    flex-direction: column;
    width: 100%;
    gap: 8px;
  }

  .header-controls .el-select,
  .header-controls .el-button-group {
    width: 100%;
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

  /* 调整表格列宽 */
  .data-card :deep(.el-table-column) {
    min-width: 80px;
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

/* 库存状态颜色指示 */
.stock-status-high {
  color: #059669;
  font-weight: 600;
}

.stock-status-medium {
  color: #d97706;
  font-weight: 600;
}

.stock-status-low {
  color: #dc2626;
  font-weight: 600;
}

/* 利润率颜色指示 */
.profit-high {
  color: #059669;
  font-weight: 600;
}

.profit-medium {
  color: #d97706;
  font-weight: 600;
}

.profit-low {
  color: #dc2626;
  font-weight: 600;
}

/* 优化选择器样式 */
:deep(.el-select) {
  width: 100%;
}

:deep(.el-select .el-input) {
  height: 32px;
}

:deep(.el-select .el-input__inner) {
  height: 32px;
  line-height: 32px;
}

/* 优化数字输入框 */
:deep(.el-input-number) {
  width: 100%;
}

:deep(.el-input-number .el-input__inner) {
  text-align: left;
  padding-left: 12px;
  padding-right: 40px;
}

/* 图表响应式 */
@media (max-width: 1200px) {
  #salesTrendChart,
  #categoryChart,
  #topProductsChart,
  #stockChart,
  #priceChart {
    height: 300px !important;
  }
}

@media (max-width: 768px) {
  #salesTrendChart,
  #categoryChart,
  #topProductsChart,
  #stockChart,
  #priceChart {
    height: 250px !important;
  }
}

/* 表格排序箭头优化 */
:deep(.el-table th.is-sortable .caret-wrapper) {
  right: 8px;
}

/* 固定列阴影优化 */
:deep(.el-table__fixed-right) {
  box-shadow: -2px 0 8px rgba(0, 0, 0, 0.1);
}
</style>