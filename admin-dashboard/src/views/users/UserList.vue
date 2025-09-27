<template>
  <div class="user-management">
    <!-- 页面标题和操作栏 -->
    <div class="page-header">
      <div class="header-content">
        <div class="header-left">
          <h1>👥 微信用户管理系统</h1>
          <p>基于前台个人中心深度分析的全面用户管理功能</p>
        </div>
        <div class="header-actions">
          <el-button type="primary" @click="syncWithFrontend" :loading="syncing">
            <el-icon><Refresh /></el-icon>
            同步前台数据
          </el-button>
          <el-button @click="exportUsers" :loading="exporting">
            <el-icon><Download /></el-icon>
            导出用户({{ selectedUsers.length || totalCount }})
          </el-button>
          <el-button @click="batchOperation" :disabled="selectedUsers.length === 0">
            <el-icon><Operation /></el-icon>
            批量操作({{ selectedUsers.length }})
          </el-button>
        </div>
      </div>
    </div>

    <!-- 实时前台预览区域 -->
    <div class="frontend-preview-section">
      <el-card>
        <template #header>
          <div class="preview-header">
            <span>📱 前台个人中心实时预览</span>
            <el-switch
              v-model="showPreview"
              active-text="显示预览"
              inactive-text="隐藏预览"
            />
          </div>
        </template>
        <div v-show="showPreview" class="frontend-preview">
          <div class="mini-program-simulator">
            <div class="profile-preview">
              <div class="user-card-preview">
                <div class="avatar-section">
                  <img src="https://picsum.photos/60/60?random=user" class="avatar-preview" />
                  <div class="user-info-preview">
                    <div class="username-preview">张小明</div>
                    <div class="member-level-preview">VIP会员</div>
                  </div>
                </div>
              </div>

              <div class="balance-preview">
                <div class="balance-title">我的钱包</div>
                <div class="balance-amount">¥1,688.50</div>
                <div class="balance-actions">
                  <span class="action-btn">💰 充值</span>
                  <span class="action-btn">💳 提现</span>
                </div>
              </div>

              <div class="member-preview">
                <div class="member-title">我的会员</div>
                <div class="member-badge">VIP会员</div>
                <div class="privileges-preview">
                  <span class="privilege">✓ 专属优惠</span>
                  <span class="privilege">✓ 免运费</span>
                </div>
              </div>

              <div class="menu-preview">
                <div class="menu-group">
                  <div class="menu-item">💰 待付款 <span class="badge">2</span></div>
                  <div class="menu-item">📦 待发货</div>
                  <div class="menu-item">🚚 待收货 <span class="badge">1</span></div>
                  <div class="menu-item">⭐ 待评价</div>
                </div>
                <div class="service-menu">
                  <div class="service-item">📋 我的订单</div>
                  <div class="service-item">❤️ 我的收藏</div>
                  <div class="service-item">🎟️ 优惠券</div>
                  <div class="service-item">📍 收货地址</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </el-card>
    </div>

    <!-- 用户类型标签 -->
    <div class="type-tabs">
      <el-tabs v-model="activeTab" @tab-change="handleTabChange">
        <el-tab-pane
          v-for="type in userTypes"
          :key="type.key"
          :label="`${type.label} (${type.count || 0})`"
          :name="type.key"
        >
          <template #label>
            <span>{{ type.icon }} {{ type.label }} ({{ type.count || 0 }})</span>
          </template>
        </el-tab-pane>
      </el-tabs>
    </div>

    <!-- 搜索和筛选 -->
    <div class="search-section">
      <el-card>
        <div class="search-form">
          <el-row :gutter="20">
            <el-col :span="6">
              <el-input
                v-model="searchParams.keyword"
                placeholder="搜索用户昵称、手机号、ID..."
                clearable
                @input="handleSearch"
              >
                <template #prefix>
                  <el-icon><Search /></el-icon>
                </template>
              </el-input>
            </el-col>
            <el-col :span="4">
              <el-select v-model="searchParams.memberLevel" placeholder="会员等级" clearable>
                <el-option label="全部等级" value="" />
                <el-option label="普通用户" value="normal" />
                <el-option label="铜牌会员" value="bronze" />
                <el-option label="银牌会员" value="silver" />
                <el-option label="金牌会员" value="gold" />
                <el-option label="钻石会员" value="diamond" />
              </el-select>
            </el-col>
            <el-col :span="4">
              <el-select v-model="searchParams.status" placeholder="用户状态" clearable>
                <el-option label="全部状态" value="" />
                <el-option label="正常" value="active" />
                <el-option label="禁用" value="banned" />
                <el-option label="已删除" value="deleted" />
              </el-select>
            </el-col>
            <el-col :span="4">
              <el-select v-model="searchParams.sortBy" placeholder="排序方式">
                <el-option label="注册时间" value="createdAt" />
                <el-option label="最后登录" value="lastLoginAt" />
                <el-option label="消费金额" value="totalSpent" />
                <el-option label="订单数量" value="orderCount" />
              </el-select>
            </el-col>
            <el-col :span="6">
              <el-date-picker
                v-model="searchParams.dateRange"
                type="daterange"
                range-separator="至"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
                format="YYYY-MM-DD"
                value-format="YYYY-MM-DD"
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

    <!-- 统计信息 -->
    <div class="stats-section">
      <el-row :gutter="20">
        <el-col :span="6">
          <el-card class="stats-card">
            <div class="stats-content">
              <div class="stats-icon total">👥</div>
              <div class="stats-info">
                <div class="stats-number">{{ stats.totalUsers }}</div>
                <div class="stats-label">总用户数</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stats-card">
            <div class="stats-content">
              <div class="stats-icon active">✅</div>
              <div class="stats-info">
                <div class="stats-number">{{ stats.activeUsers }}</div>
                <div class="stats-label">活跃用户</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stats-card">
            <div class="stats-content">
              <div class="stats-icon new">🆕</div>
              <div class="stats-info">
                <div class="stats-number">{{ stats.newUsers }}</div>
                <div class="stats-label">今日新增</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stats-card">
            <div class="stats-content">
              <div class="stats-icon vip">💎</div>
              <div class="stats-info">
                <div class="stats-number">{{ stats.vipUsers }}</div>
                <div class="stats-label">会员用户</div>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 用户列表 -->
    <div class="list-section">
      <el-card>
        <template #header>
          <div class="list-header">
            <span>用户列表 ({{ totalCount }})</span>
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
                  :type="viewMode === 'grid' ? 'primary' : 'default'"
                  @click="viewMode = 'grid'"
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
            :data="users"
            @selection-change="handleSelectionChange"
            stripe
            style="width: 100%"
          >
            <el-table-column type="selection" width="55" />

            <el-table-column label="用户信息" min-width="250">
              <template #default="{ row }">
                <div class="user-info-cell">
                  <div class="user-avatar">
                    <img v-if="row.avatar" :src="row.avatar" :alt="row.nickname" />
                    <div v-else class="default-avatar">{{ row.nickname?.charAt(0) || 'U' }}</div>
                  </div>
                  <div class="user-details">
                    <div class="user-name">
                      {{ row.nickname }}
                      <el-tag v-if="row.isVip" type="warning" size="small">VIP</el-tag>
                    </div>
                    <div class="user-phone">{{ row.phone || '未绑定手机' }}</div>
                    <div class="user-id">ID: {{ row.id }}</div>
                  </div>
                </div>
              </template>
            </el-table-column>

            <el-table-column label="会员等级" width="120">
              <template #default="{ row }">
                <el-tag :type="getMemberLevelType(row.memberLevel)" size="small">
                  {{ getMemberLevelText(row.memberLevel) }}
                </el-tag>
              </template>
            </el-table-column>

            <el-table-column label="消费统计" width="150">
              <template #default="{ row }">
                <div class="consumption-cell">
                  <div class="total-spent">¥{{ row.totalSpent || 0 }}</div>
                  <div class="order-count">{{ row.orderCount || 0 }}个订单</div>
                </div>
              </template>
            </el-table-column>

            <el-table-column label="余额" width="100">
              <template #default="{ row }">
                <div class="balance-cell">
                  ¥{{ row.balance || 0 }}
                </div>
              </template>
            </el-table-column>

            <el-table-column label="状态" width="100">
              <template #default="{ row }">
                <el-tag :type="getStatusType(row.status)">
                  {{ getStatusText(row.status) }}
                </el-tag>
              </template>
            </el-table-column>

            <el-table-column label="注册时间" width="160" sortable="custom">
              <template #default="{ row }">
                {{ formatDate(row.createdAt) }}
              </template>
            </el-table-column>

            <el-table-column label="最后登录" width="160" sortable="custom">
              <template #default="{ row }">
                {{ row.lastLoginAt ? formatDate(row.lastLoginAt) : '从未登录' }}
              </template>
            </el-table-column>

            <el-table-column label="操作" width="200" fixed="right">
              <template #default="{ row }">
                <div class="action-buttons">
                  <el-button size="small" @click="viewUser(row)">
                    <el-icon><View /></el-icon>
                    查看
                  </el-button>
                  <el-dropdown @command="handleAction">
                    <el-button size="small">
                      操作<el-icon class="el-icon--right"><arrow-down /></el-icon>
                    </el-button>
                    <template #dropdown>
                      <el-dropdown-menu>
                        <el-dropdown-item :command="`edit_${row.id}`">
                          <el-icon><Edit /></el-icon>编辑资料
                        </el-dropdown-item>
                        <el-dropdown-item :command="`balance_${row.id}`">
                          <el-icon><Wallet /></el-icon>余额管理
                        </el-dropdown-item>
                        <el-dropdown-item :command="`member_${row.id}`">
                          <el-icon><Crown /></el-icon>会员管理
                        </el-dropdown-item>
                        <el-dropdown-item :command="`orders_${row.id}`">
                          <el-icon><Box /></el-icon>查看订单
                        </el-dropdown-item>
                        <el-dropdown-item
                          :command="`${row.status === 'active' ? 'ban' : 'unban'}_${row.id}`"
                          :class="row.status === 'active' ? 'danger' : 'success'"
                        >
                          <el-icon><Warning /></el-icon>
                          {{ row.status === 'active' ? '禁用用户' : '解除禁用' }}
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
        <div v-else class="grid-view">
          <div v-loading="loading" class="user-grid">
            <div
              v-for="user in users"
              :key="user.id"
              class="user-card"
              @click="selectUser(user)"
            >
              <div class="card-checkbox">
                <el-checkbox
                  :model-value="selectedUsers.includes(user)"
                  @change="toggleSelection(user)"
                />
              </div>

              <div class="card-header">
                <div class="user-avatar large">
                  <img v-if="user.avatar" :src="user.avatar" :alt="user.nickname" />
                  <div v-else class="default-avatar">{{ user.nickname?.charAt(0) || 'U' }}</div>
                </div>
                <div class="user-badges">
                  <el-tag v-if="user.isVip" type="warning" size="small">VIP</el-tag>
                  <el-tag :type="getMemberLevelType(user.memberLevel)" size="small">
                    {{ getMemberLevelText(user.memberLevel) }}
                  </el-tag>
                </div>
              </div>

              <div class="card-content">
                <div class="user-name">{{ user.nickname }}</div>
                <div class="user-phone">{{ user.phone || '未绑定手机' }}</div>
                <div class="user-id">ID: {{ user.id }}</div>

                <div class="user-stats">
                  <div class="stat-item">
                    <span class="stat-label">消费金额</span>
                    <span class="stat-value">¥{{ user.totalSpent || 0 }}</span>
                  </div>
                  <div class="stat-item">
                    <span class="stat-label">订单数量</span>
                    <span class="stat-value">{{ user.orderCount || 0 }}</span>
                  </div>
                  <div class="stat-item">
                    <span class="stat-label">账户余额</span>
                    <span class="stat-value">¥{{ user.balance || 0 }}</span>
                  </div>
                </div>
              </div>

              <div class="card-footer">
                <el-tag :type="getStatusType(user.status)" size="small">
                  {{ getStatusText(user.status) }}
                </el-tag>
                <span class="register-time">{{ formatDate(user.createdAt) }}</span>
              </div>

              <div class="card-overlay">
                <el-button size="small" @click.stop="viewUser(user)">
                  <el-icon><View /></el-icon>
                  查看详情
                </el-button>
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

    <!-- 批量操作对话框 -->
    <el-dialog
      v-model="showBatchDialog"
      title="批量操作"
      width="500px"
    >
      <div class="batch-operations">
        <el-form label-width="100px">
          <el-form-item label="操作类型">
            <el-select v-model="batchAction" placeholder="选择批量操作">
              <el-option label="批量禁用" value="ban" />
              <el-option label="批量解禁" value="unban" />
              <el-option label="批量设置会员" value="setMember" />
              <el-option label="导出选中" value="export" />
            </el-select>
          </el-form-item>

          <el-form-item v-if="batchAction === 'setMember'" label="会员等级">
            <el-select v-model="batchMemberLevel" placeholder="选择会员等级">
              <el-option label="普通用户" value="normal" />
              <el-option label="铜牌会员" value="bronze" />
              <el-option label="银牌会员" value="silver" />
              <el-option label="金牌会员" value="gold" />
              <el-option label="钻石会员" value="diamond" />
            </el-select>
          </el-form-item>

          <div class="selected-users-info">
            <p>已选择 {{ selectedUsers.length }} 个用户</p>
          </div>
        </el-form>
      </div>

      <template #footer>
        <el-button @click="showBatchDialog = false">取消</el-button>
        <el-button type="primary" @click="executeBatchOperation" :loading="batchProcessing">
          执行操作
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Download, Operation, Refresh, Search, List, Grid, View, ArrowDown, Edit,
  Wallet, Crown, Box, Warning
} from '@element-plus/icons-vue'
import api from '@/utils/api'

