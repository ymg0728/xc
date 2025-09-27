<template>
  <div class="review-audit-container">
    <!-- 页面头部 -->
    <div class="page-header">
      <h1>⭐ 评价审核管理</h1>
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

    <!-- 统计数据卡片 -->
    <div class="stats-grid">
      <div class="stat-card pending">
        <div class="stat-icon">⏳</div>
        <div class="stat-content">
          <div class="stat-title">待审核评价</div>
          <div class="stat-number">{{ statistics.pendingReviews }}</div>
          <div class="stat-trend">需要处理</div>
        </div>
      </div>
      <div class="stat-card approved">
        <div class="stat-icon">✅</div>
        <div class="stat-content">
          <div class="stat-title">今日已审核</div>
          <div class="stat-number">{{ statistics.todayApproved }}</div>
          <div class="stat-trend">+{{ statistics.approvedChange }}%</div>
        </div>
      </div>
      <div class="stat-card reported">
        <div class="stat-icon">🚨</div>
        <div class="stat-content">
          <div class="stat-title">举报评价</div>
          <div class="stat-number">{{ statistics.reportedReviews }}</div>
          <div class="stat-trend">待处理</div>
        </div>
      </div>
      <div class="stat-card avgRating">
        <div class="stat-icon">⭐</div>
        <div class="stat-content">
          <div class="stat-title">平均评分</div>
          <div class="stat-number">{{ statistics.averageRating.toFixed(1) }}</div>
          <div class="stat-trend">{{ statistics.ratingTrend }}分</div>
        </div>
      </div>
    </div>

    <!-- 筛选和搜索区域 -->
    <div class="filter-section">
      <div class="filter-row">
        <div class="filter-group">
          <label>审核状态</label>
          <select v-model="filters.status" @change="handleFilterChange">
            <option value="">全部状态</option>
            <option value="pending">待审核</option>
            <option value="approved">已通过</option>
            <option value="rejected">已拒绝</option>
            <option value="reported">已举报</option>
          </select>
        </div>
        <div class="filter-group">
          <label>评分等级</label>
          <select v-model="filters.rating" @change="handleFilterChange">
            <option value="">全部评分</option>
            <option value="5">5星好评</option>
            <option value="4">4星</option>
            <option value="3">3星</option>
            <option value="2">2星</option>
            <option value="1">1星差评</option>
          </select>
        </div>
        <div class="filter-group">
          <label>评价类型</label>
          <select v-model="filters.type" @change="handleFilterChange">
            <option value="">全部类型</option>
            <option value="product">商品评价</option>
            <option value="service">服务评价</option>
            <option value="logistics">物流评价</option>
          </select>
        </div>
        <div class="filter-group">
          <label>时间范围</label>
          <select v-model="filters.timeRange" @change="handleFilterChange">
            <option value="today">今天</option>
            <option value="week">本周</option>
            <option value="month">本月</option>
            <option value="all">全部</option>
          </select>
        </div>
      </div>
      <div class="search-row">
        <div class="search-group">
          <input
            v-model="searchKeyword"
            type="text"
            placeholder="搜索评价内容、用户名、商品名..."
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

    <!-- 评价列表 -->
    <div class="review-list">
      <div class="list-header">
        <div class="view-controls">
          <button
            @click="viewMode = 'list'"
            :class="{ active: viewMode === 'list' }"
            class="view-btn"
          >
            📋 列表视图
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
            <option value="createTime">按评价时间</option>
            <option value="rating">按评分等级</option>
            <option value="reportCount">按举报次数</option>
            <option value="helpfulCount">按有用次数</option>
          </select>
          <button @click="toggleSortOrder" class="sort-btn">
            {{ sortOrder === 'desc' ? '↓' : '↑' }}
          </button>
        </div>
      </div>

      <!-- 列表视图 -->
      <div v-if="viewMode === 'list'" class="table-view">
        <table class="review-table">
          <thead>
            <tr>
              <th>
                <input
                  type="checkbox"
                  v-model="selectAll"
                  @change="handleSelectAll"
                >
              </th>
              <th>评价信息</th>
              <th>用户信息</th>
              <th>商品信息</th>
              <th>评分</th>
              <th>状态</th>
              <th>评价时间</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="review in paginatedReviews"
              :key="review.id"
              :class="{ 'reported': review.status === 'reported', 'high-rating': review.rating >= 4 }"
            >
              <td>
                <input
                  type="checkbox"
                  v-model="selectedItems"
                  :value="review.id"
                >
              </td>
              <td>
                <div class="review-info">
                  <div class="review-content">{{ review.content }}</div>
                  <div class="review-meta">
                    <span v-if="review.images && review.images.length" class="has-images">
                      📷 {{ review.images.length }}张图片
                    </span>
                    <span v-if="review.isAnonymous" class="anonymous">🎭 匿名评价</span>
                    <span v-if="review.reportCount > 0" class="report-count">
                      🚨 {{ review.reportCount }}次举报
                    </span>
                  </div>
                  <div v-if="review.tags && review.tags.length" class="review-tags">
                    <span
                      v-for="tag in review.tags"
                      :key="tag"
                      class="tag"
                    >
                      {{ tag }}
                    </span>
                  </div>
                </div>
              </td>
              <td>
                <div class="user-info">
                  <div class="user-avatar">
                    <img :src="review.user.avatar" :alt="review.user.nickname">
                  </div>
                  <div class="user-details">
                    <div class="user-name">{{ review.user.nickname }}</div>
                    <div class="user-level">{{ review.user.memberLevel }}</div>
                    <div class="user-stats">{{ review.user.reviewCount }} 条评价</div>
                  </div>
                </div>
              </td>
              <td>
                <div class="product-info">
                  <div class="product-image">
                    <img :src="review.product.image" :alt="review.product.name">
                  </div>
                  <div class="product-details">
                    <div class="product-name">{{ review.product.name }}</div>
                    <div class="product-spec">{{ review.product.spec }}</div>
                    <div class="product-price">¥{{ review.product.price }}</div>
                  </div>
                </div>
              </td>
              <td>
                <div class="rating-info">
                  <div class="star-rating">
                    <span
                      v-for="star in 5"
                      :key="star"
                      :class="{ filled: star <= review.rating }"
                      class="star"
                    >
                      ⭐
                    </span>
                  </div>
                  <div class="rating-number">{{ review.rating }}/5</div>
                  <div class="helpful-count">{{ review.helpfulCount }} 人觉得有用</div>
                </div>
              </td>
              <td>
                <div class="status-info">
                  <span class="status-badge" :class="review.status">
                    {{ getStatusText(review.status) }}
                  </span>
                  <div v-if="review.moderatorReply" class="has-reply">
                    💬 已回复
                  </div>
                </div>
              </td>
              <td>
                <div class="time-info">
                  <div class="create-time">{{ formatDateTime(review.createTime) }}</div>
                  <div class="time-ago">{{ getTimeAgo(review.createTime) }}</div>
                </div>
              </td>
              <td>
                <div class="action-buttons">
                  <button
                    @click="viewDetails(review)"
                    class="btn-action btn-view"
                    title="查看详情"
                  >
                    👁️
                  </button>
                  <button
                    v-if="review.status === 'pending'"
                    @click="approveReview(review)"
                    class="btn-action btn-approve"
                    title="通过审核"
                  >
                    ✅
                  </button>
                  <button
                    v-if="review.status === 'pending'"
                    @click="rejectReview(review)"
                    class="btn-action btn-reject"
                    title="拒绝审核"
                  >
                    ❌
                  </button>
                  <button
                    @click="replyToReview(review)"
                    class="btn-action btn-reply"
                    title="回复评价"
                  >
                    💬
                  </button>
                  <div class="dropdown">
                    <button class="dropdown-btn">⋮</button>
                    <div class="dropdown-menu">
                      <button @click="editReview(review)">✏️ 编辑</button>
                      <button @click="hideReview(review)">👁️‍🗨️ 隐藏</button>
                      <button @click="featureReview(review)">⭐ 设为精选</button>
                      <button @click="contactUser(review.user)">📞 联系用户</button>
                      <button @click="deleteReview(review)" class="danger">🗑️ 删除</button>
                    </div>
                  </div>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- 卡片视图 -->
      <div v-if="viewMode === 'card'" class="card-view">
        <div
          v-for="review in paginatedReviews"
          :key="review.id"
          class="review-card"
          :class="{ 'reported': review.status === 'reported', 'high-rating': review.rating >= 4 }"
        >
          <div class="card-header">
            <div class="card-checkbox">
              <input
                type="checkbox"
                v-model="selectedItems"
                :value="review.id"
              >
            </div>
            <div class="card-rating">
              <div class="star-rating">
                <span
                  v-for="star in 5"
                  :key="star"
                  :class="{ filled: star <= review.rating }"
                  class="star"
                >
                  ⭐
                </span>
              </div>
              <span class="rating-number">{{ review.rating }}/5</span>
            </div>
            <div class="card-status">
              <span class="status-badge" :class="review.status">
                {{ getStatusText(review.status) }}
              </span>
            </div>
          </div>

          <div class="card-content">
            <div class="review-text">{{ review.content }}</div>

            <div v-if="review.images && review.images.length" class="review-images">
              <img
                v-for="(image, index) in review.images.slice(0, 4)"
                :key="index"
                :src="image"
                :alt="`评价图片${index + 1}`"
                @click="previewImage(image)"
                class="review-image"
              >
              <div v-if="review.images.length > 4" class="more-images">
                +{{ review.images.length - 4 }}
              </div>
            </div>

            <div v-if="review.tags && review.tags.length" class="review-tags">
              <span
                v-for="tag in review.tags"
                :key="tag"
                class="tag"
              >
                {{ tag }}
              </span>
            </div>
          </div>

          <div class="card-info">
            <div class="user-product-info">
              <div class="user-info-card">
                <img :src="review.user.avatar" :alt="review.user.nickname" class="user-avatar-small">
                <div class="user-details-card">
                  <div class="user-name">{{ review.user.nickname }}</div>
                  <div class="user-level">{{ review.user.memberLevel }}</div>
                </div>
              </div>
              <div class="product-info-card">
                <img :src="review.product.image" :alt="review.product.name" class="product-image-small">
                <div class="product-details-card">
                  <div class="product-name">{{ review.product.name }}</div>
                  <div class="product-spec">{{ review.product.spec }}</div>
                </div>
              </div>
            </div>

            <div class="card-meta">
              <div class="meta-item">
                <span class="meta-label">评价时间</span>
                <span class="meta-value">{{ formatDateTime(review.createTime) }}</span>
              </div>
              <div class="meta-item">
                <span class="meta-label">有用</span>
                <span class="meta-value">{{ review.helpfulCount }} 人</span>
              </div>
              <div v-if="review.reportCount > 0" class="meta-item report">
                <span class="meta-label">举报</span>
                <span class="meta-value">{{ review.reportCount }} 次</span>
              </div>
            </div>
          </div>

          <div v-if="review.moderatorReply" class="moderator-reply">
            <div class="reply-header">
              <span class="reply-icon">💬</span>
              <span class="reply-title">商家回复</span>
              <span class="reply-time">{{ formatDateTime(review.moderatorReply.time) }}</span>
            </div>
            <div class="reply-content">{{ review.moderatorReply.content }}</div>
          </div>

          <div class="card-actions">
            <button @click="viewDetails(review)" class="action-btn view">
              👁️ 详情
            </button>
            <button
              v-if="review.status === 'pending'"
              @click="approveReview(review)"
              class="action-btn approve"
            >
              ✅ 通过
            </button>
            <button
              v-if="review.status === 'pending'"
              @click="rejectReview(review)"
              class="action-btn reject"
            >
              ❌ 拒绝
            </button>
            <button
              @click="replyToReview(review)"
              class="action-btn reply"
            >
              💬 回复
            </button>
            <div class="dropdown">
              <button class="dropdown-toggle">⋮</button>
              <div class="dropdown-menu">
                <button @click="editReview(review)">✏️ 编辑</button>
                <button @click="hideReview(review)">👁️‍🗨️ 隐藏</button>
                <button @click="featureReview(review)">⭐ 设为精选</button>
                <button @click="deleteReview(review)" class="danger">🗑️ 删除</button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 分页组件 -->
      <div class="pagination">
        <div class="pagination-info">
          显示 {{ (currentPage - 1) * pageSize + 1 }} -
          {{ Math.min(currentPage * pageSize, filteredReviews.length) }} 条，
          共 {{ filteredReviews.length }} 条评价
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

    <!-- 评价详情弹窗 -->
    <div v-if="showDetailModal" class="modal-overlay" @click="closeDetailModal">
      <div class="modal-content detail-modal" @click.stop>
        <div class="modal-header">
          <h3>评价详情</h3>
          <button @click="closeDetailModal" class="modal-close">×</button>
        </div>
        <div class="modal-body">
          <div class="detail-content">
            <!-- 评价基本信息 -->
            <div class="detail-section">
              <h4>评价信息</h4>
              <div class="detail-grid">
                <div class="detail-item">
                  <label>评价等级</label>
                  <div class="rating-display">
                    <div class="star-rating">
                      <span
                        v-for="star in 5"
                        :key="star"
                        :class="{ filled: star <= selectedReview.rating }"
                        class="star"
                      >
                        ⭐
                      </span>
                    </div>
                    <span class="rating-text">{{ selectedReview.rating }}/5 分</span>
                  </div>
                </div>
                <div class="detail-item">
                  <label>评价状态</label>
                  <span class="status-badge" :class="selectedReview.status">
                    {{ getStatusText(selectedReview.status) }}
                  </span>
                </div>
                <div class="detail-item">
                  <label>评价时间</label>
                  <span>{{ formatDateTime(selectedReview.createTime) }}</span>
                </div>
                <div class="detail-item">
                  <label>有用次数</label>
                  <span>{{ selectedReview.helpfulCount }} 人觉得有用</span>
                </div>
              </div>
              <div class="review-content-detail">
                <label>评价内容</label>
                <div class="content-text">{{ selectedReview.content }}</div>
              </div>
            </div>

            <!-- 评价图片 -->
            <div v-if="selectedReview.images && selectedReview.images.length" class="detail-section">
              <h4>评价图片</h4>
              <div class="images-grid">
                <img
                  v-for="(image, index) in selectedReview.images"
                  :key="index"
                  :src="image"
                  :alt="`评价图片${index + 1}`"
                  @click="previewImage(image)"
                  class="review-image-large"
                >
              </div>
            </div>

            <!-- 用户信息 -->
            <div class="detail-section">
              <h4>用户信息</h4>
              <div class="user-detail">
                <img :src="selectedReview.user?.avatar" :alt="selectedReview.user?.nickname" class="user-avatar-large">
                <div class="user-info-detail">
                  <div class="info-row">
                    <label>用户昵称</label>
                    <span>{{ selectedReview.user?.nickname }}</span>
                  </div>
                  <div class="info-row">
                    <label>会员等级</label>
                    <span>{{ selectedReview.user?.memberLevel }}</span>
                  </div>
                  <div class="info-row">
                    <label>评价总数</label>
                    <span>{{ selectedReview.user?.reviewCount }} 条</span>
                  </div>
                  <div class="info-row">
                    <label>用户信誉</label>
                    <span>{{ selectedReview.user?.creditScore || 'A+' }}</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- 商品信息 -->
            <div class="detail-section">
              <h4>商品信息</h4>
              <div class="product-detail">
                <img :src="selectedReview.product?.image" :alt="selectedReview.product?.name" class="product-image-large">
                <div class="product-info-detail">
                  <div class="info-row">
                    <label>商品名称</label>
                    <span>{{ selectedReview.product?.name }}</span>
                  </div>
                  <div class="info-row">
                    <label>商品规格</label>
                    <span>{{ selectedReview.product?.spec }}</span>
                  </div>
                  <div class="info-row">
                    <label>商品价格</label>
                    <span>¥{{ selectedReview.product?.price }}</span>
                  </div>
                  <div class="info-row">
                    <label>商品评分</label>
                    <span>{{ selectedReview.product?.averageRating || 4.5 }}/5</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- 举报信息 -->
            <div v-if="selectedReview.reports && selectedReview.reports.length" class="detail-section">
              <h4>举报信息</h4>
              <div class="reports-list">
                <div
                  v-for="report in selectedReview.reports"
                  :key="report.id"
                  class="report-item"
                >
                  <div class="report-header">
                    <span class="report-reason">{{ report.reason }}</span>
                    <span class="report-time">{{ formatDateTime(report.time) }}</span>
                  </div>
                  <div class="report-content">{{ report.description }}</div>
                  <div class="report-user">举报人: {{ report.reporter }}</div>
                </div>
              </div>
            </div>

            <!-- 商家回复 -->
            <div v-if="selectedReview.moderatorReply" class="detail-section">
              <h4>商家回复</h4>
              <div class="reply-detail">
                <div class="reply-info">
                  <span class="reply-author">{{ selectedReview.moderatorReply.author }}</span>
                  <span class="reply-time">{{ formatDateTime(selectedReview.moderatorReply.time) }}</span>
                </div>
                <div class="reply-content">{{ selectedReview.moderatorReply.content }}</div>
              </div>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button @click="closeDetailModal" class="btn-cancel">关闭</button>
          <button v-if="selectedReview.status === 'pending'" @click="approveReview(selectedReview)" class="btn-approve">
            ✅ 通过审核
          </button>
          <button v-if="selectedReview.status === 'pending'" @click="rejectReview(selectedReview)" class="btn-reject">
            ❌ 拒绝审核
          </button>
          <button @click="replyToReview(selectedReview)" class="btn-reply">
            💬 回复评价
          </button>
        </div>
      </div>
    </div>

    <!-- 回复评价弹窗 -->
    <div v-if="showReplyModal" class="modal-overlay" @click="closeReplyModal">
      <div class="modal-content reply-modal" @click.stop>
        <div class="modal-header">
          <h3>回复评价</h3>
          <button @click="closeReplyModal" class="modal-close">×</button>
        </div>
        <div class="modal-body">
          <div class="reply-form">
            <div class="original-review">
              <h4>原评价内容</h4>
              <div class="review-summary">
                <div class="rating-summary">
                  <div class="star-rating">
                    <span
                      v-for="star in 5"
                      :key="star"
                      :class="{ filled: star <= replyReview.rating }"
                      class="star"
                    >
                      ⭐
                    </span>
                  </div>
                  <span>{{ replyReview.rating }}/5</span>
                </div>
                <div class="content-summary">{{ replyReview.content }}</div>
              </div>
            </div>
            <div class="reply-input">
              <h4>商家回复</h4>
              <textarea
                v-model="replyContent"
                placeholder="请输入回复内容..."
                rows="6"
                class="reply-textarea"
              ></textarea>
              <div class="reply-tips">
                <div class="tip-title">💡 回复建议</div>
                <ul class="tip-list">
                  <li>感谢用户的评价和反馈</li>
                  <li>针对问题给出具体解决方案</li>
                  <li>保持专业、友善的语调</li>
                  <li>提供联系方式以便进一步沟通</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button @click="closeReplyModal" class="btn-cancel">取消</button>
          <button @click="submitReply" class="btn-confirm" :disabled="!replyContent.trim()">
            💬 发送回复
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
const viewMode = ref('list')
const currentPage = ref(1)
const pageSize = ref(10)
const searchKeyword = ref('')
const sortBy = ref('createTime')
const sortOrder = ref('desc')
const selectedItems = ref([])
const selectAll = ref(false)

