<template>
  <div class="pending-orders">
    <div class="page-header">
      <h1>待处理订单</h1>
      <div class="header-actions">
        <el-badge :value="pendingCount" type="danger">
          <el-button type="primary" @click="refreshData">
            <i class="el-icon-refresh"></i>
            刷新数据
          </el-button>
        </el-badge>
        <el-button @click="batchProcessDialog = true" :disabled="selectedOrders.length === 0">
          批量处理
        </el-button>
      </div>
    </div>

    <!-- 筛选条件 -->
    <el-card class="filter-card">
      <el-form :model="filterForm" inline>
        <el-form-item label="订单号">
          <el-input
            v-model="filterForm.orderNo"
            placeholder="请输入订单号"
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="客户手机">
          <el-input
            v-model="filterForm.customerPhone"
            placeholder="请输入客户手机号"
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="下单时间">
          <el-date-picker
            v-model="filterForm.dateRange"
            type="datetimerange"
            range-separator="至"
            start-placeholder="开始时间"
            end-placeholder="结束时间"
            style="width: 350px"
          />
        </el-form-item>
        <el-form-item label="订单类型">
          <el-select v-model="filterForm.orderType" placeholder="请选择订单类型" style="width: 150px">
            <el-option label="全部" value="" />
            <el-option label="普通订单" value="normal" />
            <el-option label="预售订单" value="presale" />
            <el-option label="团购订单" value="group" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="searchOrders">搜索</el-button>
          <el-button @click="resetFilter">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 订单统计 -->
    <el-row :gutter="20" class="stats-row">
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-item">
            <div class="stat-icon" style="background: #fff2e8; color: #fa8c16">
              <i class="el-icon-time"></i>
            </div>
            <div class="stat-content">
              <div class="stat-number">{{ orderStats.pending }}</div>
              <div class="stat-label">待处理</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-item">
            <div class="stat-icon" style="background: #fff1f0; color: #f5222d">
              <i class="el-icon-warning"></i>
            </div>
            <div class="stat-content">
              <div class="stat-number">{{ orderStats.urgent }}</div>
              <div class="stat-label">紧急订单</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-item">
            <div class="stat-icon" style="background: #e6fffb; color: #13c2c2">
              <i class="el-icon-money"></i>
            </div>
            <div class="stat-content">
              <div class="stat-number">¥{{ orderStats.totalAmount }}</div>
              <div class="stat-label">待处理金额</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-item">
            <div class="stat-icon" style="background: #f6ffed; color: #52c41a">
              <i class="el-icon-clock"></i>
            </div>
            <div class="stat-content">
              <div class="stat-number">{{ orderStats.avgProcessTime }}min</div>
              <div class="stat-label">平均处理时间</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 订单列表 -->
    <el-card class="table-card">
      <el-table
        :data="orderList"
        v-loading="loading"
        @selection-change="handleSelectionChange"
        style="width: 100%"
      >
        <el-table-column type="selection" width="55" />

        <el-table-column label="订单信息" width="250">
          <template #default="{ row }">
            <div class="order-info">
              <div class="order-no">
                订单号：{{ row.orderNo }}
                <el-tag v-if="row.isUrgent" type="danger" size="small" style="margin-left: 8px">
                  紧急
                </el-tag>
              </div>
              <div class="order-time">下单时间：{{ formatDate(row.createdAt) }}</div>
              <div class="order-type">
                <el-tag size="small" :type="getOrderTypeColor(row.orderType)">
                  {{ getOrderTypeText(row.orderType) }}
                </el-tag>
              </div>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="客户信息" width="200">
          <template #default="{ row }">
            <div class="customer-info">
              <div class="customer-name">{{ row.customerName }}</div>
              <div class="customer-phone">{{ row.customerPhone }}</div>
              <div class="customer-address" :title="row.shippingAddress">
                {{ row.shippingAddress.length > 20 ? row.shippingAddress.substring(0, 20) + '...' : row.shippingAddress }}
              </div>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="商品信息" min-width="300">
          <template #default="{ row }">
            <div class="products-info">
              <div
                v-for="item in row.items"
                :key="item.id"
                class="product-item"
              >
                <img :src="item.image" alt="" class="product-image" />
                <div class="product-details">
                  <div class="product-name">{{ item.productName }}</div>
                  <div class="product-spec">{{ item.specification }}</div>
                  <div class="product-price">¥{{ item.price }} × {{ item.quantity }}</div>
                </div>
              </div>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="订单金额" width="120" align="center">
          <template #default="{ row }">
            <div class="order-amount">
              <div class="total-amount">¥{{ row.totalAmount }}</div>
              <div class="payment-method">{{ getPaymentMethodText(row.paymentMethod) }}</div>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="等待时间" width="100" align="center">
          <template #default="{ row }">
            <div class="waiting-time" :class="getWaitingTimeClass(row.createdAt)">
              {{ getWaitingTime(row.createdAt) }}
            </div>
          </template>
        </el-table-column>

        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" size="small" @click="processOrder(row)">
              立即处理
            </el-button>
            <el-button size="small" @click="viewOrderDetail(row)">
              查看详情
            </el-button>
            <el-dropdown @command="handleOrderAction" style="margin-left: 8px">
              <el-button size="small">
                更多<i class="el-icon-arrow-down el-icon--right"></i>
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item :command="{ action: 'priority', order: row }">
                    设为优先
                  </el-dropdown-item>
                  <el-dropdown-item :command="{ action: 'contact', order: row }">
                    联系客户
                  </el-dropdown-item>
                  <el-dropdown-item :command="{ action: 'cancel', order: row }" divided>
                    取消订单
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.size"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="getOrderList"
          @current-change="getOrderList"
        />
      </div>
    </el-card>

    <!-- 处理订单对话框 -->
    <el-dialog
      title="处理订单"
      v-model="processDialog"
      width="600px"
    >
      <el-form :model="processForm" :rules="processRules" ref="processFormRef" label-width="100px">
        <el-form-item label="订单号">
          <span>{{ processForm.orderNo }}</span>
        </el-form-item>
        <el-form-item label="处理类型" prop="processType">
          <el-radio-group v-model="processForm.processType">
            <el-radio label="confirm">确认订单</el-radio>
            <el-radio label="modify">修改订单</el-radio>
            <el-radio label="cancel">取消订单</el-radio>
          </el-radio-group>
        </el-form-item>

        <!-- 确认订单 -->
        <template v-if="processForm.processType === 'confirm'">
          <el-form-item label="预计发货时间" prop="estimatedShipTime">
            <el-date-picker
              v-model="processForm.estimatedShipTime"
              type="datetime"
              placeholder="选择预计发货时间"
              style="width: 100%"
            />
          </el-form-item>
          <el-form-item label="物流方式" prop="shippingMethod">
            <el-select v-model="processForm.shippingMethod" style="width: 100%">
              <el-option label="顺丰快递" value="sf" />
              <el-option label="中通快递" value="zto" />
              <el-option label="韵达快递" value="yunda" />
              <el-option label="圆通快递" value="yt" />
            </el-select>
          </el-form-item>
        </template>

        <!-- 修改订单 -->
        <template v-if="processForm.processType === 'modify'">
          <el-form-item label="修改原因" prop="modifyReason">
            <el-input
              v-model="processForm.modifyReason"
              type="textarea"
              :rows="3"
              placeholder="请输入修改原因"
            />
          </el-form-item>
        </template>

        <!-- 取消订单 -->
        <template v-if="processForm.processType === 'cancel'">
          <el-form-item label="取消原因" prop="cancelReason">
            <el-select v-model="processForm.cancelReason" style="width: 100%">
              <el-option label="库存不足" value="out_of_stock" />
              <el-option label="价格错误" value="price_error" />
              <el-option label="客户要求" value="customer_request" />
              <el-option label="其他原因" value="other" />
            </el-select>
          </el-form-item>
          <el-form-item label="备注说明">
            <el-input
              v-model="processForm.cancelNote"
              type="textarea"
              :rows="3"
              placeholder="请输入备注说明"
            />
          </el-form-item>
        </template>

        <el-form-item label="处理备注">
          <el-input
            v-model="processForm.processNote"
            type="textarea"
            :rows="3"
            placeholder="请输入处理备注"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="processDialog = false">取消</el-button>
        <el-button type="primary" @click="confirmProcess" :loading="processing">
          确认处理
        </el-button>
      </template>
    </el-dialog>

    <!-- 批量处理对话框 -->
    <el-dialog
      title="批量处理订单"
      v-model="batchProcessDialog"
      width="500px"
    >
      <el-alert
        title="提示"
        type="warning"
        :closable="false"
        style="margin-bottom: 20px"
      >
        <template #default>
          已选择 {{ selectedOrders.length }} 个订单进行批量处理
        </template>
      </el-alert>

      <el-form :model="batchProcessForm" :rules="batchProcessRules" ref="batchProcessFormRef" label-width="100px">
        <el-form-item label="处理类型" prop="processType">
          <el-radio-group v-model="batchProcessForm.processType">
            <el-radio label="confirm">批量确认</el-radio>
            <el-radio label="priority">设为优先</el-radio>
            <el-radio label="cancel">批量取消</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item v-if="batchProcessForm.processType === 'cancel'" label="取消原因" prop="cancelReason">
          <el-select v-model="batchProcessForm.cancelReason" style="width: 100%">
            <el-option label="库存不足" value="out_of_stock" />
            <el-option label="系统维护" value="system_maintenance" />
            <el-option label="其他原因" value="other" />
          </el-select>
        </el-form-item>

        <el-form-item label="处理备注">
          <el-input
            v-model="batchProcessForm.processNote"
            type="textarea"
            :rows="3"
            placeholder="请输入处理备注"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="batchProcessDialog = false">取消</el-button>
        <el-button type="primary" @click="confirmBatchProcess" :loading="batchProcessing">
          确认处理
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'