const router = useRouter()

// 响应式数据
const loading = ref(false)
const syncing = ref(false)
const exporting = ref(false)
const batchProcessing = ref(false)
const users = ref([])
const selectedUsers = ref([])
const activeTab = ref('all')
const viewMode = ref('table')
const showPreview = ref(true)
const currentPage = ref(1)
const pageSize = ref(20)
const totalCount = ref(0)

// 模拟完整的用户数据（基于前台个人中心分析的真实数据结构）
const mockUsersData = ref([
  {
    id: 'u001',
    nickname: '张小明',
    phone: '138****5678',
    avatar: 'https://picsum.photos/200/200?random=user1',
    memberLevel: 'vip',
    isVip: true,
    status: 'active',
    balance: 1688.50,
    totalSpent: 8567.30,
    orderCount: 28,
    // 个人中心相关数据
    profileData: {
      balanceInfo: {
        amount: 1688.50,
        frozenAmount: 0,
        totalIncome: 2000.00,
        totalExpense: 311.50
      },
      bankCards: [
        {
          id: 'card001',
          bankName: '中国工商银行',
          cardNumber: '**** **** **** 1234',
          cardType: '储蓄卡',
          isDefault: true
        }
      ],
      memberConfig: {
        level: 'vip',
        name: 'VIP会员',
        color: '#FFD700',
        privileges: ['专属优惠', '免运费', '优先客服']
      },
      orderStats: {
        unpaid: 2,
        shipping: 0,
        receiving: 1,
        reviewing: 0
      },
      favorites: 15,
      coupons: 3,
      addresses: 2
    },
    loginInfo: {
      loginType: 'wechat',
      lastLoginAt: '2023-12-25 16:30:00',
      lastLoginDevice: '微信小程序',
      loginCount: 156
    },
    createdAt: '2023-01-15 10:30:00',
    updatedAt: '2023-12-25 16:30:00'
  },
  {
    id: 'u002',
    nickname: '李小红',
    phone: '139****6789',
    avatar: 'https://picsum.photos/200/200?random=user2',
    memberLevel: 'gold',
    isVip: false,
    status: 'active',
    balance: 588.20,
    totalSpent: 3456.80,
    orderCount: 12,
    profileData: {
      balanceInfo: {
        amount: 588.20,
        frozenAmount: 0,
        totalIncome: 800.00,
        totalExpense: 211.80
      },
      bankCards: [],
      memberConfig: {
        level: 'gold',
        name: '金牌会员',
        color: '#FF6B35',
        privileges: ['会员优惠', '生日特权']
      },
      orderStats: {
        unpaid: 0,
        shipping: 1,
        receiving: 0,
        reviewing: 1
      },
      favorites: 8,
      coupons: 1,
      addresses: 1
    },
    loginInfo: {
      loginType: 'wechat',
      lastLoginAt: '2023-12-24 20:15:00',
      lastLoginDevice: '微信小程序',
      loginCount: 89
    },
    createdAt: '2023-03-20 14:20:00',
    updatedAt: '2023-12-24 20:15:00'
  },
  {
    id: 'u003',
    nickname: '王大力',
    phone: '137****7890',
    avatar: 'https://picsum.photos/200/200?random=user3',
    memberLevel: 'normal',
    isVip: false,
    status: 'active',
    balance: 0,
    totalSpent: 299.90,
    orderCount: 3,
    profileData: {
      balanceInfo: {
        amount: 0,
        frozenAmount: 0,
        totalIncome: 0,
        totalExpense: 0
      },
      bankCards: [],
      memberConfig: {
        level: 'normal',
        name: '普通用户',
        color: '#909399',
        privileges: ['基本购物']
      },
      orderStats: {
        unpaid: 1,
        shipping: 0,
        receiving: 0,
        reviewing: 0
      },
      favorites: 2,
      coupons: 0,
      addresses: 1
    },
    loginInfo: {
      loginType: 'wechat',
      lastLoginAt: '2023-12-23 09:45:00',
      lastLoginDevice: '微信小程序',
      loginCount: 12
    },
    createdAt: '2023-12-01 09:45:00',
    updatedAt: '2023-12-23 09:45:00'
  }
])

