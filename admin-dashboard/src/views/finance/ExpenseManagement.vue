<template>
  <div class="expense-management">
    <div class="page-header">
      <h1>支出管理</h1>
      <p>管理和查看所有支出项目，包括运营成本、人员工资等</p>
    </div>

    <el-card v-loading="loading">
      <div class="toolbar">
        <el-row :gutter="20">
          <el-col :span="6">
            <el-select v-model="filterType" placeholder="支出类型" style="width: 100%;">
              <el-option label="全部" value="all" />
              <el-option label="人员工资" value="salary" />
              <el-option label="运营成本" value="operation" />
              <el-option label="市场推广" value="marketing" />
              <el-option label="技术开发" value="development" />
              <el-option label="行政支出" value="admin" />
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
            <el-button type="success" @click="handleAddExpense">新增支出</el-button>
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

      <el-table :data="expenseList" style="width: 100%" stripe>
        <el-table-column prop="id" label="支出编号" width="120" />
        <el-table-column prop="type" label="支出类型" width="120">
          <template #default="{ row }">
            <el-tag :type="getTypeColor(row.type)">{{ getTypeText(row.type) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="description" label="支出描述" />
        <el-table-column prop="amount" label="支出金额" width="120">
          <template #default="{ row }">
            <span style="color: #F56C6C; font-weight: bold;">￥{{ row.amount }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="department" label="所属部门" width="120" />
        <el-table-column prop="applicant" label="申请人" width="100" />
        <el-table-column prop="time" label="支出时间" width="160" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusColor(row.status)">{{ getStatusText(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200">
          <template #default="{ row }">
            <el-button type="primary" size="small" @click="handleView(row)">查看</el-button>
            <el-button type="warning" size="small" @click="handleEdit(row)" v-if="row.status === 'pending'">编辑</el-button>
            <el-button type="success" size="small" @click="handleApprove(row)" v-if="row.status === 'pending'">审批</el-button>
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
          description="支出管理功能正在开发中，当前显示为模拟数据"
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
const expenseList = ref([])
const filterType = ref('all')
const dateRange = ref([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

const summaryData = ref([
  {
    title: '今日支出',
    value: '￥8,456',
    icon: 'el-icon-shopping-cart-full',
    color: '#F56C6C'
  },
  {
    title: '本月支出',
    value: '￥186,230',
    icon: 'el-icon-wallet',
    color: '#E6A23C'
  },
  {
    title: '支出笔数',
    value: '456',
    icon: 'el-icon-document',
    color: '#909399'
  },
  {
    title: '待审批',
    value: '23',
    icon: 'el-icon-warning',
    color: '#F56C6C'
  }
])

const loadExpenseList = async () => {
  loading.value = true
  try {
    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 500))
    expenseList.value = [
      {
        id: 'E001',
        type: 'salary',
        description: '月度工资发放',
        amount: '45,600.00',
        department: '技术部',
        applicant: '李管理',
        time: '2023-09-27 10:00:00',
        status: 'approved'
      },
      {
        id: 'E002',
        type: 'operation',
        description: '服务器租用费用',
        amount: '3,200.00',
        department: '运营部',
        applicant: '王运营',
        time: '2023-09-27 09:30:00',
        status: 'approved'
      },
      {
        id: 'E003',
        type: 'marketing',
        description: '市场推广活动费用',
        amount: '8,500.00',
        department: '市场部',
        applicant: '张市场',
        time: '2023-09-26 15:20:00',
        status: 'pending'
      },
      {
        id: 'E004',
        type: 'admin',
        description: '办公用品采购',
        amount: '1,250.00',
        department: '行政部',
        applicant: '陈行政',
        time: '2023-09-26 14:15:00',
        status: 'approved'
      },
      {
        id: 'E005',
        type: 'development',
        description: '第三方开发工具许可费',
        amount: '2,800.00',
        department: '技术部',
        applicant: '刘开发',
        time: '2023-09-25 11:45:00',
        status: 'pending'
      }
    ]
    total.value = 5
  } finally {
    loading.value = false
  }
}

const getTypeColor = (type) => {
  const colorMap = {
    salary: 'primary',
    operation: 'success',
    marketing: 'warning',
    development: 'info',
    admin: 'danger'
  }
  return colorMap[type] || 'info'
}

const getTypeText = (type) => {
  const textMap = {
    salary: '人员工资',
    operation: '运营成本',
    marketing: '市场推广',
    development: '技术开发',
    admin: '行政支出'
  }
  return textMap[type] || '未知'
}

const getStatusColor = (status) => {
  const colorMap = {
    approved: 'success',
    pending: 'warning',
    rejected: 'danger'
  }
  return colorMap[status] || 'info'
}

const getStatusText = (status) => {
  const textMap = {
    approved: '已审批',
    pending: '待审批',
    rejected: '已拒绝'
  }
  return textMap[status] || '未知'
}

const handleDateChange = (dates) => {
  console.log('日期范围变更:', dates)
}

const handleSearch = () => {
  ElMessage.success('查询功能开发中...')
  loadExpenseList()
}

const handleAddExpense = () => {
  ElMessage.info('新增支出功能开发中...')
}

const handleRefresh = () => {
  loadExpenseList()
}

const handleView = (row) => {
  ElMessage.info(`查看支出记录 ${row.id} 功能开发中...`)
}

const handleEdit = (row) => {
  ElMessage.info(`编辑支出记录 ${row.id} 功能开发中...`)
}

const handleApprove = async (row) => {
  try {
    await ElMessageBox.confirm(`确定审批通过支出申请 ${row.id} 吗？`, '确认审批', {
      type: 'warning'
    })
    ElMessage.success('审批通过功能开发中...')
  } catch {
    // 用户取消
  }
}

const handleSizeChange = (val) => {
  pageSize.value = val
  loadExpenseList()
}

const handleCurrentChange = (val) => {
  currentPage.value = val
  loadExpenseList()
}

onMounted(() => {
  loadExpenseList()
})
</script>

<style scoped>
.expense-management {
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