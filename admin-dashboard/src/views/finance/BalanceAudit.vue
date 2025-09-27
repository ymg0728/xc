<template>
  <div class="balance-audit-container">
    <!-- 页面头部 -->
    <div class="page-header">
      <h1>💳 余额审核管理</h1>
      <div class="header-actions">
        <button @click="refreshData" class="btn-refresh" :disabled="loading">
          <span class="icon">🔄</span>
          刷新数据
        </button>
        <button @click="exportData" class="btn-export">
          <span class="icon">📊</span>
          导出报表
        </button>
      </div>
    </div>

    <!-- 统计卡片 -->
    <div class="stats-grid">
      <div class="stat-card pending">
        <div class="stat-icon">⏳</div>
        <div class="stat-content">
          <div class="stat-title">待审核申请</div>
          <div class="stat-number">{{ statistics.pending }}</div>
          <div class="stat-change">+{{ statistics.pendingChange }}%</div>
        </div>
      </div>
      <div class="stat-card approved">
        <div class="stat-icon">✅</div>
        <div class="stat-content">
          <div class="stat-title">今日已审核</div>
          <div class="stat-number">{{ statistics.todayApproved }}</div>
          <div class="stat-change">+{{ statistics.approvedChange }}%</div>
        </div>
      </div>
      <div class="stat-card amount">
        <div class="stat-icon">💰</div>
        <div class="stat-content">
          <div class="stat-title">今日审核金额</div>
          <div class="stat-number">¥{{ statistics.todayAmount.toLocaleString() }}</div>
          <div class="stat-change">+{{ statistics.amountChange }}%</div>
        </div>
      </div>
      <div class="stat-card rejected">
        <div class="stat-icon">❌</div>
        <div class="stat-content">
          <div class="stat-title">今日拒绝</div>
          <div class="stat-number">{{ statistics.todayRejected }}</div>
          <div class="stat-change">{{ statistics.rejectedChange }}%</div>
        </div>
      </div>
    </div>

    <!-- 筛选和搜索 -->
    <div class="filter-section">
      <div class="filter-row">
        <div class="filter-group">
          <label>申请类型</label>
          <select v-model="filters.type" @change="handleFilterChange">
            <option value="">全部类型</option>
            <option value="recharge">充值申请</option>
            <option value="withdraw">提现申请</option>
            <option value="refund">退款申请</option>
            <option value="transfer">转账申请</option>
          </select>
        </div>
        <div class="filter-group">
          <label>审核状态</label>
          <select v-model="filters.status" @change="handleFilterChange">
            <option value="">全部状态</option>
            <option value="pending">待审核</option>
            <option value="approved">已通过</option>
            <option value="rejected">已拒绝</option>
            <option value="processing">处理中</option>
          </select>
        </div>
        <div class="filter-group">
          <label>时间范围</label>
          <select v-model="filters.timeRange" @change="handleFilterChange">
            <option value="today">今天</option>
            <option value="week">本周</option>
            <option value="month">本月</option>
            <option value="custom">自定义</option>
          </select>
        </div>
        <div class="filter-group">
          <label>金额范围</label>
          <select v-model="filters.amountRange" @change="handleFilterChange">
            <option value="">全部金额</option>
            <option value="0-100">0-100元</option>
            <option value="100-1000">100-1000元</option>
            <option value="1000-5000">1000-5000元</option>
            <option value="5000+">5000元以上</option>
          </select>
        </div>
      </div>
      <div class="search-row">
        <div class="search-group">
          <input
            v-model="searchKeyword"
            type="text"
            placeholder="搜索用户昵称、手机号、订单号..."
            @input="handleSearch"
            class="search-input"
          >
          <button @click="handleSearch" class="search-btn">
            <span class="icon">🔍</span>
          </button>
        </div>
        <div class="batch-actions">
          <button
            @click="batchApprove"
            :disabled="selectedItems.length === 0"
            class="btn-batch btn-approve"
          >
            批量通过 ({{ selectedItems.length }})
          </button>
          <button
            @click="batchReject"
            :disabled="selectedItems.length === 0"
            class="btn-batch btn-reject"
          >
            批量拒绝 ({{ selectedItems.length }})
          </button>
        </div>
      </div>
    </div>

    <!-- 申请列表 -->
    <div class="audit-list">
      <div class="list-header">
        <div class="view-controls">
          <button
            @click="viewMode = 'table'"
            :class="{ active: viewMode === 'table' }"
            class="view-btn"
          >
            📋 表格视图
          </button>
          <button
            @click="viewMode = 'card'"
            :class="{ active: viewMode === 'card' }"
            class="view-btn"
          >
            🃏 卡片视图
          </button>
        </div>
        <div class="sort-controls">
          <select v-model="sortBy" @change="handleSort">
            <option value="createTime">按申请时间</option>
            <option value="amount">按金额大小</option>
            <option value="status">按状态</option>
            <option value="priority">按优先级</option>
          </select>
          <button @click="toggleSortOrder" class="sort-btn">
            {{ sortOrder === 'desc' ? '↓' : '↑' }}
          </button>
        </div>
      </div>

      <!-- 表格视图 -->
      <div v-if="viewMode === 'table'" class="table-view">
        <table class="audit-table">
          <thead>
            <tr>
              <th>
                <input
                  type="checkbox"
                  v-model="selectAll"
                  @change="handleSelectAll"
                >
              </th>
              <th>申请信息</th>
              <th>用户信息</th>
              <th>类型</th>
              <th>金额</th>
              <th>状态</th>
              <th>申请时间</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="item in paginatedAuditList"
              :key="item.id"
              :class="{ 'priority-high': item.priority === 'high' }"
            >
              <td>
                <input
                  type="checkbox"
                  v-model="selectedItems"
                  :value="item.id"
                >
              </td>
              <td>
                <div class="audit-info">
                  <div class="audit-id">#{{ item.id }}</div>
                  <div class="audit-desc">{{ item.description }}</div>
                  <div v-if="item.priority === 'high'" class="priority-badge">
                    🔥 紧急
                  </div>
                </div>
              </td>
              <td>
                <div class="user-info">
                  <div class="user-avatar">
                    <img :src="item.user.avatar" :alt="item.user.nickname">
                  </div>
                  <div class="user-details">
                    <div class="user-name">{{ item.user.nickname }}</div>
                    <div class="user-phone">{{ item.user.phone }}</div>
                    <div class="user-level">{{ item.user.memberLevel }}</div>
                  </div>
                </div>
              </td>
              <td>
                <div class="type-badge" :class="item.type">
                  <span class="type-icon">{{ getTypeIcon(item.type) }}</span>
                  {{ getTypeName(item.type) }}
                </div>
              </td>
              <td>
                <div class="amount-info">
                  <div class="amount">¥{{ item.amount.toLocaleString() }}</div>
                  <div class="fee" v-if="item.fee">手续费: ¥{{ item.fee }}</div>
                </div>
              </td>
              <td>
                <div class="status-badge" :class="item.status">
                  <span class="status-icon">{{ getStatusIcon(item.status) }}</span>
                  {{ getStatusName(item.status) }}
                </div>
              </td>
              <td>
                <div class="time-info">
                  <div class="create-time">{{ formatTime(item.createTime) }}</div>
                  <div class="time-ago">{{ getTimeAgo(item.createTime) }}</div>
                </div>
              </td>
              <td>
                <div class="action-buttons">
                  <button
                    @click="viewDetails(item)"
                    class="btn-action btn-view"
                    title="查看详情"
                  >
                    👁️
                  </button>
                  <button
                    v-if="item.status === 'pending'"
                    @click="approveItem(item)"
                    class="btn-action btn-approve"
                    title="通过申请"
                  >
                    ✅
                  </button>
                  <button
                    v-if="item.status === 'pending'"
                    @click="rejectItem(item)"
                    class="btn-action btn-reject"
                    title="拒绝申请"
                  >
                    ❌
                  </button>
                  <button
                    @click="contactUser(item.user)"
                    class="btn-action btn-contact"
                    title="联系用户"
                  >
                    📞
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- 卡片视图 -->
      <div v-if="viewMode === 'card'" class="card-view">
        <div
          v-for="item in paginatedAuditList"
          :key="item.id"
          class="audit-card"
          :class="{ 'priority-high': item.priority === 'high', [item.status]: true }"
        >
          <div class="card-header">
            <div class="card-checkbox">
              <input
                type="checkbox"
                v-model="selectedItems"
                :value="item.id"
              >
            </div>
            <div class="card-id">#{{ item.id }}</div>
            <div class="card-status">
              <span class="status-badge" :class="item.status">
                {{ getStatusIcon(item.status) }} {{ getStatusName(item.status) }}
              </span>
            </div>
            <div class="card-actions">
              <button @click="viewDetails(item)" class="btn-action">👁️</button>
              <div class="dropdown">
                <button class="dropdown-btn">⋮</button>
                <div class="dropdown-menu">
                  <button v-if="item.status === 'pending'" @click="approveItem(item)">✅ 通过</button>
                  <button v-if="item.status === 'pending'" @click="rejectItem(item)">❌ 拒绝</button>
                  <button @click="contactUser(item.user)">📞 联系</button>
                </div>
              </div>
            </div>
          </div>
          <div class="card-body">
            <div class="card-user">
              <img :src="item.user.avatar" :alt="item.user.nickname" class="user-avatar">
              <div class="user-info">
                <div class="user-name">{{ item.user.nickname }}</div>
                <div class="user-phone">{{ item.user.phone }}</div>
              </div>
            </div>
            <div class="card-details">
              <div class="detail-row">
                <span class="label">类型:</span>
                <span class="value type-badge" :class="item.type">
                  {{ getTypeIcon(item.type) }} {{ getTypeName(item.type) }}
                </span>
              </div>
              <div class="detail-row">
                <span class="label">金额:</span>
                <span class="value amount">¥{{ item.amount.toLocaleString() }}</span>
              </div>
              <div class="detail-row">
                <span class="label">时间:</span>
                <span class="value">{{ formatTime(item.createTime) }}</span>
              </div>
              <div class="detail-row" v-if="item.description">
                <span class="label">说明:</span>
                <span class="value">{{ item.description }}</span>
              </div>
            </div>
          </div>
          <div v-if="item.priority === 'high'" class="priority-banner">
            🔥 紧急处理
          </div>
        </div>
      </div>

      <!-- 分页组件 -->
      <div class="pagination">
        <div class="pagination-info">
          显示 {{ (currentPage - 1) * pageSize + 1 }} -
          {{ Math.min(currentPage * pageSize, filteredAuditList.length) }} 条，
          共 {{ filteredAuditList.length }} 条记录
        </div>
        <div class="pagination-controls">
          <button
            @click="goToPage(currentPage - 1)"
            :disabled="currentPage <= 1"
            class="page-btn"
          >
            ‹ 上一页
          </button>
          <span class="page-numbers">
            <button
              v-for="page in visiblePages"
              :key="page"
              @click="goToPage(page)"
              :class="{ active: page === currentPage }"
              class="page-number"
            >
              {{ page }}
            </button>
          </span>
          <button
            @click="goToPage(currentPage + 1)"
            :disabled="currentPage >= totalPages"
            class="page-btn"
          >
            下一页 ›
          </button>
        </div>
      </div>
    </div>

    <!-- 详情弹窗 -->
    <div v-if="showDetailModal" class="modal-overlay" @click="closeDetailModal">
      <div class="modal-content detail-modal" @click.stop>
        <div class="modal-header">
          <h3>申请详情 #{{ selectedItem.id }}</h3>
          <button @click="closeDetailModal" class="modal-close">×</button>
        </div>
        <div class="modal-body">
          <div class="detail-section">
            <h4>申请信息</h4>
            <div class="detail-grid">
              <div class="detail-item">
                <label>申请类型</label>
                <span class="type-badge" :class="selectedItem.type">
                  {{ getTypeIcon(selectedItem.type) }} {{ getTypeName(selectedItem.type) }}
                </span>
              </div>
              <div class="detail-item">
                <label>申请金额</label>
                <span class="amount">¥{{ selectedItem.amount?.toLocaleString() }}</span>
              </div>
              <div class="detail-item">
                <label>手续费</label>
                <span>¥{{ selectedItem.fee || 0 }}</span>
              </div>
              <div class="detail-item">
                <label>实际金额</label>
                <span class="actual-amount">¥{{ (selectedItem.amount - (selectedItem.fee || 0)).toLocaleString() }}</span>
              </div>
              <div class="detail-item">
                <label>申请时间</label>
                <span>{{ formatDateTime(selectedItem.createTime) }}</span>
              </div>
              <div class="detail-item">
                <label>当前状态</label>
                <span class="status-badge" :class="selectedItem.status">
                  {{ getStatusIcon(selectedItem.status) }} {{ getStatusName(selectedItem.status) }}
                </span>
              </div>
            </div>
          </div>

          <div class="detail-section">
            <h4>用户信息</h4>
            <div class="user-detail">
              <img :src="selectedItem.user?.avatar" :alt="selectedItem.user?.nickname" class="user-avatar-large">
              <div class="user-info-detail">
                <div class="info-row">
                  <label>用户昵称</label>
                  <span>{{ selectedItem.user?.nickname }}</span>
                </div>
                <div class="info-row">
                  <label>手机号码</label>
                  <span>{{ selectedItem.user?.phone }}</span>
                </div>
                <div class="info-row">
                  <label>会员等级</label>
                  <span>{{ selectedItem.user?.memberLevel }}</span>
                </div>
                <div class="info-row">
                  <label>账户余额</label>
                  <span>¥{{ selectedItem.user?.balance?.toLocaleString() }}</span>
                </div>
                <div class="info-row">
                  <label>注册时间</label>
                  <span>{{ formatDateTime(selectedItem.user?.registerTime) }}</span>
                </div>
              </div>
            </div>
          </div>

          <div class="detail-section" v-if="selectedItem.bankCard">
            <h4>银行卡信息</h4>
            <div class="bank-card-info">
              <div class="bank-card">
                <div class="card-header">
                  <span class="bank-name">{{ selectedItem.bankCard.bankName }}</span>
                  <span class="card-type">{{ selectedItem.bankCard.cardType }}</span>
                </div>
                <div class="card-number">**** **** **** {{ selectedItem.bankCard.cardNumber.slice(-4) }}</div>
                <div class="card-holder">{{ selectedItem.bankCard.cardHolder }}</div>
              </div>
            </div>
          </div>

          <div class="detail-section" v-if="selectedItem.description">
            <h4>申请说明</h4>
            <div class="description">{{ selectedItem.description }}</div>
          </div>

          <div class="detail-section" v-if="selectedItem.attachments && selectedItem.attachments.length">
            <h4>相关附件</h4>
            <div class="attachments">
              <div
                v-for="attachment in selectedItem.attachments"
                :key="attachment.id"
                class="attachment-item"
              >
                <img :src="attachment.url" :alt="attachment.name" @click="previewImage(attachment.url)">
                <span>{{ attachment.name }}</span>
              </div>
            </div>
          </div>

          <div class="detail-section" v-if="selectedItem.auditHistory && selectedItem.auditHistory.length">
            <h4>审核历史</h4>
            <div class="audit-history">
              <div
                v-for="history in selectedItem.auditHistory"
                :key="history.id"
                class="history-item"
              >
                <div class="history-time">{{ formatDateTime(history.time) }}</div>
                <div class="history-action">{{ history.action }}</div>
                <div class="history-operator">{{ history.operator }}</div>
                <div class="history-remark" v-if="history.remark">{{ history.remark }}</div>
              </div>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button @click="closeDetailModal" class="btn-cancel">关闭</button>
          <button v-if="selectedItem.status === 'pending'" @click="approveItem(selectedItem)" class="btn-approve">
            ✅ 通过申请
          </button>
          <button v-if="selectedItem.status === 'pending'" @click="rejectItem(selectedItem)" class="btn-reject">
            ❌ 拒绝申请
          </button>
        </div>
      </div>
    </div>

    <!-- 审核操作弹窗 -->
    <div v-if="showAuditModal" class="modal-overlay" @click="closeAuditModal">
      <div class="modal-content audit-modal" @click.stop>
        <div class="modal-header">
          <h3>{{ auditAction === 'approve' ? '通过' : '拒绝' }}申请 #{{ auditItem.id }}</h3>
          <button @click="closeAuditModal" class="modal-close">×</button>
        </div>
        <div class="modal-body">
          <div class="audit-form">
            <div class="form-group">
              <label>审核备注 {{ auditAction === 'reject' ? '(必填)' : '(可选)' }}</label>
              <textarea
                v-model="auditRemark"
                :placeholder="auditAction === 'approve' ? '请输入通过理由...' : '请输入拒绝理由...'"
                rows="4"
                :required="auditAction === 'reject'"
              ></textarea>
            </div>
            <div v-if="auditAction === 'approve' && auditItem.type === 'withdraw'" class="form-group">
              <label>预计到账时间</label>
              <select v-model="expectedArrivalTime">
                <option value="immediate">立即到账</option>
                <option value="2hours">2小时内</option>
                <option value="24hours">24小时内</option>
                <option value="3days">3个工作日</option>
              </select>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button @click="closeAuditModal" class="btn-cancel">取消</button>
          <button @click="confirmAudit" class="btn-confirm" :class="auditAction">
            {{ auditAction === 'approve' ? '确认通过' : '确认拒绝' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, watch } from 'vue'

// 响应式数据
const loading = ref(false)
const viewMode = ref('table')
const currentPage = ref(1)
const pageSize = ref(10)
const searchKeyword = ref('')
const sortBy = ref('createTime')
const sortOrder = ref('desc')
const selectedItems = ref([])
const selectAll = ref(false)

// 弹窗控制
const showDetailModal = ref(false)
const showAuditModal = ref(false)
const selectedItem = ref({})
const auditItem = ref({})
const auditAction = ref('')
const auditRemark = ref('')
const expectedArrivalTime = ref('24hours')

// 筛选条件
const filters = reactive({
  type: '',
  status: '',
  timeRange: 'today',
  amountRange: ''
})

// 统计数据
const statistics = reactive({
  pending: 23,
  pendingChange: 12,
  todayApproved: 45,
  approvedChange: 8,
  todayAmount: 125680,
  amountChange: 15,
  todayRejected: 3,
  rejectedChange: -2
})

// 审核申请列表数据
const auditList = ref([
  {
    id: 'WD202412010001',
    type: 'withdraw',
    amount: 5000,
    fee: 25,
    status: 'pending',
    priority: 'high',
    description: '急需用钱，请尽快处理',
    createTime: new Date('2024-12-01 09:30:00'),
    user: {
      id: 1001,
      nickname: '张小明',
      phone: '138****8888',
      avatar: '/images/avatar1.jpg',
      memberLevel: '金牌会员',
      balance: 12580,
      registerTime: new Date('2023-06-15')
    },
    bankCard: {
      bankName: '中国工商银行',
      cardType: '储蓄卡',
      cardNumber: '6222024000012345678',
      cardHolder: '张小明'
    },
    attachments: [
      { id: 1, name: '身份证正面.jpg', url: '/images/id-front.jpg' },
      { id: 2, name: '银行卡照片.jpg', url: '/images/bank-card.jpg' }
    ],
    auditHistory: [
      {
        id: 1,
        time: new Date('2024-12-01 09:30:00'),
        action: '提交申请',
        operator: '用户',
        remark: '用户提交提现申请'
      }
    ]
  },
  {
    id: 'RC202412010002',
    type: 'recharge',
    amount: 1000,
    fee: 0,
    status: 'pending',
    priority: 'normal',
    description: '充值会员账户',
    createTime: new Date('2024-12-01 10:15:00'),
    user: {
      id: 1002,
      nickname: '李美丽',
      phone: '139****9999',
      avatar: '/images/avatar2.jpg',
      memberLevel: '银牌会员',
      balance: 3200,
      registerTime: new Date('2023-08-22')
    }
  },
  {
    id: 'RF202412010003',
    type: 'refund',
    amount: 299,
    fee: 0,
    status: 'approved',
    priority: 'normal',
    description: '订单退款',
    createTime: new Date('2024-12-01 08:45:00'),
    user: {
      id: 1003,
      nickname: '王大强',
      phone: '137****7777',
      avatar: '/images/avatar3.jpg',
      memberLevel: '普通会员',
      balance: 850,
      registerTime: new Date('2023-11-10')
    },
    auditHistory: [
      {
        id: 1,
        time: new Date('2024-12-01 08:45:00'),
        action: '提交申请',
        operator: '用户',
        remark: '用户申请退款'
      },
      {
        id: 2,
        time: new Date('2024-12-01 09:20:00'),
        action: '审核通过',
        operator: '管理员',
        remark: '退款申请合理，已通过'
      }
    ]
  }
])

// 计算属性
const filteredAuditList = computed(() => {
  let result = auditList.value

  // 按类型筛选
  if (filters.type) {
    result = result.filter(item => item.type === filters.type)
  }

  // 按状态筛选
  if (filters.status) {
    result = result.filter(item => item.status === filters.status)
  }

  // 按金额范围筛选
  if (filters.amountRange) {
    const [min, max] = filters.amountRange.split('-').map(v =>
      v === '' ? Infinity : parseInt(v.replace('+', ''))
    )
    result = result.filter(item => {
      if (max === undefined) return item.amount >= min
      return item.amount >= min && item.amount <= max
    })
  }

  // 关键词搜索
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    result = result.filter(item =>
      item.id.toLowerCase().includes(keyword) ||
      item.user.nickname.toLowerCase().includes(keyword) ||
      item.user.phone.includes(keyword) ||
      item.description?.toLowerCase().includes(keyword)
    )
  }

  // 排序
  result.sort((a, b) => {
    let aValue = a[sortBy.value]
    let bValue = b[sortBy.value]

    if (sortBy.value === 'createTime') {
      aValue = new Date(aValue).getTime()
      bValue = new Date(bValue).getTime()
    }

    if (sortOrder.value === 'desc') {
      return bValue > aValue ? 1 : -1
    } else {
      return aValue > bValue ? 1 : -1
    }
  })

  return result
})

