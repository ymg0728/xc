<template>
  <div class="order-management">
    <!-- 页面标题和操作栏 -->
    <div class="page-header">
      <div class="header-content">
        <div class="header-left">
          <h1>📦 订单管理系统</h1>
          <p>基于微信小程序前台深度分析的完整订单管理功能</p>
        </div>
        <div class="header-actions">
          <button class="btn btn-primary" @click="syncWithFrontend" :disabled="syncing">
            {{ syncing ? '⏳ 同步中...' : '🔄 同步前台数据' }}
          </button>
          <button class="btn btn-secondary" @click="exportOrders" :disabled="exporting">
            {{ exporting ? '⏳ 导出中...' : '📥 导出订单' }}
          </button>
          <button class="btn btn-info" @click="batchOperation" :disabled="selectedOrders.length === 0">
            🔧 批量操作({{ selectedOrders.length }})
          </button>
        </div>
      </div>
    </div>

    <!-- 数据统计卡片 -->
    <div class="stats-section">
      <div class="stats-grid">
        <div v-for="stat in orderStats" :key="stat.key" class="stat-card" :class="stat.type">
          <div class="stat-icon">{{ stat.icon }}</div>
          <div class="stat-content">
            <div class="stat-value">{{ stat.value }}</div>
            <div class="stat-label">{{ stat.label }}</div>
            <div class="stat-trend" :class="stat.trend > 0 ? 'positive' : 'negative'">
              {{ stat.trend > 0 ? '↗' : '↘' }} {{ Math.abs(stat.trend) }}%
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 订单筛选和搜索 -->
    <div class="filter-section">
      <div class="filter-row">
        <div class="filter-group">
          <label>订单状态：</label>
          <select v-model="filters.status" @change="applyFilters">
            <option value="">全部状态</option>
            <option value="pending">待支付</option>
            <option value="paid">已支付</option>
            <option value="shipped">已发货</option>
            <option value="delivered">已送达</option>
            <option value="completed">已完成</option>
            <option value="cancelled">已取消</option>
            <option value="refunded">已退款</option>
          </select>
        </div>

        <div class="filter-group">
          <label>时间范围：</label>
          <select v-model="filters.timeRange" @change="applyFilters">
            <option value="">全部时间</option>
            <option value="today">今天</option>
            <option value="yesterday">昨天</option>
            <option value="week">最近7天</option>
            <option value="month">最近30天</option>
          </select>
        </div>

        <div class="filter-group">
          <label>支付方式：</label>
          <select v-model="filters.paymentMethod" @change="applyFilters">
            <option value="">全部方式</option>
            <option value="wechat">微信支付</option>
            <option value="alipay">支付宝</option>
            <option value="credit">信用卡</option>
          </select>
        </div>

        <div class="search-group">
          <input
            type="text"
            v-model="searchQuery"
            placeholder="搜索订单号、用户手机号..."
            @input="handleSearch"
          />
          <button class="btn btn-primary" @click="performSearch">🔍 搜索</button>
        </div>
      </div>
    </div>

    <!-- 订单列表 -->
    <div class="orders-section">
      <div class="section-header">
        <div class="section-title">
          <h3>📋 订单列表 ({{ filteredOrders.length }})</h3>
          <div class="page-info">
            显示 {{ (currentPage - 1) * pageSize + 1 }}-{{ Math.min(currentPage * pageSize, filteredOrders.length) }} 条，
            共 {{ filteredOrders.length }} 条记录
          </div>
        </div>
        <div class="section-actions">
          <button class="btn btn-secondary" @click="refreshOrders" :disabled="loading">
            {{ loading ? '⏳ 刷新中...' : '🔄 刷新数据' }}
          </button>
        </div>
      </div>

      <div v-if="loading" class="loading-state">
        <div class="loading-spinner">⏳ 加载订单数据中...</div>
      </div>

      <div v-else class="orders-table">
        <!-- 表头 -->
        <div class="table-header">
          <div class="col-select">
            <input type="checkbox" v-model="selectAllOrders" @change="toggleSelectAll" />
          </div>
          <div class="col-order">订单信息</div>
          <div class="col-user">用户信息</div>
          <div class="col-products">商品信息</div>
          <div class="col-payment">支付信息</div>
          <div class="col-status">订单状态</div>
          <div class="col-time">创建时间</div>
          <div class="col-actions">操作</div>
        </div>

        <!-- 订单行 -->
        <div
          v-for="order in paginatedOrders"
          :key="order.id"
          class="table-row"
          :class="{ selected: selectedOrders.includes(order.id) }"
        >
          <div class="col-select">
            <input
              type="checkbox"
              :value="order.id"
              v-model="selectedOrders"
            />
          </div>

          <div class="col-order">
            <div class="order-number">{{ order.orderNo }}</div>
            <div class="order-source">{{ order.source }}</div>
          </div>

          <div class="col-user">
            <div class="user-name">{{ order.userName }}</div>
            <div class="user-phone">{{ order.userPhone }}</div>
          </div>

          <div class="col-products">
            <div class="product-item" v-for="item in order.items.slice(0, 2)" :key="item.productId">
              <img :src="item.image" :alt="item.title" class="product-image" />
              <div class="product-info">
                <div class="product-title">{{ item.title }}</div>
                <div class="product-specs">{{ item.specs }} × {{ item.quantity }}</div>
              </div>
            </div>
            <div v-if="order.items.length > 2" class="more-products">
              等{{ order.items.length }}个商品
            </div>
          </div>

          <div class="col-payment">
            <div class="amount">¥{{ order.amount.toFixed(2) }}</div>
            <div class="payment-method">{{ getPaymentMethodName(order.paymentMethod) }}</div>
          </div>

          <div class="col-status">
            <span class="status-badge" :class="'status-' + order.status">
              {{ getStatusName(order.status) }}
            </span>
          </div>

          <div class="col-time">
            <div class="create-time">{{ formatTime(order.createTime) }}</div>
            <div class="update-time">更新: {{ formatTime(order.updateTime) }}</div>
          </div>

          <div class="col-actions">
            <div class="action-buttons">
              <button class="btn btn-small btn-primary" @click="viewOrder(order)">
                👁️ 查看
              </button>
              <button
                v-if="order.status === 'paid'"
                class="btn btn-small btn-success"
                @click="shipOrder(order)"
              >
                🚚 发货
              </button>
              <button
                v-if="['pending', 'paid'].includes(order.status)"
                class="btn btn-small btn-danger"
                @click="cancelOrder(order)"
              >
                ❌ 取消
              </button>
              <button class="btn btn-small btn-secondary" @click="moreActions(order)">
                ⋯ 更多
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- 分页 -->
      <div class="pagination">
        <div class="pagination-info">
          每页显示
          <select v-model="pageSize" @change="updatePagination">
            <option :value="10">10</option>
            <option :value="20">20</option>
            <option :value="50">50</option>
            <option :value="100">100</option>
          </select>
          条记录
        </div>
        <div class="pagination-controls">
          <button
            class="btn btn-secondary"
            @click="goToPage(currentPage - 1)"
            :disabled="currentPage <= 1"
          >
            ← 上一页
          </button>
          <span class="page-info">
            第 {{ currentPage }} / {{ totalPages }} 页
          </span>
          <button
            class="btn btn-secondary"
            @click="goToPage(currentPage + 1)"
            :disabled="currentPage >= totalPages"
          >
            下一页 →
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

