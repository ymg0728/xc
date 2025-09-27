<template>
  <div class="bank-card-management">
    <!-- 页面标题和操作栏 -->
    <div class="page-header">
      <div class="header-content">
        <div class="header-left">
          <h1>💳 银行卡管理系统</h1>
          <p>统一管理用户银行卡信息，资金安全风控和反欺诈监控</p>
        </div>
        <div class="header-actions">
          <el-button type="primary" @click="syncWithFrontend" :loading="syncing">
            <el-icon><Refresh /></el-icon>
            同步前台银行卡数据
          </el-button>
          <el-button @click="exportBankCardData" :loading="exporting">
            <el-icon><Download /></el-icon>
            导出银行卡数据
          </el-button>
          <el-button @click="riskAnalysis" type="warning">
            <el-icon><Warning /></el-icon>
            风险分析
          </el-button>
          <el-button @click="auditReport">
            <el-icon><Document /></el-icon>
            审计报告
          </el-button>
        </div>
      </div>
    </div>

    <!-- 银行卡统计数据 -->
    <div class="bank-card-stats-section">
      <el-row :gutter="20">
        <el-col :span="6">
          <el-card class="stats-card">
            <div class="stats-content">
              <div class="stats-icon total">💳</div>
              <div class="stats-info">
                <div class="stats-number">{{ bankCardStats.totalCards }}</div>
                <div class="stats-label">总银行卡数</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stats-card">
            <div class="stats-content">
              <div class="stats-icon active">✅</div>
              <div class="stats-info">
                <div class="stats-number">{{ bankCardStats.verifiedCards }}</div>
                <div class="stats-label">已验证银行卡</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stats-card">
            <div class="stats-content">
              <div class="stats-icon risk">⚠️</div>
              <div class="stats-info">
                <div class="stats-number">{{ bankCardStats.riskCards }}</div>
                <div class="stats-label">风险银行卡</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stats-card">
            <div class="stats-content">
              <div class="stats-icon transaction">💰</div>
              <div class="stats-info">
                <div class="stats-number">{{ bankCardStats.monthlyTransactions }}</div>
                <div class="stats-label">本月交易次数</div>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 前台银行卡预览 -->
    <div class="frontend-preview-section">
      <el-card>
        <template #header>
          <div class="preview-header">
            <span>📱 小程序银行卡管理实时预览</span>
            <el-switch
              v-model="showPreview"
              active-text="显示预览"
              inactive-text="隐藏预览"
            />
          </div>
        </template>
        <div v-show="showPreview" class="bank-card-preview">
          <div class="mini-program-bank-card">
            <div class="bank-card-header">
              <div class="header-title">
                <el-icon><CreditCard /></el-icon>
                <span>银行卡管理</span>
              </div>
              <div class="add-card-btn">+ 添加银行卡</div>
            </div>
            <div class="bank-card-list-preview">
              <div v-for="card in previewBankCards.slice(0, 2)" :key="card.id"
                   class="bank-card-item-preview">
                <div class="card-visual">
                  <div class="card-type">{{ card.bankName }}</div>
                  <div class="card-number">**** **** **** {{ card.lastFourDigits }}</div>
                  <div class="card-holder">{{ card.holderName }}</div>
                  <div class="card-brand">{{ card.cardType }}</div>
                </div>
                <div class="card-actions-preview">
                  <span class="action-recharge">充值</span>
                  <span class="action-withdraw">提现</span>
                  <span class="action-delete">删除</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </el-card>
    </div>

    <!-- 搜索和筛选 -->
    <div class="search-section">
      <el-card>
        <div class="search-form">
          <el-row :gutter="20">
            <el-col :span="6">
              <el-input
                v-model="searchParams.keyword"
                placeholder="搜索用户昵称、持卡人姓名、银行卡号..."
                clearable
                @input="handleSearch"
              >
                <template #prefix>
                  <el-icon><Search /></el-icon>
                </template>
              </el-input>
            </el-col>
            <el-col :span="4">
              <el-select v-model="searchParams.bankName" placeholder="银行" clearable>
                <el-option label="全部银行" value="" />
                <el-option label="工商银行" value="工商银行" />
                <el-option label="建设银行" value="建设银行" />
                <el-option label="农业银行" value="农业银行" />
                <el-option label="中国银行" value="中国银行" />
                <el-option label="招商银行" value="招商银行" />
                <el-option label="交通银行" value="交通银行" />
              </el-select>
            </el-col>
            <el-col :span="4">
              <el-select v-model="searchParams.cardType" placeholder="卡类型" clearable>
                <el-option label="全部类型" value="" />
                <el-option label="储蓄卡" value="储蓄卡" />
                <el-option label="信用卡" value="信用卡" />
              </el-select>
            </el-col>
            <el-col :span="4">
              <el-select v-model="searchParams.verifyStatus" placeholder="验证状态" clearable>
                <el-option label="全部状态" value="" />
                <el-option label="已验证" value="verified" />
                <el-option label="待验证" value="pending" />
                <el-option label="验证失败" value="failed" />
                <el-option label="已禁用" value="disabled" />
              </el-select>
            </el-col>
            <el-col :span="6">
              <el-date-picker
                v-model="searchParams.dateRange"
                type="datetimerange"
                range-separator="至"
                start-placeholder="开始时间"
                end-placeholder="结束时间"
                format="YYYY-MM-DD HH:mm"
                value-format="YYYY-MM-DD HH:mm"
                @change="handleSearch"
              />
            </el-col>
          </el-row>
          <div class="search-actions">
            <el-button type="primary" @click="handleSearch">
              <el-icon><Search /></el-icon>
              搜索
            </el-button>
            <el-button @click="resetSearch">
              <el-icon><Refresh /></el-icon>
              重置
            </el-button>
          </div>
        </div>
      </el-card>
    </div>

    <!-- 银行卡列表 -->
    <div class="bank-card-list-section">
      <el-card>
        <template #header>
          <div class="list-header">
            <span>银行卡列表 ({{ totalCount }})</span>
            <div class="list-actions">
              <el-button-group>
                <el-button
                  :type="viewMode === 'table' ? 'primary' : 'default'"
                  @click="viewMode = 'table'"
                >
                  <el-icon><List /></el-icon>
                  表格视图
                </el-button>
                <el-button
                  :type="viewMode === 'cards' ? 'primary' : 'default'"
                  @click="viewMode = 'cards'"
                >
                  <el-icon><Grid /></el-icon>
                  卡片视图
                </el-button>
              </el-button-group>
            </div>
          </div>
        </template>

        <!-- 表格视图 -->
        <div v-if="viewMode === 'table'">
          <el-table
            v-loading="loading"
            :data="bankCards"
            @selection-change="handleSelectionChange"
            stripe
            style="width: 100%"
          >
            <el-table-column type="selection" width="55" />

            <el-table-column label="用户信息" min-width="200">
              <template #default="{ row }">
                <div class="user-info-cell">
                  <img :src="row.user.avatar" :alt="row.user.nickname" class="user-avatar-small" />
                  <div class="user-details">
                    <div class="user-name">{{ row.user.nickname }}</div>
                    <div class="user-id">ID: {{ row.user.id }}</div>
                  </div>
                </div>
              </template>
            </el-table-column>

            <el-table-column label="银行卡信息" min-width="250">
              <template #default="{ row }">
                <div class="bank-card-info">
                  <div class="bank-name">{{ row.bankName }}</div>
                  <div class="card-number">**** **** **** {{ row.lastFourDigits }}</div>
                  <div class="card-holder">{{ row.holderName }}</div>
                </div>
              </template>
            </el-table-column>

            <el-table-column label="卡类型" width="100">
              <template #default="{ row }">
                <el-tag :type="row.cardType === '信用卡' ? 'warning' : 'primary'" size="small">
                  {{ row.cardType }}
                </el-tag>
              </template>
            </el-table-column>

            <el-table-column label="验证状态" width="120">
              <template #default="{ row }">
                <el-tag :type="getVerifyStatusType(row.verifyStatus)">
                  {{ getVerifyStatusText(row.verifyStatus) }}
                </el-tag>
              </template>
            </el-table-column>

            <el-table-column label="风险等级" width="100">
              <template #default="{ row }">
                <el-tag :type="getRiskType(row.riskLevel)">
                  {{ getRiskText(row.riskLevel) }}
                </el-tag>
              </template>
            </el-table-column>

            <el-table-column label="交易次数" width="100">
              <template #default="{ row }">
                <span class="transaction-count">{{ row.transactionCount }}</span>
              </template>
            </el-table-column>

            <el-table-column label="最后使用" width="160">
              <template #default="{ row }">
                {{ formatDateTime(row.lastUsedAt) }}
              </template>
            </el-table-column>

            <el-table-column label="操作" width="200" fixed="right">
              <template #default="{ row }">
                <div class="action-buttons">
                  <el-button size="small" @click="viewBankCard(row)">
                    <el-icon><View /></el-icon>
                    查看
                  </el-button>
                  <el-button size="small" type="primary" @click="editBankCard(row)">
                    <el-icon><Edit /></el-icon>
                    编辑
                  </el-button>
                  <el-dropdown @command="handleAction">
                    <el-button size="small">
                      更多<el-icon class="el-icon--right"><arrow-down /></el-icon>
                    </el-button>
                    <template #dropdown>
                      <el-dropdown-menu>
                        <el-dropdown-item :command="`verify_${row.id}`">
                          <el-icon><CircleCheck /></el-icon>验证银行卡
                        </el-dropdown-item>
                        <el-dropdown-item :command="`freeze_${row.id}`">
                          <el-icon><Lock /></el-icon>冻结银行卡
                        </el-dropdown-item>
                        <el-dropdown-item :command="`risk_${row.id}`">
                          <el-icon><Warning /></el-icon>风险标记
                        </el-dropdown-item>
                        <el-dropdown-item :command="`delete_${row.id}`" class="danger">
                          <el-icon><Delete /></el-icon>删除银行卡
                        </el-dropdown-item>
                      </el-dropdown-menu>
                    </template>
                  </el-dropdown>
                </div>
              </template>
            </el-table-column>
          </el-table>
        </div>

        <!-- 卡片视图 -->
        <div v-else class="cards-view">
          <div v-loading="loading" class="bank-card-grid">
            <div
              v-for="bankCard in bankCards"
              :key="bankCard.id"
              class="bank-card-card"
              @click="viewBankCard(bankCard)"
            >
              <div class="card-header">
                <div class="user-info-header">
                  <img :src="bankCard.user.avatar" :alt="bankCard.user.nickname" class="user-avatar" />
                  <span>{{ bankCard.user.nickname }}</span>
                </div>
                <el-tag :type="getVerifyStatusType(bankCard.verifyStatus)" size="small">
                  {{ getVerifyStatusText(bankCard.verifyStatus) }}
                </el-tag>
              </div>

              <div class="card-content">
                <div class="bank-card-visual">
                  <div class="card-brand">{{ bankCard.bankName }}</div>
                  <div class="card-number-display">**** **** **** {{ bankCard.lastFourDigits }}</div>
                  <div class="card-holder-display">{{ bankCard.holderName }}</div>
                  <div class="card-type-display">{{ bankCard.cardType }}</div>
                </div>

                <div class="bank-card-meta">
                  <div class="meta-item">
                    <span class="meta-label">风险等级:</span>
                    <el-tag :type="getRiskType(bankCard.riskLevel)" size="small">
                      {{ getRiskText(bankCard.riskLevel) }}
                    </el-tag>
                  </div>
                  <div class="meta-item">
                    <span class="meta-label">交易次数:</span>
                    <span class="meta-value">{{ bankCard.transactionCount }}</span>
                  </div>
                  <div class="meta-item">
                    <span class="meta-label">最后使用:</span>
                    <span class="meta-value">{{ formatDate(bankCard.lastUsedAt) }}</span>
                  </div>
                </div>
              </div>

              <div class="card-footer">
                <div class="time-info">{{ formatDateTime(bankCard.createdAt) }}</div>
                <div class="action-buttons-card">
                  <el-button size="small" @click.stop="editBankCard(bankCard)">编辑</el-button>
                </div>
              </div>
            </div>
          </div>
        </div>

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

    <!-- 银行卡详情对话框 -->
    <el-dialog
      v-model="showBankCardDialog"
      title="银行卡详情"
      width="900px"
      @close="closeBankCardDialog"
    >
      <div v-if="selectedBankCard" class="bank-card-detail-dialog">
        <div class="detail-sections">
          <div class="detail-section">
            <h4>用户信息</h4>
            <div class="detail-content">
              <div class="user-info-detail">
                <img :src="selectedBankCard.user.avatar" :alt="selectedBankCard.user.nickname" class="user-avatar-large" />
                <div class="user-details-large">
                  <div class="user-name-large">{{ selectedBankCard.user.nickname }}</div>
                  <div class="user-id-large">用户ID: {{ selectedBankCard.user.id }}</div>
                  <div class="user-member-large">{{ selectedBankCard.user.memberLevel || '普通用户' }}</div>
                </div>
              </div>
            </div>
          </div>

          <div class="detail-section">
            <h4>银行卡信息</h4>
            <div class="detail-content">
              <div class="bank-card-info-grid">
                <div class="info-item">
                  <span class="label">银行名称:</span>
                  <span class="value">{{ selectedBankCard.bankName }}</span>
                </div>
                <div class="info-item">
                  <span class="label">卡号:</span>
                  <span class="value">**** **** **** {{ selectedBankCard.lastFourDigits }}</span>
                </div>
                <div class="info-item">
                  <span class="label">持卡人姓名:</span>
                  <span class="value">{{ selectedBankCard.holderName }}</span>
                </div>
                <div class="info-item">
                  <span class="label">卡类型:</span>
                  <span class="value">{{ selectedBankCard.cardType }}</span>
                </div>
                <div class="info-item">
                  <span class="label">绑定手机:</span>
                  <span class="value">{{ selectedBankCard.bindPhone || '未绑定' }}</span>
                </div>
                <div class="info-item">
                  <span class="label">验证状态:</span>
                  <el-tag :type="getVerifyStatusType(selectedBankCard.verifyStatus)">
                    {{ getVerifyStatusText(selectedBankCard.verifyStatus) }}
                  </el-tag>
                </div>
              </div>
            </div>
          </div>

          <div class="detail-section">
            <h4>使用统计</h4>
            <div class="detail-content">
              <div class="usage-stats">
                <div class="stat-item">
                  <span class="stat-label">交易次数:</span>
                  <span class="stat-value">{{ selectedBankCard.transactionCount }}</span>
                </div>
                <div class="stat-item">
                  <span class="stat-label">交易总额:</span>
                  <span class="stat-value">¥{{ selectedBankCard.totalTransactionAmount || 0 }}</span>
                </div>
                <div class="stat-item">
                  <span class="stat-label">最后使用:</span>
                  <span class="stat-value">{{ formatDateTime(selectedBankCard.lastUsedAt) }}</span>
                </div>
                <div class="stat-item">
                  <span class="stat-label">成功率:</span>
                  <span class="stat-value">{{ selectedBankCard.successRate || 100 }}%</span>
                </div>
              </div>
            </div>
          </div>

          <div class="detail-section">
            <h4>风险分析</h4>
            <div class="detail-content">
              <div class="risk-analysis">
                <div class="risk-level">
                  <span class="risk-label">风险等级:</span>
                  <el-tag :type="getRiskType(selectedBankCard.riskLevel)">
                    {{ getRiskText(selectedBankCard.riskLevel) }}
                  </el-tag>
                </div>
                <div v-if="selectedBankCard.riskFactors?.length" class="risk-factors">
                  <div class="risk-factors-title">风险因素:</div>
                  <div v-for="factor in selectedBankCard.riskFactors" :key="factor.type" class="risk-factor">
                    <el-tag :type="factor.level === 'high' ? 'danger' : factor.level === 'medium' ? 'warning' : 'info'" size="small">
                      {{ factor.description }}
                    </el-tag>
                  </div>
                </div>
                <div v-else class="no-risk">
                  <el-tag type="success">该银行卡暂无风险因素</el-tag>
                </div>
              </div>
            </div>
          </div>

          <div class="detail-section">
            <h4>操作日志</h4>
            <div class="detail-content">
              <div class="operation-logs">
                <div v-for="log in selectedBankCard.operationLogs || []" :key="log.id" class="log-item">
                  <div class="log-time">{{ formatDateTime(log.timestamp) }}</div>
                  <div class="log-action">{{ log.action }}</div>
                  <div class="log-operator">{{ log.operator }}</div>
                </div>
                <div v-if="!selectedBankCard.operationLogs?.length" class="no-logs">
                  暂无操作日志
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <template #footer>
        <el-button @click="closeBankCardDialog">关闭</el-button>
        <el-button type="primary" @click="editBankCard(selectedBankCard)">编辑银行卡</el-button>
        <el-button type="warning" @click="freezeBankCard(selectedBankCard)">冻结银行卡</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Refresh, Download, Warning, Document, Search, List, Grid, View, Edit, ArrowDown,
  CircleCheck, Lock, Delete, CreditCard
} from '@element-plus/icons-vue'

