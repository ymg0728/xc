<template>
  <div class="financial-report-management">
    <!-- 页面头部 -->
    <div class="page-header">
      <h1>📊 财务报表管理</h1>
      <p>管理和分析平台财务数据、收入支出报表</p>
    </div>

    <!-- 统计卡片 -->
    <div class="stats-cards">
      <el-row :gutter="20">
        <el-col :span="6">
          <el-card>
            <div class="stat-item">
              <div class="stat-icon">💰</div>
              <div class="stat-content">
                <div class="stat-value">¥{{ financeStats.totalRevenue.toLocaleString() }}</div>
                <div class="stat-label">总收入</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card>
            <div class="stat-item">
              <div class="stat-icon">💸</div>
              <div class="stat-content">
                <div class="stat-value">¥{{ financeStats.totalExpenses.toLocaleString() }}</div>
                <div class="stat-label">总支出</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card>
            <div class="stat-item">
              <div class="stat-icon">📈</div>
              <div class="stat-content">
                <div class="stat-value">¥{{ financeStats.netProfit.toLocaleString() }}</div>
                <div class="stat-label">净利润</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card>
            <div class="stat-item">
              <div class="stat-icon">📊</div>
              <div class="stat-content">
                <div class="stat-value">{{ financeStats.profitMargin }}%</div>
                <div class="stat-label">利润率</div>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 财务报表图表 -->
    <el-row :gutter="20">
      <el-col :span="12">
        <el-card class="chart-card">
          <div class="chart-header">
            <h3>📈 收入支出趋势</h3>
            <el-button type="primary" @click="showFrontendPreview = true">
              📱 前台页面预览
            </el-button>
          </div>
          <div class="chart-container">
            <div ref="revenueTrendChart" style="width: 100%; height: 300px;"></div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="12">
        <el-card class="chart-card">
          <div class="chart-header">
            <h3>🏷️ 收入来源分析</h3>
          </div>
          <div class="chart-container">
            <div class="revenue-sources">
              <div class="source-item" v-for="(source, index) in revenueSources" :key="index">
                <div class="source-info">
                  <div class="source-icon">{{ source.icon }}</div>
                  <div class="source-details">
                    <div class="source-name">{{ source.name }}</div>
                    <div class="source-amount">¥{{ source.amount.toLocaleString() }}</div>
                  </div>
                </div>
                <div class="source-progress">
                  <div class="progress-bar" :style="{ width: source.percentage + '%' }"></div>
                </div>
                <div class="source-percentage">{{ source.percentage }}%</div>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 财务分析 -->
    <el-row :gutter="20" style="margin-top: 20px;">
      <el-col :span="8">
        <el-card>
          <h3>💳 支付方式分析</h3>
          <div class="payment-analysis">
            <div class="payment-item">
              <div class="payment-icon">💰</div>
              <div class="payment-info">
                <div class="payment-name">余额支付</div>
                <div class="payment-desc">用户余额直接支付</div>
              </div>
              <div class="payment-value">45%</div>
            </div>
            <div class="payment-item">
              <div class="payment-icon">💳</div>
              <div class="payment-info">
                <div class="payment-name">银行卡支付</div>
                <div class="payment-desc">绑定银行卡支付</div>
              </div>
              <div class="payment-value">32%</div>
            </div>
            <div class="payment-item">
              <div class="payment-icon">📱</div>
              <div class="payment-info">
                <div class="payment-name">微信支付</div>
                <div class="payment-desc">微信快捷支付</div>
              </div>
              <div class="payment-value">18%</div>
            </div>
            <div class="payment-item">
              <div class="payment-icon">🅰️</div>
              <div class="payment-info">
                <div class="payment-name">支付宝</div>
                <div class="payment-desc">支付宝快捷支付</div>
              </div>
              <div class="payment-value">5%</div>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="8">
        <el-card>
          <h3>🏪 商品类别收入</h3>
          <div class="category-revenue">
            <div class="category-chart">
              <div class="category-bar" v-for="category in categoryRevenue" :key="category.name"
                   :style="{ height: category.percentage + '%' }"
                   :title="category.name + ': ¥' + category.amount.toLocaleString()">
              </div>
            </div>
            <div class="category-labels">
              <span v-for="category in categoryRevenue" :key="category.name">{{ category.name }}</span>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="8">
        <el-card>
          <h3>📅 月度财务指标</h3>
          <div class="monthly-metrics">
            <div class="metric-item">
              <div class="metric-label">月收入增长率</div>
              <div class="metric-value positive">+15.6%</div>
            </div>
            <div class="metric-item">
              <div class="metric-label">用户平均消费</div>
              <div class="metric-value">¥286.50</div>
            </div>
            <div class="metric-item">
              <div class="metric-label">退款率</div>
              <div class="metric-value negative">2.3%</div>
            </div>
            <div class="metric-item">
              <div class="metric-label">活跃付费用户</div>
              <div class="metric-value">1,256</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 财务报表表格 -->
    <el-card class="table-card" style="margin-top: 20px;">
      <div class="table-header">
        <h3>📊 财务记录详情</h3>
        <div class="table-actions">
          <el-form :inline="true" :model="searchForm" class="search-form">
            <el-form-item label="交易类型">
              <el-select v-model="searchForm.type" placeholder="请选择" clearable>
                <el-option label="收入" value="income" />
                <el-option label="支出" value="expense" />
                <el-option label="退款" value="refund" />
                <el-option label="提现" value="withdraw" />
              </el-select>
            </el-form-item>
            <el-form-item label="金额范围">
              <el-input v-model="searchForm.minAmount" placeholder="最小金额" style="width: 100px;" />
              <span style="margin: 0 8px;">-</span>
              <el-input v-model="searchForm.maxAmount" placeholder="最大金额" style="width: 100px;" />
            </el-form-item>
            <el-form-item label="时间范围">
              <el-date-picker
                v-model="searchForm.dateRange"
                type="datetimerange"
                range-separator="至"
                start-placeholder="开始时间"
                end-placeholder="结束时间"
                format="YYYY-MM-DD HH:mm"
                value-format="YYYY-MM-DD HH:mm"
              />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="handleSearch">🔍 搜索</el-button>
              <el-button @click="handleReset">🔄 重置</el-button>
            </el-form-item>
          </el-form>
          <div style="margin-top: 10px;">
            <el-button @click="handleRefresh">🔄 刷新</el-button>
            <el-button type="success" @click="handleGenerateReport">📄 生成报表</el-button>
            <el-button type="warning" @click="handleExport">📊 导出数据</el-button>
          </div>
        </div>
      </div>

      <el-table
        :data="financeRecords"
        style="width: 100%"
        v-loading="loading"
        row-key="id"
        :summary-method="getSummaries"
        show-summary
      >
        <el-table-column prop="id" label="交易ID" width="120" />
        <el-table-column label="交易类型" width="120">
          <template #default="scope">
            <el-tag :type="getTypeTagType(scope.row.type)">
              {{ getTypeLabel(scope.row.type) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="金额" width="150">
          <template #default="scope">
            <span :class="getAmountClass(scope.row.type)">
              {{ scope.row.type === 'expense' || scope.row.type === 'refund' || scope.row.type === 'withdraw' ? '-' : '+' }}¥{{ scope.row.amount.toFixed(2) }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="description" label="交易描述" width="200" />
        <el-table-column label="用户信息" width="180">
          <template #default="scope">
            <div v-if="scope.row.user" class="user-info">
              <el-avatar :size="30" :src="scope.row.user.avatar" />
              <div class="user-details">
                <div class="user-name">{{ scope.row.user.nickname }}</div>
                <div class="user-id">ID: {{ scope.row.user.id }}</div>
              </div>
            </div>
            <span v-else>系统</span>
          </template>
        </el-table-column>
        <el-table-column prop="category" label="分类" width="120" />
        <el-table-column prop="paymentMethod" label="支付方式" width="120" />
        <el-table-column prop="createTime" label="交易时间" width="160" />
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
      title="📱 前台账单页面预览"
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
              <span class="title">我的账单</span>
              <span class="more-btn">⋯</span>
            </div>
          </div>

          <div class="phone-content">
            <!-- 月度总结 -->
            <div class="monthly-summary">
              <div class="summary-title">2024年1月账单</div>
              <div class="summary-amount">
                <div class="total-expense">总支出: ¥1,256.80</div>
                <div class="total-income">总收入: ¥200.00</div>
              </div>
            </div>

            <!-- 分类统计 -->
            <div class="category-stats">
              <div class="stats-title">分类统计</div>
              <div class="stats-items">
                <div class="stats-item">
                  <div class="stats-icon">🛒</div>
                  <div class="stats-name">购物消费</div>
                  <div class="stats-amount">¥896.50</div>
                </div>
                <div class="stats-item">
                  <div class="stats-icon">🚗</div>
                  <div class="stats-name">交通出行</div>
                  <div class="stats-amount">¥156.30</div>
                </div>
                <div class="stats-item">
                  <div class="stats-icon">🍔</div>
                  <div class="stats-name">餐饮美食</div>
                  <div class="stats-amount">¥204.00</div>
                </div>
              </div>
            </div>

            <!-- 交易记录 -->
            <div class="transaction-history">
              <div class="history-title">最近交易</div>
              <div class="history-list">
                <div class="history-item">
                  <div class="item-icon">🛒</div>
                  <div class="item-info">
                    <div class="item-title">购买商品</div>
                    <div class="item-time">01-15 14:30</div>
                  </div>
                  <div class="item-amount expense">-¥89.90</div>
                </div>

                <div class="history-item">
                  <div class="item-icon">💳</div>
                  <div class="item-info">
                    <div class="item-title">余额充值</div>
                    <div class="item-time">01-15 10:15</div>
                  </div>
                  <div class="item-amount income">+¥200.00</div>
                </div>

                <div class="history-item">
                  <div class="item-icon">🎁</div>
                  <div class="item-info">
                    <div class="item-title">签到奖励</div>
                    <div class="item-time">01-14 16:20</div>
                  </div>
                  <div class="item-amount income">+¥10.00</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </el-dialog>

    <!-- 财务详情弹窗 -->
    <el-dialog
      v-model="showFinanceDetail"
      title="交易详情"
      width="600px"
    >
      <div v-if="currentFinance" class="finance-detail">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="交易ID">{{ currentFinance.id }}</el-descriptions-item>
          <el-descriptions-item label="交易类型">{{ getTypeLabel(currentFinance.type) }}</el-descriptions-item>
          <el-descriptions-item label="交易金额">¥{{ currentFinance.amount.toFixed(2) }}</el-descriptions-item>
          <el-descriptions-item label="交易描述">{{ currentFinance.description }}</el-descriptions-item>
          <el-descriptions-item label="用户信息">{{ currentFinance.user ? currentFinance.user.nickname : '系统' }}</el-descriptions-item>
          <el-descriptions-item label="分类">{{ currentFinance.category }}</el-descriptions-item>
          <el-descriptions-item label="支付方式">{{ currentFinance.paymentMethod }}</el-descriptions-item>
          <el-descriptions-item label="交易时间">{{ currentFinance.createTime }}</el-descriptions-item>
          <el-descriptions-item v-if="currentFinance.remarks" label="备注" span="2">{{ currentFinance.remarks }}</el-descriptions-item>
        </el-descriptions>
      </div>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="showFinanceDetail = false">关闭</el-button>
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
const showFinanceDetail = ref(false)
const currentFinance = ref(null)

// 统计数据
const financeStats = ref({
  totalRevenue: 1567892.50,
  totalExpenses: 234567.80,
  netProfit: 1333324.70,
  profitMargin: 85.0
})

// 收入来源数据
const revenueSources = ref([
  { icon: '🛒', name: '商品销售', amount: 1234567, percentage: 78 },
  { icon: '💰', name: '充值手续费', amount: 156789, percentage: 10 },
  { icon: '🎯', name: '广告收入', amount: 98765, percentage: 6 },
  { icon: '💳', name: '会员费用', amount: 77771, percentage: 5 },
  { icon: '🎁', name: '其他收入', amount: 15432, percentage: 1 }
])

// 商品类别收入数据
const categoryRevenue = ref([
  { name: '数码', amount: 567890, percentage: 90 },
  { name: '服装', amount: 345678, percentage: 65 },
  { name: '家居', amount: 234567, percentage: 45 },
  { name: '美妆', amount: 123456, percentage: 30 },
  { name: '运动', amount: 98765, percentage: 20 }
])

// 搜索表单
const searchForm = reactive({
  type: '',
  minAmount: '',
  maxAmount: '',
  dateRange: null
})

// 分页配置
const pagination = reactive({
  page: 1,
  size: 20,
  total: 0
})

// 模拟财务记录数据
const financeRecords = ref([
  {
    id: 'TXN001',
    type: 'income',
    amount: 89.90,
    description: '用户购买iPhone 15手机壳',
    user: {
      id: 'u001',
      nickname: '张小明',
      avatar: 'https://via.placeholder.com/30'
    },
    category: '数码配件',
    paymentMethod: '余额支付',
    createTime: '2024-01-15 14:30:25'
  },
  {
    id: 'TXN002',
    type: 'expense',
    amount: 50.00,
    description: '平台运营成本',
    user: null,
    category: '运营费用',
    paymentMethod: '系统扣除',
    createTime: '2024-01-15 12:00:00'
  },
  {
    id: 'TXN003',
    type: 'refund',
    amount: 199.00,
    description: '用户退款 - 蓝牙耳机',
    user: {
      id: 'u002',
      nickname: '李小红',
      avatar: 'https://via.placeholder.com/30'
    },
    category: '数码产品',
    paymentMethod: '原路退回',
    createTime: '2024-01-15 10:45:30'
  },
  {
    id: 'TXN004',
    type: 'withdraw',
    amount: 500.00,
    description: '用户提现到银行卡',
    user: {
      id: 'u003',
      nickname: '王大力',
      avatar: 'https://via.placeholder.com/30'
    },
    category: '用户提现',
    paymentMethod: '银行转账',
    createTime: '2024-01-14 16:20:15'
  }
])

// 方法定义
const getTypeLabel = (type) => {
  const labels = {
    income: '收入',
    expense: '支出',
    refund: '退款',
    withdraw: '提现'
  }
  return labels[type] || type
}

const getTypeTagType = (type) => {
  const types = {
    income: 'success',
    expense: 'danger',
    refund: 'warning',
    withdraw: 'info'
  }
  return types[type] || 'info'
}

const getAmountClass = (type) => {
  return type === 'income' ? 'amount-positive' : 'amount-negative'
}

const getSummaries = (param) => {
  const { columns, data } = param
  const sums = []
  columns.forEach((column, index) => {
    if (index === 0) {
      sums[index] = '合计'
      return
    }
    if (column.property === 'amount') {
      const values = data.map(item => {
        const amount = item.type === 'income' ? item.amount : -item.amount
        return Number(amount)
      })
      sums[index] = values.reduce((prev, curr) => {
        const value = Number(curr)
        if (!isNaN(value)) {
          return prev + curr
        } else {
          return prev
        }
      }, 0)
      sums[index] = `¥${sums[index].toFixed(2)}`
    } else {
      sums[index] = ''
    }
  })
  return sums
}

const handleSearch = () => {
  pagination.page = 1
  loadFinanceData()
}

const handleReset = () => {
  Object.assign(searchForm, {
    type: '',
    minAmount: '',
    maxAmount: '',
    dateRange: null
  })
  pagination.page = 1
  loadFinanceData()
}

const handleRefresh = () => {
  loadFinanceData()
  ElMessage.success('数据已刷新')
}

const handleGenerateReport = () => {
  ElMessage.success('财务报表生成功能开发中...')
}

const handleExport = () => {
  ElMessage.success('导出功能开发中...')
}

const handleViewDetail = (record) => {
  currentFinance.value = record
  showFinanceDetail.value = true
}

const handleSizeChange = (size) => {
  pagination.size = size
  loadFinanceData()
}

const handleCurrentChange = (page) => {
  pagination.page = page
  loadFinanceData()
}

const loadFinanceData = () => {
  loading.value = true
  setTimeout(() => {
    pagination.total = financeRecords.value.length
    loading.value = false
  }, 500)
}

// 生命周期
onMounted(() => {
  loadFinanceData()
})
</script>

<style scoped>
.financial-report-management {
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

/* 收入来源样式 */
.revenue-sources {
  padding: 20px 0;
}

.source-item {
  display: flex;
  align-items: center;
  margin-bottom: 16px;
}

.source-item:last-child {
  margin-bottom: 0;
}

.source-info {
  display: flex;
  align-items: center;
  width: 160px;
}

.source-icon {
  font-size: 24px;
  margin-right: 12px;
}

.source-details {
  flex: 1;
}

.source-name {
  font-size: 14px;
  color: #303133;
  margin-bottom: 2px;
}

.source-amount {
  font-size: 12px;
  color: #909399;
}

.source-progress {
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

.source-percentage {
  width: 40px;
  text-align: right;
  font-size: 12px;
  font-weight: 500;
  color: #303133;
}

/* 支付方式分析 */
.payment-analysis {
  padding: 16px 0;
}

.payment-item {
  display: flex;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #f0f0f0;
}

.payment-item:last-child {
  border-bottom: none;
}

.payment-icon {
  font-size: 24px;
  margin-right: 12px;
}

.payment-info {
  flex: 1;
}

.payment-name {
  font-size: 14px;
  color: #303133;
  margin-bottom: 2px;
}

.payment-desc {
  font-size: 12px;
  color: #909399;
}

.payment-value {
  font-size: 16px;
  font-weight: bold;
  color: #409eff;
}

/* 商品类别收入 */
.category-revenue {
  padding: 16px 0;
}

.category-chart {
  display: flex;
  align-items: end;
  height: 120px;
  gap: 8px;
  margin-bottom: 8px;
}

.category-bar {
  flex: 1;
  background: #67c23a;
  min-height: 4px;
  border-radius: 2px;
  transition: height 0.3s ease;
}

.category-labels {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: #909399;
}

/* 月度指标 */
.monthly-metrics {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  padding: 16px 0;
}

.metric-item {
  text-align: center;
  padding: 12px;
  border-radius: 8px;
  background: #f8f9fa;
}

.metric-label {
  font-size: 12px;
  color: #606266;
  margin-bottom: 8px;
}

.metric-value {
  font-size: 18px;
  font-weight: bold;
  color: #303133;
}

.metric-value.positive {
  color: #67c23a;
}

.metric-value.negative {
  color: #f56c6c;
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
  margin-left: 8px;
}

.user-name {
  font-size: 12px;
  font-weight: 500;
  color: #303133;
}

.user-id {
  font-size: 11px;
  color: #909399;
}

.amount-positive {
  color: #67c23a;
  font-weight: 500;
}

.amount-negative {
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
  height: calc(100% - 60px);
  border-radius: 0 0 12px 12px;
  overflow-y: auto;
  padding: 16px;
}

.monthly-summary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 20px 16px;
  border-radius: 8px;
  margin-bottom: 16px;
}

.summary-title {
  font-size: 16px;
  font-weight: 500;
  margin-bottom: 12px;
}

.summary-amount {
  display: flex;
  justify-content: space-between;
}

.total-expense,
.total-income {
  font-size: 14px;
}

.category-stats,
.transaction-history {
  background: white;
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 16px;
}

.stats-title,
.history-title {
  font-size: 14px;
  font-weight: 500;
  margin-bottom: 12px;
}

.stats-items {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.stats-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.stats-icon {
  font-size: 20px;
  margin-right: 12px;
}

.stats-name {
  flex: 1;
  font-size: 14px;
  color: #303133;
}

.stats-amount {
  font-size: 14px;
  color: #f56c6c;
  font-weight: 500;
}

.history-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.history-item {
  display: flex;
  align-items: center;
}

.item-icon {
  font-size: 20px;
  margin-right: 12px;
}

.item-info {
  flex: 1;
}

.item-title {
  font-size: 14px;
  color: #303133;
  margin-bottom: 2px;
}

.item-time {
  font-size: 12px;
  color: #909399;
}

.item-amount {
  font-size: 14px;
  font-weight: 500;
}

.item-amount.income {
  color: #67c23a;
}

.item-amount.expense {
  color: #f56c6c;
}

.finance-detail {
  margin: 20px 0;
}
</style>