<template>
  <div class="processing-orders">
    <div class="page-header">
      <h1>处理中订单</h1>
      <p>管理正在处理中的订单</p>
    </div>

    <!-- 搜索筛选栏 -->
    <el-card class="filter-card">
      <el-form :model="filterForm" inline>
        <el-form-item label="订单号">
          <el-input v-model="filterForm.orderNo" placeholder="请输入订单号" style="width: 200px;" />
        </el-form-item>
        <el-form-item label="用户手机">
          <el-input v-model="filterForm.userPhone" placeholder="请输入用户手机号" style="width: 200px;" />
        </el-form-item>
        <el-form-item label="下单时间">
          <el-date-picker
            v-model="filterForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            style="width: 240px;"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="searchOrders">
            <el-icon><Search /></el-icon>
            搜索
          </el-button>
          <el-button @click="resetFilter">重置</el-button>
          <el-button type="success" @click="batchProcess">批量处理</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 订单列表 -->
    <el-card class="orders-card">
      <template #header>
        <div class="card-header">
          <span>处理中订单列表</span>
          <div>
            <el-tag type="warning">{{ orders.length }}</el-tag>
            <span style="margin-left: 8px;">个订单</span>
          </div>
        </div>
      </template>

      <el-table
        v-loading="loading"
        :data="orders"
        @selection-change="handleSelectionChange"
        stripe
        style="width: 100%"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="orderNo" label="订单号" width="180" />
        <el-table-column label="用户信息" width="150">
          <template #default="{ row }">
            <div>
              <div style="font-weight: bold;">{{ row.userName }}</div>
              <div style="font-size: 12px; color: #999;">{{ row.userPhone }}</div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="商品信息" min-width="200">
          <template #default="{ row }">
            <div class="product-info">
              <img :src="row.productImage" alt="" class="product-image" />
              <div>
                <div style="font-weight: bold;">{{ row.productName }}</div>
                <div style="font-size: 12px; color: #999;">
                  规格: {{ row.productSpec }} | 数量: {{ row.quantity }}
                </div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="totalAmount" label="订单金额" width="100">
          <template #default="{ row }">
            <span style="color: #f56c6c; font-weight: bold;">¥{{ row.totalAmount }}</span>
          </template>
        </el-table-column>
        <el-table-column label="处理状态" width="120">
          <template #default="{ row }">
            <el-tag type="warning">{{ row.processingStatus }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="orderTime" label="下单时间" width="140" />
        <el-table-column prop="processingTime" label="开始处理时间" width="140" />
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" size="small" @click="viewOrder(row)">查看</el-button>
            <el-button type="success" size="small" @click="completeProcessing(row)">完成处理</el-button>
            <el-button type="warning" size="small" @click="updateStatus(row)">更新状态</el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 订单详情对话框 -->
    <el-dialog v-model="orderDetailVisible" title="订单详情" width="800px">
      <div v-if="selectedOrder" class="order-detail">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="订单号">{{ selectedOrder.orderNo }}</el-descriptions-item>
          <el-descriptions-item label="下单时间">{{ selectedOrder.orderTime }}</el-descriptions-item>
          <el-descriptions-item label="用户姓名">{{ selectedOrder.userName }}</el-descriptions-item>
          <el-descriptions-item label="用户手机">{{ selectedOrder.userPhone }}</el-descriptions-item>
          <el-descriptions-item label="订单金额">
            <span style="color: #f56c6c; font-weight: bold;">¥{{ selectedOrder.totalAmount }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="处理状态">
            <el-tag type="warning">{{ selectedOrder.processingStatus }}</el-tag>
          </el-descriptions-item>
        </el-descriptions>

        <el-divider>商品信息</el-divider>
        <div class="product-detail">
          <img :src="selectedOrder.productImage" alt="" class="product-image-large" />
          <div class="product-info-detail">
            <h3>{{ selectedOrder.productName }}</h3>
            <p>规格: {{ selectedOrder.productSpec }}</p>
            <p>数量: {{ selectedOrder.quantity }}</p>
            <p>单价: ¥{{ selectedOrder.unitPrice }}</p>
          </div>
        </div>

        <el-divider>处理记录</el-divider>
        <el-timeline>
          <el-timeline-item
            v-for="record in selectedOrder.processingRecords"
            :key="record.id"
            :timestamp="record.time"
          >
            {{ record.description }}
          </el-timeline-item>
        </el-timeline>
      </div>

      <template #footer>
        <el-button @click="orderDetailVisible = false">关闭</el-button>
        <el-button type="primary" @click="updateOrderStatus">更新状态</el-button>
      </template>
    </el-dialog>

    <!-- 状态更新对话框 -->
    <el-dialog v-model="statusUpdateVisible" title="更新处理状态" width="500px">
      <el-form :model="statusForm" label-width="120px">
        <el-form-item label="处理状态">
          <el-select v-model="statusForm.status" placeholder="请选择状态">
            <el-option label="备货中" value="preparing" />
            <el-option label="质检中" value="quality_checking" />
            <el-option label="包装中" value="packaging" />
            <el-option label="待发货" value="ready_to_ship" />
          </el-select>
        </el-form-item>
        <el-form-item label="处理说明">
          <el-input
            v-model="statusForm.notes"
            type="textarea"
            :rows="3"
            placeholder="请输入处理说明"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="statusUpdateVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmStatusUpdate">确认更新</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search } from '@element-plus/icons-vue'

// 响应式数据
const loading = ref(false)
const orders = ref([])
const selectedOrders = ref([])
const currentPage = ref(1)
const pageSize = ref(20)
const total = ref(0)
const orderDetailVisible = ref(false)
const statusUpdateVisible = ref(false)
const selectedOrder = ref(null)

// 筛选表单
const filterForm = reactive({
  orderNo: '',
  userPhone: '',
  dateRange: null
})

// 状态更新表单
const statusForm = reactive({
  status: '',
  notes: ''
})

// 模拟数据
const mockOrders = [
  {
    id: 1,
    orderNo: 'ORD202309270001',
    userName: '张三',
    userPhone: '13800138001',
    productName: '苹果 iPhone 15 Pro',
    productSpec: '深空黑色 256GB',
    productImage: 'https://via.placeholder.com/60x60',
    quantity: 1,
    unitPrice: 8999,
    totalAmount: 8999,
    processingStatus: '备货中',
    orderTime: '2023-09-27 10:30:00',
    processingTime: '2023-09-27 11:00:00',
    processingRecords: [
      { id: 1, time: '2023-09-27 11:00:00', description: '订单开始处理' },
      { id: 2, time: '2023-09-27 11:30:00', description: '进入备货流程' }
    ]
  },
  {
    id: 2,
    orderNo: 'ORD202309270002',
    userName: '李四',
    userPhone: '13800138002',
    productName: '华为 Mate 60 Pro',
    productSpec: '雅川青 512GB',
    productImage: 'https://via.placeholder.com/60x60',
    quantity: 1,
    unitPrice: 6999,
    totalAmount: 6999,
    processingStatus: '质检中',
    orderTime: '2023-09-27 09:15:00',
    processingTime: '2023-09-27 10:00:00',
    processingRecords: [
      { id: 1, time: '2023-09-27 10:00:00', description: '订单开始处理' },
      { id: 2, time: '2023-09-27 10:30:00', description: '备货完成' },
      { id: 3, time: '2023-09-27 11:00:00', description: '进入质检流程' }
    ]
  }
]

// 方法
const loadOrders = async () => {
  loading.value = true
  try {
    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 500))
    orders.value = mockOrders
    total.value = mockOrders.length
  } catch (error) {
    ElMessage.error('加载订单列表失败')
  } finally {
    loading.value = false
  }
}

