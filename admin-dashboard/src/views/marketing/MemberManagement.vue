<template>
  <div class="member-management">
    <!-- 页面标题 -->
    <div class="page-header">
      <h1>👑 会员等级管理</h1>
      <p>管理会员等级体系，设置升级条件和专属权益</p>
    </div>

    <!-- 操作工具栏 -->
    <div class="toolbar">
      <el-button type="primary" @click="showLevelDialog" :icon="Plus">
        添加等级
      </el-button>
      <el-button @click="refreshData" :icon="Refresh" :loading="loading">
        刷新数据
      </el-button>
      <el-button @click="exportData" :icon="Download">
        导出数据
      </el-button>
    </div>

    <!-- 会员等级概览 -->
    <div class="member-overview">
      <el-row :gutter="20">
        <el-col :span="6" v-for="(stats, level) in memberStats" :key="level">
          <div class="stats-card" :class="level">
            <div class="stats-icon">{{ getLevelIcon(level) }}</div>
            <div class="stats-content">
              <div class="stats-title">{{ getLevelName(level) }}</div>
              <div class="stats-number">{{ stats.count }}</div>
              <div class="stats-growth">
                {{ stats.growth > 0 ? '+' : '' }}{{ stats.growth }}%
              </div>
            </div>
          </div>
        </el-col>
      </el-row>
    </div>

    <!-- 会员等级配置 -->
    <div class="level-config">
      <h3>🏆 会员等级配置</h3>
      <div class="level-list">
        <div
          v-for="level in memberLevels"
          :key="level.code"
          class="level-card"
          :class="[level.code, { active: level.enabled }]"
        >
          <div class="level-header">
            <div class="level-info">
              <div class="level-icon">{{ level.icon }}</div>
              <div class="level-name">{{ level.name }}</div>
              <el-tag :type="level.enabled ? 'success' : 'info'" size="small">
                {{ level.enabled ? '启用' : '禁用' }}
              </el-tag>
            </div>
            <div class="level-actions">
              <el-button size="small" @click="editLevel(level)" :icon="Edit">
                编辑
              </el-button>
              <el-switch
                v-model="level.enabled"
                @change="toggleLevel(level)"
                :disabled="level.code === 'bronze'"
              />
            </div>
          </div>

          <div class="level-content">
            <div class="level-conditions">
              <h4>升级条件</h4>
              <ul>
                <li v-if="level.conditions.totalAmount">
                  累计消费满 <strong>{{ level.conditions.totalAmount }}</strong> 元
                </li>
                <li v-if="level.conditions.orderCount">
                  完成 <strong>{{ level.conditions.orderCount }}</strong> 笔订单
                </li>
                <li v-if="level.conditions.inviteCount">
                  邀请 <strong>{{ level.conditions.inviteCount }}</strong> 位好友注册
                </li>
              </ul>
            </div>

            <div class="level-benefits">
              <h4>专属权益</h4>
              <div class="benefits-grid">
                <div v-for="benefit in level.benefits" :key="benefit.type" class="benefit-item">
                  <div class="benefit-icon">{{ getBenefitIcon(benefit.type) }}</div>
                  <div class="benefit-text">{{ benefit.description }}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 会员列表 -->
    <div class="member-list">
      <h3>👥 会员列表</h3>

      <!-- 筛选条件 -->
      <div class="filter-section">
        <el-form inline>
          <el-form-item label="会员等级">
            <el-select v-model="filters.level" placeholder="全部等级" clearable>
              <el-option
                v-for="level in memberLevels"
                :key="level.code"
                :label="level.name"
                :value="level.code"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="注册时间">
            <el-date-picker
              v-model="filters.dateRange"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
            />
          </el-form-item>
          <el-form-item label="搜索">
            <el-input
              v-model="filters.keyword"
              placeholder="用户昵称/手机号"
              @keyup.enter="applyFilters"
            />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="applyFilters">搜索</el-button>
            <el-button @click="resetFilters">重置</el-button>
          </el-form-item>
        </el-form>
      </div>

      <!-- 会员表格 -->
      <el-table :data="paginatedMembers" v-loading="loading" stripe>
        <el-table-column label="用户信息" min-width="200">
          <template #default="{ row }">
            <div class="user-info">
              <el-avatar :src="row.avatar" :size="40">{{ row.nickname[0] }}</el-avatar>
              <div class="user-details">
                <div class="user-name">{{ row.nickname }}</div>
                <div class="user-phone">{{ row.phone || '未绑定' }}</div>
              </div>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="会员等级" width="120" align="center">
          <template #default="{ row }">
            <div class="member-level">
              <div class="level-badge" :class="row.memberLevel">
                {{ getLevelIcon(row.memberLevel) }}
              </div>
              <div class="level-name">{{ getLevelName(row.memberLevel) }}</div>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="消费统计" width="150">
          <template #default="{ row }">
            <div class="consumption-stats">
              <div class="total-amount">总消费: ￥{{ row.totalAmount }}</div>
              <div class="order-count">订单数: {{ row.orderCount }}</div>
              <div class="avg-amount">客单价: ￥{{ (row.totalAmount / Math.max(row.orderCount, 1)).toFixed(0) }}</div>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="升级进度" width="200">
          <template #default="{ row }">
            <div class="upgrade-progress" v-if="getNextLevel(row.memberLevel)">
              <div class="progress-text">
                距离{{ getLevelName(getNextLevel(row.memberLevel)) }}
              </div>
              <el-progress
                :percentage="getUpgradeProgress(row)"
                :status="getUpgradeProgress(row) >= 100 ? 'success' : 'primary'"
                :stroke-width="6"
              />
              <div class="progress-detail">
                还需消费 ￥{{ getRequiredAmount(row) }}
              </div>
            </div>
            <div v-else class="max-level">
              <el-tag type="warning">已达最高等级</el-tag>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="注册时间" width="120">
          <template #default="{ row }">
            {{ formatDate(row.registerTime) }}
          </template>
        </el-table-column>

        <el-table-column label="最后活跃" width="120">
          <template #default="{ row }">
            {{ formatDate(row.lastActiveTime) }}
          </template>
        </el-table-column>

        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <div class="action-buttons">
              <el-button size="small" @click="viewMember(row)" :icon="View">
                查看
              </el-button>
              <el-button size="small" type="primary" @click="adjustLevel(row)" :icon="Edit">
                调级
              </el-button>
              <el-dropdown @command="(command) => handleMemberAction(command, row)">
                <el-button size="small" :icon="MoreFilled">
                  更多
                </el-button>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item command="giveCoupon" :icon="CopyDocument">
                      发放优惠券
                    </el-dropdown-item>
                    <el-dropdown-item command="adjustBalance" :icon="Money">
                      调整余额
                    </el-dropdown-item>
                    <el-dropdown-item command="viewOrders" :icon="List">
                      查看订单
                    </el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </div>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.size"
          :page-sizes="[10, 20, 50, 100]"
          :total="filteredMembers.length"
          layout="total, sizes, prev, pager, next, jumper"
        />
      </div>
    </div>

    <!-- 等级配置对话框 -->
    <el-dialog
      v-model="showDialog"
      :title="isEditLevel ? '编辑等级' : '添加等级'"
      width="60%"
    >
      <el-form
        ref="levelFormRef"
        :model="levelForm"
        :rules="levelRules"
        label-width="120px"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="等级名称" prop="name">
              <el-input v-model="levelForm.name" placeholder="请输入等级名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="等级图标" prop="icon">
              <el-input v-model="levelForm.icon" placeholder="请选择图标">
                <template #append>
                  <el-button @click="showIconPicker">选择</el-button>
                </template>
              </el-input>
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="升级条件">
          <el-row :gutter="10">
            <el-col :span="8">
              <el-input-number
                v-model="levelForm.conditions.totalAmount"
                :min="0"
                placeholder="累计消费金额"
              />
              <span class="input-suffix">元</span>
            </el-col>
            <el-col :span="8">
              <el-input-number
                v-model="levelForm.conditions.orderCount"
                :min="0"
                placeholder="订单数量"
              />
              <span class="input-suffix">笔</span>
            </el-col>
            <el-col :span="8">
              <el-input-number
                v-model="levelForm.conditions.inviteCount"
                :min="0"
                placeholder="邀请人数"
              />
              <span class="input-suffix">人</span>
            </el-col>
          </el-row>
        </el-form-item>

        <el-form-item label="专属权益">
          <div class="benefits-config">
            <div
              v-for="(benefit, index) in levelForm.benefits"
              :key="index"
              class="benefit-item"
            >
              <el-select v-model="benefit.type" placeholder="选择权益类型">
                <el-option label="折扣权益" value="discount" />
                <el-option label="积分翻倍" value="points" />
                <el-option label="免运费" value="shipping" />
                <el-option label="专属客服" value="service" />
                <el-option label="生日优惠" value="birthday" />
              </el-select>
              <el-input
                v-model="benefit.description"
                placeholder="权益描述"
                style="margin-left: 10px;"
              />
              <el-button
                @click="removeBenefit(index)"
                :icon="Delete"
                size="small"
                type="danger"
                style="margin-left: 10px;"
              />
            </div>
            <el-button @click="addBenefit" :icon="Plus" size="small">
              添加权益
            </el-button>
          </div>
        </el-form-item>
      </el-form>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="showDialog = false">取消</el-button>
          <el-button type="primary" @click="saveLevel" :loading="saving">
            保存
          </el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 会员详情对话框 -->
    <el-dialog
      v-model="showMemberDetail"
      title="会员详情"
      width="70%"
      center
    >
      <div class="member-detail">
        <el-row :gutter="20">
          <el-col :span="8">
            <div class="member-basic-info">
              <div class="member-avatar">
                <el-avatar :src="memberDetailData.avatar" :size="80">
                  {{ memberDetailData.nickname?.charAt(0) }}
                </el-avatar>
              </div>
              <div class="member-name">{{ memberDetailData.nickname }}</div>
              <div class="member-level-badge" :class="memberDetailData.memberLevel">
                {{ getLevelIcon(memberDetailData.memberLevel) }}
                {{ getLevelName(memberDetailData.memberLevel) }}
              </div>
            </div>
          </el-col>
          <el-col :span="16">
            <div class="member-stats-grid">
              <div class="stat-item">
                <div class="stat-label">注册时间</div>
                <div class="stat-value">{{ formatDate(memberDetailData.registerTime) }}</div>
              </div>
              <div class="stat-item">
                <div class="stat-label">最后活跃</div>
                <div class="stat-value">{{ formatDate(memberDetailData.lastActiveTime) }}</div>
              </div>
              <div class="stat-item">
                <div class="stat-label">累计消费</div>
                <div class="stat-value">￥{{ memberDetailData.totalAmount }}</div>
              </div>
              <div class="stat-item">
                <div class="stat-label">订单数量</div>
                <div class="stat-value">{{ memberDetailData.orderCount }} 笔</div>
              </div>
              <div class="stat-item">
                <div class="stat-label">平均客单价</div>
                <div class="stat-value">￥{{ (memberDetailData.totalAmount / Math.max(memberDetailData.orderCount, 1)).toFixed(0) }}</div>
              </div>
              <div class="stat-item">
                <div class="stat-label">账户余额</div>
                <div class="stat-value">￥{{ memberDetailData.balance || 0 }}</div>
              </div>
            </div>
          </el-col>
        </el-row>

        <el-divider>升级进度</el-divider>
        <div class="upgrade-section" v-if="getNextLevel(memberDetailData.memberLevel)">
          <div class="progress-info">
            <span>距离 {{ getLevelName(getNextLevel(memberDetailData.memberLevel)) }}</span>
            <span>{{ getUpgradeProgress(memberDetailData) }}%</span>
          </div>
          <el-progress
            :percentage="getUpgradeProgress(memberDetailData)"
            :status="getUpgradeProgress(memberDetailData) >= 100 ? 'success' : 'primary'"
            :stroke-width="10"
          />
          <div class="upgrade-tip">
            还需消费 ￥{{ getRequiredAmount(memberDetailData) }} 即可升级
          </div>
        </div>
        <div v-else class="max-level-tip">
          <el-tag type="warning" size="large">🏆 已达最高等级</el-tag>
        </div>
      </div>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="showMemberDetail = false">关闭</el-button>
          <el-button type="primary" @click="adjustLevel(memberDetailData)">
            调整等级
          </el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 会员订单对话框 -->
    <el-dialog
      v-model="showMemberOrders"
      :title="`${currentMemberOrders.nickname} 的订单记录`"
      width="80%"
      center
    >
      <div class="member-orders" v-loading="memberOrdersLoading">
        <div v-if="!memberOrdersLoading && memberOrdersList.length === 0" class="empty-orders">
          <el-empty description="暂无订单记录" />
        </div>
        <div v-else class="orders-list">
          <div
            v-for="order in memberOrdersList"
            :key="order.id"
            class="order-item"
          >
            <div class="order-header">
              <div class="order-info">
                <div class="order-id">订单号：{{ order.id }}</div>
                <div class="order-time">下单时间：{{ order.createTime }}</div>
              </div>
              <div class="order-status">
                <el-tag :type="getOrderStatusType(order.status)">
                  {{ order.statusText }}
                </el-tag>
              </div>
              <div class="order-amount">
                <span class="amount-label">订单金额：</span>
                <span class="amount-value">￥{{ order.totalAmount.toFixed(2) }}</span>
              </div>
            </div>
            <div class="order-products">
              <div
                v-for="(product, index) in order.products"
                :key="index"
                class="product-item"
              >
                <span class="product-name">{{ product.name }}</span>
                <span class="product-quantity">x{{ product.quantity }}</span>
                <span class="product-price">￥{{ product.price.toFixed(2) }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="showMemberOrders = false">关闭</el-button>
          <el-button type="primary" @click="exportMemberOrders">
            导出订单
          </el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 图标选择器弹窗 -->
    <el-dialog
      v-model="showIconPickerModal"
      title="选择图标"
      width="600px"
      @close="closeIconPicker"
    >
      <div class="icon-picker">
        <div class="icon-categories">
          <div class="category-title">常用图标</div>
          <div class="icon-grid">
            <div
              v-for="icon in ['🥉', '🥈', '🥇', '💎', '👑', '⭐', '🌟', '💫', '🎖️', '🏆', '🎯', '💎', '🔮', '💰', '💸', '💳', '🎁', '🎀', '🎊', '🎉']"
              :key="icon"
              class="icon-item"
              :class="{ selected: selectedIcon === icon }"
              @click="selectIcon(icon)"
            >
              {{ icon }}
            </div>
          </div>
        </div>

        <div class="icon-categories">
          <div class="category-title">表情图标</div>
          <div class="icon-grid">
            <div
              v-for="icon in ['😀', '😃', '😄', '😁', '😆', '😊', '😇', '🙂', '🙃', '😉', '😌', '😍', '🥰', '😘', '😗', '😙', '😚', '😋', '😛', '😝']"
              :key="icon"
              class="icon-item"
              :class="{ selected: selectedIcon === icon }"
              @click="selectIcon(icon)"
            >
              {{ icon }}
            </div>
          </div>
        </div>
      </div>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="closeIconPicker">取消</el-button>
          <el-button type="primary" @click="closeIconPicker" :disabled="!selectedIcon">
            确定
          </el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Plus, Refresh, Download, Edit, View, Delete, MoreFilled,
  CopyDocument, Money, List
} from '@element-plus/icons-vue'

