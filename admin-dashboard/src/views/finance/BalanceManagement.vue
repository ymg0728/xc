<template>
  <div class="balance-management">
    <div class="page-header">
      <h1>余额管理</h1>
      <p>管理用户账户余额和余额变动记录</p>
    </div>

    <!-- 余额统计概览 -->
    <div class="balance-stats">
      <el-row :gutter="20">
        <el-col :span="6">
          <el-card class="stat-card">
            <div class="stat-content">
              <div class="stat-icon total">
                <el-icon><Wallet /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-number">¥{{ formatNumber(stats.totalBalance) }}</div>
                <div class="stat-label">平台总余额</div>
                <div class="stat-sub">{{ formatNumber(stats.totalUsers) }}个用户</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stat-card">
            <div class="stat-content">
              <div class="stat-icon active">
                <el-icon><User /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-number">{{ formatNumber(stats.activeUsers) }}</div>
                <div class="stat-label">活跃用户</div>
                <div class="stat-sub">¥{{ formatNumber(stats.avgBalance) }}平均余额</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stat-card">
            <div class="stat-content">
              <div class="stat-icon frozen">
                <el-icon><Lock /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-number">¥{{ formatNumber(stats.frozenBalance) }}</div>
                <div class="stat-label">冻结余额</div>
                <div class="stat-sub">{{ stats.frozenUsers }}个用户</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stat-card">
            <div class="stat-content">
              <div class="stat-icon today">
                <el-icon><TrendCharts /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-number">¥{{ formatNumber(stats.todayChange) }}</div>
                <div class="stat-label">今日变动</div>
                <div class="stat-sub">{{ stats.todayTransactions }}笔交易</div>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 筛选搜索栏 -->
    <el-card class="filter-card">
      <el-form :model="filterForm" inline>
        <el-form-item label="用户状态">
          <el-select v-model="filterForm.userStatus" placeholder="选择状态" clearable>
            <el-option label="正常" value="normal" />
            <el-option label="冻结" value="frozen" />
            <el-option label="限制" value="restricted" />
            <el-option label="注销" value="cancelled" />
          </el-select>
        </el-form-item>
        <el-form-item label="余额范围">
          <el-input-number
            v-model="filterForm.minBalance"
            :min="0"
            :precision="2"
            placeholder="最小余额"
            style="width: 120px; margin-right: 10px;"
          />
          <el-input-number
            v-model="filterForm.maxBalance"
            :min="0"
            :precision="2"
            placeholder="最大余额"
            style="width: 120px;"
          />
        </el-form-item>
        <el-form-item label="注册时间">
          <el-date-picker
            v-model="filterForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
          />
        </el-form-item>
        <el-form-item label="关键词">
          <el-input
            v-model="filterForm.keyword"
            placeholder="搜索用户名、手机号或用户ID"
            clearable
            style="width: 200px;"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="searchUsers">
            <el-icon><Search /></el-icon>
            搜索
          </el-button>
          <el-button @click="resetFilter">重置</el-button>
          <el-button type="success" @click="exportBalance">
            <el-icon><Download /></el-icon>
            导出
          </el-button>
          <el-button type="warning" @click="batchOperation" :disabled="!selectedUsers.length">
            批量操作
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 用户余额列表 -->
    <el-card>
      <template #header>
        <div class="card-header">
          <span>用户余额列表</span>
          <div class="header-controls">
            <el-button type="primary" @click="showBalanceAdjust">
              <el-icon><Edit /></el-icon>
              余额调整
            </el-button>
            <el-button type="warning" @click="showBatchFreeze">
              <el-icon><Lock /></el-icon>
              批量冻结
            </el-button>
          </div>
        </div>
      </template>

      <el-table
        v-loading="loading"
        :data="userBalanceList"
        stripe
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column type="expand" width="30">
          <template #default="{ row }">
            <div class="expand-content">
              <div class="balance-details">
                <h4>余额详情</h4>
                <el-descriptions :column="3" size="small">
                  <el-descriptions-item label="可用余额">¥{{ formatNumber(row.availableBalance) }}</el-descriptions-item>
                  <el-descriptions-item label="冻结余额">¥{{ formatNumber(row.frozenBalance) }}</el-descriptions-item>
                  <el-descriptions-item label="总余额">¥{{ formatNumber(row.totalBalance) }}</el-descriptions-item>
                  <el-descriptions-item label="今日收入">¥{{ formatNumber(row.todayIncome) }}</el-descriptions-item>
                  <el-descriptions-item label="今日支出">¥{{ formatNumber(row.todayExpense) }}</el-descriptions-item>
                  <el-descriptions-item label="净变动">¥{{ formatNumber(row.todayIncome - row.todayExpense) }}</el-descriptions-item>
                </el-descriptions>
              </div>
              <div class="recent-transactions">
                <h4>最近交易 ({{ row.recentTransactions.length }}笔)</h4>
                <el-table :data="row.recentTransactions" size="small" :show-header="false">
                  <el-table-column label="时间" width="140">
                    <template #default="{ row: transaction }">
                      {{ transaction.time }}
                    </template>
                  </el-table-column>
                  <el-table-column label="类型" width="80">
                    <template #default="{ row: transaction }">
                      <el-tag :type="transaction.type === 'income' ? 'success' : 'danger'" size="small">
                        {{ transaction.type === 'income' ? '收入' : '支出' }}
                      </el-tag>
                    </template>
                  </el-table-column>
                  <el-table-column label="金额" width="100">
                    <template #default="{ row: transaction }">
                      <span :class="transaction.type === 'income' ? 'income' : 'expense'">
                        {{ transaction.type === 'income' ? '+' : '-' }}¥{{ formatNumber(transaction.amount) }}
                      </span>
                    </template>
                  </el-table-column>
                  <el-table-column label="描述">
                    <template #default="{ row: transaction }">
                      {{ transaction.description }}
                    </template>
                  </el-table-column>
                </el-table>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="用户信息" width="200">
          <template #default="{ row }">
            <div class="user-info">
              <div class="user-avatar">
                <el-avatar :src="row.avatar" :size="40">{{ row.userName.charAt(0) }}</el-avatar>
              </div>
              <div class="user-details">
                <div class="user-name">{{ row.userName }}</div>
                <div class="user-phone">{{ row.userPhone }}</div>
                <div class="user-id">ID: {{ row.userId }}</div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="账户余额" width="150" align="right">
          <template #default="{ row }">
            <div class="balance-info">
              <div class="total-balance">¥{{ formatNumber(row.totalBalance) }}</div>
              <div class="available-balance">可用: ¥{{ formatNumber(row.availableBalance) }}</div>
              <div class="frozen-balance" v-if="row.frozenBalance > 0">
                冻结: ¥{{ formatNumber(row.frozenBalance) }}
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="今日变动" width="130" align="center">
          <template #default="{ row }">
            <div class="daily-change">
              <div class="income">+¥{{ formatNumber(row.todayIncome) }}</div>
              <div class="expense">-¥{{ formatNumber(row.todayExpense) }}</div>
              <div class="net-change" :class="row.todayIncome - row.todayExpense >= 0 ? 'positive' : 'negative'">
                净额: {{ row.todayIncome - row.todayExpense >= 0 ? '+' : '' }}¥{{ formatNumber(row.todayIncome - row.todayExpense) }}
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="账户状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="getUserStatusStyle(row.status)">
              {{ getUserStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="注册时间" width="160">
          <template #default="{ row }">
            {{ row.registerTime }}
          </template>
        </el-table-column>
        <el-table-column label="最后活跃" width="160">
          <template #default="{ row }">
            {{ row.lastActiveTime }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <div class="action-buttons">
              <el-button type="primary" size="small" @click="viewBalanceDetail(row)">
                查看详情
              </el-button>
              <el-button type="warning" size="small" @click="adjustBalance(row)">
                调整余额
              </el-button>
              <el-button
                v-if="row.status === 'normal'"
                type="danger"
                size="small"
                @click="freezeUser(row)"
              >
                冻结
              </el-button>
              <el-button
                v-if="row.status === 'frozen'"
                type="success"
                size="small"
                @click="unfreezeUser(row)"
              >
                解冻
              </el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="pagination.currentPage"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 余额详情对话框 -->
    <el-dialog
      v-model="detailDialogVisible"
      title="余额详情"
      width="900px"
    >
      <div v-if="selectedUser" class="balance-detail">
        <div class="user-summary">
          <el-avatar :src="selectedUser.avatar" :size="60">{{ selectedUser.userName.charAt(0) }}</el-avatar>
          <div class="summary-info">
            <h3>{{ selectedUser.userName }}</h3>
            <p>手机号：{{ selectedUser.userPhone }}</p>
            <p>用户ID：{{ selectedUser.userId }}</p>
            <p>注册时间：{{ selectedUser.registerTime }}</p>
          </div>
          <div class="balance-summary">
            <div class="balance-item">
              <span class="label">总余额</span>
              <span class="value">¥{{ formatNumber(selectedUser.totalBalance) }}</span>
            </div>
            <div class="balance-item">
              <span class="label">可用余额</span>
              <span class="value">¥{{ formatNumber(selectedUser.availableBalance) }}</span>
            </div>
            <div class="balance-item">
              <span class="label">冻结余额</span>
              <span class="value">¥{{ formatNumber(selectedUser.frozenBalance) }}</span>
            </div>
          </div>
        </div>

        <el-divider />

        <div class="balance-chart">
          <h4>余额变化趋势 (近30天)</h4>
          <div ref="balanceChart" class="chart-container"></div>
        </div>

        <el-divider />

        <div class="transaction-history">
          <h4>交易记录</h4>
          <el-table :data="selectedUser.transactions" stripe max-height="400">
            <el-table-column label="时间" prop="time" width="140" />
            <el-table-column label="类型" width="80">
              <template #default="{ row }">
                <el-tag :type="row.type === 'income' ? 'success' : 'danger'" size="small">
                  {{ row.type === 'income' ? '收入' : '支出' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="金额" width="120" align="right">
              <template #default="{ row }">
                <span :class="row.type === 'income' ? 'income' : 'expense'">
                  {{ row.type === 'income' ? '+' : '-' }}¥{{ formatNumber(row.amount) }}
                </span>
              </template>
            </el-table-column>
            <el-table-column label="余额" width="120" align="right">
              <template #default="{ row }">
                ¥{{ formatNumber(row.balance) }}
              </template>
            </el-table-column>
            <el-table-column label="描述" prop="description" />
            <el-table-column label="交易号" prop="transactionNo" width="140" />
          </el-table>
        </div>
      </div>

      <template #footer>
        <el-button @click="detailDialogVisible = false">关闭</el-button>
        <el-button type="warning" @click="adjustBalance(selectedUser)">调整余额</el-button>
      </template>
    </el-dialog>

    <!-- 余额调整对话框 -->
    <el-dialog
      v-model="adjustDialogVisible"
      title="余额调整"
      width="500px"
    >
      <el-form :model="adjustForm" label-width="100px">
        <el-form-item label="用户信息" v-if="adjustUser">
          <div class="adjust-user-info">
            <el-avatar :src="adjustUser.avatar" :size="30">{{ adjustUser.userName.charAt(0) }}</el-avatar>
            <span>{{ adjustUser.userName }} ({{ adjustUser.userPhone }})</span>
          </div>
        </el-form-item>
        <el-form-item label="当前余额" v-if="adjustUser">
          <span style="font-weight: bold; color: #409EFF;">¥{{ formatNumber(adjustUser.totalBalance) }}</span>
        </el-form-item>
        <el-form-item label="调整类型">
          <el-radio-group v-model="adjustForm.type">
            <el-radio label="add">增加余额</el-radio>
            <el-radio label="subtract">减少余额</el-radio>
            <el-radio label="set">设置余额</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="调整金额">
          <el-input-number
            v-model="adjustForm.amount"
            :min="0.01"
            :precision="2"
            :max="adjustForm.type === 'subtract' ? adjustUser?.totalBalance : 999999"
            style="width: 100%;"
          />
        </el-form-item>
        <el-form-item label="调整原因">
          <el-input
            v-model="adjustForm.reason"
            type="textarea"
            rows="3"
            placeholder="请输入调整原因"
          />
        </el-form-item>
        <el-form-item label="调整后余额" v-if="adjustUser && adjustForm.amount">
          <span style="font-weight: bold; color: #67C23A;">
            ¥{{ formatNumber(calculateNewBalance()) }}
          </span>
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="adjustDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitBalanceAdjust">确认调整</el-button>
      </template>
    </el-dialog>

    <!-- 批量操作选择模态框 -->
    <el-dialog
      v-model="showBatchOperationModal"
      title="批量操作"
      width="500px"
      @close="closeBatchOperation"
    >
      <div class="batch-operation-content">
        <div class="selected-users-info">
          <el-alert
            :title="`已选择 ${selectedUsers.length} 个用户`"
            type="info"
            :closable="false"
            show-icon
          >
            <template #default>
              <div class="users-list">
                <el-tag v-for="user in selectedUsers.slice(0, 5)" :key="user.id" size="small" style="margin-right: 5px;">
                  {{ user.userName }}
                </el-tag>
                <span v-if="selectedUsers.length > 5" class="more-users">
                  等{{ selectedUsers.length }}个用户
                </span>
              </div>
            </template>
          </el-alert>
        </div>

        <el-form :model="batchOperationForm" label-width="100px" style="margin-top: 20px;">
          <el-form-item label="操作类型">
            <el-radio-group v-model="batchOperationForm.operation">
              <el-radio label="freeze">冻结账户</el-radio>
              <el-radio label="unfreeze">解冻账户</el-radio>
              <el-radio label="adjust">调整余额</el-radio>
            </el-radio-group>
          </el-form-item>
          <el-form-item label="操作原因">
            <el-input
              v-model="batchOperationForm.reason"
              type="textarea"
              rows="3"
              placeholder="请输入操作原因"
            />
          </el-form-item>
        </el-form>
      </div>

      <template #footer>
        <el-button @click="closeBatchOperation">取消</el-button>
        <el-button type="primary" @click="confirmBatchOperation">确认操作</el-button>
      </template>
    </el-dialog>

    <!-- 批量冻结模态框 -->
    <el-dialog
      v-model="showBatchFreezeModal"
      title="批量冻结/解冻"
      width="500px"
      @close="closeBatchOperation"
    >
      <div class="batch-freeze-content">
        <div class="freeze-stats">
          <el-descriptions :column="2" border>
            <el-descriptions-item label="选中用户">{{ batchFreezeStats.total }}个</el-descriptions-item>
            <el-descriptions-item label="正常用户">{{ batchFreezeStats.normal }}个</el-descriptions-item>
            <el-descriptions-item label="冻结用户">{{ batchFreezeStats.frozen }}个</el-descriptions-item>
            <el-descriptions-item label="可操作数">
              <span style="color: #67C23A;">可冻结{{ batchFreezeStats.canFreeze }}个</span>
              <span style="color: #E6A23C; margin-left: 10px;">可解冻{{ batchFreezeStats.canUnfreeze }}个</span>
            </el-descriptions-item>
          </el-descriptions>
        </div>

        <div class="user-status-list" style="margin-top: 20px; max-height: 200px; overflow-y: auto;">
          <el-table :data="selectedUsers" size="small" stripe>
            <el-table-column label="用户名称" prop="userName" width="120" />
            <el-table-column label="手机号" prop="userPhone" width="130" />
            <el-table-column label="余额" width="100" align="right">
              <template #default="{ row }">
                ¥{{ formatNumber(row.totalBalance) }}
              </template>
            </el-table-column>
            <el-table-column label="状态" width="80" align="center">
              <template #default="{ row }">
                <el-tag :type="getUserStatusStyle(row.status)" size="small">
                  {{ getUserStatusText(row.status) }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>

      <template #footer>
        <el-button @click="closeBatchOperation">取消</el-button>
        <el-button
          type="warning"
          @click="confirmBatchFreeze"
          :disabled="batchFreezeStats.canFreeze === 0"
        >
          冻结正常用户({{ batchFreezeStats.canFreeze }})
        </el-button>
        <el-button
          type="success"
          @click="confirmBatchUnfreeze"
          :disabled="batchFreezeStats.canUnfreeze === 0"
        >
          解冻冻结用户({{ batchFreezeStats.canUnfreeze }})
        </el-button>
      </template>
    </el-dialog>

    <!-- 批量调整余额模态框 -->
    <el-dialog
      v-model="showBatchAdjustModal"
      title="批量调整余额"
      width="600px"
      @close="closeBatchOperation"
    >
      <div class="batch-adjust-content">
        <div class="selected-users-summary">
          <el-alert
            :title="`将对 ${selectedUsers.length} 个用户进行余额调整`"
            type="warning"
            :closable="false"
            show-icon
          >
            <template #default>
              <div class="total-balance-info">
                当前总余额：¥{{ formatNumber(selectedUsers.reduce((sum, user) => sum + user.totalBalance, 0)) }}
              </div>
            </template>
          </el-alert>
        </div>

        <el-form :model="batchAdjustForm" label-width="100px" style="margin-top: 20px;">
          <el-form-item label="调整类型">
            <el-radio-group v-model="batchAdjustForm.type">
              <el-radio label="add">增加余额</el-radio>
              <el-radio label="subtract">减少余额</el-radio>
              <el-radio label="set">设置余额</el-radio>
            </el-radio-group>
          </el-form-item>
          <el-form-item label="调整金额">
            <el-input-number
              v-model="batchAdjustForm.amount"
              :min="0.01"
              :precision="2"
              :max="999999"
              style="width: 100%;"
              placeholder="请输入调整金额"
            />
          </el-form-item>
          <el-form-item label="调整原因">
            <el-input
              v-model="batchAdjustForm.reason"
              type="textarea"
              rows="3"
              placeholder="请输入调整原因"
            />
          </el-form-item>
          <el-form-item label="预览结果" v-if="batchAdjustForm.amount">
            <div class="preview-result">
              <div class="preview-info">
                <span class="label">调整后总余额：</span>
                <span class="value">{{ calculateBatchNewBalance() }}</span>
              </div>
              <div class="preview-info">
                <span class="label">单用户影响：</span>
                <span class="value">
                  {{ batchAdjustForm.type === 'add' ? '+' : (batchAdjustForm.type === 'subtract' ? '-' : '设置为') }}¥{{ formatNumber(batchAdjustForm.amount) }}
                </span>
              </div>
            </div>
          </el-form-item>
        </el-form>

        <div class="users-preview" style="margin-top: 20px;">
          <h5>影响用户列表：</h5>
          <el-table :data="selectedUsers.slice(0, 5)" size="small" stripe>
            <el-table-column label="用户名称" prop="userName" width="100" />
            <el-table-column label="当前余额" width="100" align="right">
              <template #default="{ row }">
                ¥{{ formatNumber(row.totalBalance) }}
              </template>
            </el-table-column>
            <el-table-column label="调整后" width="100" align="right">
              <template #default="{ row }">
                <span v-if="batchAdjustForm.amount" style="color: #67C23A; font-weight: bold;">
                  ¥{{ formatNumber(calculateUserNewBalance(row)) }}
                </span>
                <span v-else>-</span>
              </template>
            </el-table-column>
          </el-table>
          <div v-if="selectedUsers.length > 5" class="more-users-tip">
            还有{{ selectedUsers.length - 5 }}个用户未显示...
          </div>
        </div>
      </div>

      <template #footer>
        <el-button @click="closeBatchOperation">取消</el-button>
        <el-button type="primary" @click="confirmBatchAdjust">确认调整</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, nextTick } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Wallet,
  User,
  Lock,
  TrendCharts,
  Search,
  Download,
  Edit
} from '@element-plus/icons-vue'
import * as echarts from 'echarts'

const loading = ref(false)
const detailDialogVisible = ref(false)
const adjustDialogVisible = ref(false)
const selectedUser = ref(null)
const adjustUser = ref(null)
const selectedUsers = ref([])
const showBatchOperationModal = ref(false)
const showBatchFreezeModal = ref(false)
const showBatchAdjustModal = ref(false)

// 图表实例
const balanceChart = ref(null)
let balanceChartInstance = null

// 统计数据
const stats = ref({
  totalBalance: 8765432.18,
  totalUsers: 15678,
  activeUsers: 12456,
  avgBalance: 558.7,
  frozenBalance: 234567.89,
  frozenUsers: 89,
  todayChange: 156789.45,
  todayTransactions: 3456
})

// 筛选表单
const filterForm = reactive({
  userStatus: '',
  minBalance: null,
  maxBalance: null,
  dateRange: [],
  keyword: ''
})

// 调整表单
const adjustForm = reactive({
  type: 'add',
  amount: null,
  reason: ''
})

// 批量操作表单
const batchOperationForm = reactive({
  operation: 'freeze', // freeze, unfreeze, adjust
  reason: ''
})

// 批量调整表单
const batchAdjustForm = reactive({
  type: 'add', // add, subtract, set
  amount: null,
  reason: ''
})

// 批量冻结统计
const batchFreezeStats = ref({
  total: 0,
  normal: 0,
  frozen: 0,
  canFreeze: 0,
  canUnfreeze: 0
})

// 分页
const pagination = reactive({
  currentPage: 1,
  pageSize: 20,
  total: 1000
})

// 用户余额列表数据
const userBalanceList = ref([
  {
    id: 1,
    userId: 'U10001',
    userName: '张三',
    userPhone: '13800138001',
    avatar: 'https://picsum.photos/40/40?random=1',
    totalBalance: 5680.50,
    availableBalance: 5680.50,
    frozenBalance: 0,
    todayIncome: 280.00,
    todayExpense: 150.00,
    status: 'normal',
    registerTime: '2023-08-15 10:30:00',
    lastActiveTime: '2024-01-15 14:25:30',
    recentTransactions: [
      { time: '14:25', type: 'income', amount: 100, description: '商品销售收入' },
      { time: '13:45', type: 'expense', amount: 50, description: '平台服务费' },
      { time: '12:30', type: 'income', amount: 180, description: '订单收入' }
    ],
    transactions: [
      { time: '2024-01-15 14:25:30', type: 'income', amount: 100, balance: 5680.50, description: '商品销售收入', transactionNo: 'TXN20240115001' },
      { time: '2024-01-15 13:45:20', type: 'expense', amount: 50, balance: 5580.50, description: '平台服务费', transactionNo: 'TXN20240115002' }
    ]
  },
  {
    id: 2,
    userId: 'U10002',
    userName: '李四',
    userPhone: '13800138002',
    avatar: 'https://picsum.photos/40/40?random=2',
    totalBalance: 12450.80,
    availableBalance: 10450.80,
    frozenBalance: 2000.00,
    todayIncome: 520.00,
    todayExpense: 380.00,
    status: 'frozen',
    registerTime: '2023-07-20 16:20:00',
    lastActiveTime: '2024-01-15 15:10:15',
    recentTransactions: [
      { time: '15:10', type: 'income', amount: 320, description: '提现退回' },
      { time: '14:30', type: 'expense', amount: 200, description: '购买商品' },
      { time: '13:20', type: 'income', amount: 200, description: '退款到账' }
    ],
    transactions: [
      { time: '2024-01-15 15:10:15', type: 'income', amount: 320, balance: 12450.80, description: '提现退回', transactionNo: 'TXN20240115003' },
      { time: '2024-01-15 14:30:10', type: 'expense', amount: 200, balance: 12130.80, description: '购买商品', transactionNo: 'TXN20240115004' }
    ]
  },
  {
    id: 3,
    userId: 'U10003',
    userName: '王五',
    userPhone: '13800138003',
    avatar: 'https://picsum.photos/40/40?random=3',
    totalBalance: 3280.20,
    availableBalance: 3280.20,
    frozenBalance: 0,
    todayIncome: 180.00,
    todayExpense: 420.00,
    status: 'normal',
    registerTime: '2023-09-10 14:15:00',
    lastActiveTime: '2024-01-15 16:30:45',
    recentTransactions: [
      { time: '16:30', type: 'expense', amount: 220, description: '购买会员' },
      { time: '15:20', type: 'expense', amount: 200, description: '转账给朋友' },
      { time: '14:15', type: 'income', amount: 180, description: '签到奖励' }
    ],
    transactions: [
      { time: '2024-01-15 16:30:45', type: 'expense', amount: 220, balance: 3280.20, description: '购买会员', transactionNo: 'TXN20240115005' },
      { time: '2024-01-15 15:20:30', type: 'expense', amount: 200, balance: 3500.20, description: '转账给朋友', transactionNo: 'TXN20240115006' }
    ]
  },
  {
    id: 4,
    userId: 'U10004',
    userName: '赵六',
    userPhone: '13800138004',
    avatar: 'https://picsum.photos/40/40?random=4',
    totalBalance: 890.40,
    availableBalance: 890.40,
    frozenBalance: 0,
    todayIncome: 0,
    todayExpense: 100.00,
    status: 'restricted',
    registerTime: '2023-11-05 09:45:00',
    lastActiveTime: '2024-01-15 17:20:10',
    recentTransactions: [
      { time: '17:20', type: 'expense', amount: 100, description: '平台手续费' }
    ],
    transactions: [
      { time: '2024-01-15 17:20:10', type: 'expense', amount: 100, balance: 890.40, description: '平台手续费', transactionNo: 'TXN20240115007' }
    ]
  },
  {
    id: 5,
    userId: 'U10005',
    userName: '孙七',
    userPhone: '13800138005',
    avatar: 'https://picsum.photos/40/40?random=5',
    totalBalance: 15680.90,
    availableBalance: 15680.90,
    frozenBalance: 0,
    todayIncome: 1200.00,
    todayExpense: 800.00,
    status: 'normal',
    registerTime: '2023-06-18 11:30:00',
    lastActiveTime: '2024-01-15 18:15:25',
    recentTransactions: [
      { time: '18:15', type: 'income', amount: 600, description: '佣金收入' },
      { time: '17:30', type: 'income', amount: 600, description: '销售奖励' },
      { time: '16:45', type: 'expense', amount: 800, description: '提现手续费' }
    ],
    transactions: [
      { time: '2024-01-15 18:15:25', type: 'income', amount: 600, balance: 15680.90, description: '佣金收入', transactionNo: 'TXN20240115008' },
      { time: '2024-01-15 17:30:20', type: 'income', amount: 600, balance: 15080.90, description: '销售奖励', transactionNo: 'TXN20240115009' }
    ]
  }
])

// 格式化数字
const formatNumber = (num) => {
  return num.toLocaleString()
}

// 获取用户状态样式
const getUserStatusStyle = (status) => {
  const styles = {
    normal: 'success',
    frozen: 'danger',
    restricted: 'warning',
    cancelled: 'info'
  }
  return styles[status] || 'info'
}

// 获取用户状态文本
const getUserStatusText = (status) => {
  const texts = {
    normal: '正常',
    frozen: '冻结',
    restricted: '限制',
    cancelled: '注销'
  }
  return texts[status] || '未知'
}

// 搜索用户
const searchUsers = () => {
  loading.value = true
  setTimeout(() => {
    ElMessage.success('搜索完成')
    loading.value = false
  }, 1000)
}

// 重置筛选
const resetFilter = () => {
  Object.assign(filterForm, {
    userStatus: '',
    minBalance: null,
    maxBalance: null,
    dateRange: [],
    keyword: ''
  })
  searchUsers()
}

// 导出余额数据
const exportBalance = () => {
  try {
    const filteredData = userBalanceList.value
    const exportData = []

    // 添加表头
    exportData.push([
      '用户ID',
      '用户名称',
      '手机号',
      '总余额',
      '可用余额',
      '冻结余额',
      '今日收入',
      '今日支出',
      '净变动',
      '账户状态',
      '注册时间',
      '最后活跃时间'
    ])

    // 添加数据行
    filteredData.forEach(user => {
      const netChange = user.todayIncome - user.todayExpense
      exportData.push([
        user.userId,
        user.userName,
        user.userPhone,
        user.totalBalance.toFixed(2),
        user.availableBalance.toFixed(2),
        user.frozenBalance.toFixed(2),
        user.todayIncome.toFixed(2),
        user.todayExpense.toFixed(2),
        netChange.toFixed(2),
        getUserStatusText(user.status),
        user.registerTime,
        user.lastActiveTime
      ])
    })

    // 生成CSV内容
    const csvContent = exportData.map(row =>
      row.map(field => `"${field}"`).join(',')
    ).join('\n')

    // 创建并下载文件
    const BOM = '\uFEFF'
    const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)

    link.setAttribute('href', url)
    link.setAttribute('download', `用户余额数据_${new Date().toISOString().slice(0, 10)}.csv`)
    link.style.visibility = 'hidden'

    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)

    ElMessage.success(`成功导出 ${filteredData.length} 条余额记录`)

    console.log('余额数据导出完成', {
      timestamp: new Date().toISOString(),
      recordCount: filteredData.length,
      totalBalance: filteredData.reduce((sum, user) => sum + user.totalBalance, 0)
    })

  } catch (error) {
    console.error('导出余额数据失败:', error)
    ElMessage.error('导出失败，请重试')
  }
}

// 批量操作
const batchOperation = () => {
  if (selectedUsers.value.length === 0) {
    ElMessage.warning('请先选择要操作的用户')
    return
  }

  showBatchOperationModal.value = true
}

// 处理选择变化
const handleSelectionChange = (selection) => {
  selectedUsers.value = selection
}

// 显示余额调整对话框
const showBalanceAdjust = () => {
  if (selectedUsers.value.length === 0) {
    ElMessage.warning('请先选择要调整余额的用户')
    return
  }
  if (selectedUsers.value.length > 1) {
    ElMessage.warning('批量调整功能开发中，请选择单个用户')
    return
  }
  adjustBalance(selectedUsers.value[0])
}

// 显示批量冻结对话框
const showBatchFreeze = () => {
  if (selectedUsers.value.length === 0) {
    ElMessage.warning('请先选择要冻结的用户')
    return
  }

  showBatchFreezeModal.value = true

  // 统计用户状态
  const normalUsers = selectedUsers.value.filter(user => user.status === 'normal')
  const frozenUsers = selectedUsers.value.filter(user => user.status === 'frozen')

  batchFreezeStats.value = {
    total: selectedUsers.value.length,
    normal: normalUsers.length,
    frozen: frozenUsers.length,
    canFreeze: normalUsers.length,
    canUnfreeze: frozenUsers.length
  }
}

// 查看余额详情
const viewBalanceDetail = (user) => {
  selectedUser.value = user
  detailDialogVisible.value = true

  // 延迟渲染图表
  nextTick(() => {
    renderBalanceChart()
  })
}

// 调整余额
const adjustBalance = (user) => {
  adjustUser.value = user
  adjustForm.type = 'add'
  adjustForm.amount = null
  adjustForm.reason = ''
  adjustDialogVisible.value = true
}

// 计算新余额
const calculateNewBalance = () => {
  if (!adjustUser.value || !adjustForm.amount) return 0

  const currentBalance = adjustUser.value.totalBalance
  switch (adjustForm.type) {
    case 'add':
      return currentBalance + adjustForm.amount
    case 'subtract':
      return currentBalance - adjustForm.amount
    case 'set':
      return adjustForm.amount
    default:
      return currentBalance
  }
}

// 提交余额调整
const submitBalanceAdjust = () => {
  if (!adjustForm.amount) {
    ElMessage.warning('请输入调整金额')
    return
  }
  if (!adjustForm.reason.trim()) {
    ElMessage.warning('请输入调整原因')
    return
  }

  const newBalance = calculateNewBalance()
  adjustUser.value.totalBalance = newBalance
  adjustUser.value.availableBalance = newBalance - adjustUser.value.frozenBalance

  ElMessage.success('余额调整成功')
  adjustDialogVisible.value = false
}

// 冻结用户
const freezeUser = async (user) => {
  try {
    await ElMessageBox.confirm(
      `确定要冻结用户 ${user.userName} 的账户吗？`,
      '确认操作',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    user.status = 'frozen'
    ElMessage.success('用户账户已冻结')
  } catch {
    // 用户取消操作
  }
}

// 解冻用户
const unfreezeUser = async (user) => {
  try {
    await ElMessageBox.confirm(
      `确定要解冻用户 ${user.userName} 的账户吗？`,
      '确认操作',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    user.status = 'normal'
    ElMessage.success('用户账户已解冻')
  } catch {
    // 用户取消操作
  }
}

// 渲染余额变化图表
const renderBalanceChart = () => {
  if (balanceChartInstance) {
    balanceChartInstance.dispose()
  }

  balanceChartInstance = echarts.init(balanceChart.value)

  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'cross'
      }
    },
    legend: {
      data: ['余额变化', '收入', '支出']
    },
    xAxis: {
      type: 'category',
      data: ['1/1', '1/5', '1/10', '1/15', '1/20', '1/25', '1/30']
    },
    yAxis: {
      type: 'value',
      name: '金额(元)'
    },
    series: [
      {
        name: '余额变化',
        type: 'line',
        data: [4800, 5200, 5680, 5950, 6100, 5800, selectedUser.value?.totalBalance || 5680],
        smooth: true,
        itemStyle: {
          color: '#409EFF'
        },
        areaStyle: {
          opacity: 0.3,
          color: '#409EFF'
        }
      },
      {
        name: '收入',
        type: 'bar',
        data: [800, 450, 680, 380, 250, 320, 280],
        itemStyle: {
          color: '#67C23A'
        }
      },
      {
        name: '支出',
        type: 'bar',
        data: [400, 50, 200, 110, 100, 520, 150],
        itemStyle: {
          color: '#F56C6C'
        }
      }
    ]
  }

  balanceChartInstance.setOption(option)
}

// 分页处理
const handleSizeChange = (val) => {
  pagination.pageSize = val
  searchUsers()
}

const handleCurrentChange = (val) => {
  pagination.currentPage = val
  searchUsers()
}

// 加载数据
const loadBalanceData = async () => {
  loading.value = true
  try {
    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 500))
  } finally {
    loading.value = false
  }
}