const router = useRouter()

// 筛选表单
const filterForm = reactive({
  orderNo: '',
  customerPhone: '',
  dateRange: null,
  orderType: ''
})

// 分页数据
const pagination = reactive({
  page: 1,
  size: 20,
  total: 0
})

// 数据状态
const loading = ref(false)
const orderList = ref([])
const selectedOrders = ref([])

// 待处理订单数量
const pendingCount = computed(() => orderList.value.length)

// 统计数据
const orderStats = ref({
  pending: 45,
  urgent: 8,
  totalAmount: '156,890.50',
  avgProcessTime: 35
})

// 处理订单对话框
const processDialog = ref(false)
const processing = ref(false)
const processForm = reactive({
  orderId: '',
  orderNo: '',
  processType: 'confirm',
  estimatedShipTime: null,
  shippingMethod: '',
  modifyReason: '',
  cancelReason: '',
  cancelNote: '',
  processNote: ''
})

const processRules = {
  processType: [{ required: true, message: '请选择处理类型', trigger: 'change' }],
  estimatedShipTime: [{ required: true, message: '请选择预计发货时间', trigger: 'change' }],
  shippingMethod: [{ required: true, message: '请选择物流方式', trigger: 'change' }],
  modifyReason: [{ required: true, message: '请输入修改原因', trigger: 'blur' }],
  cancelReason: [{ required: true, message: '请选择取消原因', trigger: 'change' }]
}