const totalPages = computed(() => Math.ceil(filteredAuditList.value.length / pageSize.value))

const paginatedAuditList = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredAuditList.value.slice(start, end)
})

const visiblePages = computed(() => {
  const pages = []
  const total = totalPages.value
  const current = currentPage.value

  if (total <= 7) {
    for (let i = 1; i <= total; i++) {
      pages.push(i)
    }
  } else {
    if (current <= 4) {
      for (let i = 1; i <= 5; i++) {
        pages.push(i)
      }
      pages.push('...')
      pages.push(total)
    } else if (current >= total - 3) {
      pages.push(1)
      pages.push('...')
      for (let i = total - 4; i <= total; i++) {
        pages.push(i)
      }
    } else {
      pages.push(1)
      pages.push('...')
      for (let i = current - 1; i <= current + 1; i++) {
        pages.push(i)
      }
      pages.push('...')
      pages.push(total)
    }
  }

  return pages
})

// 方法定义
const refreshData = async () => {
  loading.value = true
  try {
    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 1000))
    console.log('数据已刷新')
  } catch (error) {
    console.error('刷新失败:', error)
  } finally {
    loading.value = false
  }
}

const exportData = () => {
  console.log('导出数据')
  // 实现数据导出逻辑
}

const handleFilterChange = () => {
  currentPage.value = 1
}

