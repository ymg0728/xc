<template>
  <div class="withdraw-management">
    <div class="page-header">
      <h1>提现管理</h1>
      <p>管理用户提现申请和审核流程</p>
    </div>

    <!-- 提现统计概览 -->
    <div class="withdraw-stats">
      <el-row :gutter="20">
        <el-col :span="6">
          <el-card class="stat-card">
            <div class="stat-content">
              <div class="stat-icon pending">
                <el-icon><Clock /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-number">{{ stats.pendingCount }}</div>
                <div class="stat-label">待审核</div>
                <div class="stat-amount">¥{{ formatNumber(stats.pendingAmount) }}</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stat-card">
            <div class="stat-content">
              <div class="stat-icon processing">
                <el-icon><Loading /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-number">{{ stats.processingCount }}</div>
                <div class="stat-label">处理中</div>
                <div class="stat-amount">¥{{ formatNumber(stats.processingAmount) }}</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stat-card">
            <div class="stat-content">
              <div class="stat-icon today">
                <el-icon><SuccessFilled /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-number">{{ stats.todayCount }}</div>
                <div class="stat-label">今日完成</div>
                <div class="stat-amount">¥{{ formatNumber(stats.todayAmount) }}</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stat-card">
            <div class="stat-content">
              <div class="stat-icon total">
                <el-icon><Wallet /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-number">{{ formatNumber(stats.totalCount) }}</div>
                <div class="stat-label">累计提现</div>
                <div class="stat-amount">¥{{ formatNumber(stats.totalAmount) }}</div>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 筛选搜索栏 -->
    <el-card class="filter-card">
      <el-form :model="filterForm" inline>
        <el-form-item label="提现状态">
          <el-select v-model="filterForm.status" placeholder="选择状态" clearable>
            <el-option label="待审核" value="pending" />
            <el-option label="审核通过" value="approved" />
            <el-option label="处理中" value="processing" />
            <el-option label="已完成" value="completed" />
            <el-option label="已拒绝" value="rejected" />
            <el-option label="已取消" value="cancelled" />
          </el-select>
        </el-form-item>
        <el-form-item label="银行类型">
          <el-select v-model="filterForm.bankType" placeholder="选择银行" clearable>
            <el-option label="工商银行" value="ICBC" />
            <el-option label="建设银行" value="CCB" />
            <el-option label="农业银行" value="ABC" />
            <el-option label="中国银行" value="BOC" />
            <el-option label="招商银行" value="CMB" />
            <el-option label="其他银行" value="OTHER" />
          </el-select>
        </el-form-item>
        <el-form-item label="申请时间">
          <el-date-picker
            v-model="filterForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
          />
        </el-form-item>
        <el-form-item label="提现金额">
          <el-input-number
            v-model="filterForm.minAmount"
            :min="0"
            :precision="2"
            placeholder="最小金额"
            style="width: 120px; margin-right: 10px;"
          />
          <el-input-number
            v-model="filterForm.maxAmount"
            :min="0"
            :precision="2"
            placeholder="最大金额"
            style="width: 120px;"
          />
        </el-form-item>
        <el-form-item label="关键词">
          <el-input
            v-model="filterForm.keyword"
            placeholder="搜索用户名、手机号或银行卡号"
            clearable
            style="width: 200px;"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="searchWithdraws">
            <el-icon><Search /></el-icon>
            搜索
          </el-button>
          <el-button @click="resetFilter">重置</el-button>
          <el-button type="success" @click="batchApprove" :disabled="!selectedWithdraws.length">
            批量审核
          </el-button>
          <el-button type="info" @click="exportWithdraws">
            <el-icon><Download /></el-icon>
            导出
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 提现列表 -->
    <el-card>
      <template #header>
        <div class="card-header">
          <span>提现申请列表</span>
          <div class="header-controls">
            <el-button type="primary" @click="showSettings">
              <el-icon><Setting /></el-icon>
              提现设置
            </el-button>
          </div>
        </div>
      </template>

      <el-table
        v-loading="loading"
        :data="withdrawList"
        stripe
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column type="expand" width="30">
          <template #default="{ row }">
            <div class="expand-content">
              <div class="expand-section">
                <h4>银行卡信息</h4>
                <el-descriptions :column="2" size="small">
                  <el-descriptions-item label="银行名称">{{ row.bankName }}</el-descriptions-item>
                  <el-descriptions-item label="卡号">{{ maskBankCard(row.bankCard) }}</el-descriptions-item>
                  <el-descriptions-item label="开户名">{{ row.accountName }}</el-descriptions-item>
                  <el-descriptions-item label="开户行">{{ row.bankBranch }}</el-descriptions-item>
                </el-descriptions>
              </div>
              <div class="expand-section" v-if="row.auditRecord">
                <h4>审核记录</h4>
                <el-descriptions :column="2" size="small">
                  <el-descriptions-item label="审核员">{{ row.auditRecord.auditor }}</el-descriptions-item>
                  <el-descriptions-item label="审核时间">{{ row.auditRecord.auditTime }}</el-descriptions-item>
                  <el-descriptions-item label="审核意见" span="2">{{ row.auditRecord.auditNote }}</el-descriptions-item>
                </el-descriptions>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="申请时间" width="160">
          <template #default="{ row }">
            {{ row.createTime }}
          </template>
        </el-table-column>
        <el-table-column label="用户信息" width="180">
          <template #default="{ row }">
            <div class="user-info">
              <div class="user-name">{{ row.userName }}</div>
              <div class="user-phone">{{ row.userPhone }}</div>
              <div class="user-id">ID: {{ row.userId }}</div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="提现金额" width="140" align="right">
          <template #default="{ row }">
            <div class="amount-info">
              <div class="amount">¥{{ formatNumber(row.amount) }}</div>
              <div class="fee">手续费: ¥{{ formatNumber(row.fee) }}</div>
              <div class="actual-amount">实到: ¥{{ formatNumber(row.amount - row.fee) }}</div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="银行信息" width="200">
          <template #default="{ row }">
            <div class="bank-info">
              <div class="bank-name">{{ row.bankName }}</div>
              <div class="bank-card">{{ maskBankCard(row.bankCard) }}</div>
              <div class="account-name">{{ row.accountName }}</div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="提现状态" width="120" align="center">
          <template #default="{ row }">
            <el-tag :type="getStatusStyle(row.status)">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="完成时间" width="160">
          <template #default="{ row }">
            {{ row.finishTime || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <div class="action-buttons">
              <el-button type="primary" size="small" @click="viewWithdrawDetail(row)">
                查看详情
              </el-button>
              <el-button
                v-if="row.status === 'pending'"
                type="success"
                size="small"
                @click="approveWithdraw(row)"
              >
                审核
              </el-button>
              <el-button
                v-if="row.status === 'approved'"
                type="warning"
                size="small"
                @click="processWithdraw(row)"
              >
                处理
              </el-button>
              <el-button
                v-if="['pending', 'approved'].includes(row.status)"
                type="danger"
                size="small"
                @click="rejectWithdraw(row)"
              >
                拒绝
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

    <!-- 提现详情对话框 -->
    <el-dialog
      v-model="detailDialogVisible"
      title="提现详情"
      width="800px"
    >
      <div v-if="selectedWithdraw" class="withdraw-detail">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="申请编号">{{ selectedWithdraw.withdrawNo }}</el-descriptions-item>
          <el-descriptions-item label="申请时间">{{ selectedWithdraw.createTime }}</el-descriptions-item>
          <el-descriptions-item label="用户信息">
            {{ selectedWithdraw.userName }} ({{ selectedWithdraw.userPhone }})
          </el-descriptions-item>
          <el-descriptions-item label="用户ID">{{ selectedWithdraw.userId }}</el-descriptions-item>
          <el-descriptions-item label="提现金额">¥{{ formatNumber(selectedWithdraw.amount) }}</el-descriptions-item>
          <el-descriptions-item label="手续费">¥{{ formatNumber(selectedWithdraw.fee) }}</el-descriptions-item>
          <el-descriptions-item label="实际到账">¥{{ formatNumber(selectedWithdraw.amount - selectedWithdraw.fee) }}</el-descriptions-item>
          <el-descriptions-item label="当前状态">
            <el-tag :type="getStatusStyle(selectedWithdraw.status)">
              {{ getStatusText(selectedWithdraw.status) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="银行名称">{{ selectedWithdraw.bankName }}</el-descriptions-item>
          <el-descriptions-item label="银行卡号">{{ selectedWithdraw.bankCard }}</el-descriptions-item>
          <el-descriptions-item label="开户名">{{ selectedWithdraw.accountName }}</el-descriptions-item>
          <el-descriptions-item label="开户行">{{ selectedWithdraw.bankBranch }}</el-descriptions-item>
          <el-descriptions-item label="申请说明" :span="2" v-if="selectedWithdraw.remark">
            {{ selectedWithdraw.remark }}
          </el-descriptions-item>
          <el-descriptions-item label="完成时间" v-if="selectedWithdraw.finishTime">
            {{ selectedWithdraw.finishTime }}
          </el-descriptions-item>
          <el-descriptions-item label="失败原因" v-if="selectedWithdraw.failReason" :span="2">
            {{ selectedWithdraw.failReason }}
          </el-descriptions-item>
        </el-descriptions>

        <!-- 操作记录 -->
        <div class="operation-log" v-if="selectedWithdraw.operationLog">
          <h4>操作记录</h4>
          <el-timeline>
            <el-timeline-item
              v-for="(log, index) in selectedWithdraw.operationLog"
              :key="index"
              :timestamp="log.time"
              :type="log.type"
            >
              <strong>{{ log.operator }}</strong> {{ log.action }}
              <div v-if="log.note" class="log-note">备注：{{ log.note }}</div>
            </el-timeline-item>
          </el-timeline>
        </div>
      </div>

      <template #footer>
        <el-button @click="detailDialogVisible = false">关闭</el-button>
        <el-button
          v-if="selectedWithdraw && selectedWithdraw.status === 'pending'"
          type="success"
          @click="approveWithdraw(selectedWithdraw)"
        >
          审核通过
        </el-button>
        <el-button
          v-if="selectedWithdraw && selectedWithdraw.status === 'approved'"
          type="warning"
          @click="processWithdraw(selectedWithdraw)"
        >
          开始处理
        </el-button>
        <el-button
          v-if="selectedWithdraw && ['pending', 'approved'].includes(selectedWithdraw.status)"
          type="danger"
          @click="rejectWithdraw(selectedWithdraw)"
        >
          拒绝申请
        </el-button>
      </template>
    </el-dialog>

    <!-- 审核对话框 -->
    <el-dialog
      v-model="auditDialogVisible"
      title="提现审核"
      width="500px"
    >
      <el-form :model="auditForm" label-width="100px">
        <el-form-item label="审核结果">
          <el-radio-group v-model="auditForm.result">
            <el-radio label="approved">审核通过</el-radio>
            <el-radio label="rejected">审核拒绝</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="审核意见">
          <el-input
            v-model="auditForm.note"
            type="textarea"
            rows="3"
            placeholder="请输入审核意见"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="auditDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitAudit">提交审核</el-button>
      </template>
    </el-dialog>

    <!-- 提现设置对话框 -->
    <el-dialog
      v-model="settingsDialogVisible"
      title="提现设置"
      width="600px"
    >
      <el-form :model="settingsForm" label-width="120px">
        <el-form-item label="最小提现金额">
          <el-input-number
            v-model="settingsForm.minAmount"
            :min="1"
            :precision="2"
            controls-position="right"
          />
          <span style="margin-left: 10px; color: #909399;">元</span>
        </el-form-item>
        <el-form-item label="最大提现金额">
          <el-input-number
            v-model="settingsForm.maxAmount"
            :min="1"
            :precision="2"
            controls-position="right"
          />
          <span style="margin-left: 10px; color: #909399;">元</span>
        </el-form-item>
        <el-form-item label="手续费率">
          <el-input-number
            v-model="settingsForm.feeRate"
            :min="0"
            :max="100"
            :precision="2"
            controls-position="right"
          />
          <span style="margin-left: 10px; color: #909399;">%</span>
        </el-form-item>
        <el-form-item label="免手续费额度">
          <el-input-number
            v-model="settingsForm.freeFeeAmount"
            :min="0"
            :precision="2"
            controls-position="right"
          />
          <span style="margin-left: 10px; color: #909399;">元</span>
        </el-form-item>
        <el-form-item label="工作日处理">
          <el-switch v-model="settingsForm.workdayOnly" />
          <span style="margin-left: 10px; color: #909399;">仅工作日处理提现</span>
        </el-form-item>
        <el-form-item label="自动审核">
          <el-switch v-model="settingsForm.autoAudit" />
          <span style="margin-left: 10px; color: #909399;">小额提现自动审核</span>
        </el-form-item>
        <el-form-item label="自动审核额度">
          <el-input-number
            v-model="settingsForm.autoAuditAmount"
            :min="0"
            :precision="2"
            :disabled="!settingsForm.autoAudit"
            controls-position="right"
          />
          <span style="margin-left: 10px; color: #909399;">元以下自动审核</span>
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="settingsDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveSettings">保存设置</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Clock,
  Loading,
  SuccessFilled,
  Wallet,
  Search,
  Download,
  Setting
} from '@element-plus/icons-vue'

const loading = ref(false)
const detailDialogVisible = ref(false)
const auditDialogVisible = ref(false)
const settingsDialogVisible = ref(false)
const selectedWithdraw = ref(null)
const selectedWithdraws = ref([])

// 统计数据
const stats = ref({
  pendingCount: 23,
  pendingAmount: 125680,
  processingCount: 8,
  processingAmount: 56420,
  todayCount: 45,
  todayAmount: 234570,
  totalCount: 15678,
  totalAmount: 8765432
})

// 筛选表单
const filterForm = reactive({
  status: '',
  bankType: '',
  dateRange: [],
  minAmount: null,
  maxAmount: null,
  keyword: ''
})

// 审核表单
const auditForm = reactive({
  result: 'approved',
  note: ''
})

// 设置表单
const settingsForm = reactive({
  minAmount: 100,
  maxAmount: 50000,
  feeRate: 0.5,
  freeFeeAmount: 1000,
  workdayOnly: true,
  autoAudit: true,
  autoAuditAmount: 5000
})

// 分页
const pagination = reactive({
  currentPage: 1,
  pageSize: 20,
  total: 500
})

// 提现列表数据
const withdrawList = ref([
  {
    id: 1,
    withdrawNo: 'WD20240115001',
    userId: 'U10001',
    userName: '张三',
    userPhone: '13800138001',
    amount: 5000,
    fee: 25,
    bankName: '工商银行',
    bankCard: '6212261234567890123',
    accountName: '张三',
    bankBranch: '北京朝阳支行',
    status: 'pending',
    createTime: '2024-01-15 14:30:25',
    finishTime: '',
    remark: '提现用于购买生活用品',
    failReason: '',
    auditRecord: null,
    operationLog: [
      {
        time: '2024-01-15 14:30:25',
        type: 'primary',
        operator: '用户',
        action: '提交提现申请',
        note: '申请金额：¥5000'
      }
    ]
  },
  {
    id: 2,
    withdrawNo: 'WD20240115002',
    userId: 'U10002',
    userName: '李四',
    userPhone: '13800138002',
    amount: 2000,
    fee: 10,
    bankName: '建设银行',
    bankCard: '6217001234567890123',
    accountName: '李四',
    bankBranch: '上海浦东支行',
    status: 'approved',
    createTime: '2024-01-15 13:45:10',
    finishTime: '',
    remark: '',
    failReason: '',
    auditRecord: {
      auditor: '管理员A',
      auditTime: '2024-01-15 14:00:00',
      auditNote: '信息核验无误，审核通过'
    },
    operationLog: [
      {
        time: '2024-01-15 13:45:10',
        type: 'primary',
        operator: '用户',
        action: '提交提现申请',
        note: '申请金额：¥2000'
      },
      {
        time: '2024-01-15 14:00:00',
        type: 'success',
        operator: '管理员A',
        action: '审核通过',
        note: '信息核验无误'
      }
    ]
  },
  {
    id: 3,
    withdrawNo: 'WD20240115003',
    userId: 'U10003',
    userName: '王五',
    userPhone: '13800138003',
    amount: 10000,
    fee: 50,
    bankName: '农业银行',
    bankCard: '6228001234567890123',
    accountName: '王五',
    bankBranch: '广州天河支行',
    status: 'processing',
    createTime: '2024-01-15 12:20:45',
    finishTime: '',
    remark: '紧急提现',
    failReason: '',
    auditRecord: {
      auditor: '管理员B',
      auditTime: '2024-01-15 12:35:00',
      auditNote: '大额提现，已审核通过'
    },
    operationLog: [
      {
        time: '2024-01-15 12:20:45',
        type: 'primary',
        operator: '用户',
        action: '提交提现申请',
        note: '申请金额：¥10000'
      },
      {
        time: '2024-01-15 12:35:00',
        type: 'success',
        operator: '管理员B',
        action: '审核通过',
        note: '大额提现，已审核通过'
      },
      {
        time: '2024-01-15 13:00:00',
        type: 'warning',
        operator: '系统',
        action: '开始处理',
        note: '已提交银行处理'
      }
    ]
  },
  {
    id: 4,
    withdrawNo: 'WD20240115004',
    userId: 'U10004',
    userName: '赵六',
    userPhone: '13800138004',
    amount: 3000,
    fee: 15,
    bankName: '招商银行',
    bankCard: '6225801234567890123',
    accountName: '赵六',
    bankBranch: '深圳南山支行',
    status: 'completed',
    createTime: '2024-01-15 11:10:30',
    finishTime: '2024-01-15 15:30:20',
    remark: '',
    failReason: '',
    auditRecord: {
      auditor: '系统自动',
      auditTime: '2024-01-15 11:11:00',
      auditNote: '小额提现自动审核通过'
    },
    operationLog: [
      {
        time: '2024-01-15 11:10:30',
        type: 'primary',
        operator: '用户',
        action: '提交提现申请',
        note: '申请金额：¥3000'
      },
      {
        time: '2024-01-15 11:11:00',
        type: 'success',
        operator: '系统自动',
        action: '自动审核通过',
        note: '小额提现自动审核'
      },
      {
        time: '2024-01-15 11:15:00',
        type: 'warning',
        operator: '系统',
        action: '开始处理',
        note: '已提交银行处理'
      },
      {
        time: '2024-01-15 15:30:20',
        type: 'success',
        operator: '系统',
        action: '提现完成',
        note: '银行处理成功，资金已到账'
      }
    ]
  },
  {
    id: 5,
    withdrawNo: 'WD20240115005',
    userId: 'U10005',
    userName: '孙七',
    userPhone: '13800138005',
    amount: 8000,
    fee: 40,
    bankName: '中国银行',
    bankCard: '6217661234567890123',
    accountName: '孙七',
    bankBranch: '杭州西湖支行',
    status: 'rejected',
    createTime: '2024-01-15 10:30:15',
    finishTime: '2024-01-15 11:00:00',
    remark: '急需用钱',
    failReason: '银行卡信息与实名认证不符',
    auditRecord: {
      auditor: '管理员C',
      auditTime: '2024-01-15 11:00:00',
      auditNote: '银行卡信息与实名认证不符，请核实后重新申请'
    },
    operationLog: [
      {
        time: '2024-01-15 10:30:15',
        type: 'primary',
        operator: '用户',
        action: '提交提现申请',
        note: '申请金额：¥8000'
      },
      {
        time: '2024-01-15 11:00:00',
        type: 'danger',
        operator: '管理员C',
        action: '审核拒绝',
        note: '银行卡信息与实名认证不符'
      }
    ]
  }
])

// 格式化数字
const formatNumber = (num) => {
  return num.toLocaleString()
}

// 遮盖银行卡号
const maskBankCard = (cardNo) => {
  if (!cardNo) return ''
  return cardNo.replace(/(\d{4})\d*(\d{4})/, '$1****$2')
}

// 获取状态样式
const getStatusStyle = (status) => {
  const styles = {
    pending: 'warning',
    approved: 'primary',
    processing: 'info',
    completed: 'success',
    rejected: 'danger',
    cancelled: 'info'
  }
  return styles[status] || 'info'
}

// 获取状态文本
const getStatusText = (status) => {
  const texts = {
    pending: '待审核',
    approved: '审核通过',
    processing: '处理中',
    completed: '已完成',
    rejected: '已拒绝',
    cancelled: '已取消'
  }
  return texts[status] || '未知'
}

// 搜索提现记录
const searchWithdraws = () => {
  loading.value = true
  setTimeout(() => {
    ElMessage.success('搜索完成')
    loading.value = false
  }, 1000)
}

// 重置筛选
const resetFilter = () => {
  Object.assign(filterForm, {
    status: '',
    bankType: '',
    dateRange: [],
    minAmount: null,
    maxAmount: null,
    keyword: ''
  })
  searchWithdraws()
}

// 批量审核
const batchApprove = async () => {
  try {
    await ElMessageBox.confirm(
      `确定要批量审核选中的 ${selectedWithdraws.value.length} 个提现申请吗？`,
      '确认操作',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    // 模拟API调用
    selectedWithdraws.value.forEach(withdraw => {
      if (withdraw.status === 'pending') {
        withdraw.status = 'approved'
        withdraw.auditRecord = {
          auditor: '当前管理员',
          auditTime: new Date().toLocaleString(),
          auditNote: '批量审核通过'
        }
      }
    })

    ElMessage.success(`批量审核 ${selectedWithdraws.value.length} 个申请成功`)
    selectedWithdraws.value = []
  } catch {
    // 用户取消操作
  }
}

// 导出提现记录
const exportWithdraws = () => {
  try {
    const filteredData = withdrawList.value
    const exportData = []

    // 添加表头
    exportData.push([
      '提现编号',
      '用户ID',
      '用户名称',
      '手机号',
      '提现金额',
      '手续费',
      '实际到账',
      '银行名称',
      '银行卡号',
      '开户名',
      '开户行',
      '提现状态',
      '申请时间',
      '完成旲间',
      '审核员',
      '审核意见',
      '申请说明',
      '失败原因'
    ])

    // 添加数据行
    filteredData.forEach(withdraw => {
      exportData.push([
        withdraw.withdrawNo,
        withdraw.userId,
        withdraw.userName,
        withdraw.userPhone,
        withdraw.amount.toFixed(2),
        withdraw.fee.toFixed(2),
        (withdraw.amount - withdraw.fee).toFixed(2),
        withdraw.bankName,
        withdraw.bankCard,
        withdraw.accountName,
        withdraw.bankBranch,
        getStatusText(withdraw.status),
        withdraw.createTime,
        withdraw.finishTime || '-',
        withdraw.auditRecord?.auditor || '-',
        withdraw.auditRecord?.auditNote || '-',
        withdraw.remark || '-',
        withdraw.failReason || '-'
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
    link.setAttribute('download', `提现记录_${new Date().toISOString().slice(0, 10)}.csv`)
    link.style.visibility = 'hidden'

    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)

    // 统计数据
    const totalAmount = filteredData.reduce((sum, w) => sum + w.amount, 0)
    const totalFee = filteredData.reduce((sum, w) => sum + w.fee, 0)
    const statusStats = {}
    filteredData.forEach(w => {
      statusStats[w.status] = (statusStats[w.status] || 0) + 1
    })

    ElMessage.success(`成功导出 ${filteredData.length} 条提现记录`)

    console.log('提现记录导出完成', {
      timestamp: new Date().toISOString(),
      recordCount: filteredData.length,
      totalAmount: totalAmount,
      totalFee: totalFee,
      netAmount: totalAmount - totalFee,
      statusDistribution: statusStats
    })

  } catch (error) {
    console.error('导出提现记录失败:', error)
    ElMessage.error('导出失败，请重试')
  }
}

// 处理选择变化
const handleSelectionChange = (selection) => {
  selectedWithdraws.value = selection
}

// 查看提现详情
const viewWithdrawDetail = (withdraw) => {
  selectedWithdraw.value = withdraw
  detailDialogVisible.value = true
}

// 审核提现
const approveWithdraw = (withdraw) => {
  selectedWithdraw.value = withdraw
  auditForm.result = 'approved'
  auditForm.note = ''
  auditDialogVisible.value = true
}

// 处理提现
const processWithdraw = async (withdraw) => {
  try {
    await ElMessageBox.confirm(
      `确定要开始处理提现申请 ${withdraw.withdrawNo} 吗？`,
      '确认操作',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    // 模拟API调用
    withdraw.status = 'processing'
    ElMessage.success('提现处理已开始')
    detailDialogVisible.value = false
  } catch {
    // 用户取消操作
  }
}

// 拒绝提现
const rejectWithdraw = (withdraw) => {
  selectedWithdraw.value = withdraw
  auditForm.result = 'rejected'
  auditForm.note = ''
  auditDialogVisible.value = true
}

// 提交审核
const submitAudit = () => {
  if (!auditForm.note.trim()) {
    ElMessage.warning('请输入审核意见')
    return
  }

  selectedWithdraw.value.status = auditForm.result
  selectedWithdraw.value.auditRecord = {
    auditor: '当前管理员',
    auditTime: new Date().toLocaleString(),
    auditNote: auditForm.note
  }

  if (auditForm.result === 'rejected') {
    selectedWithdraw.value.failReason = auditForm.note
    selectedWithdraw.value.finishTime = new Date().toLocaleString()
  }

  ElMessage.success(auditForm.result === 'approved' ? '审核通过' : '审核拒绝')
  auditDialogVisible.value = false
  detailDialogVisible.value = false
}

// 显示设置
const showSettings = () => {
  settingsDialogVisible.value = true
}

// 保存设置
const saveSettings = () => {
  ElMessage.success('设置保存成功')
  settingsDialogVisible.value = false
}

// 分页处理
const handleSizeChange = (val) => {
  pagination.pageSize = val
  searchWithdraws()
}

const handleCurrentChange = (val) => {
  pagination.currentPage = val
  searchWithdraws()
}

// 加载数据
const loadWithdrawData = async () => {
  loading.value = true
  try {
    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 500))
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadWithdrawData()
})
</script>

<style scoped>
.withdraw-management {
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

.withdraw-stats {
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

.stat-icon.pending {
  background: linear-gradient(135deg, #E6A23C, #F7BA2A);
}

.stat-icon.processing {
  background: linear-gradient(135deg, #409EFF, #66b1ff);
}

.stat-icon.today {
  background: linear-gradient(135deg, #67C23A, #85ce61);
}

.stat-icon.total {
  background: linear-gradient(135deg, #909399, #b1b3b8);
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

.stat-amount {
  font-size: 12px;
  color: #606266;
  font-weight: bold;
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

.expand-section {
  margin-bottom: 20px;
}

.expand-section:last-child {
  margin-bottom: 0;
}

.expand-section h4 {
  margin: 0 0 10px 0;
  color: #303133;
  font-size: 16px;
}

.user-info {
  font-size: 14px;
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

.amount-info {
  text-align: right;
}

.amount {
  font-weight: bold;
  color: #303133;
  font-size: 16px;
  margin-bottom: 2px;
}

.fee, .actual-amount {
  font-size: 12px;
  color: #909399;
  margin-bottom: 1px;
}

.bank-info {
  font-size: 14px;
}

.bank-name {
  font-weight: bold;
  color: #303133;
  margin-bottom: 2px;
}

.bank-card, .account-name {
  color: #606266;
  font-size: 12px;
  margin-bottom: 1px;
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

.withdraw-detail {
  max-height: 70vh;
  overflow-y: auto;
}

.operation-log {
  margin-top: 20px;
}

.operation-log h4 {
  margin: 0 0 15px 0;
  color: #303133;
  font-size: 16px;
}

.log-note {
  color: #909399;
  font-size: 12px;
  margin-top: 4px;
}

@media (max-width: 768px) {
  .withdraw-management {
    padding: 10px;
  }

  .withdraw-stats :deep(.el-col) {
    margin-bottom: 10px;
  }

  .stat-content {
    flex-direction: column;
    text-align: center;
    gap: 8px;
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
}
</style>