const router = useRouter()

// 响应式数据
const loading = ref(false)
const syncing = ref(false)
const exporting = ref(false)
const bankCards = ref([])
const selectedBankCards = ref([])
const viewMode = ref('table')
const currentPage = ref(1)
const pageSize = ref(20)
const totalCount = ref(0)
const showPreview = ref(true)
const showBankCardDialog = ref(false)
const selectedBankCard = ref(null)

// 银行卡统计数据
const bankCardStats = ref({
  totalCards: 856,
  verifiedCards: 798,
  riskCards: 12,
  monthlyTransactions: 3456
})

// 搜索参数
const searchParams = reactive({
  keyword: '',
  bankName: '',
  cardType: '',
  verifyStatus: '',
  dateRange: []
})

// 预览银行卡数据
const previewBankCards = ref([
  {
    id: 1,
    bankName: '招商银行',
    lastFourDigits: '8888',
    holderName: '张小明',
    cardType: '储蓄卡'
  },
  {
    id: 2,
    bankName: '工商银行',
    lastFourDigits: '6666',
    holderName: '李小华',
    cardType: '信用卡'
  }
])

// 模拟银行卡数据
const mockBankCards = ref([
  {
    id: 'BC001',
    user: {
      id: 'U001',
      nickname: '张小明',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=60&h=60&fit=crop&crop=face',
      memberLevel: 'VIP会员'
    },
    bankName: '招商银行',
    cardNumber: '6225880123456788',
    lastFourDigits: '6788',
    holderName: '张小明',
    cardType: '储蓄卡',
    bindPhone: '138****8888',
    verifyStatus: 'verified',
    riskLevel: 'safe',
    transactionCount: 25,
    totalTransactionAmount: 15680.50,
    lastUsedAt: '2024-03-22 15:30:00',
    successRate: 100,
    riskFactors: [],
    operationLogs: [
      {
        id: 1,
        timestamp: '2024-03-22 15:30:00',
        action: '充值操作',
        operator: '系统自动'
      },
      {
        id: 2,
        timestamp: '2024-03-20 10:15:00',
        action: '验证成功',
        operator: '系统验证'
      }
    ],
    createdAt: '2024-01-15 10:30:00',
    updatedAt: '2024-03-22 15:30:00'
  },
  {
    id: 'BC002',
    user: {
      id: 'U002',
      nickname: '李小华',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=60&h=60&fit=crop&crop=face',
      memberLevel: '普通用户'
    },
    bankName: '工商银行',
    cardNumber: '6212260123456666',
    lastFourDigits: '6666',
    holderName: '李小华',
    cardType: '信用卡',
    bindPhone: '139****9999',
    verifyStatus: 'pending',
    riskLevel: 'low',
    transactionCount: 3,
    totalTransactionAmount: 2350.00,
    lastUsedAt: '2024-03-18 14:20:00',
    successRate: 95,
    riskFactors: [
      { type: 'new_card', level: 'low', description: '新绑定银行卡' }
    ],
    operationLogs: [
      {
        id: 1,
        timestamp: '2024-03-18 14:20:00',
        action: '提现申请',
        operator: '用户操作'
      }
    ],
    createdAt: '2024-03-10 14:20:00',
    updatedAt: '2024-03-18 14:20:00'
  },
  {
    id: 'BC003',
    user: {
      id: 'U003',
      nickname: '王大锤',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=60&h=60&fit=crop&crop=face',
      memberLevel: '黄金会员'
    },
    bankName: '建设银行',
    cardNumber: '6367420123455555',
    lastFourDigits: '5555',
    holderName: '王大锤',
    cardType: '储蓄卡',
    bindPhone: '136****6666',
    verifyStatus: 'verified',
    riskLevel: 'safe',
    transactionCount: 18,
    totalTransactionAmount: 8960.00,
    lastUsedAt: '2024-03-21 09:15:00',
    successRate: 98,
    riskFactors: [],
    operationLogs: [
      {
        id: 1,
        timestamp: '2024-03-21 09:15:00',
        action: '充值操作',
        operator: '系统自动'
      }
    ],
    createdAt: '2024-02-05 09:15:00',
    updatedAt: '2024-03-21 09:15:00'
  },
  {
    id: 'BC004',
    user: {
      id: 'U004',
      nickname: '赵小美',
      avatar: 'https://images.unsplash.com/photo-1494790108755-2616b60ef77d?w=60&h=60&fit=crop&crop=face',
      memberLevel: '普通用户'
    },
    bankName: '农业银行',
    cardNumber: '6228480123454444',
    lastFourDigits: '4444',
    holderName: '赵小美',
    cardType: '储蓄卡',
    bindPhone: '150****5555',
    verifyStatus: 'failed',
    riskLevel: 'high',
    transactionCount: 1,
    totalTransactionAmount: 100.00,
    lastUsedAt: '2024-03-15 16:45:00',
    successRate: 60,
    riskFactors: [
      { type: 'verify_failed', level: 'high', description: '多次验证失败' },
      { type: 'suspicious_transaction', level: 'medium', description: '交易行为异常' }
    ],
    operationLogs: [
      {
        id: 1,
        timestamp: '2024-03-15 16:45:00',
        action: '验证失败',
        operator: '系统验证'
      }
    ],
    createdAt: '2024-03-15 16:45:00',
    updatedAt: '2024-03-15 16:45:00'
  }
])