// 批量处理对话框
const batchProcessDialog = ref(false)
const batchProcessing = ref(false)
const batchProcessForm = reactive({
  processType: 'confirm',
  cancelReason: '',
  processNote: ''
})

const batchProcessRules = {
  processType: [{ required: true, message: '请选择处理类型', trigger: 'change' }],
  cancelReason: [{ required: true, message: '请选择取消原因', trigger: 'change' }]
}

const processFormRef = ref()
const batchProcessFormRef = ref()

// 获取订单列表
const getOrderList = async () => {
  loading.value = true
  try {
    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 800))

    // 模拟数据
    orderList.value = [
      {
        id: '1',
        orderNo: 'WX20240327001',
        customerName: '张三',
        customerPhone: '13812345678',
        shippingAddress: '北京市朝阳区三里屯街道工体北路8号',
        orderType: 'normal',
        paymentMethod: 'wechat',
        totalAmount: '999.00',
        isUrgent: true,
        createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2小时前
        items: [
          {
            id: '1',
            productName: 'iPhone 14 Pro Max',
            specification: '深空黑色 256GB',
            price: '999.00',
            quantity: 1,
            image: 'https://via.placeholder.com/60x60'
          }
        ]
      },
      {
        id: '2',
        orderNo: 'WX20240327002',
        customerName: '李四',
        customerPhone: '13987654321',
        shippingAddress: '上海市黄浦区南京东路步行街100号',
        orderType: 'presale',
        paymentMethod: 'alipay',
        totalAmount: '1299.00',
        isUrgent: false,
        createdAt: new Date(Date.now() - 30 * 60 * 1000), // 30分钟前
        items: [
          {
            id: '2',
            productName: '华为 Mate 50',
            specification: '昆仑玻璃版 512GB',
            price: '1299.00',
            quantity: 1,
            image: 'https://via.placeholder.com/60x60'
          }
        ]
      }
    ]

    pagination.total = 45
  } catch (error) {
    ElMessage.error('获取订单数据失败')
  } finally {
    loading.value = false
  }
}

