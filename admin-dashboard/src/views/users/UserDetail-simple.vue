<template>
  <div class="user-detail">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-left">
        <button class="btn-back" @click="goBack">← 返回用户列表</button>
        <h1>用户详情</h1>
        <div class="user-id">用户ID: {{ user.id }}</div>
      </div>
      <div class="header-actions">
        <button class="btn btn-primary" @click="goToEdit">
          ✏️ 编辑用户
        </button>
        <button class="btn btn-secondary" @click="sendMessage">
          💌 发送消息
        </button>
        <button
          class="btn"
          :class="user.status === 'active' ? 'btn-danger' : 'btn-success'"
          @click="toggleUserStatus"
        >
          {{ user.status === 'active' ? '🚫 封禁用户' : '✅ 解封用户' }}
        </button>
      </div>
    </div>

    <!-- 用户基本信息卡片 -->
    <div class="info-section">
      <div class="info-grid">
        <!-- 基本信息 -->
        <div class="info-card">
          <h3>👤 基本信息</h3>
          <div class="user-avatar-section">
            <img :src="user.avatar || '/placeholder-avatar.png'" :alt="user.name" class="user-avatar-large">
            <div class="user-basic-info">
              <div class="user-name-large">{{ user.name }}</div>
              <div class="user-status">
                <span class="status-badge" :class="user.status">
                  {{ getStatusText(user.status) }}
                </span>
                <span class="verification-badge" :class="{ verified: user.verified }">
                  {{ user.verified ? '✅ 已认证' : '❌ 未认证' }}
                </span>
              </div>
            </div>
          </div>
          <div class="info-row">
            <span class="label">用户昵称:</span>
            <span class="value">{{ user.name }}</span>
          </div>
          <div class="info-row">
            <span class="label">会员等级:</span>
            <span class="value member-level">{{ user.memberLevel }}</span>
          </div>
          <div class="info-row">
            <span class="label">注册时间:</span>
            <span class="value">{{ formatDate(user.registerDate) }}</span>
          </div>
          <div class="info-row">
            <span class="label">注册来源:</span>
            <span class="value">{{ user.registerSource }}</span>
          </div>
          <div class="info-row">
            <span class="label">最后登录:</span>
            <span class="value">{{ formatRelativeTime(user.lastLogin) }}</span>
          </div>
        </div>

        <!-- 联系方式 -->
        <div class="info-card">
          <h3>📞 联系方式</h3>
          <div class="info-row">
            <span class="label">手机号码:</span>
            <span class="value">{{ user.phone || '未绑定' }}</span>
          </div>
          <div class="info-row">
            <span class="label">邮箱地址:</span>
            <span class="value">{{ user.email || '未绑定' }}</span>
          </div>
          <div class="info-row">
            <span class="label">微信ID:</span>
            <span class="value">{{ user.wechatId || '微信用户' }}</span>
          </div>
          <div class="info-row">
            <span class="label">QQ号码:</span>
            <span class="value">{{ user.qqNumber || '未绑定' }}</span>
          </div>
        </div>

        <!-- 活跃度信息 -->
        <div class="info-card">
          <h3>📊 活跃度统计</h3>
          <div class="info-row">
            <span class="label">登录次数:</span>
            <span class="value">{{ user.loginCount }} 次</span>
          </div>
          <div class="info-row">
            <span class="label">活跃天数:</span>
            <span class="value">{{ user.activeDays }} 天</span>
          </div>
          <div class="info-row">
            <span class="label">活跃度评分:</span>
            <span class="value" :class="getActivityLevel(user.activityScore)">
              {{ user.activityScore }} 分
            </span>
          </div>
          <div class="info-row">
            <span class="label">平均在线时长:</span>
            <span class="value">{{ user.avgOnlineTime || '2.5小时/天' }}</span>
          </div>
          <div class="info-row">
            <span class="label">最近访问页面:</span>
            <span class="value">{{ user.lastPage || '商品详情页' }}</span>
          </div>
        </div>

        <!-- 消费统计 -->
        <div class="info-card">
          <h3>💰 消费统计</h3>
          <div class="info-row">
            <span class="label">消费总额:</span>
            <span class="value consumption-total">¥{{ user.totalSpent.toLocaleString() }}</span>
          </div>
          <div class="info-row">
            <span class="label">订单数量:</span>
            <span class="value">{{ user.orderCount }} 笔</span>
          </div>
          <div class="info-row">
            <span class="label">平均客单价:</span>
            <span class="value">¥{{ (user.totalSpent / (user.orderCount || 1)).toFixed(2) }}</span>
          </div>
          <div class="info-row">
            <span class="label">累计积分:</span>
            <span class="value">{{ user.totalPoints || 2580 }} 分</span>
          </div>
          <div class="info-row">
            <span class="label">优惠券使用:</span>
            <span class="value">{{ user.couponUsed || 15 }} 张</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 订单历史 -->
    <div class="orders-section">
      <h3>📋 订单历史</h3>
      <div class="orders-table">
        <div class="table-header">
          <div class="col-order">订单号</div>
          <div class="col-date">下单时间</div>
          <div class="col-status">订单状态</div>
          <div class="col-amount">订单金额</div>
          <div class="col-products">商品数量</div>
          <div class="col-action">操作</div>
        </div>
        <div v-for="order in userOrders" :key="order.id" class="table-row">
          <div class="col-order">{{ order.orderNo }}</div>
          <div class="col-date">{{ formatDate(order.createTime) }}</div>
          <div class="col-status">
            <span class="status-badge" :class="'status-' + order.status">
              {{ getOrderStatusText(order.status) }}
            </span>
          </div>
          <div class="col-amount">¥{{ order.amount.toFixed(2) }}</div>
          <div class="col-products">{{ order.itemCount }} 件</div>
          <div class="col-action">
            <button class="btn btn-small btn-primary" @click="viewOrder(order.id)">
              查看详情
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- 收货地址 -->
    <div class="addresses-section">
      <h3>📍 收货地址</h3>
      <div class="addresses-grid">
        <div v-for="address in userAddresses" :key="address.id" class="address-card">
          <div class="address-header">
            <span class="address-name">{{ address.name }}</span>
            <span class="address-phone">{{ address.phone }}</span>
            <span v-if="address.isDefault" class="default-badge">默认</span>
          </div>
          <div class="address-detail">
            {{ address.province }} {{ address.city }} {{ address.district }} {{ address.detail }}
          </div>
          <div class="address-postcode">邮编: {{ address.postcode }}</div>
        </div>
      </div>
    </div>

    <!-- 行为记录 -->
    <div class="behavior-section">
      <h3>📈 行为记录</h3>
      <div class="behavior-tabs">
        <button
          v-for="tab in behaviorTabs"
          :key="tab.key"
          class="tab-btn"
          :class="{ active: activeBehaviorTab === tab.key }"
          @click="activeBehaviorTab = tab.key"
        >
          {{ tab.label }}
        </button>
      </div>
      <div class="behavior-content">
        <div v-if="activeBehaviorTab === 'login'" class="behavior-list">
          <div v-for="record in loginRecords" :key="record.id" class="behavior-item">
            <div class="behavior-time">{{ formatDateTime(record.time) }}</div>
            <div class="behavior-action">{{ record.action }}</div>
            <div class="behavior-detail">{{ record.detail }}</div>
          </div>
        </div>
        <div v-else-if="activeBehaviorTab === 'browse'" class="behavior-list">
          <div v-for="record in browseRecords" :key="record.id" class="behavior-item">
            <div class="behavior-time">{{ formatDateTime(record.time) }}</div>
            <div class="behavior-action">{{ record.action }}</div>
            <div class="behavior-detail">{{ record.detail }}</div>
          </div>
        </div>
        <div v-else-if="activeBehaviorTab === 'purchase'" class="behavior-list">
          <div v-for="record in purchaseRecords" :key="record.id" class="behavior-item">
            <div class="behavior-time">{{ formatDateTime(record.time) }}</div>
            <div class="behavior-action">{{ record.action }}</div>
            <div class="behavior-detail">{{ record.detail }}</div>
          </div>
        </div>
      </div>
    </div>

    <!-- 发送消息弹窗 -->
    <div v-if="showMessageModal" class="modal-overlay" @click="closeMessageModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>💌 发送消息给 {{ user.name }}</h3>
          <button class="modal-close" @click="closeMessageModal">×</button>
        </div>
        <div class="modal-body">
          <div class="form-row">
            <label>消息类型:</label>
            <select v-model="messageForm.type">
              <option value="notification">系统通知</option>
              <option value="promotion">优惠活动</option>
              <option value="reminder">提醒消息</option>
              <option value="custom">自定义消息</option>
            </select>
          </div>
          <div class="form-row">
            <label>消息标题:</label>
            <input type="text" v-model="messageForm.title" placeholder="请输入消息标题">
          </div>
          <div class="form-row">
            <label>消息内容:</label>
            <textarea v-model="messageForm.content" placeholder="请输入消息内容" rows="5"></textarea>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" @click="closeMessageModal">取消</button>
          <button class="btn btn-primary" @click="confirmSendMessage">发送消息</button>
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
const showMessageModal = ref(false)
const activeBehaviorTab = ref('login')
const messageForm = reactive({
  type: 'notification',
  title: '',
  content: ''
})