const searchOrders = () => {
  loadOrders()
}

const resetFilter = () => {
  filterForm.orderNo = ''
  filterForm.userPhone = ''
  filterForm.dateRange = null
  loadOrders()
}

const handleSelectionChange = (selection) => {
  selectedOrders.value = selection
}

const batchProcess = async () => {
  if (selectedOrders.value.length === 0) {
    ElMessage.warning('请选择要处理的订单')
    return
  }

  try {
    await ElMessageBox.confirm('确定要批量处理选中的订单吗？', '确认批量处理', {
      type: 'warning'
    })

    // 模拟批量处理
    ElMessage.success(`成功处理 ${selectedOrders.value.length} 个订单`)
    loadOrders()
  } catch {
    // 用户取消
  }
}

const viewOrder = (order) => {
  selectedOrder.value = order
  orderDetailVisible.value = true
}

const completeProcessing = async (order) => {
  try {
    await ElMessageBox.confirm(`确定完成订单 ${order.orderNo} 的处理吗？`, '确认完成处理', {
      type: 'success'
    })

    ElMessage.success('订单处理完成')
    loadOrders()
  } catch {
    // 用户取消
  }
}

const updateStatus = (order) => {
  selectedOrder.value = order
  statusForm.status = ''
  statusForm.notes = ''
  statusUpdateVisible.value = true
}

const updateOrderStatus = () => {
  statusUpdateVisible.value = true
}

const confirmStatusUpdate = () => {
  if (!statusForm.status) {
    ElMessage.warning('请选择处理状态')
    return
  }

  ElMessage.success('状态更新成功')
  statusUpdateVisible.value = false
  loadOrders()
}

const handleSizeChange = (size) => {
  pageSize.value = size
  loadOrders()
}

const handleCurrentChange = (page) => {
  currentPage.value = page
  loadOrders()
}

// 生命周期
onMounted(() => {
  loadOrders()
})
</script>

<style scoped>
.processing-orders {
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

.orders-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.product-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.product-image {
  width: 60px;
  height: 60px;
  border-radius: 6px;
  object-fit: cover;
}

.pagination-container {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}

.order-detail {
  max-height: 600px;
  overflow-y: auto;
}

.product-detail {
  display: flex;
  gap: 20px;
  align-items: flex-start;
}

.product-image-large {
  width: 120px;
  height: 120px;
  border-radius: 8px;
  object-fit: cover;
}

.product-info-detail h3 {
  margin: 0 0 10px 0;
  color: #303133;
}

.product-info-detail p {
  margin: 5px 0;
  color: #606266;
}
</style>