<template>
  <div class="bank-card-management">
    <!-- 页面头部 -->
    <div class="page-header">
      <h1>🏦 银行卡管理</h1>
      <div class="header-actions">
        <button @click="refreshData" class="btn-refresh" :disabled="loading">
          <span class="icon">🔄</span>
          刷新数据
        </button>
        <button @click="exportData" class="btn-export">
          <span class="icon">📊</span>
          导出报表
        </button>
        <button @click="openAddCardModal" class="btn-add">
          <span class="icon">➕</span>
          添加银行卡
        </button>
      </div>
    </div>

    <!-- 统计概览 -->
    <div class="stats-overview">
      <div class="stat-card total">
        <div class="stat-icon">🏦</div>
        <div class="stat-content">
          <div class="stat-title">银行卡总数</div>
          <div class="stat-number">{{ statistics.totalCards }}</div>
          <div class="stat-trend">+{{ statistics.totalChange }}% 本月</div>
        </div>
      </div>
      <div class="stat-card verified">
        <div class="stat-icon">✅</div>
        <div class="stat-content">
          <div class="stat-title">已验证卡片</div>
          <div class="stat-number">{{ statistics.verifiedCards }}</div>
          <div class="stat-trend">{{ (statistics.verifiedCards / statistics.totalCards * 100).toFixed(1) }}% 验证率</div>
        </div>
      </div>
      <div class="stat-card pending">
        <div class="stat-icon">⏳</div>
        <div class="stat-content">
          <div class="stat-title">待验证卡片</div>
          <div class="stat-number">{{ statistics.pendingCards }}</div>
          <div class="stat-trend">需要处理</div>
        </div>
      </div>
      <div class="stat-card blocked">
        <div class="stat-icon">🚫</div>
        <div class="stat-content">
          <div class="stat-title">已冻结卡片</div>
          <div class="stat-number">{{ statistics.blockedCards }}</div>
          <div class="stat-trend">安全管控</div>
        </div>
      </div>
    </div>

    <!-- 筛选控制区 -->
    <div class="filter-controls">
      <div class="filter-group">
        <label>银行类型</label>
        <select v-model="filters.bankType" @change="applyFilters">
          <option value="">全部银行</option>
          <option value="工商银行">工商银行</option>
          <option value="建设银行">建设银行</option>
          <option value="农业银行">农业银行</option>
          <option value="中国银行">中国银行</option>
          <option value="招商银行">招商银行</option>
          <option value="其他">其他银行</option>
        </select>
      </div>
      <div class="filter-group">
        <label>卡片状态</label>
        <select v-model="filters.status" @change="applyFilters">
          <option value="">全部状态</option>
          <option value="active">正常使用</option>
          <option value="pending">待验证</option>
          <option value="verified">已验证</option>
          <option value="blocked">已冻结</option>
          <option value="expired">已过期</option>
        </select>
      </div>
      <div class="filter-group">
        <label>卡片类型</label>
        <select v-model="filters.cardType" @change="applyFilters">
          <option value="">全部类型</option>
          <option value="debit">储蓄卡</option>
          <option value="credit">信用卡</option>
        </select>
      </div>
      <div class="search-group">
        <input
          v-model="searchKeyword"
          type="text"
          placeholder="搜索持卡人姓名、卡号后四位、手机号..."
          @input="handleSearch"
          class="search-input"
        >
        <button @click="handleSearch" class="search-btn">🔍</button>
      </div>
    </div>

    <!-- 银行卡列表 -->
    <div class="card-list-container">
      <div class="list-header">
        <div class="view-switcher">
          <button
            @click="viewMode = 'card'"
            :class="{ active: viewMode === 'card' }"
            class="view-btn"
          >
            🃏 卡片视图
          </button>
          <button
            @click="viewMode = 'table'"
            :class="{ active: viewMode === 'table' }"
            class="view-btn"
          >
            📋 列表视图
          </button>
        </div>
        <div class="sort-controls">
          <select v-model="sortBy" @change="applySorting">
            <option value="createTime">按添加时间</option>
            <option value="lastUsed">按使用时间</option>
            <option value="bankName">按银行名称</option>
            <option value="status">按状态</option>
          </select>
          <button @click="toggleSortOrder" class="sort-order-btn">
            {{ sortOrder === 'desc' ? '↓' : '↑' }}
          </button>
        </div>
      </div>

      <!-- 卡片视图 -->
      <div v-if="viewMode === 'card'" class="cards-grid">
        <div
          v-for="card in paginatedCards"
          :key="card.id"
          class="bank-card-item"
          :class="[card.status, { 'high-risk': card.riskLevel === 'high' }]"
        >
          <div class="card-visual">
            <div class="card-front" :style="{ background: getCardGradient(card.bankName) }">
              <div class="card-header">
                <div class="bank-logo">
                  <img :src="getBankLogo(card.bankName)" :alt="card.bankName">
                </div>
                <div class="card-type">{{ card.cardType === 'debit' ? '储蓄卡' : '信用卡' }}</div>
              </div>
              <div class="card-number">
                **** **** **** {{ card.cardNumber.slice(-4) }}
              </div>
              <div class="card-footer">
                <div class="card-holder">{{ card.cardHolder }}</div>
                <div class="valid-date">{{ card.validDate }}</div>
              </div>
              <div class="status-indicator" :class="card.status">
                {{ getStatusText(card.status) }}
              </div>
            </div>
          </div>

          <div class="card-info">
            <div class="user-info">
              <img :src="card.user.avatar" :alt="card.user.nickname" class="user-avatar">
              <div class="user-details">
                <div class="user-name">{{ card.user.nickname }}</div>
                <div class="user-phone">{{ card.user.phone }}</div>
                <div class="user-level">{{ card.user.memberLevel }}</div>
              </div>
            </div>

            <div class="card-meta">
              <div class="meta-item">
                <span class="label">银行名称</span>
                <span class="value">{{ card.bankName }}</span>
              </div>
              <div class="meta-item">
                <span class="label">添加时间</span>
                <span class="value">{{ formatDate(card.createTime) }}</span>
              </div>
              <div class="meta-item">
                <span class="label">最后使用</span>
                <span class="value">{{ card.lastUsed ? formatDate(card.lastUsed) : '未使用' }}</span>
              </div>
              <div class="meta-item">
                <span class="label">使用次数</span>
                <span class="value">{{ card.usageCount }} 次</span>
              </div>
            </div>

            <div class="security-info" v-if="card.riskLevel !== 'low'">
              <div class="risk-level" :class="card.riskLevel">
                <span class="risk-icon">{{ getRiskIcon(card.riskLevel) }}</span>
                <span class="risk-text">{{ getRiskText(card.riskLevel) }}</span>
              </div>
              <div class="risk-reasons" v-if="card.riskReasons && card.riskReasons.length">
                <div
                  v-for="reason in card.riskReasons"
                  :key="reason"
                  class="risk-reason"
                >
                  {{ reason }}
                </div>
              </div>
            </div>

            <div class="card-actions">
              <button @click="viewCardDetails(card)" class="action-btn view">
                👁️ 详情
              </button>
              <button
                v-if="card.status === 'pending'"
                @click="verifyCard(card)"
                class="action-btn verify"
              >
                ✅ 验证
              </button>
              <button
                v-if="card.status === 'active'"
                @click="blockCard(card)"
                class="action-btn block"
              >
                🚫 冻结
              </button>
              <button
                v-if="card.status === 'blocked'"
                @click="unblockCard(card)"
                class="action-btn unblock"
              >
                🔓 解冻
              </button>
              <div class="dropdown">
                <button class="dropdown-toggle">⋮</button>
                <div class="dropdown-menu">
                  <button @click="editCard(card)">✏️ 编辑</button>
                  <button @click="viewTransactions(card)">💳 交易记录</button>
                  <button @click="contactUser(card.user)">📞 联系用户</button>
                  <button @click="deleteCard(card)" class="danger">🗑️ 删除</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 表格视图 -->
      <div v-if="viewMode === 'table'" class="table-view">
        <table class="cards-table">
          <thead>
            <tr>
              <th>持卡人信息</th>
              <th>银行卡信息</th>
              <th>状态</th>
              <th>风险等级</th>
              <th>使用情况</th>
              <th>添加时间</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="card in paginatedCards"
              :key="card.id"
              :class="{ 'high-risk': card.riskLevel === 'high' }"
            >
              <td>
                <div class="user-cell">
                  <img :src="card.user.avatar" :alt="card.user.nickname" class="user-avatar-small">
                  <div class="user-info">
                    <div class="user-name">{{ card.user.nickname }}</div>
                    <div class="user-phone">{{ card.user.phone }}</div>
                    <div class="user-level">{{ card.user.memberLevel }}</div>
                  </div>
                </div>
              </td>
              <td>
                <div class="card-cell">
                  <div class="bank-info">
                    <img :src="getBankLogo(card.bankName)" :alt="card.bankName" class="bank-logo-small">
                    <span class="bank-name">{{ card.bankName }}</span>
                  </div>
                  <div class="card-number">**** {{ card.cardNumber.slice(-4) }}</div>
                  <div class="card-type">{{ card.cardType === 'debit' ? '储蓄卡' : '信用卡' }}</div>
                  <div class="card-holder">{{ card.cardHolder }}</div>
                </div>
              </td>
              <td>
                <div class="status-cell">
                  <span class="status-badge" :class="card.status">
                    {{ getStatusText(card.status) }}
                  </span>
                </div>
              </td>
              <td>
                <div class="risk-cell">
                  <span class="risk-badge" :class="card.riskLevel">
                    {{ getRiskIcon(card.riskLevel) }} {{ getRiskText(card.riskLevel) }}
                  </span>
                </div>
              </td>
              <td>
                <div class="usage-cell">
                  <div class="usage-count">{{ card.usageCount }} 次</div>
                  <div class="last-used">{{ card.lastUsed ? formatDate(card.lastUsed) : '未使用' }}</div>
                </div>
              </td>
              <td>
                <div class="time-cell">
                  <div class="create-time">{{ formatDate(card.createTime) }}</div>
                  <div class="time-ago">{{ getTimeAgo(card.createTime) }}</div>
                </div>
              </td>
              <td>
                <div class="actions-cell">
                  <button @click="viewCardDetails(card)" class="action-btn-small view">👁️</button>
                  <button
                    v-if="card.status === 'pending'"
                    @click="verifyCard(card)"
                    class="action-btn-small verify"
                  >
                    ✅
                  </button>
                  <button
                    v-if="card.status === 'active'"
                    @click="blockCard(card)"
                    class="action-btn-small block"
                  >
                    🚫
                  </button>
                  <div class="dropdown-small">
                    <button class="dropdown-toggle-small">⋮</button>
                    <div class="dropdown-menu-small">
                      <button @click="editCard(card)">编辑</button>
                      <button @click="viewTransactions(card)">交易记录</button>
                      <button @click="deleteCard(card)" class="danger">删除</button>
                    </div>
                  </div>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- 分页控件 -->
      <div class="pagination">
        <div class="pagination-info">
          显示 {{ (currentPage - 1) * pageSize + 1 }} -
          {{ Math.min(currentPage * pageSize, filteredCards.length) }} 条，
          共 {{ filteredCards.length }} 条记录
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

    <!-- 银行卡详情弹窗 -->
    <div v-if="showDetailModal" class="modal-overlay" @click="closeDetailModal">
      <div class="modal-content detail-modal" @click.stop>
        <div class="modal-header">
          <h3>银行卡详情</h3>
          <button @click="closeDetailModal" class="modal-close">×</button>
        </div>
        <div class="modal-body">
          <div class="detail-content">
            <!-- 银行卡可视化 -->
            <div class="card-visual-large">
              <div class="card-front-large" :style="{ background: getCardGradient(selectedCard.bankName) }">
                <div class="card-header-large">
                  <img :src="getBankLogo(selectedCard.bankName)" :alt="selectedCard.bankName" class="bank-logo-large">
                  <div class="card-type-large">{{ selectedCard.cardType === 'debit' ? '储蓄卡' : '信用卡' }}</div>
                </div>
                <div class="card-number-large">
                  **** **** **** {{ selectedCard.cardNumber?.slice(-4) }}
                </div>
                <div class="card-footer-large">
                  <div class="card-holder-large">{{ selectedCard.cardHolder }}</div>
                  <div class="valid-date-large">{{ selectedCard.validDate }}</div>
                </div>
              </div>
            </div>

            <!-- 详细信息 -->
            <div class="detail-sections">
              <div class="detail-section">
                <h4>基本信息</h4>
                <div class="detail-grid">
                  <div class="detail-item">
                    <label>银行名称</label>
                    <span>{{ selectedCard.bankName }}</span>
                  </div>
                  <div class="detail-item">
                    <label>卡片类型</label>
                    <span>{{ selectedCard.cardType === 'debit' ? '储蓄卡' : '信用卡' }}</span>
                  </div>
                  <div class="detail-item">
                    <label>持卡人</label>
                    <span>{{ selectedCard.cardHolder }}</span>
                  </div>
                  <div class="detail-item">
                    <label>有效期</label>
                    <span>{{ selectedCard.validDate }}</span>
                  </div>
                  <div class="detail-item">
                    <label>当前状态</label>
                    <span class="status-badge" :class="selectedCard.status">
                      {{ getStatusText(selectedCard.status) }}
                    </span>
                  </div>
                  <div class="detail-item">
                    <label>风险等级</label>
                    <span class="risk-badge" :class="selectedCard.riskLevel">
                      {{ getRiskIcon(selectedCard.riskLevel) }} {{ getRiskText(selectedCard.riskLevel) }}
                    </span>
                  </div>
                </div>
              </div>

              <div class="detail-section">
                <h4>使用统计</h4>
                <div class="usage-stats">
                  <div class="stat-item">
                    <div class="stat-label">使用次数</div>
                    <div class="stat-value">{{ selectedCard.usageCount }} 次</div>
                  </div>
                  <div class="stat-item">
                    <div class="stat-label">累计金额</div>
                    <div class="stat-value">¥{{ selectedCard.totalAmount?.toLocaleString() || 0 }}</div>
                  </div>
                  <div class="stat-item">
                    <div class="stat-label">最后使用</div>
                    <div class="stat-value">{{ selectedCard.lastUsed ? formatDateTime(selectedCard.lastUsed) : '未使用' }}</div>
                  </div>
                  <div class="stat-item">
                    <div class="stat-label">添加时间</div>
                    <div class="stat-value">{{ formatDateTime(selectedCard.createTime) }}</div>
                  </div>
                </div>
              </div>

              <div class="detail-section" v-if="selectedCard.riskReasons && selectedCard.riskReasons.length">
                <h4>风险提示</h4>
                <div class="risk-alerts">
                  <div
                    v-for="reason in selectedCard.riskReasons"
                    :key="reason"
                    class="risk-alert"
                  >
                    ⚠️ {{ reason }}
                  </div>
                </div>
              </div>

              <div class="detail-section">
                <h4>操作历史</h4>
                <div class="operation-history">
                  <div
                    v-for="operation in selectedCard.operationHistory || []"
                    :key="operation.id"
                    class="operation-item"
                  >
                    <div class="operation-time">{{ formatDateTime(operation.time) }}</div>
                    <div class="operation-action">{{ operation.action }}</div>
                    <div class="operation-operator">{{ operation.operator }}</div>
                    <div class="operation-remark" v-if="operation.remark">{{ operation.remark }}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button @click="closeDetailModal" class="btn-cancel">关闭</button>
          <button v-if="selectedCard.status === 'pending'" @click="verifyCard(selectedCard)" class="btn-verify">
            ✅ 验证卡片
          </button>
          <button v-if="selectedCard.status === 'active'" @click="blockCard(selectedCard)" class="btn-block">
            🚫 冻结卡片
          </button>
        </div>
      </div>
    </div>

    <!-- 添加银行卡弹窗 -->
    <div v-if="showAddModal" class="modal-overlay" @click="closeAddModal">
      <div class="modal-content add-modal" @click.stop>
        <div class="modal-header">
          <h3>添加银行卡</h3>
          <button @click="closeAddModal" class="modal-close">×</button>
        </div>
        <div class="modal-body">
          <form @submit.prevent="submitAddCard" class="add-card-form">
            <div class="form-group">
              <label for="userId">用户选择 *</label>
              <select id="userId" v-model="newCard.userId" required>
                <option value="">请选择用户</option>
                <option v-for="user in userOptions" :key="user.id" :value="user.id">
                  {{ user.nickname }} ({{ user.phone }})
                </option>
              </select>
            </div>
            <div class="form-group">
              <label for="bankName">银行名称 *</label>
              <select id="bankName" v-model="newCard.bankName" required>
                <option value="">请选择银行</option>
                <option value="工商银行">中国工商银行</option>
                <option value="建设银行">中国建设银行</option>
                <option value="农业银行">中国农业银行</option>
                <option value="中国银行">中国银行</option>
                <option value="招商银行">招商银行</option>
                <option value="交通银行">交通银行</option>
                <option value="其他">其他银行</option>
              </select>
            </div>
            <div class="form-group">
              <label for="cardType">卡片类型 *</label>
              <select id="cardType" v-model="newCard.cardType" required>
                <option value="">请选择类型</option>
                <option value="debit">储蓄卡</option>
                <option value="credit">信用卡</option>
              </select>
            </div>
            <div class="form-group">
              <label for="cardNumber">银行卡号 *</label>
              <input
                id="cardNumber"
                v-model="newCard.cardNumber"
                type="text"
                placeholder="请输入完整的银行卡号"
                maxlength="19"
                pattern="[0-9\s]*"
                required
                @input="formatCardNumber"
              >
            </div>
            <div class="form-group">
              <label for="cardHolder">持卡人姓名 *</label>
              <input
                id="cardHolder"
                v-model="newCard.cardHolder"
                type="text"
                placeholder="请输入持卡人姓名"
                required
              >
            </div>
            <div class="form-group">
              <label for="validDate">有效期 *</label>
              <input
                id="validDate"
                v-model="newCard.validDate"
                type="text"
                placeholder="MM/YY"
                maxlength="5"
                pattern="[0-9/]*"
                required
                @input="formatValidDate"
              >
            </div>
            <div class="form-group">
              <label for="remark">备注说明</label>
              <textarea
                id="remark"
                v-model="newCard.remark"
                placeholder="请输入备注信息..."
                rows="3"
              ></textarea>
            </div>
          </form>
        </div>
        <div class="modal-footer">
          <button @click="closeAddModal" class="btn-cancel">取消</button>
          <button @click="submitAddCard" class="btn-confirm">
            ➕ 添加银行卡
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
const viewMode = ref('card')
const currentPage = ref(1)
const pageSize = ref(12)
const searchKeyword = ref('')
const sortBy = ref('createTime')
const sortOrder = ref('desc')