// 批量操作确认
const confirmBatchOperation = async () => {
  try {
    if (!batchOperationForm.reason.trim()) {
      ElMessage.warning('请输入操作原因')
      return
    }

    const operation = batchOperationForm.operation
    const users = selectedUsers.value
    let successCount = 0
    let failCount = 0

    // 执行批量操作
    for (const user of users) {
      try {
        if (operation === 'freeze' && user.status === 'normal') {
          user.status = 'frozen'
          successCount++
        } else if (operation === 'unfreeze' && user.status === 'frozen') {
          user.status = 'normal'
          successCount++
        } else if (operation === 'adjust') {
          // 跳转到批量调整模态框
          showBatchOperationModal.value = false
          showBatchAdjustModal.value = true
          return
        } else {
          failCount++
        }
      } catch (error) {
        console.error(`处理用户 ${user.userName} 时出错:`, error)
        failCount++
      }
    }

    showBatchOperationModal.value = false
    selectedUsers.value = []

    if (successCount > 0) {
      ElMessage.success(`成功处理 ${successCount} 个用户${failCount > 0 ? `，${failCount} 个失败` : ''}`)
    } else {
      ElMessage.warning('没有用户被处理')
    }

    console.log('批量操作完成', {
      timestamp: new Date().toISOString(),
      operation: operation,
      successCount: successCount,
      failCount: failCount,
      reason: batchOperationForm.reason
    })

  } catch (error) {
    console.error('批量操作失败:', error)
    ElMessage.error('批量操作失败，请重试')
  }
}

