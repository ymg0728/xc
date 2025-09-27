<template>
  <div class="search-analytics">
    <!-- 页面头部 -->
    <div class="page-header">
      <h1>🔍 搜索分析</h1>
      <p>分析用户搜索行为和热门搜索关键词</p>
    </div>

    <!-- 统计卡片 -->
    <div class="stats-cards">
      <el-row :gutter="20">
        <el-col :span="6">
          <el-card>
            <div class="stat-item">
              <div class="stat-icon">🔍</div>
              <div class="stat-content">
                <div class="stat-value">{{ searchStats.totalSearches }}</div>
                <div class="stat-label">今日搜索次数</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card>
            <div class="stat-item">
              <div class="stat-icon">👥</div>
              <div class="stat-content">
                <div class="stat-value">{{ searchStats.activeUsers }}</div>
                <div class="stat-label">搜索用户数</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card>
            <div class="stat-item">
              <div class="stat-icon">📱</div>
              <div class="stat-content">
                <div class="stat-value">{{ searchStats.avgSearchPerUser }}</div>
                <div class="stat-label">人均搜索次数</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card>
            <div class="stat-item">
              <div class="stat-icon">🎯</div>
              <div class="stat-content">
                <div class="stat-value">{{ searchStats.successRate }}%</div>
                <div class="stat-label">搜索成功率</div>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 搜索趋势图表 -->
    <el-row :gutter="20">
      <el-col :span="12">
        <el-card class="chart-card">
          <div class="chart-header">
            <h3>📈 搜索趋势分析</h3>
            <el-button type="primary" @click="showFrontendPreview = true">
              📱 前台页面预览
            </el-button>
          </div>
          <div class="chart-container">
            <div ref="searchTrendChart" style="width: 100%; height: 300px;"></div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="12">
        <el-card class="chart-card">
          <div class="chart-header">
            <h3>🔥 热门搜索词云</h3>
          </div>
          <div class="chart-container">
            <div class="word-cloud">
              <div class="word-item large">iPhone</div>
              <div class="word-item medium">华为</div>
              <div class="word-item small">小米</div>
              <div class="word-item medium">手机壳</div>
              <div class="word-item large">数码</div>
              <div class="word-item small">耳机</div>
              <div class="word-item medium">充电器</div>
              <div class="word-item small">数据线</div>
              <div class="word-item large">电脑</div>
              <div class="word-item medium">平板</div>
              <div class="word-item small">手表</div>
              <div class="word-item medium">蓝牙</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 搜索分析数据 -->
    <el-row :gutter="20" style="margin-top: 20px;">
      <el-col :span="8">
        <el-card>
          <h3>🏆 热门搜索关键词 TOP10</h3>
          <div class="hot-keywords">
            <div class="keyword-item" v-for="(keyword, index) in hotKeywords" :key="index">
              <div class="keyword-rank" :class="getRankClass(index)">{{ index + 1 }}</div>
              <div class="keyword-info">
                <div class="keyword-text">{{ keyword.word }}</div>
                <div class="keyword-stats">{{ keyword.count }}次搜索</div>
              </div>
              <div class="keyword-trend" :class="keyword.trend">
                {{ keyword.trend === 'up' ? '📈' : keyword.trend === 'down' ? '📉' : '➖' }}
              </div>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="8">
        <el-card>
          <h3>⏰ 搜索时间分布</h3>
          <div class="time-distribution">
            <div class="time-chart">
              <div class="time-bar" v-for="hour in 24" :key="hour"
                   :style="{ height: getTimeBarHeight(hour) + '%' }"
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
          <h3>📊 搜索结果统计</h3>
          <div class="search-results">
            <div class="result-item">
              <div class="result-label">有结果搜索</div>
              <div class="result-bar">
                <div class="bar success" style="width: 78%;"></div>
              </div>
              <div class="result-value">78%</div>
            </div>
            <div class="result-item">
              <div class="result-label">无结果搜索</div>
              <div class="result-bar">
                <div class="bar warning" style="width: 15%;"></div>
              </div>
              <div class="result-value">15%</div>
            </div>
            <div class="result-item">
              <div class="result-label">搜索异常</div>
              <div class="result-bar">
                <div class="bar danger" style="width: 7%;"></div>
              </div>
              <div class="result-value">7%</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 搜索记录表格 -->
    <el-card class="table-card" style="margin-top: 20px;">
      <div class="table-header">
        <h3>🔍 搜索记录详情</h3>
        <div class="table-actions">
          <el-form :inline="true" :model="searchForm" class="search-form">
            <el-form-item label="关键词">
              <el-input v-model="searchForm.keyword" placeholder="搜索关键词" clearable />
            </el-form-item>
            <el-form-item label="用户ID">
              <el-input v-model="searchForm.userId" placeholder="用户ID" clearable />
            </el-form-item>
            <el-form-item label="搜索结果">
              <el-select v-model="searchForm.hasResult" placeholder="请选择" clearable>
                <el-option label="有结果" :value="true" />
                <el-option label="无结果" :value="false" />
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
        :data="searchRecords"
        style="width: 100%"
        v-loading="loading"
        row-key="id"
      >
        <el-table-column prop="id" label="搜索ID" width="120" />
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
        <el-table-column prop="keyword" label="搜索关键词" width="200">
          <template #default="scope">
            <el-tag type="info">{{ scope.row.keyword }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="resultCount" label="结果数量" width="100">
          <template #default="scope">
            <span :class="scope.row.resultCount > 0 ? 'text-success' : 'text-warning'">
              {{ scope.row.resultCount }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="searchTime" label="搜索时间" width="160" />
        <el-table-column label="搜索来源" width="120">
          <template #default="scope">
            <el-tag :type="getSourceType(scope.row.source)">
              {{ getSourceLabel(scope.row.source) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="responseTime" label="响应时间" width="100">
          <template #default="scope">
            {{ scope.row.responseTime }}ms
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
      title="📱 前台搜索页面预览"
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
              <div class="search-input">
                <span class="search-icon">🔍</span>
                <input type="text" placeholder="搜索商品、品牌、店铺" value="iPhone" />
              </div>
              <span class="search-btn">搜索</span>
            </div>
          </div>

          <div class="phone-content">
            <!-- 搜索历史 -->
            <div class="search-history">
              <div class="history-header">
                <span class="history-title">🕒 搜索历史</span>
                <span class="clear-btn">清空</span>
              </div>
              <div class="history-tags">
                <div class="history-tag">iPhone 15</div>
                <div class="history-tag">华为Mate60</div>
                <div class="history-tag">小米14</div>
                <div class="history-tag">蓝牙耳机</div>
                <div class="history-tag">手机壳</div>
              </div>
            </div>

            <!-- 热门搜索 -->
            <div class="hot-search">
              <div class="hot-header">
                <span class="hot-title">🔥 热门搜索</span>
              </div>
              <div class="hot-tags">
                <div class="hot-tag rank-1">iPhone 15 Pro</div>
                <div class="hot-tag rank-2">华为Mate60 Pro</div>
                <div class="hot-tag rank-3">小米14 Ultra</div>
                <div class="hot-tag">手机壳</div>
                <div class="hot-tag">无线充电器</div>
                <div class="hot-tag">蓝牙耳机</div>
                <div class="hot-tag">数据线</div>
                <div class="hot-tag">移动电源</div>
              </div>
            </div>

            <!-- 搜索发现 -->
            <div class="search-discover">
              <div class="discover-header">
                <span class="discover-title">✨ 搜索发现</span>
              </div>
              <div class="discover-items">
                <div class="discover-item">
                  <img src="https://via.placeholder.com/60" alt="推荐商品" />
                  <div class="discover-info">
                    <div class="discover-name">新年限时特惠</div>
                    <div class="discover-desc">精选数码好物</div>
                  </div>
                </div>
                <div class="discover-item">
                  <img src="https://via.placeholder.com/60" alt="推荐商品" />
                  <div class="discover-info">
                    <div class="discover-name">品牌直营</div>
                    <div class="discover-desc">官方正品保证</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </el-dialog>

    <!-- 搜索详情弹窗 -->
    <el-dialog
      v-model="showSearchDetail"
      title="搜索记录详情"
      width="600px"
    >
      <div v-if="currentSearch" class="search-detail">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="搜索ID">{{ currentSearch.id }}</el-descriptions-item>
          <el-descriptions-item label="用户昵称">{{ currentSearch.user.nickname }}</el-descriptions-item>
          <el-descriptions-item label="搜索关键词">{{ currentSearch.keyword }}</el-descriptions-item>
          <el-descriptions-item label="结果数量">{{ currentSearch.resultCount }}</el-descriptions-item>
          <el-descriptions-item label="搜索时间">{{ currentSearch.searchTime }}</el-descriptions-item>
          <el-descriptions-item label="响应时间">{{ currentSearch.responseTime }}ms</el-descriptions-item>
          <el-descriptions-item label="搜索来源">{{ getSourceLabel(currentSearch.source) }}</el-descriptions-item>
          <el-descriptions-item label="设备信息">{{ currentSearch.deviceInfo }}</el-descriptions-item>
        </el-descriptions>
      </div>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="showSearchDetail = false">关闭</el-button>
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
const showSearchDetail = ref(false)
const currentSearch = ref(null)

// 统计数据
const searchStats = ref({
  totalSearches: 5678,
  activeUsers: 1234,
  avgSearchPerUser: 4.6,
  successRate: 78.5
})

// 搜索表单
const searchForm = reactive({
  keyword: '',
  userId: '',
  hasResult: null
})

// 分页配置
const pagination = reactive({
  page: 1,
  size: 20,
  total: 0
})

// 热门关键词数据
const hotKeywords = ref([
  { word: 'iPhone 15', count: 1256, trend: 'up' },
  { word: '华为Mate60', count: 1089, trend: 'up' },
  { word: '小米14', count: 967, trend: 'down' },
  { word: '手机壳', count: 856, trend: 'same' },
  { word: '蓝牙耳机', count: 734, trend: 'up' },
  { word: '数据线', count: 623, trend: 'same' },
  { word: '充电器', count: 567, trend: 'down' },
  { word: '移动电源', count: 456, trend: 'up' },
  { word: '手机支架', count: 345, trend: 'same' },
  { word: '屏幕保护膜', count: 234, trend: 'down' }
])

// 模拟搜索记录数据
const searchRecords = ref([
  {
    id: 'SEARCH001',
    user: {
      id: 'u001',
      nickname: '张小明',
      avatar: 'https://via.placeholder.com/40'
    },
    keyword: 'iPhone 15',
    resultCount: 128,
    searchTime: '2024-01-15 14:30:25',
    source: 'home',
    responseTime: 156,
    deviceInfo: 'iPhone 12, iOS 17.2'
  },
  {
    id: 'SEARCH002',
    user: {
      id: 'u002',
      nickname: '李小红',
      avatar: 'https://via.placeholder.com/40'
    },
    keyword: '华为Mate60',
    resultCount: 89,
    searchTime: '2024-01-15 14:25:10',
    source: 'category',
    responseTime: 203,
    deviceInfo: 'Huawei P50, HarmonyOS 4.0'
  },
  {
    id: 'SEARCH003',
    user: {
      id: 'u003',
      nickname: '王大力',
      avatar: 'https://via.placeholder.com/40'
    },
    keyword: '无线鼠标',
    resultCount: 0,
    searchTime: '2024-01-15 14:20:15',
    source: 'search',
    responseTime: 89,
    deviceInfo: 'Xiaomi 13, MIUI 14'
  }
])

// 方法定义
const getRankClass = (index) => {
  if (index === 0) return 'rank-first'
  if (index === 1) return 'rank-second'
  if (index === 2) return 'rank-third'
  return 'rank-normal'
}

const getTimeBarHeight = (hour) => {
  // 模拟24小时搜索分布数据
  const timeDistribution = [
    5, 3, 2, 1, 2, 4, 8, 15, 25, 35, 45, 55,
    60, 65, 70, 75, 80, 85, 75, 65, 45, 25, 15, 8
  ]
  return timeDistribution[hour] || 0
}

const getSourceType = (source) => {
  const types = {
    home: 'success',
    category: 'info',
    search: 'warning'
  }
  return types[source] || 'info'
}

const getSourceLabel = (source) => {
  const labels = {
    home: '首页搜索',
    category: '分类页面',
    search: '搜索页面'
  }
  return labels[source] || source
}

const handleSearch = () => {
  pagination.page = 1
  loadSearchData()
}

const handleReset = () => {
  Object.assign(searchForm, {
    keyword: '',
    userId: '',
    hasResult: null
  })
  pagination.page = 1
  loadSearchData()
}

const handleRefresh = () => {
  loadSearchData()
  ElMessage.success('数据已刷新')
}

const handleExport = () => {
  ElMessage.success('导出功能开发中...')
}

const handleViewDetail = (search) => {
  currentSearch.value = search
  showSearchDetail.value = true
}

const handleSizeChange = (size) => {
  pagination.size = size
  loadSearchData()
}

const handleCurrentChange = (page) => {
  pagination.page = page
  loadSearchData()
}

const loadSearchData = () => {
  loading.value = true
  setTimeout(() => {
    pagination.total = searchRecords.value.length
    loading.value = false
  }, 500)
}

// 生命周期
onMounted(() => {
  loadSearchData()
})
</script>

<style scoped>
.search-analytics {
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

/* 词云样式 */
.word-cloud {
  height: 300px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 16px;
  padding: 20px;
}

.word-item {
  padding: 8px 16px;
  border-radius: 20px;
  background: #f0f9ff;
  color: #409eff;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.word-item:hover {
  background: #409eff;
  color: white;
  transform: scale(1.1);
}

.word-item.large {
  font-size: 24px;
  background: #409eff;
  color: white;
}

.word-item.medium {
  font-size: 18px;
  background: #ecf5ff;
  color: #409eff;
}

.word-item.small {
  font-size: 14px;
  background: #f5f7fa;
  color: #909399;
}

/* 热门关键词样式 */
.hot-keywords {
  padding: 16px 0;
}

.keyword-item {
  display: flex;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #f0f0f0;
}

.keyword-item:last-child {
  border-bottom: none;
}

.keyword-rank {
  width: 24px;
  height: 24px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: bold;
  margin-right: 12px;
}

.keyword-rank.rank-first {
  background: #FFD700;
  color: white;
}

.keyword-rank.rank-second {
  background: #C0C0C0;
  color: white;
}

.keyword-rank.rank-third {
  background: #CD7F32;
  color: white;
}

.keyword-rank.rank-normal {
  background: #f5f7fa;
  color: #909399;
}

.keyword-info {
  flex: 1;
}

.keyword-text {
  font-size: 14px;
  color: #303133;
  margin-bottom: 2px;
}

.keyword-stats {
  font-size: 12px;
  color: #909399;
}

.keyword-trend {
  font-size: 16px;
}

.keyword-trend.up {
  color: #67c23a;
}

.keyword-trend.down {
  color: #f56c6c;
}

.keyword-trend.same {
  color: #909399;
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
  background: #409eff;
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

/* 搜索结果统计 */
.search-results {
  padding: 16px 0;
}

.result-item {
  display: flex;
  align-items: center;
  margin-bottom: 16px;
}

.result-item:last-child {
  margin-bottom: 0;
}

.result-label {
  width: 80px;
  font-size: 12px;
  color: #606266;
}

.result-bar {
  flex: 1;
  height: 8px;
  background: #f0f0f0;
  border-radius: 4px;
  margin: 0 12px;
  overflow: hidden;
}

.bar {
  height: 100%;
  transition: width 0.3s ease;
}

.bar.success {
  background: #67c23a;
}

.bar.warning {
  background: #e6a23c;
}

.bar.danger {
  background: #f56c6c;
}

.result-value {
  width: 40px;
  text-align: right;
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

.text-success {
  color: #67c23a;
  font-weight: 500;
}

.text-warning {
  color: #e6a23c;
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
  align-items: center;
  gap: 8px;
}

.search-input {
  flex: 1;
  display: flex;
  align-items: center;
  background: #f5f5f5;
  border-radius: 20px;
  padding: 8px 12px;
}

.search-input input {
  flex: 1;
  border: none;
  background: none;
  outline: none;
  font-size: 14px;
  margin-left: 8px;
}

.search-btn {
  color: #409eff;
  font-size: 14px;
}

.phone-content {
  background: #f5f5f5;
  height: calc(100% - 60px);
  border-radius: 0 0 12px 12px;
  overflow-y: auto;
  padding: 16px;
}

.search-history,
.hot-search,
.search-discover {
  background: white;
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 16px;
}

.history-header,
.hot-header,
.discover-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.history-title,
.hot-title,
.discover-title {
  font-size: 14px;
  font-weight: 500;
}

.clear-btn {
  font-size: 12px;
  color: #909399;
}

.history-tags,
.hot-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.history-tag,
.hot-tag {
  background: #f5f7fa;
  color: #606266;
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 12px;
}

.hot-tag.rank-1 {
  background: #ff4d4f;
  color: white;
}

.hot-tag.rank-2 {
  background: #ff7a45;
  color: white;
}

.hot-tag.rank-3 {
  background: #ffa940;
  color: white;
}

.discover-items {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.discover-item {
  display: flex;
  align-items: center;
}

.discover-item img {
  width: 60px;
  height: 60px;
  border-radius: 8px;
  margin-right: 12px;
}

.discover-info {
  flex: 1;
}

.discover-name {
  font-size: 14px;
  font-weight: 500;
  color: #303133;
  margin-bottom: 4px;
}

.discover-desc {
  font-size: 12px;
  color: #909399;
}

.search-detail {
  margin: 20px 0;
}
</style>