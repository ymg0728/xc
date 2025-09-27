<template>
  <div class="wallet-management">
    <!-- 页面标题和概览 -->
    <div class="page-header">
      <div class="header-content">
        <div class="header-left">
          <h1>💰 用户钱包管理系统</h1>
          <p>基于前台个人中心钱包功能的后台管理系统，实现完整的资金流管理</p>
        </div>
        <div class="header-actions">
          <el-button type="primary" @click="syncWalletData" :loading="syncing">
            <el-icon><Refresh /></el-icon>
            同步钱包数据
          </el-button>
          <el-button @click="exportWalletReport" :loading="exporting">
            <el-icon><Download /></el-icon>
            导出钱包报表
          </el-button>
          <el-button @click="showBulkOperationDialog">
            <el-icon><Operation /></el-icon>
            批量操作
          </el-button>
        </div>
      </div>
    </div>

    <!-- 钱包数据概览 -->
    <div class="wallet-overview">
      <el-row :gutter="20">
        <el-col :span="6">
          <el-card class="overview-card">
            <div class="overview-content">
              <div class="overview-icon total">💰</div>
              <div class="overview-info">
                <div class="overview-number">¥{{ formatCurrency(walletStats.totalBalance) }}</div>
                <div class="overview-label">平台总余额</div>
                <div class="overview-trend">
                  <span class="trend-up">+{{ formatCurrency(walletStats.todayIncome) }}</span>
                  今日流入
                </div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="overview-card">
            <div class="overview-content">
              <div class="overview-icon frozen">🔒</div>
              <div class="overview-info">
                <div class="overview-number">¥{{ formatCurrency(walletStats.frozenAmount) }}</div>
                <div class="overview-label">冻结金额</div>
                <div class="overview-trend">
                  <span class="trend-neutral">{{ walletStats.frozenCount }}笔</span>
                  冻结订单
                </div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="overview-card">
            <div class="overview-content">
              <div class="overview-icon withdraw">💳</div>
              <div class="overview-info">
                <div class="overview-number">¥{{ formatCurrency(walletStats.todayWithdraw) }}</div>
                <div class="overview-label">今日提现</div>
                <div class="overview-trend">
                  <span class="trend-down">{{ walletStats.withdrawPendingCount }}笔</span>
                  待审核
                </div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="overview-card">
            <div class="overview-content">
              <div class="overview-icon active">👥</div>
              <div class="overview-info">
                <div class="overview-number">{{ walletStats.activeUsers }}</div>
                <div class="overview-label">活跃钱包用户</div>
                <div class="overview-trend">
                  <span class="trend-up">+{{ walletStats.newWalletUsers }}</span>
                  今日新增
                </div>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 功能标签页 -->
    <div class="function-tabs">
      <el-tabs v-model="activeTab" @tab-change="handleTabChange">
        <el-tab-pane label="💰 余额管理" name="balance">
          <!-- 余额管理内容 -->
          <div class="balance-management">
            <!-- 搜索和筛选 -->
            <el-card class="search-card">
              <el-form :model="searchForm" inline>
                <el-form-item label="用户搜索">
                  <el-input
                    v-model="searchForm.userKeyword"
                    placeholder="搜索用户昵称、手机号、ID"
                    clearable
                    style="width: 250px"
                  >
                    <template #prefix>
                      <el-icon><Search /></el-icon>
                    </template>
                  </el-input>
                </el-form-item>
                <el-form-item label="余额范围">
                  <el-input
                    v-model="searchForm.minBalance"
                    placeholder="最小余额"
                    type="number"
                    style="width: 120px"
                  />
                  <span style="margin: 0 8px">-</span>
                  <el-input
                    v-model="searchForm.maxBalance"
                    placeholder="最大余额"
                    type="number"
                    style="width: 120px"
                  />
                </el-form-item>
                <el-form-item label="排序方式">
                  <el-select v-model="searchForm.sortBy" style="width: 150px">
                    <el-option label="余额从高到低" value="balance_desc" />
                    <el-option label="余额从低到高" value="balance_asc" />
                    <el-option label="最近充值" value="recharge_time" />
                    <el-option label="最近提现" value="withdraw_time" />
                  </el-select>
                </el-form-item>
                <el-form-item>
                  <el-button type="primary" @click="searchWalletUsers">
                    <el-icon><Search /></el-icon>
                    搜索
                  </el-button>
                  <el-button @click="resetSearch">
                    <el-icon><Refresh /></el-icon>
                    重置
                  </el-button>
                </el-form-item>
              </el-form>
            </el-card>

            <!-- 用户钱包列表 -->
            <el-card class="wallet-list-card">
              <template #header>
                <div class="list-header">
                  <span>用户钱包列表 ({{ walletUsers.length }})</span>
                  <div class="header-actions">
                    <el-button size="small" @click="refreshWalletUsers">
                      <el-icon><Refresh /></el-icon>
                      刷新
                    </el-button>
                  </div>
                </div>
              </template>

              <el-table
                v-loading="loading"
                :data="walletUsers"
                stripe
                style="width: 100%"
                @selection-change="handleSelectionChange"
              >
                <el-table-column type="selection" width="55" />

                <el-table-column label="用户信息" width="250">
                  <template #default="{ row }">
                    <div class="user-info-cell">
                      <div class="user-avatar">
                        <img v-if="row.avatar" :src="row.avatar" :alt="row.nickname" />
                        <div v-else class="default-avatar">{{ row.nickname?.charAt(0) || 'U' }}</div>
                      </div>
                      <div class="user-details">
                        <div class="user-name">{{ row.nickname }}</div>
                        <div class="user-phone">{{ row.phone || '未绑定' }}</div>
                        <div class="user-id">ID: {{ row.id }}</div>
                      </div>
                    </div>
                  </template>
                </el-table-column>

                <el-table-column label="钱包余额" width="150" sortable="custom">
                  <template #default="{ row }">
                    <div class="balance-cell">
                      <div class="balance-amount">¥{{ formatCurrency(row.walletInfo.balance) }}</div>
                      <div class="balance-status" :class="getBalanceStatusClass(row.walletInfo.balance)">
                        {{ getBalanceStatusText(row.walletInfo.balance) }}
                      </div>
                    </div>
                  </template>
                </el-table-column>

                <el-table-column label="冻结金额" width="120">
                  <template #default="{ row }">
                    <div class="frozen-amount">
                      ¥{{ formatCurrency(row.walletInfo.frozenAmount || 0) }}
                    </div>
                  </template>
                </el-table-column>

                <el-table-column label="银行卡" width="120">
                  <template #default="{ row }">
                    <div class="bank-cards">
                      <el-tag v-if="row.walletInfo.bankCards?.length > 0" type="success" size="small">
                        {{ row.walletInfo.bankCards.length }}张已绑定
                      </el-tag>
                      <el-tag v-else type="info" size="small">未绑定</el-tag>
                    </div>
                  </template>
                </el-table-column>

                <el-table-column label="交易统计" width="200">
                  <template #default="{ row }">
                    <div class="transaction-stats">
                      <div class="stat-item">
                        <span class="stat-label">累计充值:</span>
                        <span class="stat-value income">¥{{ formatCurrency(row.walletInfo.totalIncome) }}</span>
                      </div>
                      <div class="stat-item">
                        <span class="stat-label">累计支出:</span>
                        <span class="stat-value expense">¥{{ formatCurrency(row.walletInfo.totalExpense) }}</span>
                      </div>
                    </div>
                  </template>
                </el-table-column>

                <el-table-column label="最近交易" width="160">
                  <template #default="{ row }">
                    <div class="last-transaction">
                      {{ row.walletInfo.lastTransactionTime || '无交易记录' }}
                    </div>
                  </template>
                </el-table-column>

                <el-table-column label="操作" width="200" fixed="right">
                  <template #default="{ row }">
                    <div class="action-buttons">
                      <el-button size="small" @click="viewWalletDetail(row)">
                        <el-icon><View /></el-icon>
                        查看详情
                      </el-button>
                      <el-dropdown @command="handleWalletAction">
                        <el-button size="small">
                          操作<el-icon class="el-icon--right"><arrow-down /></el-icon>
                        </el-button>
                        <template #dropdown>
                          <el-dropdown-menu>
                            <el-dropdown-item :command="`recharge_${row.id}`">
                              <el-icon><Plus /></el-icon>手动充值
                            </el-dropdown-item>
                            <el-dropdown-item :command="`deduct_${row.id}`">
                              <el-icon><Minus /></el-icon>余额扣减
                            </el-dropdown-item>
                            <el-dropdown-item :command="`freeze_${row.id}`">
                              <el-icon><Lock /></el-icon>冻结余额
                            </el-dropdown-item>
                            <el-dropdown-item :command="`records_${row.id}`">
                              <el-icon><Document /></el-icon>交易记录
                            </el-dropdown-item>
                            <el-dropdown-item :command="`cards_${row.id}`">
                              <el-icon><CreditCard /></el-icon>银行卡管理
                            </el-dropdown-item>
                          </el-dropdown-menu>
                        </template>
                      </el-dropdown>
                    </div>
                  </template>
                </el-table-column>
              </el-table>

              <!-- 分页 -->
              <div class="pagination-wrapper">
                <el-pagination
                  v-model:current-page="currentPage"
                  v-model:page-size="pageSize"
                  :total="totalCount"
                  :page-sizes="[10, 20, 50, 100]"
                  layout="total, sizes, prev, pager, next, jumper"
                  @size-change="handleSizeChange"
                  @current-change="handleCurrentChange"
                />
              </div>
            </el-card>
          </div>
        </el-tab-pane>

        <el-tab-pane label="💳 提现审核" name="withdraw">
          <!-- 提现审核内容 -->
          <div class="withdraw-management">
            <WithdrawApproval />
          </div>
        </el-tab-pane>

        <el-tab-pane label="📊 交易记录" name="transactions">
          <!-- 交易记录内容 -->
          <div class="transaction-management">
            <TransactionRecords />
          </div>
        </el-tab-pane>

        <el-tab-pane label="💳 银行卡管理" name="cards">
          <!-- 银行卡管理内容 -->
          <div class="card-management">
            <BankCardManagement />
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>

    <!-- 钱包操作对话框 -->
    <el-dialog
      v-model="showWalletOperationDialog"
      :title="walletOperationTitle"
      width="600px"
    >
      <WalletOperationForm
        v-if="showWalletOperationDialog"
        :operation-type="walletOperationType"
        :user-info="selectedWalletUser"
        @success="handleOperationSuccess"
        @cancel="showWalletOperationDialog = false"
      />
    </el-dialog>

    <!-- 钱包详情对话框 -->
    <el-dialog
      v-model="showWalletDetailDialog"
      title="钱包详情"
      width="800px"
    >
      <WalletDetailView
        v-if="showWalletDetailDialog"
        :user-info="selectedWalletUser"
        @close="showWalletDetailDialog = false"
      />
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Download, Operation, Refresh, Search, View, ArrowDown, Plus, Minus,
  Lock, Document, CreditCard
} from '@element-plus/icons-vue'

