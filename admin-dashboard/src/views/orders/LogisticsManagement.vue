<template>
  <div class="logistics-management">
    <div class="page-header">
      <h1>物流管理</h1>
      <p>管理订单物流信息和配送</p>
    </div>

    <!-- 搜索筛选栏 -->
    <el-card class="filter-card">
      <el-form :model="filterForm" inline>
        <el-form-item label="快递单号">
          <el-input v-model="filterForm.trackingNo" placeholder="请输入快递单号" />
        </el-form-item>
        <el-form-item label="快递公司">
          <el-select v-model="filterForm.courier" placeholder="请选择快递公司">
            <el-option label="顺丰速运" value="sf" />
            <el-option label="中通快递" value="zt" />
            <el-option label="圆通速递" value="yt" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="searchLogistics">搜索</el-button>
          <el-button @click="resetFilter">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 物流列表 -->
    <el-card>
      <el-table v-loading="loading" :data="logistics" stripe>
        <el-table-column prop="orderNo" label="订单号" width="180" />
        <el-table-column prop="trackingNo" label="快递单号" width="150" />
        <el-table-column prop="courierName" label="快递公司" width="120" />
        <el-table-column prop="currentStatus" label="当前状态" width="120">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.currentStatus)">{{ row.currentStatus }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="recipient" label="收件人" width="100" />
        <el-table-column prop="recipientPhone" label="收件电话" width="120" />
        <el-table-column prop="lastUpdate" label="最后更新" width="140" />
        <el-table-column label="操作" width="200">
          <template #default="{ row }">
            <el-button type="primary" size="small" @click="trackPackage(row)">跟踪</el-button>
            <el-button type="info" size="small" @click="updateStatus(row)">更新</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'

const loading = ref(false)
const logistics = ref([])
const filterForm = reactive({
  trackingNo: '',
  courier: ''
})

const mockLogistics = [
  {
    id: 1,
    orderNo: 'ORD202309270001',
    trackingNo: 'SF1234567890',
    courierName: '顺丰速运',
    currentStatus: '运输中',
    recipient: '张三',
    recipientPhone: '13800138001',
    lastUpdate: '2023-09-28 08:15:00'
  }
]

const getStatusType = (status) => {
  const types = {
    '已发货': 'success',
    '运输中': 'primary',
    '派送中': 'warning',
    '已送达': 'success',
    '异常': 'danger'
  }
  return types[status] || 'info'
}

const loadLogistics = async () => {
  loading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    logistics.value = mockLogistics
  } finally {
    loading.value = false
  }
}

const searchLogistics = () => {
  loadLogistics()
}

const resetFilter = () => {
  filterForm.trackingNo = ''
  filterForm.courier = ''
  loadLogistics()
}

const trackPackage = (item) => {
  ElMessage.info('包裹跟踪功能开发中...')
}

const updateStatus = (item) => {
  ElMessage.info('状态更新功能开发中...')
}

onMounted(() => {
  loadLogistics()
})
</script>

<style scoped>
.logistics-management {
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

.filter-card {
  margin-bottom: 20px;
}
</style>