// 方法
const loadBankCards = async () => {
  loading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))

    let filteredBankCards = [...mockBankCards.value]

    // 应用搜索过滤
    if (searchParams.keyword) {
      const keyword = searchParams.keyword.toLowerCase()
      filteredBankCards = filteredBankCards.filter(card =>
        card.user.nickname.toLowerCase().includes(keyword) ||
        card.holderName.toLowerCase().includes(keyword) ||
        card.lastFourDigits.includes(keyword)
      )
    }

    if (searchParams.bankName) {
      filteredBankCards = filteredBankCards.filter(card => card.bankName === searchParams.bankName)
    }

    if (searchParams.cardType) {
      filteredBankCards = filteredBankCards.filter(card => card.cardType === searchParams.cardType)
    }

    if (searchParams.verifyStatus) {
      filteredBankCards = filteredBankCards.filter(card => card.verifyStatus === searchParams.verifyStatus)
    }

    const startIndex = (currentPage.value - 1) * pageSize.value
    const endIndex = startIndex + pageSize.value

    bankCards.value = filteredBankCards.slice(startIndex, endIndex)
    totalCount.value = filteredBankCards.length

    console.log('💳 银行卡数据加载完成:', {
      总数: filteredBankCards.length,
      当前页: bankCards.value.length
    })

  } catch (error) {
    console.error('加载银行卡失败:', error)
    ElMessage.error('加载银行卡失败')
  } finally {
    loading.value = false
  }
}