// 用户类型配置
const userTypes = ref([
  { key: 'all', label: '全部', icon: '👥', count: 0 },
  { key: 'active', label: '正常用户', icon: '✅', count: 0 },
  { key: 'vip', label: 'VIP用户', icon: '💎', count: 0 },
  { key: 'new', label: '新注册', icon: '🆕', count: 0 },
  { key: 'banned', label: '已禁用', icon: '🚫', count: 0 }
])

// 搜索参数
const searchParams = reactive({
  keyword: '',
  memberLevel: '',
  status: '',
  sortBy: 'createdAt',
  dateRange: []
})

// 统计数据
const stats = ref({
  totalUsers: 0,
  activeUsers: 0,
  newUsers: 0,
  vipUsers: 0
})

// 批量操作相关
const showBatchDialog = ref(false)
const batchAction = ref('')
const batchMemberLevel = ref('')

// 用户详情和编辑相关
const showUserDetail = ref(false)
const showEditDialog = ref(false)
const selectedUser = ref(null)
const editUserForm = ref({})

// 方法
// 计算属性 - 筛选后的用户列表
const filteredUsers = computed(() => {
  let filtered = users.value

  // 按类型筛选
  if (activeTab.value !== 'all') {
    switch (activeTab.value) {
      case 'active':
        filtered = filtered.filter(user => user.status === 'active')
        break
      case 'vip':
        filtered = filtered.filter(user => user.isVip || user.memberLevel !== 'normal')
        break
      case 'new':
        // 最近7天注册的用户
        const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
        filtered = filtered.filter(user => new Date(user.createdAt) > sevenDaysAgo)
        break
      case 'banned':
        filtered = filtered.filter(user => user.status === 'banned')
        break
    }
  }

  // 按关键词搜索
  if (searchParams.keyword) {
    const keyword = searchParams.keyword.toLowerCase()
    filtered = filtered.filter(user =>
      user.nickname.toLowerCase().includes(keyword) ||
      user.phone?.includes(keyword) ||
      user.id.toLowerCase().includes(keyword)
    )
  }

  // 按会员等级筛选
  if (searchParams.memberLevel) {
    filtered = filtered.filter(user => user.memberLevel === searchParams.memberLevel)
  }

  // 按状态筛选
  if (searchParams.status) {
    filtered = filtered.filter(user => user.status === searchParams.status)
  }

  return filtered
})

