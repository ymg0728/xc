<template>
  <div class="customer-service-management">
    <!-- 页面标题和操作栏 -->
    <div class="page-header">
      <div class="header-content">
        <div class="header-left">
          <h1>🎧 客服工单管理系统</h1>
          <p>统一管理微信小程序客服对话、工单处理和服务质量监控</p>
        </div>
        <div class="header-actions">
          <el-button type="primary" @click="syncWithFrontend" :loading="syncing">
            <el-icon><Refresh /></el-icon>
            同步前台客服数据
          </el-button>
          <el-button @click="exportServiceData" :loading="exporting">
            <el-icon><Download /></el-icon>
            导出服务数据
          </el-button>
          <el-button @click="createTicket">
            <el-icon><Plus /></el-icon>
            创建工单
          </el-button>
        </div>
      </div>
    </div>

    <!-- 实时服务状态监控 -->
    <div class="service-status-section">
      <el-row :gutter="20">
        <el-col :span="6">
          <el-card class="status-card">
            <div class="status-content">
              <div class="status-icon online">👥</div>
              <div class="status-info">
                <div class="status-number">{{ serviceStats.onlineAgents }}</div>
                <div class="status-label">在线客服</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="status-card">
            <div class="status-content">
              <div class="status-icon pending">⏳</div>
              <div class="status-info">
                <div class="status-number">{{ serviceStats.pendingTickets }}</div>
                <div class="status-label">待处理工单</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="status-card">
            <div class="status-content">
              <div class="status-icon satisfaction">⭐</div>
              <div class="status-info">
                <div class="status-number">{{ serviceStats.avgSatisfaction }}</div>
                <div class="status-label">平均满意度</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="status-card">
            <div class="status-content">
              <div class="status-icon response">⚡</div>
              <div class="status-info">
                <div class="status-number">{{ serviceStats.avgResponseTime }}</div>
                <div class="status-label">平均响应时间</div>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 前台客服预览 -->
    <div class="frontend-preview-section">
      <el-card>
        <template #header>
          <div class="preview-header">
            <span>📱 小程序客服对话实时预览</span>
            <el-switch
              v-model="showPreview"
              active-text="显示预览"
              inactive-text="隐藏预览"
            />
          </div>
        </template>
        <div v-show="showPreview" class="chat-preview">
          <div class="mini-program-chat">
            <div class="chat-header">
              <div class="chat-title">
                <el-icon><Service /></el-icon>
                <span>在线客服</span>
              </div>
              <div class="chat-status">
                <span class="status-dot online"></span>
                <span>客服在线</span>
              </div>
            </div>
            <div class="chat-messages">
              <div v-for="message in previewMessages.slice(-4)" :key="message.id"
                   class="message-item" :class="message.sender">
                <div class="message-avatar">
                  <img :src="message.avatar" :alt="message.senderName" />
                </div>
                <div class="message-content">
                  <div class="message-info">
                    <span class="sender-name">{{ message.senderName }}</span>
                    <span class="message-time">{{ formatTime(message.timestamp) }}</span>
                  </div>
                  <div class="message-text">{{ message.content }}</div>
                </div>
              </div>
            </div>
            <div class="chat-input-preview">
              <span class="input-placeholder">请输入消息...</span>
              <div class="input-actions">
                <el-icon><Picture /></el-icon>
                <el-icon><Microphone /></el-icon>
              </div>
            </div>
          </div>
        </div>
      </el-card>
    </div>

    <!-- 搜索和筛选 -->
    <div class="search-section">
      <el-card>
        <div class="search-form">
          <el-row :gutter="20">
            <el-col :span="6">
              <el-input
                v-model="searchParams.keyword"
                placeholder="搜索工单号、用户昵称、问题描述..."
                clearable
                @input="handleSearch"
              >
                <template #prefix>
                  <el-icon><Search /></el-icon>
                </template>
              </el-input>
            </el-col>
            <el-col :span="4">
              <el-select v-model="searchParams.status" placeholder="工单状态" clearable>
                <el-option label="全部状态" value="" />
                <el-option label="待分配" value="pending" />
                <el-option label="处理中" value="processing" />
                <el-option label="等待用户回复" value="waiting_user" />
                <el-option label="已解决" value="resolved" />
                <el-option label="已关闭" value="closed" />
              </el-select>
            </el-col>
            <el-col :span="4">
              <el-select v-model="searchParams.priority" placeholder="优先级" clearable>
                <el-option label="全部优先级" value="" />
                <el-option label="紧急" value="urgent" />
                <el-option label="高" value="high" />
                <el-option label="中" value="medium" />
                <el-option label="低" value="low" />
              </el-select>
            </el-col>
            <el-col :span="4">
              <el-select v-model="searchParams.category" placeholder="问题分类" clearable>
                <el-option label="全部分类" value="" />
                <el-option label="商品咨询" value="product" />
                <el-option label="订单问题" value="order" />
                <el-option label="支付问题" value="payment" />
                <el-option label="账户问题" value="account" />
                <el-option label="技术故障" value="technical" />
                <el-option label="投诉建议" value="complaint" />
              </el-select>
            </el-col>
            <el-col :span="6">
              <el-date-picker
                v-model="searchParams.dateRange"
                type="datetimerange"
                range-separator="至"
                start-placeholder="开始时间"
                end-placeholder="结束时间"
                format="YYYY-MM-DD HH:mm"
                value-format="YYYY-MM-DD HH:mm"
                @change="handleSearch"
              />
            </el-col>
          </el-row>
          <div class="search-actions">
            <el-button type="primary" @click="handleSearch">
              <el-icon><Search /></el-icon>
              搜索
            </el-button>
            <el-button @click="resetSearch">
              <el-icon><Refresh /></el-icon>
              重置
            </el-button>
          </div>
        </div>
      </el-card>
    </div>

    <!-- 工单列表 -->
    <div class="tickets-section">
      <el-card>
        <template #header>
          <div class="list-header">
            <span>工单列表 ({{ totalCount }})</span>
            <div class="list-actions">
              <el-button-group>
                <el-button
                  :type="viewMode === 'table' ? 'primary' : 'default'"
                  @click="viewMode = 'table'"
                >
                  <el-icon><List /></el-icon>
                  表格视图
                </el-button>
                <el-button
                  :type="viewMode === 'cards' ? 'primary' : 'default'"
                  @click="viewMode = 'cards'"
                >
                  <el-icon><Grid /></el-icon>
                  卡片视图
                </el-button>
              </el-button-group>
            </div>
          </div>
        </template>

        <!-- 表格视图 -->
        <div v-if="viewMode === 'table'">
          <el-table
            v-loading="loading"
            :data="tickets"
            @selection-change="handleSelectionChange"
            stripe
            style="width: 100%"
          >
            <el-table-column type="selection" width="55" />

            <el-table-column label="工单信息" min-width="300">
              <template #default="{ row }">
                <div class="ticket-info-cell">
                  <div class="ticket-id"># {{ row.ticketId }}</div>
                  <div class="ticket-title">{{ row.title }}</div>
                  <div class="ticket-user">
                    <img :src="row.user.avatar" :alt="row.user.nickname" class="user-avatar-small" />
                    <span>{{ row.user.nickname }}</span>
                  </div>
                </div>
              </template>
            </el-table-column>

            <el-table-column label="问题分类" width="120">
              <template #default="{ row }">
                <el-tag :type="getCategoryType(row.category)">
                  {{ getCategoryText(row.category) }}
                </el-tag>
              </template>
            </el-table-column>

            <el-table-column label="优先级" width="100">
              <template #default="{ row }">
                <el-tag :type="getPriorityType(row.priority)">
                  {{ getPriorityText(row.priority) }}
                </el-tag>
              </template>
            </el-table-column>

            <el-table-column label="状态" width="120">
              <template #default="{ row }">
                <el-tag :type="getStatusType(row.status)">
                  {{ getStatusText(row.status) }}
                </el-tag>
              </template>
            </el-table-column>

            <el-table-column label="负责客服" width="120">
              <template #default="{ row }">
                <div v-if="row.assignedAgent" class="agent-info">
                  <img :src="row.assignedAgent.avatar" :alt="row.assignedAgent.name" class="agent-avatar-small" />
                  <span>{{ row.assignedAgent.name }}</span>
                </div>
                <span v-else class="unassigned">未分配</span>
              </template>
            </el-table-column>

            <el-table-column label="满意度" width="100">
              <template #default="{ row }">
                <div v-if="row.satisfaction" class="satisfaction-rating">
                  <el-rate v-model="row.satisfaction" disabled size="small" />
                </div>
                <span v-else class="no-rating">未评价</span>
              </template>
            </el-table-column>

            <el-table-column label="创建时间" width="160">
              <template #default="{ row }">
                {{ formatDateTime(row.createdAt) }}
              </template>
            </el-table-column>

            <el-table-column label="操作" width="200" fixed="right">
              <template #default="{ row }">
                <div class="action-buttons">
                  <el-button size="small" @click="viewTicket(row)">
                    <el-icon><View /></el-icon>
                    查看
                  </el-button>
                  <el-button size="small" type="primary" @click="handleTicket(row)">
                    <el-icon><Edit /></el-icon>
                    处理
                  </el-button>
                  <el-dropdown @command="handleAction">
                    <el-button size="small">
                      更多<el-icon class="el-icon--right"><arrow-down /></el-icon>
                    </el-button>
                    <template #dropdown>
                      <el-dropdown-menu>
                        <el-dropdown-item :command="`assign_${row.id}`">
                          <el-icon><User /></el-icon>分配客服
                        </el-dropdown-item>
                        <el-dropdown-item :command="`priority_${row.id}`">
                          <el-icon><Flag /></el-icon>调整优先级
                        </el-dropdown-item>
                        <el-dropdown-item :command="`transfer_${row.id}`">
                          <el-icon><Switch /></el-icon>转移工单
                        </el-dropdown-item>
                        <el-dropdown-item :command="`close_${row.id}`" class="danger">
                          <el-icon><Close /></el-icon>关闭工单
                        </el-dropdown-item>
                      </el-dropdown-menu>
                    </template>
                  </el-dropdown>
                </div>
              </template>
            </el-table-column>
          </el-table>
        </div>

        <!-- 卡片视图 -->
        <div v-else class="cards-view">
          <div v-loading="loading" class="tickets-grid">
            <div
              v-for="ticket in tickets"
              :key="ticket.id"
              class="ticket-card"
              @click="viewTicket(ticket)"
            >
              <div class="card-header">
                <div class="ticket-id-header"># {{ ticket.ticketId }}</div>
                <el-tag :type="getStatusType(ticket.status)" size="small">
                  {{ getStatusText(ticket.status) }}
                </el-tag>
              </div>

              <div class="card-content">
                <div class="ticket-title-card">{{ ticket.title }}</div>
                <div class="ticket-description">{{ ticket.description }}</div>

                <div class="ticket-meta">
                  <div class="meta-item">
                    <span class="meta-label">分类:</span>
                    <el-tag :type="getCategoryType(ticket.category)" size="small">
                      {{ getCategoryText(ticket.category) }}
                    </el-tag>
                  </div>
                  <div class="meta-item">
                    <span class="meta-label">优先级:</span>
                    <el-tag :type="getPriorityType(ticket.priority)" size="small">
                      {{ getPriorityText(ticket.priority) }}
                    </el-tag>
                  </div>
                </div>

                <div class="user-agent-info">
                  <div class="user-info">
                    <img :src="ticket.user.avatar" :alt="ticket.user.nickname" class="user-avatar" />
                    <span>{{ ticket.user.nickname }}</span>
                  </div>
                  <div v-if="ticket.assignedAgent" class="agent-info">
                    <img :src="ticket.assignedAgent.avatar" :alt="ticket.assignedAgent.name" class="agent-avatar" />
                    <span>{{ ticket.assignedAgent.name }}</span>
                  </div>
                  <div v-else class="unassigned">未分配客服</div>
                </div>
              </div>

              <div class="card-footer">
                <div class="time-info">{{ formatDateTime(ticket.createdAt) }}</div>
                <div class="action-buttons-card">
                  <el-button size="small" @click.stop="handleTicket(ticket)">处理</el-button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 分页 -->
        <div class="pagination-wrapper">
          <el-pagination
            v-model:current-page="currentPage"
            v-model:page-size="pageSize"
            :total="totalCount"
            :page-sizes="[10, 20, 50, 100]"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
          />
        </div>
      </el-card>
    </div>

    <!-- 工单详情对话框 -->
    <el-dialog
      v-model="showTicketDialog"
      title="工单详情"
      width="1000px"
      @close="closeTicketDialog"
    >
      <div v-if="selectedTicket" class="ticket-detail">
        <div class="ticket-detail-content">
          <div class="chat-container">
            <div class="chat-messages-detail">
              <div v-for="message in selectedTicket.messages" :key="message.id"
                   class="message-detail" :class="message.sender">
                <div class="message-avatar-detail">
                  <img :src="message.avatar" :alt="message.senderName" />
                </div>
                <div class="message-content-detail">
                  <div class="message-header">
                    <span class="sender-name">{{ message.senderName }}</span>
                    <span class="message-time">{{ formatDateTime(message.timestamp) }}</span>
                  </div>
                  <div class="message-body">{{ message.content }}</div>
                  <div v-if="message.images?.length" class="message-images">
                    <img v-for="image in message.images" :key="image" :src="image" class="message-image" />
                  </div>
                </div>
              </div>
            </div>

            <div class="reply-area">
              <el-input
                v-model="replyContent"
                type="textarea"
                :rows="3"
                placeholder="输入回复内容..."
              />
              <div class="reply-actions">
                <el-button @click="quickReply('感谢您的反馈，我们会尽快处理')">快速回复</el-button>
                <el-button type="primary" @click="sendReply">发送回复</el-button>
              </div>
            </div>
          </div>

          <div class="ticket-info-panel">
            <div class="info-section">
              <h4>工单信息</h4>
              <div class="info-item">
                <span class="label">工单号:</span>
                <span class="value"># {{ selectedTicket.ticketId }}</span>
              </div>
              <div class="info-item">
                <span class="label">标题:</span>
                <span class="value">{{ selectedTicket.title }}</span>
              </div>
              <div class="info-item">
                <span class="label">分类:</span>
                <el-tag :type="getCategoryType(selectedTicket.category)">
                  {{ getCategoryText(selectedTicket.category) }}
                </el-tag>
              </div>
              <div class="info-item">
                <span class="label">优先级:</span>
                <el-tag :type="getPriorityType(selectedTicket.priority)">
                  {{ getPriorityText(selectedTicket.priority) }}
                </el-tag>
              </div>
              <div class="info-item">
                <span class="label">状态:</span>
                <el-tag :type="getStatusType(selectedTicket.status)">
                  {{ getStatusText(selectedTicket.status) }}
                </el-tag>
              </div>
            </div>

            <div class="info-section">
              <h4>用户信息</h4>
              <div class="user-detail">
                <img :src="selectedTicket.user.avatar" :alt="selectedTicket.user.nickname" class="user-avatar-large" />
                <div class="user-details">
                  <div class="user-name">{{ selectedTicket.user.nickname }}</div>
                  <div class="user-id">ID: {{ selectedTicket.user.id }}</div>
                  <div class="user-member">{{ selectedTicket.user.memberLevel || '普通用户' }}</div>
                </div>
              </div>
            </div>

            <div class="info-section">
              <h4>处理操作</h4>
              <div class="action-section">
                <el-button @click="assignAgent" type="primary" size="small">分配客服</el-button>
                <el-button @click="changePriority" size="small">调整优先级</el-button>
                <el-button @click="changeStatus" size="small">变更状态</el-button>
                <el-button @click="addNote" size="small">添加备注</el-button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Refresh, Download, Plus, Search, List, Grid, View, Edit, ArrowDown,
  User, Flag, Switch, Close, Service, Picture, Microphone
} from '@element-plus/icons-vue'