const syncWithFrontend = async () => {
  syncing.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 1000))
    ElMessage.success('前台银行卡数据同步完成')
    loadBankCards()
  } catch (error) {
    ElMessage.error('同步失败')
  } finally {
    syncing.value = false
  }
}

const exportBankCardData = async () => {
  exporting.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 1000))
    ElMessage.success('银行卡数据导出成功')
  } finally {
    exporting.value = false
  }
}

const riskAnalysis = () => {
  ElMessage.info('银行卡风险分析功能开发中...')
}

const auditReport = () => {
  ElMessage.info('银行卡审计报告功能开发中...')
}

const handleSearch = () => {
  currentPage.value = 1
  loadBankCards()
}

const resetSearch = () => {
  Object.assign(searchParams, {
    keyword: '',
    bankName: '',
    cardType: '',
    verifyStatus: '',
    dateRange: []
  })
  handleSearch()
}

const handleSelectionChange = (selection) => {
  selectedBankCards.value = selection
}

const viewBankCard = (bankCard) => {
  selectedBankCard.value = bankCard
  showBankCardDialog.value = true
}

const editBankCard = (bankCard) => {
  ElMessage.info(`编辑银行卡: ${bankCard.id}`)
}

const freezeBankCard = (bankCard) => {
  ElMessage.info(`冻结银行卡: ${bankCard.id}`)
}

