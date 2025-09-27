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

    <!-- 订单状态流程 -->
    <div class="status-timeline">
      <h3>📋 订单状态流程</h3>
      <div class="timeline">
        <div v-for="(step, index) in statusSteps" :key="index"
             class="timeline-item"
             :class="{ active: step.active, completed: step.completed }">
          <div class="timeline-icon">{{ step.icon }}</div>
          <div class="timeline-content">
            <div class="timeline-title">{{ step.title }}</div>
            <div class="timeline-time">{{ step.time }}</div>
          </div>
        </div>
      </div>
    </div>

    <!-- 订单基本信息 -->
    <div class="info-section">
      <div class="info-grid">
        <!-- 订单信息 -->
        <div class="info-card">
          <h3>📋 订单信息</h3>
          <div class="info-row">
            <span class="label">订单号:</span>
            <span class="value">{{ order.orderNo }}</span>
          </div>
          <div class="info-row">
            <span class="label">下单时间:</span>
            <span class="value">{{ order.createTime }}</span>
          </div>
          <div class="info-row">
            <span class="label">订单来源:</span>
            <span class="value">{{ order.source }}</span>
          </div>
          <div class="info-row">
            <span class="label">订单状态:</span>
            <span class="value">
              <span class="status-badge" :class="'status-' + order.status">
                {{ getStatusName(order.status) }}
              </span>
            </span>
          </div>
          <div class="info-row">
            <span class="label">备注信息:</span>
            <span class="value">{{ order.remark || '无' }}</span>
          </div>
        </div>

        <!-- 用户信息 -->
        <div class="info-card">
          <h3>👤 用户信息</h3>
          <div class="info-row">
            <span class="label">用户姓名:</span>
            <span class="value">{{ order.userName }}</span>
          </div>
          <div class="info-row">
            <span class="label">联系电话:</span>
            <span class="value">{{ order.userPhone }}</span>
          </div>
          <div class="info-row">
            <span class="label">用户等级:</span>
            <span class="value">{{ order.userLevel || 'VIP会员' }}</span>
          </div>
          <div class="info-row">
            <span class="label">注册时间:</span>
            <span class="value">{{ order.userRegisterTime || '2023-05-15' }}</span>
          </div>
        </div>

        <!-- 收货信息 -->
        <div class="info-card">
          <h3>📍 收货信息</h3>
          <div class="info-row">
            <span class="label">收货人:</span>
            <span class="value">{{ order.receiverName || order.userName }}</span>
          </div>
          <div class="info-row">
            <span class="label">联系电话:</span>
            <span class="value">{{ order.receiverPhone || order.userPhone }}</span>
          </div>
          <div class="info-row">
            <span class="label">收货地址:</span>
            <span class="value">{{ order.address || '广东省深圳市南山区科技园南路1001号' }}</span>
          </div>
          <div class="info-row">
            <span class="label">邮政编码:</span>
            <span class="value">{{ order.zipCode || '518057' }}</span>
          </div>
        </div>

        <!-- 支付信息 -->
        <div class="info-card">
          <h3>💰 支付信息</h3>
          <div class="info-row">
            <span class="label">支付方式:</span>
            <span class="value">{{ getPaymentMethodName(order.paymentMethod) }}</span>
          </div>
          <div class="info-row">
            <span class="label">商品总额:</span>
            <span class="value">¥{{ order.productAmount?.toFixed(2) || (order.amount - 10).toFixed(2) }}</span>
          </div>
          <div class="info-row">
            <span class="label">运费:</span>
            <span class="value">¥{{ order.shippingFee?.toFixed(2) || '10.00' }}</span>
          </div>
          <div class="info-row">
            <span class="label">优惠金额:</span>
            <span class="value">-¥{{ order.discountAmount?.toFixed(2) || '0.00' }}</span>
          </div>
          <div class="info-row total-row">
            <span class="label">实付金额:</span>
            <span class="value total-amount">¥{{ order.amount.toFixed(2) }}</span>
          </div>
          <div class="info-row">
            <span class="label">支付时间:</span>
            <span class="value">{{ order.payTime || order.createTime }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 商品信息 -->
    <div class="products-section">
      <h3>🛍️ 商品信息</h3>
      <div class="products-table">
        <div class="table-header">
          <div class="col-image">商品图片</div>
          <div class="col-title">商品名称</div>
          <div class="col-specs">规格</div>
          <div class="col-price">单价</div>
          <div class="col-quantity">数量</div>
          <div class="col-total">小计</div>
        </div>
        <div v-for="item in order.items" :key="item.productId" class="table-row">
          <div class="col-image">
            <img :src="item.image" :alt="item.title" class="product-image">
          </div>
          <div class="col-title">
            <div class="product-title">{{ item.title }}</div>
            <div class="product-sku">SKU: {{ item.sku || 'PRD' + item.productId }}</div>
          </div>
          <div class="col-specs">{{ item.specs }}</div>
          <div class="col-price">¥{{ item.price.toFixed(2) }}</div>
          <div class="col-quantity">{{ item.quantity }}</div>
          <div class="col-total">¥{{ (item.price * item.quantity).toFixed(2) }}</div>
        </div>
      </div>
    </div>

    <!-- 物流信息 -->
    <div v-if="order.status !== 'pending'" class="logistics-section">
      <h3>🚚 物流信息</h3>
      <div class="logistics-card">
        <div class="logistics-header">
          <div class="logistics-company">
            <span class="company-name">{{ order.logisticsCompany || '顺丰快递' }}</span>
            <span class="tracking-number">运单号: {{ order.trackingNumber || 'SF1234567890' }}</span>
          </div>
          <button v-if="order.status === 'shipped'" class="btn btn-primary btn-small" @click="updateLogistics">
            🔄 更新物流
          </button>
        </div>
        <div class="logistics-timeline">
          <div v-for="(log, index) in logisticsHistory" :key="index" class="logistics-item">
            <div class="logistics-time">{{ log.time }}</div>
            <div class="logistics-status">{{ log.status }}</div>
            <div class="logistics-location">{{ log.location }}</div>
          </div>
        </div>
      </div>
    </div>

    <!-- 操作记录 -->
    <div class="operation-section">
      <h3>📝 操作记录</h3>
      <div class="operation-list">
        <div v-for="(op, index) in operationHistory" :key="index" class="operation-item">
          <div class="operation-time">{{ op.time }}</div>
          <div class="operation-user">{{ op.operator }}</div>
          <div class="operation-action">{{ op.action }}</div>
          <div class="operation-remark">{{ op.remark }}</div>
        </div>
      </div>
    </div>

    <!-- 发货弹窗 -->
    <div v-if="showShipModal" class="modal-overlay" @click="closeShipModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>🚚 订单发货</h3>
          <button class="modal-close" @click="closeShipModal">×</button>
        </div>
        <div class="modal-body">
          <div class="form-row">
            <label>物流公司:</label>
            <select v-model="shipForm.company">
              <option value="顺丰快递">顺丰快递</option>
              <option value="中通快递">中通快递</option>
              <option value="圆通快递">圆通快递</option>
              <option value="申通快递">申通快递</option>
              <option value="韵达快递">韵达快递</option>
            </select>
          </div>
          <div class="form-row">
            <label>运单号:</label>
            <input type="text" v-model="shipForm.trackingNumber" placeholder="请输入运单号">
          </div>
          <div class="form-row">
            <label>发货备注:</label>
            <textarea v-model="shipForm.remark" placeholder="发货备注信息"></textarea>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" @click="closeShipModal">取消</button>
          <button class="btn btn-primary" @click="confirmShip">确认发货</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'

const router = useRouter()
const route = useRoute()

// 响应式数据
const showShipModal = ref(false)
const shipForm = reactive({
  company: '顺丰快递',
  trackingNumber: '',
  remark: ''
})

// 模拟订单数据
const order = ref({
  id: parseInt(route.params.id),
  orderNo: 'WX202403280001',
  source: '微信小程序',
  userName: '张三',
  userPhone: '138****8888',
  items: [
    {
      productId: 1,
      title: '春季新款连衣裙',
      specs: '红色/M',
      quantity: 1,
      price: 299.00,
      image: 'https://picsum.photos/80/80?random=1',
      sku: 'CLY001'
    },
    {
      productId: 2,
      title: '时尚手提包',
      specs: '黑色',
      quantity: 1,
      price: 199.00,
      image: 'https://picsum.photos/80/80?random=2',
      sku: 'STB002'
    }
  ],
  amount: 498.00,
  paymentMethod: 'wechat',
  status: 'paid',
  createTime: '2024-03-28 14:30:25',
  updateTime: '2024-03-28 14:32:15',
  remark: '尽快发货，谢谢！'
})

// 订单状态步骤
const statusSteps = computed(() => [
  {
    icon: '📝',
    title: '订单提交',
    time: order.value.createTime,
    active: true,
    completed: true
  },
  {
    icon: '💰',
    title: '支付完成',
    time: order.value.status !== 'pending' ? order.value.createTime : '',
    active: order.value.status !== 'pending',
    completed: order.value.status !== 'pending'
  },
  {
    icon: '📦',
    title: '准备发货',
    time: ['shipped', 'delivered', 'completed'].includes(order.value.status) ? '2024-03-28 16:00:00' : '',
    active: ['shipped', 'delivered', 'completed'].includes(order.value.status),
    completed: ['shipped', 'delivered', 'completed'].includes(order.value.status)
  },
  {
    icon: '🚚',
    title: '已发货',
    time: ['delivered', 'completed'].includes(order.value.status) ? '2024-03-29 09:30:00' : '',
    active: ['delivered', 'completed'].includes(order.value.status),
    completed: ['delivered', 'completed'].includes(order.value.status)
  },
  {
    icon: '✅',
    title: '交易完成',
    time: order.value.status === 'completed' ? '2024-03-30 15:20:00' : '',
    active: order.value.status === 'completed',
    completed: order.value.status === 'completed'
  }
])

// 物流历史记录
const logisticsHistory = ref([
  {
    time: '2024-03-29 16:30:00',
    status: '快件已送达',
    location: '已签收，签收人：本人'
  },
  {
    time: '2024-03-29 14:20:00',
    status: '正在派送',
    location: '深圳南山派送中心'
  },
  {
    time: '2024-03-29 08:15:00',
    status: '运输中',
    location: '深圳转运中心'
  },
  {
    time: '2024-03-28 20:00:00',
    status: '已发货',
    location: '商家仓库'
  }
])

// 操作历史记录
const operationHistory = ref([
  {
    time: '2024-03-28 14:32:15',
    operator: '系统',
    action: '支付完成',
    remark: '微信支付成功'
  },
  {
    time: '2024-03-28 14:30:25',
    operator: '用户',
    action: '提交订单',
    remark: '订单创建成功'
  }
])

// 方法
const goBack = () => {
  router.push('/admin/orders')
}

const handleShip = () => {
  showShipModal.value = true
}

const closeShipModal = () => {
  showShipModal.value = false
  shipForm.company = '顺丰快递'
  shipForm.trackingNumber = ''
  shipForm.remark = ''
}

const confirmShip = () => {
  if (!shipForm.trackingNumber.trim()) {
    alert('请输入运单号')
    return
  }

  // 更新订单状态
  order.value.status = 'shipped'
  order.value.logisticsCompany = shipForm.company
  order.value.trackingNumber = shipForm.trackingNumber
  order.value.updateTime = new Date().toLocaleString()

  // 添加操作记录
  operationHistory.value.unshift({
    time: new Date().toLocaleString(),
    operator: '管理员',
    action: '订单发货',
    remark: `${shipForm.company} - ${shipForm.trackingNumber}`
  })

  closeShipModal()
  alert('发货成功！')
}

const handleCancel = () => {
  if (confirm(`确定要取消订单 ${order.value.orderNo} 吗？`)) {
    order.value.status = 'cancelled'
    order.value.updateTime = new Date().toLocaleString()

    operationHistory.value.unshift({
      time: new Date().toLocaleString(),
      operator: '管理员',
      action: '取消订单',
      remark: '管理员取消订单'
    })

    alert('订单已取消')
  }
}

const handleUpdateLogistics = () => {
  console.log('更新物流信息')
  alert('物流信息已更新')
}

const updateLogistics = () => {
  console.log('刷新物流信息')
  alert('物流信息已刷新')
}

const printOrder = () => {
  window.print()
}

const getStatusName = (status) => {
  const statusMap = {
    pending: '待支付',
    paid: '已支付',
    shipped: '已发货',
    delivered: '已送达',
    completed: '已完成',
    cancelled: '已取消',
    refunded: '已退款'
  }
  return statusMap[status] || status
}

const getPaymentMethodName = (method) => {
  const methodMap = {
    wechat: '微信支付',
    alipay: '支付宝',
    credit: '信用卡'
  }
  return methodMap[method] || method
}

onMounted(() => {
  console.log(`✅ 订单详情页面已加载，订单ID: ${route.params.id}`)
})
</script>

<style scoped>
.order-detail {
  padding: 20px;
  background: #f5f5f5;
  min-height: calc(100vh - 64px);
}

.page-header {
  background: white;
  padding: 24px;
  border-radius: 8px;
  margin-bottom: 20px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.header-left {
  flex: 1;
}

.btn-back {
  background: none;
  border: none;
  color: #007bff;
  cursor: pointer;
  font-size: 14px;
  margin-bottom: 8px;
  padding: 4px 0;
}

.btn-back:hover {
  text-decoration: underline;
}

.header-left h1 {
  margin: 0 0 8px 0;
  color: #2c3e50;
  font-size: 24px;
}

.order-no {
  color: #6c757d;
  font-size: 14px;
}

.header-actions {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.btn {
  padding: 8px 16px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.2s ease;
}

.btn-primary {
  background: #007bff;
  color: white;
}

.btn-primary:hover {
  background: #0056b3;
}

.btn-secondary {
  background: #6c757d;
  color: white;
}

.btn-secondary:hover {
  background: #545b62;
}

.btn-success {
  background: #28a745;
  color: white;
}

.btn-success:hover {
  background: #218838;
}

.btn-danger {
  background: #dc3545;
  color: white;
}

.btn-danger:hover {
  background: #c82333;
}

.btn-small {
  padding: 4px 8px;
  font-size: 12px;
}

.status-timeline {
  background: white;
  padding: 24px;
  border-radius: 8px;
  margin-bottom: 20px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.status-timeline h3 {
  margin: 0 0 16px 0;
  color: #2c3e50;
}

.timeline {
  display: flex;
  justify-content: space-between;
  position: relative;
}

.timeline::before {
  content: '';
  position: absolute;
  top: 30px;
  left: 40px;
  right: 40px;
  height: 2px;
  background: #e9ecef;
  z-index: 1;
}

.timeline-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
  z-index: 2;
}

.timeline-icon {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background: #e9ecef;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  margin-bottom: 8px;
}

.timeline-item.active .timeline-icon {
  background: #007bff;
  color: white;
}

.timeline-item.completed .timeline-icon {
  background: #28a745;
  color: white;
}

.timeline-content {
  text-align: center;
}

.timeline-title {
  font-weight: 500;
  color: #495057;
  margin-bottom: 4px;
}

.timeline-time {
  font-size: 12px;
  color: #6c757d;
}

.info-section {
  margin-bottom: 20px;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
}

.info-card {
  background: white;
  padding: 24px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.info-card h3 {
  margin: 0 0 16px 0;
  color: #2c3e50;
  font-size: 16px;
  border-bottom: 1px solid #e9ecef;
  padding-bottom: 8px;
}

.info-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  padding: 8px 0;
}

.info-row .label {
  color: #6c757d;
  font-size: 14px;
  min-width: 80px;
}

.info-row .value {
  color: #495057;
  font-size: 14px;
  text-align: right;
  word-break: break-word;
}

.total-row {
  border-top: 1px solid #e9ecef;
  padding-top: 12px;
  margin-top: 8px;
}

.total-amount {
  color: #e83e8c;
  font-weight: 600;
  font-size: 16px;
}

.status-badge {
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
}

.status-pending {
  background: #fff3cd;
  color: #856404;
}

.status-paid {
  background: #d4edda;
  color: #155724;
}

.status-shipped {
  background: #d1ecf1;
  color: #0c5460;
}

.status-delivered {
  background: #d4edda;
  color: #155724;
}

.status-completed {
  background: #d4edda;
  color: #155724;
}

.status-cancelled {
  background: #f8d7da;
  color: #721c24;
}

.products-section {
  background: white;
  padding: 24px;
  border-radius: 8px;
  margin-bottom: 20px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.products-section h3 {
  margin: 0 0 16px 0;
  color: #2c3e50;
}

.products-table {
  border: 1px solid #e9ecef;
  border-radius: 8px;
  overflow: hidden;
}

.table-header, .table-row {
  display: grid;
  grid-template-columns: 80px 1fr 120px 100px 80px 100px;
  gap: 12px;
  padding: 12px;
  align-items: center;
}

.table-header {
  background: #f8f9fa;
  font-weight: 600;
  color: #495057;
  border-bottom: 2px solid #e9ecef;
}

.table-row {
  border-bottom: 1px solid #e9ecef;
}

.table-row:last-child {
  border-bottom: none;
}

.product-image {
  width: 60px;
  height: 60px;
  border-radius: 4px;
  object-fit: cover;
}

.product-title {
  font-weight: 500;
  color: #495057;
  margin-bottom: 4px;
}

.product-sku {
  font-size: 12px;
  color: #6c757d;
}

.logistics-section, .operation-section {
  background: white;
  padding: 24px;
  border-radius: 8px;
  margin-bottom: 20px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.logistics-section h3, .operation-section h3 {
  margin: 0 0 16px 0;
  color: #2c3e50;
}

.logistics-card {
  border: 1px solid #e9ecef;
  border-radius: 8px;
  overflow: hidden;
}

.logistics-header {
  background: #f8f9fa;
  padding: 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.company-name {
  font-weight: 600;
  color: #495057;
  margin-right: 16px;
}

.tracking-number {
  color: #6c757d;
  font-size: 14px;
}

.logistics-timeline {
  padding: 16px;
}

.logistics-item {
  display: grid;
  grid-template-columns: 140px 1fr 200px;
  gap: 16px;
  padding: 8px 0;
  border-bottom: 1px solid #f8f9fa;
}

.logistics-item:last-child {
  border-bottom: none;
}

.logistics-time {
  font-size: 14px;
  color: #6c757d;
}

.logistics-status {
  font-weight: 500;
  color: #495057;
}

.logistics-location {
  font-size: 14px;
  color: #6c757d;
}

.operation-list {
  border: 1px solid #e9ecef;
  border-radius: 8px;
  overflow: hidden;
}

.operation-item {
  display: grid;
  grid-template-columns: 140px 100px 120px 1fr;
  gap: 16px;
  padding: 12px 16px;
  border-bottom: 1px solid #f8f9fa;
}

.operation-item:last-child {
  border-bottom: none;
}

.operation-time {
  font-size: 14px;
  color: #6c757d;
}

.operation-user {
  font-weight: 500;
  color: #495057;
}

.operation-action {
  color: #007bff;
  font-weight: 500;
}

.operation-remark {
  color: #6c757d;
  font-size: 14px;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background: white;
  border-radius: 8px;
  width: 90%;
  max-width: 500px;
  max-height: 90vh;
  overflow-y: auto;
}

.modal-header {
  padding: 20px 24px;
  border-bottom: 1px solid #e9ecef;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.modal-header h3 {
  margin: 0;
  color: #2c3e50;
}

.modal-close {
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: #6c757d;
  padding: 0;
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.modal-close:hover {
  color: #495057;
}

.modal-body {
  padding: 20px 24px;
}

.form-row {
  margin-bottom: 16px;
}

.form-row label {
  display: block;
  margin-bottom: 4px;
  font-weight: 500;
  color: #495057;
}

.form-row input,
.form-row select,
.form-row textarea {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #ced4da;
  border-radius: 4px;
  font-size: 14px;
}

.form-row textarea {
  height: 80px;
  resize: vertical;
}

.modal-footer {
  padding: 16px 24px;
  border-top: 1px solid #e9ecef;
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    gap: 16px;
  }

  .header-actions {
    width: 100%;
    justify-content: flex-start;
  }

  .timeline {
    flex-direction: column;
    gap: 20px;
  }

  .timeline::before {
    left: 30px;
    top: 60px;
    bottom: 0;
    width: 2px;
    height: auto;
  }

  .timeline-item {
    flex-direction: row;
    align-items: center;
    text-align: left;
  }

  .timeline-icon {
    margin-right: 16px;
    margin-bottom: 0;
  }

  .info-grid {
    grid-template-columns: 1fr;
  }

  .table-header, .table-row {
    grid-template-columns: 1fr;
    gap: 8px;
  }

  .logistics-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .logistics-item {
    grid-template-columns: 1fr;
    gap: 4px;
  }

  .operation-item {
    grid-template-columns: 1fr;
    gap: 4px;
  }
}
</style>