// 响应式数据
const loading = ref(false)
const saving = ref(false)
const showDialog = ref(false)
const isEditLevel = ref(false)

// 会员详情相关
const showMemberDetail = ref(false)
const memberDetailData = ref({})

// 会员订单相关
const showMemberOrders = ref(false)
const currentMemberOrders = ref({})
const memberOrdersList = ref([])
const memberOrdersLoading = ref(false)

// 图标选择器相关
const showIconPickerModal = ref(false)
const selectedIcon = ref('')

// 筛选条件
const filters = reactive({
  level: '',
  dateRange: [],
  keyword: ''
})

// 分页
const pagination = reactive({
  page: 1,
  size: 20
})

// 会员统计数据
const memberStats = ref({
  bronze: { count: 15420, growth: 12.5 },
  silver: { count: 3280, growth: 8.3 },
  gold: { count: 890, growth: 15.2 },
  platinum: { count: 156, growth: 22.1 }
})

// 会员等级配置
const memberLevels = ref([
  {
    code: 'bronze',
    name: '青铜会员',
    icon: '🥉',
    enabled: true,
    conditions: {
      totalAmount: 0,
      orderCount: 0,
      inviteCount: 0
    },
    benefits: [
      { type: 'points', description: '购物积分 1:1' },
      { type: 'service', description: '在线客服支持' }
    ]
  },
  {
    code: 'silver',
    name: '白银会员',
    icon: '🥈',
    enabled: true,
    conditions: {
      totalAmount: 1000,
      orderCount: 5,
      inviteCount: 0
    },
    benefits: [
      { type: 'points', description: '购物积分 1.2:1' },
      { type: 'discount', description: '专享9.8折优惠' },
      { type: 'birthday', description: '生日专属优惠券' }
    ]
  },
  {
    code: 'gold',
    name: '黄金会员',
    icon: '🥇',
    enabled: true,
    conditions: {
      totalAmount: 5000,
      orderCount: 20,
      inviteCount: 3
    },
    benefits: [
      { type: 'points', description: '购物积分 1.5:1' },
      { type: 'discount', description: '专享9.5折优惠' },
      { type: 'shipping', description: '全场包邮' },
      { type: 'service', description: '专属客服' }
    ]
  },
  {
    code: 'platinum',
    name: '铂金会员',
    icon: '💎',
    enabled: true,
    conditions: {
      totalAmount: 20000,
      orderCount: 50,
      inviteCount: 10
    },
    benefits: [
      { type: 'points', description: '购物积分 2:1' },
      { type: 'discount', description: '专享9折优惠' },
      { type: 'shipping', description: '全场包邮+极速配送' },
      { type: 'service', description: '1V1专属客服' },
      { type: 'birthday', description: '生日惊喜大礼包' }
    ]
  }
])

