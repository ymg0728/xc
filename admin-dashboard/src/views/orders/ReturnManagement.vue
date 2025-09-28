<template>
  <div class="return-management">
    <!-- 统计面板 -->
    <div class="stats-panel">
      <div class="stat-card">
        <div class="stat-icon">📋</div>
        <div class="stat-info">
          <div class="stat-number">{{ stats.pending }}</div>
          <div class="stat-label">待处理申请</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">✅</div>
        <div class="stat-info">
          <div class="stat-number">{{ stats.approved }}</div>
          <div class="stat-label">已同意申请</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">❌</div>
        <div class="stat-info">
          <div class="stat-number">{{ stats.rejected }}</div>
          <div class="stat-label">已拒绝申请</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">💰</div>
        <div class="stat-info">
          <div class="stat-number">¥{{ stats.refundAmount }}</div>
          <div class="stat-label">退款金额</div>
        </div>
      </div>
    </div>

    <!-- 筛选工具栏 -->
    <div class="filter-toolbar">
      <div class="filter-left">
        <select v-model="filters.status" @change="filterReturns" class="filter-select">
          <option value="">全部状态</option>
          <option value="pending">待处理</option>
          <option value="approved">已同意</option>
          <option value="rejected">已拒绝</option>
          <option value="refunded">已退款</option>
          <option value="completed">已完成</option>
        </select>
        <select v-model="filters.type" @change="filterReturns" class="filter-select">
          <option value="">全部类型</option>
          <option value="return">退货</option>
          <option value="exchange">换货</option>
          <option value="refund">仅退款</option>
        </select>
        <input
          type="date"
          v-model="filters.startDate"
          @change="filterReturns"
          class="filter-input"
        />
        <span>至</span>
        <input
          type="date"
          v-model="filters.endDate"
          @change="filterReturns"
          class="filter-input"
        />
      </div>
      <div class="filter-right">
        <input
          type="text"
          v-model="searchKeyword"
          @input="searchReturns"
          placeholder="搜索订单号、用户昵称或商品名称"
          class="search-input"
        />
        <button @click="exportReturns" class="export-btn">导出数据</button>
      </div>
    </div>

    <!-- 退换货列表 -->
    <div class="return-list">
      <div class="list-header">
        <div class="header-cell">申请ID</div>
        <div class="header-cell">类型</div>
        <div class="header-cell">订单信息</div>
        <div class="header-cell">用户信息</div>
        <div class="header-cell">申请原因</div>
        <div class="header-cell">金额</div>
        <div class="header-cell">状态</div>
        <div class="header-cell">申请时间</div>
        <div class="header-cell">操作</div>
      </div>
      <div
        v-for="return_item in filteredReturns"
        :key="return_item.id"
        class="return-item"
        :class="{ 'urgent': return_item.isUrgent }"
      >
        <div class="return-cell">
          <span class="return-id">{{ return_item.id }}</span>
          <span v-if="return_item.isUrgent" class="urgent-tag">紧急</span>
        </div>
        <div class="return-cell">
          <span
            class="type-badge"
            :class="return_item.type"
          >
            {{ getTypeText(return_item.type) }}
          </span>
        </div>
        <div class="return-cell">
          <div class="order-info">
            <div class="order-number">{{ return_item.orderNumber }}</div>
            <div class="product-info">
              <img :src="return_item.product.image" alt="" class="product-image" />
              <div>
                <div class="product-name">{{ return_item.product.name }}</div>
                <div class="product-specs">{{ return_item.product.specs }}</div>
              </div>
            </div>
          </div>
        </div>
        <div class="return-cell">
          <div class="user-info">
            <div class="user-name">{{ return_item.user.nickname }}</div>
            <div class="user-phone">{{ return_item.user.phone }}</div>
            <div class="user-level">{{ return_item.user.memberLevel }}</div>
          </div>
        </div>
        <div class="return-cell">
          <div class="reason-info">
            <div class="reason-type">{{ return_item.reason.type }}</div>
            <div class="reason-detail">{{ return_item.reason.detail }}</div>
            <div v-if="return_item.reason.images.length > 0" class="reason-images">
              <img
                v-for="image in return_item.reason.images"
                :key="image"
                :src="image"
                alt=""
                class="reason-image"
                @click="previewImage(image)"
              />
            </div>
          </div>
        </div>
        <div class="return-cell">
          <div class="amount-info">
            <div class="return-amount">¥{{ return_item.amount }}</div>
            <div class="freight-info">
              运费: {{ return_item.freight > 0 ? `¥${return_item.freight}` : '免运费' }}
            </div>
          </div>
        </div>
        <div class="return-cell">
          <span
            class="status-badge"
            :class="return_item.status"
          >
            {{ getStatusText(return_item.status) }}
          </span>
        </div>
        <div class="return-cell">
          <div class="time-info">
            <div class="apply-time">{{ formatDate(return_item.applyTime) }}</div>
            <div v-if="return_item.processTime" class="process-time">
              处理: {{ formatDate(return_item.processTime) }}
            </div>
          </div>
        </div>
        <div class="return-cell">
          <div class="action-buttons">
            <button
              v-if="return_item.status === 'pending'"
              @click="processReturn(return_item, 'approve')"
              class="action-btn approve-btn"
            >
              同意
            </button>
            <button
              v-if="return_item.status === 'pending'"
              @click="processReturn(return_item, 'reject')"
              class="action-btn reject-btn"
            >
              拒绝
            </button>
            <button
              v-if="return_item.status === 'approved' && !return_item.refunded"
              @click="processRefund(return_item)"
              class="action-btn refund-btn"
            >
              退款
            </button>
            <button
              @click="viewDetails(return_item)"
              class="action-btn view-btn"
            >
              详情
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- 分页 -->
    <div class="pagination">
      <button
        @click="changePage(currentPage - 1)"
        :disabled="currentPage === 1"
        class="page-btn"
      >
        上一页
      </button>
      <span class="page-info">
        第 {{ currentPage }} 页，共 {{ totalPages }} 页，总计 {{ totalReturns }} 条记录
      </span>
      <button
        @click="changePage(currentPage + 1)"
        :disabled="currentPage === totalPages"
        class="page-btn"
      >
        下一页
      </button>
    </div>

    <!-- 处理申请模态框 -->
    <div v-if="showProcessModal" class="modal-overlay" @click="closeProcessModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>{{ currentAction === 'approve' ? '同意' : '拒绝' }}退换货申请</h3>
          <button @click="closeProcessModal" class="close-btn">×</button>
        </div>
        <div class="modal-body">
          <div class="return-detail">
            <h4>申请信息</h4>
            <div class="detail-row">
              <label>申请ID:</label>
              <span>{{ currentReturn?.id }}</span>
            </div>
            <div class="detail-row">
              <label>申请类型:</label>
              <span>{{ getTypeText(currentReturn?.type) }}</span>
            </div>
            <div class="detail-row">
              <label>申请原因:</label>
              <span>{{ currentReturn?.reason.detail }}</span>
            </div>
            <div class="detail-row">
              <label>申请金额:</label>
              <span>¥{{ currentReturn?.amount }}</span>
            </div>
          </div>

          <div class="process-form">
            <div class="form-group">
              <label>处理说明:</label>
              <textarea
                v-model="processNote"
                placeholder="请输入处理说明或拒绝原因"
                class="process-textarea"
                rows="4"
              ></textarea>
            </div>

            <div v-if="currentAction === 'approve'" class="form-group">
              <label>实际退款金额:</label>
              <input
                type="number"
                v-model="actualRefundAmount"
                :max="currentReturn?.amount"
                class="amount-input"
                step="0.01"
              />
            </div>

            <div v-if="currentAction === 'approve' && currentReturn?.type === 'return'" class="form-group">
              <label>
                <input type="checkbox" v-model="needReturnGoods" />
                需要用户寄回商品
              </label>
            </div>

            <div v-if="needReturnGoods" class="form-group">
              <label>寄回地址:</label>
              <textarea
                v-model="returnAddress"
                placeholder="请输入寄回地址"
                class="address-textarea"
                rows="3"
              ></textarea>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button @click="closeProcessModal" class="cancel-btn">取消</button>
          <button @click="confirmProcess" class="confirm-btn">
            {{ currentAction === 'approve' ? '同意申请' : '拒绝申请' }}
          </button>
        </div>
      </div>
    </div>

    <!-- 退款处理模态框 -->
    <div v-if="showRefundModal" class="modal-overlay" @click="closeRefundModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>处理退款</h3>
          <button @click="closeRefundModal" class="close-btn">×</button>
        </div>
        <div class="modal-body">
          <div class="refund-info">
            <div class="detail-row">
              <label>申请ID:</label>
              <span>{{ currentReturn?.id }}</span>
            </div>
            <div class="detail-row">
              <label>退款金额:</label>
              <span class="refund-amount">¥{{ currentReturn?.amount }}</span>
            </div>
            <div class="detail-row">
              <label>用户支付方式:</label>
              <span>{{ currentReturn?.user.paymentMethod || '微信支付' }}</span>
            </div>
          </div>

          <div class="refund-form">
            <div class="form-group">
              <label>退款方式:</label>
              <select v-model="refundMethod" class="refund-select">
                <option value="original">原路返回</option>
                <option value="balance">退至余额</option>
                <option value="manual">人工处理</option>
              </select>
            </div>

            <div class="form-group">
              <label>退款说明:</label>
              <textarea
                v-model="refundNote"
                placeholder="请输入退款说明"
                class="refund-textarea"
                rows="3"
              ></textarea>
            </div>

            <div class="form-group">
              <label>预计到账时间:</label>
              <select v-model="refundTime" class="time-select">
                <option value="immediate">立即到账</option>
                <option value="1-3days">1-3个工作日</option>
                <option value="3-7days">3-7个工作日</option>
              </select>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button @click="closeRefundModal" class="cancel-btn">取消</button>
          <button @click="confirmRefund" class="confirm-btn">确认退款</button>
        </div>
      </div>
    </div>

    <!-- 详情查看模态框 -->
    <div v-if="showDetailModal" class="modal-overlay" @click="closeDetailModal">
      <div class="modal-content large" @click.stop>
        <div class="modal-header">
          <h3>退换货详情</h3>
          <button @click="closeDetailModal" class="close-btn">×</button>
        </div>
        <div class="modal-body">
          <div class="detail-tabs">
            <button
              v-for="tab in detailTabs"
              :key="tab.key"
              @click="activeDetailTab = tab.key"
              class="tab-btn"
              :class="{ active: activeDetailTab === tab.key }"
            >
              {{ tab.label }}
            </button>
          </div>

          <div class="tab-content">
            <!-- 基本信息 -->
            <div v-if="activeDetailTab === 'basic'" class="tab-panel">
              <div class="info-grid">
                <div class="info-item">
                  <label>申请ID:</label>
                  <span>{{ currentReturn?.id }}</span>
                </div>
                <div class="info-item">
                  <label>申请类型:</label>
                  <span>{{ getTypeText(currentReturn?.type) }}</span>
                </div>
                <div class="info-item">
                  <label>申请状态:</label>
                  <span class="status-badge" :class="currentReturn?.status">
                    {{ getStatusText(currentReturn?.status) }}
                  </span>
                </div>
                <div class="info-item">
                  <label>申请时间:</label>
                  <span>{{ formatDate(currentReturn?.applyTime) }}</span>
                </div>
                <div class="info-item">
                  <label>申请金额:</label>
                  <span class="amount">¥{{ currentReturn?.amount }}</span>
                </div>
                <div class="info-item">
                  <label>运费:</label>
                  <span>{{ currentReturn?.freight > 0 ? `¥${currentReturn.freight}` : '免运费' }}</span>
                </div>
              </div>
            </div>

            <!-- 订单信息 -->
            <div v-if="activeDetailTab === 'order'" class="tab-panel">
              <div class="order-detail">
                <h4>订单信息</h4>
                <div class="info-grid">
                  <div class="info-item">
                    <label>订单号:</label>
                    <span>{{ currentReturn?.orderNumber }}</span>
                  </div>
                  <div class="info-item">
                    <label>下单时间:</label>
                    <span>{{ formatDate(currentReturn?.orderTime) }}</span>
                  </div>
                  <div class="info-item">
                    <label>订单金额:</label>
                    <span>¥{{ currentReturn?.orderAmount }}</span>
                  </div>
                </div>

                <h4>商品信息</h4>
                <div class="product-detail">
                  <img :src="currentReturn?.product.image" alt="" class="product-img" />
                  <div class="product-info">
                    <div class="product-name">{{ currentReturn?.product.name }}</div>
                    <div class="product-specs">{{ currentReturn?.product.specs }}</div>
                    <div class="product-price">单价: ¥{{ currentReturn?.product.price }}</div>
                    <div class="product-quantity">数量: {{ currentReturn?.product.quantity }}</div>
                  </div>
                </div>
              </div>
            </div>

            <!-- 用户信息 -->
            <div v-if="activeDetailTab === 'user'" class="tab-panel">
              <div class="user-detail">
                <h4>用户信息</h4>
                <div class="info-grid">
                  <div class="info-item">
                    <label>用户昵称:</label>
                    <span>{{ currentReturn?.user.nickname }}</span>
                  </div>
                  <div class="info-item">
                    <label>手机号:</label>
                    <span>{{ currentReturn?.user.phone }}</span>
                  </div>
                  <div class="info-item">
                    <label>会员等级:</label>
                    <span>{{ currentReturn?.user.memberLevel }}</span>
                  </div>
                  <div class="info-item">
                    <label>注册时间:</label>
                    <span>{{ formatDate(currentReturn?.user.registerTime) }}</span>
                  </div>
                  <div class="info-item">
                    <label>历史订单:</label>
                    <span>{{ currentReturn?.user.orderCount }}笔</span>
                  </div>
                  <div class="info-item">
                    <label>退换货记录:</label>
                    <span>{{ currentReturn?.user.returnCount }}次</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- 处理记录 -->
            <div v-if="activeDetailTab === 'process'" class="tab-panel">
              <div class="process-timeline">
                <h4>处理时间线</h4>
                <div
                  v-for="record in currentReturn?.processHistory"
                  :key="record.id"
                  class="timeline-item"
                >
                  <div class="timeline-time">{{ formatDate(record.time) }}</div>
                  <div class="timeline-action">{{ record.action }}</div>
                  <div class="timeline-operator">操作人: {{ record.operator }}</div>
                  <div v-if="record.note" class="timeline-note">{{ record.note }}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 图片预览模态框 -->
    <div v-if="showImagePreview" class="modal-overlay" @click="closeImagePreview">
      <div class="image-preview-content" @click.stop>
        <img :src="previewImageUrl" alt="" class="preview-image" />
        <button @click="closeImagePreview" class="close-btn">×</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'

