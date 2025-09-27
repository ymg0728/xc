<template>
  <div class="balance-audit-management">
    <!-- 页面头部 -->
    <div class="page-header">
      <h1>💰 余额审核管理</h1>
      <p>管理用户余额变动记录和充值提现审核</p>
    </div>

    <!-- 统计卡片 -->
    <div class="stats-cards">
      <el-row :gutter="20">
        <el-col :span="6">
          <el-card>
            <div class="stat-item">
              <div class="stat-icon">💳</div>
              <div class="stat-content">
                <div class="stat-value">{{ balanceStats.pendingRecharge }}</div>
                <div class="stat-label">待审核充值</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card>
            <div class="stat-item">
              <div class="stat-icon">💸</div>
              <div class="stat-content">
                <div class="stat-value">{{ balanceStats.pendingWithdraw }}</div>
                <div class="stat-label">待审核提现</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card>
            <div class="stat-item">
              <div class="stat-icon">💰</div>
              <div class="stat-content">
                <div class="stat-value">¥{{ balanceStats.todayAmount.toLocaleString() }}</div>
                <div class="stat-label">今日交易金额</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card>
            <div class="stat-item">
              <div class="stat-icon">📊</div>
              <div class="stat-content">
                <div class="stat-value">{{ balanceStats.totalTransactions }}</div>
                <div class="stat-label">今日交易笔数</div>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 搜索和筛选 -->
    <el-card class="search-card">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="用户ID">
          <el-input v-model="searchForm.userId" placeholder="请输入用户ID" clearable />
        </el-form-item>
        <el-form-item label="交易类型">
          <el-select v-model="searchForm.type" placeholder="请选择交易类型" clearable>
            <el-option label="充值" value="recharge" />
            <el-option label="提现" value="withdraw" />
            <el-option label="消费" value="consume" />
            <el-option label="退款" value="refund" />
            <el-option label="赠送" value="gift" />
          </el-select>
        </el-form-item>
        <el-form-item label="审核状态">
          <el-select v-model="searchForm.status" placeholder="请选择状态" clearable>
            <el-option label="待审核" value="pending" />
            <el-option label="已通过" value="approved" />
            <el-option label="已拒绝" value="rejected" />
            <el-option label="处理中" value="processing" />
          </el-select>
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
          <el-button type="success" @click="handleBatchApprove" :disabled="!selectedRecords.length">
            ✅ 批量通过
          </el-button>
          <el-button type="warning" @click="handleExport">📊 导出数据</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 余额记录表格 -->
    <el-card class="table-card">
      <div class="table-header">
        <h3>余额变动记录</h3>
        <div class="table-actions">
          <el-button type="primary" @click="showFrontendPreview = true">
            📱 前台页面预览
          </el-button>
          <el-button @click="handleRefresh">🔄 刷新</el-button>
        </div>
      </div>

      <el-table
        :data="balanceRecords"
        style="width: 100%"
        v-loading="loading"
        @selection-change="handleSelectionChange"
        row-key="id"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="记录ID" width="120" />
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
        <el-table-column label="交易类型" width="120">
          <template #default="scope">
            <el-tag :type="getTypeTagType(scope.row.type)">
              {{ getTypeLabel(scope.row.type) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="金额" width="120">
          <template #default="scope">
            <span :class="getAmountClass(scope.row.type)">
              {{ scope.row.type === 'withdraw' || scope.row.type === 'consume' ? '-' : '+' }}¥{{ scope.row.amount.toFixed(2) }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="beforeBalance" label="变动前余额" width="120">
          <template #default="scope">
            ¥{{ scope.row.beforeBalance.toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column prop="afterBalance" label="变动后余额" width="120">
          <template #default="scope">
            ¥{{ scope.row.afterBalance.toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column label="审核状态" width="120">
          <template #default="scope">
            <el-tag :type="getStatusTagType(scope.row.status)">
              {{ getStatusLabel(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="remark" label="备注" width="200" show-overflow-tooltip />
        <el-table-column prop="createTime" label="创建时间" width="160" />
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="scope">
            <el-button
              v-if="scope.row.status === 'pending'"
              type="success"
              size="small"
              @click="handleApprove(scope.row)"
            >
              ✅ 通过
            </el-button>
            <el-button
              v-if="scope.row.status === 'pending'"
              type="danger"
              size="small"
              @click="handleReject(scope.row)"
            >
              ❌ 拒绝
            </el-button>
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
      title="📱 前台余额详情页面预览"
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
              <span class="title">余额明细</span>
              <span class="more-btn">⋯</span>
            </div>
          </div>

          <div class="phone-content">
            <!-- 余额显示 -->
            <div class="balance-display">
              <div class="balance-title">当前余额(元)</div>
              <div class="balance-amount">1,688.50</div>
              <div class="balance-actions">
                <button class="action-btn recharge">充值</button>
                <button class="action-btn withdraw">提现</button>
              </div>
            </div>

            <!-- 筛选选项 -->
            <div class="filter-tabs">
              <div class="tab active">全部</div>
              <div class="tab">收入</div>
              <div class="tab">支出</div>
            </div>

            <!-- 交易记录列表 -->
            <div class="transaction-list">
              <div class="transaction-item">
                <div class="transaction-icon">🛒</div>
                <div class="transaction-info">
                  <div class="transaction-title">购买商品</div>
                  <div class="transaction-time">2024-01-15 14:30</div>
                </div>
                <div class="transaction-amount expense">-￥89.90</div>
              </div>

              <div class="transaction-item">
                <div class="transaction-icon">💳</div>
                <div class="transaction-info">
                  <div class="transaction-title">余额充值</div>
                  <div class="transaction-time">2024-01-15 10:15</div>
                </div>
                <div class="transaction-amount income">+￥200.00</div>
              </div>

              <div class="transaction-item">
                <div class="transaction-icon">🎁</div>
                <div class="transaction-info">
                  <div class="transaction-title">新用户奖励</div>
                  <div class="transaction-time">2024-01-14 16:20</div>
                </div>
                <div class="transaction-amount income">+￥10.00</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </el-dialog>

    <!-- 详情弹窗 -->
    <el-dialog
      v-model="showDetailDialog"
      title="余额记录详情"
      width="600px"
    >
      <div v-if="currentRecord" class="record-detail">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="记录ID">{{ currentRecord.id }}</el-descriptions-item>
          <el-descriptions-item label="用户昵称">{{ currentRecord.user.nickname }}</el-descriptions-item>
          <el-descriptions-item label="交易类型">{{ getTypeLabel(currentRecord.type) }}</el-descriptions-item>
          <el-descriptions-item label="交易金额">¥{{ currentRecord.amount.toFixed(2) }}</el-descriptions-item>
          <el-descriptions-item label="变动前余额">¥{{ currentRecord.beforeBalance.toFixed(2) }}</el-descriptions-item>
          <el-descriptions-item label="变动后余额">¥{{ currentRecord.afterBalance.toFixed(2) }}</el-descriptions-item>
          <el-descriptions-item label="审核状态">{{ getStatusLabel(currentRecord.status) }}</el-descriptions-item>
          <el-descriptions-item label="创建时间">{{ currentRecord.createTime }}</el-descriptions-item>
          <el-descriptions-item label="备注" span="2">{{ currentRecord.remark || '无' }}</el-descriptions-item>
          <el-descriptions-item v-if="currentRecord.auditBy" label="审核人">{{ currentRecord.auditBy }}</el-descriptions-item>
          <el-descriptions-item v-if="currentRecord.auditTime" label="审核时间">{{ currentRecord.auditTime }}</el-descriptions-item>
          <el-descriptions-item v-if="currentRecord.auditRemark" label="审核备注" span="2">{{ currentRecord.auditRemark }}</el-descriptions-item>
        </el-descriptions>
      </div>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="showDetailDialog = false">关闭</el-button>
          <el-button v-if="currentRecord?.status === 'pending'" type="success" @click="handleApprove(currentRecord)">
            ✅ 通过
          </el-button>
          <el-button v-if="currentRecord?.status === 'pending'" type="danger" @click="handleReject(currentRecord)">
            ❌ 拒绝
          </el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 审核弹窗 -->
    <el-dialog
      v-model="showAuditDialog"
      :title="auditAction === 'approve' ? '通过审核' : '拒绝审核'"
      width="500px"
    >
      <el-form :model="auditForm" label-width="80px">
        <el-form-item label="审核备注">
          <el-input
            v-model="auditForm.remark"
            type="textarea"
            :rows="4"
            :placeholder="auditAction === 'approve' ? '请输入通过理由（可选）' : '请输入拒绝理由'"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="showAuditDialog = false">取消</el-button>
          <el-button
            :type="auditAction === 'approve' ? 'success' : 'danger'"
            @click="handleConfirmAudit"
          >
            确认{{ auditAction === 'approve' ? '通过' : '拒绝' }}
          </el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

// 响应式数据
const loading = ref(false)
const showFrontendPreview = ref(false)
const showDetailDialog = ref(false)
const showAuditDialog = ref(false)
const currentRecord = ref(null)
const selectedRecords = ref([])
const auditAction = ref('approve')

// 统计数据
const balanceStats = ref({
  pendingRecharge: 15,
  pendingWithdraw: 8,
  todayAmount: 156780.50,
  totalTransactions: 234
})

// 搜索表单
const searchForm = reactive({
  userId: '',
  type: '',
  status: '',
  dateRange: null
})

// 审核表单
const auditForm = reactive({
  remark: ''
})

// 分页配置
const pagination = reactive({
  page: 1,
  size: 20,
  total: 0
})

// 模拟余额记录数据
const balanceRecords = ref([
  {
    id: 'BR001',
    user: {
      id: 'u001',
      nickname: '张小明',
      avatar: 'https://via.placeholder.com/40'
    },
    type: 'recharge',
    amount: 200.00,
    beforeBalance: 1488.50,
    afterBalance: 1688.50,
    status: 'approved',
    remark: '支付宝充值',
    createTime: '2024-01-15 10:15:30',
    auditBy: '管理员A',
    auditTime: '2024-01-15 10:16:20',
    auditRemark: '充值凭证有效'
  },
  {
    id: 'BR002',
    user: {
      id: 'u002',
      nickname: '李小红',
      avatar: 'https://via.placeholder.com/40'
    },
    type: 'withdraw',
    amount: 500.00,
    beforeBalance: 1200.00,
    afterBalance: 700.00,
    status: 'pending',
    remark: '提现到银行卡',
    createTime: '2024-01-15 14:20:15'
  },
  {
    id: 'BR003',
    user: {
      id: 'u001',
      nickname: '张小明',
      avatar: 'https://via.placeholder.com/40'
    },
    type: 'consume',
    amount: 89.90,
    beforeBalance: 1688.50,
    afterBalance: 1598.60,
    status: 'approved',
    remark: '购买商品订单支付',
    createTime: '2024-01-15 14:30:45',
    auditBy: '系统自动',
    auditTime: '2024-01-15 14:30:45'
  },
  {
    id: 'BR004',
    user: {
      id: 'u003',
      nickname: '王大力',
      avatar: 'https://via.placeholder.com/40'
    },
    type: 'gift',
    amount: 10.00,
    beforeBalance: 0.00,
    afterBalance: 10.00,
    status: 'approved',
    remark: '新用户注册奖励',
    createTime: '2024-01-14 16:20:30',
    auditBy: '系统自动',
    auditTime: '2024-01-14 16:20:30'
  },
  {
    id: 'BR005',
    user: {
      id: 'u004',
      nickname: '赵小美',
      avatar: 'https://via.placeholder.com/40'
    },
    type: 'refund',
    amount: 156.80,
    beforeBalance: 450.20,
    afterBalance: 607.00,
    status: 'processing',
    remark: '订单退款',
    createTime: '2024-01-15 16:45:20'
  }
])

// 计算属性
const filteredRecords = computed(() => {
  let records = balanceRecords.value

  if (searchForm.userId) {
    records = records.filter(record =>
      record.user.id.includes(searchForm.userId) ||
      record.user.nickname.includes(searchForm.userId)
    )
  }

  if (searchForm.type) {
    records = records.filter(record => record.type === searchForm.type)
  }

  if (searchForm.status) {
    records = records.filter(record => record.status === searchForm.status)
  }

  return records
})

// 方法定义
const getTypeLabel = (type) => {
  const labels = {
    recharge: '充值',
    withdraw: '提现',
    consume: '消费',
    refund: '退款',
    gift: '赠送'
  }
  return labels[type] || type
}

const getTypeTagType = (type) => {
  const types = {
    recharge: 'success',
    withdraw: 'warning',
    consume: 'danger',
    refund: 'info',
    gift: 'success'
  }
  return types[type] || 'info'
}

const getStatusLabel = (status) => {
  const labels = {
    pending: '待审核',
    approved: '已通过',
    rejected: '已拒绝',
    processing: '处理中'
  }
  return labels[status] || status
}

const getStatusTagType = (status) => {
  const types = {
    pending: 'warning',
    approved: 'success',
    rejected: 'danger',
    processing: 'info'
  }
  return types[status] || 'info'
}

const getAmountClass = (type) => {
  return type === 'withdraw' || type === 'consume' ? 'amount-negative' : 'amount-positive'
}

const handleSearch = () => {
  pagination.page = 1
  loadBalanceRecords()
}

const handleReset = () => {
  Object.assign(searchForm, {
    userId: '',
    type: '',
    status: '',
    dateRange: null
  })
  pagination.page = 1
  loadBalanceRecords()
}

const handleRefresh = () => {
  loadBalanceRecords()
  ElMessage.success('数据已刷新')
}

const handleSelectionChange = (selection) => {
  selectedRecords.value = selection
}

const handleBatchApprove = async () => {
  const pendingRecords = selectedRecords.value.filter(record => record.status === 'pending')

  if (pendingRecords.length === 0) {
    ElMessage.warning('请选择待审核的记录')
    return
  }

  try {
    await ElMessageBox.confirm(`确定要批量通过这 ${pendingRecords.length} 条记录吗？`, '批量审核', {
      type: 'warning'
    })

    // 模拟批量审核API调用
    pendingRecords.forEach(record => {
      record.status = 'approved'
      record.auditBy = '管理员'
      record.auditTime = new Date().toLocaleString()
      record.auditRemark = '批量审核通过'
    })

    ElMessage.success(`已成功通过 ${pendingRecords.length} 条记录`)
    selectedRecords.value = []
  } catch (error) {
    console.log('取消批量审核')
  }
}

const handleApprove = (record) => {
  currentRecord.value = record
  auditAction.value = 'approve'
  auditForm.remark = ''
  showAuditDialog.value = true
}

const handleReject = (record) => {
  currentRecord.value = record
  auditAction.value = 'reject'
  auditForm.remark = ''
  showAuditDialog.value = true
}

const handleConfirmAudit = () => {
  if (auditAction.value === 'reject' && !auditForm.remark.trim()) {
    ElMessage.warning('拒绝审核必须填写理由')
    return
  }

  // 模拟审核API调用
  currentRecord.value.status = auditAction.value === 'approve' ? 'approved' : 'rejected'
  currentRecord.value.auditBy = '管理员'
  currentRecord.value.auditTime = new Date().toLocaleString()
  currentRecord.value.auditRemark = auditForm.remark

  ElMessage.success(`${auditAction.value === 'approve' ? '通过' : '拒绝'}审核成功`)
  showAuditDialog.value = false
  showDetailDialog.value = false
}

const handleViewDetail = (record) => {
  currentRecord.value = record
  showDetailDialog.value = true
}

const handleExport = () => {
  ElMessage.success('导出功能开发中...')
}

const handleSizeChange = (size) => {
  pagination.size = size
  loadBalanceRecords()
}

const handleCurrentChange = (page) => {
  pagination.page = page
  loadBalanceRecords()
}

const loadBalanceRecords = () => {
  loading.value = true

  // 模拟API加载
  setTimeout(() => {
    pagination.total = filteredRecords.value.length
    loading.value = false
  }, 500)
}

// 生命周期
onMounted(() => {
  loadBalanceRecords()
})
</script>

<style scoped>
.balance-audit-management {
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

.search-card {
  margin-bottom: 20px;
}

.search-form {
  margin: 0;
}

.table-card {
  margin-bottom: 20px;
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.table-header h3 {
  margin: 0;
  font-size: 16px;
  color: #303133;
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
}

.balance-display {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 24px 16px;
  text-align: center;
}

.balance-title {
  font-size: 14px;
  opacity: 0.9;
  margin-bottom: 8px;
}

.balance-amount {
  font-size: 36px;
  font-weight: bold;
  margin-bottom: 20px;
}

.balance-actions {
  display: flex;
  gap: 16px;
  justify-content: center;
}

.action-btn {
  background: rgba(255, 255, 255, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.3);
  color: white;
  padding: 8px 20px;
  border-radius: 20px;
  font-size: 14px;
}

.filter-tabs {
  display: flex;
  background: white;
  padding: 0 16px;
}

.tab {
  flex: 1;
  text-align: center;
  padding: 12px;
  font-size: 14px;
  border-bottom: 2px solid transparent;
}

.tab.active {
  color: #409eff;
  border-bottom-color: #409eff;
}

.transaction-list {
  padding: 0 16px;
}

.transaction-item {
  display: flex;
  align-items: center;
  background: white;
  padding: 16px;
  margin-bottom: 8px;
  border-radius: 8px;
}

.transaction-icon {
  font-size: 20px;
  margin-right: 12px;
}

.transaction-info {
  flex: 1;
}

.transaction-title {
  font-size: 14px;
  color: #303133;
  margin-bottom: 4px;
}

.transaction-time {
  font-size: 12px;
  color: #909399;
}

.transaction-amount {
  font-size: 16px;
  font-weight: 500;
}

.transaction-amount.income {
  color: #67c23a;
}

.transaction-amount.expense {
  color: #f56c6c;
}

.record-detail {
  margin: 20px 0;
}
</style>