// 模拟用户数据
const user = ref({
  id: parseInt(route.params.id),
  name: '张小明',
  avatar: 'https://picsum.photos/120/120?random=1',
  phone: '138****8888',
  email: 'zhangxm@example.com',
  wechatId: 'wx_zhangxm123',
  qqNumber: '123456789',
  memberLevel: 'VIP金卡会员',
  status: 'active',
  verified: true,
  registerDate: '2023-05-15 14:30:00',
  registerSource: '微信小程序',
  lastLogin: '2024-03-28 16:45:00',
  loginCount: 156,
  activeDays: 89,
  activityScore: 85,
  totalSpent: 12580.50,
  orderCount: 25,
  totalPoints: 2580,
  couponUsed: 15
})

// 用户订单历史
const userOrders = ref([
  {
    id: 1,
    orderNo: 'WX202403280001',
    createTime: '2024-03-28 14:30:25',
    status: 'completed',
    amount: 498.00,
    itemCount: 2
  },
  {
    id: 2,
    orderNo: 'WX202403250003',
    createTime: '2024-03-25 10:20:15',
    status: 'shipped',
    amount: 299.00,
    itemCount: 1
  },
  {
    id: 3,
    orderNo: 'WX202403200008',
    createTime: '2024-03-20 16:45:30',
    status: 'completed',
    amount: 1299.00,
    itemCount: 3
  }
])