// 会员列表数据
const members = ref([
  {
    id: 1,
    nickname: '张小明',
    avatar: 'https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png',
    phone: '138****1234',
    memberLevel: 'gold',
    totalAmount: 6580,
    orderCount: 23,
    balance: 258.60,
    registerTime: '2024-01-15T10:30:00',
    lastActiveTime: '2024-03-25T14:20:00'
  },
  {
    id: 2,
    nickname: '李美丽',
    avatar: null,
    phone: '139****5678',
    memberLevel: 'silver',
    totalAmount: 2340,
    orderCount: 12,
    balance: 89.50,
    registerTime: '2024-02-20T09:15:00',
    lastActiveTime: '2024-03-24T16:45:00'
  },
  {
    id: 3,
    nickname: '王大明',
    avatar: null,
    phone: '186****9999',
    memberLevel: 'platinum',
    totalAmount: 25800,
    orderCount: 68,
    balance: 1580.30,
    registerTime: '2023-08-12T08:20:00',
    lastActiveTime: '2024-03-26T11:30:00'
  },
  {
    id: 4,
    nickname: '赵小花',
    avatar: null,
    phone: '156****7777',
    memberLevel: 'bronze',
    totalAmount: 156,
    orderCount: 3,
    balance: 25.80,
    registerTime: '2024-03-20T16:45:00',
    lastActiveTime: '2024-03-25T09:15:00'
  }
])