// 搜索订单
const searchOrders = () => {
  pagination.page = 1
  getOrderList()
}

// 重置筛选
const resetFilter = () => {
  Object.assign(filterForm, {
    orderNo: '',
    customerPhone: '',
    dateRange: null,
    orderType: ''
  })
  searchOrders()
}

// 刷新数据
const refreshData = () => {
  getOrderList()
  ElMessage.success('数据刷新成功')
}

// 表格选择
const handleSelectionChange = (selection) => {
  selectedOrders.value = selection
}

// 处理订单
const processOrder = (order) => {
  Object.assign(processForm, {
    orderId: order.id,
    orderNo: order.orderNo,
    processType: 'confirm',
    estimatedShipTime: null,
    shippingMethod: '',
    modifyReason: '',
    cancelReason: '',
    cancelNote: '',
    processNote: ''
  })
  processDialog.value = true
}

// 确认处理
const confirmProcess = async () => {
  try {
    await processFormRef.value.validate()

    processing.value = true

    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 1000))

    ElMessage.success('订单处理成功')
    processDialog.value = false
    getOrderList()
  } catch (error) {
    console.error('处理失败:', error)
  } finally {
    processing.value = false
  }
}

// 确认批量处理
const confirmBatchProcess = async () => {
  try {
    await batchProcessFormRef.value.validate()

    batchProcessing.value = true

    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 1500))

    ElMessage.success(`成功处理 ${selectedOrders.value.length} 个订单`)
    batchProcessDialog.value = false
    getOrderList()
  } catch (error) {
    console.error('批量处理失败:', error)
  } finally {
    batchProcessing.value = false
  }
}

// 查看订单详情
const viewOrderDetail = (order) => {
  router.push(`/dashboard/orders/${order.id}`)
}

// 处理订单操作
const handleOrderAction = async ({ action, order }) => {
  switch (action) {
    case 'priority':
      ElMessage.success(`订单 ${order.orderNo} 已设为优先处理`)
      break
    case 'contact':
      ElMessage.info('打开客户联系方式...')
      break
    case 'cancel':
      try {
        await ElMessageBox.confirm(
          `确定要取消订单 ${order.orderNo} 吗？`,
          '取消订单',
          {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning'
          }
        )
        ElMessage.success('订单已取消')
        getOrderList()
      } catch (error) {
        // 用户取消操作
      }
      break
  }
}

// 工具函数
const formatDate = (date) => {
  return new Date(date).toLocaleString()
}

