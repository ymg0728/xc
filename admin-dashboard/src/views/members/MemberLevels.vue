<template>
  <div class="member-levels-management">
    <!-- 页面标题 -->
    <div class="page-header">
      <h1>👑 会员等级管理系统</h1>
      <p>全面的会员等级和权益管理，与微信小程序前台会员系统深度同步</p>
    </div>

    <!-- 会员统计卡片 -->
    <div class="stats-section">
      <div class="stats-grid">
        <div v-for="stat in memberStats" :key="stat.key" class="stat-card">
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
        <button class="btn btn-primary" @click="showAddLevelModal">
          ➕ 新增等级
        </button>
        <button class="btn btn-secondary" @click="syncMemberData" :disabled="loading">
          🔄 同步前台数据 {{ loading ? '(同步中...)' : '' }}
        </button>
        <button class="btn btn-warning" @click="exportLevelData">
          📥 导出数据
        </button>
        <button class="btn btn-info" @click="previewFrontend">
          👁️ 预览前台效果
        </button>
      </div>
      <div class="toolbar-right">
        <input
          type="search"
          v-model="searchQuery"
          placeholder="🔍 搜索等级..."
          class="search-input"
          @input="searchLevels"
        />
        <select v-model="statusFilter" @change="filterLevels" class="filter-select">
          <option value="">全部状态</option>
          <option value="active">启用中</option>
          <option value="inactive">已禁用</option>
        </select>
      </div>
    </div>

    <!-- 等级列表 -->
    <div class="levels-section">
      <div class="section-header">
        <h3>📋 会员等级列表</h3>
        <div class="section-actions">
          <button class="btn btn-sm" @click="toggleViewMode">
            {{ viewMode === 'grid' ? '📋 列表视图' : '🔲 卡片视图' }}
          </button>
        </div>
      </div>

      <!-- 卡片视图 -->
      <div v-if="viewMode === 'grid'" class="levels-grid">
        <div v-for="level in filteredLevels" :key="level.id" class="level-card" :class="level.status">
          <div class="level-header">
            <div class="level-badge" :style="{ backgroundColor: level.color }">
              <span class="level-icon">{{ level.icon }}</span>
              <span class="level-name">{{ level.name }}</span>
            </div>
            <div class="level-actions">
              <button class="btn-icon" @click="editLevel(level)" title="编辑">✏️</button>
              <button class="btn-icon" @click="toggleLevelStatus(level)"
                      :title="level.status === 'active' ? '禁用' : '启用'">
                {{ level.status === 'active' ? '🔴' : '🟢' }}
              </button>
              <button class="btn-icon" @click="deleteLevel(level)" title="删除">🗑️</button>
            </div>
          </div>

          <div class="level-content">
            <div class="level-info">
              <div class="info-item">
                <span class="info-label">升级条件:</span>
                <span class="info-value">消费满 ¥{{ level.upgradeAmount }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">当前人数:</span>
                <span class="info-value">{{ level.memberCount }} 人</span>
              </div>
              <div class="info-item">
                <span class="info-label">折扣优惠:</span>
                <span class="info-value">{{ level.discount }}折</span>
              </div>
              <div class="info-item">
                <span class="info-label">积分倍率:</span>
                <span class="info-value">{{ level.pointsMultiplier }}倍</span>
              </div>
            </div>

            <div class="level-privileges">
              <h4>🎁 专属权益</h4>
              <div class="privileges-list">
                <span v-for="privilege in level.privileges" :key="privilege" class="privilege-tag">
                  {{ privilege }}
                </span>
              </div>
            </div>

            <div class="level-description">
              <p>{{ level.description }}</p>
            </div>
          </div>

          <div class="level-footer">
            <div class="level-stats">
              <span class="stat-item">📈 本月新增: {{ level.monthlyGrowth }}</span>
              <span class="stat-item">💰 人均消费: ¥{{ level.avgSpending }}</span>
            </div>
            <div class="level-status">
              <span class="status-badge" :class="level.status">
                {{ level.status === 'active' ? '✅ 启用中' : '❌ 已禁用' }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- 列表视图 -->
      <div v-else class="levels-table-container">
        <table class="levels-table">
          <thead>
            <tr>
              <th>等级信息</th>
              <th>升级条件</th>
              <th>会员权益</th>
              <th>当前人数</th>
              <th>状态</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="level in filteredLevels" :key="level.id">
              <td>
                <div class="level-basic-info">
                  <span class="level-icon">{{ level.icon }}</span>
                  <div class="level-details">
                    <div class="level-name">{{ level.name }}</div>
                    <div class="level-description-short">{{ level.description }}</div>
                  </div>
                </div>
              </td>
              <td>
                <div class="upgrade-conditions">
                  <div>消费满 <strong>¥{{ level.upgradeAmount }}</strong></div>
                  <div class="small-text">积分倍率: {{ level.pointsMultiplier }}倍</div>
                </div>
              </td>
              <td>
                <div class="privileges-summary">
                  <div>{{ level.discount }}折优惠</div>
                  <div class="small-text">{{ level.privileges.length }}项特权</div>
                </div>
              </td>
              <td>
                <div class="member-count">
                  <div class="count-number">{{ level.memberCount }}</div>
                  <div class="count-trend" :class="level.monthlyGrowth > 0 ? 'positive' : 'negative'">
                    {{ level.monthlyGrowth > 0 ? '+' : '' }}{{ level.monthlyGrowth }}
                  </div>
                </div>
              </td>
              <td>
                <span class="status-badge" :class="level.status">
                  {{ level.status === 'active' ? '启用' : '禁用' }}
                </span>
              </td>
              <td>
                <div class="table-actions">
                  <button class="btn btn-sm btn-primary" @click="editLevel(level)">编辑</button>
                  <button class="btn btn-sm" @click="toggleLevelStatus(level)"
                          :class="level.status === 'active' ? 'btn-warning' : 'btn-success'">
                    {{ level.status === 'active' ? '禁用' : '启用' }}
                  </button>
                  <button class="btn btn-sm btn-danger" @click="deleteLevel(level)">删除</button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- 等级管理模态框 -->
    <div v-if="showModal" class="modal-overlay" @click="closeModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>{{ isEditMode ? '✏️ 编辑等级' : '➕ 新增等级' }}</h3>
          <button class="modal-close" @click="closeModal">✕</button>
        </div>

        <div class="modal-body">
          <form @submit.prevent="saveLevelData">
            <div class="form-grid">
              <div class="form-group">
                <label>等级名称 *</label>
                <input type="text" v-model="currentLevel.name" required placeholder="如：黄金会员">
              </div>

              <div class="form-group">
                <label>等级图标 *</label>
                <div class="icon-selector">
                  <button type="button" v-for="icon in availableIcons" :key="icon"
                          class="icon-option" :class="{ active: currentLevel.icon === icon }"
                          @click="currentLevel.icon = icon">
                    {{ icon }}
                  </button>
                </div>
              </div>

              <div class="form-group">
                <label>等级颜色 *</label>
                <div class="color-selector">
                  <button type="button" v-for="color in availableColors" :key="color"
                          class="color-option" :style="{ backgroundColor: color }"
                          :class="{ active: currentLevel.color === color }"
                          @click="currentLevel.color = color">
                  </button>
                </div>
              </div>

              <div class="form-group">
                <label>升级金额 (元) *</label>
                <input type="number" v-model="currentLevel.upgradeAmount" required min="0" step="0.01">
              </div>

              <div class="form-group">
                <label>折扣比例 (折) *</label>
                <input type="number" v-model="currentLevel.discount" required min="1" max="10" step="0.1">
              </div>

              <div class="form-group">
                <label>积分倍率 *</label>
                <input type="number" v-model="currentLevel.pointsMultiplier" required min="1" step="0.1">
              </div>
            </div>

            <div class="form-group">
              <label>等级描述 *</label>
              <textarea v-model="currentLevel.description" required rows="3"
                       placeholder="请描述该等级的特色和优势"></textarea>
            </div>

            <div class="form-group">
              <label>专属权益</label>
              <div class="privileges-editor">
                <div v-for="(privilege, index) in currentLevel.privileges" :key="index" class="privilege-item">
                  <input type="text" v-model="currentLevel.privileges[index]" placeholder="输入权益描述">
                  <button type="button" @click="removePrivilege(index)" class="remove-btn">✕</button>
                </div>
                <button type="button" @click="addPrivilege" class="add-privilege-btn">+ 添加权益</button>
              </div>
            </div>

            <div class="form-group">
              <label>
                <input type="checkbox" v-model="currentLevel.isDefault">
                设为默认等级 (新用户注册时的初始等级)
              </label>
            </div>

            <div class="form-actions">
              <button type="button" @click="closeModal" class="btn btn-secondary">取消</button>
              <button type="submit" class="btn btn-primary" :disabled="saving">
                {{ saving ? '保存中...' : (isEditMode ? '更新' : '创建') }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>

    <!-- 前台预览模态框 -->
    <div v-if="showPreviewModal" class="modal-overlay" @click="closePreviewModal">
      <div class="modal-content preview-modal" @click.stop>
        <div class="modal-header">
          <h3>👁️ 前台效果预览</h3>
          <button class="modal-close" @click="closePreviewModal">✕</button>
        </div>
        <div class="modal-body">
          <div class="preview-container">
            <div class="phone-frame">
              <div class="phone-screen">
                <div class="preview-header">
                  <h4>🏆 会员等级</h4>
                </div>
                <div class="preview-levels">
                  <div v-for="level in activeLevels" :key="level.id" class="preview-level-card">
                    <div class="preview-level-badge" :style="{ backgroundColor: level.color }">
                      <span>{{ level.icon }}</span>
                      <span>{{ level.name }}</span>
                    </div>
                    <div class="preview-level-info">
                      <div>升级条件: ¥{{ level.upgradeAmount }}</div>
                      <div>享受{{ level.discount }}折优惠</div>
                      <div>积分{{ level.pointsMultiplier }}倍</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'

// 响应式数据
const loading = ref(false)
const saving = ref(false)
const searchQuery = ref('')
const statusFilter = ref('')
const viewMode = ref('grid') // 'grid' 或 'table'
const showModal = ref(false)
const showPreviewModal = ref(false)
const isEditMode = ref(false)

// 会员等级数据
// 🔄 统一前后台会员制度 - 4个等级保持一致
const memberLevels = ref([
  {
    id: 1,
    level: 'bronze',
    name: '青铜会员',
    icon: '🥉',
    color: '#CD7F32',
    upgradeAmount: 0,
    discount: 9.9, // 后台使用"折"表示，前台会自动转换为乘法形式
    pointsMultiplier: 1.0,
    memberCount: 1248,
    monthlyGrowth: 156,
    avgSpending: 89.50,
    status: 'active',
    isDefault: true,
    description: '新用户默认等级，享受基础会员权益',
    privileges: ['生日特权', '积分奖励', '专属客服']
  },
  {
    id: 2,
    level: 'silver',
    name: '白银会员',
    icon: '🥈',
    color: '#C0C0C0',
    upgradeAmount: 1000,
    discount: 9.5,
    pointsMultiplier: 1.2,
    memberCount: 892,
    monthlyGrowth: 89,
    avgSpending: 234.80,
    status: 'active',
    isDefault: false,
    description: '消费满1000元即可升级，享受更多优惠特权',
    privileges: ['生日特权', '积分奖励', '专属客服', '免运费', '优先发货']
  },
  {
    id: 3,
    level: 'gold',
    name: '黄金会员',
    icon: '🥇',
    color: '#FFD700',
    upgradeAmount: 5000,
    discount: 9.0,
    pointsMultiplier: 1.5,
    memberCount: 456,
    monthlyGrowth: 45,
    avgSpending: 567.20,
    status: 'active',
    isDefault: false,
    description: '高级会员享受黄金特权，购物更划算',
    privileges: ['生日特权', '积分奖励', '专属客服', '免运费', '优先发货', '专属折扣', '节日礼品']
  },
  {
    id: 4,
    level: 'platinum',
    name: '铂金会员',
    icon: '💎',
    color: '#E5E4E2',
    upgradeAmount: 15000,
    discount: 8.5,
    pointsMultiplier: 2.0,
    memberCount: 123,
    monthlyGrowth: 12,
    avgSpending: 1234.50,
    status: 'active',
    isDefault: false,
    description: '顶级会员享受铂金尊贵特权，购物体验全面升级',
    privileges: ['生日特权', '积分奖励', '专属客服', '免运费', '优先发货', '专属折扣', '节日礼品', '尊享服务', '优先退换']
  }
])

// 当前编辑的等级
const currentLevel = ref({
  name: '',
  icon: '🥉',
  color: '#CD7F32',
  upgradeAmount: 0,
  discount: 9.9,
  pointsMultiplier: 1.0,
  description: '',
  privileges: ['生日特权'],
  isDefault: false,
  status: 'active'
})

// 可选图标和颜色
const availableIcons = ['🥉', '🥈', '🥇', '💎', '💍', '👑', '🏆', '⭐', '🌟', '✨']
const availableColors = ['#CD7F32', '#C0C0C0', '#FFD700', '#E5E4E2', '#B9F2FF', '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FECA57']

// 统计数据
const memberStats = computed(() => [
  {
    key: 'total',
    icon: '👥',
    value: memberLevels.value.reduce((sum, level) => sum + level.memberCount, 0),
    label: '总会员数',
    trend: 8.5
  },
  {
    key: 'levels',
    icon: '📊',
    value: memberLevels.value.filter(level => level.status === 'active').length,
    label: '启用等级',
    trend: 2.1
  },
  {
    key: 'growth',
    icon: '📈',
    value: memberLevels.value.reduce((sum, level) => sum + level.monthlyGrowth, 0),
    label: '本月新增',
    trend: 12.3
  },
  {
    key: 'revenue',
    icon: '💰',
    value: '¥' + (memberLevels.value.reduce((sum, level) => sum + (level.avgSpending * level.memberCount), 0) / 1000).toFixed(1) + 'K',
    label: '会员消费',
    trend: 15.7
  }
])

// 计算属性
const filteredLevels = computed(() => {
  let filtered = memberLevels.value

  // 搜索过滤
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    filtered = filtered.filter(level =>
      level.name.toLowerCase().includes(query) ||
      level.description.toLowerCase().includes(query)
    )
  }

  // 状态过滤
  if (statusFilter.value) {
    filtered = filtered.filter(level => level.status === statusFilter.value)
  }

  return filtered
})

const activeLevels = computed(() => {
  return memberLevels.value.filter(level => level.status === 'active')
})

// 方法
const showAddLevelModal = () => {
  isEditMode.value = false
  currentLevel.value = {
    name: '',
    icon: '🥉',
    color: '#CD7F32',
    upgradeAmount: 0,
    discount: 9.9,
    pointsMultiplier: 1.0,
    description: '',
    privileges: ['生日特权'],
    isDefault: false,
    status: 'active'
  }
  showModal.value = true
}

const editLevel = (level) => {
  isEditMode.value = true
  currentLevel.value = { ...level }
  showModal.value = true
}

const closeModal = () => {
  showModal.value = false
  isEditMode.value = false
}

const closePreviewModal = () => {
  showPreviewModal.value = false
}

const saveLevelData = async () => {
  saving.value = true

  try {
    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 1000))

    if (isEditMode.value) {
      const index = memberLevels.value.findIndex(level => level.id === currentLevel.value.id)
      if (index !== -1) {
        memberLevels.value[index] = { ...currentLevel.value }
      }
    } else {
      const newLevel = {
        ...currentLevel.value,
        id: Date.now(),
        memberCount: 0,
        monthlyGrowth: 0,
        avgSpending: 0
      }
      memberLevels.value.push(newLevel)
    }

    closeModal()
    // 这里应该调用API更新后台数据

  } catch (error) {
    console.error('保存失败:', error)
  } finally {
    saving.value = false
  }
}