// 等级表单
const levelForm = reactive({
  name: '',
  icon: '',
  conditions: {
    totalAmount: 0,
    orderCount: 0,
    inviteCount: 0
  },
  benefits: []
})

// 表单验证规则
const levelRules = {
  name: [
    { required: true, message: '请输入等级名称', trigger: 'blur' }
  ]
}

// 计算属性
const filteredMembers = computed(() => {
  let result = members.value

  if (filters.level) {
    result = result.filter(member => member.memberLevel === filters.level)
  }

  if (filters.keyword) {
    result = result.filter(member =>
      member.nickname.includes(filters.keyword) ||
      (member.phone && member.phone.includes(filters.keyword))
    )
  }

  return result
})

const paginatedMembers = computed(() => {
  const start = (pagination.page - 1) * pagination.size
  const end = start + pagination.size
  return filteredMembers.value.slice(start, end)
})

// 方法
const refreshData = async () => {
  try {
    loading.value = true
    // TODO: 调用API获取数据
    ElMessage.success('数据已刷新')
  } catch (error) {
    ElMessage.error('刷新失败：' + error.message)
  } finally {
    loading.value = false
  }
}

const showLevelDialog = () => {
  isEditLevel.value = false
  resetLevelForm()
  showDialog.value = true
}

const editLevel = (level) => {
  isEditLevel.value = true
  Object.assign(levelForm, JSON.parse(JSON.stringify(level)))
  showDialog.value = true
}

