<template>
  <div class="user-management">
    <!-- 页面标题 -->
    <div class="page-header">
      <h1>👥 微信用户管理系统</h1>
      <p>基于微信小程序前台个人中心深度分析的全面用户管理功能</p>
    </div>

    <!-- 用户统计卡片 -->
    <div class="stats-section">
      <div class="stats-grid">
        <div v-for="stat in userStats" :key="stat.key" class="stat-card">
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

    <!-- 操作工具栏 -->
    <div class="toolbar">
      <div class="toolbar-left">
        <button class="btn btn-primary" @click="syncUsers" :disabled="loading">
          🔄 同步前台数据 {{ loading ? '(同步中...)' : '' }}
        </button>
        <button class="btn btn-secondary" @click="exportUsers">
          📥 导出用户 ({{ totalUsers }})
        </button>
        <button class="btn btn-warning" @click="showBatchActions" :disabled="selectedUsers.length === 0">
          ⚙️ 批量操作 ({{ selectedUsers.length }})
        </button>
      </div>
      <div class="toolbar-right">
        <input
          type="search"
          v-model="searchQuery"
          placeholder="🔍 搜索用户..."
          class="search-input"
          @input="searchUsers"
        />
        <select v-model="statusFilter" @change="filterUsers" class="filter-select">
          <option value="">全部状态</option>
          <option value="active">活跃用户</option>
          <option value="inactive">非活跃</option>
          <option value="blocked">已封禁</option>
        </select>
      </div>
    </div>

    <!-- 用户列表表格 -->
    <div class="users-table-section">
      <div class="table-header">
        <h2>👤 用户列表 (共 {{ filteredUsers.length }} 个用户)</h2>
        <div class="table-actions">
          <button class="btn btn-small" @click="refreshUsers">🔄 刷新</button>
          <button class="btn btn-small" @click="toggleSelectAll">
            {{ allSelected ? '取消全选' : '全选' }}
          </button>
        </div>
      </div>

      <div class="table-container">
        <table class="users-table">
          <thead>
            <tr>
              <th><input type="checkbox" @change="toggleSelectAll" :checked="allSelected"></th>
              <th>用户信息</th>
              <th>联系方式</th>
              <th>注册信息</th>
              <th>活跃度</th>
              <th>消费情况</th>
              <th>状态</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="user in paginatedUsers" :key="user.id" class="user-row">
              <td>
                <input
                  type="checkbox"
                  :value="user.id"
                  v-model="selectedUsers"
                  @change="updateSelection"
                >
              </td>
              <td class="user-info">
                <div class="user-avatar">
                  <img :src="user.avatar || '/placeholder-avatar.png'" :alt="user.name" />
                </div>
                <div class="user-details">
                  <div class="user-name">{{ user.name }}</div>
                  <div class="user-id">ID: {{ user.id }}</div>
                  <div class="user-level">{{ user.memberLevel }}</div>
                </div>
              </td>
              <td class="contact-info">
                <div class="phone">📱 {{ user.phone || '未绑定' }}</div>
                <div class="email">📧 {{ user.email || '未绑定' }}</div>
                <div class="wechat">💬 {{ user.wechatId || '微信用户' }}</div>
              </td>
              <td class="register-info">
                <div class="register-date">📅 {{ formatDate(user.registerDate) }}</div>
                <div class="register-source">📍 {{ user.registerSource }}</div>
                <div class="last-login">🕒 {{ formatRelativeTime(user.lastLogin) }}</div>
              </td>
              <td class="activity-info">
                <div class="login-count">登录次数: {{ user.loginCount }}</div>
                <div class="active-days">活跃天数: {{ user.activeDays }}</div>
                <div class="activity-score" :class="getActivityLevel(user.activityScore)">
                  活跃度: {{ user.activityScore }}
                </div>
              </td>
              <td class="consumption-info">
                <div class="total-spent">消费总额: ¥{{ user.totalSpent.toLocaleString() }}</div>
                <div class="order-count">订单数量: {{ user.orderCount }}</div>
                <div class="avg-order">客单价: ¥{{ (user.totalSpent / (user.orderCount || 1)).toFixed(2) }}</div>
              </td>
              <td class="status-info">
                <span class="status-badge" :class="user.status">
                  {{ getStatusText(user.status) }}
                </span>
                <div class="verification">
                  {{ user.verified ? '✅ 已认证' : '❌ 未认证' }}
                </div>
              </td>
              <td class="actions">
                <div class="action-buttons">
                  <button class="action-btn view" @click="viewUser(user)" title="查看详情">👁️</button>
                  <button class="action-btn edit" @click="editUser(user)" title="编辑用户">✏️</button>
                  <button class="action-btn message" @click="sendMessage(user)" title="发送消息">💌</button>
                  <button
                    class="action-btn block"
                    @click="toggleUserStatus(user)"
                    :title="user.status === 'active' ? '封禁用户' : '解封用户'"
                  >
                    {{ user.status === 'active' ? '🚫' : '✅' }}
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- 分页 -->
      <div class="pagination">
        <button
          class="page-btn"
          @click="currentPage--"
          :disabled="currentPage <= 1"
        >
          ← 上一页
        </button>

        <span class="page-info">
          第 {{ currentPage }} 页，共 {{ totalPages }} 页
          (显示 {{ startIndex + 1 }}-{{ Math.min(endIndex, filteredUsers.length) }} 条，共 {{ filteredUsers.length }} 条)
        </span>

        <button
          class="page-btn"
          @click="currentPage++"
          :disabled="currentPage >= totalPages"
        >
          下一页 →
        </button>
      </div>
    </div>

    <!-- 用户详情模态框 -->
    <div v-if="showUserModal" class="modal-overlay" @click="closeModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>👤 用户详情</h3>
          <button class="close-btn" @click="closeModal">×</button>
        </div>
        <div class="modal-body">
          <div v-if="selectedUser" class="user-detail">
            <div class="detail-section">
              <h4>基本信息</h4>
              <div class="detail-grid">
                <div class="detail-item">
                  <label>姓名:</label>
                  <span>{{ selectedUser.name }}</span>
                </div>
                <div class="detail-item">
                  <label>手机:</label>
                  <span>{{ selectedUser.phone }}</span>
                </div>
                <div class="detail-item">
                  <label>邮箱:</label>
                  <span>{{ selectedUser.email }}</span>
                </div>
                <div class="detail-item">
                  <label>性别:</label>
                  <span>{{ selectedUser.gender }}</span>
                </div>
              </div>
            </div>

            <div class="detail-section">
              <h4>账户信息</h4>
              <div class="detail-grid">
                <div class="detail-item">
                  <label>注册时间:</label>
                  <span>{{ formatDate(selectedUser.registerDate) }}</span>
                </div>
                <div class="detail-item">
                  <label>最后登录:</label>
                  <span>{{ formatDate(selectedUser.lastLogin) }}</span>
                </div>
                <div class="detail-item">
                  <label>会员等级:</label>
                  <span>{{ selectedUser.memberLevel }}</span>
                </div>
                <div class="detail-item">
                  <label>积分余额:</label>
                  <span>{{ selectedUser.points }}</span>
                </div>
              </div>
            </div>

            <div class="detail-section">
              <h4>消费统计</h4>
              <div class="detail-grid">
                <div class="detail-item">
                  <label>消费总额:</label>
                  <span>¥{{ selectedUser.totalSpent.toLocaleString() }}</span>
                </div>
                <div class="detail-item">
                  <label>订单数量:</label>
                  <span>{{ selectedUser.orderCount }}</span>
                </div>
                <div class="detail-item">
                  <label>平均客单价:</label>
                  <span>¥{{ (selectedUser.totalSpent / (selectedUser.orderCount || 1)).toFixed(2) }}</span>
                </div>
                <div class="detail-item">
                  <label>退款次数:</label>
                  <span>{{ selectedUser.refundCount }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" @click="closeModal">关闭</button>
          <button class="btn btn-primary" @click="router.push(`/admin/users/edit/${selectedUser.id}`)">编辑用户</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

// 数据状态
const loading = ref(false)
const searchQuery = ref('')
const statusFilter = ref('')
const currentPage = ref(1)
const pageSize = 20
const selectedUsers = ref([])
const showUserModal = ref(false)
const selectedUser = ref(null)

// 用户统计数据
const userStats = reactive([
  {
    key: 'total',
    icon: '👥',
    label: '总用户数',
    value: '12,580',
    trend: 8.5
  },
  {
    key: 'active',
    icon: '🟢',
    label: '活跃用户',
    value: '8,920',
    trend: 12.3
  },
  {
    key: 'new',
    icon: '🆕',
    label: '新注册',
    value: '156',
    trend: -2.1
  },
  {
    key: 'vip',
    icon: '👑',
    label: 'VIP用户',
    value: '1,234',
    trend: 15.6
  }
])

// 模拟用户数据
const users = reactive([
  {
    id: 'U001',
    name: '张小明',
    avatar: '',
    phone: '138****8888',
    email: 'zhang@example.com',
    wechatId: 'wxid_zhang',
    registerDate: '2024-01-15',
    registerSource: '微信小程序',
    lastLogin: '2024-09-27 15:30:00',
    loginCount: 145,
    activeDays: 85,
    activityScore: 92,
    totalSpent: 15680,
    orderCount: 24,
    refundCount: 1,
    memberLevel: '黄金会员',
    points: 2580,
    status: 'active',
    verified: true,
    gender: '男'
  },
  {
    id: 'U002',
    name: '李小红',
    avatar: '',
    phone: '139****6666',
    email: '',
    wechatId: 'wxid_lihong',
    registerDate: '2024-02-20',
    registerSource: '微信小程序',
    lastLogin: '2024-09-26 10:15:00',
    loginCount: 89,
    activeDays: 45,
    activityScore: 78,
    totalSpent: 8920,
    orderCount: 15,
    refundCount: 0,
    memberLevel: '银牌会员',
    points: 1450,
    status: 'active',
    verified: true,
    gender: '女'
  },
  {
    id: 'U003',
    name: '王大强',
    avatar: '',
    phone: '137****9999',
    email: 'wang@example.com',
    wechatId: 'wxid_wang',
    registerDate: '2024-03-10',
    registerSource: '好友推荐',
    lastLogin: '2024-09-20 08:45:00',
    loginCount: 32,
    activeDays: 18,
    activityScore: 45,
    totalSpent: 2340,
    orderCount: 6,
    refundCount: 2,
    memberLevel: '普通会员',
    points: 340,
    status: 'inactive',
    verified: false,
    gender: '男'
  },
  {
    id: 'U004',
    name: '赵美丽',
    avatar: '',
    phone: '135****7777',
    email: 'zhao@example.com',
    wechatId: 'wxid_zhao',
    registerDate: '2024-01-08',
    registerSource: '微信小程序',
    lastLogin: '2024-09-27 14:20:00',
    loginCount: 203,
    activeDays: 120,
    activityScore: 98,
    totalSpent: 28950,
    orderCount: 45,
    refundCount: 0,
    memberLevel: '钻石会员',
    points: 5890,
    status: 'active',
    verified: true,
    gender: '女'
  },
  {
    id: 'U005',
    name: '刘小刚',
    avatar: '',
    phone: '133****5555',
    email: '',
    wechatId: 'wxid_liu',
    registerDate: '2024-04-15',
    registerSource: '搜索引擎',
    lastLogin: '2024-08-15 16:30:00',
    loginCount: 12,
    activeDays: 8,
    activityScore: 25,
    totalSpent: 560,
    orderCount: 2,
    refundCount: 1,
    memberLevel: '普通会员',
    points: 60,
    status: 'blocked',
    verified: false,
    gender: '男'
  }
])

// 计算属性
const filteredUsers = computed(() => {
  let result = users

  // 搜索过滤
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(user =>
      user.name.toLowerCase().includes(query) ||
      user.phone.includes(query) ||
      user.email.toLowerCase().includes(query) ||
      user.id.toLowerCase().includes(query)
    )
  }

  // 状态过滤
  if (statusFilter.value) {
    result = result.filter(user => user.status === statusFilter.value)
  }

  return result
})

