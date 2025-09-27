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

      <div class="development-notice">
        <el-alert
          title="功能开发中..."
          type="info"
          description="收入管理功能正在开发中，当前显示为模拟数据"
          show-icon
          :closable="false"
        />
      </div>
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
  ElMessage.info('导出数据功能开发中...')
}

const handleRefresh = () => {
  loadRevenueList()
}

const handleView = (row) => {
  ElMessage.info(`查看收入记录 ${row.id} 功能开发中...`)
}

const handleExportSingle = (row) => {
  ElMessage.info(`导出收入记录 ${row.id} 功能开发中...`)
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

.development-notice {
  margin-top: 20px;
}
</style>