// 弹窗控制
const showDetailModal = ref(false)
const showAddModal = ref(false)
const selectedCard = ref({})

// 筛选条件
const filters = reactive({
  bankType: '',
  status: '',
  cardType: ''
})

// 新增银行卡表单
const newCard = reactive({
  userId: '',
  bankName: '',
  cardType: '',
  cardNumber: '',
  cardHolder: '',
  validDate: '',
  remark: ''
})

// 统计数据
const statistics = reactive({
  totalCards: 1247,
  totalChange: 8.5,
  verifiedCards: 1156,
  pendingCards: 67,
  blockedCards: 24
})

// 用户选项（用于添加银行卡时选择）
const userOptions = ref([
  { id: 1001, nickname: '张小明', phone: '138****8888' },
  { id: 1002, nickname: '李美丽', phone: '139****9999' },
  { id: 1003, nickname: '王大强', phone: '137****7777' },
  { id: 1004, nickname: '赵小花', phone: '136****6666' }
])

// 银行卡数据
const bankCards = ref([
  {
    id: 'BC001',
    bankName: '工商银行',
    cardType: 'debit',
    cardNumber: '6222024000012345678',
    cardHolder: '张小明',
    validDate: '12/26',
    status: 'active',
    riskLevel: 'low',
    usageCount: 128,
    totalAmount: 256800,
    lastUsed: new Date('2024-11-30 14:30:00'),
    createTime: new Date('2023-06-15 10:20:00'),
    user: {
      id: 1001,
      nickname: '张小明',
      phone: '138****8888',
      avatar: '/images/avatar1.jpg',
      memberLevel: '金牌会员'
    },
    operationHistory: [
      {
        id: 1,
        time: new Date('2024-11-30 14:30:00'),
        action: '提现操作',
        operator: '用户',
        remark: '提现5000元'
      },
      {
        id: 2,
        time: new Date('2023-06-15 10:20:00'),
        action: '添加银行卡',
        operator: '用户',
        remark: '用户主动添加'
      }
    ]
  },
  {
    id: 'BC002',
    bankName: '建设银行',
    cardType: 'credit',
    cardNumber: '4367426000012345678',
    cardHolder: '李美丽',
    validDate: '08/27',
    status: 'pending',
    riskLevel: 'medium',
    usageCount: 0,
    totalAmount: 0,
    lastUsed: null,
    createTime: new Date('2024-12-01 09:15:00'),
    riskReasons: ['新添加的银行卡', '信用卡需要额外验证'],
    user: {
      id: 1002,
      nickname: '李美丽',
      phone: '139****9999',
      avatar: '/images/avatar2.jpg',
      memberLevel: '银牌会员'
    },
    operationHistory: [
      {
        id: 1,
        time: new Date('2024-12-01 09:15:00'),
        action: '添加银行卡',
        operator: '用户',
        remark: '用户添加信用卡，待验证'
      }
    ]
  },
  {
    id: 'BC003',
    bankName: '招商银行',
    cardType: 'debit',
    cardNumber: '6214830012345678901',
    cardHolder: '王大强',
    validDate: '03/25',
    status: 'blocked',
    riskLevel: 'high',
    usageCount: 45,
    totalAmount: 89600,
    lastUsed: new Date('2024-11-25 20:45:00'),
    createTime: new Date('2023-08-22 16:30:00'),
    riskReasons: ['异常交易频繁', '多次小额测试', '疑似风险操作'],
    user: {
      id: 1003,
      nickname: '王大强',
      phone: '137****7777',
      avatar: '/images/avatar3.jpg',
      memberLevel: '普通会员'
    },
    operationHistory: [
      {
        id: 1,
        time: new Date('2024-11-26 10:00:00'),
        action: '冻结银行卡',
        operator: '管理员',
        remark: '检测到异常交易行为，暂时冻结'
      },
      {
        id: 2,
        time: new Date('2024-11-25 20:45:00'),
        action: '异常交易',
        operator: '系统',
        remark: '检测到频繁小额交易'
      }
    ]
  },
  {
    id: 'BC004',
    bankName: '农业银行',
    cardType: 'debit',
    cardNumber: '6228480012345678901',
    cardHolder: '赵小花',
    validDate: '09/28',
    status: 'verified',
    riskLevel: 'low',
    usageCount: 89,
    totalAmount: 178900,
    lastUsed: new Date('2024-11-29 11:20:00'),
    createTime: new Date('2023-09-10 14:45:00'),
    user: {
      id: 1004,
      nickname: '赵小花',
      phone: '136****6666',
      avatar: '/images/avatar4.jpg',
      memberLevel: '钻石会员'
    }
  }
])