// 导入子组件 (暂时注释，稍后创建)
// import WithdrawApproval from './components/WithdrawApproval.vue'
// import TransactionRecords from './components/TransactionRecords.vue'
// import BankCardManagement from './components/BankCardManagement.vue'
// import WalletOperationForm from './components/WalletOperationForm.vue'
// import WalletDetailView from './components/WalletDetailView.vue'

// 响应式数据
const loading = ref(false)
const syncing = ref(false)
const exporting = ref(false)
const activeTab = ref('balance')
const currentPage = ref(1)
const pageSize = ref(20)
const totalCount = ref(0)

// 钱包统计数据
const walletStats = ref({
  totalBalance: 128567.30,
  frozenAmount: 8930.50,
  todayIncome: 12356.80,
  todayWithdraw: 5678.90,
  withdrawPendingCount: 15,
  frozenCount: 8,
  activeUsers: 1256,
  newWalletUsers: 23
})

// 搜索表单
const searchForm = reactive({
  userKeyword: '',
  minBalance: '',
  maxBalance: '',
  sortBy: 'balance_desc'
})

// 用户钱包数据 (基于前台个人中心钱包结构)
const walletUsers = ref([
  {
    id: 'u001',
    nickname: '张小明',
    phone: '138****5678',
    avatar: 'https://picsum.photos/200/200?random=user1',
    walletInfo: {
      balance: 1688.50,
      frozenAmount: 0,
      totalIncome: 2000.00,
      totalExpense: 311.50,
      lastTransactionTime: '2023-12-25 16:30:00',
      bankCards: [
        {
          id: 'card001',
          bankName: '中国工商银行',
          cardNumber: '**** **** **** 1234',
          cardType: '储蓄卡',
          isDefault: true
        }
      ]
    }
  },
  {
    id: 'u002',
    nickname: '李小红',
    phone: '139****6789',
    avatar: 'https://picsum.photos/200/200?random=user2',
    walletInfo: {
      balance: 588.20,
      frozenAmount: 100.00,
      totalIncome: 800.00,
      totalExpense: 211.80,
      lastTransactionTime: '2023-12-24 20:15:00',
      bankCards: []
    }
  },
  {
    id: 'u003',
    nickname: '王大力',
    phone: '137****7890',
    avatar: 'https://picsum.photos/200/200?random=user3',
    walletInfo: {
      balance: 0,
      frozenAmount: 0,
      totalIncome: 0,
      totalExpense: 0,
      lastTransactionTime: null,
      bankCards: []
    }
  }
])