const deleteLevel = async (level) => {
  if (level.isDefault) {
    alert('默认等级不能删除')
    return
  }

  if (level.memberCount > 0) {
    if (!confirm(`该等级还有 ${level.memberCount} 个会员，确定要删除吗？删除后这些会员将被降级到默认等级。`)) {
      return
    }
  }

  if (confirm('确定要删除这个会员等级吗？')) {
    const index = memberLevels.value.findIndex(l => l.id === level.id)
    if (index !== -1) {
      memberLevels.value.splice(index, 1)
    }
  }
}

const toggleLevelStatus = async (level) => {
  if (level.isDefault && level.status === 'active') {
    alert('默认等级不能禁用')
    return
  }

  level.status = level.status === 'active' ? 'inactive' : 'active'
  // 这里应该调用API更新状态
}

const addPrivilege = () => {
  currentLevel.value.privileges.push('')
}

const removePrivilege = (index) => {
  currentLevel.value.privileges.splice(index, 1)
}

const toggleViewMode = () => {
  viewMode.value = viewMode.value === 'grid' ? 'table' : 'grid'
}

const searchLevels = () => {
  // 搜索在computed中处理
}

const filterLevels = () => {
  // 过滤在computed中处理
}

const syncMemberData = async () => {
  loading.value = true
  try {
    // 模拟同步前台数据
    await new Promise(resolve => setTimeout(resolve, 2000))
    console.log('同步前台会员数据完成')
  } finally {
    loading.value = false
  }
}

