<template>
  <div class="refund-orders">
    <div class="page-header">
      <h1>退款订单</h1>
      <p>管理订单退款申请和处理</p>
    </div>

    <!-- 搜索筛选栏 -->
    <el-card class="filter-card">
      <el-form :model="filterForm" inline>
        <el-form-item label="订单号">
          <el-input v-model="filterForm.orderNo" placeholder="请输入订单号" />
        </el-form-item>
        <el-form-item label="退款状态">
          <el-select v-model="filterForm.status" placeholder="请选择状态">
            <el-option label="待审核" value="pending" />
            <el-option label="审核通过" value="approved" />
            <el-option label="退款中" value="processing" />
            <el-option label="已退款" value="completed" />
            <el-option label="已拒绝" value="rejected" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="searchOrders">搜索</el-button>
          <el-button @click="resetFilter">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 订单列表 -->
    <el-card>
      <el-table v-loading="loading" :data="orders" stripe>
        <el-table-column prop="orderNo" label="订单号" width="180" />
        <el-table-column label="用户信息" width="150">
          <template #default="{ row }">
            <div>{{ row.userName }}</div>
            <div style="font-size: 12px; color: #999;">{{ row.userPhone }}</div>
          </template>
        </el-table-column>
        <el-table-column prop="productName" label="商品名称" />
        <el-table-column prop="refundAmount" label="退款金额" width="100">
          <template #default="{ row }">
            <span style="color: #f56c6c; font-weight: bold;">¥{{ row.refundAmount }}</span>
          </template>
        </el-table-column>
        <el-table-column label="退款状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.refundStatus)">{{ row.refundStatus }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="applyTime" label="申请时间" width="140" />
        <el-table-column label="操作" width="200">
          <template #default="{ row }">
            <el-button type="primary" size="small" @click="viewRefund(row)">查看</el-button>
            <el-button v-if="row.refundStatus === '待审核'" type="success" size="small" @click="approveRefund(row)">审核</el-button>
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
const orders = ref([])
const filterForm = reactive({
  orderNo: '',
  status: ''
})

const mockOrders = [
  {
    id: 1,
    orderNo: 'ORD202309270005',
    userName: '钱七',
    userPhone: '13800138005',
    productName: 'vivo X90 Pro',
    refundAmount: 3999,
    refundStatus: '待审核',
    applyTime: '2023-09-27 16:30:00'
  }
]

const getStatusType = (status) => {
  const types = {
    '待审核': 'warning',
    '审核通过': 'success',
    '退款中': 'primary',
    '已退款': 'success',
    '已拒绝': 'danger'
  }
  return types[status] || 'info'
}

const loadOrders = async () => {
  loading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    orders.value = mockOrders
  } finally {
    loading.value = false
  }
}

const searchOrders = () => {
  loadOrders()
}

const resetFilter = () => {
  filterForm.orderNo = ''
  filterForm.status = ''
  loadOrders()
}

const viewRefund = (order) => {
  ElMessage.info('查看退款详情功能开发中...')
}

const approveRefund = (order) => {
  ElMessage.success('退款审核功能开发中...')
}

onMounted(() => {
  loadOrders()
})
</script>

<style scoped>
.refund-orders {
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