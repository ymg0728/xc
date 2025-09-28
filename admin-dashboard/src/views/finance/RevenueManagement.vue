<template>
  <div class="revenue-management">
    <div class="page-header">
      <h1>收入管理</h1>
      <p>管理和查看所有收入源，包括销售收入、会员费等</p>
    </div>

    <el-card v-loading="loading">
      <div class="toolbar">
        <el-row :gutter="20">
          <el-col :span="6">
            <el-select v-model="filterType" placeholder="收入类型" style="width: 100%;">
              <el-option label="全部" value="all" />
              <el-option label="商品销售" value="product" />
              <el-option label="会员服务" value="membership" />
              <el-option label="广告收入" value="advertising" />
              <el-option label="其他收入" value="other" />
            </el-select>
          </el-col>
          <el-col :span="8">
            <el-date-picker
              v-model="dateRange"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              style="width: 100%;"
              @change="handleDateChange"
            />
          </el-col>
          <el-col :span="4">
            <el-button type="primary" @click="handleSearch">查询</el-button>
          </el-col>
          <el-col :span="6">
            <el-button type="success" @click="handleExport">导出数据</el-button>
            <el-button type="info" @click="handleRefresh">刷新</el-button>
          </el-col>
        </el-row>
      </div>

      <div class="summary-cards">
        <el-row :gutter="20">
          <el-col :span="6" v-for="summary in summaryData" :key="summary.title">
            <el-card class="summary-card">
              <div class="summary-content">
                <div class="summary-icon" :style="{ color: summary.color }">
                  <i :class="summary.icon"></i>
                </div>
                <div class="summary-info">
                  <h3>{{ summary.value }}</h3>
                  <p>{{ summary.title }}</p>
                </div>
              </div>
            </el-card>
          </el-col>
        </el-row>
      </div>

      <el-table :data="revenueList" style="width: 100%" stripe>
        <el-table-column prop="id" label="收入ID" width="120" />
        <el-table-column prop="type" label="收入类型" width="120">
          <template #default="{ row }">
            <el-tag :type="getTypeColor(row.type)">{{ getTypeText(row.type) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="source" label="收入源" width="150" />
        <el-table-column prop="amount" label="收入金额" width="120">
          <template #default="{ row }">
            <span style="color: #67C23A; font-weight: bold;">￥{{ row.amount }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="commission" label="手续费" width="100" />
        <el-table-column prop="netAmount" label="实际到账" width="120">
          <template #default="{ row }">
            <span style="color: #409EFF; font-weight: bold;">￥{{ row.netAmount }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="time" label="收入时间" width="160" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusColor(row.status)">{{ getStatusText(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150">
          <template #default="{ row }">
            <el-button type="primary" size="small" @click="handleView(row)">查看</el-button>
            <el-button type="info" size="small" @click="handleExportSingle(row)">导出</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="total"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>

      <!-- 收入记录详情模态框 -->
      <el-dialog
        v-model="showViewModal"
        title="收入记录详情"
        width="800px"
        :close-on-click-modal="false"
      >
        <div v-loading="viewLoading" class="revenue-detail">
          <el-descriptions :column="2" border>
            <el-descriptions-item label="收入ID">{{ currentRevenue.id }}</el-descriptions-item>
            <el-descriptions-item label="收入类型">
              <el-tag :type="getTypeColor(currentRevenue.type)">{{ getTypeText(currentRevenue.type) }}</el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="收入源">{{ currentRevenue.source }}</el-descriptions-item>
            <el-descriptions-item label="关联订单">{{ currentRevenue.orderId }}</el-descriptions-item>
            <el-descriptions-item label="收入金额">
              <span style="color: #67C23A; font-weight: bold; font-size: 16px;">￥{{ currentRevenue.amount }}</span>
            </el-descriptions-item>
            <el-descriptions-item label="手续费">￥{{ currentRevenue.commission }}</el-descriptions-item>
            <el-descriptions-item label="实际到账">
              <span style="color: #409EFF; font-weight: bold; font-size: 16px;">￥{{ currentRevenue.netAmount }}</span>
            </el-descriptions-item>
            <el-descriptions-item label="支付方式">{{ currentRevenue.paymentMethod }}</el-descriptions-item>
            <el-descriptions-item label="收入时间">{{ currentRevenue.time }}</el-descriptions-item>
            <el-descriptions-item label="结算时间">{{ currentRevenue.settlementTime }}</el-descriptions-item>
            <el-descriptions-item label="状态">
              <el-tag :type="getStatusColor(currentRevenue.status)">{{ getStatusText(currentRevenue.status) }}</el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="退款状态">{{ currentRevenue.refundStatus }}</el-descriptions-item>
          </el-descriptions>

          <div class="detail-section">
            <h4>费用明细</h4>
            <el-table :data="[currentRevenue]" style="width: 100%" size="small">
              <el-table-column prop="amount" label="总收入" width="120">
                <template #default="{ row }">
                  <span style="color: #67C23A; font-weight: bold;">￥{{ row.amount }}</span>
                </template>
              </el-table-column>
              <el-table-column prop="transactionFee" label="交易手续费" width="120" />
              <el-table-column prop="platformFee" label="平台服务费" width="120" />
              <el-table-column prop="netAmount" label="实际到账" width="120">
                <template #default="{ row }">
                  <span style="color: #409EFF; font-weight: bold;">￥{{ row.netAmount }}</span>
                </template>
              </el-table-column>
            </el-table>
          </div>

          <div class="detail-section" v-if="currentRevenue.customerInfo">
            <h4>客户信息</h4>
            <el-descriptions :column="3" size="small">
              <el-descriptions-item label="客户ID">{{ currentRevenue.customerInfo.id }}</el-descriptions-item>
              <el-descriptions-item label="客户姓名">{{ currentRevenue.customerInfo.name }}</el-descriptions-item>
              <el-descriptions-item label="联系电话">{{ currentRevenue.customerInfo.phone }}</el-descriptions-item>
            </el-descriptions>
          </div>

          <div class="detail-section">
            <h4>备注信息</h4>
            <el-input
              v-model="currentRevenue.notes"
              type="textarea"
              rows="3"
              placeholder="暂无备注"
              readonly
            />
          </div>
        </div>

        <template #footer>
          <div class="dialog-footer">
            <el-button @click="showViewModal = false">关闭</el-button>
            <el-button type="primary" @click="handleExportSingle(currentRevenue)">导出记录</el-button>
          </div>
        </template>
      </el-dialog>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'

const loading = ref(false)
const revenueList = ref([])
const filterType = ref('all')
const dateRange = ref([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

const summaryData = ref([
  {
    title: '今日收入',
    value: '￥12,856',
    icon: 'el-icon-money',
    color: '#67C23A'
  },
  {
    title: '本月收入',
    value: '￥486,230',
    icon: 'el-icon-wallet',
    color: '#409EFF'
  },
  {
    title: '收入笔数',
    value: '1,234',
    icon: 'el-icon-document',
    color: '#E6A23C'
  },
  {
    title: '平均单价',
    value: '￥394',
    icon: 'el-icon-pie-chart',
    color: '#F56C6C'
  }
])

const loadRevenueList = async () => {
  loading.value = true
  try {
    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 500))
    revenueList.value = [
      {
        id: 'R001',
        type: 'product',
        source: '商品销售',
        amount: '1,250.00',
        commission: '25.00',
        netAmount: '1,225.00',
        time: '2023-09-27 14:30:00',
        status: 'completed'
      },
      {
        id: 'R002',
        type: 'membership',
        source: '会员升级',
        amount: '299.00',
        commission: '8.97',
        netAmount: '290.03',
        time: '2023-09-27 13:45:00',
        status: 'completed'
      },
      {
        id: 'R003',
        type: 'advertising',
        source: '广告点击',
        amount: '86.50',
        commission: '4.33',
        netAmount: '82.17',
        time: '2023-09-27 12:20:00',
        status: 'pending'
      },
      {
        id: 'R004',
        type: 'other',
        source: '其他服务',
        amount: '150.00',
        commission: '7.50',
        netAmount: '142.50',
        time: '2023-09-27 11:15:00',
        status: 'completed'
      }
    ]
    total.value = 4
  } finally {
    loading.value = false
  }
}

const getTypeColor = (type) => {
  const colorMap = {
    product: 'primary',
    membership: 'success',
    advertising: 'warning',
    other: 'info'
  }
  return colorMap[type] || 'info'
}

const getTypeText = (type) => {
  const textMap = {
    product: '商品销售',
    membership: '会员服务',
    advertising: '广告收入',
    other: '其他收入'
  }
  return textMap[type] || '未知'
}

const getStatusColor = (status) => {
  const colorMap = {
    completed: 'success',
    pending: 'warning',
    failed: 'danger'
  }
  return colorMap[status] || 'info'
}

const getStatusText = (status) => {
  const textMap = {
    completed: '已完成',
    pending: '处理中',
    failed: '失败'
  }
  return textMap[status] || '未知'
}

const handleDateChange = (dates) => {
  console.log('日期范围变更:', dates)
}

const handleSearch = () => {
  ElMessage.success('查询功能开发中...')
  loadRevenueList()
}

const handleExport = () => {
  try {
    console.log('开始导出收入数据...')

    // 准备导出数据
    const exportData = []
    const filteredData = revenueList.value

    // 添加表头
    exportData.push(['收入ID', '收入类型', '收入源', '收入金额', '手续费', '实际到账', '收入时间', '状态'])

    // 添加数据行
    filteredData.forEach(item => {
      exportData.push([
        item.id,
        getTypeText(item.type),
        item.source,
        item.amount,
        item.commission,
        item.netAmount,
        item.time,
        getStatusText(item.status)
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
    const fileName = `收入数据_${now.getFullYear()}${(now.getMonth() + 1).toString().padStart(2, '0')}${now.getDate().toString().padStart(2, '0')}_${now.getHours().toString().padStart(2, '0')}${now.getMinutes().toString().padStart(2, '0')}.csv`

    link.href = url
    link.download = fileName
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)

    ElMessage.success(`收入数据已导出：${fileName}`)
    console.log('收入数据导出完成:', fileName)

  } catch (error) {
    console.error('导出收入数据失败:', error)
    ElMessage.error('导出收入数据失败，请重试')
  }
}

const handleRefresh = () => {
  loadRevenueList()
}

// 查看详情相关变量
const showViewModal = ref(false)
const currentRevenue = ref({})
const viewLoading = ref(false)

const handleView = async (row) => {
  try {
    console.log('查看收入记录详情:', row.id)
    viewLoading.value = true
    currentRevenue.value = { ...row }

    // 模拟加载详细数据
    await new Promise(resolve => setTimeout(resolve, 300))

    // 补充详细信息
    currentRevenue.value = {
      ...currentRevenue.value,
      orderId: `ORD${Math.random().toString().substr(2, 8)}`,
      paymentMethod: row.type === 'product' ? '微信支付' : row.type === 'membership' ? '支付宝' : '银行卡',
      description: row.type === 'product' ? '商品订单收入' : row.type === 'membership' ? '会员升级服务费' : row.type === 'advertising' ? '广告点击分成' : '其他服务收入',
      customerInfo: {
        id: `U${Math.random().toString().substr(2, 6)}`,
        name: '***用户',
        phone: '138****' + Math.random().toString().substr(2, 4)
      },
      transactionFee: (parseFloat(row.commission) * 0.3).toFixed(2),
      platformFee: (parseFloat(row.commission) * 0.7).toFixed(2),
      settlementTime: row.status === 'completed' ? row.time : '待处理',
      refundStatus: '无退款',
      notes: '正常收入记录'
    }

    showViewModal.value = true
    console.log('收入记录详情加载完成:', currentRevenue.value)

  } catch (error) {
    console.error('加载收入记录详情失败:', error)
    ElMessage.error('加载收入记录详情失败')
  } finally {
    viewLoading.value = false
  }
}

const handleExportSingle = (row) => {
  try {
    console.log('导出单条收入记录:', row.id)

    // 准备单条记录导出数据
    const exportData = []

    // 添加表头
    exportData.push(['收入ID', '收入类型', '收入源', '收入金额', '手续费', '实际到账', '收入时间', '状态'])

    // 添加单条数据
    exportData.push([
      row.id,
      getTypeText(row.type),
      row.source,
      row.amount,
      row.commission,
      row.netAmount,
      row.time,
      getStatusText(row.status)
    ])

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
    const BOM = '\uFEFF' // UTF-8 BOM
    const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')

    // 生成文件名
    const fileName = `收入记录_${row.id}_${new Date().getTime()}.csv`

    link.href = url
    link.download = fileName
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)

    ElMessage.success(`收入记录 ${row.id} 已导出`)
    console.log('单条收入记录导出完成:', fileName)

  } catch (error) {
    console.error('导出单条收入记录失败:', error)
    ElMessage.error('导出收入记录失败，请重试')
  }
}

const handleSizeChange = (val) => {
  pageSize.value = val
  loadRevenueList()
}

const handleCurrentChange = (val) => {
  currentPage.value = val
  loadRevenueList()
}

onMounted(() => {
  loadRevenueList()
})
</script>

<style scoped>
.revenue-management {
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

.toolbar {
  margin-bottom: 20px;
}

.summary-cards {
  margin-bottom: 20px;
}

.summary-card {
  border-radius: 8px;
}

.summary-content {
  display: flex;
  align-items: center;
}

.summary-icon {
  font-size: 32px;
  margin-right: 15px;
}

.summary-info h3 {
  margin: 0 0 5px 0;
  font-size: 20px;
  color: #303133;
}

.summary-info p {
  margin: 0;
  color: #606266;
  font-size: 14px;
}

.pagination {
  margin-top: 20px;
  text-align: center;
}

.revenue-detail {
  padding: 20px 0;
}

.detail-section {
  margin-top: 20px;
  padding: 15px;
  background-color: #fafafa;
  border-radius: 6px;
}

.detail-section h4 {
  margin: 0 0 15px 0;
  color: #303133;
  font-size: 16px;
  font-weight: 600;
  border-bottom: 2px solid #409EFF;
  padding-bottom: 8px;
}

.dialog-footer {
  text-align: right;
}

.dialog-footer .el-button {
  margin-left: 10px;
}
</style>