const router = useRouter()

// 响应式数据
const loading = ref(false)
const syncing = ref(false)
const exporting = ref(false)
const tickets = ref([])
const selectedTickets = ref([])
const viewMode = ref('table')
const currentPage = ref(1)
const pageSize = ref(20)
const totalCount = ref(0)
const showPreview = ref(true)
const showTicketDialog = ref(false)
const selectedTicket = ref(null)
const replyContent = ref('')

// 服务统计数据
const serviceStats = ref({
  onlineAgents: 8,
  pendingTickets: 23,
  avgSatisfaction: 4.6,
  avgResponseTime: '3分钟'
})

// 搜索参数
const searchParams = reactive({
  keyword: '',
  status: '',
  priority: '',
  category: '',
  dateRange: []
})

// 预览消息数据
const previewMessages = ref([
  {
    id: 1,
    sender: 'user',
    senderName: '张小明',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=40&h=40&fit=crop&crop=face',
    content: '你好，我的订单什么时候能发货？',
    timestamp: new Date(Date.now() - 5 * 60 * 1000).toISOString()
  },
  {
    id: 2,
    sender: 'agent',
    senderName: '客服小美',
    avatar: 'https://images.unsplash.com/photo-1494790108755-2616b60ef77d?w=40&h=40&fit=crop&crop=face',
    content: '您好！我来为您查询订单状态，请稍等片刻。',
    timestamp: new Date(Date.now() - 4 * 60 * 1000).toISOString()
  },
  {
    id: 3,
    sender: 'agent',
    senderName: '客服小美',
    avatar: 'https://images.unsplash.com/photo-1494790108755-2616b60ef77d?w=40&h=40&fit=crop&crop=face',
    content: '您的订单已在仓库完成打包，预计今天下午发出，请留意物流信息。',
    timestamp: new Date(Date.now() - 3 * 60 * 1000).toISOString()
  },
  {
    id: 4,
    sender: 'user',
    senderName: '张小明',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=40&h=40&fit=crop&crop=face',
    content: '太好了，谢谢！',
    timestamp: new Date(Date.now() - 2 * 60 * 1000).toISOString()
  }
])