// 计算属性
const filteredCards = computed(() => {
  let result = bankCards.value

  // 银行类型筛选
  if (filters.bankType) {
    result = result.filter(card => card.bankName.includes(filters.bankType))
  }

  // 状态筛选
  if (filters.status) {
    result = result.filter(card => card.status === filters.status)
  }

  // 卡片类型筛选
  if (filters.cardType) {
    result = result.filter(card => card.cardType === filters.cardType)
  }

  // 关键词搜索
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    result = result.filter(card =>
      card.cardHolder.toLowerCase().includes(keyword) ||
      card.cardNumber.includes(keyword) ||
      card.user.nickname.toLowerCase().includes(keyword) ||
      card.user.phone.includes(keyword) ||
      card.bankName.toLowerCase().includes(keyword)
    )
  }

  // 排序
  result.sort((a, b) => {
    let aValue = a[sortBy.value]
    let bValue = b[sortBy.value]

    if (sortBy.value === 'createTime' || sortBy.value === 'lastUsed') {
      aValue = aValue ? new Date(aValue).getTime() : 0
      bValue = bValue ? new Date(bValue).getTime() : 0
    }

    if (sortOrder.value === 'desc') {
      return bValue - aValue
    } else {
      return aValue - bValue
    }
  })

  return result
})