// 批量调整余额确认
const confirmBatchAdjust = async () => {
  try {
    if (!batchAdjustForm.amount || batchAdjustForm.amount <= 0) {
      ElMessage.warning('请输入正确的调整金额')
      return
    }

    if (!batchAdjustForm.reason.trim()) {
      ElMessage.warning('请输入调整原因')
      return
    }

    const operation = batchAdjustForm.type
    const amount = batchAdjustForm.amount
    const users = selectedUsers.value
    let successCount = 0
    let totalAdjustAmount = 0

    // 执行批量调整
    for (const user of users) {
      try {
        const oldBalance = user.totalBalance
        let newBalance = oldBalance

        switch (operation) {
          case 'add':
            newBalance = oldBalance + amount
            break
          case 'subtract':
            newBalance = Math.max(0, oldBalance - amount)
            break
          case 'set':
            newBalance = amount
            break
        }

        // 计算调整金额
        totalAdjustAmount += (newBalance - oldBalance)

        // 更新用户余额
        user.totalBalance = newBalance
        user.availableBalance = newBalance - user.frozenBalance

        successCount++
      } catch (error) {
        console.error(`调整用户 ${user.userName} 余额时出错:`, error)
      }
    }

    showBatchAdjustModal.value = false
    selectedUsers.value = []

    ElMessage.success(`成功调整 ${successCount} 个用户的余额`)

    console.log('批量余额调整完成', {
      timestamp: new Date().toISOString(),
      operation: operation,
      amount: amount,
      successCount: successCount,
      totalAdjustAmount: totalAdjustAmount,
      reason: batchAdjustForm.reason
    })

  } catch (error) {
    console.error('批量调整余额失败:', error)
    ElMessage.error('批量调整失败，请重试')
  }
}

