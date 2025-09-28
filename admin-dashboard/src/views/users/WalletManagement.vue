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

    <!-- 批量操作对话框 -->
    <el-dialog
      v-model="showBatchDialog"
      title="钱包批量操作"
      width="600px"
      :close-on-click-modal="false"
    >
      <div class="batch-operation-form">
        <el-form label-width="120px">
          <el-form-item label="操作类型">
            <el-select v-model="batchAction" placeholder="选择批量操作类型" style="width: 100%">
              <el-option label="批量充值" value="recharge" />
              <el-option label="批量扣减" value="deduct" />
              <el-option label="冻结全部余额" value="freeze_all" />
              <el-option label="解冻全部余额" value="unfreeze_all" />
              <el-option label="重置钱包" value="reset_wallet" />
            </el-select>
          </el-form-item>

          <el-form-item
            v-if="['recharge', 'deduct'].includes(batchAction)"
            label="操作金额"
          >
            <el-input-number
              v-model="batchAmount"
              :min="0"
              :precision="2"
              placeholder="请输入操作金额"
              style="width: 100%"
            >
              <template #prefix>¥</template>
            </el-input-number>
          </el-form-item>

          <el-form-item label="操作原因">
            <el-input
              v-model="batchReason"
              type="textarea"
              :rows="3"
              placeholder="请详细说明批量操作的原因，此信息将记录在系统日志中"
            />
          </el-form-item>

          <div class="selected-users-info">
            <el-alert
              :title="`将对 ${selectedUsers.length} 个用户执行批量操作`"
              type="warning"
              :description="getActionDescription()"
              show-icon
              :closable="false"
            />
            <div class="users-preview">
              <span v-for="user in selectedUsers.slice(0, 5)" :key="user.id" class="user-tag">
                {{ user.nickname }}
              </span>
              <span v-if="selectedUsers.length > 5" class="more-users">
                等{{ selectedUsers.length }}个用户...
              </span>
            </div>
          </div>
        </el-form>
      </div>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="showBatchDialog = false">取消</el-button>
          <el-button
            type="primary"
            @click="executeBatchOperation"
            :loading="batchProcessing"
            :disabled="!batchAction || !batchReason.trim()"
          >
            执行批量操作
          </el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 钱包详情对话框 -->
    <el-dialog
      v-model="showWalletDetailDialog"
      title="钱包详情"
      width="900px"
      :close-on-click-modal="false"
    >
      <div v-if="selectedWalletUser" class="wallet-detail-content">
        <!-- 用户基本信息 -->
        <div class="user-basic-info">
          <div class="user-avatar-large">
            <img v-if="selectedWalletUser.avatar" :src="selectedWalletUser.avatar" :alt="selectedWalletUser.nickname" />
            <div v-else class="default-avatar-large">{{ selectedWalletUser.nickname?.charAt(0) || 'U' }}</div>
          </div>
          <div class="user-info-detail">
            <h3>{{ selectedWalletUser.nickname }}</h3>
            <p>手机号：{{ selectedWalletUser.phone || '未绑定' }}</p>
            <p>用户ID：{{ selectedWalletUser.id }}</p>
          </div>
        </div>

        <!-- 钱包概览 -->
        <div class="wallet-overview-detail">
          <el-row :gutter="20">
            <el-col :span="6">
              <div class="detail-stat-card">
                <div class="stat-value balance">¥{{ formatCurrency(selectedWalletUser.walletInfo.balance) }}</div>
                <div class="stat-label">当前余额</div>
              </div>
            </el-col>
            <el-col :span="6">
              <div class="detail-stat-card">
                <div class="stat-value frozen">¥{{ formatCurrency(selectedWalletUser.walletInfo.frozenAmount || 0) }}</div>
                <div class="stat-label">冻结金额</div>
              </div>
            </el-col>
            <el-col :span="6">
              <div class="detail-stat-card">
                <div class="stat-value income">¥{{ formatCurrency(selectedWalletUser.walletInfo.totalIncome || 0) }}</div>
                <div class="stat-label">累计收入</div>
              </div>
            </el-col>
            <el-col :span="6">
              <div class="detail-stat-card">
                <div class="stat-value expense">¥{{ formatCurrency(selectedWalletUser.walletInfo.totalExpense || 0) }}</div>
                <div class="stat-label">累计支出</div>
              </div>
            </el-col>
          </el-row>
        </div>

        <!-- 交易记录 -->
        <div class="transaction-history">
          <h4>最近交易记录</h4>
          <el-table
            :data="selectedWalletUser.walletInfo.recentTransactions || []"
            size="small"
            style="width: 100%"
          >
            <el-table-column prop="id" label="交易ID" width="100" />
            <el-table-column label="交易类型" width="100">
              <template #default="{ row }">
                <el-tag :type="getTransactionTypeColor(row.type)" size="small">
                  {{ getTransactionTypeText(row.type) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="金额" width="120">
              <template #default="{ row }">
                <span :class="row.amount > 0 ? 'amount-positive' : 'amount-negative'">
                  {{ row.amount > 0 ? '+' : '' }}¥{{ Math.abs(row.amount) }}
                </span>
              </template>
            </el-table-column>
            <el-table-column prop="description" label="描述" />
            <el-table-column prop="time" label="交易时间" width="160" />
            <el-table-column label="状态" width="80">
              <template #default="{ row }">
                <el-tag :type="row.status === 'completed' ? 'success' : 'warning'" size="small">
                  {{ row.status === 'completed' ? '完成' : '处理中' }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
        </div>

        <!-- 银行卡信息 -->
        <div class="bank-cards-info">
          <h4>绑定银行卡</h4>
          <div v-if="selectedWalletUser.walletInfo.bankCards?.length > 0" class="bank-cards-list">
            <div v-for="card in selectedWalletUser.walletInfo.bankCards" :key="card.id" class="bank-card-item">
              <div class="card-info">
                <div class="bank-name">{{ card.bankName }}</div>
                <div class="card-number">{{ card.cardNumber }}</div>
                <div class="card-type">{{ card.cardType }}</div>
              </div>
              <div class="card-status">
                <el-tag v-if="card.isDefault" type="primary" size="small">默认</el-tag>
                <el-tag type="success" size="small">已验证</el-tag>
              </div>
            </div>
          </div>
          <div v-else class="no-bank-cards">
            <el-empty description="暂无绑定银行卡" :image-size="80" />
          </div>
        </div>

        <!-- 安全信息 -->
        <div class="security-info">
          <h4>账户安全</h4>
          <el-descriptions :column="2" border>
            <el-descriptions-item label="支付密码">
              <el-tag :type="selectedWalletUser.walletInfo.accountSecurity?.paymentPassword ? 'success' : 'danger'">
                {{ selectedWalletUser.walletInfo.accountSecurity?.paymentPassword ? '已设置' : '未设置' }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="实名认证">
              <el-tag :type="selectedWalletUser.walletInfo.accountSecurity?.realNameAuth ? 'success' : 'warning'">
                {{ selectedWalletUser.walletInfo.accountSecurity?.realNameAuth ? '已认证' : '未认证' }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="银行卡验证">
              <el-tag :type="selectedWalletUser.walletInfo.accountSecurity?.bankCardVerified ? 'success' : 'info'">
                {{ selectedWalletUser.walletInfo.accountSecurity?.bankCardVerified ? '已验证' : '未验证' }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="风险等级">
              <el-tag :type="selectedWalletUser.walletInfo.walletSettings?.riskLevel === 'low' ? 'success' : 'warning'">
                {{ selectedWalletUser.walletInfo.walletSettings?.riskLevel === 'low' ? '低风险' : '中风险' }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="最近登录">{{ selectedWalletUser.walletInfo.accountSecurity?.lastLoginTime }}</el-descriptions-item>
            <el-descriptions-item label="登录IP">{{ selectedWalletUser.walletInfo.accountSecurity?.loginIP }}</el-descriptions-item>
          </el-descriptions>
        </div>
      </div>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="showWalletDetailDialog = false">关闭</el-button>
          <el-button type="primary" @click="handleWalletAction(`recharge_${selectedWalletUser.id}`)">充值</el-button>
          <el-button type="warning" @click="handleWalletAction(`freeze_${selectedWalletUser.id}`)">冻结</el-button>
        </div>
      </template>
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
    console.log('🏦 开始生成钱包报表...')

    // 准备导出数据
    const exportData = []
    const users = walletUsers.value

    // 添加表头
    exportData.push([
      '用户ID', '用户昵称', '手机号', '钱包余额', '冻结金额',
      '累计充值', '累计支出', '银行卡数量', '最近交易时间', '用户状态'
    ])

    // 添加用户数据
    users.forEach(user => {
      exportData.push([
        user.id,
        user.nickname,
        user.phone || '未绑定',
        user.walletInfo.balance,
        user.walletInfo.frozenAmount || 0,
        user.walletInfo.totalIncome || 0,
        user.walletInfo.totalExpense || 0,
        user.walletInfo.bankCards?.length || 0,
        user.walletInfo.lastTransactionTime || '无交易记录',
        getBalanceStatusText(user.walletInfo.balance)
      ])
    })

    // 转换为CSV格式
    const csvContent = exportData.map(row => {
      return row.map(field => {
        // 处理包含逗号的字段
        if (typeof field === 'string' && field.includes(',')) {
          return `"${field}"`
        }
        return field
      }).join(',')
    }).join('\n')

    // 创建下载链接
    const BOM = '\uFEFF' // UTF-8 BOM，确保中文正确显示
    const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')

    // 生成文件名
    const now = new Date()
    const fileName = `钱包管理报表_${now.getFullYear()}${(now.getMonth() + 1).toString().padStart(2, '0')}${now.getDate().toString().padStart(2, '0')}_${now.getHours().toString().padStart(2, '0')}${now.getMinutes().toString().padStart(2, '0')}.csv`

    link.href = url
    link.download = fileName
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)

    console.log('📊 钱包报表导出完成:', {
      用户数量: users.length,
      总余额: formatCurrency(walletStats.value.totalBalance),
      文件名: fileName
    })

    ElMessage.success(`钱包报表导出成功：${fileName}`)

  } catch (error) {
    console.error('导出钱包报表失败:', error)
    ElMessage.error('导出钱包报表失败，请重试')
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
  viewWalletDetailEnhanced(user)
}

// 获取操作描述
const getActionDescription = () => {
  switch (batchAction.value) {
    case 'recharge':
      return `每个用户将充值 ¥${batchAmount.value || 0}，资金将立即到账`
    case 'deduct':
      return `每个用户将扣减 ¥${batchAmount.value || 0}，余额不足的用户将跳过`
    case 'freeze_all':
      return '所有用户的余额将被冻结，用户无法使用被冻结的资金'
    case 'unfreeze_all':
      return '所有用户的冻结资金将被解冻，用户可以正常使用'
    case 'reset_wallet':
      return '所有用户的钱包将被重置，余额和冻结金额都将清零'
    default:
      return '请选择操作类型以查看具体描述'
  }
}

// 获取交易类型颜色
const getTransactionTypeColor = (type) => {
  const colors = {
    recharge: 'success',
    expense: 'danger',
    withdraw: 'warning',
    refund: 'info'
  }
  return colors[type] || 'info'
}

// 获取交易类型文本
const getTransactionTypeText = (type) => {
  const texts = {
    recharge: '充值',
    expense: '支出',
    withdraw: '提现',
    refund: '退款'
  }
  return texts[type] || type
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

// 批量操作相关变量
const showBatchDialog = ref(false)
const batchAction = ref('')
const batchAmount = ref('')
const batchReason = ref('')
const batchProcessing = ref(false)

const showBulkOperationDialog = () => {
  if (selectedUsers.value.length === 0) {
    ElMessage.warning('请先选择用户')
    return
  }
  showBatchDialog.value = true
  console.log('💰 打开批量操作对话框，已选择用户:', selectedUsers.value.length, '个')
}

// 执行批量操作
const executeBatchOperation = async () => {
  if (!batchAction.value) {
    ElMessage.warning('请选择操作类型')
    return
  }

  if (['recharge', 'deduct'].includes(batchAction.value) && (!batchAmount.value || batchAmount.value <= 0)) {
    ElMessage.warning('请输入有效的操作金额')
    return
  }

  if (!batchReason.value.trim()) {
    ElMessage.warning('请填写操作原因')
    return
  }

  batchProcessing.value = true
  try {
    console.log('🔄 开始批量操作:', {
      操作类型: batchAction.value,
      影响用户: selectedUsers.value.length,
      操作金额: batchAmount.value,
      操作原因: batchReason.value
    })

    const userIds = selectedUsers.value.map(u => u.id)
    let processedCount = 0
    let errorCount = 0

    // 模拟批量处理
    await new Promise(resolve => setTimeout(resolve, 800))

    // 执行批量操作
    for (const userId of userIds) {
      const userIndex = walletUsers.value.findIndex(u => u.id === userId)
      if (userIndex === -1) {
        errorCount++
        continue
      }

      const user = walletUsers.value[userIndex]
      let updated = false

      try {
        switch (batchAction.value) {
          case 'recharge':
            // 批量充值
            user.walletInfo.balance += parseFloat(batchAmount.value)
            user.walletInfo.totalIncome += parseFloat(batchAmount.value)
            updated = true
            break

          case 'deduct':
            // 批量扣减
            const deductAmount = parseFloat(batchAmount.value)
            if (user.walletInfo.balance >= deductAmount) {
              user.walletInfo.balance -= deductAmount
              user.walletInfo.totalExpense += deductAmount
              updated = true
            } else {
              errorCount++
              console.warn(`用户 ${user.nickname} 余额不足，跳过扣减`)
            }
            break

          case 'freeze_all':
            // 批量冻结全部余额
            if (user.walletInfo.balance > 0) {
              user.walletInfo.frozenAmount = (user.walletInfo.frozenAmount || 0) + user.walletInfo.balance
              user.walletInfo.balance = 0
              updated = true
            }
            break

          case 'unfreeze_all':
            // 批量解冻全部金额
            if (user.walletInfo.frozenAmount > 0) {
              user.walletInfo.balance += user.walletInfo.frozenAmount
              user.walletInfo.frozenAmount = 0
              updated = true
            }
            break

          case 'reset_wallet':
            // 批量重置钱包
            user.walletInfo.balance = 0
            user.walletInfo.frozenAmount = 0
            updated = true
            break
        }

        if (updated) {
          // 更新最近交易时间
          user.walletInfo.lastTransactionTime = new Date().toISOString().replace('T', ' ').slice(0, 19)
          processedCount++
        }
      } catch (error) {
        console.error(`处理用户 ${user.nickname} 时出错:`, error)
        errorCount++
      }
    }

    // 更新统计数据
    await updateWalletStats()

    const resultMessage = `批量操作完成！成功处理 ${processedCount} 个用户`
    if (errorCount > 0) {
      ElMessage.warning(`${resultMessage}，${errorCount} 个用户操作失败`)
    } else {
      ElMessage.success(resultMessage)
    }

    console.log('✅ 批量操作完成:', {
      成功处理: processedCount,
      失败数量: errorCount,
      操作详情: {
        类型: batchAction.value,
        金额: batchAmount.value,
        原因: batchReason.value
      }
    })

    // 清理状态
    showBatchDialog.value = false
    selectedUsers.value = []
    batchAction.value = ''
    batchAmount.value = ''
    batchReason.value = ''

    // 刷新数据
    await loadWalletUsers()

  } catch (error) {
    console.error('批量操作失败:', error)
    ElMessage.error('批量操作失败，请重试')
  } finally {
    batchProcessing.value = false
  }
}

// 更新钱包统计数据
const updateWalletStats = async () => {
  try {
    const users = walletUsers.value

    walletStats.value = {
      totalBalance: users.reduce((sum, user) => sum + (user.walletInfo.balance || 0), 0),
      frozenAmount: users.reduce((sum, user) => sum + (user.walletInfo.frozenAmount || 0), 0),
      todayIncome: walletStats.value.todayIncome, // 保持今日流入数据
      todayWithdraw: walletStats.value.todayWithdraw, // 保持今日提现数据
      withdrawPendingCount: walletStats.value.withdrawPendingCount,
      frozenCount: users.filter(user => (user.walletInfo.frozenAmount || 0) > 0).length,
      activeUsers: users.filter(user => (user.walletInfo.balance || 0) > 0).length,
      newWalletUsers: walletStats.value.newWalletUsers // 保持今日新增数据
    }

    console.log('📊 钱包统计数据已更新:', walletStats.value)
  } catch (error) {
    console.error('更新统计数据失败:', error)
  }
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

// 钱包详情查看增强
const viewWalletDetailEnhanced = async (user) => {
  console.log('🔍 查看用户钱包详情:', user.nickname)

  // 模拟加载详细数据
  const detailedWalletInfo = {
    ...user.walletInfo,
    // 扩展详细信息
    recentTransactions: [
      {
        id: 'tx001',
        type: 'recharge',
        amount: 500.00,
        time: '2023-12-25 16:30:00',
        description: '微信支付充值',
        status: 'completed'
      },
      {
        id: 'tx002',
        type: 'expense',
        amount: -128.50,
        time: '2023-12-24 20:15:00',
        description: '购买商品支付',
        status: 'completed'
      },
      {
        id: 'tx003',
        type: 'withdraw',
        amount: -200.00,
        time: '2023-12-23 14:20:00',
        description: '提现到银行卡',
        status: 'pending'
      }
    ],
    walletSettings: {
      withdrawLimit: 5000,
      dailyWithdrawLimit: 1000,
      isWithdrawEnabled: true,
      isRechargeEnabled: true,
      riskLevel: 'low'
    },
    accountSecurity: {
      paymentPassword: true,
      realNameAuth: true,
      bankCardVerified: user.walletInfo.bankCards?.length > 0,
      lastLoginTime: '2023-12-25 18:45:00',
      loginIP: '192.168.1.***'
    }
  }

  selectedWalletUser.value = {
    ...user,
    walletInfo: detailedWalletInfo
  }

  showWalletDetailDialog.value = true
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

/* 批量操作样式 */
.batch-operation-form {
  padding: 20px 0;
}

.selected-users-info {
  margin-top: 20px;
  padding: 15px;
  background: #f8f9fa;
  border-radius: 6px;
  border-left: 4px solid #409EFF;
}

.users-preview {
  margin-top: 10px;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.user-tag {
  background: #409EFF;
  color: white;
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 12px;
}

.more-users {
  color: #909399;
  font-size: 12px;
  font-style: italic;
}

/* 钱包详情样式 */
.wallet-detail-content {
  max-height: 70vh;
  overflow-y: auto;
  padding-right: 10px;
}

.user-basic-info {
  display: flex;
  align-items: center;
  gap: 20px;
  margin-bottom: 20px;
  padding: 20px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 8px;
  color: white;
}

.user-avatar-large {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.2);
  border: 3px solid rgba(255, 255, 255, 0.3);
}

.user-avatar-large img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.default-avatar-large {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32px;
  color: white;
  font-weight: bold;
}

.user-info-detail h3 {
  margin: 0 0 8px 0;
  font-size: 24px;
  font-weight: 600;
}

.user-info-detail p {
  margin: 4px 0;
  opacity: 0.9;
  font-size: 14px;
}

.wallet-overview-detail {
  margin-bottom: 30px;
}

.detail-stat-card {
  text-align: center;
  padding: 20px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  border-left: 4px solid #409EFF;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  margin-bottom: 8px;
  line-height: 1;
}

.stat-value.balance { color: #67C23A; }
.stat-value.frozen { color: #F56C6C; }
.stat-value.income { color: #409EFF; }
.stat-value.expense { color: #E6A23C; }

.stat-label {
  font-size: 14px;
  color: #606266;
}

.transaction-history,
.bank-cards-info,
.security-info {
  margin-bottom: 30px;
}

.transaction-history h4,
.bank-cards-info h4,
.security-info h4 {
  margin: 0 0 15px 0;
  color: #303133;
  font-size: 18px;
  font-weight: 600;
  border-bottom: 2px solid #409EFF;
  padding-bottom: 8px;
}

.amount-positive {
  color: #67C23A;
  font-weight: 600;
}

.amount-negative {
  color: #F56C6C;
  font-weight: 600;
}

.bank-cards-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.bank-card-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px;
  background: #f5f7fa;
  border-radius: 8px;
  border-left: 4px solid #409EFF;
}

.card-info .bank-name {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 4px;
}

.card-info .card-number {
  font-size: 14px;
  color: #606266;
  font-family: 'Courier New', monospace;
  margin-bottom: 2px;
}

.card-info .card-type {
  font-size: 12px;
  color: #909399;
}

.card-status {
  display: flex;
  gap: 8px;
}

.no-bank-cards {
  text-align: center;
  padding: 40px;
  background: #f9f9f9;
  border-radius: 8px;
}

.dialog-footer {
  text-align: right;
}

.dialog-footer .el-button {
  margin-left: 10px;
}

/* 增强的表格样式 */
.wallet-list-card .el-table {
  border-radius: 8px;
  overflow: hidden;
}

.wallet-list-card .el-table th {
  background: #f5f7fa;
  color: #303133;
  font-weight: 600;
}

.wallet-list-card .el-table .el-table__row:hover {
  background: #f0f9ff;
}

/* 响应式优化 */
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

  .user-basic-info {
    flex-direction: column;
    text-align: center;
  }

  .wallet-overview-detail .el-col {
    margin-bottom: 16px;
  }

  .bank-card-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .dialog-footer {
    text-align: center;
  }

  .dialog-footer .el-button {
    margin: 5px;
  }
}
</style>