// 模拟工单数据
const mockTickets = ref([
  {
    id: 'T001',
    ticketId: 'CS2024032501',
    title: '订单发货询问',
    description: '用户询问订单#ORD-20240325-001的发货状态',
    status: 'processing',
    priority: 'medium',
    category: 'order',
    user: {
      id: 'U001',
      nickname: '张小明',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=60&h=60&fit=crop&crop=face',
      memberLevel: 'VIP会员'
    },
    assignedAgent: {
      id: 'A001',
      name: '客服小美',
      avatar: 'https://images.unsplash.com/photo-1494790108755-2616b60ef77d?w=60&h=60&fit=crop&crop=face'
    },
    satisfaction: 5,
    createdAt: '2024-03-25 14:30:00',
    updatedAt: '2024-03-25 15:45:00',
    messages: [
      {
        id: 1,
        sender: 'user',
        senderName: '张小明',
        avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=40&h=40&fit=crop&crop=face',
        content: '你好，我的订单什么时候能发货？订单号是ORD-20240325-001',
        timestamp: '2024-03-25 14:30:00'
      },
      {
        id: 2,
        sender: 'agent',
        senderName: '客服小美',
        avatar: 'https://images.unsplash.com/photo-1494790108755-2616b60ef77d?w=40&h=40&fit=crop&crop=face',
        content: '您好！我来为您查询订单状态，请稍等片刻。',
        timestamp: '2024-03-25 14:31:00'
      },
      {
        id: 3,
        sender: 'agent',
        senderName: '客服小美',
        avatar: 'https://images.unsplash.com/photo-1494790108755-2616b60ef77d?w=40&h=40&fit=crop&crop=face',
        content: '您的订单已在仓库完成打包，预计今天下午发出，请留意物流信息。',
        timestamp: '2024-03-25 14:33:00'
      }
    ]
  },
  {
    id: 'T002',
    ticketId: 'CS2024032502',
    title: '支付失败退款申请',
    description: '用户支付时遇到扣款成功但订单未生成的问题，申请退款',
    status: 'pending',
    priority: 'high',
    category: 'payment',
    user: {
      id: 'U002',
      nickname: '李小华',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=60&h=60&fit=crop&crop=face',
      memberLevel: '普通用户'
    },
    assignedAgent: null,
    satisfaction: null,
    createdAt: '2024-03-25 16:20:00',
    updatedAt: '2024-03-25 16:20:00',
    messages: [
      {
        id: 1,
        sender: 'user',
        senderName: '李小华',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=40&h=40&fit=crop&crop=face',
        content: '我刚才支付了199元买手机，钱扣了但是订单没有生成，怎么办？',
        timestamp: '2024-03-25 16:20:00'
      }
    ]
  },
  {
    id: 'T003',
    ticketId: 'CS2024032503',
    title: '账户余额充值问题',
    description: '用户反映充值100元后余额未到账',
    status: 'resolved',
    priority: 'medium',
    category: 'account',
    user: {
      id: 'U003',
      nickname: '王大锤',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=60&h=60&fit=crop&crop=face',
      memberLevel: '黄金会员'
    },
    assignedAgent: {
      id: 'A002',
      name: '客服小强',
      avatar: 'https://images.unsplash.com/photo-1519345182560-3f2917c472ef?w=60&h=60&fit=crop&crop=face'
    },
    satisfaction: 4,
    createdAt: '2024-03-25 09:15:00',
    updatedAt: '2024-03-25 11:30:00',
    messages: [
      {
        id: 1,
        sender: 'user',
        senderName: '王大锤',
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=40&h=40&fit=crop&crop=face',
        content: '我充值了100元，但是余额还是0，这是怎么回事？',
        timestamp: '2024-03-25 09:15:00'
      },
      {
        id: 2,
        sender: 'agent',
        senderName: '客服小强',
        avatar: 'https://images.unsplash.com/photo-1519345182560-3f2917c472ef?w=40&h=40&fit=crop&crop=face',
        content: '您好，我来为您核实充值记录。请提供一下您的支付凭证截图。',
        timestamp: '2024-03-25 09:18:00'
      },
      {
        id: 3,
        sender: 'agent',
        senderName: '客服小强',
        avatar: 'https://images.unsplash.com/photo-1519345182560-3f2917c472ef?w=40&h=40&fit=crop&crop=face',
        content: '您的充值已到账，由于系统延迟导致的问题，给您造成的不便深感抱歉。',
        timestamp: '2024-03-25 11:30:00'
      }
    ]
  }
])