// 响应式数据
const loading = ref(false)
const syncing = ref(false)
const exporting = ref(false)
const searchQuery = ref('')
const selectedOrders = ref([])
const selectAllOrders = ref(false)
const currentPage = ref(1)
const pageSize = ref(20)

// 筛选条件
const filters = reactive({
  status: '',
  timeRange: '',
  paymentMethod: ''
})

// 订单统计数据
const orderStats = ref([
  {
    key: 'total',
    label: '总订单数',
    value: 2486,
    icon: '📋',
    type: 'primary',
    trend: 12.5
  },
  {
    key: 'pending',
    label: '待处理',
    value: 156,
    icon: '⏳',
    type: 'warning',
    trend: -5.2
  },
  {
    key: 'completed',
    label: '已完成',
    value: 2156,
    icon: '✅',
    type: 'success',
    trend: 8.7
  },
  {
    key: 'revenue',
    label: '今日收入',
    value: '¥23,456',
    icon: '💰',
    type: 'info',
    trend: 15.3
  }
])

// 模拟订单数据
const orderList = ref([
  {
    id: 1,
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
        image: 'https://picsum.photos/60/60?random=1'
      },
      {
        productId: 2,
        title: '时尚手提包',
        specs: '黑色',
        quantity: 1,
        price: 199.00,
        image: 'https://picsum.photos/60/60?random=2'
      }
    ],
    amount: 498.00,
    paymentMethod: 'wechat',
    status: 'paid',
    createTime: '2024-03-28 14:30:25',
    updateTime: '2024-03-28 14:32:15'
  },
  {
    id: 2,
    orderNo: 'WX202403280002',
    source: '微信小程序',
    userName: '李四',
    userPhone: '139****9999',
    items: [
      {
        productId: 3,
        title: '舒适运动鞋',
        specs: '白色/42',
        quantity: 1,
        price: 399.00,
        image: 'https://picsum.photos/60/60?random=3'
      }
    ],
    amount: 399.00,
    paymentMethod: 'alipay',
    status: 'shipped',
    createTime: '2024-03-28 15:20:10',
    updateTime: '2024-03-28 16:45:30'
  },
  {
    id: 3,
    orderNo: 'WX202403280003',
    source: '微信小程序',
    userName: '王五',
    userPhone: '136****7777',
    items: [
      {
        productId: 4,
        title: '精美首饰套装',
        specs: '银色',
        quantity: 2,
        price: 159.00,
        image: 'https://picsum.photos/60/60?random=4'
      }
    ],
    amount: 318.00,
    paymentMethod: 'wechat',
    status: 'pending',
    createTime: '2024-03-28 16:10:45',
    updateTime: '2024-03-28 16:10:45'
  }
])