const totalPages = computed(() => Math.ceil(filteredCards.value.length / pageSize.value))

const paginatedCards = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredCards.value.slice(start, end)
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
    await new Promise(resolve => setTimeout(resolve, 1000))
    console.log('银行卡数据已刷新')
  } catch (error) {
    console.error('刷新失败:', error)
  } finally {
    loading.value = false
  }
}

const exportData = () => {
  console.log('导出银行卡数据')
  // 实现数据导出逻辑
}

const applyFilters = () => {
  currentPage.value = 1
}

const handleSearch = () => {
  currentPage.value = 1
}

const applySorting = () => {
  currentPage.value = 1
}

const toggleSortOrder = () => {
  sortOrder.value = sortOrder.value === 'desc' ? 'asc' : 'desc'
}

const goToPage = (page) => {
  if (page >= 1 && page <= totalPages.value) {
    currentPage.value = page
  }
}

const viewCardDetails = (card) => {
  selectedCard.value = card
  showDetailModal.value = true
}

const closeDetailModal = () => {
  showDetailModal.value = false
  selectedCard.value = {}
}

const verifyCard = async (card) => {
  try {
    await new Promise(resolve => setTimeout(resolve, 1000))
    card.status = 'verified'
    console.log(`银行卡 ${card.id} 验证完成`)
  } catch (error) {
    console.error('验证失败:', error)
  }
}