// 方法
const loadTickets = async () => {
  loading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))

    let filteredTickets = [...mockTickets.value]

    // 应用搜索过滤
    if (searchParams.keyword) {
      const keyword = searchParams.keyword.toLowerCase()
      filteredTickets = filteredTickets.filter(ticket =>
        ticket.ticketId.toLowerCase().includes(keyword) ||
        ticket.title.toLowerCase().includes(keyword) ||
        ticket.user.nickname.toLowerCase().includes(keyword)
      )
    }

    if (searchParams.status) {
      filteredTickets = filteredTickets.filter(ticket => ticket.status === searchParams.status)
    }

    if (searchParams.priority) {
      filteredTickets = filteredTickets.filter(ticket => ticket.priority === searchParams.priority)
    }

    if (searchParams.category) {
      filteredTickets = filteredTickets.filter(ticket => ticket.category === searchParams.category)
    }

    const startIndex = (currentPage.value - 1) * pageSize.value
    const endIndex = startIndex + pageSize.value

    tickets.value = filteredTickets.slice(startIndex, endIndex)
    totalCount.value = filteredTickets.length

    console.log('📋 工单数据加载完成:', {
      总数: filteredTickets.length,
      当前页: tickets.value.length
    })

  } catch (error) {
    console.error('加载工单失败:', error)
    ElMessage.error('加载工单失败')
  } finally {
    loading.value = false
  }
}