const handleSearch = () => {
  currentPage.value = 1
}

const handleSort = () => {
  currentPage.value = 1
}

const toggleSortOrder = () => {
  sortOrder.value = sortOrder.value === 'desc' ? 'asc' : 'desc'
}

const handleSelectAll = () => {
  if (selectAll.value) {
    selectedItems.value = paginatedAuditList.value.map(item => item.id)
  } else {
    selectedItems.value = []
  }
}

const goToPage = (page) => {
  if (page >= 1 && page <= totalPages.value) {
    currentPage.value = page
  }
}

const viewDetails = (item) => {
  selectedItem.value = item
  showDetailModal.value = true
}

const closeDetailModal = () => {
  showDetailModal.value = false
  selectedItem.value = {}
}

const approveItem = (item) => {
  auditItem.value = item
  auditAction.value = 'approve'
  auditRemark.value = ''
  showAuditModal.value = true
}

const rejectItem = (item) => {
  auditItem.value = item
  auditAction.value = 'reject'
  auditRemark.value = ''
  showAuditModal.value = true
}

const closeAuditModal = () => {
  showAuditModal.value = false
  auditItem.value = {}
  auditAction.value = ''
  auditRemark.value = ''
}

const confirmAudit = async () => {
  if (auditAction.value === 'reject' && !auditRemark.value.trim()) {
    alert('拒绝申请必须填写备注')
    return
  }

  try {
    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 1000))

    // 更新申请状态
    const item = auditList.value.find(a => a.id === auditItem.value.id)
    if (item) {
      item.status = auditAction.value === 'approve' ? 'approved' : 'rejected'
      item.auditHistory = item.auditHistory || []
      item.auditHistory.push({
        id: item.auditHistory.length + 1,
        time: new Date(),
        action: auditAction.value === 'approve' ? '审核通过' : '审核拒绝',
        operator: '管理员',
        remark: auditRemark.value
      })
    }

    console.log(`${auditAction.value === 'approve' ? '通过' : '拒绝'}申请 #${auditItem.value.id}`)
    closeAuditModal()
  } catch (error) {
    console.error('审核失败:', error)
  }
}

