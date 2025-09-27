<template>
  <div class="settlement-management">
    <div class="page-header">
      <h1>结算管理</h1>
      <p>管理商家结算、平台抽成和资金清算相关业务</p>
    </div>

    <el-card v-loading="loading">
      <div class="toolbar">
        <el-row :gutter="20">
          <el-col :span="6">
            <el-select v-model="filterStatus" placeholder="结算状态" style="width: 100%;">
              <el-option label="全部" value="all" />
              <el-option label="待结算" value="pending" />
              <el-option label="已结算" value="settled" />
              <el-option label="结算失败" value="failed" />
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
            <el-button type="success" @click="handleBatchSettle">批量结算</el-button>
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

      <el-table :data="settlementList" style="width: 100%" stripe>
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="结算编号" width="120" />
        <el-table-column prop="merchantName" label="商家名称" width="150" />
        <el-table-column prop="orderAmount" label="订单金额" width="120">
          <template #default="{ row }">
            <span style="color: #67C23A; font-weight: bold;">￥{{ row.orderAmount }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="commission" label="平台抽成" width="120">
          <template #default="{ row }">
            <span style="color: #E6A23C;">￥{{ row.commission }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="settlementAmount" label="结算金额" width="120">
          <template #default="{ row }">
            <span style="color: #409EFF; font-weight: bold;">￥{{ row.settlementAmount }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="period" label="结算周期" width="160" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusColor(row.status)">{{ getStatusText(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="settlementTime" label="结算时间" width="160" />
        <el-table-column label="操作" width="200">
          <template #default="{ row }">
            <el-button type="primary" size="small" @click="handleView(row)">查看</el-button>
            <el-button type="success" size="small" @click="handleSettle(row)" v-if="row.status === 'pending'">结算</el-button>
            <el-button type="info" size="small" @click="handleExport(row)">导出</el-button>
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
          description="结算管理功能正在开发中，当前显示为模拟数据"
          show-icon
          :closable="false"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const loading = ref(false)
const settlementList = ref([])
const filterStatus = ref('all')
const dateRange = ref([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

const summaryData = ref([
  {
    title: '本日结算',
    value: '￥18,456',
    icon: 'el-icon-money',
    color: '#67C23A'
  },
  {
    title: '待结算金额',
    value: '￥86,230',
    icon: 'el-icon-time',
    color: '#E6A23C'
  },
  {
    title: '平台抽成',
    value: '￥12,350',
    icon: 'el-icon-pie-chart',
    color: '#409EFF'
  },
  {
    title: '结算笔数',
    value: '156',
    icon: 'el-icon-document',
    color: '#909399'
  }
])

const loadSettlementList = async () => {
  loading.value = true
  try {
    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 500))
    settlementList.value = [
      {
        id: 'S001',
        merchantName: '鸡鸭美食店',
        orderAmount: '5,680.00',
        commission: '284.00',
        settlementAmount: '5,396.00',
        period: '2023-09-20 至 2023-09-26',
        status: 'settled',
        settlementTime: '2023-09-27 10:00:00'
      },
      {
        id: 'S002',
        merchantName: '时尚服装店',
        orderAmount: '12,450.00',
        commission: '622.50',
        settlementAmount: '11,827.50',
        period: '2023-09-20 至 2023-09-26',
        status: 'pending',
        settlementTime: '-'
      },
      {
        id: 'S003',
        merchantName: '数码科技店',
        orderAmount: '8,920.00',
        commission: '446.00',
        settlementAmount: '8,474.00',
        period: '2023-09-20 至 2023-09-26',
        status: 'settled',
        settlementTime: '2023-09-27 11:30:00'
      },
      {
        id: 'S004',
        merchantName: '美容护理店',
        orderAmount: '3,250.00',
        commission: '162.50',
        settlementAmount: '3,087.50',
        period: '2023-09-20 至 2023-09-26',
        status: 'failed',
        settlementTime: '-'
      },
      {
        id: 'S005',
        merchantName: '健身器材店',
        orderAmount: '6,780.00',
        commission: '339.00',
        settlementAmount: '6,441.00',
        period: '2023-09-20 至 2023-09-26',
        status: 'pending',
        settlementTime: '-'
      }
    ]
    total.value = 5
  } finally {
    loading.value = false
  }
}

const getStatusColor = (status) => {
  const colorMap = {
    settled: 'success',
    pending: 'warning',
    failed: 'danger'
  }
  return colorMap[status] || 'info'
}

const getStatusText = (status) => {
  const textMap = {
    settled: '已结算',
    pending: '待结算',
    failed: '结算失败'
  }
  return textMap[status] || '未知'
}

const handleDateChange = (dates) => {
  console.log('日期范围变更:', dates)
}

const handleSearch = () => {
  ElMessage.success('查询功能开发中...')
  loadSettlementList()
}

const handleBatchSettle = () => {
  ElMessage.info('批量结算功能开发中...')
}

const handleRefresh = () => {
  loadSettlementList()
}

const handleView = (row) => {
  ElMessage.info(`查看结算记录 ${row.id} 功能开发中...`)
}

const handleSettle = async (row) => {
  try {
    await ElMessageBox.confirm(`确定对商家 ${row.merchantName} 进行结算吗？结算金额为 ￥${row.settlementAmount}`, '确认结算', {
      type: 'warning'
    })
    ElMessage.success('结算功能开发中...')
  } catch {
    // 用户取消
  }
}

const handleExport = (row) => {
  ElMessage.info(`导出结算记录 ${row.id} 功能开发中...`)
}

const handleSizeChange = (val) => {
  pageSize.value = val
  loadSettlementList()
}

const handleCurrentChange = (val) => {
  currentPage.value = val
  loadSettlementList()
}

onMounted(() => {
  loadSettlementList()
})
</script>

<style scoped>
.settlement-management {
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