const loadUsers = async () => {
  loading.value = true
  try {
    // 模拟加载数据，实际情况下从 API 获取
    await new Promise(resolve => setTimeout(resolve, 500))

    users.value = [...mockUsersData.value]
    totalCount.value = users.value.length

    updateUserTypesCounts()

    ElMessage.success(`加载了 ${users.value.length} 个用户`)
  } catch (error) {
    console.error('加载用户失败:', error)
    ElMessage.error('加载用户失败')
  } finally {
    loading.value = false
  }
}

// 同步前台数据功能
const syncWithFrontend = async () => {
  syncing.value = true
  try {
    // 模拟从前台同步数据
    users.value = [...mockUsersData.value]
    updateUserTypesCounts()
    updateStats()

    ElMessage.success('前台用户数据同步成功')
  } catch (error) {
    console.error('同步失败:', error)
    ElMessage.error('同步前台数据失败')
  } finally {
    syncing.value = false
  }
}

// 更新用户类型计数
const updateUserTypesCounts = () => {
  const counts = {
    all: users.value.length,
    active: users.value.filter(u => u.status === 'active').length,
    vip: users.value.filter(u => u.isVip || u.memberLevel !== 'normal').length,
    new: users.value.filter(u => {
      const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
      return new Date(u.createdAt) > sevenDaysAgo
    }).length,
    banned: users.value.filter(u => u.status === 'banned').length
  }

  userTypes.value.forEach(type => {
    type.count = counts[type.key] || 0
  })
}