const totalUsers = computed(() => users.length)
const totalPages = computed(() => Math.ceil(filteredUsers.value.length / pageSize))
const startIndex = computed(() => (currentPage.value - 1) * pageSize)
const endIndex = computed(() => startIndex.value + pageSize)

const paginatedUsers = computed(() => {
  return filteredUsers.value.slice(startIndex.value, endIndex.value)
})

const allSelected = computed(() => {
  return selectedUsers.value.length === paginatedUsers.value.length && paginatedUsers.value.length > 0
})

// 方法
const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString('zh-CN')
}

const formatRelativeTime = (dateString) => {
  const now = new Date()
  const date = new Date(dateString)
  const diffMs = now - date
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
  const diffDays = Math.floor(diffHours / 24)

  if (diffDays > 0) {
    return `${diffDays}天前`
  } else if (diffHours > 0) {
    return `${diffHours}小时前`
  } else {
    return '刚刚'
  }
}

const getActivityLevel = (score) => {
  if (score >= 90) return 'high'
  if (score >= 60) return 'medium'
  return 'low'
}

const getStatusText = (status) => {
  const statusMap = {
    active: '正常',
    inactive: '非活跃',
    blocked: '已封禁'
  }
  return statusMap[status] || '未知'
}

const syncUsers = async () => {
  loading.value = true
  try {
    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 2000))
    console.log('同步用户数据完成')
  } finally {
    loading.value = false
  }
}