// 弹窗控制
const showDetailModal = ref(false)
const showReplyModal = ref(false)
const selectedReview = ref({})
const replyReview = ref({})
const replyContent = ref('')

// 筛选条件
const filters = reactive({
  status: '',
  rating: '',
  type: '',
  timeRange: 'today'
})

// 统计数据
const statistics = reactive({
  pendingReviews: 42,
  todayApproved: 128,
  approvedChange: 15,
  reportedReviews: 8,
  averageRating: 4.3,
  ratingTrend: 0.2
})

// 评价数据
const reviews = ref([
  {
    id: 'REV001',
    content: '商品质量很好，物流也很快，包装精美，非常满意！五星好评！',
    rating: 5,
    status: 'pending',
    type: 'product',
    createTime: new Date('2024-12-01 14:30:00'),
    helpfulCount: 15,
    reportCount: 0,
    isAnonymous: false,
    images: [
      '/images/review1-1.jpg',
      '/images/review1-2.jpg'
    ],
    tags: ['质量好', '物流快', '包装精美'],
    user: {
      id: 1001,
      nickname: '张小明',
      avatar: '/images/avatar1.jpg',
      memberLevel: '金牌会员',
      reviewCount: 45,
      creditScore: 'A+'
    },
    product: {
      id: 'P001',
      name: '无线蓝牙耳机',
      spec: '黑色 | 标准版',
      price: 299,
      image: '/images/product1.jpg',
      averageRating: 4.5
    }
  },
  {
    id: 'REV002',
    content: '东西收到了，但是和描述不太一样，颜色偏差比较大，而且包装有些破损。',
    rating: 2,
    status: 'reported',
    type: 'product',
    createTime: new Date('2024-11-30 16:20:00'),
    helpfulCount: 8,
    reportCount: 3,
    isAnonymous: false,
    images: [
      '/images/review2-1.jpg'
    ],
    tags: ['颜色偏差', '包装破损'],
    user: {
      id: 1002,
      nickname: '李美丽',
      avatar: '/images/avatar2.jpg',
      memberLevel: '银牌会员',
      reviewCount: 23,
      creditScore: 'B+'
    },
    product: {
      id: 'P002',
      name: '时尚女装连衣裙',
      spec: '红色 | M码',
      price: 158,
      image: '/images/product2.jpg',
      averageRating: 4.2
    },
    reports: [
      {
        id: 'RPT001',
        reason: '恶意差评',
        description: '用户恶意给差评，影响商品信誉',
        reporter: '商家客服',
        time: new Date('2024-11-30 18:00:00')
      },
      {
        id: 'RPT002',
        reason: '不实评价',
        description: '评价内容与实际情况不符',
        reporter: '其他用户',
        time: new Date('2024-12-01 09:00:00')
      }
    ],
    moderatorReply: {
      author: '客服小张',
      content: '感谢您的评价，我们已经注意到您提到的问题。关于颜色偏差，可能是由于显示器色差造成的。我们会联系您处理包装破损的问题，并提供相应的补偿。',
      time: new Date('2024-12-01 10:30:00')
    }
  },
  {
    id: 'REV003',
    content: '物流速度很快，第二天就收到了。商品质量也不错，性价比很高，推荐购买！',
    rating: 4,
    status: 'approved',
    type: 'logistics',
    createTime: new Date('2024-11-29 11:45:00'),
    helpfulCount: 22,
    reportCount: 0,
    isAnonymous: false,
    images: [],
    tags: ['物流快', '性价比高'],
    user: {
      id: 1003,
      nickname: '王大强',
      avatar: '/images/avatar3.jpg',
      memberLevel: '普通会员',
      reviewCount: 12,
      creditScore: 'A'
    },
    product: {
      id: 'P003',
      name: '智能手机壳',
      spec: '透明 | 适用iPhone 15',
      price: 39,
      image: '/images/product3.jpg',
      averageRating: 4.3
    }
  },
  {
    id: 'REV004',
    content: '服务态度很好，遇到问题及时解决，客服很耐心。商品也很满意，会继续关注。',
    rating: 5,
    status: 'approved',
    type: 'service',
    createTime: new Date('2024-11-28 20:15:00'),
    helpfulCount: 31,
    reportCount: 0,
    isAnonymous: false,
    images: [],
    tags: ['服务好', '客服耐心'],
    user: {
      id: 1004,
      nickname: '赵小花',
      avatar: '/images/avatar4.jpg',
      memberLevel: '钻石会员',
      reviewCount: 89,
      creditScore: 'A+'
    },
    product: {
      id: 'P004',
      name: '家用电器套装',
      spec: '标准版',
      price: 1299,
      image: '/images/product4.jpg',
      averageRating: 4.6
    },
    moderatorReply: {
      author: '客服小李',
      content: '非常感谢您的好评和支持！我们会继续努力提供更好的产品和服务。如有任何问题，请随时联系我们。',
      time: new Date('2024-11-29 09:00:00')
    }
  }
])

