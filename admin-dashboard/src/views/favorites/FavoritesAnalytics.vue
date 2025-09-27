<template>
  <div class="favorites-analytics">
    <!-- 页面头部 -->
    <div class="page-header">
      <h1>⭐ 收藏夹分析</h1>
      <p>分析用户收藏行为和热门收藏商品数据</p>
    </div>

    <!-- 统计卡片 -->
    <div class="stats-cards">
      <el-row :gutter="20">
        <el-col :span="6">
          <el-card>
            <div class="stat-item">
              <div class="stat-icon">⭐</div>
              <div class="stat-content">
                <div class="stat-value">{{ favoritesStats.totalFavorites }}</div>
                <div class="stat-label">总收藏数</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card>
            <div class="stat-item">
              <div class="stat-icon">👥</div>
              <div class="stat-content">
                <div class="stat-value">{{ favoritesStats.activeUsers }}</div>
                <div class="stat-label">收藏用户数</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card>
            <div class="stat-item">
              <div class="stat-icon">📈</div>
              <div class="stat-content">
                <div class="stat-value">{{ favoritesStats.todayFavorites }}</div>
                <div class="stat-label">今日新增收藏</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card>
            <div class="stat-item">
              <div class="stat-icon">🛍️</div>
              <div class="stat-content">
                <div class="stat-value">{{ favoritesStats.conversionRate }}%</div>
                <div class="stat-label">收藏转化率</div>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 收藏趋势图表 -->
    <el-row :gutter="20">
      <el-col :span="12">
        <el-card class="chart-card">
          <div class="chart-header">
            <h3>📊 收藏趋势分析</h3>
            <el-button type="primary" @click="showFrontendPreview = true">
              📱 前台页面预览
            </el-button>
          </div>
          <div class="chart-container">
            <div ref="favoritesTrendChart" style="width: 100%; height: 300px;"></div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="12">
        <el-card class="chart-card">
          <div class="chart-header">
            <h3>🏆 热门收藏商品分类</h3>
          </div>
          <div class="chart-container">
            <div class="category-chart">
              <div class="category-item" v-for="(category, index) in topCategories" :key="index">
                <div class="category-info">
                  <div class="category-name">{{ category.name }}</div>
                  <div class="category-count">{{ category.count }}次收藏</div>
                </div>
                <div class="category-progress">
                  <div class="progress-bar" :style="{ width: category.percentage + '%' }"></div>
                </div>
                <div class="category-percentage">{{ category.percentage }}%</div>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 收藏行为分析 -->
    <el-row :gutter="20" style="margin-top: 20px;">
      <el-col :span="8">
        <el-card>
          <h3>⏰ 收藏时间分布</h3>
          <div class="time-distribution">
            <div class="time-chart">
              <div class="time-bar" v-for="hour in 24" :key="hour"
                   :style="{ height: getFavoriteTimeBarHeight(hour) + '%' }"
                   :title="`${hour}:00 - ${(hour + 1) % 24}:00`">
              </div>
            </div>
            <div class="time-labels">
              <span>0</span>
              <span>6</span>
              <span>12</span>
              <span>18</span>
              <span>24</span>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="8">
        <el-card>
          <h3>📱 收藏来源分析</h3>
          <div class="source-analysis">
            <div class="source-item">
              <div class="source-icon">🏠</div>
              <div class="source-info">
                <div class="source-name">首页推荐</div>
                <div class="source-desc">从首页推荐商品收藏</div>
              </div>
              <div class="source-value">45%</div>
            </div>
            <div class="source-item">
              <div class="source-icon">🔍</div>
              <div class="source-info">
                <div class="source-name">搜索结果</div>
                <div class="source-desc">从搜索页面收藏</div>
              </div>
              <div class="source-value">28%</div>
            </div>
            <div class="source-item">
              <div class="source-icon">📦</div>
              <div class="source-info">
                <div class="source-name">商品详情</div>
                <div class="source-desc">从商品详情页收藏</div>
              </div>
              <div class="source-value">18%</div>
            </div>
            <div class="source-item">
              <div class="source-icon">📂</div>
              <div class="source-info">
                <div class="source-name">分类浏览</div>
                <div class="source-desc">从分类页面收藏</div>
              </div>
              <div class="source-value">9%</div>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="8">
        <el-card>
          <h3>💰 收藏价格区间分析</h3>
          <div class="price-analysis">
            <div class="price-item">
              <span class="price-label">0-100元</span>
              <div class="price-circle" style="background: conic-gradient(#409eff 0deg 126deg, #e6f3ff 126deg 360deg);">
                <span>35%</span>
              </div>
            </div>
            <div class="price-item">
              <span class="price-label">100-500元</span>
              <div class="price-circle" style="background: conic-gradient(#67c23a 0deg 108deg, #f0f9ff 108deg 360deg);">
                <span>30%</span>
              </div>
            </div>
            <div class="price-item">
              <span class="price-label">500-1000元</span>
              <div class="price-circle" style="background: conic-gradient(#e6a23c 0deg 90deg, #fdf6ec 90deg 360deg);">
                <span>25%</span>
              </div>
            </div>
            <div class="price-item">
              <span class="price-label">1000元以上</span>
              <div class="price-circle" style="background: conic-gradient(#f56c6c 0deg 36deg, #fef0f0 36deg 360deg);">
                <span>10%</span>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 收藏详细数据表格 -->
    <el-card class="table-card" style="margin-top: 20px;">
      <div class="table-header">
        <h3>⭐ 收藏记录详情</h3>
        <div class="table-actions">
          <el-form :inline="true" :model="searchForm" class="search-form">
            <el-form-item label="用户ID">
              <el-input v-model="searchForm.userId" placeholder="用户ID" clearable />
            </el-form-item>
            <el-form-item label="商品名称">
              <el-input v-model="searchForm.productName" placeholder="商品名称" clearable />
            </el-form-item>
            <el-form-item label="收藏状态">
              <el-select v-model="searchForm.status" placeholder="请选择" clearable>
                <el-option label="已收藏" value="active" />
                <el-option label="已取消" value="canceled" />
              </el-select>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="handleSearch">🔍 搜索</el-button>
              <el-button @click="handleReset">🔄 重置</el-button>
            </el-form-item>
          </el-form>
          <div style="margin-top: 10px;">
            <el-button @click="handleRefresh">🔄 刷新</el-button>
            <el-button type="warning" @click="handleExport">📊 导出数据</el-button>
          </div>
        </div>
      </div>

      <el-table
        :data="favoritesRecords"
        style="width: 100%"
        v-loading="loading"
        row-key="id"
      >
        <el-table-column prop="id" label="收藏ID" width="120" />
        <el-table-column label="用户信息" width="200">
          <template #default="scope">
            <div class="user-info">
              <el-avatar :size="40" :src="scope.row.user.avatar" />
              <div class="user-details">
                <div class="user-name">{{ scope.row.user.nickname }}</div>
                <div class="user-id">ID: {{ scope.row.user.id }}</div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="商品信息" width="300">
          <template #default="scope">
            <div class="product-info">
              <el-image
                :src="scope.row.product.image"
                style="width: 50px; height: 50px; border-radius: 4px;"
                fit="cover"
              />
              <div class="product-details">
                <div class="product-name">{{ scope.row.product.name }}</div>
                <div class="product-price">¥{{ scope.row.product.price.toFixed(2) }}</div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="收藏来源" width="120">
          <template #default="scope">
            <el-tag :type="getSourceType(scope.row.source)">
              {{ getSourceLabel(scope.row.source) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="favoriteTime" label="收藏时间" width="160" />
        <el-table-column label="状态" width="100">
          <template #default="scope">
            <el-tag :type="scope.row.status === 'active' ? 'success' : 'info'">
              {{ scope.row.status === 'active' ? '已收藏' : '已取消' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="是否购买" width="100">
          <template #default="scope">
            <el-tag :type="scope.row.purchased ? 'success' : 'info'">
              {{ scope.row.purchased ? '已购买' : '未购买' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="120" fixed="right">
          <template #default="scope">
            <el-button
              type="primary"
              size="small"
              @click="handleViewDetail(scope.row)"
            >
              👁️ 详情
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.size"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 前台页面预览弹窗 -->
    <el-dialog
      v-model="showFrontendPreview"
      title="📱 前台收藏夹页面预览"
      width="400px"
      center
    >
      <div class="frontend-preview">
        <div class="phone-frame">
          <div class="phone-header">
            <div class="status-bar">
              <span>9:41</span>
              <span>🔋</span>
            </div>
            <div class="nav-bar">
              <span class="back-btn">‹</span>
              <span class="title">我的收藏</span>
              <span class="more-btn">管理</span>
            </div>
          </div>

          <div class="phone-content">
            <!-- 收藏商品列表 -->
            <div class="favorites-list">
              <div class="favorite-item">
                <div class="item-checkbox">☑️</div>
                <div class="item-image">
                  <img src="https://via.placeholder.com/80" alt="商品图片" />
                </div>
                <div class="item-info">
                  <div class="item-title">苹果iPhone 15 Pro Max</div>
                  <div class="item-spec">深空黑色 256GB</div>
                  <div class="item-price">¥9999.00</div>
                  <div class="item-time">收藏于 01-15</div>
                </div>
                <div class="item-actions">
                  <button class="action-btn">🛒</button>
                  <button class="action-btn">🗑️</button>
                </div>
              </div>

              <div class="favorite-item">
                <div class="item-checkbox">☑️</div>
                <div class="item-image">
                  <img src="https://via.placeholder.com/80" alt="商品图片" />
                </div>
                <div class="item-info">
                  <div class="item-title">华为Mate60 Pro</div>
                  <div class="item-spec">雅川青 512GB</div>
                  <div class="item-price">¥6999.00</div>
                  <div class="item-time">收藏于 01-14</div>
                </div>
                <div class="item-actions">
                  <button class="action-btn">🛒</button>
                  <button class="action-btn">🗑️</button>
                </div>
              </div>

              <div class="favorite-item">
                <div class="item-checkbox">☑️</div>
                <div class="item-image">
                  <img src="https://via.placeholder.com/80" alt="商品图片" />
                </div>
                <div class="item-info">
                  <div class="item-title">小米14 Ultra</div>
                  <div class="item-spec">钛金属黑 1TB</div>
                  <div class="item-price">¥6499.00</div>
                  <div class="item-time">收藏于 01-13</div>
                </div>
                <div class="item-actions">
                  <button class="action-btn">🛒</button>
                  <button class="action-btn">🗑️</button>
                </div>
              </div>

              <div class="favorite-item">
                <div class="item-checkbox">☑️</div>
                <div class="item-image">
                  <img src="https://via.placeholder.com/80" alt="商品图片" />
                </div>
                <div class="item-info">
                  <div class="item-title">蓝牙无线耳机</div>
                  <div class="item-spec">主动降噪版</div>
                  <div class="item-price">¥299.00</div>
                  <div class="item-time">收藏于 01-12</div>
                </div>
                <div class="item-actions">
                  <button class="action-btn">🛒</button>
                  <button class="action-btn">🗑️</button>
                </div>
              </div>
            </div>
          </div>

          <!-- 底部操作栏 -->
          <div class="favorites-footer">
            <div class="footer-select">
              <span class="select-all">☑️ 全选</span>
            </div>
            <div class="footer-actions">
              <button class="footer-btn">批量加购物车</button>
              <button class="footer-btn delete">批量删除</button>
            </div>
          </div>
        </div>
      </div>
    </el-dialog>

    <!-- 收藏详情弹窗 -->
    <el-dialog
      v-model="showFavoriteDetail"
      title="收藏记录详情"
      width="600px"
    >
      <div v-if="currentFavorite" class="favorite-detail">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="收藏ID">{{ currentFavorite.id }}</el-descriptions-item>
          <el-descriptions-item label="用户昵称">{{ currentFavorite.user.nickname }}</el-descriptions-item>
          <el-descriptions-item label="商品名称">{{ currentFavorite.product.name }}</el-descriptions-item>
          <el-descriptions-item label="商品价格">¥{{ currentFavorite.product.price.toFixed(2) }}</el-descriptions-item>
          <el-descriptions-item label="收藏来源">{{ getSourceLabel(currentFavorite.source) }}</el-descriptions-item>
          <el-descriptions-item label="收藏时间">{{ currentFavorite.favoriteTime }}</el-descriptions-item>
          <el-descriptions-item label="当前状态">{{ currentFavorite.status === 'active' ? '已收藏' : '已取消' }}</el-descriptions-item>
          <el-descriptions-item label="是否购买">{{ currentFavorite.purchased ? '已购买' : '未购买' }}</el-descriptions-item>
        </el-descriptions>
      </div>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="showFavoriteDetail = false">关闭</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'

// 响应式数据
const loading = ref(false)
const showFrontendPreview = ref(false)
const showFavoriteDetail = ref(false)
const currentFavorite = ref(null)

// 统计数据
const favoritesStats = ref({
  totalFavorites: 8956,
  activeUsers: 2345,
  todayFavorites: 156,
  conversionRate: 32.8
})

// 搜索表单
const searchForm = reactive({
  userId: '',
  productName: '',
  status: null
})

// 分页配置
const pagination = reactive({
  page: 1,
  size: 20,
  total: 0
})

// 热门收藏分类数据
const topCategories = ref([
  { name: '数码电子', count: 2567, percentage: 35 },
  { name: '服装配饰', count: 1890, percentage: 28 },
  { name: '家居生活', count: 1234, percentage: 18 },
  { name: '美妆护肤', count: 987, percentage: 12 },
  { name: '运动户外', count: 567, percentage: 7 }
])

// 模拟收藏记录数据
const favoritesRecords = ref([
  {
    id: 'FAV001',
    user: {
      id: 'u001',
      nickname: '张小明',
      avatar: 'https://via.placeholder.com/40'
    },
    product: {
      name: '苹果iPhone 15 Pro Max',
      price: 9999.00,
      image: 'https://via.placeholder.com/50'
    },
    source: 'home',
    favoriteTime: '2024-01-15 14:30:25',
    status: 'active',
    purchased: false
  },
  {
    id: 'FAV002',
    user: {
      id: 'u002',
      nickname: '李小红',
      avatar: 'https://via.placeholder.com/40'
    },
    product: {
      name: '华为Mate60 Pro',
      price: 6999.00,
      image: 'https://via.placeholder.com/50'
    },
    source: 'search',
    favoriteTime: '2024-01-14 16:20:15',
    status: 'active',
    purchased: true
  },
  {
    id: 'FAV003',
    user: {
      id: 'u003',
      nickname: '王大力',
      avatar: 'https://via.placeholder.com/40'
    },
    product: {
      name: '小米14 Ultra',
      price: 6499.00,
      image: 'https://via.placeholder.com/50'
    },
    source: 'detail',
    favoriteTime: '2024-01-13 10:45:30',
    status: 'canceled',
    purchased: false
  }
])

// 方法定义
const getFavoriteTimeBarHeight = (hour) => {
  // 模拟24小时收藏分布数据
  const timeDistribution = [
    8, 5, 3, 2, 3, 5, 12, 20, 35, 45, 55, 65,
    70, 75, 80, 85, 90, 85, 75, 65, 45, 25, 18, 12
  ]
  return timeDistribution[hour] || 0
}

const getSourceType = (source) => {
  const types = {
    home: 'success',
    search: 'info',
    detail: 'warning',
    category: 'danger'
  }
  return types[source] || 'info'
}

const getSourceLabel = (source) => {
  const labels = {
    home: '首页推荐',
    search: '搜索结果',
    detail: '商品详情',
    category: '分类浏览'
  }
  return labels[source] || source
}

const handleSearch = () => {
  pagination.page = 1
  loadFavoritesData()
}

const handleReset = () => {
  Object.assign(searchForm, {
    userId: '',
    productName: '',
    status: null
  })
  pagination.page = 1
  loadFavoritesData()
}

const handleRefresh = () => {
  loadFavoritesData()
  ElMessage.success('数据已刷新')
}

const handleExport = () => {
  ElMessage.success('导出功能开发中...')
}

const handleViewDetail = (favorite) => {
  currentFavorite.value = favorite
  showFavoriteDetail.value = true
}

const handleSizeChange = (size) => {
  pagination.size = size
  loadFavoritesData()
}

const handleCurrentChange = (page) => {
  pagination.page = page
  loadFavoritesData()
}

const loadFavoritesData = () => {
  loading.value = true
  setTimeout(() => {
    pagination.total = favoritesRecords.value.length
    loading.value = false
  }, 500)
}

// 生命周期
onMounted(() => {
  loadFavoritesData()
})
</script>

<style scoped>
.favorites-analytics {
  padding: 20px;
}

.page-header {
  margin-bottom: 20px;
}

.page-header h1 {
  margin: 0 0 8px 0;
  font-size: 24px;
  color: #303133;
}

.page-header p {
  margin: 0;
  color: #606266;
}

.stats-cards {
  margin-bottom: 20px;
}

.stat-item {
  display: flex;
  align-items: center;
  padding: 20px;
}

.stat-icon {
  font-size: 32px;
  margin-right: 16px;
}

.stat-content {
  flex: 1;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
  line-height: 1;
}

.stat-label {
  font-size: 14px;
  color: #909399;
  margin-top: 4px;
}

.chart-card {
  margin-bottom: 20px;
}

.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.chart-header h3 {
  margin: 0;
  font-size: 16px;
  color: #303133;
}

/* 分类图表样式 */
.category-chart {
  padding: 20px 0;
}

.category-item {
  display: flex;
  align-items: center;
  margin-bottom: 16px;
}

.category-item:last-child {
  margin-bottom: 0;
}

.category-info {
  width: 120px;
}

.category-name {
  font-size: 14px;
  color: #303133;
  margin-bottom: 2px;
}

.category-count {
  font-size: 12px;
  color: #909399;
}

.category-progress {
  flex: 1;
  height: 8px;
  background: #f0f0f0;
  border-radius: 4px;
  margin: 0 12px;
  overflow: hidden;
}

.progress-bar {
  height: 100%;
  background: #409eff;
  transition: width 0.3s ease;
}

.category-percentage {
  width: 40px;
  text-align: right;
  font-size: 12px;
  font-weight: 500;
  color: #303133;
}

/* 时间分布样式 */
.time-distribution {
  padding: 16px 0;
}

.time-chart {
  display: flex;
  align-items: end;
  height: 120px;
  gap: 2px;
  margin-bottom: 8px;
}

.time-bar {
  flex: 1;
  background: #67c23a;
  min-height: 2px;
  border-radius: 1px;
  transition: height 0.3s ease;
}

.time-labels {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: #909399;
}

/* 收藏来源分析 */
.source-analysis {
  padding: 16px 0;
}

.source-item {
  display: flex;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #f0f0f0;
}

.source-item:last-child {
  border-bottom: none;
}

.source-icon {
  font-size: 24px;
  margin-right: 12px;
}

.source-info {
  flex: 1;
}

.source-name {
  font-size: 14px;
  color: #303133;
  margin-bottom: 2px;
}

.source-desc {
  font-size: 12px;
  color: #909399;
}

.source-value {
  font-size: 16px;
  font-weight: bold;
  color: #409eff;
}

/* 价格分析样式 */
.price-analysis {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  padding: 16px 0;
}

.price-item {
  text-align: center;
}

.price-label {
  display: block;
  font-size: 12px;
  color: #606266;
  margin-bottom: 8px;
}

.price-circle {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto;
  font-size: 12px;
  font-weight: 500;
  color: #303133;
}

.table-card {
  margin-bottom: 20px;
}

.table-header {
  margin-bottom: 16px;
}

.table-header h3 {
  margin: 0 0 16px 0;
  font-size: 16px;
  color: #303133;
}

.search-form {
  margin: 0;
}

.user-info {
  display: flex;
  align-items: center;
}

.user-details {
  margin-left: 12px;
}

.user-name {
  font-weight: 500;
  color: #303133;
}

.user-id {
  font-size: 12px;
  color: #909399;
}

.product-info {
  display: flex;
  align-items: center;
}

.product-details {
  margin-left: 12px;
}

.product-name {
  font-weight: 500;
  color: #303133;
  margin-bottom: 4px;
}

.product-price {
  font-size: 14px;
  color: #f56c6c;
  font-weight: 500;
}

.pagination-wrapper {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}

/* 前台预览样式 */
.frontend-preview {
  display: flex;
  justify-content: center;
}

.phone-frame {
  width: 320px;
  height: 568px;
  background: #000;
  border-radius: 20px;
  padding: 8px;
  box-shadow: 0 0 20px rgba(0, 0, 0, 0.3);
  position: relative;
}

.phone-header {
  background: #fff;
  border-radius: 12px 12px 0 0;
  padding: 8px 16px;
}

.status-bar {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  font-weight: 500;
  margin-bottom: 8px;
}

.nav-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 16px;
  font-weight: 500;
}

.phone-content {
  background: #f5f5f5;
  height: calc(100% - 120px);
  overflow-y: auto;
  padding: 16px;
}

.favorites-list {
  background: white;
  border-radius: 8px;
  overflow: hidden;
}

.favorite-item {
  display: flex;
  align-items: center;
  padding: 16px;
  border-bottom: 1px solid #f0f0f0;
}

.favorite-item:last-child {
  border-bottom: none;
}

.item-checkbox {
  margin-right: 12px;
  font-size: 18px;
}

.item-image {
  width: 80px;
  height: 80px;
  margin-right: 12px;
}

.item-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 4px;
}

.item-info {
  flex: 1;
  margin-right: 12px;
}

.item-title {
  font-size: 14px;
  font-weight: 500;
  color: #333;
  margin-bottom: 4px;
}

.item-spec {
  font-size: 12px;
  color: #999;
  margin-bottom: 4px;
}

.item-price {
  font-size: 14px;
  color: #f56c6c;
  font-weight: 500;
  margin-bottom: 4px;
}

.item-time {
  font-size: 12px;
  color: #999;
}

.item-actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.action-btn {
  width: 32px;
  height: 32px;
  border: 1px solid #ddd;
  background: white;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
}

.favorites-footer {
  position: absolute;
  bottom: 8px;
  left: 8px;
  right: 8px;
  height: 52px;
  background: white;
  border-radius: 0 0 12px 12px;
  display: flex;
  align-items: center;
  padding: 0 16px;
  border-top: 1px solid #eee;
}

.footer-select {
  flex: 1;
}

.select-all {
  font-size: 14px;
}

.footer-actions {
  display: flex;
  gap: 8px;
}

.footer-btn {
  background: #409eff;
  color: white;
  border: none;
  padding: 6px 12px;
  border-radius: 16px;
  font-size: 12px;
}

.footer-btn.delete {
  background: #f56c6c;
}

.favorite-detail {
  margin: 20px 0;
}
</style>