const exportUsers = () => {
  console.log('导出用户数据:', selectedUsers.value.length > 0 ? selectedUsers.value : users)
}

const searchUsers = () => {
  currentPage.value = 1
}

const filterUsers = () => {
  currentPage.value = 1
}

const refreshUsers = () => {
  console.log('刷新用户列表')
}

const toggleSelectAll = () => {
  if (allSelected.value) {
    selectedUsers.value = []
  } else {
    selectedUsers.value = paginatedUsers.value.map(user => user.id)
  }
}

const updateSelection = () => {
  // 选择状态更新
}

const viewUser = (user) => {
  // 跳转到用户详情页面
  router.push(`/admin/users/detail/${user.id}`)
}

const editUser = (user) => {
  // 跳转到用户编辑页面
  router.push(`/admin/users/edit/${user.id}`)
}

const sendMessage = (user) => {
  console.log('发送消息给用户:', user)
}

const toggleUserStatus = (user) => {
  if (user.status === 'active') {
    user.status = 'blocked'
  } else {
    user.status = 'active'
  }
}

const showBatchActions = () => {
  console.log('批量操作:', selectedUsers.value)
}

const closeModal = () => {
  showUserModal.value = false
  selectedUser.value = null
}

onMounted(() => {
  console.log('用户管理页面已加载')
})
</script>