// 响应式数据
const returns = ref([])
const filteredReturns = ref([])
const currentPage = ref(1)
const pageSize = ref(20)
const totalReturns = ref(0)
const searchKeyword = ref('')

// 筛选条件
const filters = ref({
  status: '',
  type: '',
  startDate: '',
  endDate: ''
})

// 统计数据
const stats = ref({
  pending: 0,
  approved: 0,
  rejected: 0,
  refundAmount: 0
})

// 模态框控制
const showProcessModal = ref(false)
const showRefundModal = ref(false)
const showDetailModal = ref(false)
const showImagePreview = ref(false)
const previewImageUrl = ref('')

// 当前处理的申请
const currentReturn = ref(null)
const currentAction = ref('')

// 处理表单数据
const processNote = ref('')
const actualRefundAmount = ref(0)
const needReturnGoods = ref(false)
const returnAddress = ref('')

// 退款表单数据
const refundMethod = ref('original')
const refundNote = ref('')
const refundTime = ref('1-3days')

// 详情页标签
const activeDetailTab = ref('basic')
const detailTabs = [
  { key: 'basic', label: '基本信息' },
  { key: 'order', label: '订单信息' },
  { key: 'user', label: '用户信息' },
  { key: 'process', label: '处理记录' }
]

// 计算属性
const totalPages = computed(() => {
  return Math.ceil(totalReturns.value / pageSize.value)
})