const blockCard = async (card) => {
  if (confirm(`确定要冻结银行卡 **** ${card.cardNumber.slice(-4)} 吗？`)) {
    try {
      await new Promise(resolve => setTimeout(resolve, 1000))
      card.status = 'blocked'
      console.log(`银行卡 ${card.id} 已冻结`)
    } catch (error) {
      console.error('冻结失败:', error)
    }
  }
}

const unblockCard = async (card) => {
  if (confirm(`确定要解冻银行卡 **** ${card.cardNumber.slice(-4)} 吗？`)) {
    try {
      await new Promise(resolve => setTimeout(resolve, 1000))
      card.status = 'active'
      console.log(`银行卡 ${card.id} 已解冻`)
    } catch (error) {
      console.error('解冻失败:', error)
    }
  }
}

const editCard = (card) => {
  console.log('编辑银行卡:', card.id)
  // 实现编辑功能
}

const viewTransactions = (card) => {
  console.log('查看交易记录:', card.id)
  // 实现查看交易记录功能
}

const contactUser = (user) => {
  console.log('联系用户:', user.nickname, user.phone)
  // 实现联系用户功能
}

const deleteCard = async (card) => {
  if (confirm(`确定要删除银行卡 **** ${card.cardNumber.slice(-4)} 吗？此操作不可恢复。`)) {
    try {
      await new Promise(resolve => setTimeout(resolve, 1000))
      const index = bankCards.value.findIndex(c => c.id === card.id)
      if (index > -1) {
        bankCards.value.splice(index, 1)
      }
      console.log(`银行卡 ${card.id} 已删除`)
    } catch (error) {
      console.error('删除失败:', error)
    }
  }
}

const openAddCardModal = () => {
  // 重置表单
  Object.assign(newCard, {
    userId: '',
    bankName: '',
    cardType: '',
    cardNumber: '',
    cardHolder: '',
    validDate: '',
    remark: ''
  })
  showAddModal.value = true
}

const closeAddModal = () => {
  showAddModal.value = false
}

const formatCardNumber = (event) => {
  let value = event.target.value.replace(/\s/g, '').replace(/\D/g, '')
  value = value.replace(/(\d{4})(?=\d)/g, '$1 ')
  event.target.value = value
  newCard.cardNumber = value.replace(/\s/g, '')
}

const formatValidDate = (event) => {
  let value = event.target.value.replace(/\D/g, '')
  if (value.length >= 2) {
    value = value.substring(0, 2) + '/' + value.substring(2, 4)
  }
  event.target.value = value
  newCard.validDate = value
}