const saveLevel = async () => {
  try {
    saving.value = true
    // TODO: 调用API保存等级配置
    ElMessage.success(isEditLevel.value ? '等级更新成功' : '等级创建成功')
    showDialog.value = false
    await refreshData()
  } catch (error) {
    ElMessage.error('保存失败：' + error.message)
  } finally {
    saving.value = false
  }
}

const toggleLevel = async (level) => {
  try {
    // TODO: 调用API切换等级状态
    ElMessage.success(`${level.name}已${level.enabled ? '启用' : '禁用'}`)
  } catch (error) {
    ElMessage.error('操作失败：' + error.message)
    level.enabled = !level.enabled // 回滚状态
  }
}

const viewMember = (member) => {
  // 显示会员详情对话框
  memberDetailData.value = { ...member }
  showMemberDetail.value = true
}

const adjustLevel = async (member) => {
  try {
    const { value: newLevel } = await ElMessageBox.prompt(
      `当前等级：${getLevelName(member.memberLevel)}`,
      '调整会员等级',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        inputType: 'select',
        inputOptions: memberLevels.value.reduce((options, level) => {
          options[level.code] = level.name
          return options
        }, {})
      }
    )

    if (newLevel && newLevel !== member.memberLevel) {
      // TODO: 调用API调整会员等级
      member.memberLevel = newLevel
      ElMessage.success('会员等级调整成功')
    }
  } catch (error) {
    // 用户取消
  }
}

const handleMemberAction = async (command, member) => {
  switch (command) {
    case 'giveCoupon':
      await giveCouponToMember(member)
      break
    case 'adjustBalance':
      await adjustMemberBalance(member)
      break
    case 'viewOrders':
      await viewMemberOrders(member)
      break
  }
}

// 发放优惠券功能
const giveCouponToMember = async (member) => {
  try {
    const { value: couponData } = await ElMessageBox.prompt(
      `为会员 ${member.nickname} 发放优惠券`,
      '发放优惠券',
      {
        confirmButtonText: '发放',
        cancelButtonText: '取消',
        inputType: 'textarea',
        inputPlaceholder: '请输入优惠券信息\n格式：优惠券名称|金额|使用条件'
      }
    )

    if (couponData) {
      // 解析优惠券信息
      const [name, amount, condition] = couponData.split('|')

      if (!name || !amount) {
        ElMessage.error('优惠券信息格式不正确')
        return
      }

      // 模拟发放优惠券API调用
      await new Promise(resolve => setTimeout(resolve, 1000))

      // 记录到本地存储
      const couponRecord = {
        id: Date.now(),
        memberId: member.id,
        memberName: member.nickname,
        couponName: name.trim(),
        amount: parseFloat(amount.trim()) || 0,
        condition: condition?.trim() || '无条件',
        status: '已发放',
        createTime: new Date().toISOString(),
        validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() // 30天有效期
      }

      // 保存到本地存储
      const coupons = JSON.parse(localStorage.getItem('memberCoupons') || '[]')
      coupons.unshift(couponRecord)
      localStorage.setItem('memberCoupons', JSON.stringify(coupons))

      ElMessage.success(`已成功为 ${member.nickname} 发放优惠券: ${name}`)
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('发放优惠券失败：' + error.message)
    }
  }
}

// 调整余额功能
const adjustMemberBalance = async (member) => {
  try {
    const { value: adjustmentData } = await ElMessageBox.prompt(
      `当前余额：￥${member.balance || 0}\n请输入调整信息`,
      '调整会员余额',
      {
        confirmButtonText: '确认调整',
        cancelButtonText: '取消',
        inputType: 'textarea',
        inputPlaceholder: '格式：调整金额|调整原因\n例如：+100|充值奖励 或 -50|消费扣除'
      }
    )

    if (adjustmentData) {
      const [amountStr, reason] = adjustmentData.split('|')

      if (!amountStr || !reason) {
        ElMessage.error('调整信息格式不正确')
        return
      }

      const amount = parseFloat(amountStr.trim())
      if (isNaN(amount)) {
        ElMessage.error('调整金额必须是数字')
        return
      }

      // 模拟调整余额API调用
      await new Promise(resolve => setTimeout(resolve, 1000))

      // 更新会员余额
      const oldBalance = member.balance || 0
      const newBalance = oldBalance + amount

      if (newBalance < 0) {
        ElMessage.error('余额不足，无法扣除')
        return
      }

      member.balance = newBalance

      // 记录余额变动
      const balanceRecord = {
        id: Date.now(),
        memberId: member.id,
        memberName: member.nickname,
        type: amount > 0 ? '充值' : '扣除',
        amount: Math.abs(amount),
        oldBalance: oldBalance,
        newBalance: newBalance,
        reason: reason.trim(),
        operator: '管理员',
        createTime: new Date().toISOString()
      }

      // 保存到本地存储
      const balanceRecords = JSON.parse(localStorage.getItem('balanceRecords') || '[]')
      balanceRecords.unshift(balanceRecord)
      localStorage.setItem('balanceRecords', JSON.stringify(balanceRecords))

      ElMessage.success(`已成功调整 ${member.nickname} 的余额：${amount > 0 ? '+' : ''}${amount}`)
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('调整余额失败：' + error.message)
    }
  }
}