const handleAction = (command) => {
  const [action, cardId] = command.split('_')
  ElMessage.info(`执行操作: ${action} for ${cardId}`)
}

const closeBankCardDialog = () => {
  showBankCardDialog.value = false
  selectedBankCard.value = null
}

const handleSizeChange = (size) => {
  pageSize.value = size
  currentPage.value = 1
  loadBankCards()
}

const handleCurrentChange = (page) => {
  currentPage.value = page
  loadBankCards()
}

// 工具函数
const getVerifyStatusType = (status) => {
  const types = {
    'verified': 'success',
    'pending': 'warning',
    'failed': 'danger',
    'disabled': 'info'
  }
  return types[status] || 'info'
}

const getVerifyStatusText = (status) => {
  const texts = {
    'verified': '已验证',
    'pending': '待验证',
    'failed': '验证失败',
    'disabled': '已禁用'
  }
  return texts[status] || status
}

const getRiskType = (riskLevel) => {
  const types = {
    'safe': 'success',
    'low': 'info',
    'medium': 'warning',
    'high': 'danger'
  }
  return types[riskLevel] || 'info'
}

const getRiskText = (riskLevel) => {
  const texts = {
    'safe': '安全',
    'low': '低风险',
    'medium': '中风险',
    'high': '高风险'
  }
  return texts[riskLevel] || riskLevel
}