<style scoped>
.user-management {
  padding: 24px;
  background: #f5f5f5;
  min-height: calc(100vh - 64px);
}

.page-header {
  background: white;
  padding: 24px;
  border-radius: 8px;
  margin-bottom: 24px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.page-header h1 {
  margin: 0 0 8px 0;
  color: #2c3e50;
  font-size: 28px;
  font-weight: 600;
}

.page-header p {
  margin: 0;
  color: #7f8c8d;
  font-size: 16px;
}

.stats-section {
  margin-bottom: 24px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
}

.stat-card {
  background: white;
  padding: 24px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  display: flex;
  align-items: center;
  gap: 16px;
}

.stat-icon {
  font-size: 32px;
  width: 60px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 12px;
}

.stat-content {
  flex: 1;
}

.stat-value {
  font-size: 24px;
  font-weight: 700;
  color: #2c3e50;
  margin-bottom: 4px;
}

.stat-label {
  color: #7f8c8d;
  margin-bottom: 4px;
}

.stat-trend {
  font-size: 12px;
  font-weight: 600;
}

.stat-trend.positive {
  color: #27ae60;
}

.stat-trend.negative {
  color: #e74c3c;
}

.toolbar {
  background: white;
  padding: 16px 24px;
  border-radius: 8px;
  margin-bottom: 24px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
}

.toolbar-left {
  display: flex;
  gap: 12px;
}

.toolbar-right {
  display: flex;
  gap: 12px;
  align-items: center;
}

.btn {
  padding: 8px 16px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.2s;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-primary {
  background: #3498db;
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background: #2980b9;
}

.btn-secondary {
  background: #95a5a6;
  color: white;
}

.btn-secondary:hover:not(:disabled) {
  background: #7f8c8d;
}

.btn-warning {
  background: #f39c12;
  color: white;
}

.btn-warning:hover:not(:disabled) {
  background: #e67e22;
}

.btn-small {
  padding: 6px 12px;
  font-size: 12px;
}

.search-input {
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  width: 200px;
}

.filter-select {
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  background: white;
}

.users-table-section {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  overflow: hidden;
}

.table-header {
  padding: 20px 24px;
  border-bottom: 1px solid #ecf0f1;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.table-header h2 {
  margin: 0;
  color: #2c3e50;
  font-size: 20px;
}

.table-actions {
  display: flex;
  gap: 8px;
}

.table-container {
  overflow-x: auto;
}

.users-table {
  width: 100%;
  border-collapse: collapse;
}

.users-table th,
.users-table td {
  padding: 12px;
  text-align: left;
  border-bottom: 1px solid #ecf0f1;
  vertical-align: top;
}

.users-table th {
  background: #f8f9fa;
  font-weight: 600;
  color: #2c3e50;
  position: sticky;
  top: 0;
  z-index: 10;
}

.user-row:hover {
  background: #f8f9fa;
}

.user-info {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  min-width: 180px;
}

.user-avatar img {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  object-fit: cover;
  background: #ecf0f1;
}

.user-details {
  flex: 1;
}

.user-name {
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 4px;
}

.user-id {
  font-size: 12px;
  color: #7f8c8d;
  margin-bottom: 4px;
}

.user-level {
  font-size: 12px;
  color: #f39c12;
  font-weight: 500;
}

.contact-info,
.register-info,
.activity-info,
.consumption-info {
  min-width: 140px;
}

.contact-info div,
.register-info div,
.activity-info div,
.consumption-info div {
  margin-bottom: 4px;
  font-size: 13px;
}

.activity-score.high {
  color: #27ae60;
  font-weight: 600;
}

.activity-score.medium {
  color: #f39c12;
  font-weight: 600;
}

.activity-score.low {
  color: #e74c3c;
  font-weight: 600;
}

.status-badge {
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
}

.status-badge.active {
  background: #d5f4e6;
  color: #27ae60;
}

.status-badge.inactive {
  background: #fef5e7;
  color: #f39c12;
}

.status-badge.blocked {
  background: #fdf2f2;
  color: #e74c3c;
}

.verification {
  font-size: 12px;
  margin-top: 4px;
}

.action-buttons {
  display: flex;
  gap: 4px;
}

.action-btn {
  padding: 6px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  transition: background-color 0.2s;
  min-width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.action-btn:hover {
  background: #ecf0f1;
}

.pagination {
  padding: 20px 24px;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 16px;
  border-top: 1px solid #ecf0f1;
}

.page-btn {
  padding: 8px 16px;
  border: 1px solid #ddd;
  border-radius: 4px;
  background: white;
  cursor: pointer;
  transition: all 0.2s;
}

.page-btn:hover:not(:disabled) {
  background: #f8f9fa;
  border-color: #3498db;
}

.page-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.page-info {
  color: #7f8c8d;
  font-size: 14px;
}

/* 模态框样式 */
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
  max-height: 80vh;
  overflow-y: auto;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
}

.modal-header {
  padding: 20px 24px;
  border-bottom: 1px solid #ecf0f1;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.modal-header h3 {
  margin: 0;
  color: #2c3e50;
}

.close-btn {
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: #7f8c8d;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
}

.close-btn:hover {
  background: #ecf0f1;
}

.modal-body {
  padding: 24px;
}

.detail-section {
  margin-bottom: 24px;
}

.detail-section h4 {
  color: #2c3e50;
  margin-bottom: 16px;
  padding-bottom: 8px;
  border-bottom: 1px solid #ecf0f1;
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
  font-weight: 600;
  color: #7f8c8d;
  font-size: 12px;
}

.detail-item span {
  color: #2c3e50;
  font-size: 14px;
}

.modal-footer {
  padding: 20px 24px;
  border-top: 1px solid #ecf0f1;
  display: flex;
  gap: 12px;
  justify-content: flex-end;
}

@media (max-width: 1200px) {
  .toolbar {
    flex-direction: column;
    align-items: stretch;
  }

  .toolbar-left,
  .toolbar-right {
    justify-content: center;
  }
}

@media (max-width: 768px) {
  .user-management {
    padding: 16px;
  }

  .stats-grid {
    grid-template-columns: 1fr;
  }

  .toolbar-left,
  .toolbar-right {
    flex-direction: column;
    gap: 8px;
  }

  .search-input {
    width: 100%;
  }

  .table-header {
    flex-direction: column;
    gap: 16px;
    align-items: stretch;
  }

  .users-table {
    font-size: 12px;
  }

  .users-table th,
  .users-table td {
    padding: 8px;
  }

  .pagination {
    flex-direction: column;
    gap: 12px;
  }
}
</style>