// 查看会员订单功能
const viewMemberOrders = async (member) => {
  try {
    // 设置当前查看的会员信息
    currentMemberOrders.value = member
    showMemberOrders.value = true

    // 模拟加载订单数据
    memberOrdersLoading.value = true
    await new Promise(resolve => setTimeout(resolve, 800))

    // 生成模拟订单数据
    const mockOrders = [
      {
        id: 'ORD2024032501',
        createTime: '2024-03-25 14:20:30',
        status: 'completed',
        statusText: '已完成',
        totalAmount: 299.00,
        products: [
          { name: '商品A', quantity: 2, price: 99.50 },
          { name: '商品B', quantity: 1, price: 100.00 }
        ]
      },
      {
        id: 'ORD2024032401',
        createTime: '2024-03-24 09:15:20',
        status: 'shipped',
        statusText: '已发货',
        totalAmount: 158.00,
        products: [
          { name: '商品C', quantity: 1, price: 158.00 }
        ]
      },
      {
        id: 'ORD2024032201',
        createTime: '2024-03-22 16:45:10',
        status: 'paid',
        statusText: '已支付',
        totalAmount: 78.50,
        products: [
          { name: '商品D', quantity: 3, price: 26.17 }
        ]
      }
    ]

    memberOrdersList.value = mockOrders
    memberOrdersLoading.value = false

  } catch (error) {
    memberOrdersLoading.value = false
    ElMessage.error('加载订单数据失败：' + error.message)
  }
}

const addBenefit = () => {
  levelForm.benefits.push({
    type: '',
    description: ''
  })
}

const removeBenefit = (index) => {
  levelForm.benefits.splice(index, 1)
}

const resetLevelForm = () => {
  Object.assign(levelForm, {
    name: '',
    icon: '',
    conditions: {
      totalAmount: 0,
      orderCount: 0,
      inviteCount: 0
    },
    benefits: []
  })
}

const applyFilters = () => {
  pagination.page = 1
}

const resetFilters = () => {
  Object.assign(filters, {
    level: '',
    dateRange: [],
    keyword: ''
  })
  pagination.page = 1
}

const exportData = () => {
  try {
    // 获取会员数据
    const membersData = filteredMembers.value

    if (membersData.length === 0) {
      ElMessage.warning('暂无会员数据可导出')
      return
    }

    // 构建导出数据
    const exportData = []

    membersData.forEach(member => {
      exportData.push({
        memberId: member.id,
        nickname: member.nickname,
        phone: member.phone || '未填写',
        memberLevel: getLevelName(member.memberLevel),
        totalAmount: member.totalAmount,
        orderCount: member.orderCount,
        balance: member.balance,
        registerTime: formatDate(member.registerTime),
        lastActiveTime: formatDate(member.lastActiveTime),
        memberStatus: member.balance > 0 ? '活跃' : '普通'
      })
    })

    // 构建CSV头部
    const csvHeaders = [
      '会员ID',
      '昵称',
      '手机号',
      '会员等级',
      '累计消费',
      '订单数量',
      '账户余额',
      '注册时间',
      '最后活跃',
      '会员状态'
    ]

    // 构建CSV内容
    const csvRows = exportData.map(row => [
      row.memberId,
      `"${row.nickname}"`,
      row.phone,
      row.memberLevel,
      row.totalAmount,
      row.orderCount,
      row.balance,
      row.registerTime,
      row.lastActiveTime,
      row.memberStatus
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
    link.setAttribute('download', `会员数据导出_${dateStr}.csv`)

    // 触发下载
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)

    // 清理资源
    URL.revokeObjectURL(url)

    // 显示成功消息
    ElMessage.success(`成功导出 ${exportData.length} 条会员数据！`)

    // 记录操作日志
    console.log('会员数据导出成功', {
      exportTime: new Date().toISOString(),
      recordCount: exportData.length,
      filterConditions: {
        level: filters.level || '全部',
        keyword: filters.keyword || '无'
      },
      operator: '管理员'
    })

  } catch (error) {
    console.error('导出会员数据失败:', error)
    ElMessage.error('导出失败：' + error.message)
  }
}

const showIconPicker = () => {
  showIconPickerModal.value = true
}

// 选择图标
const selectIcon = (icon) => {
  selectedIcon.value = icon
  levelForm.icon = icon
  showIconPickerModal.value = false
  ElMessage.success(`已选择图标: ${icon}`)
}

// 关闭图标选择器
const closeIconPicker = () => {
  showIconPickerModal.value = false
}

// 工具方法
const getLevelIcon = (level) => {
  const icons = {
    bronze: '🥉',
    silver: '🥈',
    gold: '🥇',
    platinum: '💎'
  }
  return icons[level] || '👤'
}

const getLevelName = (level) => {
  const names = {
    bronze: '青铜会员',
    silver: '白银会员',
    gold: '黄金会员',
    platinum: '铂金会员'
  }
  return names[level] || '未知等级'
}

const getBenefitIcon = (type) => {
  const icons = {
    discount: '💰',
    points: '⭐',
    shipping: '🚚',
    service: '👨‍💼',
    birthday: '🎂'
  }
  return icons[type] || '🎁'
}

const getNextLevel = (currentLevel) => {
  const levels = ['bronze', 'silver', 'gold', 'platinum']
  const currentIndex = levels.indexOf(currentLevel)
  return currentIndex < levels.length - 1 ? levels[currentIndex + 1] : null
}

const getUpgradeProgress = (member) => {
  const nextLevel = getNextLevel(member.memberLevel)
  if (!nextLevel) return 100

  const nextLevelConfig = memberLevels.value.find(l => l.code === nextLevel)
  if (!nextLevelConfig) return 0

  const required = nextLevelConfig.conditions.totalAmount
  if (required === 0) return 100

  return Math.min(Math.round((member.totalAmount / required) * 100), 100)
}

const getRequiredAmount = (member) => {
  const nextLevel = getNextLevel(member.memberLevel)
  if (!nextLevel) return 0

  const nextLevelConfig = memberLevels.value.find(l => l.code === nextLevel)
  if (!nextLevelConfig) return 0

  return Math.max(nextLevelConfig.conditions.totalAmount - member.totalAmount, 0)
}

const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString('zh-CN')
}