const submitAddCard = async () => {
  try {
    // 验证表单
    if (!newCard.userId || !newCard.bankName || !newCard.cardType ||
        !newCard.cardNumber || !newCard.cardHolder || !newCard.validDate) {
      alert('请填写所有必填字段')
      return
    }

    await new Promise(resolve => setTimeout(resolve, 1000))

    // 找到选中的用户
    const selectedUser = userOptions.value.find(u => u.id === parseInt(newCard.userId))

    // 创建新银行卡记录
    const newCardData = {
      id: 'BC' + String(Date.now()).slice(-6),
      bankName: newCard.bankName,
      cardType: newCard.cardType,
      cardNumber: newCard.cardNumber,
      cardHolder: newCard.cardHolder,
      validDate: newCard.validDate,
      status: 'pending',
      riskLevel: 'low',
      usageCount: 0,
      totalAmount: 0,
      lastUsed: null,
      createTime: new Date(),
      user: {
        ...selectedUser,
        avatar: '/images/avatar' + Math.ceil(Math.random() * 4) + '.jpg',
        memberLevel: ['普通会员', '银牌会员', '金牌会员', '钻石会员'][Math.floor(Math.random() * 4)]
      },
      operationHistory: [
        {
          id: 1,
          time: new Date(),
          action: '添加银行卡',
          operator: '管理员',
          remark: newCard.remark || '管理员添加'
        }
      ]
    }

    bankCards.value.unshift(newCardData)
    console.log('新银行卡添加成功')
    closeAddModal()
  } catch (error) {
    console.error('添加银行卡失败:', error)
  }
}

// 工具函数
const getCardGradient = (bankName) => {
  const gradients = {
    '工商银行': 'linear-gradient(135deg, #c41e3a 0%, #8b1c3c 100%)',
    '建设银行': 'linear-gradient(135deg, #0066cc 0%, #003d7a 100%)',
    '农业银行': 'linear-gradient(135deg, #00a651 0%, #006633 100%)',
    '中国银行': 'linear-gradient(135deg, #c8102e 0%, #8b0a1a 100%)',
    '招商银行': 'linear-gradient(135deg, #d50000 0%, #aa0000 100%)',
    '交通银行': 'linear-gradient(135deg, #004098 0%, #002554 100%)'
  }
  return gradients[bankName] || 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
}

const getBankLogo = (bankName) => {
  const logos = {
    '工商银行': '/images/banks/icbc.png',
    '建设银行': '/images/banks/ccb.png',
    '农业银行': '/images/banks/abc.png',
    '中国银行': '/images/banks/boc.png',
    '招商银行': '/images/banks/cmb.png',
    '交通银行': '/images/banks/bcm.png'
  }
  return logos[bankName] || '/images/banks/default.png'
}

const getStatusText = (status) => {
  const statusMap = {
    active: '正常使用',
    pending: '待验证',
    verified: '已验证',
    blocked: '已冻结',
    expired: '已过期'
  }
  return statusMap[status] || status
}

const getRiskIcon = (level) => {
  const icons = {
    low: '🟢',
    medium: '🟡',
    high: '🔴'
  }
  return icons[level] || '⚪'
}

const getRiskText = (level) => {
  const texts = {
    low: '低风险',
    medium: '中风险',
    high: '高风险'
  }
  return texts[level] || level
}

const formatDate = (date) => {
  const d = new Date(date)
  return `${d.getMonth() + 1}/${d.getDate()} ${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`
}

const formatDateTime = (date) => {
  const d = new Date(date)
  return `${d.getFullYear()}-${(d.getMonth() + 1).toString().padStart(2, '0')}-${d.getDate().toString().padStart(2, '0')} ${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}:${d.getSeconds().toString().padStart(2, '0')}`
}

const getTimeAgo = (date) => {
  const now = new Date()
  const past = new Date(date)
  const diff = Math.floor((now - past) / 1000)

  if (diff < 60) return '刚刚'
  if (diff < 3600) return `${Math.floor(diff / 60)}分钟前`
  if (diff < 86400) return `${Math.floor(diff / 3600)}小时前`
  return `${Math.floor(diff / 86400)}天前`
}

// 组件挂载
onMounted(() => {
  refreshData()
})
</script>