// 钱包操作相关
const showWalletOperationDialog = ref(false)
const showWalletDetailDialog = ref(false)
const walletOperationType = ref('')
const walletOperationTitle = ref('')
const selectedWalletUser = ref(null)
const selectedUsers = ref([])

// 方法
const handleTabChange = (tabName) => {
  activeTab.value = tabName
  loadTabData(tabName)
}

const loadTabData = async (tabName) => {
  loading.value = true
  try {
    switch (tabName) {
      case 'balance':
        await loadWalletUsers()
        break
      case 'withdraw':
        // 加载提现数据
        break
      case 'transactions':
        // 加载交易数据
        break
      case 'cards':
        // 加载银行卡数据
        break
    }
  } catch (error) {
    console.error('加载数据失败:', error)
    ElMessage.error('加载数据失败')
  } finally {
    loading.value = false
  }
}

const loadWalletUsers = async () => {
  // 模拟从API加载钱包用户数据
  await new Promise(resolve => setTimeout(resolve, 500))
  totalCount.value = walletUsers.value.length
}

const syncWalletData = async () => {
  syncing.value = true
  try {
    // 模拟同步钱包数据
    await new Promise(resolve => setTimeout(resolve, 1000))
    await loadWalletUsers()
    ElMessage.success('钱包数据同步成功')
  } catch (error) {
    ElMessage.error('同步失败')
  } finally {
    syncing.value = false
  }
}

