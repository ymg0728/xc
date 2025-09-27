<template>
  <div class="order-detail">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-left">
        <button class="btn-back" @click="goBack">← 返回订单列表</button>
        <h1>订单详情</h1>
        <div class="order-no">订单号: {{ order.orderNo }}</div>
      </div>
      <div class="header-actions">
        <button v-if="order.status === 'paid'" class="btn btn-success" @click="handleShip">
          🚚 立即发货
        </button>
        <button v-if="['pending', 'paid'].includes(order.status)" class="btn btn-danger" @click="handleCancel">
          ❌ 取消订单
        </button>
        <button v-if="order.status === 'shipped'" class="btn btn-primary" @click="handleUpdateLogistics">
          📦 更新物流
        </button>
        <button class="btn btn-secondary" @click="printOrder">
          🖨️ 打印订单
        </button>
      </div>
    </div>

    <div v-if="loading" class="loading-container">
      <el-icon class="is-loading" size="32"><loading /></el-icon>
      <span>加载订单详情...</span>
    </div>

    <div v-else-if="order" class="order-content">
      <!-- 订单状态和操作 -->
      <div class="status-section">
        <el-card>
          <div class="status-header">
            <div class="status-info">
              <el-tag :type="getStatusType(order.status)" size="large">
                {{ getStatusText(order.status) }}
              </el-tag>
              <div class="status-desc">
                {{ getStatusDescription(order.status) }}
              </div>
            </div>
            <div class="status-actions">
              <el-button
                v-if="order.status === 'pending'"
                type="primary"
                @click="confirmOrder"
                :loading="processing"
              >
                确认订单
              </el-button>
              <el-button
                v-if="order.status === 'confirmed'"
                type="success"
                @click="showShipDialog = true"
                :loading="processing"
              >
                发货
              </el-button>
              <el-button
                v-if="order.status === 'shipped'"
                type="info"
                @click="deliverOrder"
                :loading="processing"
              >
                确认送达
              </el-button>
              <el-button
                v-if="['pending', 'confirmed'].includes(order.status)"
                type="danger"
                @click="cancelOrder"
                :loading="processing"
              >
                取消订单
              </el-button>
            </div>
          </div>
        </el-card>
      </div>

      <!-- 订单信息网格 -->
      <div class="info-grid">
        <!-- 基本信息 -->
        <el-card class="info-card">
          <template #header>
            <span>📋 基本信息</span>
          </template>
          <div class="info-content">
            <div class="info-row">
              <span class="label">订单号:</span>
              <span class="value">{{ order.orderNumber }}</span>
            </div>
            <div class="info-row">
              <span class="label">创建时间:</span>
              <span class="value">{{ formatDate(order.createdAt) }}</span>
            </div>
            <div class="info-row" v-if="order.paidAt">
              <span class="label">支付时间:</span>
              <span class="value">{{ formatDate(order.paidAt) }}</span>
            </div>
            <div class="info-row">
              <span class="label">支付方式:</span>
              <span class="value">{{ getPaymentMethodText(order.paymentMethod) }}</span>
            </div>
            <div class="info-row">
              <span class="label">订单来源:</span>
              <span class="value">微信小程序</span>
            </div>
          </div>
        </el-card>

        <!-- 用户信息 -->
        <el-card class="info-card">
          <template #header>
            <span>👤 用户信息</span>
          </template>
          <div class="info-content" v-if="order.user">
            <div class="user-header">
              <div class="user-avatar">
                <img v-if="order.user.avatar" :src="order.user.avatar" :alt="order.user.nickname" />
                <div v-else class="default-avatar">{{ order.user.nickname?.charAt(0) || 'U' }}</div>
              </div>
              <div class="user-details">
                <div class="user-name">{{ order.user.nickname }}</div>
                <div class="user-level">{{ order.user.memberLevel || '普通用户' }}</div>
              </div>
            </div>
            <div class="info-row">
              <span class="label">手机号:</span>
              <span class="value">{{ order.user.phone || '-' }}</span>
            </div>
            <div class="info-row">
              <span class="label">用户ID:</span>
              <span class="value">{{ order.user.id }}</span>
            </div>
          </div>
        </el-card>

        <!-- 收货信息 -->
        <el-card class="info-card">
          <template #header>
            <span>🏠 收货信息</span>
          </template>
          <div class="info-content" v-if="order.shippingAddress">
            <div class="info-row">
              <span class="label">收货人:</span>
              <span class="value">{{ order.shippingAddress.name }}</span>
            </div>
            <div class="info-row">
              <span class="label">联系电话:</span>
              <span class="value">{{ order.shippingAddress.phone }}</span>
            </div>
            <div class="info-row">
              <span class="label">收货地址:</span>
              <span class="value">{{ order.shippingAddress.fullAddress }}</span>
            </div>
            <div class="info-row" v-if="order.shippingAddress.remark">
              <span class="label">地址备注:</span>
              <span class="value">{{ order.shippingAddress.remark }}</span>
            </div>
          </div>
          <div v-else class="no-data">暂无收货信息</div>
        </el-card>

        <!-- 物流信息 -->
        <el-card class="info-card" v-if="order.logistics">
          <template #header>
            <span>🚚 物流信息</span>
          </template>
          <div class="info-content">
            <div class="info-row">
              <span class="label">物流公司:</span>
              <span class="value">{{ order.logistics.company }}</span>
            </div>
            <div class="info-row">
              <span class="label">快递单号:</span>
              <span class="value">{{ order.logistics.trackingNumber }}</span>
            </div>
            <div class="info-row">
              <span class="label">发货时间:</span>
              <span class="value">{{ formatDate(order.logistics.shippedAt) }}</span>
            </div>
            <div class="info-row" v-if="order.logistics.remark">
              <span class="label">发货备注:</span>
              <span class="value">{{ order.logistics.remark }}</span>
            </div>
          </div>
        </el-card>
      </div>

      <!-- 商品清单 -->
      <div class="products-section">
        <el-card>
          <template #header>
            <span>🛍️ 商品清单</span>
          </template>
          <div class="products-list">
            <div
              v-for="(item, index) in order.items"
              :key="index"
              class="product-item"
            >
              <div class="product-image">
                <img :src="item.product?.images?.[0] || '/placeholder-product.jpg'" :alt="item.product?.name" />
              </div>
              <div class="product-info">
                <div class="product-name">{{ item.product?.name }}</div>
                <div class="product-sku">SKU: {{ item.product?.sku }}</div>
                <div v-if="item.variant" class="product-variant">
                  规格: {{ item.variant.name }}
                </div>
              </div>
              <div class="product-price">
                <div class="unit-price">¥{{ item.price }}</div>
                <div class="quantity">x{{ item.quantity }}</div>
              </div>
              <div class="product-total">
                ¥{{ (item.price * item.quantity).toFixed(2) }}
              </div>
            </div>
          </div>
        </el-card>
      </div>

      <!-- 费用明细 -->
      <div class="amount-section">
        <el-card>
          <template #header>
            <span>💰 费用明细</span>
          </template>
          <div class="amount-details">
            <div class="amount-row">
              <span class="label">商品金额:</span>
              <span class="value">¥{{ order.subtotal }}</span>
            </div>
            <div class="amount-row" v-if="order.shippingFee > 0">
              <span class="label">运费:</span>
              <span class="value">¥{{ order.shippingFee }}</span>
            </div>
            <div class="amount-row" v-if="order.discountAmount > 0">
              <span class="label">优惠金额:</span>
              <span class="value discount">-¥{{ order.discountAmount }}</span>
            </div>
            <div class="amount-row" v-if="order.couponAmount > 0">
              <span class="label">优惠券:</span>
              <span class="value discount">-¥{{ order.couponAmount }}</span>
            </div>
            <div class="amount-row total">
              <span class="label">实付金额:</span>
              <span class="value">¥{{ order.totalAmount }}</span>
            </div>
          </div>
        </el-card>
      </div>

      <!-- 订单状态历史 -->
      <div class="history-section">
        <el-card>
          <template #header>
            <span>📊 状态历史</span>
          </template>
          <el-timeline>
            <el-timeline-item
              v-for="(history, index) in order.statusHistory"
              :key="index"
              :timestamp="formatDate(history.createdAt)"
              :type="getTimelineType(history.status)"
            >
              <div class="timeline-content">
                <div class="timeline-title">{{ getStatusText(history.status) }}</div>
                <div v-if="history.remark" class="timeline-remark">{{ history.remark }}</div>
                <div v-if="history.operator" class="timeline-operator">操作人: {{ history.operator }}</div>
              </div>
            </el-timeline-item>
          </el-timeline>
        </el-card>
      </div>

      <!-- 备注信息 -->
      <div class="remarks-section" v-if="order.remark || order.adminRemark">
        <el-card>
          <template #header>
            <span>📝 备注信息</span>
          </template>
          <div class="remarks-content">
            <div v-if="order.remark" class="remark-item">
              <div class="remark-label">用户备注:</div>
              <div class="remark-content">{{ order.remark }}</div>
            </div>
            <div v-if="order.adminRemark" class="remark-item">
              <div class="remark-label">管理员备注:</div>
              <div class="remark-content">{{ order.adminRemark }}</div>
            </div>
          </div>
        </el-card>
      </div>
    </div>

    <div v-else class="error-container">
      <el-empty description="订单不存在或已被删除" />
    </div>

    <!-- 发货对话框 -->
    <el-dialog
      v-model="showShipDialog"
      title="订单发货"
      width="600px"
    >
      <el-form ref="shipFormRef" :model="shipForm" :rules="shipRules" label-width="100px">
        <el-form-item label="物流公司" prop="logisticsCompany">
          <el-select v-model="shipForm.logisticsCompany" placeholder="选择物流公司">
            <el-option label="顺丰速运" value="shunfeng" />
            <el-option label="圆通速递" value="yuantong" />
            <el-option label="中通快递" value="zhongtong" />
            <el-option label="申通快递" value="shentong" />
            <el-option label="韵达速递" value="yunda" />
            <el-option label="邮政EMS" value="ems" />
            <el-option label="京东物流" value="jd" />
            <el-option label="其他" value="other" />
          </el-select>
        </el-form-item>

        <el-form-item label="快递单号" prop="trackingNumber">
          <el-input v-model="shipForm.trackingNumber" placeholder="请输入快递单号" />
        </el-form-item>

        <el-form-item label="发货备注">
          <el-input
            v-model="shipForm.remark"
            type="textarea"
            placeholder="发货备注（可选）"
            :rows="3"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="showShipDialog = false">取消</el-button>
        <el-button type="primary" @click="confirmShip" :loading="shipping">
          确认发货
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { ArrowLeft, Printer, Refresh, Loading } from '@element-plus/icons-vue'
import api from '@/utils/api'

