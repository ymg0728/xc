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
    registerTime: '2024-02-20T09:15:00',
    lastActiveTime: '2024-03-24T16:45:00'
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
  // TODO: 打开会员详情页面
  ElMessage.info('会员详情功能开发中')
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
      // TODO: 发放优惠券
      ElMessage.info('发放优惠券功能开发中')
      break
    case 'adjustBalance':
      // TODO: 调整余额
      ElMessage.info('调整余额功能开发中')
      break
    case 'viewOrders':
      // TODO: 查看订单
      ElMessage.info('查看订单功能开发中')
      break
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
  // TODO: 导出会员数据
  ElMessage.success('导出功能开发中')
}

const showIconPicker = () => {
  // TODO: 显示图标选择器
  ElMessage.info('图标选择器开发中')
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
</style>