const exportWalletReport = async () => {
  exporting.value = true
  try {
    // 模拟导出钱包报表
    await new Promise(resolve => setTimeout(resolve, 1000))
    ElMessage.success('钱包报表导出成功')
  } catch (error) {
    ElMessage.error('导出失败')
  } finally {
    exporting.value = false
  }
}

const searchWalletUsers = () => {
  console.log('搜索钱包用户:', searchForm)
  loadWalletUsers()
}

const resetSearch = () => {
  Object.assign(searchForm, {
    userKeyword: '',
    minBalance: '',
    maxBalance: '',
    sortBy: 'balance_desc'
  })
  searchWalletUsers()
}

const handleSelectionChange = (selection) => {
  selectedUsers.value = selection
}

const viewWalletDetail = (user) => {
  selectedWalletUser.value = user
  showWalletDetailDialog.value = true
}

const handleWalletAction = async (command) => {
  const [action, userId] = command.split('_')
  const user = walletUsers.value.find(u => u.id === userId)

  if (!user) return

  selectedWalletUser.value = user

  switch (action) {
    case 'recharge':
      walletOperationType.value = 'recharge'
      walletOperationTitle.value = `手动充值 - ${user.nickname}`
      showWalletOperationDialog.value = true
      break
    case 'deduct':
      walletOperationType.value = 'deduct'
      walletOperationTitle.value = `余额扣减 - ${user.nickname}`
      showWalletOperationDialog.value = true
      break
    case 'freeze':
      await handleFreezeBalance(user)
      break
    case 'records':
      // 跳转到交易记录页面
      activeTab.value = 'transactions'
      break
    case 'cards':
      // 跳转到银行卡管理
      activeTab.value = 'cards'
      break
  }
}

const handleFreezeBalance = async (user) => {
  try {
    const { value: amount } = await ElMessageBox.prompt(
      `用户当前余额: ¥${user.walletInfo.balance}\n请输入要冻结的金额:`,
      `冻结余额 - ${user.nickname}`,
      {
        confirmButtonText: '确认冻结',
        cancelButtonText: '取消',
        inputType: 'number',
        inputPlaceholder: '请输入冻结金额',
        inputValidator: (value) => {
          if (!value) return '请输入冻结金额'
          const amount = parseFloat(value)
          if (isNaN(amount) || amount <= 0) return '请输入有效金额'
          if (amount > user.walletInfo.balance) return '冻结金额不能超过当前余额'
          return true
        }
      }
    )

    if (value) {
      const amount = parseFloat(value)
      user.walletInfo.balance -= amount
      user.walletInfo.frozenAmount = (user.walletInfo.frozenAmount || 0) + amount
      ElMessage.success(`成功冻结余额 ¥${amount}`)
    }
  } catch {
    ElMessage.info('已取消冻结')
  }
}

const handleOperationSuccess = () => {
  showWalletOperationDialog.value = false
  loadWalletUsers()
  ElMessage.success('操作成功')
}

const refreshWalletUsers = () => {
  loadWalletUsers()
}

const showBulkOperationDialog = () => {
  if (selectedUsers.value.length === 0) {
    ElMessage.warning('请先选择用户')
    return
  }
  ElMessage.info('批量操作功能开发中...')
}