const route = useRoute()
const router = useRouter()

// 响应式数据
const loading = ref(false)
const refreshing = ref(false)
const printing = ref(false)
const processing = ref(false)
const shipping = ref(false)
const order = ref(null)
const showShipDialog = ref(false)

// 发货表单
const shipForm = reactive({
  logisticsCompany: '',
  trackingNumber: '',
  remark: ''
})

const shipRules = {
  logisticsCompany: [
    { required: true, message: '请选择物流公司', trigger: 'change' }
  ],
  trackingNumber: [
    { required: true, message: '请输入快递单号', trigger: 'blur' }
  ]
}

// 方法
const loadOrder = async () => {
  loading.value = true
  try {
    const orderId = route.params.id
    const response = await api.get(`/admin/orders/${orderId}`)

    if (response.success) {
      order.value = response.data
    } else {
      ElMessage.error(response.message || '加载订单详情失败')
    }
  } catch (error) {
    console.error('加载订单详情失败:', error)
    ElMessage.error('加载订单详情失败')
  } finally {
    loading.value = false
  }
}

const refreshOrder = async () => {
  refreshing.value = true
  try {
    await loadOrder()
    ElMessage.success('订单详情刷新成功')
  } catch (error) {
    ElMessage.error('刷新失败')
  } finally {
    refreshing.value = false
  }
}