// 用户收货地址
const userAddresses = ref([
  {
    id: 1,
    name: '张小明',
    phone: '13812345678',
    province: '广东省',
    city: '深圳市',
    district: '南山区',
    detail: '科技园南路1001号腾讯大厦A座20层',
    postcode: '518057',
    isDefault: true
  },
  {
    id: 2,
    name: '张小明',
    phone: '13812345678',
    province: '广东省',
    city: '广州市',
    district: '天河区',
    detail: '天河路123号购物中心',
    postcode: '510000',
    isDefault: false
  }
])

// 行为记录标签
const behaviorTabs = [
  { key: 'login', label: '登录记录' },
  { key: 'browse', label: '浏览记录' },
  { key: 'purchase', label: '购买记录' }
]

// 登录记录
const loginRecords = ref([
  {
    id: 1,
    time: '2024-03-28 16:45:00',
    action: '登录成功',
    detail: 'IP: 120.236.xxx.xxx, 设备: iPhone 15'
  },
  {
    id: 2,
    time: '2024-03-28 09:20:00',
    action: '登录成功',
    detail: 'IP: 120.236.xxx.xxx, 设备: iPhone 15'
  },
  {
    id: 3,
    time: '2024-03-27 20:15:00',
    action: '登录成功',
    detail: 'IP: 120.236.xxx.xxx, 设备: iPhone 15'
  }
])