// 批量冻结确认
const confirmBatchFreeze = async () => {
  try {
    const normalUsers = selectedUsers.value.filter(user => user.status === 'normal')

    if (normalUsers.length === 0) {
      ElMessage.warning('没有可冻结的正常用户')
      return
    }

    // 冻结正常用户
    normalUsers.forEach(user => {
      user.status = 'frozen'
    })

    showBatchFreezeModal.value = false
    selectedUsers.value = []

    ElMessage.success(`成功冻结 ${normalUsers.length} 个用户账户`)

    console.log('批量冻结完成', {
      timestamp: new Date().toISOString(),
      frozenCount: normalUsers.length,
      frozenUsers: normalUsers.map(user => ({ id: user.userId, name: user.userName }))
    })

  } catch (error) {
    console.error('批量冻结失败:', error)
    ElMessage.error('批量冻结失败，请重试')
  }
}

// 批量解冻确认
const confirmBatchUnfreeze = async () => {
  try {
    const frozenUsers = selectedUsers.value.filter(user => user.status === 'frozen')

    if (frozenUsers.length === 0) {
      ElMessage.warning('没有可解冻的冻结用户')
      return
    }

    // 解冻冻结用户
    frozenUsers.forEach(user => {
      user.status = 'normal'
    })

    showBatchFreezeModal.value = false
    selectedUsers.value = []

    ElMessage.success(`成功解冻 ${frozenUsers.length} 个用户账户`)

    console.log('批量解冻完成', {
      timestamp: new Date().toISOString(),
      unfrozenCount: frozenUsers.length,
      unfrozenUsers: frozenUsers.map(user => ({ id: user.userId, name: user.userName }))
    })

  } catch (error) {
    console.error('批量解冻失败:', error)
    ElMessage.error('批量解冻失败，请重试')
  }
}