const confirmOrder = async () => {
  try {
    await ElMessageBox.confirm(
      `确定要确认订单"${order.value.orderNumber}"吗？`,
      '确认订单',
      {
        confirmButtonText: '确认',
        cancelButtonText: '取消',
        type: 'info'
      }
    )

    processing.value = true
    const response = await api.put(`/admin/orders/${order.value.id}/confirm`)

    if (response.success) {
      ElMessage.success('订单确认成功')
      loadOrder()
    } else {
      ElMessage.error(response.message || '确认失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('确认订单失败:', error)
      ElMessage.error('确认订单失败')
    }
  } finally {
    processing.value = false
  }
}

const confirmShip = async () => {
  shipping.value = true
  try {
    const response = await api.put(`/admin/orders/${order.value.id}/ship`, {
      logisticsCompany: shipForm.logisticsCompany,
      trackingNumber: shipForm.trackingNumber,
      remark: shipForm.remark
    })

    if (response.success) {
      ElMessage.success('发货成功')
      showShipDialog.value = false
      loadOrder()
    } else {
      ElMessage.error(response.message || '发货失败')
    }
  } catch (error) {
    console.error('发货失败:', error)
    ElMessage.error('发货失败')
  } finally {
    shipping.value = false
  }
}

const deliverOrder = async () => {
  try {
    await ElMessageBox.confirm(
      `确定订单"${order.value.orderNumber}"已送达吗？`,
      '确认送达',
      {
        confirmButtonText: '确认送达',
        cancelButtonText: '取消',
        type: 'info'
      }
    )

    processing.value = true
    const response = await api.put(`/admin/orders/${order.value.id}/deliver`)

    if (response.success) {
      ElMessage.success('订单送达确认成功')
      loadOrder()
    } else {
      ElMessage.error(response.message || '操作失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('确认送达失败:', error)
      ElMessage.error('确认送达失败')
    }
  } finally {
    processing.value = false
  }
}

const cancelOrder = async () => {
  try {
    const { value: reason } = await ElMessageBox.prompt(
      '请输入取消原因:',
      `取消订单 ${order.value.orderNumber}`,
      {
        confirmButtonText: '确认取消',
        cancelButtonText: '取消',
        inputType: 'textarea',
        inputPlaceholder: '请输入取消原因...'
      }
    )

    processing.value = true
    const response = await api.put(`/admin/orders/${order.value.id}/cancel`, {
      reason: reason || '管理员取消'
    })

    if (response.success) {
      ElMessage.success('订单取消成功')
      loadOrder()
    } else {
      ElMessage.error(response.message || '取消失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('取消订单失败:', error)
      ElMessage.error('取消订单失败')
    }
  } finally {
    processing.value = false
  }
}

const printOrder = async () => {
  printing.value = true
  try {
    const response = await api.get(`/admin/orders/${order.value.id}/print`)

    if (response.success) {
      const printWindow = window.open('', '_blank')
      printWindow.document.write(response.data.printContent)
      printWindow.document.close()
      printWindow.print()
      printWindow.close()
      ElMessage.success('打印任务已发送')
    }
  } catch (error) {
    console.error('打印订单失败:', error)
    ElMessage.error('打印订单失败')
  } finally {
    printing.value = false
  }
}

// 工具函数
const getStatusType = (status) => {
  const types = {
    'pending': 'warning',
    'confirmed': 'info',
    'shipped': 'primary',
    'delivered': 'success',
    'completed': 'success',
    'cancelled': 'danger',
    'refunded': 'danger'
  }
  return types[status] || 'info'
}

const getStatusText = (status) => {
  const texts = {
    'pending': '待付款',
    'confirmed': '已确认',
    'shipped': '已发货',
    'delivered': '已送达',
    'completed': '已完成',
    'cancelled': '已取消',
    'refunded': '已退款'
  }
  return texts[status] || status
}

const getStatusDescription = (status) => {
  const descriptions = {
    'pending': '等待用户付款确认',
    'confirmed': '订单已确认，等待发货',
    'shipped': '订单已发货，运输中',
    'delivered': '订单已送达收货地址',
    'completed': '订单已完成',
    'cancelled': '订单已取消',
    'refunded': '订单已退款'
  }
  return descriptions[status] || ''
}

const getPaymentMethodText = (method) => {
  const texts = {
    'wechat': '微信支付',
    'alipay': '支付宝',
    'balance': '余额支付'
  }
  return texts[method] || method
}

const getTimelineType = (status) => {
  const types = {
    'pending': 'warning',
    'confirmed': 'primary',
    'shipped': 'primary',
    'delivered': 'success',
    'completed': 'success',
    'cancelled': 'danger',
    'refunded': 'danger'
  }
  return types[status] || 'info'
}

const formatDate = (dateStr) => {
  const date = new Date(dateStr)
  return date.toLocaleDateString() + ' ' + date.toLocaleTimeString()
}

// 生命周期
onMounted(() => {
  loadOrder()
})
</script>

<style scoped>
.order-detail {
  padding: 20px;
  background: #f5f5f5;
  min-height: 100vh;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.header-left {
  display: flex;
  align-items: center;
}

.header-left h1 {
  margin: 0 0 5px 0;
  color: #303133;
  font-size: 24px;
}

.header-left p {
  margin: 0;
  color: #606266;
  font-size: 14px;
}

.header-actions {
  display: flex;
  gap: 12px;
}

.loading-container,
.error-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 400px;
  color: #606266;
  gap: 12px;
}

.order-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.status-section {
  margin-bottom: 20px;
}

.status-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
}

.status-info {
  display: flex;
  align-items: center;
  gap: 16px;
}

.status-desc {
  color: #606266;
  font-size: 14px;
}

.status-actions {
  display: flex;
  gap: 12px;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
  margin-bottom: 20px;
}

.info-card {
  height: fit-content;
}

.info-content {
  padding: 16px;
}

.info-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  font-size: 14px;
}

.info-row:last-child {
  margin-bottom: 0;
}

.label {
  color: #606266;
  font-weight: 500;
}

.value {
  color: #303133;
  text-align: right;
  flex: 1;
  margin-left: 12px;
}

.user-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #EBEEF5;
}