// 初始化数据
onMounted(() => {
  loadReturns()
  loadStats()
})

// 加载退换货数据
const loadReturns = async () => {
  // 模拟数据
  returns.value = [
    {
      id: 'RT202412010001',
      type: 'return',
      orderNumber: 'ORD202412010001',
      orderTime: '2024-11-25 14:30:00',
      orderAmount: 299,
      user: {
        nickname: '张小明',
        phone: '138****8888',
        memberLevel: '金牌会员',
        registerTime: '2023-06-15 10:00:00',
        orderCount: 15,
        returnCount: 2,
        paymentMethod: '微信支付'
      },
      product: {
        name: '无线蓝牙耳机',
        specs: '黑色 | 标准版',
        price: 299,
        quantity: 1,
        image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=100&h=100&fit=crop'
      },
      reason: {
        type: '质量问题',
        detail: '商品存在质量缺陷，左耳机无声音',
        images: [
          'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=200&h=200&fit=crop'
        ]
      },
      amount: 299,
      freight: 0,
      status: 'pending',
      isUrgent: true,
      applyTime: '2024-12-01 09:15:00',
      processTime: null,
      refunded: false,
      processHistory: [
        {
          id: 1,
          time: '2024-12-01 09:15:00',
          action: '用户提交退货申请',
          operator: '张小明',
          note: '商品存在质量缺陷，左耳机无声音'
        }
      ]
    },
    {
      id: 'RT202412010002',
      type: 'exchange',
      orderNumber: 'ORD202412010002',
      orderTime: '2024-11-28 16:20:00',
      orderAmount: 199,
      user: {
        nickname: '李小红',
        phone: '139****9999',
        memberLevel: '银牌会员',
        registerTime: '2023-08-20 14:30:00',
        orderCount: 8,
        returnCount: 1,
        paymentMethod: '支付宝'
      },
      product: {
        name: '运动休闲鞋',
        specs: '白色 | 42码',
        price: 199,
        quantity: 1,
        image: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=100&h=100&fit=crop'
      },
      reason: {
        type: '尺码不合适',
        detail: '42码偏小，希望换成43码',
        images: []
      },
      amount: 0,
      freight: 15,
      status: 'approved',
      isUrgent: false,
      applyTime: '2024-11-30 20:45:00',
      processTime: '2024-12-01 10:30:00',
      refunded: false,
      processHistory: [
        {
          id: 1,
          time: '2024-11-30 20:45:00',
          action: '用户提交换货申请',
          operator: '李小红',
          note: '42码偏小，希望换成43码'
        },
        {
          id: 2,
          time: '2024-12-01 10:30:00',
          action: '客服同意换货申请',
          operator: '客服小王',
          note: '同意换货，用户承担运费'
        }
      ]
    },
    {
      id: 'RT202411300001',
      type: 'refund',
      orderNumber: 'ORD202411300001',
      orderTime: '2024-11-29 11:15:00',
      orderAmount: 599,
      user: {
        nickname: '王大华',
        phone: '137****7777',
        memberLevel: '普通会员',
        registerTime: '2024-10-01 09:00:00',
        orderCount: 3,
        returnCount: 0,
        paymentMethod: '微信支付'
      },
      product: {
        name: '智能手表',
        specs: '黑色 | 44mm',
        price: 599,
        quantity: 1,
        image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=100&h=100&fit=crop'
      },
      reason: {
        type: '不喜欢',
        detail: '收到后发现不太喜欢这个款式',
        images: []
      },
      amount: 569,
      freight: 30,
      status: 'refunded',
      isUrgent: false,
      applyTime: '2024-11-30 15:20:00',
      processTime: '2024-11-30 16:00:00',
      refunded: true,
      processHistory: [
        {
          id: 1,
          time: '2024-11-30 15:20:00',
          action: '用户提交退款申请',
          operator: '王大华',
          note: '收到后发现不太喜欢这个款式'
        },
        {
          id: 2,
          time: '2024-11-30 16:00:00',
          action: '客服同意退款申请',
          operator: '客服小李',
          note: '扣除运费30元，退款569元'
        },
        {
          id: 3,
          time: '2024-11-30 17:30:00',
          action: '退款已处理',
          operator: '财务小张',
          note: '已原路退款569元'
        }
      ]
    }
  ]

  filteredReturns.value = returns.value
  totalReturns.value = returns.value.length
}