const getOrderTypeText = (type) => {
  const types = {
    normal: '普通订单',
    presale: '预售订单',
    group: '团购订单'
  }
  return types[type] || '未知'
}

const getOrderTypeColor = (type) => {
  const colors = {
    normal: 'primary',
    presale: 'warning',
    group: 'success'
  }
  return colors[type] || 'info'
}

const getPaymentMethodText = (method) => {
  const methods = {
    wechat: '微信支付',
    alipay: '支付宝',
    bank: '银行卡'
  }
  return methods[method] || '未知'
}

const getWaitingTime = (createdAt) => {
  const diff = Date.now() - new Date(createdAt).getTime()
  const hours = Math.floor(diff / (1000 * 60 * 60))
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))

  if (hours > 0) {
    return `${hours}小时${minutes}分钟`
  }
  return `${minutes}分钟`
}

const getWaitingTimeClass = (createdAt) => {
  const diff = Date.now() - new Date(createdAt).getTime()
  const hours = diff / (1000 * 60 * 60)

  if (hours > 2) return 'waiting-urgent'
  if (hours > 1) return 'waiting-warning'
  return 'waiting-normal'
}

onMounted(() => {
  getOrderList()
})
</script>

<style scoped>
.pending-orders {
  padding: 20px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.page-header h1 {
  margin: 0;
  font-size: 24px;
  font-weight: 500;
}

.header-actions {
  display: flex;
  gap: 12px;
}

.filter-card {
  margin-bottom: 20px;
}

.stats-row {
  margin-bottom: 20px;
}

.stat-card {
  height: 100px;
}

.stat-item {
  display: flex;
  align-items: center;
  height: 100%;
}

.stat-icon {
  width: 50px;
  height: 50px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  margin-right: 16px;
}

.stat-content {
  flex: 1;
}

.stat-number {
  font-size: 20px;
  font-weight: 600;
  line-height: 1;
  margin-bottom: 4px;
}

.stat-label {
  color: #666;
  font-size: 14px;
}

.table-card {
  margin-bottom: 20px;
}

.order-info {
  line-height: 1.5;
}

.order-no {
  font-weight: 500;
  margin-bottom: 4px;
}

.order-time {
  color: #666;
  font-size: 12px;
  margin-bottom: 4px;
}

.customer-info {
  line-height: 1.5;
}

.customer-name {
  font-weight: 500;
  margin-bottom: 4px;
}

.customer-phone {
  color: #666;
  font-size: 12px;
  margin-bottom: 4px;
}

.customer-address {
  color: #999;
  font-size: 12px;
}

.products-info {
  max-height: 120px;
  overflow-y: auto;
}

.product-item {
  display: flex;
  align-items: center;
  margin-bottom: 8px;
  padding: 8px;
  border: 1px solid #f0f0f0;
  border-radius: 4px;
}

.product-item:last-child {
  margin-bottom: 0;
}

.product-image {
  width: 40px;
  height: 40px;
  border-radius: 4px;
  object-fit: cover;
  margin-right: 8px;
}

.product-details {
  flex: 1;
}

.product-name {
  font-size: 12px;
  font-weight: 500;
  margin-bottom: 2px;
}

.product-spec {
  font-size: 11px;
  color: #666;
  margin-bottom: 2px;
}

.product-price {
  font-size: 11px;
  color: #999;
}

.order-amount {
  text-align: center;
}

.total-amount {
  font-size: 16px;
  font-weight: 600;
  color: #f5222d;
  margin-bottom: 4px;
}

.payment-method {
  font-size: 12px;
  color: #666;
}

.waiting-time {
  text-align: center;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
}

.waiting-normal {
  background: #f6ffed;
  color: #52c41a;
}

.waiting-warning {
  background: #fff7e6;
  color: #fa8c16;
}

.waiting-urgent {
  background: #fff2f0;
  color: #f5222d;
}

.pagination-wrapper {
  margin-top: 20px;
  text-align: right;
}
</style>