<style scoped>
.bank-card-management {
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
.btn-export,
.btn-add {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s ease;
  font-weight: 500;
}

.btn-refresh {
  background: #667eea;
  color: white;
}

.btn-refresh:hover {
  background: #5a6fd8;
}

.btn-export {
  background: #48bb78;
  color: white;
}

.btn-export:hover {
  background: #38a169;
}

.btn-add {
  background: #ed8936;
  color: white;
}

.btn-add:hover {
  background: #dd7724;
}

/* 统计概览 */
.stats-overview {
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
}

.stat-card.total .stat-icon {
  background: #e3f2fd;
}

.stat-card.verified .stat-icon {
  background: #e8f5e8;
}

.stat-card.pending .stat-icon {
  background: #fff3cd;
}

.stat-card.blocked .stat-icon {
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

.stat-trend {
  font-size: 12px;
  color: #28a745;
  font-weight: 600;
}

/* 筛选控制 */
.filter-controls {
  background: white;
  padding: 20px 24px;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  margin-bottom: 24px;
  display: flex;
  gap: 20px;
  align-items: end;
  flex-wrap: wrap;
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

.search-group {
  display: flex;
  flex: 1;
  max-width: 400px;
}

.search-input {
  flex: 1;
  padding: 8px 16px;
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
  padding: 8px 16px;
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

/* 卡片列表容器 */
.card-list-container {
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

.view-switcher {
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

.sort-order-btn {
  padding: 8px 12px;
  border: 1px solid #ddd;
  background: white;
  border-radius: 6px;
  font-size: 16px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.sort-order-btn:hover {
  background: #f8f9fa;
}

/* 卡片网格视图 */
.cards-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
  gap: 24px;
  padding: 24px;
}

.bank-card-item {
  border: 1px solid #eee;
  border-radius: 12px;
  overflow: hidden;
  transition: all 0.3s ease;
  background: white;
}

.bank-card-item:hover {
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
  transform: translateY(-4px);
}

.bank-card-item.high-risk {
  border-color: #dc3545;
  box-shadow: 0 0 0 2px rgba(220, 53, 69, 0.1);
}

/* 银行卡可视化 */
.card-visual {
  padding: 20px;
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
}

.card-front {
  width: 100%;
  height: 180px;
  border-radius: 12px;
  padding: 20px;
  color: white;
  position: relative;
  overflow: hidden;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.bank-logo img {
  height: 24px;
  filter: brightness(0) invert(1);
}

.card-type {
  font-size: 12px;
  opacity: 0.9;
  font-weight: 500;
}

.card-number {
  font-size: 18px;
  letter-spacing: 3px;
  margin-bottom: 20px;
  font-family: 'Courier New', monospace;
  font-weight: 600;
}

.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: end;
}

.card-holder {
  font-size: 14px;
  font-weight: 500;
}

.valid-date {
  font-size: 12px;
  opacity: 0.9;
}

.status-indicator {
  position: absolute;
  top: 12px;
  right: 12px;
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 10px;
  font-weight: 600;
  background: rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(10px);
}

/* 卡片信息区域 */
.card-info {
  padding: 20px;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
  padding-bottom: 16px;
  border-bottom: 1px solid #f0f0f0;
}

.user-avatar {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  object-fit: cover;
}

.user-details {
  flex: 1;
}

.user-name {
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 4px;
}

.user-phone {
  font-size: 13px;
  color: #6c757d;
  margin-bottom: 2px;
}

.user-level {
  font-size: 12px;
  color: #667eea;
  font-weight: 500;
}

.card-meta {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  margin-bottom: 16px;
}

.meta-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.meta-item .label {
  font-size: 12px;
  color: #6c757d;
  font-weight: 500;
}

.meta-item .value {
  font-size: 14px;
  color: #2c3e50;
  font-weight: 500;
}

.security-info {
  margin-bottom: 16px;
  padding: 12px;
  background: #f8f9fa;
  border-radius: 8px;
  border-left: 4px solid #ffc107;
}

.risk-level {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.risk-level.high {
  color: #dc3545;
}

.risk-level.medium {
  color: #ffc107;
}

.risk-level.low {
  color: #28a745;
}

.risk-icon {
  font-size: 16px;
}

.risk-text {
  font-weight: 600;
}

.risk-reasons {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.risk-reason {
  font-size: 12px;
  color: #6c757d;
  padding: 2px 0;
}

.card-actions {
  display: flex;
  gap: 8px;
  align-items: center;
}

.action-btn {
  padding: 8px 12px;
  border: none;
  border-radius: 6px;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
  font-weight: 500;
  flex: 1;
}

.action-btn.view {
  background: #e2e3e5;
  color: #495057;
}

.action-btn.view:hover {
  background: #d3d4d5;
}

.action-btn.verify {
  background: #d1e7dd;
  color: #0f5132;
}

.action-btn.verify:hover {
  background: #a3cfbb;
}

.action-btn.block {
  background: #f8d7da;
  color: #721c24;
}

.action-btn.block:hover {
  background: #f1aeb5;
}

.action-btn.unblock {
  background: #cff4fc;
  color: #055160;
}

.action-btn.unblock:hover {
  background: #9eeaf9;
}

.dropdown {
  position: relative;
}

.dropdown-toggle {
  width: 32px;
  height: 32px;
  border: none;
  background: #f8f9fa;
  border-radius: 6px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.2s ease;
}

.dropdown-toggle:hover {
  background: #e2e3e5;
}

.dropdown-menu {
  position: absolute;
  top: 100%;
  right: 0;
  background: white;
  border: 1px solid #ddd;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  z-index: 10;
  min-width: 120px;
  opacity: 0;
  visibility: hidden;
  transform: translateY(-10px);
  transition: all 0.2s ease;
}

.dropdown:hover .dropdown-menu {
  opacity: 1;
  visibility: visible;
  transform: translateY(0);
}

.dropdown-menu button {
  display: block;
  width: 100%;
  padding: 10px 16px;
  border: none;
  background: none;
  text-align: left;
  cursor: pointer;
  font-size: 14px;
  transition: background 0.2s ease;
}

.dropdown-menu button:hover {
  background: #f8f9fa;
}

.dropdown-menu button.danger {
  color: #dc3545;
}

.dropdown-menu button.danger:hover {
  background: #f8d7da;
}

/* 表格视图 */
.table-view {
  overflow-x: auto;
}

.cards-table {
  width: 100%;
  border-collapse: collapse;
}

.cards-table th,
.cards-table td {
  padding: 16px;
  text-align: left;
  border-bottom: 1px solid #eee;
}

.cards-table th {
  background: #f8f9fa;
  font-weight: 600;
  color: #495057;
  font-size: 14px;
}

.cards-table tr:hover {
  background: #f8f9fa;
}

.cards-table tr.high-risk {
  background: #fff5f5;
}

.user-cell {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-avatar-small {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
}

.card-cell {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.bank-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.bank-logo-small {
  height: 20px;
}

.bank-name {
  font-weight: 600;
  color: #2c3e50;
}

.card-number {
  font-family: 'Courier New', monospace;
  color: #6c757d;
  font-size: 13px;
}

.card-type {
  font-size: 12px;
  color: #667eea;
}

.card-holder {
  font-size: 13px;
  color: #495057;
}

.status-cell,
.risk-cell {
  text-align: center;
}

.status-badge,
.risk-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
}

.status-badge.active {
  background: #d1e7dd;
  color: #0f5132;
}

.status-badge.pending {
  background: #fff3cd;
  color: #664d03;
}

.status-badge.verified {
  background: #cff4fc;
  color: #055160;
}

.status-badge.blocked {
  background: #f8d7da;
  color: #721c24;
}

.risk-badge.low {
  background: #d1e7dd;
  color: #0f5132;
}

.risk-badge.medium {
  background: #fff3cd;
  color: #664d03;
}

.risk-badge.high {
  background: #f8d7da;
  color: #721c24;
}

.usage-cell {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.usage-count {
  font-weight: 600;
  color: #2c3e50;
}

.last-used {
  font-size: 12px;
  color: #6c757d;
}

.time-cell {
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

.actions-cell {
  display: flex;
  gap: 6px;
  align-items: center;
}

.action-btn-small {
  width: 32px;
  height: 32px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
}

.action-btn-small.view {
  background: #e2e3e5;
  color: #495057;
}

.action-btn-small.verify {
  background: #d1e7dd;
  color: #0f5132;
}

.action-btn-small.block {
  background: #f8d7da;
  color: #721c24;
}

.dropdown-small {
  position: relative;
}

.dropdown-toggle-small {
  width: 32px;
  height: 32px;
  border: none;
  background: #f8f9fa;
  border-radius: 6px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.dropdown-menu-small {
  position: absolute;
  top: 100%;
  right: 0;
  background: white;
  border: 1px solid #ddd;
  border-radius: 6px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  z-index: 10;
  min-width: 100px;
  display: none;
}

.dropdown-small:hover .dropdown-menu-small {
  display: block;
}

.dropdown-menu-small button {
  display: block;
  width: 100%;
  padding: 8px 12px;
  border: none;
  background: none;
  text-align: left;
  cursor: pointer;
  font-size: 12px;
}

.dropdown-menu-small button:hover {
  background: #f8f9fa;
}

.dropdown-menu-small button.danger {
  color: #dc3545;
}

/* 分页控件 */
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
  width: 900px;
}

.add-modal {
  width: 600px;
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

/* 详情弹窗内容 */
.detail-content {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.card-visual-large {
  display: flex;
  justify-content: center;
}

.card-front-large {
  width: 350px;
  height: 220px;
  border-radius: 16px;
  padding: 24px;
  color: white;
  position: relative;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
}

.card-header-large {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.bank-logo-large {
  height: 32px;
  filter: brightness(0) invert(1);
}

.card-type-large {
  font-size: 14px;
  opacity: 0.9;
  font-weight: 500;
}

.card-number-large {
  font-size: 22px;
  letter-spacing: 4px;
  margin-bottom: 24px;
  font-family: 'Courier New', monospace;
  font-weight: 600;
}

.card-footer-large {
  display: flex;
  justify-content: space-between;
  align-items: end;
}

.card-holder-large {
  font-size: 16px;
  font-weight: 500;
}

.valid-date-large {
  font-size: 14px;
  opacity: 0.9;
}

.detail-sections {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.detail-section {
  background: #f8f9fa;
  padding: 20px;
  border-radius: 12px;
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
  font-weight: 500;
}

.usage-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 16px;
}

.stat-item {
  text-align: center;
  padding: 16px;
  background: white;
  border-radius: 8px;
}

.stat-label {
  font-size: 12px;
  color: #6c757d;
  margin-bottom: 8px;
}

.stat-value {
  font-size: 18px;
  font-weight: 700;
  color: #2c3e50;
}

.risk-alerts {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.risk-alert {
  padding: 12px;
  background: #fff3cd;
  border: 1px solid #ffeaa7;
  border-radius: 8px;
  color: #664d03;
  font-size: 14px;
}

.operation-history {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.operation-item {
  padding: 16px;
  background: white;
  border-radius: 8px;
  border-left: 4px solid #667eea;
}

.operation-time {
  font-size: 12px;
  color: #6c757d;
  margin-bottom: 4px;
}

.operation-action {
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 4px;
}

.operation-operator {
  font-size: 12px;
  color: #667eea;
  margin-bottom: 4px;
}

.operation-remark {
  font-size: 14px;
  color: #495057;
  line-height: 1.4;
}

/* 添加表单 */
.add-card-form {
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

.form-group input,
.form-group select,
.form-group textarea {
  padding: 12px;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 14px;
  outline: none;
  transition: border-color 0.2s ease;
}

.form-group input:focus,
.form-group select:focus,
.form-group textarea:focus {
  border-color: #667eea;
}

.form-group textarea {
  resize: vertical;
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

.btn-confirm,
.btn-verify,
.btn-block {
  padding: 10px 20px;
  border: none;
  border-radius: 8px;
  color: white;
  cursor: pointer;
  transition: all 0.2s ease;
  font-weight: 500;
}

.btn-confirm {
  background: #ed8936;
}

.btn-confirm:hover {
  background: #dd7724;
}

.btn-verify {
  background: #28a745;
}

.btn-verify:hover {
  background: #218838;
}

.btn-block {
  background: #dc3545;
}

.btn-block:hover {
  background: #c82333;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .stats-overview {
    grid-template-columns: repeat(2, 1fr);
  }

  .cards-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .bank-card-management {
    padding: 16px;
  }

  .page-header {
    flex-direction: column;
    gap: 16px;
    align-items: stretch;
  }

  .stats-overview {
    grid-template-columns: 1fr;
  }

  .filter-controls {
    flex-direction: column;
    align-items: stretch;
  }

  .list-header {
    flex-direction: column;
    gap: 16px;
  }

  .modal-content {
    width: 95vw;
    margin: 10px;
  }

  .detail-grid {
    grid-template-columns: 1fr;
  }

  .usage-stats {
    grid-template-columns: repeat(2, 1fr);
  }

  .card-front-large {
    width: 280px;
    height: 180px;
    padding: 20px;
  }

  .card-number-large {
    font-size: 18px;
    letter-spacing: 2px;
  }
}
</style>