const batchApprove = async () => {
  if (selectedItems.value.length === 0) return

  if (confirm(`确定要批量通过选中的 ${selectedItems.value.length} 个申请吗？`)) {
    try {
      // 模拟批量审核
      await new Promise(resolve => setTimeout(resolve, 1500))

      selectedItems.value.forEach(id => {
        const item = auditList.value.find(a => a.id === id)
        if (item && item.status === 'pending') {
          item.status = 'approved'
        }
      })

      selectedItems.value = []
      selectAll.value = false
      console.log('批量通过完成')
    } catch (error) {
      console.error('批量通过失败:', error)
    }
  }
}

const batchReject = async () => {
  if (selectedItems.value.length === 0) return

  const remark = prompt(`请输入批量拒绝的理由 (将拒绝 ${selectedItems.value.length} 个申请):`)
  if (!remark) return

  try {
    await new Promise(resolve => setTimeout(resolve, 1500))

    selectedItems.value.forEach(id => {
      const item = auditList.value.find(a => a.id === id)
      if (item && item.status === 'pending') {
        item.status = 'rejected'
      }
    })

    selectedItems.value = []
    selectAll.value = false
    console.log('批量拒绝完成')
  } catch (error) {
    console.error('批量拒绝失败:', error)
  }
}

const contactUser = (user) => {
  console.log('联系用户:', user.nickname, user.phone)
  // 实现联系用户功能
}