const syncWithFrontend = async () => {
  syncing.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 1000))
    ElMessage.success('前台客服数据同步完成')
    loadTickets()
  } catch (error) {
    ElMessage.error('同步失败')
  } finally {
    syncing.value = false
  }
}

const exportServiceData = async () => {
  exporting.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 1000))
    ElMessage.success('服务数据导出成功')
  } finally {
    exporting.value = false
  }
}

const createTicket = () => {
  // 创建工单的逻辑
  ElMessage.info('创建工单功能开发中...')
}

const handleSearch = () => {
  currentPage.value = 1
  loadTickets()
}

const resetSearch = () => {
  Object.assign(searchParams, {
    keyword: '',
    status: '',
    priority: '',
    category: '',
    dateRange: []
  })
  handleSearch()
}

const handleSelectionChange = (selection) => {
  selectedTickets.value = selection
}

const viewTicket = (ticket) => {
  selectedTicket.value = ticket
  showTicketDialog.value = true
}

const handleTicket = (ticket) => {
  // 处理工单的逻辑
  ElMessage.info(`正在处理工单 #${ticket.ticketId}`)
}

const handleAction = (command) => {
  const [action, ticketId] = command.split('_')
  ElMessage.info(`执行操作: ${action} for ${ticketId}`)
}