// 浏览记录
const browseRecords = ref([
  {
    id: 1,
    time: '2024-03-28 16:50:00',
    action: '浏览商品',
    detail: 'iPhone 15 Pro 256GB 深空黑色'
  },
  {
    id: 2,
    time: '2024-03-28 16:48:00',
    action: '搜索商品',
    detail: '关键词: iPhone 15'
  },
  {
    id: 3,
    time: '2024-03-28 16:45:00',
    action: '进入首页',
    detail: '首页轮播图浏览'
  }
])

// 购买记录
const purchaseRecords = ref([
  {
    id: 1,
    time: '2024-03-28 14:32:00',
    action: '完成支付',
    detail: '订单 WX202403280001, 金额: ¥498.00'
  },
  {
    id: 2,
    time: '2024-03-25 10:25:00',
    action: '完成支付',
    detail: '订单 WX202403250003, 金额: ¥299.00'
  },
  {
    id: 3,
    time: '2024-03-20 16:50:00',
    action: '完成支付',
    detail: '订单 WX202403200008, 金额: ¥1299.00'
  }
])

// 方法
const goBack = () => {
  router.push('/admin/users')
}

const goToEdit = () => {
  router.push(`/admin/users/edit/${user.value.id}`)
}

const sendMessage = () => {
  showMessageModal.value = true
}

const closeMessageModal = () => {
  showMessageModal.value = false
  messageForm.type = 'notification'
  messageForm.title = ''
  messageForm.content = ''
}

const confirmSendMessage = () => {
  if (!messageForm.title.trim() || !messageForm.content.trim()) {
    alert('请填写消息标题和内容')
    return
  }

  console.log('发送消息:', messageForm)
  alert(`消息已发送给用户 ${user.value.name}`)
  closeMessageModal()
}

const toggleUserStatus = () => {
  const newStatus = user.value.status === 'active' ? 'blocked' : 'active'
  const action = newStatus === 'blocked' ? '封禁' : '解封'

  if (confirm(`确定要${action}用户 ${user.value.name} 吗？`)) {
    user.value.status = newStatus
    alert(`用户已${action}`)
  }
}

const viewOrder = (orderId) => {
  router.push(`/admin/orders/detail/${orderId}`)
}

const getStatusText = (status) => {
  const statusMap = {
    active: '正常',
    inactive: '非活跃',
    blocked: '已封禁'
  }
  return statusMap[status] || status
}