const exportLevelData = () => {
  console.log('导出会员等级数据')
}

const previewFrontend = () => {
  showPreviewModal.value = true
}

// 组件挂载
onMounted(() => {
  console.log('会员等级管理页面加载完成')
})
</script>

<style scoped>
/* 基础样式 */
.member-levels-management {
  padding: 0;
  background: #f5f5f5;
  min-height: 100vh;
}

/* 页面标题 */
.page-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 40px;
  margin-bottom: 30px;
}

.page-header h1 {
  margin: 0 0 10px 0;
  font-size: 28px;
  font-weight: 600;
}

.page-header p {
  margin: 0;
  opacity: 0.9;
  font-size: 16px;
}

/* 统计卡片 */
.stats-section {
  margin-bottom: 30px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  padding: 0 20px;
}

.stat-card {
  background: white;
  padding: 24px;
  border-radius: 12px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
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
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 50%;
  margin-right: 16px;
}

.stat-content {
  flex: 1;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  color: #2c3e50;
  margin-bottom: 4px;
}

.stat-label {
  color: #666;
  font-size: 14px;
  margin-bottom: 4px;
}

.stat-trend {
  font-size: 12px;
  font-weight: 500;
}

.stat-trend.positive {
  color: #27ae60;
}

.stat-trend.negative {
  color: #e74c3c;
}

