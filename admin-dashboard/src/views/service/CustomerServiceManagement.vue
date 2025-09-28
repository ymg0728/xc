<template>
  <div class="customer-service-management">
    <!-- 顶部工作台状态栏 -->
    <div class="service-header">
      <div class="status-panel">
        <div class="status-item">
          <div class="status-icon online">🟢</div>
          <div class="status-info">
            <div class="status-label">在线状态</div>
            <select v-model="serviceStatus" @change="updateServiceStatus" class="status-select">
              <option value="online">在线</option>
              <option value="busy">忙碌</option>
              <option value="away">离开</option>
              <option value="offline">离线</option>
            </select>
          </div>
        </div>
        <div class="status-item">
          <div class="status-icon">💬</div>
          <div class="status-info">
            <div class="status-number">{{ stats.activeChats }}</div>
            <div class="status-label">进行中会话</div>
          </div>
        </div>
        <div class="status-item">
          <div class="status-icon">⏱️</div>
          <div class="status-info">
            <div class="status-number">{{ stats.avgResponseTime }}s</div>
            <div class="status-label">平均响应时间</div>
          </div>
        </div>
        <div class="status-item">
          <div class="status-icon">⭐</div>
          <div class="status-info">
            <div class="status-number">{{ stats.satisfaction }}%</div>
            <div class="status-label">满意度</div>
          </div>
        </div>
        <div class="status-item">
          <div class="status-icon">📊</div>
          <div class="status-info">
            <div class="status-number">{{ stats.todayChats }}</div>
            <div class="status-label">今日会话</div>
          </div>
        </div>
      </div>

      <div class="header-actions">
        <button @click="showQuickReplies = !showQuickReplies" class="action-btn">
          📝 快速回复
        </button>
        <button @click="showKnowledgeBase = !showKnowledgeBase" class="action-btn">
          📚 知识库
        </button>
        <button @click="exportChatHistory" class="action-btn">
          📤 导出记录
        </button>
      </div>
    </div>

    <!-- 主要工作区域 -->
    <div class="service-workspace">
      <!-- 左侧会话列表 -->
      <div class="chat-list-panel">
        <div class="panel-header">
          <h3>会话列表</h3>
          <div class="chat-filters">
            <select v-model="chatFilter" @change="filterChats" class="filter-select">
              <option value="all">全部会话</option>
              <option value="waiting">等待中</option>
              <option value="active">进行中</option>
              <option value="resolved">已解决</option>
              <option value="transferred">已转接</option>
            </select>
          </div>
        </div>

        <div class="chat-search">
          <input
            type="text"
            v-model="searchKeyword"
            @input="searchChats"
            placeholder="搜索用户昵称或消息内容"
            class="search-input"
          />
        </div>

        <div class="chat-list">
          <div
            v-for="chat in filteredChats"
            :key="chat.id"
            @click="selectChat(chat)"
            class="chat-item"
            :class="{
              active: selectedChat?.id === chat.id,
              unread: chat.unreadCount > 0,
              priority: chat.priority === 'high'
            }"
          >
            <div class="chat-avatar">
              <img :src="chat.user.avatar" :alt="chat.user.nickname" />
              <div v-if="chat.user.isOnline" class="online-indicator"></div>
            </div>
            <div class="chat-info">
              <div class="chat-header">
                <div class="user-name">{{ chat.user.nickname }}</div>
                <div class="chat-time">{{ formatTime(chat.lastMessageTime) }}</div>
              </div>
              <div class="chat-preview">
                <div class="last-message">{{ chat.lastMessage }}</div>
                <div class="chat-badges">
                  <span v-if="chat.unreadCount > 0" class="unread-badge">{{ chat.unreadCount }}</span>
                  <span v-if="chat.priority === 'high'" class="priority-badge">紧急</span>
                  <span v-if="chat.hasAttachment" class="attachment-badge">📎</span>
                </div>
              </div>
              <div class="chat-status">
                <span class="status-text" :class="chat.status">{{ getStatusText(chat.status) }}</span>
                <span v-if="chat.assignedTo" class="assigned-to">
                  分配给: {{ chat.assignedTo }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 中间聊天界面 -->
      <div class="chat-interface" v-if="selectedChat">
        <!-- 聊天头部 -->
        <div class="chat-header">
          <div class="user-info">
            <img :src="selectedChat.user.avatar" :alt="selectedChat.user.nickname" class="user-avatar" />
            <div class="user-details">
              <div class="user-name">{{ selectedChat.user.nickname }}</div>
              <div class="user-status">
                <span class="member-level">{{ selectedChat.user.memberLevel }}</span>
                <span class="online-status" :class="{ online: selectedChat.user.isOnline }">
                  {{ selectedChat.user.isOnline ? '在线' : '离线' }}
                </span>
              </div>
            </div>
          </div>

          <div class="chat-actions">
            <button @click="viewUserProfile" class="chat-action-btn">👤 用户资料</button>
            <button @click="viewOrderHistory" class="chat-action-btn">📋 订单记录</button>
            <button @click="transferChat" class="chat-action-btn">🔄 转接</button>
            <button @click="endChat" class="chat-action-btn">✅ 结束会话</button>
          </div>
        </div>

        <!-- 消息列表 -->
        <div class="message-list" ref="messageList">
          <div
            v-for="message in selectedChat.messages"
            :key="message.id"
            class="message-item"
            :class="message.type"
          >
            <div v-if="message.type === 'user'" class="user-message">
              <div class="message-avatar">
                <img :src="selectedChat.user.avatar" :alt="selectedChat.user.nickname" />
              </div>
              <div class="message-content">
                <div class="message-bubble">
                  <div v-if="message.contentType === 'text'" class="text-content">
                    {{ message.content }}
                  </div>
                  <div v-else-if="message.contentType === 'image'" class="image-content">
                    <img :src="message.content" @click="previewImage(message.content)" alt="用户发送的图片" />
                  </div>
                  <div v-else-if="message.contentType === 'file'" class="file-content">
                    <div class="file-info">
                      <span class="file-icon">📄</span>
                      <span class="file-name">{{ message.fileName }}</span>
                      <span class="file-size">{{ message.fileSize }}</span>
                    </div>
                  </div>
                </div>
                <div class="message-time">{{ formatTime(message.timestamp) }}</div>
              </div>
            </div>

            <div v-else-if="message.type === 'service'" class="service-message">
              <div class="message-content">
                <div class="message-bubble">
                  <div v-if="message.contentType === 'text'" class="text-content">
                    {{ message.content }}
                  </div>
                  <div v-else-if="message.contentType === 'image'" class="image-content">
                    <img :src="message.content" alt="客服发送的图片" />
                  </div>
                  <div v-else-if="message.contentType === 'file'" class="file-content">
                    <div class="file-info">
                      <span class="file-icon">📄</span>
                      <span class="file-name">{{ message.fileName }}</span>
                    </div>
                  </div>
                </div>
                <div class="message-time">{{ formatTime(message.timestamp) }}</div>
                <div class="message-status">{{ message.status === 'read' ? '已读' : '未读' }}</div>
              </div>
              <div class="message-avatar">
                <img :src="message.senderAvatar" :alt="message.senderName" />
              </div>
            </div>

            <div v-else-if="message.type === 'system'" class="system-message">
              <div class="system-content">{{ message.content }}</div>
              <div class="system-time">{{ formatTime(message.timestamp) }}</div>
            </div>
          </div>
        </div>

        <!-- 输入区域 -->
        <div class="message-input-area">
          <div class="input-toolbar">
            <button @click="showEmoji = !showEmoji" class="toolbar-btn">😊</button>
            <button @click="selectImage" class="toolbar-btn">🖼️</button>
            <button @click="selectFile" class="toolbar-btn">📁</button>
            <button @click="showQuickReplyPanel = !showQuickReplyPanel" class="toolbar-btn">⚡</button>
            <input type="file" ref="imageInput" @change="uploadImage" accept="image/*" style="display: none" />
            <input type="file" ref="fileInput" @change="uploadFile" style="display: none" />
          </div>

          <div class="input-container">
            <textarea
              v-model="messageInput"
              @keydown.enter.prevent="sendMessage"
              @keydown.ctrl.enter="addNewLine"
              placeholder="输入消息内容... (Enter发送，Ctrl+Enter换行)"
              class="message-textarea"
              rows="3"
            ></textarea>
            <button @click="sendMessage" :disabled="!messageInput.trim()" class="send-btn">
              发送
            </button>
          </div>

          <!-- 快速回复面板 -->
          <div v-if="showQuickReplyPanel" class="quick-reply-panel">
            <div class="quick-reply-header">
              <span>快速回复</span>
              <button @click="showQuickReplyPanel = false" class="close-btn">×</button>
            </div>
            <div class="quick-reply-list">
              <div
                v-for="reply in quickReplies"
                :key="reply.id"
                @click="useQuickReply(reply.content)"
                class="quick-reply-item"
              >
                <div class="reply-title">{{ reply.title }}</div>
                <div class="reply-content">{{ reply.content }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 右侧信息面板 -->
      <div class="info-panel" v-if="selectedChat">
        <div class="panel-tabs">
          <button
            v-for="tab in infoPanelTabs"
            :key="tab.key"
            @click="activeInfoTab = tab.key"
            class="tab-btn"
            :class="{ active: activeInfoTab === tab.key }"
          >
            {{ tab.label }}
          </button>
        </div>

        <div class="tab-content">
          <!-- 用户信息 -->
          <div v-if="activeInfoTab === 'user'" class="user-info-panel">
            <div class="info-section">
              <h4>基本信息</h4>
              <div class="info-grid">
                <div class="info-item">
                  <label>用户昵称:</label>
                  <span>{{ selectedChat.user.nickname }}</span>
                </div>
                <div class="info-item">
                  <label>手机号:</label>
                  <span>{{ selectedChat.user.phone }}</span>
                </div>
                <div class="info-item">
                  <label>会员等级:</label>
                  <span>{{ selectedChat.user.memberLevel }}</span>
                </div>
                <div class="info-item">
                  <label>注册时间:</label>
                  <span>{{ formatDate(selectedChat.user.registerTime) }}</span>
                </div>
                <div class="info-item">
                  <label>历史订单:</label>
                  <span>{{ selectedChat.user.orderCount }}笔</span>
                </div>
                <div class="info-item">
                  <label>客服记录:</label>
                  <span>{{ selectedChat.user.serviceCount }}次</span>
                </div>
              </div>
            </div>

            <div class="info-section">
              <h4>最近订单</h4>
              <div class="recent-orders">
                <div
                  v-for="order in selectedChat.user.recentOrders"
                  :key="order.id"
                  class="order-item"
                >
                  <div class="order-number">{{ order.orderNumber }}</div>
                  <div class="order-amount">¥{{ order.amount }}</div>
                  <div class="order-status">{{ order.status }}</div>
                  <div class="order-time">{{ formatDate(order.createTime) }}</div>
                </div>
              </div>
            </div>
          </div>

          <!-- 知识库 -->
          <div v-if="activeInfoTab === 'knowledge'" class="knowledge-panel">
            <div class="knowledge-search">
              <input
                type="text"
                v-model="knowledgeSearch"
                @input="searchKnowledge"
                placeholder="搜索知识库"
                class="search-input"
              />
            </div>
            <div class="knowledge-categories">
              <div
                v-for="category in knowledgeCategories"
                :key="category.id"
                class="knowledge-category"
              >
                <div class="category-title" @click="toggleCategory(category.id)">
                  {{ category.name }}
                  <span class="toggle-icon">{{ category.expanded ? '−' : '+' }}</span>
                </div>
                <div v-if="category.expanded" class="category-items">
                  <div
                    v-for="item in category.items"
                    :key="item.id"
                    @click="useKnowledgeItem(item)"
                    class="knowledge-item"
                  >
                    <div class="item-title">{{ item.title }}</div>
                    <div class="item-preview">{{ item.content.substring(0, 50) }}...</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 会话记录 -->
          <div v-if="activeInfoTab === 'history'" class="history-panel">
            <div class="history-stats">
              <div class="stat-item">
                <div class="stat-number">{{ selectedChat.historyStats.totalMessages }}</div>
                <div class="stat-label">总消息数</div>
              </div>
              <div class="stat-item">
                <div class="stat-number">{{ selectedChat.historyStats.avgResponseTime }}s</div>
                <div class="stat-label">平均响应</div>
              </div>
              <div class="stat-item">
                <div class="stat-number">{{ selectedChat.historyStats.satisfaction }}</div>
                <div class="stat-label">满意度</div>
              </div>
            </div>

            <div class="history-timeline">
              <div
                v-for="session in selectedChat.historySessions"
                :key="session.id"
                class="history-session"
              >
                <div class="session-header">
                  <div class="session-date">{{ formatDate(session.startTime) }}</div>
                  <div class="session-duration">{{ session.duration }}分钟</div>
                </div>
                <div class="session-summary">{{ session.summary }}</div>
                <div class="session-result">结果: {{ session.result }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 快速回复管理模态框 -->
    <div v-if="showQuickReplies" class="modal-overlay" @click="showQuickReplies = false">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>快速回复管理</h3>
          <button @click="showQuickReplies = false" class="close-btn">×</button>
        </div>
        <div class="modal-body">
          <div class="quick-reply-manager">
            <div class="manager-actions">
              <button @click="addQuickReply" class="add-btn">➕ 添加回复</button>
            </div>
            <div class="reply-list">
              <div
                v-for="(reply, index) in quickReplies"
                :key="reply.id"
                class="reply-edit-item"
              >
                <div class="reply-edit-content">
                  <input v-model="reply.title" placeholder="回复标题" class="title-input" />
                  <textarea v-model="reply.content" placeholder="回复内容" class="content-textarea"></textarea>
                </div>
                <div class="reply-edit-actions">
                  <button @click="deleteQuickReply(index)" class="delete-btn">🗑️</button>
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
        <img :src="previewImageUrl" alt="图片预览" class="preview-image" />
        <button @click="closeImagePreview" class="close-btn">×</button>
      </div>
    </div>

    <!-- 用户资料模态框 -->
    <div v-if="showUserProfile" class="modal-overlay" @click="showUserProfile = false">
      <div class="modal-content large" @click.stop>
        <div class="modal-header">
          <h3>用户详细资料</h3>
          <button @click="showUserProfile = false" class="close-btn">×</button>
        </div>
        <div class="modal-body">
          <div class="user-profile-detail">
            <div class="profile-avatar">
              <img :src="selectedChat?.user.avatar" :alt="selectedChat?.user.nickname" />
            </div>
            <div class="profile-info">
              <div class="info-grid">
                <div class="info-item">
                  <label>用户ID:</label>
                  <span>{{ selectedChat?.user.id }}</span>
                </div>
                <div class="info-item">
                  <label>用户昵称:</label>
                  <span>{{ selectedChat?.user.nickname }}</span>
                </div>
                <div class="info-item">
                  <label>手机号:</label>
                  <span>{{ selectedChat?.user.phone }}</span>
                </div>
                <div class="info-item">
                  <label>邮箱:</label>
                  <span>{{ selectedChat?.user.email || '未填写' }}</span>
                </div>
                <div class="info-item">
                  <label>会员等级:</label>
                  <span>{{ selectedChat?.user.memberLevel }}</span>
                </div>
                <div class="info-item">
                  <label>积分余额:</label>
                  <span>{{ selectedChat?.user.points }}分</span>
                </div>
                <div class="info-item">
                  <label>账户余额:</label>
                  <span>¥{{ selectedChat?.user.balance }}</span>
                </div>
                <div class="info-item">
                  <label>注册时间:</label>
                  <span>{{ formatDate(selectedChat?.user.registerTime) }}</span>
                </div>
                <div class="info-item">
                  <label>最后登录:</label>
                  <span>{{ formatDate(selectedChat?.user.lastLoginTime) }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 会话转接模态框 -->
    <div v-if="showTransferModal" class="modal-overlay" @click="showTransferModal = false">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>转接会话</h3>
          <button @click="showTransferModal = false" class="close-btn">×</button>
        </div>
        <div class="modal-body">
          <div class="transfer-form">
            <div class="form-group">
              <label>转接至客服:</label>
              <select v-model="transferTarget" class="transfer-select">
                <option value="">请选择客服</option>
                <option v-for="agent in availableAgents" :key="agent.id" :value="agent.id">
                  {{ agent.name }} ({{ agent.status }})
                </option>
              </select>
            </div>
            <div class="form-group">
              <label>转接原因:</label>
              <textarea v-model="transferReason" placeholder="请输入转接原因" class="transfer-textarea"></textarea>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button @click="showTransferModal = false" class="cancel-btn">取消</button>
          <button @click="confirmTransfer" class="confirm-btn">确认转接</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, nextTick } from 'vue'

// 响应式数据
const serviceStatus = ref('online')
const selectedChat = ref(null)
const chatFilter = ref('all')
const searchKeyword = ref('')
const messageInput = ref('')
const showQuickReplyPanel = ref(false)
const showQuickReplies = ref(false)
const showKnowledgeBase = ref(false)
const showImagePreview = ref(false)
const showUserProfile = ref(false)
const showTransferModal = ref(false)
const previewImageUrl = ref('')
const activeInfoTab = ref('user')
const knowledgeSearch = ref('')
const transferTarget = ref('')
const transferReason = ref('')

// 统计数据
const stats = ref({
  activeChats: 12,
  avgResponseTime: 35,
  satisfaction: 94,
  todayChats: 28
})

// 会话数据
const chats = ref([])
const filteredChats = ref([])

// 快速回复数据
const quickReplies = ref([
  { id: 1, title: '欢迎语', content: '您好！欢迎来到我们的在线客服，我是您的专属客服，很高兴为您服务！' },
  { id: 2, title: '查询订单', content: '请您提供订单号，我帮您查询订单详情。' },
  { id: 3, title: '退换货', content: '关于退换货问题，我们支持7天无理由退换货，请问您需要办理哪种业务？' },
  { id: 4, title: '物流查询', content: '请您稍等，我为您查询物流信息。' },
  { id: 5, title: '感谢语', content: '感谢您的咨询，如果还有其他问题，随时联系我们！' }
])

// 知识库数据
const knowledgeCategories = ref([
  {
    id: 1,
    name: '订单相关',
    expanded: false,
    items: [
      { id: 1, title: '如何取消订单', content: '在订单状态为"待支付"或"待发货"时，您可以在订单详情页面点击"取消订单"按钮进行取消。' },
      { id: 2, title: '修改收货地址', content: '订单发货前，您可以在订单详情页面修改收货地址。发货后无法修改。' }
    ]
  },
  {
    id: 2,
    name: '支付问题',
    expanded: false,
    items: [
      { id: 3, title: '支付失败处理', content: '支付失败可能是网络问题或银行卡余额不足，请检查网络连接和账户余额后重试。' },
      { id: 4, title: '退款到账时间', content: '退款一般在3-7个工作日内到账，具体到账时间取决于银行处理速度。' }
    ]
  }
])

// 可用客服
const availableAgents = ref([
  { id: 'agent1', name: '张小丽', status: '在线' },
  { id: 'agent2', name: '李小明', status: '忙碌' },
  { id: 'agent3', name: '王小华', status: '在线' }
])

// 信息面板标签
const infoPanelTabs = [
  { key: 'user', label: '用户信息' },
  { key: 'knowledge', label: '知识库' },
  { key: 'history', label: '历史记录' }
]

// 计算属性
const filteredChats = computed(() => {
  let filtered = chats.value

  if (chatFilter.value !== 'all') {
    filtered = filtered.filter(chat => chat.status === chatFilter.value)
  }

  if (searchKeyword.value.trim()) {
    const keyword = searchKeyword.value.toLowerCase()
    filtered = filtered.filter(chat =>
      chat.user.nickname.toLowerCase().includes(keyword) ||
      chat.lastMessage.toLowerCase().includes(keyword)
    )
  }

  return filtered
})

// 初始化数据
onMounted(() => {
  loadChats()
})

// 加载会话数据
const loadChats = () => {
  chats.value = [
    {
      id: 'chat001',
      user: {
        id: 'user001',
        nickname: '张小明',
        avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=40&h=40&fit=crop&crop=face',
        phone: '138****8888',
        memberLevel: '金牌会员',
        isOnline: true,
        registerTime: '2023-06-15T10:00:00Z',
        orderCount: 15,
        serviceCount: 3,
        points: 1250,
        balance: 89.50,
        email: 'zhangxm@example.com',
        lastLoginTime: '2024-12-01T08:30:00Z',
        recentOrders: [
          { id: 1, orderNumber: 'ORD202412010001', amount: 299, status: '已完成', createTime: '2024-11-28T14:00:00Z' },
          { id: 2, orderNumber: 'ORD202411250001', amount: 159, status: '已完成', createTime: '2024-11-25T16:30:00Z' }
        ]
      },
      status: 'active',
      priority: 'high',
      lastMessage: '您好，我的订单什么时候能到？',
      lastMessageTime: '2024-12-01T10:30:00Z',
      unreadCount: 2,
      hasAttachment: false,
      assignedTo: null,
      messages: [
        {
          id: 'msg001',
          type: 'user',
          contentType: 'text',
          content: '您好，我想咨询一下我的订单状态',
          timestamp: '2024-12-01T10:25:00Z'
        },
        {
          id: 'msg002',
          type: 'service',
          contentType: 'text',
          content: '您好！我是您的专属客服，很高兴为您服务！请您提供订单号，我帮您查询订单详情。',
          timestamp: '2024-12-01T10:26:00Z',
          senderName: '客服小王',
          senderAvatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b692?w=40&h=40&fit=crop&crop=face',
          status: 'read'
        },
        {
          id: 'msg003',
          type: 'user',
          contentType: 'text',
          content: '订单号是ORD202412010001，您好，我的订单什么时候能到？',
          timestamp: '2024-12-01T10:30:00Z'
        }
      ],
      historyStats: {
        totalMessages: 25,
        avgResponseTime: 32,
        satisfaction: '⭐⭐⭐⭐⭐'
      },
      historySessions: [
        {
          id: 1,
          startTime: '2024-11-20T14:00:00Z',
          duration: 15,
          summary: '咨询商品尺码问题',
          result: '已解决'
        },
        {
          id: 2,
          startTime: '2024-11-15T16:30:00Z',
          duration: 8,
          summary: '申请退换货',
          result: '已处理'
        }
      ]
    },
    {
      id: 'chat002',
      user: {
        id: 'user002',
        nickname: '李小红',
        avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=40&h=40&fit=crop&crop=face',
        phone: '139****9999',
        memberLevel: '银牌会员',
        isOnline: false,
        registerTime: '2023-08-20T14:30:00Z',
        orderCount: 8,
        serviceCount: 1,
        points: 680,
        balance: 45.20,
        email: 'lixh@example.com',
        lastLoginTime: '2024-11-30T20:15:00Z',
        recentOrders: [
          { id: 3, orderNumber: 'ORD202411280001', amount: 199, status: '配送中', createTime: '2024-11-28T10:00:00Z' }
        ]
      },
      status: 'waiting',
      priority: 'normal',
      lastMessage: '商品质量有问题，想要退货',
      lastMessageTime: '2024-12-01T09:45:00Z',
      unreadCount: 1,
      hasAttachment: true,
      assignedTo: null,
      messages: [
        {
          id: 'msg004',
          type: 'user',
          contentType: 'text',
          content: '商品质量有问题，想要退货',
          timestamp: '2024-12-01T09:45:00Z'
        },
        {
          id: 'msg005',
          type: 'user',
          contentType: 'image',
          content: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=200&h=200&fit=crop',
          timestamp: '2024-12-01T09:46:00Z'
        }
      ],
      historyStats: {
        totalMessages: 8,
        avgResponseTime: 28,
        satisfaction: '⭐⭐⭐⭐'
      },
      historySessions: []
    },
    {
      id: 'chat003',
      user: {
        id: 'user003',
        nickname: '王大华',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=40&h=40&fit=crop&crop=face',
        phone: '137****7777',
        memberLevel: '普通会员',
        isOnline: true,
        registerTime: '2024-10-01T09:00:00Z',
        orderCount: 3,
        serviceCount: 0,
        points: 150,
        balance: 0,
        email: null,
        lastLoginTime: '2024-12-01T09:00:00Z',
        recentOrders: []
      },
      status: 'resolved',
      priority: 'normal',
      lastMessage: '好的，谢谢您的帮助！',
      lastMessageTime: '2024-12-01T08:20:00Z',
      unreadCount: 0,
      hasAttachment: false,
      assignedTo: '客服小李',
      messages: [
        {
          id: 'msg006',
          type: 'user',
          contentType: 'text',
          content: '请问你们的配送范围是哪里？',
          timestamp: '2024-12-01T08:10:00Z'
        },
        {
          id: 'msg007',
          type: 'service',
          contentType: 'text',
          content: '我们支持全国大部分地区配送，具体可以在下单时查看是否支持您的地址配送。',
          timestamp: '2024-12-01T08:12:00Z',
          senderName: '客服小李',
          senderAvatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b692?w=40&h=40&fit=crop&crop=face',
          status: 'read'
        },
        {
          id: 'msg008',
          type: 'user',
          contentType: 'text',
          content: '好的，谢谢您的帮助！',
          timestamp: '2024-12-01T08:20:00Z'
        },
        {
          id: 'msg009',
          type: 'system',
          contentType: 'text',
          content: '会话已结束，用户满意度评价：⭐⭐⭐⭐⭐',
          timestamp: '2024-12-01T08:21:00Z'
        }
      ],
      historyStats: {
        totalMessages: 4,
        avgResponseTime: 25,
        satisfaction: '⭐⭐⭐⭐⭐'
      },
      historySessions: []
    }
  ]
}

// 选择会话
const selectChat = (chat) => {
  selectedChat.value = chat
  // 标记为已读
  chat.unreadCount = 0
  // 滚动到底部
  nextTick(() => {
    scrollToBottom()
  })
}

// 发送消息
const sendMessage = () => {
  if (!messageInput.value.trim() || !selectedChat.value) return

  const newMessage = {
    id: 'msg' + Date.now(),
    type: 'service',
    contentType: 'text',
    content: messageInput.value.trim(),
    timestamp: new Date().toISOString(),
    senderName: '当前客服',
    senderAvatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b692?w=40&h=40&fit=crop&crop=face',
    status: 'sent'
  }

  selectedChat.value.messages.push(newMessage)
  selectedChat.value.lastMessage = newMessage.content
  selectedChat.value.lastMessageTime = newMessage.timestamp

  messageInput.value = ''

  nextTick(() => {
    scrollToBottom()
  })
}

// 添加换行
const addNewLine = () => {
  messageInput.value += '\n'
}

// 滚动到底部
const scrollToBottom = () => {
  const messageList = document.querySelector('.message-list')
  if (messageList) {
    messageList.scrollTop = messageList.scrollHeight
  }
}

// 使用快速回复
const useQuickReply = (content) => {
  messageInput.value = content
  showQuickReplyPanel.value = false
}

// 筛选会话
const filterChats = () => {
  // 在computed中处理
}

// 搜索会话
const searchChats = () => {
  // 在computed中处理
}

// 选择图片
const selectImage = () => {
  document.querySelector('input[type="file"][accept="image/*"]').click()
}

// 选择文件
const selectFile = () => {
  document.querySelector('input[type="file"]:not([accept])').click()
}

// 上传图片
const uploadImage = (event) => {
  const file = event.target.files[0]
  if (file && selectedChat.value) {
    // 模拟图片上传
    const imageUrl = URL.createObjectURL(file)
    const newMessage = {
      id: 'msg' + Date.now(),
      type: 'service',
      contentType: 'image',
      content: imageUrl,
      timestamp: new Date().toISOString(),
      senderName: '当前客服',
      senderAvatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b692?w=40&h=40&fit=crop&crop=face',
      status: 'sent'
    }

    selectedChat.value.messages.push(newMessage)
    selectedChat.value.lastMessage = '[图片]'
    selectedChat.value.lastMessageTime = newMessage.timestamp

    nextTick(() => {
      scrollToBottom()
    })
  }
}

// 上传文件
const uploadFile = (event) => {
  const file = event.target.files[0]
  if (file && selectedChat.value) {
    const newMessage = {
      id: 'msg' + Date.now(),
      type: 'service',
      contentType: 'file',
      content: URL.createObjectURL(file),
      fileName: file.name,
      fileSize: (file.size / 1024 / 1024).toFixed(2) + 'MB',
      timestamp: new Date().toISOString(),
      senderName: '当前客服',
      senderAvatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b692?w=40&h=40&fit=crop&crop=face',
      status: 'sent'
    }

    selectedChat.value.messages.push(newMessage)
    selectedChat.value.lastMessage = '[文件] ' + file.name
    selectedChat.value.lastMessageTime = newMessage.timestamp

    nextTick(() => {
      scrollToBottom()
    })
  }
}

// 预览图片
const previewImage = (imageUrl) => {
  previewImageUrl.value = imageUrl
  showImagePreview.value = true
}

// 关闭图片预览
const closeImagePreview = () => {
  showImagePreview.value = false
  previewImageUrl.value = ''
}

// 查看用户资料
const viewUserProfile = () => {
  showUserProfile.value = true
}

// 查看订单历史
const viewOrderHistory = () => {
  alert('跳转到用户订单历史页面...')
}

// 转接会话
const transferChat = () => {
  showTransferModal.value = true
}

// 确认转接
const confirmTransfer = () => {
  if (!transferTarget.value || !transferReason.value.trim()) {
    alert('请选择转接客服并填写转接原因')
    return
  }

  const agent = availableAgents.value.find(a => a.id === transferTarget.value)
  if (agent && selectedChat.value) {
    selectedChat.value.assignedTo = agent.name
    selectedChat.value.status = 'transferred'

    // 添加系统消息
    const systemMessage = {
      id: 'msg' + Date.now(),
      type: 'system',
      contentType: 'text',
      content: `会话已转接给 ${agent.name}，转接原因：${transferReason.value}`,
      timestamp: new Date().toISOString()
    }

    selectedChat.value.messages.push(systemMessage)

    showTransferModal.value = false
    transferTarget.value = ''
    transferReason.value = ''

    alert('会话转接成功')
  }
}

// 结束会话
const endChat = () => {
  if (selectedChat.value) {
    selectedChat.value.status = 'resolved'

    // 添加系统消息
    const systemMessage = {
      id: 'msg' + Date.now(),
      type: 'system',
      contentType: 'text',
      content: '会话已结束',
      timestamp: new Date().toISOString()
    }

    selectedChat.value.messages.push(systemMessage)

    alert('会话已结束')
  }
}

// 更新服务状态
const updateServiceStatus = () => {
  console.log('客服状态更新为:', serviceStatus.value)
}

// 导出聊天记录
const exportChatHistory = () => {
  try {
    // 获取所有会话数据
    const allChats = chats.value

    if (allChats.length === 0) {
      alert('暂无聊天记录可导出')
      return
    }

    // 构建导出数据
    const exportData = []

    allChats.forEach(chat => {
      chat.messages.forEach(message => {
        exportData.push({
          chatId: chat.id,
          userId: chat.user.id,
          userNickname: chat.user.nickname,
          userPhone: chat.user.phone,
          memberLevel: chat.user.memberLevel,
          messageId: message.id,
          messageType: message.type,
          contentType: message.contentType,
          content: message.contentType === 'text' ? message.content : `[${message.contentType}]`,
          senderName: message.senderName || '用户',
          timestamp: message.timestamp,
          messageTime: formatDate(message.timestamp),
          chatStatus: chat.status,
          chatPriority: chat.priority || 'normal',
          assignedTo: chat.assignedTo || '未分配'
        })
      })
    })

    // 构建CSV头部
    const csvHeaders = [
      '会话ID',
      '用户ID',
      '用户昵称',
      '用户手机',
      '会员等级',
      '消息ID',
      '消息类型',
      '内容类型',
      '消息内容',
      '发送者',
      '发送时间',
      '会话状态',
      '优先级',
      '分配客服'
    ]

    // 构建CSV内容
    const csvRows = exportData.map(row => [
      row.chatId,
      row.userId,
      row.userNickname,
      row.userPhone,
      row.memberLevel,
      row.messageId,
      getMessageTypeText(row.messageType),
      getContentTypeText(row.contentType),
      `"${row.content.replace(/"/g, '""')}"`, // 处理特殊字符
      row.senderName,
      row.messageTime,
      getStatusText(row.chatStatus),
      getPriorityText(row.chatPriority),
      row.assignedTo
    ])

    // 合并头部和数据
    const csvContent = [csvHeaders, ...csvRows]
      .map(row => row.join(','))
      .join('\n')

    // 添加BOM以支持中文
    const BOM = '\uFEFF'
    const blob = new Blob([BOM + csvContent], {
      type: 'text/csv;charset=utf-8;'
    })

    // 创建下载链接
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)
    link.setAttribute('href', url)

    // 生成文件名
    const now = new Date()
    const dateStr = now.toISOString().slice(0, 19).replace(/[:-]/g, '').replace('T', '_')
    link.setAttribute('download', `客服聊天记录_${dateStr}.csv`)

    // 触发下载
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)

    // 清理资源
    URL.revokeObjectURL(url)

    // 显示成功消息
    alert(`成功导出 ${exportData.length} 条聊天记录！`)

    // 记录操作日志
    console.log('客服聊天记录导出成功', {
      exportTime: new Date().toISOString(),
      recordCount: exportData.length,
      chatCount: allChats.length,
      operator: '当前客服'
    })

  } catch (error) {
    console.error('导出聊天记录失败:', error)
    alert('导出失败：' + error.message)
  }
}

// 辅助函数：消息类型文本
const getMessageTypeText = (type) => {
  const typeMap = {
    'user': '用户消息',
    'service': '客服消息',
    'system': '系统消息'
  }
  return typeMap[type] || type
}

// 辅助函数：内容类型文本
const getContentTypeText = (type) => {
  const typeMap = {
    'text': '文本',
    'image': '图片',
    'file': '文件'
  }
  return typeMap[type] || type
}

// 辅助函数：优先级文本
const getPriorityText = (priority) => {
  const priorityMap = {
    'high': '高优先级',
    'normal': '普通',
    'low': '低优先级'
  }
  return priorityMap[priority] || priority
}

// 添加快速回复
const addQuickReply = () => {
  quickReplies.value.push({
    id: Date.now(),
    title: '',
    content: ''
  })
}

// 删除快速回复
const deleteQuickReply = (index) => {
  quickReplies.value.splice(index, 1)
}

// 搜索知识库
const searchKnowledge = () => {
  // 知识库搜索逻辑
}

// 切换知识库分类
const toggleCategory = (categoryId) => {
  const category = knowledgeCategories.value.find(c => c.id === categoryId)
  if (category) {
    category.expanded = !category.expanded
  }
}

// 使用知识库条目
const useKnowledgeItem = (item) => {
  messageInput.value = item.content
}

// 辅助函数
const getStatusText = (status) => {
  const statusMap = {
    waiting: '等待中',
    active: '进行中',
    resolved: '已解决',
    transferred: '已转接'
  }
  return statusMap[status] || status
}

const formatTime = (dateString) => {
  const date = new Date(dateString)
  const now = new Date()
  const diff = now - date

  if (diff < 60000) return '刚刚'
  if (diff < 3600000) return Math.floor(diff / 60000) + '分钟前'
  if (diff < 86400000) return Math.floor(diff / 3600000) + '小时前'

  return date.toLocaleDateString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const formatDate = (dateString) => {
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
.customer-service-management {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: #f5f5f5;
}

/* 顶部状态栏 */
.service-header {
  background: white;
  padding: 15px 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  z-index: 10;
}

.status-panel {
  display: flex;
  gap: 30px;
  align-items: center;
}

.status-item {
  display: flex;
  align-items: center;
  gap: 10px;
}

.status-icon {
  font-size: 20px;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: #f0f0f0;
}

.status-icon.online {
  background: #e8f5e8;
}

.status-info {
  display: flex;
  flex-direction: column;
}

.status-number {
  font-size: 18px;
  font-weight: bold;
  color: #333;
  line-height: 1;
}

.status-label {
  font-size: 12px;
  color: #666;
  margin-top: 2px;
}

.status-select {
  padding: 4px 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 12px;
}

.header-actions {
  display: flex;
  gap: 10px;
}

.action-btn {
  padding: 8px 12px;
  background: #007bff;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
}

.action-btn:hover {
  background: #0056b3;
}

/* 主工作区 */
.service-workspace {
  display: flex;
  flex: 1;
  overflow: hidden;
}

/* 左侧会话列表 */
.chat-list-panel {
  width: 320px;
  background: white;
  border-right: 1px solid #e0e0e0;
  display: flex;
  flex-direction: column;
}

.panel-header {
  padding: 15px 20px;
  border-bottom: 1px solid #e0e0e0;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.panel-header h3 {
  margin: 0;
  font-size: 16px;
  color: #333;
}

.filter-select {
  padding: 4px 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 12px;
}

.chat-search {
  padding: 15px 20px;
  border-bottom: 1px solid #e0e0e0;
}

.search-input {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 20px;
  font-size: 14px;
}

.chat-list {
  flex: 1;
  overflow-y: auto;
}

.chat-item {
  display: flex;
  padding: 15px 20px;
  border-bottom: 1px solid #f0f0f0;
  cursor: pointer;
  transition: background-color 0.2s;
}

.chat-item:hover {
  background: #f8f9fa;
}

.chat-item.active {
  background: #e3f2fd;
  border-right: 3px solid #007bff;
}

.chat-item.unread {
  background: #fff3cd;
}

.chat-item.priority {
  border-left: 3px solid #dc3545;
}

.chat-avatar {
  position: relative;
  margin-right: 12px;
}

.chat-avatar img {
  width: 45px;
  height: 45px;
  border-radius: 50%;
  object-fit: cover;
}

.online-indicator {
  position: absolute;
  bottom: 2px;
  right: 2px;
  width: 12px;
  height: 12px;
  background: #28a745;
  border-radius: 50%;
  border: 2px solid white;
}

.chat-info {
  flex: 1;
  min-width: 0;
}

.chat-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 5px;
}

.user-name {
  font-weight: 500;
  color: #333;
  font-size: 14px;
}

.chat-time {
  font-size: 12px;
  color: #666;
}

.chat-preview {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 5px;
}

.last-message {
  flex: 1;
  font-size: 13px;
  color: #666;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  margin-right: 8px;
}

.chat-badges {
  display: flex;
  gap: 5px;
  align-items: center;
}

.unread-badge {
  background: #dc3545;
  color: white;
  font-size: 10px;
  padding: 2px 6px;
  border-radius: 10px;
  min-width: 16px;
  text-align: center;
}

.priority-badge {
  background: #ffc107;
  color: #333;
  font-size: 10px;
  padding: 2px 6px;
  border-radius: 10px;
}

.attachment-badge {
  font-size: 12px;
}

.chat-status {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.status-text {
  font-size: 11px;
  padding: 2px 6px;
  border-radius: 10px;
}

.status-text.waiting {
  background: #fff3cd;
  color: #856404;
}

.status-text.active {
  background: #d4edda;
  color: #155724;
}

.status-text.resolved {
  background: #d1ecf1;
  color: #0c5460;
}

.status-text.transferred {
  background: #f8d7da;
  color: #721c24;
}

.assigned-to {
  font-size: 10px;
  color: #666;
}

/* 中间聊天界面 */
.chat-interface {
  flex: 1;
  display: flex;
  flex-direction: column;
  background: white;
}

.chat-header {
  padding: 15px 20px;
  border-bottom: 1px solid #e0e0e0;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-avatar {
  width: 45px;
  height: 45px;
  border-radius: 50%;
  object-fit: cover;
}

.user-details {
  display: flex;
  flex-direction: column;
}

.user-name {
  font-weight: 500;
  color: #333;
  font-size: 16px;
}

.user-status {
  display: flex;
  gap: 10px;
  align-items: center;
  margin-top: 2px;
}

.member-level {
  font-size: 12px;
  background: #ffd700;
  color: #333;
  padding: 2px 6px;
  border-radius: 10px;
}

.online-status {
  font-size: 12px;
  color: #666;
}

.online-status.online {
  color: #28a745;
}

.chat-actions {
  display: flex;
  gap: 10px;
}

.chat-action-btn {
  padding: 6px 12px;
  background: #f8f9fa;
  border: 1px solid #ddd;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
  color: #333;
}

.chat-action-btn:hover {
  background: #e9ecef;
}

/* 消息列表 */
.message-list {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  background: #f8f9fa;
}

.message-item {
  margin-bottom: 20px;
}

.user-message {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}

.service-message {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  flex-direction: row-reverse;
}

.message-avatar {
  width: 35px;
  height: 35px;
  border-radius: 50%;
  overflow: hidden;
}

.message-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.message-content {
  max-width: 70%;
  display: flex;
  flex-direction: column;
}

.service-message .message-content {
  align-items: flex-end;
}

.message-bubble {
  padding: 12px 16px;
  border-radius: 18px;
  word-wrap: break-word;
}

.user-message .message-bubble {
  background: white;
  color: #333;
  border-bottom-left-radius: 6px;
}

.service-message .message-bubble {
  background: #007bff;
  color: white;
  border-bottom-right-radius: 6px;
}

.text-content {
  line-height: 1.4;
}

.image-content img {
  max-width: 200px;
  max-height: 200px;
  border-radius: 8px;
  cursor: pointer;
}

.file-content {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 8px;
}

.file-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.file-icon {
  font-size: 20px;
}

.file-name {
  font-weight: 500;
}

.file-size {
  font-size: 12px;
  opacity: 0.8;
}

.message-time {
  font-size: 11px;
  color: #999;
  margin-top: 4px;
}

.message-status {
  font-size: 11px;
  color: #999;
  margin-top: 2px;
}

.system-message {
  text-align: center;
  margin: 10px 0;
}

.system-content {
  display: inline-block;
  background: #e9ecef;
  color: #666;
  padding: 6px 12px;
  border-radius: 12px;
  font-size: 12px;
}

.system-time {
  font-size: 10px;
  color: #999;
  margin-top: 4px;
}

/* 输入区域 */
.message-input-area {
  border-top: 1px solid #e0e0e0;
  background: white;
  position: relative;
}

.input-toolbar {
  padding: 10px 20px;
  border-bottom: 1px solid #e0e0e0;
  display: flex;
  gap: 10px;
}

.toolbar-btn {
  background: none;
  border: none;
  font-size: 18px;
  cursor: pointer;
  padding: 5px;
  border-radius: 4px;
}

.toolbar-btn:hover {
  background: #f8f9fa;
}

.input-container {
  padding: 15px 20px;
  display: flex;
  gap: 10px;
  align-items: flex-end;
}

.message-textarea {
  flex: 1;
  border: 1px solid #ddd;
  border-radius: 8px;
  padding: 10px 12px;
  font-family: inherit;
  font-size: 14px;
  resize: none;
  outline: none;
}

.message-textarea:focus {
  border-color: #007bff;
}

.send-btn {
  padding: 10px 20px;
  background: #007bff;
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
}

.send-btn:hover {
  background: #0056b3;
}

.send-btn:disabled {
  background: #ccc;
  cursor: not-allowed;
}

/* 快速回复面板 */
.quick-reply-panel {
  position: absolute;
  bottom: 100%;
  left: 20px;
  right: 20px;
  background: white;
  border: 1px solid #ddd;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  max-height: 200px;
  overflow-y: auto;
}

.quick-reply-header {
  padding: 10px 15px;
  border-bottom: 1px solid #e0e0e0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 500;
}

.quick-reply-list {
  max-height: 150px;
  overflow-y: auto;
}

.quick-reply-item {
  padding: 10px 15px;
  border-bottom: 1px solid #f0f0f0;
  cursor: pointer;
}

.quick-reply-item:hover {
  background: #f8f9fa;
}

.reply-title {
  font-weight: 500;
  color: #333;
  margin-bottom: 2px;
}

.reply-content {
  font-size: 12px;
  color: #666;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* 右侧信息面板 */
.info-panel {
  width: 300px;
  background: white;
  border-left: 1px solid #e0e0e0;
  display: flex;
  flex-direction: column;
}

.panel-tabs {
  display: flex;
  border-bottom: 1px solid #e0e0e0;
}

.tab-btn {
  flex: 1;
  padding: 12px 8px;
  background: none;
  border: none;
  cursor: pointer;
  font-size: 12px;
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

.tab-content {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
}

/* 用户信息面板 */
.info-section {
  margin-bottom: 20px;
}

.info-section h4 {
  margin: 0 0 10px 0;
  font-size: 14px;
  color: #333;
  border-bottom: 1px solid #e0e0e0;
  padding-bottom: 5px;
}

.info-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 8px;
}

.info-item {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
}

.info-item label {
  color: #666;
  min-width: 60px;
}

.info-item span {
  color: #333;
  text-align: right;
}

.recent-orders {
  max-height: 150px;
  overflow-y: auto;
}

.order-item {
  padding: 8px;
  background: #f8f9fa;
  border-radius: 4px;
  margin-bottom: 8px;
  font-size: 11px;
}

.order-number {
  font-weight: 500;
  color: #333;
}

.order-amount {
  color: #dc3545;
  font-weight: 500;
}

.order-status, .order-time {
  color: #666;
}

/* 知识库面板 */
.knowledge-search {
  margin-bottom: 15px;
}

.knowledge-categories {
  max-height: 400px;
  overflow-y: auto;
}

.knowledge-category {
  margin-bottom: 10px;
}

.category-title {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 12px;
  background: #f8f9fa;
  border-radius: 4px;
  cursor: pointer;
  font-size: 13px;
  font-weight: 500;
}

.category-title:hover {
  background: #e9ecef;
}

.toggle-icon {
  font-weight: bold;
}

.category-items {
  margin-top: 5px;
}

.knowledge-item {
  padding: 8px 12px;
  border-left: 3px solid #007bff;
  background: white;
  margin-bottom: 5px;
  cursor: pointer;
  border-radius: 0 4px 4px 0;
}

.knowledge-item:hover {
  background: #f8f9fa;
}

.item-title {
  font-size: 12px;
  font-weight: 500;
  color: #333;
  margin-bottom: 2px;
}

.item-preview {
  font-size: 11px;
  color: #666;
}

/* 历史记录面板 */
.history-stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
  margin-bottom: 20px;
}

.stat-item {
  text-align: center;
  padding: 10px;
  background: #f8f9fa;
  border-radius: 4px;
}

.stat-number {
  font-size: 16px;
  font-weight: bold;
  color: #333;
}

.stat-label {
  font-size: 10px;
  color: #666;
  margin-top: 2px;
}

.history-timeline {
  max-height: 300px;
  overflow-y: auto;
}

.history-session {
  padding: 12px;
  border-left: 3px solid #007bff;
  background: white;
  margin-bottom: 10px;
  border-radius: 0 4px 4px 0;
}

.session-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 5px;
}

.session-date {
  font-size: 12px;
  font-weight: 500;
  color: #333;
}

.session-duration {
  font-size: 11px;
  color: #666;
}

.session-summary {
  font-size: 12px;
  color: #333;
  margin-bottom: 3px;
}

.session-result {
  font-size: 11px;
  color: #28a745;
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
  border-bottom: 1px solid #e0e0e0;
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
  border-top: 1px solid #e0e0e0;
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

/* 快速回复管理 */
.quick-reply-manager {
  max-height: 400px;
  overflow-y: auto;
}

.manager-actions {
  margin-bottom: 15px;
}

.add-btn {
  padding: 8px 12px;
  background: #28a745;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.add-btn:hover {
  background: #218838;
}

.reply-edit-item {
  display: flex;
  gap: 10px;
  margin-bottom: 15px;
  padding: 15px;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
}

.reply-edit-content {
  flex: 1;
}

.title-input {
  width: 100%;
  padding: 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
  margin-bottom: 8px;
}

.content-textarea {
  width: 100%;
  padding: 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
  rows: 3;
  resize: vertical;
}

.reply-edit-actions {
  display: flex;
  align-items: center;
}

.delete-btn {
  background: #dc3545;
  color: white;
  border: none;
  padding: 8px;
  border-radius: 4px;
  cursor: pointer;
}

.delete-btn:hover {
  background: #c82333;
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

/* 用户资料详情 */
.user-profile-detail {
  display: flex;
  gap: 20px;
  align-items: flex-start;
}

.profile-avatar {
  flex-shrink: 0;
}

.profile-avatar img {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  object-fit: cover;
}

.profile-info {
  flex: 1;
}

.profile-info .info-grid {
  grid-template-columns: repeat(2, 1fr);
  gap: 15px;
}

/* 转接表单 */
.transfer-form .form-group {
  margin-bottom: 15px;
}

.transfer-form label {
  display: block;
  margin-bottom: 5px;
  font-weight: 500;
  color: #333;
}

.transfer-select {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
}

.transfer-textarea {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  rows: 3;
  resize: vertical;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .info-panel {
    width: 250px;
  }

  .chat-list-panel {
    width: 280px;
  }
}

@media (max-width: 768px) {
  .service-header {
    padding: 10px 15px;
  }

  .status-panel {
    gap: 15px;
  }

  .status-number {
    font-size: 16px;
  }

  .header-actions {
    display: none;
  }

  .service-workspace {
    flex-direction: column;
  }

  .chat-list-panel {
    width: 100%;
    height: 40vh;
  }

  .info-panel {
    width: 100%;
    height: 30vh;
  }

  .chat-interface {
    height: 60vh;
  }

  .modal-content {
    width: 95%;
    margin: 10px;
  }

  .profile-info .info-grid {
    grid-template-columns: 1fr;
  }
}
</style>