// 更新统计数据
const updateStats = () => {
  stats.value = {
    totalUsers: users.value.length,
    activeUsers: users.value.filter(u => u.status === 'active').length,
    newUsers: users.value.filter(u => {
      const today = new Date().toDateString()
      return new Date(u.createdAt).toDateString() === today
    }).length,
    vipUsers: users.value.filter(u => u.isVip || u.memberLevel !== 'normal').length
  }
}

const loadStats = async () => {
  try {
    updateStats()
    updateUserTypesCounts()
  } catch (error) {
    console.error('加载统计数据失败:', error)
  }
}

const handleTabChange = (tabName) => {
  activeTab.value = tabName
  currentPage.value = 1
  loadUsers()
}

const handleSearch = () => {
  currentPage.value = 1
  loadUsers()
}

const resetSearch = () => {
  Object.assign(searchParams, {
    keyword: '',
    memberLevel: '',
    status: '',
    sortBy: 'createdAt',
    dateRange: []
  })
  handleSearch()
}

const handleSelectionChange = (selection) => {
  selectedUsers.value = selection
}

const toggleSelection = (user) => {
  const index = selectedUsers.value.indexOf(user)
  if (index > -1) {
    selectedUsers.value.splice(index, 1)
  } else {
    selectedUsers.value.push(user)
  }
}

const selectUser = (user) => {
  toggleSelection(user)
}

const viewUser = (user) => {
  // 显示用户详情对话框，包含前台个人中心数据
  showUserDetailDialog(user)
}

// 显示用户详情对话框
const showUserDetailDialog = (user) => {
  ElMessageBox.alert(
    `
      用户基本信息:
      • 昵称: ${user.nickname}
      • 手机: ${user.phone || '未绑定'}
      • 会员等级: ${getMemberLevelText(user.memberLevel)}
      • 账户余额: ¥${user.balance}
      • 累计消费: ¥${user.totalSpent}
      • 订单数量: ${user.orderCount}个

      个人中心数据:
      • 收藏商品: ${user.profileData?.favorites || 0}件
      • 优惠券: ${user.profileData?.coupons || 0}张
      • 收货地址: ${user.profileData?.addresses || 0}个
      • 绑定银行卡: ${user.profileData?.bankCards?.length || 0}张

      订单状态统计:
      • 待付款: ${user.profileData?.orderStats?.unpaid || 0}个
      • 待发货: ${user.profileData?.orderStats?.shipping || 0}个
      • 待收货: ${user.profileData?.orderStats?.receiving || 0}个
      • 待评价: ${user.profileData?.orderStats?.reviewing || 0}个

      登录信息:
      • 最后登录: ${user.loginInfo?.lastLoginAt}
      • 登录次数: ${user.loginInfo?.loginCount}次
      • 登录方式: ${user.loginInfo?.loginType}
    `,
    `用户详情 - ${user.nickname}`,
    {
      confirmButtonText: '关闭',
      customClass: 'user-detail-dialog'
    }
  )
}