// 计算批量调整后的总余额
const calculateBatchNewBalance = () => {
  if (!batchAdjustForm.amount || selectedUsers.value.length === 0) {
    return '¥0.00'
  }

  let totalNewBalance = 0
  selectedUsers.value.forEach(user => {
    totalNewBalance += calculateUserNewBalance(user)
  })

  return `¥${formatNumber(totalNewBalance)}`
}

// 计算单个用户调整后的余额
const calculateUserNewBalance = (user) => {
  if (!batchAdjustForm.amount) return user.totalBalance

  const currentBalance = user.totalBalance
  const amount = batchAdjustForm.amount

  switch (batchAdjustForm.type) {
    case 'add':
      return currentBalance + amount
    case 'subtract':
      return Math.max(0, currentBalance - amount)
    case 'set':
      return amount
    default:
      return currentBalance
  }
}

// 关闭批量操作模态框
const closeBatchOperation = () => {
  showBatchOperationModal.value = false
  showBatchFreezeModal.value = false
  showBatchAdjustModal.value = false

  // 重置表单
  Object.assign(batchOperationForm, {
    operation: 'freeze',
    reason: ''
  })

  Object.assign(batchAdjustForm, {
    type: 'add',
    amount: null,
    reason: ''
  })
}

onMounted(() => {
  loadBalanceData()
})
</script>