// 加载统计数据
const loadStats = () => {
  const pending = returns.value.filter(item => item.status === 'pending').length
  const approved = returns.value.filter(item => item.status === 'approved' || item.status === 'refunded' || item.status === 'completed').length
  const rejected = returns.value.filter(item => item.status === 'rejected').length
  const refundAmount = returns.value
    .filter(item => item.refunded)
    .reduce((sum, item) => sum + item.amount, 0)

  stats.value = {
    pending,
    approved,
    rejected,
    refundAmount: refundAmount.toFixed(2)
  }
}

// 筛选退换货
const filterReturns = () => {
  let filtered = returns.value

  if (filters.value.status) {
    filtered = filtered.filter(item => item.status === filters.value.status)
  }

  if (filters.value.type) {
    filtered = filtered.filter(item => item.type === filters.value.type)
  }

  if (filters.value.startDate) {
    filtered = filtered.filter(item => item.applyTime >= filters.value.startDate)
  }

  if (filters.value.endDate) {
    filtered = filtered.filter(item => item.applyTime <= filters.value.endDate + ' 23:59:59')
  }

  filteredReturns.value = filtered
  totalReturns.value = filtered.length
  currentPage.value = 1
}

// 搜索退换货
const searchReturns = () => {
  if (!searchKeyword.value.trim()) {
    filterReturns()
    return
  }

  const keyword = searchKeyword.value.toLowerCase()
  filteredReturns.value = returns.value.filter(item =>
    item.id.toLowerCase().includes(keyword) ||
    item.orderNumber.toLowerCase().includes(keyword) ||
    item.user.nickname.toLowerCase().includes(keyword) ||
    item.product.name.toLowerCase().includes(keyword)
  )
  totalReturns.value = filteredReturns.value.length
  currentPage.value = 1
}