const formatDate = (dateStr) => {
  return new Date(dateStr).toLocaleDateString()
}

const formatDateTime = (dateTimeStr) => {
  return new Date(dateTimeStr).toLocaleString()
}

// 生命周期
onMounted(() => {
  console.log('🚀 银行卡管理系统初始化...')
  loadBankCards()

  setTimeout(() => {
    ElMessage({
      message: '💳 银行卡管理系统加载完成，实时监控资金安全',
      type: 'success',
      duration: 3000
    })
  }, 1000)
})
</script>

<style scoped>
.bank-card-management {
  padding: 20px;
  background: #f5f5f5;
  min-height: 100vh;
}

.page-header {
  margin-bottom: 20px;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.header-left h1 {
  margin: 0 0 5px 0;
  color: #303133;
  font-size: 24px;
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

.bank-card-stats-section {
  margin-bottom: 20px;
}

.stats-card {
  text-align: center;
}

.stats-content {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
}

.stats-icon {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
}

.stats-icon.total { background: rgba(64, 158, 255, 0.1); }
.stats-icon.active { background: rgba(103, 194, 58, 0.1); }
.stats-icon.risk { background: rgba(245, 108, 108, 0.1); }
.stats-icon.transaction { background: rgba(230, 162, 60, 0.1); }

.stats-info {
  text-align: left;
}

.stats-number {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
  line-height: 1;
}

.stats-label {
  font-size: 14px;
  color: #606266;
  margin-top: 4px;
}

.frontend-preview-section {
  margin-bottom: 20px;
}

.preview-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.bank-card-preview {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
  border-radius: 8px;
}

.mini-program-bank-card {
  width: 350px;
  background: white;
  border-radius: 20px;
  overflow: hidden;
  margin: 0 auto;
}

.bank-card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px;
  background: #4CAF50;
  color: white;
}

.header-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 500;
}