const previewImage = (url) => {
  window.open(url, '_blank')
}

// 工具函数
const getTypeIcon = (type) => {
  const icons = {
    recharge: '💰',
    withdraw: '📤',
    refund: '↩️',
    transfer: '🔄'
  }
  return icons[type] || '💳'
}

const getTypeName = (type) => {
  const names = {
    recharge: '充值申请',
    withdraw: '提现申请',
    refund: '退款申请',
    transfer: '转账申请'
  }
  return names[type] || type
}

const getStatusIcon = (status) => {
  const icons = {
    pending: '⏳',
    approved: '✅',
    rejected: '❌',
    processing: '🔄'
  }
  return icons[status] || '❓'
}

const getStatusName = (status) => {
  const names = {
    pending: '待审核',
    approved: '已通过',
    rejected: '已拒绝',
    processing: '处理中'
  }
  return names[status] || status
}

const formatTime = (time) => {
  const date = new Date(time)
  return `${date.getMonth() + 1}/${date.getDate()} ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`
}

const formatDateTime = (time) => {
  const date = new Date(time)
  return `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')} ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}:${date.getSeconds().toString().padStart(2, '0')}`
}

const getTimeAgo = (time) => {
  const now = new Date()
  const past = new Date(time)
  const diff = Math.floor((now - past) / 1000)

  if (diff < 60) return '刚刚'
  if (diff < 3600) return `${Math.floor(diff / 60)}分钟前`
  if (diff < 86400) return `${Math.floor(diff / 3600)}小时前`
  return `${Math.floor(diff / 86400)}天前`
}