// 处理申请
const processReturn = (return_item, action) => {
  currentReturn.value = return_item
  currentAction.value = action
  actualRefundAmount.value = return_item.amount
  processNote.value = ''
  needReturnGoods.value = return_item.type === 'return'
  returnAddress.value = '上海市浦东新区张江高科技园区科苑路123号'
  showProcessModal.value = true
}

// 确认处理
const confirmProcess = () => {
  if (!processNote.value.trim()) {
    alert('请输入处理说明')
    return
  }

  const return_item = currentReturn.value
  const newStatus = currentAction.value === 'approve' ? 'approved' : 'rejected'

  // 更新状态
  return_item.status = newStatus
  return_item.processTime = new Date().toISOString()

  // 添加处理记录
  return_item.processHistory.push({
    id: return_item.processHistory.length + 1,
    time: new Date().toISOString(),
    action: currentAction.value === 'approve' ? '客服同意申请' : '客服拒绝申请',
    operator: '客服小王',
    note: processNote.value
  })

  // 如果是同意退款，更新退款金额
  if (currentAction.value === 'approve' && actualRefundAmount.value !== return_item.amount) {
    return_item.amount = actualRefundAmount.value
  }

  closeProcessModal()
  loadStats()

  alert(`已${currentAction.value === 'approve' ? '同意' : '拒绝'}申请`)
}

// 处理退款
const processRefund = (return_item) => {
  currentReturn.value = return_item
  refundMethod.value = 'original'
  refundNote.value = ''
  refundTime.value = '1-3days'
  showRefundModal.value = true
}

// 确认退款
const confirmRefund = () => {
  if (!refundNote.value.trim()) {
    alert('请输入退款说明')
    return
  }

  const return_item = currentReturn.value

  // 更新状态
  return_item.status = 'refunded'
  return_item.refunded = true

  // 添加处理记录
  return_item.processHistory.push({
    id: return_item.processHistory.length + 1,
    time: new Date().toISOString(),
    action: '退款已处理',
    operator: '财务小张',
    note: refundNote.value
  })

  closeRefundModal()
  loadStats()

  alert('退款处理成功')
}

// 查看详情
const viewDetails = (return_item) => {
  currentReturn.value = return_item
  activeDetailTab.value = 'basic'
  showDetailModal.value = true
}

// 预览图片
const previewImage = (imageUrl) => {
  previewImageUrl.value = imageUrl
  showImagePreview.value = true
}

