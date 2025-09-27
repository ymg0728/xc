<template>
  <div class="shipped-orders">
    <div class="page-header">
      <h1>已发货订单</h1>
      <p>管理已发货但未确认收货的订单</p>
    </div>

    <!-- 搜索筛选栏 -->
    <el-card class="filter-card">
      <el-form :model="filterForm" inline>
        <el-form-item label="订单号">
          <el-input v-model="filterForm.orderNo" placeholder="请输入订单号" style="width: 200px;" />
        </el-form-item>
        <el-form-item label="快递单号">
          <el-input v-model="filterForm.trackingNo" placeholder="请输入快递单号" style="width: 200px;" />
        </el-form-item>
        <el-form-item label="快递公司">
          <el-select v-model="filterForm.courier" placeholder="请选择快递公司" style="width: 150px;">
            <el-option label="顺丰速运" value="sf" />
            <el-option label="中通快递" value="zt" />
            <el-option label="圆通速递" value="yt" />
            <el-option label="申通快递" value="st" />
            <el-option label="韵达速递" value="yd" />
          </el-select>
        </el-form-item>
        <el-form-item label="发货时间">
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
          <el-button type="success" @click="batchUpdateTracking">批量更新物流</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 订单列表 -->
    <el-card class="orders-card">
      <template #header>
        <div class="card-header">
          <span>已发货订单列表</span>
          <div>
            <el-tag type="success">{{ orders.length }}</el-tag>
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
        <el-table-column label="收货地址" min-width="200">
          <template #default="{ row }">
            <div style="font-size: 12px;">
              {{ row.shippingAddress }}
            </div>
          </template>
        </el-table-column>
        <el-table-column label="物流信息" width="200">
          <template #default="{ row }">
            <div>
              <div style="font-weight: bold;">{{ row.courierName }}</div>
              <div style="font-size: 12px; color: #409eff;">{{ row.trackingNo }}</div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="物流状态" width="120">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.shippingStatus)">
              {{ row.shippingStatus }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="totalAmount" label="订单金额" width="100">
          <template #default="{ row }">
            <span style="color: #f56c6c; font-weight: bold;">¥{{ row.totalAmount }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="shippedTime" label="发货时间" width="140" />
        <el-table-column label="操作" width="250" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" size="small" @click="viewOrder(row)">查看</el-button>
            <el-button type="info" size="small" @click="trackLogistics(row)">查看物流</el-button>
            <el-button type="warning" size="small" @click="updateTracking(row)">更新物流</el-button>
            <el-button type="success" size="small" @click="confirmDelivery(row)">确认送达</el-button>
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

    <!-- 物流跟踪对话框 -->
    <el-dialog v-model="logisticsVisible" title="物流跟踪信息" width="700px">
      <div v-if="selectedOrder" class="logistics-info">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="快递公司">{{ selectedOrder.courierName }}</el-descriptions-item>
          <el-descriptions-item label="快递单号">{{ selectedOrder.trackingNo }}</el-descriptions-item>
          <el-descriptions-item label="当前状态">
            <el-tag :type="getStatusType(selectedOrder.shippingStatus)">
              {{ selectedOrder.shippingStatus }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="发货时间">{{ selectedOrder.shippedTime }}</el-descriptions-item>
        </el-descriptions>

        <el-divider>物流轨迹</el-divider>
        <el-timeline>
          <el-timeline-item
            v-for="track in selectedOrder.trackingHistory"
            :key="track.id"
            :timestamp="track.time"
            :type="track.type"
          >
            <div style="font-weight: bold;">{{ track.status }}</div>
            <div style="font-size: 12px; color: #999; margin-top: 4px;">{{ track.description }}</div>
            <div v-if="track.location" style="font-size: 12px; color: #666; margin-top: 2px;">
              地点: {{ track.location }}
            </div>
          </el-timeline-item>
        </el-timeline>
      </div>

      <template #footer>
        <el-button @click="logisticsVisible = false">关闭</el-button>
        <el-button type="primary" @click="refreshTracking">刷新物流</el-button>
      </template>
    </el-dialog>

    <!-- 更新物流对话框 -->
    <el-dialog v-model="updateTrackingVisible" title="更新物流信息" width="500px">
      <el-form :model="trackingForm" label-width="120px">
        <el-form-item label="快递公司">
          <el-select v-model="trackingForm.courier" placeholder="请选择快递公司">
            <el-option label="顺丰速运" value="sf" />
            <el-option label="中通快递" value="zt" />
            <el-option label="圆通速递" value="yt" />
            <el-option label="申通快递" value="st" />
            <el-option label="韵达速递" value="yd" />
          </el-select>
        </el-form-item>
        <el-form-item label="快递单号">
          <el-input v-model="trackingForm.trackingNo" placeholder="请输入快递单号" />
        </el-form-item>
        <el-form-item label="物流状态">
          <el-select v-model="trackingForm.status" placeholder="请选择状态">
            <el-option label="运输中" value="in_transit" />
            <el-option label="派送中" value="out_for_delivery" />
            <el-option label="已送达" value="delivered" />
            <el-option label="异常" value="exception" />
          </el-select>
        </el-form-item>
        <el-form-item label="更新说明">
          <el-input
            v-model="trackingForm.notes"
            type="textarea"
            :rows="3"
            placeholder="请输入更新说明"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="updateTrackingVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmTrackingUpdate">确认更新</el-button>
      </template>
    </el-dialog>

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
          <el-descriptions-item label="物流状态">
            <el-tag :type="getStatusType(selectedOrder.shippingStatus)">
              {{ selectedOrder.shippingStatus }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="收货地址" :span="2">
            {{ selectedOrder.shippingAddress }}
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
      </div>

      <template #footer>
        <el-button @click="orderDetailVisible = false">关闭</el-button>
        <el-button type="info" @click="trackLogistics(selectedOrder)">查看物流</el-button>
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
const logisticsVisible = ref(false)
const updateTrackingVisible = ref(false)
const orderDetailVisible = ref(false)
const selectedOrder = ref(null)

// 筛选表单
const filterForm = reactive({
  orderNo: '',
  trackingNo: '',
  courier: '',
  dateRange: null
})

// 物流更新表单
const trackingForm = reactive({
  courier: '',
  trackingNo: '',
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
    shippingAddress: '北京市朝阳区建国路100号',
    productName: '苹果 iPhone 15 Pro',
    productSpec: '深空黑色 256GB',
    productImage: 'https://via.placeholder.com/60x60',
    quantity: 1,
    unitPrice: 8999,
    totalAmount: 8999,
    courierName: '顺丰速运',
    trackingNo: 'SF1234567890',
    shippingStatus: '运输中',
    orderTime: '2023-09-27 10:30:00',
    shippedTime: '2023-09-27 14:30:00',
    trackingHistory: [
      { id: 1, time: '2023-09-27 14:30:00', status: '已发货', description: '商品已从发货仓库发出', location: '北京分拨中心', type: 'success' },
      { id: 2, time: '2023-09-27 18:20:00', status: '运输中', description: '快件在运输途中', location: '石家庄中转站', type: 'primary' },
      { id: 3, time: '2023-09-28 08:15:00', status: '运输中', description: '快件已到达目的地城市', location: '北京朝阳分拨中心', type: 'primary' }
    ]
  },
  {
    id: 2,
    orderNo: 'ORD202309270002',
    userName: '李四',
    userPhone: '13800138002',
    shippingAddress: '上海市浦东新区张江高科技园区',
    productName: '华为 Mate 60 Pro',
    productSpec: '雅川青 512GB',
    productImage: 'https://via.placeholder.com/60x60',
    quantity: 1,
    unitPrice: 6999,
    totalAmount: 6999,
    courierName: '中通快递',
    trackingNo: 'ZT9876543210',
    shippingStatus: '派送中',
    orderTime: '2023-09-27 09:15:00',
    shippedTime: '2023-09-27 15:45:00',
    trackingHistory: [
      { id: 1, time: '2023-09-27 15:45:00', status: '已发货', description: '商品已从发货仓库发出', location: '上海分拨中心', type: 'success' },
      { id: 2, time: '2023-09-27 20:30:00', status: '运输中', description: '快件在运输途中', location: '上海浦东分拨中心', type: 'primary' },
      { id: 3, time: '2023-09-28 09:00:00', status: '派送中', description: '快件正在派送中，请保持电话畅通', location: '张江派送点', type: 'warning' }
    ]
  }
]

// 方法
const getStatusType = (status) => {
  const statusTypes = {
    '运输中': 'primary',
    '派送中': 'warning',
    '已送达': 'success',
    '异常': 'danger'
  }
  return statusTypes[status] || 'info'
}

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
  filterForm.trackingNo = ''
  filterForm.courier = ''
  filterForm.dateRange = null
  loadOrders()
}

const handleSelectionChange = (selection) => {
  selectedOrders.value = selection
}

const batchUpdateTracking = async () => {
  if (selectedOrders.value.length === 0) {
    ElMessage.warning('请选择要更新的订单')
    return
  }

  try {
    await ElMessageBox.confirm('确定要批量更新选中订单的物流信息吗？', '确认批量更新', {
      type: 'warning'
    })

    ElMessage.success(`成功更新 ${selectedOrders.value.length} 个订单的物流信息`)
    loadOrders()
  } catch {
    // 用户取消
  }
}

const viewOrder = (order) => {
  selectedOrder.value = order
  orderDetailVisible.value = true
}

const trackLogistics = (order) => {
  selectedOrder.value = order
  logisticsVisible.value = true
}

const updateTracking = (order) => {
  selectedOrder.value = order
  trackingForm.courier = order.courierName
  trackingForm.trackingNo = order.trackingNo
  trackingForm.status = order.shippingStatus
  trackingForm.notes = ''
  updateTrackingVisible.value = true
}

const confirmDelivery = async (order) => {
  try {
    await ElMessageBox.confirm(`确定订单 ${order.orderNo} 已送达吗？`, '确认送达', {
      type: 'success'
    })

    ElMessage.success('订单状态已更新为已送达')
    loadOrders()
  } catch {
    // 用户取消
  }
}

const refreshTracking = async () => {
  ElMessage.success('物流信息已刷新')
  // 重新加载物流信息
}

const confirmTrackingUpdate = () => {
  if (!trackingForm.courier || !trackingForm.trackingNo || !trackingForm.status) {
    ElMessage.warning('请填写完整的物流信息')
    return
  }

  ElMessage.success('物流信息更新成功')
  updateTrackingVisible.value = false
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
.shipped-orders {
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

.pagination-container {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}

.logistics-info {
  max-height: 500px;
  overflow-y: auto;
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