const closeTicketDialog = () => {
  showTicketDialog.value = false
  selectedTicket.value = null
  replyContent.value = ''
}

const quickReply = (content) => {
  replyContent.value = content
}

const sendReply = () => {
  if (!replyContent.value.trim()) {
    ElMessage.warning('请输入回复内容')
    return
  }

  // 模拟发送回复
  const newMessage = {
    id: selectedTicket.value.messages.length + 1,
    sender: 'agent',
    senderName: '当前客服',
    avatar: 'https://images.unsplash.com/photo-1494790108755-2616b60ef77d?w=40&h=40&fit=crop&crop=face',
    content: replyContent.value,
    timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19)
  }

  selectedTicket.value.messages.push(newMessage)
  replyContent.value = ''
  ElMessage.success('回复发送成功')
}

const assignAgent = () => {
  ElMessage.info('分配客服功能开发中...')
}

const changePriority = () => {
  ElMessage.info('调整优先级功能开发中...')
}

const changeStatus = () => {
  ElMessage.info('变更状态功能开发中...')
}

const addNote = () => {
  ElMessage.info('添加备注功能开发中...')
}

const handleSizeChange = (size) => {
  pageSize.value = size
  currentPage.value = 1
  loadTickets()
}

const handleCurrentChange = (page) => {
  currentPage.value = page
  loadTickets()
}

// 工具函数
const getStatusType = (status) => {
  const types = {
    'pending': 'warning',
    'processing': 'primary',
    'waiting_user': 'info',
    'resolved': 'success',
    'closed': 'info'
  }
  return types[status] || 'info'
}

const getStatusText = (status) => {
  const texts = {
    'pending': '待分配',
    'processing': '处理中',
    'waiting_user': '等待用户回复',
    'resolved': '已解决',
    'closed': '已关闭'
  }
  return texts[status] || status
}