// 计算属性
const filteredReviews = computed(() => {
  let result = reviews.value

  // 按状态筛选
  if (filters.status) {
    result = result.filter(review => review.status === filters.status)
  }

  // 按评分筛选
  if (filters.rating) {
    result = result.filter(review => review.rating === parseInt(filters.rating))
  }

  // 按类型筛选
  if (filters.type) {
    result = result.filter(review => review.type === filters.type)
  }

  // 关键词搜索
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    result = result.filter(review =>
      review.content.toLowerCase().includes(keyword) ||
      review.user.nickname.toLowerCase().includes(keyword) ||
      review.product.name.toLowerCase().includes(keyword)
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

const totalPages = computed(() => Math.ceil(filteredReviews.value.length / pageSize.value))

const paginatedReviews = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredReviews.value.slice(start, end)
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
    console.log('评价数据已刷新')
  } catch (error) {
    console.error('刷新失败:', error)
  } finally {
    loading.value = false
  }
}

const exportData = () => {
  console.log('导出评价数据')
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
    selectedItems.value = paginatedReviews.value.map(review => review.id)
  } else {
    selectedItems.value = []
  }
}

const goToPage = (page) => {
  if (page >= 1 && page <= totalPages.value) {
    currentPage.value = page
  }
}

const viewDetails = (review) => {
  selectedReview.value = review
  showDetailModal.value = true
}