.add-card-btn {
  font-size: 14px;
  padding: 5px 10px;
  background: rgba(255,255,255,0.2);
  border-radius: 4px;
}

.bank-card-list-preview {
  padding: 15px;
}

.bank-card-item-preview {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 12px;
  padding: 15px;
  margin-bottom: 15px;
  color: white;
}

.card-visual {
  margin-bottom: 10px;
}

.card-type {
  font-size: 12px;
  opacity: 0.8;
  margin-bottom: 5px;
}

.card-number {
  font-size: 16px;
  font-weight: 500;
  letter-spacing: 2px;
  margin-bottom: 8px;
}

.card-holder {
  font-size: 14px;
  font-weight: 500;
  margin-bottom: 5px;
}

.card-brand {
  font-size: 12px;
  opacity: 0.8;
}

.card-actions-preview {
  display: flex;
  gap: 15px;
  font-size: 12px;
}

.action-recharge {
  color: #4CAF50;
}

.action-withdraw {
  color: #FF9800;
}

.action-delete {
  color: #F56C6C;
}

.search-section {
  margin-bottom: 20px;
}

.search-form {
  padding: 20px;
}

.search-actions {
  margin-top: 20px;
  text-align: right;
}

.bank-card-list-section {
  background: white;
}

.list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.user-info-cell {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-avatar-small {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
}

.user-details {
  flex: 1;
}

.user-name {
  font-size: 14px;
  font-weight: 500;
  color: #303133;
  margin-bottom: 2px;
}

.user-id {
  font-size: 12px;
  color: #909399;
}

.bank-card-info {
  font-size: 14px;
}

.bank-name {
  font-weight: 500;
  color: #303133;
  margin-bottom: 4px;
}

.card-number {
  color: #606266;
  font-family: monospace;
  font-size: 13px;
  margin-bottom: 4px;
}

.card-holder {
  color: #606266;
  font-size: 13px;
}

.transaction-count {
  color: #303133;
  font-weight: 500;
}

.action-buttons {
  display: flex;
  gap: 4px;
  align-items: center;
}

.cards-view {
  padding: 20px 0;
}

.bank-card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 20px;
}