.user-avatar {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  overflow: hidden;
  background: #F5F7FA;
}

.user-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.default-avatar {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  color: #909399;
  background: #F5F7FA;
}

.user-details {
  flex: 1;
}

.user-name {
  font-size: 16px;
  font-weight: 500;
  color: #303133;
  margin-bottom: 4px;
}

.user-level {
  font-size: 12px;
  color: #909399;
}

.no-data {
  text-align: center;
  color: #C0C4CC;
  font-style: italic;
  padding: 20px;
}

.products-section,
.amount-section,
.history-section,
.remarks-section {
  margin-bottom: 20px;
}

.products-list {
  padding: 16px;
}

.product-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px 0;
  border-bottom: 1px solid #EBEEF5;
}

.product-item:last-child {
  border-bottom: none;
}

.product-image {
  width: 80px;
  height: 80px;
  border-radius: 8px;
  overflow: hidden;
  background: #F5F7FA;
}

.product-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.product-info {
  flex: 1;
}

.product-name {
  font-size: 16px;
  color: #303133;
  margin-bottom: 4px;
  font-weight: 500;
}

.product-sku {
  font-size: 12px;
  color: #909399;
  margin-bottom: 2px;
}

.product-variant {
  font-size: 12px;
  color: #606266;
}

.product-price {
  text-align: center;
  min-width: 80px;
}