const closeDetailModal = () => {
  showDetailModal.value = false
  selectedReview.value = {}
}

const approveReview = async (review) => {
  try {
    await new Promise(resolve => setTimeout(resolve, 1000))
    review.status = 'approved'
    console.log(`评价 ${review.id} 审核通过`)
  } catch (error) {
    console.error('审核失败:', error)
  }
}

const rejectReview = async (review) => {
  const reason = prompt('请输入拒绝理由:')
  if (!reason) return

  try {
    await new Promise(resolve => setTimeout(resolve, 1000))
    review.status = 'rejected'
    review.rejectReason = reason
    console.log(`评价 ${review.id} 审核拒绝: ${reason}`)
  } catch (error) {
    console.error('审核失败:', error)
  }
}

const batchApprove = async () => {
  if (selectedItems.value.length === 0) return

  if (confirm(`确定要批量通过选中的 ${selectedItems.value.length} 条评价吗？`)) {
    try {
      await new Promise(resolve => setTimeout(resolve, 1500))

      selectedItems.value.forEach(id => {
        const review = reviews.value.find(r => r.id === id)
        if (review && review.status === 'pending') {
          review.status = 'approved'
        }
      })

      selectedItems.value = []
      selectAll.value = false
      console.log('批量审核通过完成')
    } catch (error) {
      console.error('批量审核失败:', error)
    }
  }
}