.bank-card-card {
  border: 1px solid #EBEEF5;
  border-radius: 8px;
  overflow: hidden;
  background: white;
  transition: all 0.3s;
  cursor: pointer;
}

.bank-card-card:hover {
  border-color: #C0C4CC;
  box-shadow: 0 4px 12px rgba(0,0,0,0.15);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px;
  background: #f8f9fa;
  border-bottom: 1px solid #eee;
}

.user-info-header {
  display: flex;
  align-items: center;
  gap: 10px;
}

.user-avatar {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  object-fit: cover;
}

.card-content {
  padding: 15px;
}

.bank-card-visual {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 8px;
  padding: 15px;
  color: white;
  margin-bottom: 15px;
}

.card-brand {
  font-size: 12px;
  opacity: 0.8;
  margin-bottom: 8px;
}

.card-number-display {
  font-size: 16px;
  font-weight: 500;
  font-family: monospace;
  letter-spacing: 2px;
  margin-bottom: 8px;
}

.card-holder-display {
  font-size: 14px;
  font-weight: 500;
  margin-bottom: 5px;
}

.card-type-display {
  font-size: 12px;
  opacity: 0.8;
}

.bank-card-meta {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.meta-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12px;
}

.meta-label {
  color: #909399;
}

.meta-value {
  color: #303133;
  font-weight: 500;
}

.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px;
  background: #f8f9fa;
  border-top: 1px solid #eee;
}

.time-info {
  font-size: 12px;
  color: #909399;
}

.pagination-wrapper {
  margin-top: 20px;
  text-align: center;
}

.bank-card-detail-dialog {
  max-height: 70vh;
  overflow-y: auto;
}

.detail-sections {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.detail-section h4 {
  margin: 0 0 15px 0;
  color: #303133;
  font-size: 16px;
  border-bottom: 1px solid #eee;
  padding-bottom: 8px;
}

.detail-content {
  padding: 10px 0;
}

.user-info-detail {
  display: flex;
  align-items: center;
  gap: 15px;
}

.user-avatar-large {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  object-fit: cover;
}

.user-details-large {
  flex: 1;
}

.user-name-large {
  font-size: 18px;
  font-weight: 500;
  color: #303133;
  margin-bottom: 4px;
}

.user-id-large {
  font-size: 14px;
  color: #909399;
  margin-bottom: 4px;
}

.user-member-large {
  font-size: 14px;
  color: #67C23A;
  font-weight: 500;
}

.bank-card-info-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 15px;
}

.info-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 14px;
}

.label {
  color: #606266;
  font-weight: 500;
}

.value {
  color: #303133;
  text-align: right;
}

.usage-stats {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 15px;
}

.stat-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 14px;
}

.stat-label {
  color: #606266;
  font-weight: 500;
}

.stat-value {
  color: #303133;
  font-weight: 500;
}

.risk-analysis {
  padding: 10px 0;
}

.risk-level {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.risk-label {
  color: #606266;
  font-weight: 500;
}

.risk-factors-title {
  font-size: 14px;
  color: #606266;
  margin-bottom: 10px;
}

.risk-factors {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.risk-factor {
  display: flex;
  align-items: center;
}

.no-risk {
  text-align: center;
  padding: 20px;
}

.operation-logs {
  max-height: 200px;
  overflow-y: auto;
}

.log-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid #f0f0f0;
  font-size: 13px;
}

.log-time {
  color: #909399;
}

.log-action {
  color: #303133;
  font-weight: 500;
}

.log-operator {
  color: #606266;
}

.no-logs {
  text-align: center;
  padding: 20px;
  color: #909399;
}

.danger {
  color: #F56C6C;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .header-content {
    flex-direction: column;
    align-items: stretch;
    gap: 16px;
  }

  .header-actions {
    justify-content: center;
  }

  .mini-program-bank-card {
    width: 100%;
    max-width: 300px;
  }

  .bank-card-grid {
    grid-template-columns: 1fr;
  }

  .bank-card-info-grid {
    grid-template-columns: 1fr;
  }

  .usage-stats {
    grid-template-columns: 1fr;
  }
}
</style>