// 监听选中项变化
watch(selectedItems, (newVal) => {
  selectAll.value = newVal.length === paginatedAuditList.value.length && newVal.length > 0
}, { deep: true })

// 监听分页数据变化，重置选择状态
watch(paginatedAuditList, () => {
  selectedItems.value = []
  selectAll.value = false
})

// 组件挂载
onMounted(() => {
  refreshData()
})
</script>

<style scoped>
.balance-audit-container {
  padding: 24px;
  background: #f5f5f5;
  min-height: 100vh;
}

/* 页面头部 */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  background: white;
  padding: 20px 24px;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.page-header h1 {
  margin: 0;
  font-size: 24px;
  color: #2c3e50;
  font-weight: 600;
}

.header-actions {
  display: flex;
  gap: 12px;
}

.btn-refresh,
.btn-export {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-refresh {
  background: #667eea;
  color: white;
}

.btn-refresh:hover {
  background: #5a6fd8;
}

.btn-refresh:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-export {
  background: #48bb78;
  color: white;
}

.btn-export:hover {
  background: #38a169;
}

/* 统计卡片 */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  margin-bottom: 24px;
}

.stat-card {
  background: white;
  padding: 24px;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  display: flex;
  align-items: center;
  gap: 16px;
  transition: transform 0.2s ease;
}

.stat-card:hover {
  transform: translateY(-2px);
}

.stat-icon {
  font-size: 40px;
  width: 60px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 12px;
  background: #f8f9fa;
}

.stat-card.pending .stat-icon {
  background: #fff3cd;
}

.stat-card.approved .stat-icon {
  background: #d1e7dd;
}

.stat-card.amount .stat-icon {
  background: #cff4fc;
}

.stat-card.rejected .stat-icon {
  background: #f8d7da;
}

.stat-content {
  flex: 1;
}

.stat-title {
  font-size: 14px;
  color: #6c757d;
  margin-bottom: 4px;
}

.stat-number {
  font-size: 28px;
  font-weight: 700;
  color: #2c3e50;
  margin-bottom: 4px;
}

.stat-change {
  font-size: 12px;
  font-weight: 600;
}

.stat-card.pending .stat-change,
.stat-card.approved .stat-change,
.stat-card.amount .stat-change {
  color: #28a745;
}

.stat-card.rejected .stat-change {
  color: #dc3545;
}

/* 筛选区域 */
.filter-section {
  background: white;
  padding: 20px 24px;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  margin-bottom: 24px;
}

.filter-row {
  display: flex;
  gap: 20px;
  align-items: end;
  margin-bottom: 16px;
}

.filter-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 120px;
}

.filter-group label {
  font-size: 14px;
  color: #495057;
  font-weight: 500;
}

.filter-group select {
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 14px;
  outline: none;
  transition: border-color 0.2s ease;
}

.filter-group select:focus {
  border-color: #667eea;
}

.search-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
}

.search-group {
  display: flex;
  flex: 1;
  max-width: 400px;
}

.search-input {
  flex: 1;
  padding: 10px 16px;
  border: 1px solid #ddd;
  border-radius: 8px 0 0 8px;
  font-size: 14px;
  outline: none;
  transition: border-color 0.2s ease;
}

.search-input:focus {
  border-color: #667eea;
}

.search-btn {
  padding: 10px 16px;
  background: #667eea;
  color: white;
  border: none;
  border-radius: 0 8px 8px 0;
  cursor: pointer;
  transition: background 0.2s ease;
}

.search-btn:hover {
  background: #5a6fd8;
}

.batch-actions {
  display: flex;
  gap: 12px;
}

.btn-batch {
  padding: 10px 16px;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s ease;
  font-weight: 500;
}

.btn-batch:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-approve {
  background: #28a745;
  color: white;
}

.btn-approve:hover:not(:disabled) {
  background: #218838;
}

.btn-reject {
  background: #dc3545;
  color: white;
}

.btn-reject:hover:not(:disabled) {
  background: #c82333;
}

/* 审核列表 */
.audit-list {
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  overflow: hidden;
}

.list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 1px solid #eee;
  background: #f8f9fa;
}

.view-controls {
  display: flex;
  gap: 8px;
}