// 管理用户余额
const handleBalanceManagement = async (user) => {
  const { value } = await ElMessageBox.prompt(
    `当前余额: ¥${user.balance}\n请输入调整金额（正数为充值，负数为扣款）:`,
    `余额管理 - ${user.nickname}`,
    {
      confirmButtonText: '确认调整',
      cancelButtonText: '取消',
      inputType: 'number',
      inputPlaceholder: '请输入调整金额',
      inputValidator: (value) => {
        if (!value) return '请输入调整金额'
        const amount = parseFloat(value)
        if (isNaN(amount)) return '请输入有效数字'
        if (user.balance + amount < 0) return '余额不足，无法扣款'
        return true
      }
    }
  )

  if (value) {
    const amount = parseFloat(value)
    user.balance = Math.round((user.balance + amount) * 100) / 100
    user.profileData.balanceInfo.amount = user.balance

    if (amount > 0) {
      user.profileData.balanceInfo.totalIncome += amount
    } else {
      user.profileData.balanceInfo.totalExpense += Math.abs(amount)
    }

    ElMessage.success(`余额调整成功，当前余额: ¥${user.balance}`)
  }
}

// 管理用户会员等级
const handleMemberLevelManagement = async (user) => {
  const { value } = await ElMessageBox.prompt(
    `当前会员等级: ${getMemberLevelText(user.memberLevel)}\n请选择新的会员等级:`,
    `会员等级管理 - ${user.nickname}`,
    {
      confirmButtonText: '确认修改',
      cancelButtonText: '取消',
      inputType: 'select',
      inputOptions: [
        { label: '普通用户', value: 'normal' },
        { label: '铜牌会员', value: 'bronze' },
        { label: '银牌会员', value: 'silver' },
        { label: '金牌会员', value: 'gold' },
        { label: 'VIP会员', value: 'vip' },
        { label: '钻石会员', value: 'diamond' }
      ]
    }
  )

  if (value && value !== user.memberLevel) {
    const oldLevel = getMemberLevelText(user.memberLevel)
    user.memberLevel = value
    user.isVip = ['vip', 'diamond'].includes(value)

    // 更新个人中心会员配置
    const memberConfigs = {
      normal: { level: 'normal', name: '普通用户', color: '#909399', privileges: ['基本购物'] },
      bronze: { level: 'bronze', name: '铜牌会员', color: '#CD7F32', privileges: ['会员优惠'] },
      silver: { level: 'silver', name: '银牌会员', color: '#C0C0C0', privileges: ['会员优惠', '生日特权'] },
      gold: { level: 'gold', name: '金牌会员', color: '#FFD700', privileges: ['会员优惠', '生日特权', '积分加倍'] },
      vip: { level: 'vip', name: 'VIP会员', color: '#FF6B35', privileges: ['专属优惠', '免运费', '优先客服'] },
      diamond: { level: 'diamond', name: '钻石会员', color: '#8A2BE2', privileges: ['顶级特权', '专属服务', '生日惊喜'] }
    }

    user.profileData.memberConfig = memberConfigs[value]

    updateUserTypesCounts()
    updateStats()

    ElMessage.success(`会员等级修改成功: ${oldLevel} → ${getMemberLevelText(value)}`)
  }
}

const handleAction = async (command) => {
  const [action, userId] = command.split('_')
  const user = users.value.find(u => u.id === userId)

  if (!user) return

  switch (action) {
    case 'edit':
      router.push(`/users/edit/${user.id}`)
      break
    case 'balance':
      router.push(`/users/balance/${user.id}`)
      break
    case 'member':
      router.push(`/users/member/${user.id}`)
      break
    case 'orders':
      router.push(`/orders/list?userId=${user.id}`)
      break
    case 'ban':
      await banUser(user)
      break
    case 'unban':
      await unbanUser(user)
      break
  }
}

