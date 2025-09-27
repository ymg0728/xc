<template>
  <div class="cancelled-orders">
    <div class="page-header">
      <h1>已取消订单</h1>
      <p>管理被取消的订单和相关退款</p>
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
        <el-form-item label="取消原因">
          <el-select v-model="filterForm.cancelReason" placeholder="请选择取消原因" style="width: 150px;">
            <el-option label="用户主动取消" value="user_cancel" />
            <el-option label="库存不足" value="out_of_stock" />
            <el-option label="商品下架" value="product_offline" />
            <el-option label="支付超时" value="payment_timeout" />
            <el-option label="系统取消" value="system_cancel" />
          </el-select>
        </el-form-item>
        <el-form-item label="取消时间">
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
          <el-button type="warning" @click="batchRefund">批量退款</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 订单列表 -->
    <el-card class="orders-card">
      <template #header>
        <div class="card-header">
          <span>已取消订单列表</span>
          <div>
            <el-tag type="danger">{{ orders.length }}</el-tag>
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
        <el-table-column label="取消原因" width="120">
          <template #default="{ row }">
            <el-tag :type="getCancelReasonType(row.cancelReason)">
              {{ getCancelReasonText(row.cancelReason) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="退款状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getRefundStatusType(row.refundStatus)">
              {{ row.refundStatus }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="cancelTime" label="取消时间" width="140" />
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" size="small" @click="viewOrder(row)">查看</el-button>
            <el-button
              type="warning"
              size="small"
              @click="processRefund(row)"
              :disabled="row.refundStatus === '已退款'"
            >
              {{ row.refundStatus === '已退款' ? '已退款' : '处理退款' }}
            </el-button>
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
    <el-dialog v-model="orderDetailVisible" title="取消订单详情" width="800px">
      <div v-if="selectedOrder" class="order-detail">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="订单号">{{ selectedOrder.orderNo }}</el-descriptions-item>
          <el-descriptions-item label="订单状态">
            <el-tag type="danger">已取消</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="用户姓名">{{ selectedOrder.userName }}</el-descriptions-item>
          <el-descriptions-item label="用户手机">{{ selectedOrder.userPhone }}</el-descriptions-item>
          <el-descriptions-item label="订单金额">
            <span style="color: #f56c6c; font-weight: bold;">¥{{ selectedOrder.totalAmount }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="取消时间">{{ selectedOrder.cancelTime }}</el-descriptions-item>
          <el-descriptions-item label="取消原因" :span="2">
            <el-tag :type="getCancelReasonType(selectedOrder.cancelReason)">
              {{ getCancelReasonText(selectedOrder.cancelReason) }}
            </el-tag>
            <span style="margin-left: 10px;">{{ selectedOrder.cancelReason }}</span>
          </el-descriptions-item>
        </el-descriptions>

        <el-divider>退款信息</el-divider>
        <el-descriptions :column="2" border>
          <el-descriptions-item label="退款状态">
            <el-tag :type="getRefundStatusType(selectedOrder.refundStatus)">
              {{ selectedOrder.refundStatus }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="退款金额">
            <span style="color: #67c23a; font-weight: bold;">¥{{ selectedOrder.refundAmount || selectedOrder.totalAmount }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="退款方式">{{ selectedOrder.refundMethod || '原路返回' }}</el-descriptions-item>
          <el-descriptions-item label="退款时间">{{ selectedOrder.refundTime || '待处理' }}</el-descriptions-item>
        </el-descriptions>

        <el-divider>取消详情</el-divider>
        <div class="cancel-detail">
          <p><strong>取消原因：</strong>{{ selectedOrder.cancelReasonDetail }}</p>
          <p><strong>处理说明：</strong>{{ selectedOrder.processNotes || '暂无说明' }}</p>
        </div>

        <el-divider>订单时间线</el-divider>
        <el-timeline>
          <el-timeline-item
            v-for="timeline in selectedOrder.timeline"
            :key="timeline.id"
            :timestamp="timeline.time"
            :type="timeline.type"
          >
            <div style="font-weight: bold;">{{ timeline.status }}</div>
            <div style="font-size: 12px; color: #999; margin-top: 4px;">{{ timeline.description }}</div>
          </el-timeline-item>
        </el-timeline>
      </div>

      <template #footer>
        <el-button @click="orderDetailVisible = false">关闭</el-button>
        <el-button
          type="warning"
          @click="processRefund(selectedOrder)"
          :disabled="selectedOrder && selectedOrder.refundStatus === '已退款'"
        >
          处理退款
        </el-button>
      </template>
    </el-dialog>

    <!-- 退款处理对话框 -->
    <el-dialog v-model="refundVisible" title="处理退款" width="500px">
      <el-form :model="refundForm" label-width="120px">
        <el-form-item label="退款金额">
          <el-input-number
            v-model="refundForm.amount"
            :precision="2"
            :min="0"
            :max="refundForm.maxAmount"
            style="width: 100%;"
          />
          <div style="font-size: 12px; color: #999; margin-top: 4px;">
            最大可退款金额: ¥{{ refundForm.maxAmount }}
          </div>
        </el-form-item>
        <el-form-item label="退款方式">
          <el-select v-model="refundForm.method" placeholder="请选择退款方式">
            <el-option label="原路返回" value="original" />
            <el-option label="银行卡" value="bank_card" />
            <el-option label="支付宝" value="alipay" />
            <el-option label="微信支付" value="wechat_pay" />
          </el-select>
        </el-form-item>
        <el-form-item label="退款原因">
          <el-input
            v-model="refundForm.reason"
            type="textarea"
            :rows="3"
            placeholder="请输入退款原因"
          />
        </el-form-item>
        <el-form-item label="处理说明">
          <el-input
            v-model="refundForm.notes"
            type="textarea"
            :rows="3"
            placeholder="请输入处理说明"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="refundVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmRefund">确认退款</el-button>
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
const refundVisible = ref(false)
const selectedOrder = ref(null)

// 筛选表单
const filterForm = reactive({
  orderNo: '',
  userPhone: '',
  cancelReason: '',
  dateRange: null
})

// 退款表单
const refundForm = reactive({
  amount: 0,
  maxAmount: 0,
  method: 'original',
  reason: '',
  notes: ''
})

// 模拟数据
const mockOrders = [
  {
    id: 1,
    orderNo: 'ORD202309270003',
    userName: '王五',
    userPhone: '13800138003',
    productName: '小米14 Pro',
    productSpec: '黑色 512GB',
    productImage: 'https://via.placeholder.com/60x60',
    quantity: 1,
    unitPrice: 4999,
    totalAmount: 4999,
    cancelReason: 'user_cancel',
    cancelReasonDetail: '用户主动取消，原因：临时改变主意',
    cancelTime: '2023-09-27 15:30:00',
    refundStatus: '待退款',
    refundAmount: null,
    refundMethod: null,
    refundTime: null,
    processNotes: '',
    timeline: [
      { id: 1, time: '2023-09-27 14:00:00', status: '下单成功', description: '用户成功下单', type: 'success' },
      { id: 2, time: '2023-09-27 15:30:00', status: '订单取消', description: '用户主动取消订单', type: 'danger' }
    ]
  },
  {
    id: 2,
    orderNo: 'ORD202309270004',
    userName: '赵六',
    userPhone: '13800138004',
    productName: 'OPPO Find X6 Pro',
    productSpec: '金色 256GB',
    productImage: 'https://via.placeholder.com/60x60',
    quantity: 1,
    unitPrice: 5999,
    totalAmount: 5999,
    cancelReason: 'out_of_stock',
    cancelReasonDetail: '库存不足，无法发货',
    cancelTime: '2023-09-27 16:45:00',
    refundStatus: '已退款',
    refundAmount: 5999,
    refundMethod: '原路返回',
    refundTime: '2023-09-27 17:30:00',
    processNotes: '系统自动退款，3-5个工作日到账',
    timeline: [
      { id: 1, time: '2023-09-27 16:00:00', status: '下单成功', description: '用户成功下单', type: 'success' },
      { id: 2, time: '2023-09-27 16:30:00', status: '开始处理', description: '订单进入处理流程', type: 'primary' },
      { id: 3, time: '2023-09-27 16:45:00', status: '库存不足', description: '检查库存发现不足', type: 'warning' },
      { id: 4, time: '2023-09-27 16:45:00', status: '订单取消', description: '因库存不足取消订单', type: 'danger' },
      { id: 5, time: '2023-09-27 17:30:00', status: '退款完成', description: '退款已原路返回', type: 'success' }
    ]
  }
]

// 方法
const getCancelReasonType = (reason) => {
  const types = {
    'user_cancel': 'warning',
    'out_of_stock': 'danger',
    'product_offline': 'info',
    'payment_timeout': 'warning',
    'system_cancel': 'danger'
  }
  return types[reason] || 'info'
}

const getCancelReasonText = (reason) => {
  const texts = {
    'user_cancel': '用户取消',
    'out_of_stock': '库存不足',
    'product_offline': '商品下架',
    'payment_timeout': '支付超时',
    'system_cancel': '系统取消'
  }
  return texts[reason] || reason
}

const getRefundStatusType = (status) => {
  const types = {
    '待退款': 'warning',
    '退款中': 'primary',
    '已退款': 'success',
    '退款失败': 'danger'
  }
  return types[status] || 'info'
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
  filterForm.userPhone = ''
  filterForm.cancelReason = ''
  filterForm.dateRange = null
  loadOrders()
}

const handleSelectionChange = (selection) => {
  selectedOrders.value = selection
}

const batchRefund = async () => {
  if (selectedOrders.value.length === 0) {
    ElMessage.warning('请选择要处理的订单')
    return
  }

  const pendingOrders = selectedOrders.value.filter(order => order.refundStatus === '待退款')
  if (pendingOrders.length === 0) {
    ElMessage.warning('选中的订单中没有待退款的订单')
    return
  }

  try {
    await ElMessageBox.confirm(`确定要批量处理 ${pendingOrders.length} 个待退款订单吗？`, '确认批量退款', {
      type: 'warning'
    })

    ElMessage.success(`成功处理 ${pendingOrders.length} 个订单的退款`)
    loadOrders()
  } catch {
    // 用户取消
  }
}

const viewOrder = (order) => {
  selectedOrder.value = order
  orderDetailVisible.value = true
}

const processRefund = (order) => {
  if (order.refundStatus === '已退款') {
    ElMessage.warning('该订单已经退款')
    return
  }

  selectedOrder.value = order
  refundForm.amount = order.totalAmount
  refundForm.maxAmount = order.totalAmount
  refundForm.method = 'original'
  refundForm.reason = '订单取消退款'
  refundForm.notes = ''
  refundVisible.value = true
}

const confirmRefund = async () => {
  if (!refundForm.amount || refundForm.amount <= 0) {
    ElMessage.warning('请输入正确的退款金额')
    return
  }

  if (!refundForm.reason) {
    ElMessage.warning('请输入退款原因')
    return
  }

  try {
    await ElMessageBox.confirm(`确定退款 ¥${refundForm.amount} 给用户吗？`, '确认退款', {
      type: 'warning'
    })

    ElMessage.success('退款处理成功，预计3-5个工作日到账')
    refundVisible.value = false
    loadOrders()
  } catch {
    // 用户取消
  }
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
.cancelled-orders {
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

.cancel-detail {
  background: #f8f9fa;
  padding: 15px;
  border-radius: 6px;
  margin: 15px 0;
}

.cancel-detail p {
  margin: 8px 0;
  line-height: 1.6;
}
</style>