// 导出数据
const exportReturns = () => {
  try {
    const data = filteredReturns.value

    if (data.length === 0) {
      alert('暂无数据可导出')
      return
    }

    // 构建CSV内容
    const csvHeader = [
      '申请ID', '申请类型', '订单号', '用户昵称', '用户电话', '会员等级',
      '商品名称', '商品规格', '申请原因', '申请详情', '申请金额', '运费',
      '申请状态', '申请时间', '处理时间', '是否紧急', '是否已退款'
    ]

    const csvRows = data.map(item => [
      item.id,
      getTypeText(item.type),
      item.orderNumber,
      item.user.nickname,
      item.user.phone,
      item.user.memberLevel,
      item.product.name,
      item.product.specs,
      item.reason.type,
      item.reason.detail,
      `¥${item.amount}`,
      item.freight > 0 ? `¥${item.freight}` : '免运费',
      getStatusText(item.status),
      formatDate(item.applyTime),
      item.processTime ? formatDate(item.processTime) : '-',
      item.isUrgent ? '是' : '否',
      item.refunded ? '是' : '否'
    ])

    const csvContent = [csvHeader, ...csvRows]
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n')

    // 添加BOM标识确保中文正确显示
    const BOM = '\uFEFF'
    const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)

    const link = document.createElement('a')
    link.href = url
    link.download = `退换货数据_${new Date().toISOString().split('T')[0]}.csv`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)

    // 生成导出统计报告
    const stats = {
      total: data.length,
      pending: data.filter(item => item.status === 'pending').length,
      approved: data.filter(item => item.status === 'approved').length,
      rejected: data.filter(item => item.status === 'rejected').length,
      refunded: data.filter(item => item.refunded).length,
      totalRefundAmount: data.filter(item => item.refunded)
        .reduce((sum, item) => sum + item.amount, 0),
      urgentCount: data.filter(item => item.isUrgent).length,
      typeStats: {
        return: data.filter(item => item.type === 'return').length,
        exchange: data.filter(item => item.type === 'exchange').length,
        refund: data.filter(item => item.type === 'refund').length
      }
    }

    alert(`✅ 数据导出成功！\n\n📊 导出统计：\n总记录数：${stats.total}条\n待处理：${stats.pending}条\n已同意：${stats.approved}条\n已拒绝：${stats.rejected}条\n已退款：${stats.refunded}条\n紧急申请：${stats.urgentCount}条\n\n💰 退款统计：\n总退款金额：¥${stats.totalRefundAmount.toFixed(2)}\n\n📦 类型统计：\n退货申请：${stats.typeStats.return}条\n换货申请：${stats.typeStats.exchange}条\n仅退款：${stats.typeStats.refund}条`)

  } catch (error) {
    console.error('导出失败:', error)
    alert('导出失败：' + error.message)
  }
}

// 分页
const changePage = (page) => {
  if (page >= 1 && page <= totalPages.value) {
    currentPage.value = page
  }
}

// 关闭模态框
const closeProcessModal = () => {
  showProcessModal.value = false
  currentReturn.value = null
}

const closeRefundModal = () => {
  showRefundModal.value = false
  currentReturn.value = null
}

const closeDetailModal = () => {
  showDetailModal.value = false
  currentReturn.value = null
}

const closeImagePreview = () => {
  showImagePreview.value = false
  previewImageUrl.value = ''
}

// 辅助函数
const getTypeText = (type) => {
  const types = {
    return: '退货',
    exchange: '换货',
    refund: '仅退款'
  }
  return types[type] || type
}

const getStatusText = (status) => {
  const statuses = {
    pending: '待处理',
    approved: '已同意',
    rejected: '已拒绝',
    refunded: '已退款',
    completed: '已完成'
  }
  return statuses[status] || status
}

const formatDate = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}
</script>

<style scoped>
.return-management {
  padding: 20px;
  background: #f5f5f5;
  min-height: 100vh;
}

/* 统计面板 */
.stats-panel {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 20px;
}

.stat-card {
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  gap: 15px;
}

.stat-icon {
  font-size: 36px;
  width: 60px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f0f0f0;
  border-radius: 50%;
}

.stat-number {
  font-size: 24px;
  font-weight: bold;
  color: #333;
}

.stat-label {
  font-size: 14px;
  color: #666;
  margin-top: 5px;
}

/* 筛选工具栏 */
.filter-toolbar {
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  margin-bottom: 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 15px;
}

.filter-left {
  display: flex;
  align-items: center;
  gap: 15px;
  flex-wrap: wrap;
}

.filter-right {
  display: flex;
  align-items: center;
  gap: 15px;
}

.filter-select, .filter-input {
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
}

.search-input {
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
  width: 300px;
}

.export-btn {
  background: #28a745;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
}

.export-btn:hover {
  background: #218838;
}