const getPriorityType = (priority) => {
  const types = {
    'urgent': 'danger',
    'high': 'warning',
    'medium': 'primary',
    'low': 'info'
  }
  return types[priority] || 'info'
}

const getPriorityText = (priority) => {
  const texts = {
    'urgent': '紧急',
    'high': '高',
    'medium': '中',
    'low': '低'
  }
  return texts[priority] || priority
}

const getCategoryType = (category) => {
  const types = {
    'product': 'primary',
    'order': 'success',
    'payment': 'warning',
    'account': 'info',
    'technical': 'danger',
    'complaint': 'warning'
  }
  return types[category] || 'info'
}

const getCategoryText = (category) => {
  const texts = {
    'product': '商品咨询',
    'order': '订单问题',
    'payment': '支付问题',
    'account': '账户问题',
    'technical': '技术故障',
    'complaint': '投诉建议'
  }
  return texts[category] || category
}

const formatTime = (timestamp) => {
  return new Date(timestamp).toLocaleTimeString()
}

const formatDateTime = (dateTimeStr) => {
  return new Date(dateTimeStr).toLocaleString()
}

// 生命周期
onMounted(() => {
  console.log('🚀 客服管理系统初始化...')
  loadTickets()

  setTimeout(() => {
    ElMessage({
      message: '🎧 客服管理系统加载完成，实时同步前台客服对话',
      type: 'success',
      duration: 3000
    })
  }, 1000)
})
</script>

<style scoped>
.customer-service-management {
  padding: 20px;
  background: #f5f5f5;
  min-height: 100vh;
}

.page-header {
  margin-bottom: 20px;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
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

.service-status-section {
  margin-bottom: 20px;
}

.status-card {
  text-align: center;
}

.status-content {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
}

.status-icon {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
}

.status-icon.online { background: rgba(103, 194, 58, 0.1); }
.status-icon.pending { background: rgba(230, 162, 60, 0.1); }
.status-icon.satisfaction { background: rgba(245, 108, 108, 0.1); }
.status-icon.response { background: rgba(64, 158, 255, 0.1); }

.status-info {
  text-align: left;
}

.status-number {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
  line-height: 1;
}

.status-label {
  font-size: 14px;
  color: #606266;
  margin-top: 4px;
}

.frontend-preview-section {
  margin-bottom: 20px;
}

.preview-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.chat-preview {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
  border-radius: 8px;
}

.mini-program-chat {
  width: 350px;
  height: 500px;
  background: white;
  border-radius: 20px;
  overflow: hidden;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
}

.chat-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px;
  background: #4CAF50;
  color: white;
}

.chat-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 500;
}

.chat-status {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #4CAF50;
}

.status-dot.online {
  background: #4CAF50;
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0% { opacity: 1; }
  50% { opacity: 0.5; }
  100% { opacity: 1; }
}

.chat-messages {
  flex: 1;
  padding: 15px;
  overflow-y: auto;
}

.message-item {
  display: flex;
  margin-bottom: 15px;
  align-items: flex-start;
  gap: 10px;
}

.message-item.agent {
  flex-direction: row-reverse;
}

.message-avatar img {
  width: 35px;
  height: 35px;
  border-radius: 50%;
  object-fit: cover;
}

.message-content {
  max-width: 70%;
}

.message-info {
  display: flex;
  justify-content: space-between;
  margin-bottom: 5px;
  font-size: 12px;
  color: #666;
}

.message-item.agent .message-info {
  flex-direction: row-reverse;
}

.sender-name {
  font-weight: 500;
}

.message-text {
  background: #f0f0f0;
  padding: 8px 12px;
  border-radius: 12px;
  font-size: 14px;
  line-height: 1.4;
}

.message-item.agent .message-text {
  background: #4CAF50;
  color: white;
}

.chat-input-preview {
  padding: 15px;
  border-top: 1px solid #eee;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.input-placeholder {
  color: #999;
  font-size: 14px;
}

.input-actions {
  display: flex;
  gap: 15px;
  color: #666;
}

.search-section {
  margin-bottom: 20px;
}

.search-form {
  padding: 20px;
}

.search-actions {
  margin-top: 20px;
  text-align: right;
}

.tickets-section {
  background: white;
}

.list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.ticket-info-cell {
  padding: 5px 0;
}

.ticket-id {
  font-weight: bold;
  color: #409EFF;
  margin-bottom: 5px;
}

.ticket-title {
  font-size: 14px;
  color: #303133;
  margin-bottom: 8px;
}

.ticket-user {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: #606266;
}

.user-avatar-small {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  object-fit: cover;
}

.agent-info {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
}

.agent-avatar-small {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  object-fit: cover;
}