.unit-price {
  font-size: 14px;
  color: #303133;
  margin-bottom: 4px;
}

.quantity {
  font-size: 12px;
  color: #909399;
}

.product-total {
  font-size: 16px;
  font-weight: bold;
  color: #e74c3c;
  text-align: right;
  min-width: 100px;
}

.amount-details {
  padding: 16px;
}

.amount-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  font-size: 14px;
}

.amount-row:last-child {
  margin-bottom: 0;
}

.amount-row.total {
  border-top: 1px solid #EBEEF5;
  padding-top: 12px;
  font-size: 16px;
  font-weight: bold;
}

.amount-row .label {
  color: #606266;
}

.amount-row .value {
  color: #303133;
}

.amount-row .value.discount {
  color: #67C23A;
}

.amount-row.total .value {
  color: #e74c3c;
  font-size: 18px;
}

.timeline-content {
  margin-bottom: 8px;
}

.timeline-title {
  font-size: 14px;
  font-weight: 500;
  color: #303133;
  margin-bottom: 4px;
}

.timeline-remark {
  font-size: 12px;
  color: #606266;
  margin-bottom: 2px;
}

.timeline-operator {
  font-size: 11px;
  color: #909399;
}

.remarks-content {
  padding: 16px;
}

.remark-item {
  margin-bottom: 16px;
}

.remark-item:last-child {
  margin-bottom: 0;
}

.remark-label {
  font-size: 14px;
  font-weight: 500;
  color: #303133;
  margin-bottom: 8px;
}

.remark-content {
  font-size: 14px;
  color: #606266;
  line-height: 1.6;
  background: #F5F7FA;
  padding: 12px;
  border-radius: 4px;
}

@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    align-items: stretch;
    gap: 16px;
  }

  .header-left {
    flex-direction: column;
    align-items: flex-start;
  }

  .header-actions {
    justify-content: center;
  }

  .status-header {
    flex-direction: column;
    align-items: stretch;
    gap: 16px;
  }

  .status-actions {
    justify-content: center;
  }

  .info-grid {
    grid-template-columns: 1fr;
  }

  .product-item {
    flex-direction: column;
    text-align: center;
    gap: 12px;
  }

  .info-row {
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
  }

  .value {
    text-align: left;
    margin-left: 0;
  }
}
</style>