/* 退换货列表 */
.return-list {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.list-header {
  display: grid;
  grid-template-columns: 120px 80px 200px 120px 160px 100px 80px 120px 140px;
  background: #f8f9fa;
  border-bottom: 1px solid #ddd;
}

.header-cell {
  padding: 15px 10px;
  font-weight: 600;
  color: #333;
  font-size: 14px;
  text-align: center;
}

.return-item {
  display: grid;
  grid-template-columns: 120px 80px 200px 120px 160px 100px 80px 120px 140px;
  border-bottom: 1px solid #eee;
  transition: background-color 0.2s;
}

.return-item:hover {
  background: #f8f9fa;
}

.return-item.urgent {
  background: #fff3cd;
  border-left: 4px solid #ffc107;
}

.return-cell {
  padding: 15px 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  text-align: center;
}

.return-id {
  font-weight: 600;
  color: #007bff;
}

.urgent-tag {
  background: #dc3545;
  color: white;
  padding: 2px 6px;
  border-radius: 10px;
  font-size: 10px;
  margin-left: 5px;
}

.type-badge {
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
}

.type-badge.return {
  background: #e3f2fd;
  color: #1976d2;
}

.type-badge.exchange {
  background: #fff3e0;
  color: #f57c00;
}

.type-badge.refund {
  background: #f3e5f5;
  color: #7b1fa2;
}

.order-info {
  text-align: left;
}

.order-number {
  font-weight: 600;
  color: #333;
  margin-bottom: 5px;
}

.product-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.product-image {
  width: 40px;
  height: 40px;
  border-radius: 4px;
  object-fit: cover;
}

.product-name {
  font-weight: 500;
  color: #333;
  margin-bottom: 2px;
}

.product-specs {
  font-size: 12px;
  color: #666;
}

.user-info {
  text-align: left;
}

.user-name {
  font-weight: 500;
  color: #333;
  margin-bottom: 2px;
}

.user-phone, .user-level {
  font-size: 12px;
  color: #666;
  margin-bottom: 2px;
}

.reason-info {
  text-align: left;
}

.reason-type {
  font-weight: 500;
  color: #333;
  margin-bottom: 2px;
}

.reason-detail {
  font-size: 12px;
  color: #666;
  margin-bottom: 5px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.reason-images {
  display: flex;
  gap: 5px;
}

.reason-image {
  width: 30px;
  height: 30px;
  border-radius: 4px;
  object-fit: cover;
  cursor: pointer;
}

.amount-info {
  text-align: center;
}

.return-amount {
  font-weight: 600;
  color: #333;
  margin-bottom: 2px;
}

.freight-info {
  font-size: 12px;
  color: #666;
}

.status-badge {
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
}

.status-badge.pending {
  background: #fff3cd;
  color: #856404;
}

.status-badge.approved {
  background: #d4edda;
  color: #155724;
}

.status-badge.rejected {
  background: #f8d7da;
  color: #721c24;
}

.status-badge.refunded {
  background: #d1ecf1;
  color: #0c5460;
}

.status-badge.completed {
  background: #d4edda;
  color: #155724;
}

.time-info {
  text-align: center;
}

.apply-time {
  font-size: 12px;
  color: #333;
  margin-bottom: 2px;
}

.process-time {
  font-size: 10px;
  color: #666;
}

.action-buttons {
  display: flex;
  flex-direction: column;
  gap: 5px;
  align-items: center;
}

.action-btn {
  padding: 4px 8px;
  border: none;
  border-radius: 4px;
  font-size: 12px;
  cursor: pointer;
  min-width: 50px;
}

.approve-btn {
  background: #28a745;
  color: white;
}

.approve-btn:hover {
  background: #218838;
}

.reject-btn {
  background: #dc3545;
  color: white;
}

.reject-btn:hover {
  background: #c82333;
}

.refund-btn {
  background: #17a2b8;
  color: white;
}

.refund-btn:hover {
  background: #138496;
}

.view-btn {
  background: #6c757d;
  color: white;
}

.view-btn:hover {
  background: #5a6268;
}

/* 分页 */
.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 20px;
  margin-top: 20px;
  padding: 20px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.page-btn {
  padding: 8px 16px;
  border: 1px solid #ddd;
  background: white;
  color: #333;
  border-radius: 4px;
  cursor: pointer;
}

.page-btn:hover:not(:disabled) {
  background: #f8f9fa;
}

.page-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.page-info {
  font-size: 14px;
  color: #666;
}

/* 模态框 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background: white;
  border-radius: 8px;
  width: 90%;
  max-width: 600px;
  max-height: 90vh;
  overflow-y: auto;
}

.modal-content.large {
  max-width: 800px;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  border-bottom: 1px solid #eee;
}

.modal-header h3 {
  margin: 0;
  color: #333;
}

.close-btn {
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: #999;
  padding: 0;
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.close-btn:hover {
  color: #333;
}

.modal-body {
  padding: 20px;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding: 20px;
  border-top: 1px solid #eee;
}

.cancel-btn {
  padding: 8px 16px;
  border: 1px solid #ddd;
  background: white;
  color: #333;
  border-radius: 4px;
  cursor: pointer;
}

.cancel-btn:hover {
  background: #f8f9fa;
}

.confirm-btn {
  padding: 8px 16px;
  border: none;
  background: #007bff;
  color: white;
  border-radius: 4px;
  cursor: pointer;
}

.confirm-btn:hover {
  background: #0056b3;
}

/* 处理表单 */
.return-detail {
  margin-bottom: 20px;
}

.return-detail h4 {
  margin: 0 0 15px 0;
  color: #333;
}

.detail-row {
  display: flex;
  align-items: center;
  margin-bottom: 10px;
}

.detail-row label {
  width: 100px;
  font-weight: 500;
  color: #666;
}

.process-form {
  border-top: 1px solid #eee;
  padding-top: 20px;
}

.form-group {
  margin-bottom: 15px;
}

.form-group label {
  display: block;
  margin-bottom: 5px;
  font-weight: 500;
  color: #333;
}

.process-textarea, .address-textarea {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-family: inherit;
  resize: vertical;
}

.amount-input {
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  width: 150px;
}

/* 退款表单 */
.refund-info {
  margin-bottom: 20px;
  padding-bottom: 20px;
  border-bottom: 1px solid #eee;
}

.refund-amount {
  font-size: 18px;
  font-weight: 600;
  color: #dc3545;
}

.refund-form .form-group {
  margin-bottom: 15px;
}

.refund-select, .time-select {
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  width: 200px;
}

.refund-textarea {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-family: inherit;
  resize: vertical;
}

/* 详情页标签 */
.detail-tabs {
  display: flex;
  border-bottom: 1px solid #eee;
  margin-bottom: 20px;
}

.tab-btn {
  background: none;
  border: none;
  padding: 12px 20px;
  cursor: pointer;
  font-size: 14px;
  color: #666;
  border-bottom: 2px solid transparent;
}

.tab-btn.active {
  color: #007bff;
  border-bottom-color: #007bff;
}

.tab-btn:hover {
  color: #007bff;
}

.tab-panel {
  min-height: 300px;
}

/* 信息网格 */
.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 15px;
  margin-bottom: 20px;
}

.info-item {
  display: flex;
  align-items: center;
}

.info-item label {
  width: 100px;
  font-weight: 500;
  color: #666;
  margin-right: 10px;
}

.info-item .amount {
  font-weight: 600;
  color: #dc3545;
}

/* 订单详情 */
.order-detail h4 {
  margin: 20px 0 15px 0;
  color: #333;
  border-bottom: 1px solid #eee;
  padding-bottom: 10px;
}

.product-detail {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 15px;
  background: #f8f9fa;
  border-radius: 8px;
}

.product-img {
  width: 80px;
  height: 80px;
  border-radius: 8px;
  object-fit: cover;
}

.product-info {
  flex: 1;
}

.product-name {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin-bottom: 5px;
}

.product-specs, .product-price, .product-quantity {
  font-size: 14px;
  color: #666;
  margin-bottom: 3px;
}

/* 用户详情 */
.user-detail h4 {
  margin: 20px 0 15px 0;
  color: #333;
  border-bottom: 1px solid #eee;
  padding-bottom: 10px;
}

/* 处理时间线 */
.process-timeline h4 {
  margin: 0 0 20px 0;
  color: #333;
  border-bottom: 1px solid #eee;
  padding-bottom: 10px;
}

.timeline-item {
  position: relative;
  padding: 15px 0 15px 60px;
  border-left: 2px solid #e9ecef;
}

.timeline-item:last-child {
  border-left: none;
}

.timeline-item::before {
  content: '';
  position: absolute;
  left: -6px;
  top: 20px;
  width: 10px;
  height: 10px;
  background: #007bff;
  border-radius: 50%;
}

.timeline-time {
  font-size: 12px;
  color: #666;
  margin-bottom: 5px;
}

.timeline-action {
  font-weight: 500;
  color: #333;
  margin-bottom: 3px;
}

.timeline-operator {
  font-size: 12px;
  color: #666;
  margin-bottom: 5px;
}

.timeline-note {
  font-size: 14px;
  color: #333;
  background: #f8f9fa;
  padding: 8px 12px;
  border-radius: 4px;
  border-left: 3px solid #007bff;
}

/* 图片预览 */
.image-preview-content {
  position: relative;
  max-width: 90vw;
  max-height: 90vh;
  background: white;
  border-radius: 8px;
  overflow: hidden;
}

.preview-image {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.image-preview-content .close-btn {
  position: absolute;
  top: 10px;
  right: 10px;
  background: rgba(0, 0, 0, 0.5);
  color: white;
  border-radius: 50%;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .list-header, .return-item {
    grid-template-columns: 100px 70px 180px 100px 140px 80px 70px 100px 120px;
  }
}

@media (max-width: 768px) {
  .return-management {
    padding: 10px;
  }

  .stats-panel {
    grid-template-columns: repeat(2, 1fr);
    gap: 10px;
  }

  .filter-toolbar {
    padding: 15px;
  }

  .filter-left, .filter-right {
    flex-direction: column;
    align-items: stretch;
    width: 100%;
  }

  .search-input {
    width: 100%;
  }

  .list-header, .return-item {
    grid-template-columns: 1fr;
    grid-template-rows: repeat(9, auto);
  }

  .header-cell, .return-cell {
    text-align: left;
    padding: 10px;
    border-bottom: 1px solid #eee;
  }

  .header-cell::before, .return-cell::before {
    content: attr(data-label);
    font-weight: 600;
    margin-right: 10px;
  }

  .modal-content {
    width: 95%;
    margin: 10px;
  }

  .info-grid {
    grid-template-columns: 1fr;
  }

  .product-detail {
    flex-direction: column;
    text-align: center;
  }

  .action-buttons {
    flex-direction: row;
    justify-content: center;
    flex-wrap: wrap;
  }
}
</style>