const batchReject = async () => {
  if (selectedItems.value.length === 0) return

  const reason = prompt(`请输入批量拒绝的理由 (将拒绝 ${selectedItems.value.length} 条评价):`)
  if (!reason) return

  try {
    await new Promise(resolve => setTimeout(resolve, 1500))

    selectedItems.value.forEach(id => {
      const review = reviews.value.find(r => r.id === id)
      if (review && review.status === 'pending') {
        review.status = 'rejected'
        review.rejectReason = reason
      }
    })

    selectedItems.value = []
    selectAll.value = false
    console.log('批量拒绝完成')
  } catch (error) {
    console.error('批量拒绝失败:', error)
  }
}

const replyToReview = (review) => {
  replyReview.value = review
  replyContent.value = review.moderatorReply ? review.moderatorReply.content : ''
  showReplyModal.value = true
}

const closeReplyModal = () => {
  showReplyModal.value = false
  replyReview.value = {}
  replyContent.value = ''
}

const submitReply = async () => {
  if (!replyContent.value.trim()) return

  try {
    await new Promise(resolve => setTimeout(resolve, 1000))

    replyReview.value.moderatorReply = {
      author: '管理员',
      content: replyContent.value,
      time: new Date()
    }

    console.log(`评价 ${replyReview.value.id} 回复成功`)
    closeReplyModal()
  } catch (error) {
    console.error('回复失败:', error)
  }
}