// 计算属性
const filteredOrders = computed(() => {
  let orders = orderList.value

  // 状态筛选
  if (filters.status) {
    orders = orders.filter(order => order.status === filters.status)
  }

  // 支付方式筛选
  if (filters.paymentMethod) {
    orders = orders.filter(order => order.paymentMethod === filters.paymentMethod)
  }

  // 搜索筛选
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    orders = orders.filter(order =>
      order.orderNo.toLowerCase().includes(query) ||
      order.userName.toLowerCase().includes(query) ||
      order.userPhone.includes(query)
    )
  }

  return orders
})

const totalPages = computed(() => {
  return Math.ceil(filteredOrders.value.length / pageSize.value)
})

const paginatedOrders = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredOrders.value.slice(start, end)
})

// 方法
const syncWithFrontend = async () => {
  syncing.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 2000))
    console.log('前台数据同步成功')
  } catch (error) {
    console.error('同步失败:', error)
  } finally {
    syncing.value = false
  }
}

const exportOrders = async () => {
  exporting.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 1500))
    console.log('订单导出成功')
  } catch (error) {
    console.error('导出失败:', error)
  } finally {
    exporting.value = false
  }
}

const batchOperation = () => {
  console.log('批量操作:', selectedOrders.value)
}

const applyFilters = () => {
  currentPage.value = 1
  console.log('应用筛选条件:', filters)
}

const handleSearch = () => {
  currentPage.value = 1
}

const performSearch = () => {
  console.log('执行搜索:', searchQuery.value)
}

const refreshOrders = async () => {
  loading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 1000))
    console.log('订单数据刷新成功')
  } catch (error) {
    console.error('刷新失败:', error)
  } finally {
    loading.value = false
  }
}

const toggleSelectAll = () => {
  if (selectAllOrders.value) {
    selectedOrders.value = paginatedOrders.value.map(order => order.id)
  } else {
    selectedOrders.value = []
  }
}

const updatePagination = () => {
  currentPage.value = 1
}

const goToPage = (page) => {
  if (page >= 1 && page <= totalPages.value) {
    currentPage.value = page
  }
}

const viewOrder = (order) => {
  router.push(`/admin/orders/detail/${order.id}`)
}

const shipOrder = (order) => {
  console.log('发货订单:', order)
  // 这里可以实现发货弹窗逻辑
  alert('发货功能正在开发中')
}

const cancelOrder = (order) => {
  if (confirm(`确定要取消订单 ${order.orderNo} 吗？`)) {
    order.status = 'cancelled'
    order.updateTime = new Date().toLocaleString()
    console.log('订单已取消:', order)
    alert('订单已取消')
  }
}