<style scoped>
.balance-management {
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

.balance-stats {
  margin-bottom: 20px;
}

.stat-card {
  border: none;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  transition: transform 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-2px);
}

.stat-content {
  display: flex;
  align-items: center;
  gap: 15px;
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 15px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  color: white;
}

.stat-icon.total {
  background: linear-gradient(135deg, #409EFF, #66b1ff);
}

.stat-icon.active {
  background: linear-gradient(135deg, #67C23A, #85ce61);
}

.stat-icon.frozen {
  background: linear-gradient(135deg, #F56C6C, #f78989);
}

.stat-icon.today {
  background: linear-gradient(135deg, #E6A23C, #ebb563);
}

.stat-info {
  flex: 1;
}

.stat-number {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 14px;
  color: #909399;
  margin-bottom: 4px;
}

.stat-sub {
  font-size: 12px;
  color: #606266;
}

.filter-card {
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

.expand-content {
  padding: 20px;
  background-color: #f8f9fa;
  border-radius: 8px;
}

.balance-details, .recent-transactions {
  margin-bottom: 20px;
}

.balance-details:last-child, .recent-transactions:last-child {
  margin-bottom: 0;
}

.balance-details h4, .recent-transactions h4 {
  margin: 0 0 10px 0;
  color: #303133;
  font-size: 16px;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 10px;
}

.user-details {
  flex: 1;
}

.user-name {
  font-weight: bold;
  color: #303133;
  margin-bottom: 2px;
}

.user-phone, .user-id {
  color: #909399;
  font-size: 12px;
  margin-bottom: 1px;
}

.balance-info {
  text-align: right;
}

.total-balance {
  font-weight: bold;
  color: #303133;
  font-size: 16px;
  margin-bottom: 2px;
}

.available-balance, .frozen-balance {
  font-size: 12px;
  color: #909399;
  margin-bottom: 1px;
}

.frozen-balance {
  color: #F56C6C;
}

.daily-change {
  text-align: center;
}

.income, .expense, .net-change {
  font-size: 12px;
  margin-bottom: 1px;
}

.income {
  color: #67C23A;
}

.expense {
  color: #F56C6C;
}

.net-change.positive {
  color: #67C23A;
  font-weight: bold;
}

.net-change.negative {
  color: #F56C6C;
  font-weight: bold;
}

.action-buttons {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.pagination-wrapper {
  margin-top: 20px;
  display: flex;
  justify-content: center;
}

.balance-detail {
  max-height: 70vh;
  overflow-y: auto;
}

.user-summary {
  display: flex;
  align-items: center;
  gap: 20px;
  margin-bottom: 20px;
}

.summary-info {
  flex: 1;
}

.summary-info h3 {
  margin: 0 0 5px 0;
  color: #303133;
}

.summary-info p {
  margin: 0 0 2px 0;
  color: #606266;
  font-size: 14px;
}

.balance-summary {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.balance-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 12px;
  background-color: #f5f7fa;
  border-radius: 4px;
}

.balance-item .label {
  color: #606266;
  font-size: 14px;
}

.balance-item .value {
  color: #303133;
  font-weight: bold;
  font-size: 16px;
}

.balance-chart h4, .transaction-history h4 {
  margin: 0 0 15px 0;
  color: #303133;
  font-size: 16px;
}

.chart-container {
  height: 300px;
}

.adjust-user-info {
  display: flex;
  align-items: center;
  gap: 10px;
}

/* 批量操作样式 */
.batch-operation-content {
  max-height: 60vh;
  overflow-y: auto;
}

.selected-users-info {
  margin-bottom: 20px;
}

.users-list {
  margin-top: 10px;
}

.more-users {
  color: #909399;
  font-size: 12px;
}

.batch-freeze-content {
  max-height: 60vh;
  overflow-y: auto;
}

.freeze-stats {
  margin-bottom: 20px;
}

.user-status-list {
  border: 1px solid #EBEEF5;
  border-radius: 4px;
  padding: 10px;
}

.batch-adjust-content {
  max-height: 70vh;
  overflow-y: auto;
}

.selected-users-summary {
  margin-bottom: 20px;
}

.total-balance-info {
  margin-top: 8px;
  font-weight: bold;
  color: #409EFF;
}

.preview-result {
  background-color: #f8f9fa;
  padding: 15px;
  border-radius: 6px;
  border-left: 4px solid #409EFF;
}

.preview-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.preview-info:last-child {
  margin-bottom: 0;
}

.preview-info .label {
  color: #606266;
  font-size: 14px;
}

.preview-info .value {
  font-weight: bold;
  color: #409EFF;
  font-size: 16px;
}

.users-preview {
  border: 1px solid #EBEEF5;
  border-radius: 4px;
  padding: 15px;
  background-color: #fafafa;
}

.users-preview h5 {
  margin: 0 0 10px 0;
  color: #303133;
  font-size: 14px;
}

.more-users-tip {
  text-align: center;
  color: #909399;
  font-size: 12px;
  padding: 5px;
  font-style: italic;
}

@media (max-width: 768px) {
  .balance-management {
    padding: 10px;
  }

  .balance-stats :deep(.el-col) {
    margin-bottom: 10px;
  }

  .stat-content {
    flex-direction: column;
    text-align: center;
    gap: 8px;
  }

  .user-summary {
    flex-direction: column;
    text-align: center;
  }

  .action-buttons {
    flex-direction: row;
    flex-wrap: wrap;
  }

  .card-header {
    flex-direction: column;
    gap: 10px;
    align-items: flex-start;
  }

  .batch-operation-content,
  .batch-freeze-content,
  .batch-adjust-content {
    max-height: 50vh;
  }

  .preview-info {
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
  }
}
</style>