const handleSizeChange = (size) => {
  pageSize.value = size
  currentPage.value = 1
  loadWalletUsers()
}

const handleCurrentChange = (page) => {
  currentPage.value = page
  loadWalletUsers()
}

// 工具函数
const formatCurrency = (amount) => {
  return Number(amount || 0).toLocaleString('zh-CN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })
}

const getBalanceStatusClass = (balance) => {
  if (balance >= 1000) return 'high-balance'
  if (balance >= 100) return 'normal-balance'
  return 'low-balance'
}

const getBalanceStatusText = (balance) => {
  if (balance >= 1000) return '高额用户'
  if (balance >= 100) return '正常用户'
  if (balance > 0) return '低额用户'
  return '零余额'
}

// 生命周期
onMounted(() => {
  loadTabData('balance')
})
</script>

<style scoped>
.wallet-management {
  padding: 20px;
  background: #f5f7fa;
  min-height: 100vh;
}

.page-header {
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  margin-bottom: 20px;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-left h1 {
  margin: 0 0 8px 0;
  color: #303133;
  font-size: 24px;
  font-weight: 600;
}

.header-left p {
  margin: 0;
  color: #606266;
  font-size: 14px;
}

.header-actions {
  display: flex;
  gap: 12px;
}

.wallet-overview {
  margin-bottom: 20px;
}

.overview-card {
  text-align: center;
}

.overview-content {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
}

.overview-icon {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
}

.overview-icon.total { background: rgba(64, 158, 255, 0.1); }
.overview-icon.frozen { background: rgba(144, 147, 153, 0.1); }
.overview-icon.withdraw { background: rgba(230, 162, 60, 0.1); }
.overview-icon.active { background: rgba(103, 194, 58, 0.1); }

.overview-info {
  text-align: left;
}

.overview-number {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
  line-height: 1;
  margin-bottom: 4px;
}

.overview-label {
  font-size: 14px;
  color: #606266;
  margin-bottom: 4px;
}

.overview-trend {
  font-size: 12px;
}

.trend-up { color: #67C23A; }
.trend-down { color: #F56C6C; }
.trend-neutral { color: #909399; }

.function-tabs {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  padding: 0 20px;
}

.search-card {
  margin-bottom: 20px;
}

.wallet-list-card .list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.user-info-cell {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-avatar {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  overflow: hidden;
  background: #F5F7FA;
}

.user-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.default-avatar {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  color: #909399;
  background: #F5F7FA;
}

.user-details {
  flex: 1;
}

.user-name {
  font-size: 16px;
  color: #303133;
  margin-bottom: 4px;
}

.user-phone {
  font-size: 12px;
  color: #606266;
  margin-bottom: 2px;
}

.user-id {
  font-size: 11px;
  color: #909399;
}

.balance-cell {
  text-align: center;
}

.balance-amount {
  font-size: 18px;
  font-weight: bold;
  color: #67C23A;
  margin-bottom: 4px;
}

.balance-status {
  font-size: 11px;
  padding: 2px 6px;
  border-radius: 4px;
}

.balance-status.high-balance {
  background: rgba(103, 194, 58, 0.1);
  color: #67C23A;
}

.balance-status.normal-balance {
  background: rgba(64, 158, 255, 0.1);
  color: #409EFF;
}

.balance-status.low-balance {
  background: rgba(230, 162, 60, 0.1);
  color: #E6A23C;
}

.frozen-amount {
  text-align: center;
  font-size: 14px;
  color: #F56C6C;
  font-weight: 500;
}

.bank-cards {
  text-align: center;
}

.transaction-stats {
  font-size: 12px;
}

.stat-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 4px;
}

.stat-label {
  color: #909399;
}

.stat-value.income {
  color: #67C23A;
  font-weight: 500;
}

.stat-value.expense {
  color: #F56C6C;
  font-weight: 500;
}

.last-transaction {
  text-align: center;
  font-size: 12px;
  color: #606266;
}

.action-buttons {
  display: flex;
  gap: 4px;
  align-items: center;
}

.pagination-wrapper {
  margin-top: 20px;
  text-align: center;
}

@media (max-width: 768px) {
  .page-header {
    padding: 16px;
  }

  .header-content {
    flex-direction: column;
    align-items: stretch;
    gap: 16px;
  }

  .header-actions {
    justify-content: center;
  }

  .overview-content {
    flex-direction: column;
    gap: 12px;
  }

  .overview-info {
    text-align: center;
  }

  .user-info-cell {
    flex-direction: column;
    text-align: center;
  }

  .action-buttons {
    flex-direction: column;
    gap: 4px;
  }
}
</style>