const banUser = async (user) => {
  try {
    const { value: reason } = await ElMessageBox.prompt(
      '请输入禁用原因:',
      `禁用用户 ${user.nickname}`,
      {
        confirmButtonText: '确认禁用',
        cancelButtonText: '取消',
        inputType: 'textarea',
        inputPlaceholder: '请输入禁用原因...'
      }
    )

    const response = await api.put(`/admin/users/${user.id}/ban`, {
      reason: reason || '违反平台规定'
    })

    if (response.success) {
      ElMessage.success('用户已禁用')
      loadUsers()
      loadStats()
    } else {
      ElMessage.error(response.message || '禁用失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('禁用用户失败:', error)
      ElMessage.error('禁用用户失败')
    }
  }
}

const unbanUser = async (user) => {
  try {
    await ElMessageBox.confirm(
      `确定要解除用户"${user.nickname}"的禁用状态吗？`,
      '解除禁用',
      {
        confirmButtonText: '确认解除',
        cancelButtonText: '取消',
        type: 'info'
      }
    )

    const response = await api.put(`/admin/users/${user.id}/unban`)
    if (response.success) {
      ElMessage.success('用户禁用已解除')
      loadUsers()
      loadStats()
    } else {
      ElMessage.error(response.message || '操作失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('解除禁用失败:', error)
      ElMessage.error('解除禁用失败')
    }
  }
}

const batchOperation = () => {
  if (selectedUsers.value.length === 0) {
    ElMessage.warning('请先选择用户')
    return
  }
  showBatchDialog.value = true
}

const executeBatchOperation = async () => {
  if (!batchAction.value) {
    ElMessage.warning('请选择操作类型')
    return
  }

  batchProcessing.value = true
  try {
    const userIds = selectedUsers.value.map(u => u.id)

    const data = {
      userIds,
      action: batchAction.value
    }

    if (batchAction.value === 'setMember' && batchMemberLevel.value) {
      data.memberLevel = batchMemberLevel.value
    }

    const response = await api.post('/admin/users/batch', data)
    if (response.success) {
      ElMessage.success('批量操作成功')
      showBatchDialog.value = false
      selectedUsers.value = []
      loadUsers()
      loadStats()
    } else {
      ElMessage.error(response.message || '批量操作失败')
    }
  } catch (error) {
    console.error('批量操作失败:', error)
    ElMessage.error('批量操作失败')
  } finally {
    batchProcessing.value = false
  }
}

const exportUsers = async () => {
  exporting.value = true
  try {
    const params = {
      ...searchParams,
      type: activeTab.value === 'all' ? '' : activeTab.value
    }

    const response = await api.get('/admin/users/export', {
      params,
      responseType: 'blob'
    })

    const blob = new Blob([response], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `用户列表_${new Date().toISOString().slice(0, 10)}.xlsx`
    link.click()
    window.URL.revokeObjectURL(url)

    ElMessage.success('用户导出成功')
  } catch (error) {
    console.error('导出用户失败:', error)
    ElMessage.error('导出用户失败')
  } finally {
    exporting.value = false
  }
}

const refreshUsers = async () => {
  refreshing.value = true
  try {
    await Promise.all([loadUsers(), loadStats()])
    ElMessage.success('数据刷新成功')
  } catch (error) {
    ElMessage.error('刷新失败')
  } finally {
    refreshing.value = false
  }
}

const handleSizeChange = (size) => {
  pageSize.value = size
  currentPage.value = 1
  loadUsers()
}

const handleCurrentChange = (page) => {
  currentPage.value = page
  loadUsers()
}

// 工具函数
const getMemberLevelType = (level) => {
  const types = {
    'normal': '',
    'bronze': 'warning',
    'silver': 'info',
    'gold': 'warning',
    'diamond': 'success'
  }
  return types[level] || ''
}

const getMemberLevelText = (level) => {
  const texts = {
    'normal': '普通',
    'bronze': '铜牌',
    'silver': '银牌',
    'gold': '金牌',
    'diamond': '钻石'
  }
  return texts[level] || '普通'
}

const getStatusType = (status) => {
  const types = {
    'active': 'success',
    'banned': 'danger',
    'deleted': 'info'
  }
  return types[status] || 'info'
}

const getStatusText = (status) => {
  const texts = {
    'active': '正常',
    'banned': '已禁用',
    'deleted': '已删除'
  }
  return texts[status] || status
}

const formatDate = (dateStr) => {
  const date = new Date(dateStr)
  return date.toLocaleDateString() + ' ' + date.toLocaleTimeString()
}

// 生命周期
onMounted(async () => {
  await syncWithFrontend()
  await loadUsers()
  await loadStats()
})

// 监听器
watch(() => searchParams.sortBy, () => {
  handleSearch()
})
</script>

<style scoped>
.user-management {
  padding: 20px;
  background: #f5f7fa;
  min-height: 100vh;
}

/* 前台预览区域样式 */
.frontend-preview-section {
  margin-bottom: 20px;
}

.preview-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.frontend-preview {
  padding: 20px;
  background: #f8f9fa;
  border-radius: 8px;
}

.mini-program-simulator {
  max-width: 375px;
  margin: 0 auto;
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.15);
  overflow: hidden;
}

.profile-preview {
  padding: 16px;
}

.user-card-preview {
  margin-bottom: 16px;
}

.avatar-section {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
}

.avatar-preview {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  object-fit: cover;
}

.user-info-preview {
  flex: 1;
}

.username-preview {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 4px;
}

.member-level-preview {
  font-size: 12px;
  color: #FF6B35;
  background: rgba(255, 107, 53, 0.1);
  padding: 2px 8px;
  border-radius: 12px;
  display: inline-block;
}

.balance-preview {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 16px;
  border-radius: 8px;
  margin-bottom: 16px;
}

.balance-title {
  font-size: 14px;
  opacity: 0.9;
  margin-bottom: 8px;
}

.balance-amount {
  font-size: 24px;
  font-weight: bold;
  margin-bottom: 12px;
}

.balance-actions {
  display: flex;
  gap: 8px;
}

.action-btn {
  background: rgba(255,255,255,0.2);
  padding: 6px 12px;
  border-radius: 16px;
  font-size: 12px;
  border: 1px solid rgba(255,255,255,0.3);
}

.member-preview {
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  padding: 12px;
  margin-bottom: 16px;
}

.member-title {
  font-size: 14px;
  color: #606266;
  margin-bottom: 8px;
}

.member-badge {
  background: #FF6B35;
  color: white;
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 12px;
  display: inline-block;
  margin-bottom: 8px;
}

.privileges-preview {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.privilege {
  font-size: 11px;
  color: #67C23A;
  background: rgba(103, 194, 58, 0.1);
  padding: 2px 6px;
  border-radius: 4px;
}

.menu-preview {
  font-size: 12px;
}

.menu-group {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  margin-bottom: 12px;
}

.menu-item {
  padding: 8px;
  background: #f5f7fa;
  border-radius: 4px;
  text-align: center;
  position: relative;
}

.badge {
  position: absolute;
  top: 2px;
  right: 2px;
  background: #ff4d4f;
  color: white;
  font-size: 10px;
  padding: 1px 4px;
  border-radius: 8px;
  min-width: 16px;
  height: 16px;
  line-height: 14px;
}

.service-menu {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.service-item {
  padding: 8px 12px;
  background: #f8f9fa;
  border-radius: 4px;
  border-left: 3px solid #409EFF;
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

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}

.header-left h1 {
  margin: 0 0 8px 0;
  color: #303133;
  font-size: 24px;
  font-weight: 600;
}

.header-left p {
  margin: 0;
  color: #606266;
  font-size: 14px;
  line-height: 1.4;
}

.header-actions {
  display: flex;
  gap: 12px;
  align-items: center;
}

.type-tabs {
  margin-bottom: 20px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  padding: 0 20px;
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

.stats-section {
  margin-bottom: 20px;
}

.stats-card {
  text-align: center;
}

.stats-content {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
}

.stats-icon {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
}

.stats-icon.total { background: rgba(64, 158, 255, 0.1); }
.stats-icon.active { background: rgba(103, 194, 58, 0.1); }
.stats-icon.new { background: rgba(230, 162, 60, 0.1); }
.stats-icon.vip { background: rgba(245, 108, 108, 0.1); }

.stats-info {
  text-align: left;
}

.stats-number {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
  line-height: 1;
}

.stats-label {
  font-size: 14px;
  color: #606266;
  margin-top: 4px;
}

.list-section {
  background: white;
}

.list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.user-info-cell {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-avatar {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  overflow: hidden;
  background: #F5F7FA;
}

.user-avatar.large {
  width: 80px;
  height: 80px;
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
  color: #303133;
  margin-bottom: 4px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.user-phone {
  font-size: 12px;
  color: #606266;
  margin-bottom: 2px;
}

.user-id {
  font-size: 11px;
  color: #909399;
}

.consumption-cell {
  text-align: center;
}

.total-spent {
  font-size: 16px;
  font-weight: bold;
  color: #e74c3c;
  margin-bottom: 2px;
}

.order-count {
  font-size: 12px;
  color: #909399;
}

.balance-cell {
  text-align: center;
  font-size: 14px;
  color: #67C23A;
  font-weight: 500;
}

.action-buttons {
  display: flex;
  gap: 4px;
  align-items: center;
}

.grid-view {
  padding: 20px 0;
}

.user-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
}

.user-card {
  border: 1px solid #EBEEF5;
  border-radius: 8px;
  overflow: hidden;
  background: white;
  transition: all 0.3s;
  cursor: pointer;
  position: relative;
}

.user-card:hover {
  border-color: #C0C4CC;
  box-shadow: 0 4px 12px rgba(0,0,0,0.15);
}

.user-card:hover .card-overlay {
  opacity: 1;
}

.card-checkbox {
  position: absolute;
  top: 8px;
  right: 8px;
  z-index: 2;
}

.card-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px 16px 16px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  position: relative;
}

.user-badges {
  display: flex;
  gap: 4px;
  margin-top: 8px;
}

.card-content {
  padding: 16px;
  text-align: center;
}

.card-content .user-name {
  font-size: 18px;
  font-weight: 500;
  margin-bottom: 8px;
  justify-content: center;
}

.card-content .user-phone {
  color: #606266;
  margin-bottom: 4px;
}

.card-content .user-id {
  color: #909399;
  margin-bottom: 16px;
}

.user-stats {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 12px;
  margin-top: 16px;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.stat-label {
  font-size: 11px;
  color: #909399;
  margin-bottom: 4px;
}

.stat-value {
  font-size: 14px;
  font-weight: 500;
  color: #303133;
}

.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background: #F5F7FA;
  border-top: 1px solid #EBEEF5;
}

.register-time {
  font-size: 11px;
  color: #C0C4CC;
}

.card-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.3s;
}

.pagination-wrapper {
  margin-top: 20px;
  text-align: center;
}

.batch-operations {
  padding: 20px 0;
}

.selected-users-info {
  background: #f0f9ff;
  padding: 12px;
  border-radius: 4px;
  border-left: 3px solid #409EFF;
  margin-top: 16px;
}

.danger {
  color: #F56C6C;
}

.success {
  color: #67C23A;
}

@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    align-items: stretch;
    gap: 16px;
  }

  .header-actions {
    justify-content: center;
  }

  .user-grid {
    grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
    gap: 16px;
  }

  .user-stats {
    grid-template-columns: 1fr;
    gap: 8px;
  }

  .action-buttons {
    flex-direction: column;
    gap: 4px;
  }

  .user-info-cell {
    flex-direction: column;
    text-align: center;
  }

  .search-form .el-row {
    flex-direction: column;
  }

  .search-form .el-col {
    width: 100%;
    margin-bottom: 12px;
  }
}
</style>