const getOrderStatusText = (status) => {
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

const getActivityLevel = (score) => {
  if (score >= 80) return 'high'
  if (score >= 60) return 'medium'
  return 'low'
}

const formatDate = (dateStr) => {
  const date = new Date(dateStr)
  return date.toLocaleDateString()
}

const formatDateTime = (dateStr) => {
  const date = new Date(dateStr)
  return date.toLocaleDateString() + ' ' + date.toLocaleTimeString()
}

const formatRelativeTime = (dateStr) => {
  const date = new Date(dateStr)
  const now = new Date()
  const diff = now - date
  const hours = Math.floor(diff / (1000 * 60 * 60))

  if (hours < 1) return '刚刚'
  if (hours < 24) return `${hours}小时前`
  const days = Math.floor(hours / 24)
  if (days < 30) return `${days}天前`
  const months = Math.floor(days / 30)
  return `${months}个月前`
}

onMounted(() => {
  console.log(`✅ 用户详情页面已加载，用户ID: ${route.params.id}`)
})
</script>

<style scoped>
.user-detail {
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

.user-id {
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

.user-avatar-section {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 1px solid #e9ecef;
}

.user-avatar-large {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  object-fit: cover;
}

.user-basic-info {
  flex: 1;
}

.user-name-large {
  font-size: 20px;
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 8px;
}

.user-status {
  display: flex;
  gap: 12px;
  align-items: center;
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

.member-level {
  color: #f39c12;
  font-weight: 600;
}

.consumption-total {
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

.status-badge.active {
  background: #d4edda;
  color: #155724;
}

.status-badge.inactive {
  background: #fff3cd;
  color: #856404;
}

.status-badge.blocked {
  background: #f8d7da;
  color: #721c24;
}

.status-badge.status-pending {
  background: #fff3cd;
  color: #856404;
}

.status-badge.status-paid {
  background: #d4edda;
  color: #155724;
}

.status-badge.status-shipped {
  background: #d1ecf1;
  color: #0c5460;
}

.status-badge.status-completed {
  background: #d4edda;
  color: #155724;
}

.status-badge.status-cancelled {
  background: #f8d7da;
  color: #721c24;
}

.verification-badge {
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
}

.verification-badge.verified {
  background: #d4edda;
  color: #155724;
}

.value.high {
  color: #28a745;
  font-weight: 600;
}

.value.medium {
  color: #f39c12;
  font-weight: 600;
}

.value.low {
  color: #dc3545;
  font-weight: 600;
}

.orders-section, .addresses-section, .behavior-section {
  background: white;
  padding: 24px;
  border-radius: 8px;
  margin-bottom: 20px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.orders-section h3, .addresses-section h3, .behavior-section h3 {
  margin: 0 0 16px 0;
  color: #2c3e50;
}

.orders-table {
  border: 1px solid #e9ecef;
  border-radius: 8px;
  overflow: hidden;
}

.table-header, .table-row {
  display: grid;
  grid-template-columns: 150px 120px 100px 100px 80px 100px;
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

.addresses-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 16px;
}

.address-card {
  border: 1px solid #e9ecef;
  border-radius: 8px;
  padding: 16px;
  background: #f8f9fa;
}

.address-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;
}

.address-name {
  font-weight: 600;
  color: #2c3e50;
}

.address-phone {
  color: #6c757d;
}

.default-badge {
  background: #007bff;
  color: white;
  padding: 2px 6px;
  border-radius: 10px;
  font-size: 10px;
}

.address-detail {
  color: #495057;
  margin-bottom: 4px;
}

.address-postcode {
  color: #6c757d;
  font-size: 12px;
}

.behavior-tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
  border-bottom: 1px solid #e9ecef;
}

.tab-btn {
  padding: 8px 16px;
  border: none;
  background: none;
  cursor: pointer;
  color: #6c757d;
  border-bottom: 2px solid transparent;
  transition: all 0.2s;
}

.tab-btn.active {
  color: #007bff;
  border-bottom-color: #007bff;
}

.tab-btn:hover {
  color: #495057;
}

.behavior-content {
  max-height: 300px;
  overflow-y: auto;
}

.behavior-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.behavior-item {
  display: flex;
  gap: 16px;
  padding: 12px;
  background: #f8f9fa;
  border-radius: 4px;
}

.behavior-time {
  min-width: 140px;
  color: #6c757d;
  font-size: 12px;
}

.behavior-action {
  min-width: 80px;
  color: #495057;
  font-weight: 500;
}

.behavior-detail {
  flex: 1;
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

  .info-grid {
    grid-template-columns: 1fr;
  }

  .user-avatar-section {
    flex-direction: column;
    text-align: center;
  }

  .table-header, .table-row {
    grid-template-columns: 1fr;
    gap: 8px;
  }

  .addresses-grid {
    grid-template-columns: 1fr;
  }

  .behavior-item {
    flex-direction: column;
    gap: 4px;
  }

  .behavior-tabs {
    flex-wrap: wrap;
  }
}
</style>