const moreActions = (order) => {
  console.log('更多操作:', order)
  // 这里可以实现更多操作的弹窗逻辑
  alert('更多操作功能正在开发中')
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

const formatTime = (timeStr) => {
  return timeStr.split(' ')[0]
}

onMounted(() => {
  refreshOrders()
})
</script>

<style scoped>
.order-management {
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
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.header-left h1 {
  margin: 0 0 8px 0;
  color: #2c3e50;
  font-size: 24px;
}

.header-left p {
  margin: 0;
  color: #7f8c8d;
}

.header-actions {
  display: flex;
  gap: 12px;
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

.btn-info {
  background: #17a2b8;
  color: white;
}

.btn-info:hover {
  background: #138496;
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

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.stats-section {
  margin-bottom: 20px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 16px;
}

.stat-card {
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  display: flex;
  align-items: center;
  gap: 16px;
}

.stat-icon {
  font-size: 36px;
  width: 60px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
}

.stat-card.primary .stat-icon {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.stat-card.warning .stat-icon {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

.stat-card.success .stat-icon {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
}

.stat-card.info .stat-icon {
  background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
}

.stat-value {
  font-size: 24px;
  font-weight: 700;
  color: #2c3e50;
}

.stat-label {
  color: #7f8c8d;
  font-size: 14px;
  margin: 4px 0;
}

.stat-trend.positive {
  color: #28a745;
}

.stat-trend.negative {
  color: #dc3545;
}

.filter-section {
  background: white;
  padding: 20px;
  border-radius: 8px;
  margin-bottom: 20px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.filter-row {
  display: flex;
  gap: 20px;
  align-items: center;
  flex-wrap: wrap;
}

.filter-group {
  display: flex;
  align-items: center;
  gap: 8px;
}

.filter-group label {
  font-weight: 500;
  color: #495057;
}

.filter-group select {
  padding: 6px 12px;
  border: 1px solid #ced4da;
  border-radius: 4px;
  background: white;
}

.search-group {
  display: flex;
  gap: 8px;
  margin-left: auto;
}

.search-group input {
  padding: 6px 12px;
  border: 1px solid #ced4da;
  border-radius: 4px;
  width: 200px;
}

.orders-section {
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 20px;
}

.section-title h3 {
  margin: 0 0 4px 0;
  color: #2c3e50;
}

.page-info {
  color: #6c757d;
  font-size: 14px;
}

.loading-state {
  padding: 60px;
  text-align: center;
  color: #6c757d;
}

.orders-table {
  border: 1px solid #e9ecef;
  border-radius: 8px;
  overflow: hidden;
}

.table-header, .table-row {
  display: grid;
  grid-template-columns: 40px 150px 120px 200px 120px 100px 100px 150px;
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
  transition: background-color 0.2s ease;
}

.table-row:hover {
  background: #f8f9fa;
}

.table-row.selected {
  background: #e3f2fd;
}

.order-number {
  font-weight: 600;
  color: #007bff;
}

.order-source {
  font-size: 12px;
  color: #6c757d;
}

.user-name {
  font-weight: 500;
}

.user-phone {
  font-size: 12px;
  color: #6c757d;
}

.product-item {
  display: flex;
  gap: 8px;
  align-items: center;
  margin-bottom: 4px;
}

.product-image {
  width: 32px;
  height: 32px;
  border-radius: 4px;
  object-fit: cover;
}

.product-title {
  font-size: 12px;
  color: #495057;
}

.product-specs {
  font-size: 11px;
  color: #6c757d;
}

.more-products {
  font-size: 12px;
  color: #6c757d;
  font-style: italic;
}

.amount {
  font-weight: 600;
  color: #e83e8c;
}

.payment-method {
  font-size: 12px;
  color: #6c757d;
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

.status-refunded {
  background: #ffeaa7;
  color: #6c5ce7;
}

.create-time {
  font-size: 12px;
  color: #495057;
}

.update-time {
  font-size: 11px;
  color: #6c757d;
}

.action-buttons {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
}

.pagination {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #e9ecef;
}

.pagination-info {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #6c757d;
}

.pagination-info select {
  padding: 4px 8px;
  border: 1px solid #ced4da;
  border-radius: 4px;
}

.pagination-controls {
  display: flex;
  align-items: center;
  gap: 12px;
}

.page-info {
  color: #6c757d;
  font-size: 14px;
}

@media (max-width: 1200px) {
  .table-header, .table-row {
    grid-template-columns: 1fr;
    gap: 8px;
  }

  .filter-row {
    flex-direction: column;
    align-items: flex-start;
  }

  .search-group {
    margin-left: 0;
  }
}

@media (max-width: 768px) {
  .header-content {
    flex-direction: column;
    gap: 16px;
  }

  .header-actions {
    flex-direction: column;
    width: 100%;
  }

  .stats-grid {
    grid-template-columns: 1fr;
  }

  .action-buttons {
    flex-direction: column;
  }
}
</style>