const editReview = (review) => {
  console.log('编辑评价:', review.id)
  // 实现编辑功能
}

const hideReview = async (review) => {
  if (confirm('确定要隐藏这条评价吗？隐藏后用户将无法看到。')) {
    try {
      await new Promise(resolve => setTimeout(resolve, 1000))
      review.hidden = true
      console.log(`评价 ${review.id} 已隐藏`)
    } catch (error) {
      console.error('隐藏失败:', error)
    }
  }
}

const featureReview = async (review) => {
  if (confirm('确定要将这条评价设为精选吗？')) {
    try {
      await new Promise(resolve => setTimeout(resolve, 1000))
      review.featured = true
      console.log(`评价 ${review.id} 已设为精选`)
    } catch (error) {
      console.error('设置失败:', error)
    }
  }
}

const contactUser = (user) => {
  console.log('联系用户:', user.nickname)
  // 实现联系用户功能
}

const deleteReview = async (review) => {
  if (confirm('确定要删除这条评价吗？删除后无法恢复。')) {
    try {
      await new Promise(resolve => setTimeout(resolve, 1000))
      const index = reviews.value.findIndex(r => r.id === review.id)
      if (index > -1) {
        reviews.value.splice(index, 1)
      }
      console.log(`评价 ${review.id} 已删除`)
    } catch (error) {
      console.error('删除失败:', error)
    }
  }
}

const previewImage = (url) => {
  window.open(url, '_blank')
}

// 工具函数
const getStatusText = (status) => {
  const statusMap = {
    pending: '待审核',
    approved: '已通过',
    rejected: '已拒绝',
    reported: '已举报'
  }
  return statusMap[status] || status
}