const getOrderStatusType = (status) => {
  const statusMap = {
    pending: 'info',
    paid: 'warning',
    shipped: 'primary',
    completed: 'success',
    cancelled: 'danger'
  }
  return statusMap[status] || 'info'
}

const exportMemberOrders = () => {
  try {
    const member = currentMemberOrders.value
    const orders = memberOrdersList.value

    if (orders.length === 0) {
      ElMessage.warning('暂无订单数据可导出')
      return
    }

    // 构建CSV内容
    const csvHeader = ['订单号', '下单时间', '订单状态', '订单金额', '商品信息']
    const csvRows = orders.map(order => [
      order.id,
      order.createTime,
      order.statusText,
      `￥${order.totalAmount.toFixed(2)}`,
      order.products.map(p => `${p.name}(x${p.quantity})`).join(';')
    ])

    const csvContent = [csvHeader, ...csvRows]
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n')

    // 创建下载链接
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${member.nickname}_订单记录_${new Date().toISOString().split('T')[0]}.csv`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)

    ElMessage.success('订单数据导出成功')
  } catch (error) {
    ElMessage.error('导出失败：' + error.message)
  }
}

// 生命周期
onMounted(() => {
  refreshData()
})
</script>

<style scoped>
.member-management {
  padding: 20px;
}

.page-header {
  margin-bottom: 20px;
}

.page-header h1 {
  margin: 0 0 8px 0;
  font-size: 24px;
  color: #303133;
}

.page-header p {
  margin: 0;
  color: #909399;
  font-size: 14px;
}

.toolbar {
  margin-bottom: 20px;
  display: flex;
  gap: 12px;
}

.member-overview {
  margin-bottom: 30px;
}

.stats-card {
  padding: 20px;
  border-radius: 12px;
  background: white;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  gap: 16px;
}

.stats-card.bronze {
  border-left: 4px solid #cd7f32;
}

.stats-card.silver {
  border-left: 4px solid #c0c0c0;
}

.stats-card.gold {
  border-left: 4px solid #ffd700;
}

.stats-card.platinum {
  border-left: 4px solid #e5e4e2;
}

.stats-icon {
  font-size: 32px;
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: rgba(64, 158, 255, 0.1);
}

.stats-title {
  font-size: 14px;
  color: #909399;
  margin-bottom: 4px;
}

.stats-number {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
  margin-bottom: 4px;
}

.stats-growth {
  font-size: 12px;
  color: #67c23a;
}

.level-config {
  margin-bottom: 30px;
  background: white;
  border-radius: 12px;
  padding: 24px;
}

.level-config h3 {
  margin: 0 0 20px 0;
  color: #303133;
  font-size: 18px;
}

.level-list {
  display: grid;
  gap: 20px;
}

.level-card {
  border: 2px solid #ebeef5;
  border-radius: 12px;
  padding: 20px;
  transition: all 0.3s;
}

.level-card.active {
  border-color: #409eff;
  box-shadow: 0 2px 12px rgba(64, 158, 255, 0.1);
}

.level-header {
  display: flex;
  justify-content: between;
  align-items: center;
  margin-bottom: 16px;
}

.level-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.level-icon {
  font-size: 24px;
}

.level-name {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.level-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.level-content {
  display: grid;
  grid-template-columns: 1fr 2fr;
  gap: 24px;
}

.level-conditions h4,
.level-benefits h4 {
  margin: 0 0 12px 0;
  color: #606266;
  font-size: 14px;
}

.level-conditions ul {
  margin: 0;
  padding-left: 16px;
  color: #606266;
}

.level-conditions li {
  margin-bottom: 4px;
}

.benefits-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 12px;
}

.benefit-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  background: #f8f9fa;
  border-radius: 6px;
}

.benefit-icon {
  font-size: 16px;
}

.benefit-text {
  font-size: 12px;
  color: #606266;
}

.member-list {
  background: white;
  border-radius: 12px;
  padding: 24px;
}

.member-list h3 {
  margin: 0 0 20px 0;
  color: #303133;
  font-size: 18px;
}

.filter-section {
  margin-bottom: 20px;
  padding: 16px;
  background: #f8f9fa;
  border-radius: 8px;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-details {
  display: flex;
  flex-direction: column;
}

.user-name {
  font-weight: 600;
  color: #303133;
}

.user-phone {
  font-size: 12px;
  color: #909399;
}

.member-level {
  text-align: center;
}

.level-badge {
  font-size: 20px;
  margin-bottom: 4px;
}

.level-name {
  font-size: 12px;
  color: #606266;
}

.consumption-stats {
  font-size: 12px;
}

.total-amount {
  color: #303133;
  font-weight: 600;
  margin-bottom: 2px;
}

.order-count,
.avg-amount {
  color: #909399;
  margin-bottom: 2px;
}

.upgrade-progress {
  text-align: center;
}

.progress-text {
  font-size: 12px;
  color: #606266;
  margin-bottom: 8px;
}

.progress-detail {
  font-size: 11px;
  color: #909399;
  margin-top: 4px;
}

.max-level {
  text-align: center;
}

.action-buttons {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.pagination-wrapper {
  margin-top: 20px;
  text-align: center;
}

.benefits-config {
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  padding: 12px;
}

.benefits-config .benefit-item {
  display: flex;
  align-items: center;
  margin-bottom: 8px;
}

.input-suffix {
  margin-left: 8px;
  color: #909399;
  font-size: 12px;
}

/* 会员详情对话框样式 */
.member-detail {
  padding: 20px 0;
}

.member-basic-info {
  text-align: center;
  padding: 20px;
  background: #f8f9fa;
  border-radius: 12px;
}

.member-avatar {
  margin-bottom: 16px;
}

.member-name {
  font-size: 18px;
  font-weight: bold;
  color: #303133;
  margin-bottom: 12px;
}

.member-level-badge {
  display: inline-block;
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 14px;
  font-weight: 600;
  color: white;
}

.member-level-badge.bronze {
  background: linear-gradient(45deg, #cd7f32, #b8860b);
}

.member-level-badge.silver {
  background: linear-gradient(45deg, #c0c0c0, #a8a8a8);
}

.member-level-badge.gold {
  background: linear-gradient(45deg, #ffd700, #ffa500);
}

.member-level-badge.platinum {
  background: linear-gradient(45deg, #e5e4e2, #d3d3d3);
}

.member-stats-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.stat-item {
  padding: 16px;
  background: white;
  border: 1px solid #ebeef5;
  border-radius: 8px;
  text-align: center;
}

.stat-label {
  font-size: 14px;
  color: #909399;
  margin-bottom: 8px;
}

.stat-value {
  font-size: 18px;
  font-weight: bold;
  color: #303133;
}

.upgrade-section {
  padding: 20px;
  background: #f8f9fa;
  border-radius: 8px;
  margin-top: 16px;
}

.progress-info {
  display: flex;
  justify-content: space-between;
  margin-bottom: 12px;
  font-size: 14px;
  color: #606266;
}

.upgrade-tip {
  text-align: center;
  margin-top: 8px;
  font-size: 12px;
  color: #909399;
}

.max-level-tip {
  text-align: center;
  padding: 20px;
}

/* 会员订单对话框样式 */
.member-orders {
  min-height: 400px;
}

.empty-orders {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 400px;
}

.orders-list {
  max-height: 500px;
  overflow-y: auto;
}

.order-item {
  border: 1px solid #ebeef5;
  border-radius: 8px;
  margin-bottom: 16px;
  overflow: hidden;
}

.order-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  background: #f8f9fa;
  border-bottom: 1px solid #ebeef5;
}

.order-info {
  flex: 1;
}

.order-id {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 4px;
}

.order-time {
  font-size: 12px;
  color: #909399;
}

.order-status {
  margin: 0 20px;
}

.order-amount {
  text-align: right;
}

.amount-label {
  font-size: 12px;
  color: #909399;
}

.amount-value {
  font-size: 16px;
  font-weight: bold;
  color: #e6a23c;
  margin-left: 4px;
}

.order-products {
  padding: 16px 20px;
  background: white;
}

.product-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid #f5f7fa;
}

.product-item:last-child {
  border-bottom: none;
}

.product-name {
  flex: 1;
  font-size: 14px;
  color: #303133;
}

.product-quantity {
  color: #909399;
  margin: 0 16px;
  font-size: 12px;
}

.product-price {
  font-size: 14px;
  font-weight: 600;
  color: #e6a23c;
}

/* 图标选择器样式 */
.icon-picker {
  max-height: 400px;
  overflow-y: auto;
}

.icon-categories {
  margin-bottom: 20px;
}

.category-title {
  font-size: 14px;
  font-weight: 500;
  color: #303133;
  margin-bottom: 12px;
  padding: 8px 0;
  border-bottom: 1px solid #e4e7ed;
}

.icon-grid {
  display: grid;
  grid-template-columns: repeat(10, 1fr);
  gap: 8px;
}

.icon-item {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  border: 2px solid #e4e7ed;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
  background-color: #fff;
}

.icon-item:hover {
  border-color: #409eff;
  background-color: #ecf5ff;
  transform: scale(1.1);
}

.icon-item.selected {
  border-color: #409eff;
  background-color: #409eff;
  color: white;
}
</style>