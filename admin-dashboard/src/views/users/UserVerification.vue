<template>
  <div class="user-verification">
    <div class="page-header">
      <h1>用户认证</h1>
      <p>管理用户身份认证和验证状态</p>
    </div>

    <el-card v-loading="loading">
      <div class="toolbar">
        <el-button type="primary" @click="handleRefresh">刷新数据</el-button>
        <el-button type="success" @click="handleBatchVerify">批量认证</el-button>
      </div>

      <el-table :data="verificationList" style="width: 100%" stripe>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="username" label="用户名" width="120" />
        <el-table-column prop="realName" label="真实姓名" width="120" />
        <el-table-column prop="idCard" label="身份证号" width="180" />
        <el-table-column prop="submitTime" label="提交时间" width="160" />
        <el-table-column prop="status" label="认证状态" width="120">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">{{ getStatusText(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200">
          <template #default="{ row }">
            <el-button type="primary" size="small" @click="handleView(row)">查看</el-button>
            <el-button type="success" size="small" @click="handleApprove(row)" v-if="row.status === 'pending'">通过</el-button>
            <el-button type="danger" size="small" @click="handleReject(row)" v-if="row.status === 'pending'">拒绝</el-button>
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
          description="用户认证管理功能正在开发中，当前显示为模拟数据"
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
const verificationList = ref([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

const loadVerificationList = async () => {
  loading.value = true
  try {
    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 500))
    verificationList.value = [
      {
        id: 1,
        username: '用户001',
        realName: '张三',
        idCard: '110101199001011234',
        submitTime: '2023-09-27 10:30:00',
        status: 'pending'
      },
      {
        id: 2,
        username: '用户002',
        realName: '李四',
        idCard: '110101199002021234',
        submitTime: '2023-09-26 15:20:00',
        status: 'approved'
      },
      {
        id: 3,
        username: '用户003',
        realName: '王五',
        idCard: '110101199003031234',
        submitTime: '2023-09-25 09:45:00',
        status: 'rejected'
      }
    ]
    total.value = 3
  } finally {
    loading.value = false
  }
}

const getStatusType = (status) => {
  const statusMap = {
    pending: 'warning',
    approved: 'success',
    rejected: 'danger'
  }
  return statusMap[status] || 'info'
}

const getStatusText = (status) => {
  const statusMap = {
    pending: '待审核',
    approved: '已通过',
    rejected: '已拒绝'
  }
  return statusMap[status] || '未知'
}

const handleRefresh = () => {
  loadVerificationList()
}

const handleBatchVerify = () => {
  ElMessage.info('批量认证功能开发中...')
}

const handleView = (row) => {
  ElMessage.info(`查看用户 ${row.username} 的认证信息功能开发中...`)
}

const handleApprove = async (row) => {
  try {
    await ElMessageBox.confirm(`确定通过用户 ${row.username} 的认证申请吗？`, '确认操作', {
      type: 'warning'
    })
    ElMessage.success('认证通过功能开发中...')
  } catch {
    // 用户取消
  }
}

const handleReject = async (row) => {
  try {
    await ElMessageBox.confirm(`确定拒绝用户 ${row.username} 的认证申请吗？`, '确认操作', {
      type: 'warning'
    })
    ElMessage.success('认证拒绝功能开发中...')
  } catch {
    // 用户取消
  }
}

const handleSizeChange = (val) => {
  pageSize.value = val
  loadVerificationList()
}

const handleCurrentChange = (val) => {
  currentPage.value = val
  loadVerificationList()
}

onMounted(() => {
  loadVerificationList()
})
</script>

<style scoped>
.user-verification {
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

.toolbar .el-button {
  margin-right: 10px;
}

.pagination {
  margin-top: 20px;
  text-align: center;
}

.development-notice {
  margin-top: 20px;
}
</style>