/* 工具栏 */
.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
  padding: 0 20px;
  gap: 20px;
}

.toolbar-left,
.toolbar-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.btn {
  padding: 10px 16px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.2s ease;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.btn-primary {
  background: #667eea;
  color: white;
}

.btn-primary:hover {
  background: #5a6fd8;
}

.btn-secondary {
  background: #6c757d;
  color: white;
}

.btn-warning {
  background: #ffc107;
  color: #212529;
}

.btn-info {
  background: #17a2b8;
  color: white;
}

.btn-success {
  background: #28a745;
  color: white;
}

.btn-danger {
  background: #dc3545;
  color: white;
}

.btn-sm {
  padding: 6px 12px;
  font-size: 12px;
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.search-input {
  padding: 10px 16px;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 14px;
  width: 200px;
}

.filter-select {
  padding: 10px 16px;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 14px;
  background: white;
}

/* 等级列表区域 */
.levels-section {
  background: white;
  margin: 0 20px;
  border-radius: 12px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 1px solid #eee;
}

.section-header h3 {
  margin: 0;
  font-size: 18px;
  color: #2c3e50;
}

.section-actions {
  display: flex;
  gap: 10px;
}

/* 卡片视图 */
.levels-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 24px;
  padding: 24px;
}

.level-card {
  border: 1px solid #eee;
  border-radius: 12px;
  overflow: hidden;
  transition: all 0.3s ease;
}

.level-card:hover {
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

.level-card.inactive {
  opacity: 0.6;
}

.level-header {
  background: #f8f9fa;
  padding: 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.level-badge {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 16px;
  border-radius: 20px;
  color: white;
  font-weight: 600;
}

.level-actions {
  display: flex;
  gap: 8px;
}

.btn-icon {
  background: none;
  border: none;
  cursor: pointer;
  padding: 6px;
  border-radius: 4px;
  font-size: 16px;
  transition: background 0.2s ease;
}

.btn-icon:hover {
  background: rgba(0, 0, 0, 0.1);
}

.level-content {
  padding: 20px;
}

.level-info {
  margin-bottom: 16px;
}

.info-item {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
}

.info-label {
  color: #666;
  font-size: 14px;
}

.info-value {
  font-weight: 600;
  color: #2c3e50;
  font-size: 14px;
}

.level-privileges {
  margin-bottom: 16px;
}

.level-privileges h4 {
  margin: 0 0 12px 0;
  font-size: 16px;
  color: #2c3e50;
}

.privileges-list {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.privilege-tag {
  background: #e3f2fd;
  color: #1976d2;
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
}

.level-description {
  margin-bottom: 16px;
}

.level-description p {
  margin: 0;
  color: #666;
  font-size: 14px;
  line-height: 1.5;
}

.level-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 16px;
  border-top: 1px solid #f0f0f0;
}

.level-stats {
  display: flex;
  gap: 16px;
}

.stat-item {
  font-size: 12px;
  color: #666;
}

.status-badge {
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
}

.status-badge.active {
  background: #d4edda;
  color: #155724;
}

.status-badge.inactive {
  background: #f8d7da;
  color: #721c24;
}

/* 表格视图 */
.levels-table-container {
  overflow-x: auto;
}

.levels-table {
  width: 100%;
  border-collapse: collapse;
}

.levels-table th,
.levels-table td {
  padding: 16px;
  text-align: left;
  border-bottom: 1px solid #eee;
}

.levels-table th {
  background: #f8f9fa;
  font-weight: 600;
  color: #2c3e50;
}

.level-basic-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.level-icon {
  font-size: 24px;
}

.level-details {
  flex: 1;
}

.level-name {
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 4px;
}

.level-description-short {
  font-size: 12px;
  color: #666;
}

.upgrade-conditions {
  font-size: 14px;
}

.small-text {
  font-size: 12px;
  color: #666;
  margin-top: 4px;
}

.privileges-summary {
  font-size: 14px;
}

.member-count {
  text-align: center;
}

.count-number {
  font-size: 18px;
  font-weight: 600;
  color: #2c3e50;
}

.count-trend {
  font-size: 12px;
  margin-top: 4px;
}

.count-trend.positive {
  color: #27ae60;
}

.count-trend.negative {
  color: #e74c3c;
}

.table-actions {
  display: flex;
  gap: 8px;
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
  border-radius: 12px;
  max-width: 600px;
  width: 90%;
  max-height: 90vh;
  overflow-y: auto;
}

.preview-modal {
  max-width: 400px;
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
  background: none;
  border: none;
  font-size: 20px;
  cursor: pointer;
  padding: 4px;
}

.modal-body {
  padding: 24px;
}

/* 表单样式 */
.form-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 20px;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  font-weight: 500;
  color: #2c3e50;
}

.form-group input,
.form-group textarea,
.form-group select {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 14px;
  transition: border-color 0.2s ease;
}

.form-group input:focus,
.form-group textarea:focus {
  outline: none;
  border-color: #667eea;
}

/* 图标选择器 */
.icon-selector {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 8px;
}

.icon-option {
  padding: 12px;
  border: 1px solid #ddd;
  border-radius: 6px;
  background: white;
  cursor: pointer;
  font-size: 20px;
  text-align: center;
  transition: all 0.2s ease;
}

.icon-option:hover,
.icon-option.active {
  border-color: #667eea;
  background: #f0f7ff;
}

/* 颜色选择器 */
.color-selector {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 8px;
}

.color-option {
  width: 40px;
  height: 40px;
  border: 2px solid #ddd;
  border-radius: 50%;
  cursor: pointer;
  transition: all 0.2s ease;
}

.color-option:hover,
.color-option.active {
  border-color: #333;
  transform: scale(1.1);
}

/* 权益编辑器 */
.privileges-editor {
  border: 1px solid #ddd;
  border-radius: 6px;
  padding: 16px;
  background: #f9f9f9;
}

.privilege-item {
  display: flex;
  gap: 10px;
  margin-bottom: 10px;
  align-items: center;
}

.privilege-item input {
  flex: 1;
  margin-bottom: 0;
}

.remove-btn {
  background: #dc3545;
  color: white;
  border: none;
  border-radius: 4px;
  padding: 6px 10px;
  cursor: pointer;
  font-size: 12px;
}

.add-privilege-btn {
  background: #28a745;
  color: white;
  border: none;
  border-radius: 6px;
  padding: 8px 16px;
  cursor: pointer;
  font-size: 14px;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 24px;
  padding-top: 20px;
  border-top: 1px solid #eee;
}

/* 前台预览样式 */
.preview-container {
  display: flex;
  justify-content: center;
  padding: 20px;
}

.phone-frame {
  width: 300px;
  height: 500px;
  border: 8px solid #333;
  border-radius: 30px;
  background: #333;
  padding: 20px 10px;
}

.phone-screen {
  width: 100%;
  height: 100%;
  background: white;
  border-radius: 20px;
  overflow-y: auto;
  padding: 20px;
}

.preview-header {
  text-align: center;
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 1px solid #eee;
}

.preview-header h4 {
  margin: 0;
  color: #2c3e50;
}

.preview-levels {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.preview-level-card {
  border: 1px solid #eee;
  border-radius: 8px;
  overflow: hidden;
}

.preview-level-badge {
  padding: 12px;
  color: white;
  font-weight: 600;
  font-size: 14px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.preview-level-info {
  padding: 12px;
  font-size: 12px;
  color: #666;
}

.preview-level-info div {
  margin-bottom: 4px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .stats-grid {
    grid-template-columns: 1fr;
    padding: 0 10px;
  }

  .toolbar {
    flex-direction: column;
    align-items: stretch;
    gap: 16px;
    padding: 0 10px;
  }

  .toolbar-left,
  .toolbar-right {
    justify-content: center;
  }

  .levels-grid {
    grid-template-columns: 1fr;
    padding: 16px;
  }

  .levels-section {
    margin: 0 10px;
  }

  .form-grid {
    grid-template-columns: 1fr;
  }

  .icon-selector,
  .color-selector {
    grid-template-columns: repeat(3, 1fr);
  }
}
</style>