const formatDateTime = (date) => {
  const d = new Date(date)
  return `${d.getFullYear()}-${(d.getMonth() + 1).toString().padStart(2, '0')}-${d.getDate().toString().padStart(2, '0')} ${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`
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

// 监听选中项变化
watch(selectedItems, (newVal) => {
  selectAll.value = newVal.length === paginatedReviews.value.length && newVal.length > 0
}, { deep: true })

// 监听分页数据变化，重置选择状态
watch(paginatedReviews, () => {
  selectedItems.value = []
  selectAll.value = false
})

// 组件挂载
onMounted(() => {
  refreshData()
})
</script>

<style scoped>
.review-audit-container {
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
}

.stat-card.pending .stat-icon {
  background: #fff3cd;
}

.stat-card.approved .stat-icon {
  background: #d1e7dd;
}

.stat-card.reported .stat-icon {
  background: #f8d7da;
}

.stat-card.avgRating .stat-icon {
  background: #cff4fc;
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

.btn-batch.btn-approve {
  background: #28a745;
  color: white;
}

.btn-batch.btn-approve:hover:not(:disabled) {
  background: #218838;
}

.btn-batch.btn-reject {
  background: #dc3545;
  color: white;
}

.btn-batch.btn-reject:hover:not(:disabled) {
  background: #c82333;
}

/* 评价列表 */
.review-list {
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

.review-table {
  width: 100%;
  border-collapse: collapse;
}

.review-table th,
.review-table td {
  padding: 16px;
  text-align: left;
  border-bottom: 1px solid #eee;
}

.review-table th {
  background: #f8f9fa;
  font-weight: 600;
  color: #495057;
  font-size: 14px;
}

.review-table tr:hover {
  background: #f8f9fa;
}

.review-table tr.reported {
  background: #fff5f5;
}

.review-table tr.high-rating {
  background: #f0fff4;
}

.review-info {
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-width: 300px;
}

.review-content {
  font-size: 14px;
  color: #2c3e50;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.review-meta {
  display: flex;
  gap: 8px;
  font-size: 12px;
  color: #6c757d;
}

.has-images,
.anonymous,
.report-count {
  background: #f8f9fa;
  padding: 2px 6px;
  border-radius: 4px;
}

.report-count {
  background: #fee;
  color: #d63384;
}

.review-tags {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
}

.tag {
  background: #e3f2fd;
  color: #1976d2;
  padding: 2px 6px;
  border-radius: 4px;
  font-size: 11px;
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

.user-level {
  font-size: 12px;
  color: #667eea;
}

.user-stats {
  font-size: 11px;
  color: #6c757d;
}

.product-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.product-image {
  width: 40px;
  height: 40px;
  border-radius: 6px;
  overflow: hidden;
}

.product-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.product-details {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.product-name {
  font-weight: 600;
  color: #2c3e50;
  font-size: 14px;
}

.product-spec {
  font-size: 12px;
  color: #6c757d;
}

.product-price {
  font-size: 12px;
  color: #e67e22;
  font-weight: 600;
}

.rating-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
  align-items: center;
}

.star-rating {
  display: flex;
  gap: 2px;
}

.star {
  font-size: 16px;
  color: #ddd;
  transition: color 0.2s ease;
}

.star.filled {
  color: #ffc107;
}

.rating-number {
  font-weight: 600;
  color: #2c3e50;
}

.helpful-count {
  font-size: 11px;
  color: #6c757d;
}

.status-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
  align-items: center;
}

.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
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

.status-badge.reported {
  background: #f8d7da;
  color: #721c24;
}

.has-reply {
  font-size: 11px;
  color: #1976d2;
}

.time-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.create-time {
  font-weight: 500;
  color: #2c3e50;
  font-size: 13px;
}

.time-ago {
  font-size: 11px;
  color: #6c757d;
}

.action-buttons {
  display: flex;
  gap: 6px;
  align-items: center;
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

.btn-action.btn-view {
  background: #e2e3e5;
  color: #495057;
}

.btn-action.btn-view:hover {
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

.btn-action.btn-reply {
  background: #cff4fc;
  color: #055160;
}

.btn-action.btn-reply:hover {
  background: #9eeaf9;
}

.dropdown {
  position: relative;
}

.dropdown-btn {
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

.dropdown-menu {
  position: absolute;
  top: 100%;
  right: 0;
  background: white;
  border: 1px solid #ddd;
  border-radius: 6px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  z-index: 10;
  min-width: 120px;
  display: none;
}

.dropdown:hover .dropdown-menu {
  display: block;
}

.dropdown-menu button {
  display: block;
  width: 100%;
  padding: 8px 12px;
  border: none;
  background: none;
  text-align: left;
  cursor: pointer;
  font-size: 14px;
}

.dropdown-menu button:hover {
  background: #f8f9fa;
}

.dropdown-menu button.danger {
  color: #dc3545;
}

/* 卡片视图 */
.card-view {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
  gap: 24px;
  padding: 24px;
}

.review-card {
  border: 1px solid #eee;
  border-radius: 12px;
  overflow: hidden;
  transition: all 0.3s ease;
  background: white;
}

.review-card:hover {
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
  transform: translateY(-4px);
}

.review-card.reported {
  border-color: #dc3545;
  box-shadow: 0 0 0 2px rgba(220, 53, 69, 0.1);
}

.review-card.high-rating {
  border-color: #28a745;
  box-shadow: 0 0 0 2px rgba(40, 167, 69, 0.1);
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

.card-rating {
  display: flex;
  align-items: center;
  gap: 8px;
}

.card-content {
  padding: 16px;
}

.review-text {
  font-size: 14px;
  line-height: 1.6;
  color: #2c3e50;
  margin-bottom: 12px;
}

.review-images {
  display: flex;
  gap: 8px;
  margin-bottom: 12px;
  position: relative;
}

.review-image {
  width: 60px;
  height: 60px;
  border-radius: 6px;
  object-fit: cover;
  cursor: pointer;
  transition: transform 0.2s ease;
}

.review-image:hover {
  transform: scale(1.1);
}

.more-images {
  position: absolute;
  right: 8px;
  bottom: 8px;
  background: rgba(0, 0, 0, 0.7);
  color: white;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
}

.card-info {
  padding: 16px;
  border-top: 1px solid #f0f0f0;
}

.user-product-info {
  display: flex;
  justify-content: space-between;
  margin-bottom: 12px;
}

.user-info-card {
  display: flex;
  align-items: center;
  gap: 8px;
}

.user-avatar-small {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  object-fit: cover;
}

.user-details-card {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.user-details-card .user-name {
  font-size: 13px;
  font-weight: 600;
}

.user-details-card .user-level {
  font-size: 11px;
  color: #667eea;
}

.product-info-card {
  display: flex;
  align-items: center;
  gap: 8px;
}

.product-image-small {
  width: 32px;
  height: 32px;
  border-radius: 4px;
  object-fit: cover;
}

.product-details-card {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.product-details-card .product-name {
  font-size: 13px;
  font-weight: 600;
}

.product-details-card .product-spec {
  font-size: 11px;
  color: #6c757d;
}

.card-meta {
  display: flex;
  justify-content: space-between;
  margin-bottom: 12px;
}

.meta-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}

.meta-item.report {
  color: #dc3545;
}

.meta-label {
  font-size: 11px;
  color: #6c757d;
}

.meta-value {
  font-size: 12px;
  font-weight: 600;
  color: #2c3e50;
}

.moderator-reply {
  margin: 16px;
  padding: 12px;
  background: #f8f9fa;
  border-radius: 8px;
  border-left: 4px solid #667eea;
}

.reply-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.reply-icon {
  font-size: 16px;
}

.reply-title {
  font-weight: 600;
  color: #2c3e50;
}

.reply-time {
  font-size: 11px;
  color: #6c757d;
  margin-left: auto;
}

.reply-content {
  font-size: 14px;
  line-height: 1.4;
  color: #495057;
}

.card-actions {
  display: flex;
  gap: 8px;
  align-items: center;
  padding: 16px;
  border-top: 1px solid #f0f0f0;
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

.action-btn.approve {
  background: #d1e7dd;
  color: #0f5132;
}

.action-btn.reject {
  background: #f8d7da;
  color: #721c24;
}

.action-btn.reply {
  background: #cff4fc;
  color: #055160;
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
}

/* 分页组件 */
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

.reply-modal {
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

.rating-display {
  display: flex;
  align-items: center;
  gap: 8px;
}

.rating-text {
  font-weight: 600;
  color: #2c3e50;
}

.review-content-detail {
  margin-top: 16px;
}

.review-content-detail label {
  display: block;
  font-size: 14px;
  color: #6c757d;
  font-weight: 500;
  margin-bottom: 8px;
}

.content-text {
  background: white;
  padding: 16px;
  border-radius: 8px;
  font-size: 14px;
  line-height: 1.6;
  color: #2c3e50;
}

.images-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: 12px;
}

.review-image-large {
  width: 100%;
  height: 120px;
  object-fit: cover;
  border-radius: 8px;
  cursor: pointer;
  transition: transform 0.2s ease;
}

.review-image-large:hover {
  transform: scale(1.05);
}

.user-detail,
.product-detail {
  display: flex;
  gap: 16px;
}

.user-avatar-large,
.product-image-large {
  width: 80px;
  height: 80px;
  border-radius: 12px;
  object-fit: cover;
}

.user-info-detail,
.product-info-detail {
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

.reports-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.report-item {
  padding: 16px;
  background: white;
  border-radius: 8px;
  border-left: 4px solid #dc3545;
}

.report-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.report-reason {
  font-weight: 600;
  color: #dc3545;
}

.report-time {
  font-size: 12px;
  color: #6c757d;
}

.report-content {
  font-size: 14px;
  color: #495057;
  margin-bottom: 8px;
  line-height: 1.4;
}

.report-user {
  font-size: 12px;
  color: #6c757d;
}

.reply-detail {
  background: white;
  padding: 16px;
  border-radius: 8px;
  border-left: 4px solid #667eea;
}

.reply-info {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
}

.reply-author {
  font-weight: 600;
  color: #2c3e50;
}

.reply-time {
  font-size: 12px;
  color: #6c757d;
}

.reply-content {
  font-size: 14px;
  line-height: 1.4;
  color: #495057;
}

/* 回复表单 */
.reply-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.original-review h4,
.reply-input h4 {
  margin: 0 0 12px 0;
  font-size: 16px;
  color: #2c3e50;
}

.review-summary {
  background: #f8f9fa;
  padding: 16px;
  border-radius: 8px;
}

.rating-summary {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.content-summary {
  font-size: 14px;
  line-height: 1.4;
  color: #495057;
}

.reply-textarea {
  width: 100%;
  padding: 12px;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 14px;
  resize: vertical;
  outline: none;
  transition: border-color 0.2s ease;
  box-sizing: border-box;
}

.reply-textarea:focus {
  border-color: #667eea;
}

.reply-tips {
  background: #e3f2fd;
  padding: 16px;
  border-radius: 8px;
  margin-top: 12px;
}

.tip-title {
  font-weight: 600;
  color: #1976d2;
  margin-bottom: 8px;
}

.tip-list {
  margin: 0;
  padding-left: 20px;
}

.tip-list li {
  font-size: 13px;
  color: #495057;
  margin-bottom: 4px;
}

/* 按钮样式 */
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

.btn-approve,
.btn-reject,
.btn-reply,
.btn-confirm {
  padding: 10px 20px;
  border: none;
  border-radius: 8px;
  color: white;
  cursor: pointer;
  transition: all 0.2s ease;
  font-weight: 500;
}

.btn-approve {
  background: #28a745;
}

.btn-approve:hover {
  background: #218838;
}

.btn-reject {
  background: #dc3545;
}

.btn-reject:hover {
  background: #c82333;
}

.btn-reply,
.btn-confirm {
  background: #667eea;
}

.btn-reply:hover,
.btn-confirm:hover {
  background: #5a6fd8;
}

.btn-confirm:disabled {
  opacity: 0.5;
  cursor: not-allowed;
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
  .review-audit-container {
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

  .list-header {
    flex-direction: column;
    gap: 16px;
  }

  .review-table {
    font-size: 12px;
  }

  .review-table th,
  .review-table td {
    padding: 8px;
  }

  .modal-content {
    width: 95vw;
    margin: 10px;
  }

  .detail-grid {
    grid-template-columns: 1fr;
  }

  .user-detail,
  .product-detail {
    flex-direction: column;
  }

  .images-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}
</style>