.view-btn {
  padding: 8px 12px;
  border: 1px solid #ddd;
  background: white;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.view-btn.active {
  background: #667eea;
  color: white;
  border-color: #667eea;
}

.sort-controls {
  display: flex;
  align-items: center;
  gap: 8px;
}

.sort-controls select {
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 14px;
}

.sort-btn {
  padding: 8px 12px;
  border: 1px solid #ddd;
  background: white;
  border-radius: 6px;
  font-size: 16px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.sort-btn:hover {
  background: #f8f9fa;
}

/* 表格视图 */
.table-view {
  overflow-x: auto;
}

.audit-table {
  width: 100%;
  border-collapse: collapse;
}

.audit-table th,
.audit-table td {
  padding: 16px;
  text-align: left;
  border-bottom: 1px solid #eee;
}

.audit-table th {
  background: #f8f9fa;
  font-weight: 600;
  color: #495057;
  font-size: 14px;
}

.audit-table tr:hover {
  background: #f8f9fa;
}

.audit-table tr.priority-high {
  background: #fff3cd;
}

.audit-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.audit-id {
  font-weight: 600;
  color: #2c3e50;
}

.audit-desc {
  font-size: 13px;
  color: #6c757d;
}

.priority-badge {
  font-size: 12px;
  color: #e67e22;
  font-weight: 600;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  overflow: hidden;
}

.user-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.user-details {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.user-name {
  font-weight: 600;
  color: #2c3e50;
}

.user-phone {
  font-size: 13px;
  color: #6c757d;
}

.user-level {
  font-size: 12px;
  color: #667eea;
  font-weight: 500;
}

.type-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
}

.type-badge.recharge {
  background: #d1e7dd;
  color: #0f5132;
}

.type-badge.withdraw {
  background: #cff4fc;
  color: #055160;
}

.type-badge.refund {
  background: #f8d7da;
  color: #721c24;
}

.type-badge.transfer {
  background: #e2e3e5;
  color: #41464b;
}

.amount-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.amount {
  font-weight: 700;
  color: #2c3e50;
}

.fee {
  font-size: 12px;
  color: #6c757d;
}

.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
}

.status-badge.pending {
  background: #fff3cd;
  color: #664d03;
}

.status-badge.approved {
  background: #d1e7dd;
  color: #0f5132;
}

.status-badge.rejected {
  background: #f8d7da;
  color: #721c24;
}

.status-badge.processing {
  background: #cff4fc;
  color: #055160;
}

.time-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.create-time {
  font-weight: 500;
  color: #2c3e50;
}

.time-ago {
  font-size: 12px;
  color: #6c757d;
}

.action-buttons {
  display: flex;
  gap: 8px;
}

.btn-action {
  width: 32px;
  height: 32px;
  border: none;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-view {
  background: #e2e3e5;
  color: #495057;
}

.btn-view:hover {
  background: #d3d4d5;
}

.btn-action.btn-approve {
  background: #d1e7dd;
  color: #0f5132;
}

.btn-action.btn-approve:hover {
  background: #a3cfbb;
}

.btn-action.btn-reject {
  background: #f8d7da;
  color: #721c24;
}

.btn-action.btn-reject:hover {
  background: #f1aeb5;
}

.btn-contact {
  background: #cff4fc;
  color: #055160;
}

.btn-contact:hover {
  background: #9eeaf9;
}

/* 卡片视图 */
.card-view {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
  gap: 20px;
  padding: 24px;
}

.audit-card {
  border: 1px solid #eee;
  border-radius: 12px;
  overflow: hidden;
  transition: all 0.2s ease;
  position: relative;
}

.audit-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

.audit-card.priority-high {
  border-color: #e67e22;
  box-shadow: 0 0 0 2px rgba(230, 126, 34, 0.1);
}

.audit-card.pending {
  border-left: 4px solid #ffc107;
}

.audit-card.approved {
  border-left: 4px solid #28a745;
}

.audit-card.rejected {
  border-left: 4px solid #dc3545;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  background: #f8f9fa;
  border-bottom: 1px solid #eee;
}

.card-checkbox input {
  margin: 0;
}

.card-id {
  font-weight: 600;
  color: #2c3e50;
}

.card-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.dropdown {
  position: relative;
}

.dropdown-btn {
  width: 32px;
  height: 32px;
  border: none;
  background: #e2e3e5;
  border-radius: 6px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.dropdown-menu {
  position: absolute;
  top: 100%;
  right: 0;
  background: white;
  border: 1px solid #ddd;
  border-radius: 6px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  z-index: 10;
  display: none;
}

.dropdown:hover .dropdown-menu {
  display: block;
}

.dropdown-menu button {
  display: block;
  width: 100%;
  padding: 8px 16px;
  border: none;
  background: none;
  text-align: left;
  cursor: pointer;
  transition: background 0.2s ease;
}

.dropdown-menu button:hover {
  background: #f8f9fa;
}

.card-body {
  padding: 16px;
}

.card-user {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
}

.card-details {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.detail-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.detail-row .label {
  font-size: 14px;
  color: #6c757d;
}

.detail-row .value {
  font-weight: 500;
  color: #2c3e50;
}

.priority-banner {
  position: absolute;
  top: 0;
  right: 0;
  background: #e67e22;
  color: white;
  padding: 4px 12px;
  font-size: 12px;
  font-weight: 600;
  border-radius: 0 12px 0 12px;
}

/* 分页 */
.pagination {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-top: 1px solid #eee;
  background: #f8f9fa;
}

.pagination-info {
  font-size: 14px;
  color: #6c757d;
}

.pagination-controls {
  display: flex;
  align-items: center;
  gap: 8px;
}

.page-btn {
  padding: 8px 16px;
  border: 1px solid #ddd;
  background: white;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.page-btn:hover:not(:disabled) {
  background: #f8f9fa;
}

.page-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.page-numbers {
  display: flex;
  gap: 4px;
}

.page-number {
  width: 36px;
  height: 36px;
  border: 1px solid #ddd;
  background: white;
  border-radius: 6px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
}

.page-number:hover {
  background: #f8f9fa;
}

.page-number.active {
  background: #667eea;
  color: white;
  border-color: #667eea;
}

/* 弹窗样式 */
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
  padding: 20px;
}

.modal-content {
  background: white;
  border-radius: 12px;
  max-width: 90vw;
  max-height: 90vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.detail-modal {
  width: 800px;
}

.audit-modal {
  width: 500px;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 1px solid #eee;
}

.modal-header h3 {
  margin: 0;
  font-size: 18px;
  color: #2c3e50;
}

.modal-close {
  width: 32px;
  height: 32px;
  border: none;
  background: #f8f9fa;
  border-radius: 50%;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  color: #6c757d;
}

.modal-close:hover {
  background: #e2e3e5;
}

.modal-body {
  flex: 1;
  padding: 24px;
  overflow-y: auto;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 20px 24px;
  border-top: 1px solid #eee;
}

.detail-section {
  margin-bottom: 24px;
}

.detail-section h4 {
  margin: 0 0 16px 0;
  font-size: 16px;
  color: #2c3e50;
  font-weight: 600;
}

.detail-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
}

.detail-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.detail-item label {
  font-size: 14px;
  color: #6c757d;
  font-weight: 500;
}

.detail-item span {
  font-size: 14px;
  color: #2c3e50;
}

.actual-amount {
  font-weight: 700;
  color: #28a745;
}

.user-detail {
  display: flex;
  gap: 16px;
}

.user-avatar-large {
  width: 80px;
  height: 80px;
  border-radius: 12px;
  object-fit: cover;
}

.user-info-detail {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.info-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid #f8f9fa;
}

.info-row label {
  font-size: 14px;
  color: #6c757d;
  font-weight: 500;
}

.info-row span {
  font-size: 14px;
  color: #2c3e50;
}

.bank-card {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 20px;
  border-radius: 12px;
  width: 300px;
}

.bank-card .card-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 16px;
  background: none;
  border: none;
  padding: 0;
}

.bank-name {
  font-weight: 600;
}

.card-type {
  font-size: 12px;
  opacity: 0.9;
}

.card-number {
  font-size: 18px;
  letter-spacing: 2px;
  margin-bottom: 8px;
  font-family: 'Courier New', monospace;
}

.card-holder {
  font-size: 14px;
  opacity: 0.9;
}

.description {
  background: #f8f9fa;
  padding: 16px;
  border-radius: 8px;
  font-size: 14px;
  line-height: 1.6;
  color: #495057;
}

.attachments {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.attachment-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
  align-items: center;
}

.attachment-item img {
  width: 80px;
  height: 80px;
  object-fit: cover;
  border-radius: 8px;
  cursor: pointer;
  transition: transform 0.2s ease;
}

.attachment-item img:hover {
  transform: scale(1.05);
}

.attachment-item span {
  font-size: 12px;
  color: #6c757d;
  text-align: center;
}

.audit-history {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.history-item {
  padding: 12px;
  background: #f8f9fa;
  border-radius: 8px;
  border-left: 4px solid #667eea;
}

.history-time {
  font-size: 12px;
  color: #6c757d;
  margin-bottom: 4px;
}

.history-action {
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 4px;
}

.history-operator {
  font-size: 12px;
  color: #667eea;
  margin-bottom: 4px;
}

.history-remark {
  font-size: 14px;
  color: #495057;
  line-height: 1.4;
}

.audit-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-group label {
  font-size: 14px;
  color: #495057;
  font-weight: 500;
}

.form-group textarea {
  padding: 12px;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 14px;
  resize: vertical;
  outline: none;
  transition: border-color 0.2s ease;
}

.form-group textarea:focus {
  border-color: #667eea;
}

.form-group select {
  padding: 10px 12px;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 14px;
  outline: none;
  transition: border-color 0.2s ease;
}

.form-group select:focus {
  border-color: #667eea;
}

.btn-cancel {
  padding: 10px 20px;
  border: 1px solid #ddd;
  background: white;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-cancel:hover {
  background: #f8f9fa;
}

.btn-confirm {
  padding: 10px 20px;
  border: none;
  border-radius: 8px;
  color: white;
  cursor: pointer;
  transition: all 0.2s ease;
  font-weight: 500;
}

.btn-confirm.approve {
  background: #28a745;
}

.btn-confirm.approve:hover {
  background: #218838;
}

.btn-confirm.reject {
  background: #dc3545;
}

.btn-confirm.reject:hover {
  background: #c82333;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .card-view {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .balance-audit-container {
    padding: 16px;
  }

  .page-header {
    flex-direction: column;
    gap: 16px;
    align-items: stretch;
  }

  .stats-grid {
    grid-template-columns: 1fr;
  }

  .filter-row {
    flex-direction: column;
    gap: 12px;
  }

  .search-row {
    flex-direction: column;
    gap: 12px;
  }

  .audit-table {
    font-size: 12px;
  }

  .audit-table th,
  .audit-table td {
    padding: 8px;
  }

  .modal-content {
    width: 95vw;
    margin: 10px;
  }

  .detail-grid {
    grid-template-columns: 1fr;
  }

  .user-detail {
    flex-direction: column;
  }

  .bank-card {
    width: 100%;
  }
}
</style>