.unassigned {
  color: #C0C4CC;
  font-style: italic;
}

.satisfaction-rating {
  display: flex;
  align-items: center;
}

.no-rating {
  color: #C0C4CC;
  font-size: 12px;
}

.action-buttons {
  display: flex;
  gap: 4px;
  align-items: center;
}

.cards-view {
  padding: 20px 0;
}

.tickets-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 20px;
}

.ticket-card {
  border: 1px solid #EBEEF5;
  border-radius: 8px;
  overflow: hidden;
  background: white;
  transition: all 0.3s;
  cursor: pointer;
}

.ticket-card:hover {
  border-color: #C0C4CC;
  box-shadow: 0 4px 12px rgba(0,0,0,0.15);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px;
  background: #f8f9fa;
  border-bottom: 1px solid #eee;
}

.ticket-id-header {
  font-weight: bold;
  color: #409EFF;
}

.card-content {
  padding: 15px;
}

.ticket-title-card {
  font-size: 16px;
  font-weight: 500;
  color: #303133;
  margin-bottom: 8px;
}

.ticket-description {
  font-size: 14px;
  color: #606266;
  margin-bottom: 15px;
  line-height: 1.4;
}

.ticket-meta {
  display: flex;
  gap: 15px;
  margin-bottom: 15px;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
}

.meta-label {
  color: #909399;
}

.user-agent-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.user-info, .agent-info {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
}

.user-avatar, .agent-avatar {
  width: 25px;
  height: 25px;
  border-radius: 50%;
  object-fit: cover;
}

.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px;
  background: #f8f9fa;
  border-top: 1px solid #eee;
}

.time-info {
  font-size: 12px;
  color: #909399;
}

.pagination-wrapper {
  margin-top: 20px;
  text-align: center;
}

.ticket-detail {
  height: 70vh;
}

.ticket-detail-content {
  display: flex;
  height: 100%;
  gap: 20px;
}

.chat-container {
  flex: 2;
  display: flex;
  flex-direction: column;
  border: 1px solid #eee;
  border-radius: 8px;
  overflow: hidden;
}

.chat-messages-detail {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
  background: #f8f9fa;
}

.message-detail {
  display: flex;
  margin-bottom: 20px;
  align-items: flex-start;
  gap: 12px;
}

.message-detail.agent {
  flex-direction: row-reverse;
}

.message-avatar-detail img {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
}

.message-content-detail {
  max-width: 70%;
}

.message-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
  font-size: 12px;
  color: #666;
}

.message-detail.agent .message-header {
  flex-direction: row-reverse;
}

.message-body {
  background: white;
  padding: 12px 16px;
  border-radius: 12px;
  border: 1px solid #eee;
  font-size: 14px;
  line-height: 1.4;
}

.message-detail.agent .message-body {
  background: #409EFF;
  color: white;
  border-color: #409EFF;
}

.message-images {
  display: flex;
  gap: 8px;
  margin-top: 8px;
}

.message-image {
  width: 60px;
  height: 60px;
  object-fit: cover;
  border-radius: 4px;
  cursor: pointer;
}

.reply-area {
  padding: 20px;
  border-top: 1px solid #eee;
  background: white;
}

.reply-actions {
  margin-top: 10px;
  text-align: right;
}

.ticket-info-panel {
  flex: 1;
  border: 1px solid #eee;
  border-radius: 8px;
  padding: 20px;
  background: #f8f9fa;
}

.info-section {
  margin-bottom: 25px;
}

.info-section h4 {
  margin: 0 0 15px 0;
  color: #303133;
  font-size: 16px;
  border-bottom: 1px solid #eee;
  padding-bottom: 8px;
}

.info-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
  font-size: 14px;
}

.label {
  color: #606266;
  font-weight: 500;
}

.value {
  color: #303133;
}

.user-detail {
  display: flex;
  align-items: center;
  gap: 15px;
}

.user-avatar-large {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  object-fit: cover;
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

.user-id {
  font-size: 12px;
  color: #909399;
  margin-bottom: 4px;
}

.user-member {
  font-size: 12px;
  color: #67C23A;
  font-weight: 500;
}

.action-section {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.danger {
  color: #F56C6C;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .header-content {
    flex-direction: column;
    align-items: stretch;
    gap: 16px;
  }

  .header-actions {
    justify-content: center;
  }

  .mini-program-chat {
    width: 100%;
    max-width: 300px;
  }

  .tickets-grid {
    grid-template-columns: 1fr;
  }

  .ticket-detail-content {
    flex-direction: column;
    height: auto;
  }

  .chat-container {
    height: 400px;
  }
}
</style>