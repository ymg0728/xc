<template>
  <div class="transaction-management">
    <div class="page-header">
      <h1>交易管理</h1>
      <p>管理平台所有交易记录和流水</p>
    </div>

    <!-- 交易统计概览 -->
    <div class="transaction-stats">
      <el-row :gutter="20">
        <el-col :span="6">
          <el-card class="stat-card">
            <div class="stat-content">
              <div class="stat-icon today">
                <el-icon><Money /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-number">¥{{ formatNumber(stats.todayAmount) }}</div>
                <div class="stat-label">今日交易额</div>
                <div class="stat-count">{{ stats.todayCount }}笔</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stat-card">
            <div class="stat-content">
              <div class="stat-icon week">
                <el-icon><TrendCharts /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-number">¥{{ formatNumber(stats.weekAmount) }}</div>
                <div class="stat-label">本周交易额</div>
                <div class="stat-count">{{ stats.weekCount }}笔</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stat-card">
            <div class="stat-content">
              <div class="stat-icon month">
                <el-icon><DataLine /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-number">¥{{ formatNumber(stats.monthAmount) }}</div>
                <div class="stat-label">本月交易额</div>
                <div class="stat-count">{{ stats.monthCount }}笔</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stat-card">
            <div class="stat-content">
              <div class="stat-icon total">
                <el-icon><PieChart /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-number">¥{{ formatNumber(stats.totalAmount) }}</div>
                <div class="stat-label">累计交易额</div>
                <div class="stat-count">{{ formatNumber(stats.totalCount) }}笔</div>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 筛选搜索栏 -->
    <el-card class="filter-card">
      <el-form :model="filterForm" inline>
        <el-form-item label="交易类型">
          <el-select v-model="filterForm.type" placeholder="选择交易类型" clearable>
            <el-option label="支付" value="payment" />
            <el-option label="退款" value="refund" />
            <el-option label="提现" value="withdraw" />
            <el-option label="充值" value="recharge" />
            <el-option label="转账" value="transfer" />
          </el-select>
        </el-form-item>
        <el-form-item label="交易状态">
          <el-select v-model="filterForm.status" placeholder="选择状态" clearable>
            <el-option label="成功" value="success" />
            <el-option label="处理中" value="processing" />
            <el-option label="失败" value="failed" />
            <el-option label="已取消" value="cancelled" />
          </el-select>
        </el-form-item>
        <el-form-item label="支付方式">
          <el-select v-model="filterForm.paymentMethod" placeholder="选择支付方式" clearable>
            <el-option label="微信支付" value="wechat" />
            <el-option label="支付宝" value="alipay" />
            <el-option label="银行卡" value="bank" />
            <el-option label="余额支付" value="balance" />
          </el-select>
        </el-form-item>
        <el-form-item label="时间范围">
          <el-date-picker
            v-model="filterForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
          />
        </el-form-item>
        <el-form-item label="交易金额">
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
            placeholder="搜索交易号、用户ID或商品"
            clearable
            style="width: 200px;"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="searchTransactions">
            <el-icon><Search /></el-icon>
            搜索
          </el-button>
          <el-button @click="resetFilter">重置</el-button>
          <el-button type="success" @click="exportTransactions">
            <el-icon><Download /></el-icon>
            导出
          </el-button>
          <el-button type="warning" @click="refreshData">
            <el-icon><Refresh /></el-icon>
            刷新
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 交易列表 -->
    <el-card>
      <template #header>
        <div class="card-header">
          <span>交易记录</span>
          <div class="header-controls">
            <el-radio-group v-model="viewMode" size="small">
              <el-radio-button label="table">表格视图</el-radio-button>
              <el-radio-button label="card">卡片视图</el-radio-button>
            </el-radio-group>
          </div>
        </div>
      </template>

      <!-- 表格视图 -->
      <el-table
        v-if="viewMode === 'table'"
        v-loading="loading"
        :data="transactionList"
        stripe
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column label="交易号" width="180">
          <template #default="{ row }">
            <el-button type="text" @click="viewTransactionDetail(row)">
              {{ row.transactionNo }}
            </el-button>
          </template>
        </el-table-column>
        <el-table-column label="交易时间" width="160">
          <template #default="{ row }">
            <div>{{ row.createTime }}</div>
          </template>
        </el-table-column>
        <el-table-column label="交易类型" width="100">
          <template #default="{ row }">
            <el-tag :type="getTransactionTypeStyle(row.type)">
              {{ getTransactionTypeText(row.type) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="用户信息" width="150">
          <template #default="{ row }">
            <div class="user-info">
              <div class="user-name">{{ row.userName }}</div>
              <div class="user-id">ID: {{ row.userId }}</div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="商品/服务" min-width="200">
          <template #default="{ row }">
            <div class="product-info">
              <div class="product-name">{{ row.productName }}</div>
              <div class="order-no" v-if="row.orderNo">订单: {{ row.orderNo }}</div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="交易金额" width="120" align="right">
          <template #default="{ row }">
            <div class="amount-info">
              <div class="amount">¥{{ formatNumber(row.amount) }}</div>
              <div class="fee" v-if="row.fee > 0">手续费: ¥{{ formatNumber(row.fee) }}</div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="支付方式" width="120">
          <template #default="{ row }">
            <div class="payment-method">
              <el-icon class="payment-icon">
                <component :is="getPaymentIcon(row.paymentMethod)" />
              </el-icon>
              {{ getPaymentMethodText(row.paymentMethod) }}
            </div>
          </template>
        </el-table-column>
        <el-table-column label="交易状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="getStatusStyle(row.status)">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="160" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" size="small" @click="viewTransactionDetail(row)">
              查看详情
            </el-button>
            <el-button
              v-if="row.status === 'processing'"
              type="warning"
              size="small"
              @click="cancelTransaction(row)"
            >
              取消
            </el-button>
            <el-button
              v-if="row.status === 'failed'"
              type="success"
              size="small"
              @click="retryTransaction(row)"
            >
              重试
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 卡片视图 -->
      <div v-else class="card-view">
        <div v-loading="loading" class="transaction-cards">
          <el-card
            v-for="transaction in transactionList"
            :key="transaction.id"
            class="transaction-card"
            shadow="hover"
            @click="viewTransactionDetail(transaction)"
          >
            <div class="card-content">
              <div class="card-header">
                <div class="transaction-info">
                  <div class="transaction-no">{{ transaction.transactionNo }}</div>
                  <el-tag :type="getTransactionTypeStyle(transaction.type)" size="small">
                    {{ getTransactionTypeText(transaction.type) }}
                  </el-tag>
                </div>
                <div class="transaction-amount">¥{{ formatNumber(transaction.amount) }}</div>
              </div>
              <div class="card-body">
                <div class="user-product">
                  <div class="user">用户: {{ transaction.userName }}</div>
                  <div class="product">{{ transaction.productName }}</div>
                </div>
                <div class="payment-status">
                  <div class="payment">{{ getPaymentMethodText(transaction.paymentMethod) }}</div>
                  <el-tag :type="getStatusStyle(transaction.status)" size="small">
                    {{ getStatusText(transaction.status) }}
                  </el-tag>
                </div>
              </div>
              <div class="card-footer">
                <div class="transaction-time">{{ transaction.createTime }}</div>
                <div class="actions">
                  <el-button type="text" size="small" @click.stop="viewTransactionDetail(transaction)">
                    查看详情
                  </el-button>
                </div>
              </div>
            </div>
          </el-card>
        </div>
      </div>

      <!-- 分页 -->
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

    <!-- 交易详情对话框 -->
    <el-dialog
      v-model="detailDialogVisible"
      title="交易详情"
      width="800px"
    >
      <div v-if="selectedTransaction" class="transaction-detail">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="交易号">{{ selectedTransaction.transactionNo }}</el-descriptions-item>
          <el-descriptions-item label="交易时间">{{ selectedTransaction.createTime }}</el-descriptions-item>
          <el-descriptions-item label="交易类型">
            <el-tag :type="getTransactionTypeStyle(selectedTransaction.type)">
              {{ getTransactionTypeText(selectedTransaction.type) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="交易状态">
            <el-tag :type="getStatusStyle(selectedTransaction.status)">
              {{ getStatusText(selectedTransaction.status) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="用户信息">
            {{ selectedTransaction.userName }} (ID: {{ selectedTransaction.userId }})
          </el-descriptions-item>
          <el-descriptions-item label="支付方式">
            {{ getPaymentMethodText(selectedTransaction.paymentMethod) }}
          </el-descriptions-item>
          <el-descriptions-item label="交易金额">¥{{ formatNumber(selectedTransaction.amount) }}</el-descriptions-item>
          <el-descriptions-item label="手续费">¥{{ formatNumber(selectedTransaction.fee) }}</el-descriptions-item>
          <el-descriptions-item label="实际到账">¥{{ formatNumber(selectedTransaction.amount - selectedTransaction.fee) }}</el-descriptions-item>
          <el-descriptions-item label="订单号" v-if="selectedTransaction.orderNo">{{ selectedTransaction.orderNo }}</el-descriptions-item>
          <el-descriptions-item label="商品/服务" :span="2">{{ selectedTransaction.productName }}</el-descriptions-item>
          <el-descriptions-item label="交易描述" :span="2" v-if="selectedTransaction.description">
            {{ selectedTransaction.description }}
          </el-descriptions-item>
          <el-descriptions-item label="第三方交易号" v-if="selectedTransaction.thirdPartyNo">
            {{ selectedTransaction.thirdPartyNo }}
          </el-descriptions-item>
          <el-descriptions-item label="完成时间" v-if="selectedTransaction.finishTime">
            {{ selectedTransaction.finishTime }}
          </el-descriptions-item>
          <el-descriptions-item label="失败原因" v-if="selectedTransaction.failReason" :span="2">
            {{ selectedTransaction.failReason }}
          </el-descriptions-item>
        </el-descriptions>

        <!-- 交易时间线 -->
        <div class="transaction-timeline" v-if="selectedTransaction.timeline">
          <h4>交易时间线</h4>
          <el-timeline>
            <el-timeline-item
              v-for="(item, index) in selectedTransaction.timeline"
              :key="index"
              :timestamp="item.time"
              :type="item.type"
            >
              {{ item.description }}
            </el-timeline-item>
          </el-timeline>
        </div>
      </div>

      <template #footer>
        <el-button @click="detailDialogVisible = false">关闭</el-button>
        <el-button
          v-if="selectedTransaction && selectedTransaction.status === 'processing'"
          type="warning"
          @click="cancelTransaction(selectedTransaction)"
        >
          取消交易
        </el-button>
        <el-button
          v-if="selectedTransaction && selectedTransaction.status === 'failed'"
          type="success"
          @click="retryTransaction(selectedTransaction)"
        >
          重试交易
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Money,
  TrendCharts,
  DataLine,
  PieChart,
  Search,
  Download,
  Refresh
} from '@element-plus/icons-vue'

const loading = ref(false)
const detailDialogVisible = ref(false)
const selectedTransaction = ref(null)
const selectedTransactions = ref([])
const viewMode = ref('table')

// 统计数据
const stats = ref({
  todayAmount: 125680,
  todayCount: 342,
  weekAmount: 856420,
  weekCount: 2156,
  monthAmount: 3254780,
  monthCount: 8934,
  totalAmount: 15234567,
  totalCount: 45678
})

// 筛选表单
const filterForm = reactive({
  type: '',
  status: '',
  paymentMethod: '',
  dateRange: [],
  minAmount: null,
  maxAmount: null,
  keyword: ''
})

// 分页
const pagination = reactive({
  currentPage: 1,
  pageSize: 20,
  total: 1000
})

// 交易列表数据
const transactionList = ref([
  {
    id: 1,
    transactionNo: 'TXN20240115001',
    type: 'payment',
    status: 'success',
    amount: 2580,
    fee: 12.9,
    paymentMethod: 'wechat',
    userName: '张三',
    userId: 'U10001',
    productName: 'iPhone 14 Pro 256GB 深空黑色',
    orderNo: 'ORD20240115001',
    createTime: '2024-01-15 14:30:25',
    finishTime: '2024-01-15 14:30:28',
    thirdPartyNo: 'WX20240115001',
    description: '商品购买支付',
    timeline: [
      { time: '2024-01-15 14:30:25', type: 'primary', description: '用户发起支付' },
      { time: '2024-01-15 14:30:26', type: 'success', description: '调用微信支付接口' },
      { time: '2024-01-15 14:30:28', type: 'success', description: '支付成功，交易完成' }
    ]
  },
  {
    id: 2,
    transactionNo: 'TXN20240115002',
    type: 'refund',
    status: 'processing',
    amount: 890,
    fee: 0,
    paymentMethod: 'alipay',
    userName: '李四',
    userId: 'U10002',
    productName: '无线蓝牙耳机',
    orderNo: 'ORD20240115002',
    createTime: '2024-01-15 13:45:10',
    finishTime: '',
    thirdPartyNo: 'AL20240115002',
    description: '用户申请退款',
    timeline: [
      { time: '2024-01-15 13:45:10', type: 'primary', description: '用户申请退款' },
      { time: '2024-01-15 13:45:15', type: 'warning', description: '系统审核中' }
    ]
  },
  {
    id: 3,
    transactionNo: 'TXN20240115003',
    type: 'withdraw',
    status: 'failed',
    amount: 5000,
    fee: 25,
    paymentMethod: 'bank',
    userName: '王五',
    userId: 'U10003',
    productName: '提现到银行卡',
    orderNo: '',
    createTime: '2024-01-15 12:20:45',
    finishTime: '2024-01-15 12:25:30',
    thirdPartyNo: '',
    description: '用户申请提现',
    failReason: '银行卡信息有误，提现失败',
    timeline: [
      { time: '2024-01-15 12:20:45', type: 'primary', description: '用户申请提现' },
      { time: '2024-01-15 12:21:00', type: 'warning', description: '银行处理中' },
      { time: '2024-01-15 12:25:30', type: 'danger', description: '银行卡信息有误，提现失败' }
    ]
  },
  {
    id: 4,
    transactionNo: 'TXN20240115004',
    type: 'recharge',
    status: 'success',
    amount: 1000,
    fee: 0,
    paymentMethod: 'wechat',
    userName: '赵六',
    userId: 'U10004',
    productName: '账户充值',
    orderNo: '',
    createTime: '2024-01-15 11:10:30',
    finishTime: '2024-01-15 11:10:35',
    thirdPartyNo: 'WX20240115004',
    description: '用户账户充值',
    timeline: [
      { time: '2024-01-15 11:10:30', type: 'primary', description: '用户发起充值' },
      { time: '2024-01-15 11:10:32', type: 'success', description: '微信支付成功' },
      { time: '2024-01-15 11:10:35', type: 'success', description: '充值完成，余额已到账' }
    ]
  },
  {
    id: 5,
    transactionNo: 'TXN20240115005',
    type: 'transfer',
    status: 'success',
    amount: 500,
    fee: 2.5,
    paymentMethod: 'balance',
    userName: '孙七',
    userId: 'U10005',
    productName: '转账给好友',
    orderNo: '',
    createTime: '2024-01-15 10:30:15',
    finishTime: '2024-01-15 10:30:16',
    thirdPartyNo: '',
    description: '用户间转账',
    timeline: [
      { time: '2024-01-15 10:30:15', type: 'primary', description: '发起转账' },
      { time: '2024-01-15 10:30:16', type: 'success', description: '转账成功' }
    ]
  }
])

// 格式化数字
const formatNumber = (num) => {
  return num.toLocaleString()
}

// 获取交易类型样式
const getTransactionTypeStyle = (type) => {
  const styles = {
    payment: 'success',
    refund: 'warning',
    withdraw: 'info',
    recharge: 'primary',
    transfer: 'danger'
  }
  return styles[type] || 'info'
}

// 获取交易类型文本
const getTransactionTypeText = (type) => {
  const texts = {
    payment: '支付',
    refund: '退款',
    withdraw: '提现',
    recharge: '充值',
    transfer: '转账'
  }
  return texts[type] || '未知'
}

// 获取状态样式
const getStatusStyle = (status) => {
  const styles = {
    success: 'success',
    processing: 'warning',
    failed: 'danger',
    cancelled: 'info'
  }
  return styles[status] || 'info'
}

// 获取状态文本
const getStatusText = (status) => {
  const texts = {
    success: '成功',
    processing: '处理中',
    failed: '失败',
    cancelled: '已取消'
  }
  return texts[status] || '未知'
}

// 获取支付方式图标
const getPaymentIcon = (method) => {
  // 这里返回对应的图标组件名
  return 'Money'
}

// 获取支付方式文本
const getPaymentMethodText = (method) => {
  const texts = {
    wechat: '微信支付',
    alipay: '支付宝',
    bank: '银行卡',
    balance: '余额支付'
  }
  return texts[method] || '未知'
}

// 搜索交易
const searchTransactions = () => {
  loading.value = true
  setTimeout(() => {
    ElMessage.success('搜索完成')
    loading.value = false
  }, 1000)
}

// 重置筛选
const resetFilter = () => {
  Object.assign(filterForm, {
    type: '',
    status: '',
    paymentMethod: '',
    dateRange: [],
    minAmount: null,
    maxAmount: null,
    keyword: ''
  })
  searchTransactions()
}

// 导出交易记录
const exportTransactions = () => {
  try {
    const filteredData = transactionList.value
    const exportData = []

    // 添加表头
    exportData.push([
      '交易编号',
      '交易类型',
      '交易状态',
      '用户ID',
      '用户名称',
      '交易金额',
      '手续费',
      '实际金额',
      '支付方式',
      '商品名称',
      '订单号',
      '第三方交易号',
      '交易说明',
      '创建时间',
      '完成时间'
    ])

    // 添加数据行
    filteredData.forEach(transaction => {
      const actualAmount = transaction.type === 'refund'
        ? transaction.amount
        : transaction.amount - transaction.fee

      exportData.push([
        transaction.transactionNo,
        getTransactionTypeText(transaction.type),
        getStatusText(transaction.status),
        transaction.userId,
        transaction.userName,
        transaction.amount.toFixed(2),
        transaction.fee.toFixed(2),
        actualAmount.toFixed(2),
        getPaymentMethodText(transaction.paymentMethod),
        transaction.productName || '-',
        transaction.orderNo || '-',
        transaction.thirdPartyNo || '-',
        transaction.description || '-',
        transaction.createTime,
        transaction.finishTime || '-'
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
    link.setAttribute('download', `交易记录_${new Date().toISOString().slice(0, 10)}.csv`)
    link.style.visibility = 'hidden'

    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)

    // 统计数据
    const totalAmount = filteredData.reduce((sum, t) => sum + t.amount, 0)
    const totalFee = filteredData.reduce((sum, t) => sum + t.fee, 0)
    const typeStats = {}
    const statusStats = {}
    const paymentStats = {}

    filteredData.forEach(t => {
      // 统计交易类型
      typeStats[t.type] = (typeStats[t.type] || 0) + 1
      // 统计交易状态
      statusStats[t.status] = (statusStats[t.status] || 0) + 1
      // 统计支付方式
      paymentStats[t.paymentMethod] = (paymentStats[t.paymentMethod] || 0) + 1
    })

    ElMessage.success(`成功导出 ${filteredData.length} 条交易记录`)

    console.log('交易记录导出完成', {
      timestamp: new Date().toISOString(),
      recordCount: filteredData.length,
      totalAmount: totalAmount,
      totalFee: totalFee,
      netAmount: totalAmount - totalFee,
      typeDistribution: typeStats,
      statusDistribution: statusStats,
      paymentDistribution: paymentStats
    })

  } catch (error) {
    console.error('导出交易记录失败:', error)
    ElMessage.error('导出失败，请重试')
  }
}

// 刷新数据
const refreshData = () => {
  loading.value = true
  setTimeout(() => {
    ElMessage.success('数据刷新完成')
    loading.value = false
  }, 800)
}

// 处理选择变化
const handleSelectionChange = (selection) => {
  selectedTransactions.value = selection
}

// 查看交易详情
const viewTransactionDetail = (transaction) => {
  selectedTransaction.value = transaction
  detailDialogVisible.value = true
}

// 取消交易
const cancelTransaction = async (transaction) => {
  try {
    await ElMessageBox.confirm(
      `确定要取消交易 ${transaction.transactionNo} 吗？`,
      '确认操作',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    // 模拟API调用
    transaction.status = 'cancelled'
    ElMessage.success('交易已取消')
    detailDialogVisible.value = false
  } catch {
    // 用户取消操作
  }
}

// 重试交易
const retryTransaction = async (transaction) => {
  try {
    await ElMessageBox.confirm(
      `确定要重试交易 ${transaction.transactionNo} 吗？`,
      '确认操作',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    // 模拟API调用
    transaction.status = 'processing'
    ElMessage.success('交易重试中...')
    detailDialogVisible.value = false
  } catch {
    // 用户取消操作
  }
}

// 分页处理
const handleSizeChange = (val) => {
  pagination.pageSize = val
  searchTransactions()
}

const handleCurrentChange = (val) => {
  pagination.currentPage = val
  searchTransactions()
}

// 加载数据
const loadTransactionData = async () => {
  loading.value = true
  try {
    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 500))
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadTransactionData()
})
</script>

<style scoped>
.transaction-management {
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

.transaction-stats {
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

.stat-icon.today {
  background: linear-gradient(135deg, #67C23A, #85ce61);
}

.stat-icon.week {
  background: linear-gradient(135deg, #409EFF, #66b1ff);
}

.stat-icon.month {
  background: linear-gradient(135deg, #E6A23C, #ebb563);
}

.stat-icon.total {
  background: linear-gradient(135deg, #F56C6C, #f78989);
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

.stat-count {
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

.user-info {
  font-size: 14px;
}

.user-name {
  font-weight: bold;
  color: #303133;
}

.user-id {
  color: #909399;
  font-size: 12px;
}

.product-info {
  font-size: 14px;
}

.product-name {
  color: #303133;
  margin-bottom: 2px;
}

.order-no {
  color: #909399;
  font-size: 12px;
}

.amount-info {
  text-align: right;
}

.amount {
  font-weight: bold;
  color: #303133;
  font-size: 16px;
}

.fee {
  font-size: 12px;
  color: #909399;
}

.payment-method {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 14px;
}

.payment-icon {
  color: #409EFF;
}

.card-view {
  min-height: 400px;
}

.transaction-cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 20px;
}

.transaction-card {
  cursor: pointer;
  transition: all 0.3s ease;
}

.transaction-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
}

.card-content {
  padding: 5px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.transaction-info {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.transaction-no {
  font-weight: bold;
  color: #303133;
}

.transaction-amount {
  font-size: 20px;
  font-weight: bold;
  color: #F56C6C;
}

.card-body {
  margin-bottom: 15px;
}

.user-product {
  margin-bottom: 10px;
}

.user, .product {
  font-size: 14px;
  color: #606266;
  margin-bottom: 2px;
}

.payment-status {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.payment {
  font-size: 14px;
  color: #909399;
}

.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-top: 1px solid #ebeef5;
  padding-top: 10px;
}

.transaction-time {
  font-size: 12px;
  color: #909399;
}

.pagination-wrapper {
  margin-top: 20px;
  display: flex;
  justify-content: center;
}

.transaction-detail {
  max-height: 70vh;
  overflow-y: auto;
}

.transaction-timeline {
  margin-top: 20px;
}

.transaction-timeline h4 {
  margin: 0 0 15px 0;
  color: #303133;
}

@media (max-width: 768px) {
  .transaction-management {
    padding: 10px;
  }

  .transaction-stats :deep(.el-col) {
    margin-bottom: 10px;
  }

  .stat-content {
    flex-direction: column;
    text-align: center;
    gap: 8px;
  }

  .transaction-cards {
    grid-template-columns: 1fr;
  }

  .card-header {
    flex-direction: column;
    gap: 10px;
    align-items: flex-start;
  }
}
</style>