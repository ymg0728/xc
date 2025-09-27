<template>
  <div class="review-management">
    <!-- 页面标题和操作栏 -->
    <div class="page-header">
      <div class="header-content">
        <div class="header-left">
          <h1>⭐ 评价审核管理系统</h1>
          <p>统一管理商品评价内容，恶意评价识别和审核流程控制</p>
        </div>
        <div class="header-actions">
          <el-button type="primary" @click="syncWithFrontend" :loading="syncing">
            <el-icon><Refresh /></el-icon>
            同步前台评价数据
          </el-button>
          <el-button @click="exportReviewData" :loading="exporting">
            <el-icon><Download /></el-icon>
            导出评价数据
          </el-button>
          <el-button @click="autoReview" type="warning">
            <el-icon><MagicStick /></el-icon>
            智能审核
          </el-button>
          <el-button @click="batchApprove" :disabled="selectedReviews.length === 0">
            <el-icon><Select /></el-icon>
            批量审核({{ selectedReviews.length }})
          </el-button>
        </div>
      </div>
    </div>

    <!-- 评价统计数据 -->
    <div class="review-stats-section">
      <el-row :gutter="20">
        <el-col :span="6">
          <el-card class="stats-card">
            <div class="stats-content">
              <div class="stats-icon total">⭐</div>
              <div class="stats-info">
                <div class="stats-number">{{ reviewStats.totalReviews }}</div>
                <div class="stats-label">总评价数</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stats-card">
            <div class="stats-content">
              <div class="stats-icon pending">⏳</div>
              <div class="stats-info">
                <div class="stats-number">{{ reviewStats.pendingReviews }}</div>
                <div class="stats-label">待审核评价</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stats-card">
            <div class="stats-content">
              <div class="stats-icon rejected">❌</div>
              <div class="stats-info">
                <div class="stats-number">{{ reviewStats.rejectedReviews }}</div>
                <div class="stats-label">违规评价</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stats-card">
            <div class="stats-content">
              <div class="stats-icon avg-rating">📊</div>
              <div class="stats-info">
                <div class="stats-number">{{ reviewStats.avgRating }}</div>
                <div class="stats-label">平均评分</div>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 前台评价预览 -->
    <div class="frontend-preview-section">
      <el-card>
        <template #header>
          <div class="preview-header">
            <span>📱 小程序评价展示实时预览</span>
            <el-switch
              v-model="showPreview"
              active-text="显示预览"
              inactive-text="隐藏预览"
            />
          </div>
        </template>
        <div v-show="showPreview" class="review-preview">
          <div class="mini-program-review">
            <div class="review-header">
              <div class="header-title">
                <el-icon><Star /></el-icon>
                <span>商品评价</span>
              </div>
              <div class="rating-summary">
                <span>4.8分</span>
                <div class="stars">★★★★★</div>
              </div>
            </div>
            <div class="review-list-preview">
              <div v-for="review in previewReviews.slice(0, 3)" :key="review.id"
                   class="review-item-preview">
                <div class="reviewer-info">
                  <img :src="review.user.avatar" :alt="review.user.nickname" class="reviewer-avatar" />
                  <div class="reviewer-details">
                    <div class="reviewer-name">{{ review.user.nickname }}</div>
                    <div class="review-rating">
                      <span class="stars">{{ '★'.repeat(review.rating) + '☆'.repeat(5 - review.rating) }}</span>
                      <span class="rating-text">{{ review.rating }}分</span>
                    </div>
                  </div>
                </div>
                <div class="review-content">{{ review.content }}</div>
                <div v-if="review.images?.length" class="review-images">
                  <img v-for="image in review.images.slice(0, 3)" :key="image" :src="image" class="review-image" />
                </div>
                <div class="review-time">{{ formatTime(review.createdAt) }}</div>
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
                placeholder="搜索评价内容、用户昵称、商品名称..."
                clearable
                @input="handleSearch"
              >
                <template #prefix>
                  <el-icon><Search /></el-icon>
                </template>
              </el-input>
            </el-col>
            <el-col :span="4">
              <el-select v-model="searchParams.rating" placeholder="评分等级" clearable>
                <el-option label="全部评分" value="" />
                <el-option label="5星好评" value="5" />
                <el-option label="4星好评" value="4" />
                <el-option label="3星中评" value="3" />
                <el-option label="2星差评" value="2" />
                <el-option label="1星差评" value="1" />
              </el-select>
            </el-col>
            <el-col :span="4">
              <el-select v-model="searchParams.status" placeholder="审核状态" clearable>
                <el-option label="全部状态" value="" />
                <el-option label="待审核" value="pending" />
                <el-option label="已通过" value="approved" />
                <el-option label="已拒绝" value="rejected" />
                <el-option label="需人工审核" value="manual_review" />
              </el-select>
            </el-col>
            <el-col :span="4">
              <el-select v-model="searchParams.riskLevel" placeholder="风险等级" clearable>
                <el-option label="全部等级" value="" />
                <el-option label="正常" value="normal" />
                <el-option label="可疑" value="suspicious" />
                <el-option label="违规" value="violation" />
                <el-option label="恶意" value="malicious" />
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

    <!-- 评价列表 -->
    <div class="review-list-section">
      <el-card>
        <template #header>
          <div class="list-header">
            <span>评价列表 ({{ totalCount }})</span>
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
            :data="reviews"
            @selection-change="handleSelectionChange"
            stripe
            style="width: 100%"
          >
            <el-table-column type="selection" width="55" />

            <el-table-column label="用户信息" min-width="200">
              <template #default="{ row }">
                <div class="user-info-cell">
                  <img :src="row.user.avatar" :alt="row.user.nickname" class="user-avatar-small" />
                  <div class="user-details">
                    <div class="user-name">{{ row.user.nickname }}</div>
                    <div class="user-id">ID: {{ row.user.id }}</div>
                  </div>
                </div>
              </template>
            </el-table-column>

            <el-table-column label="商品信息" min-width="250">
              <template #default="{ row }">
                <div class="product-info-cell">
                  <img :src="row.product.image" :alt="row.product.name" class="product-image-small" />
                  <div class="product-details">
                    <div class="product-name">{{ row.product.name }}</div>
                    <div class="product-sku">SKU: {{ row.product.sku }}</div>
                  </div>
                </div>
              </template>
            </el-table-column>

            <el-table-column label="评分" width="120">
              <template #default="{ row }">
                <div class="rating-cell">
                  <el-rate v-model="row.rating" disabled size="small" />
                  <span class="rating-text">{{ row.rating }}分</span>
                </div>
              </template>
            </el-table-column>

            <el-table-column label="评价内容" min-width="300">
              <template #default="{ row }">
                <div class="review-content-cell">
                  <div class="content-text">{{ row.content }}</div>
                  <div v-if="row.images?.length" class="content-images">
                    <img v-for="image in row.images.slice(0, 3)" :key="image" :src="image" class="content-image" />
                    <span v-if="row.images.length > 3" class="image-more">+{{ row.images.length - 3 }}</span>
                  </div>
                </div>
              </template>
            </el-table-column>

            <el-table-column label="审核状态" width="120">
              <template #default="{ row }">
                <el-tag :type="getStatusType(row.status)">
                  {{ getStatusText(row.status) }}
                </el-tag>
              </template>
            </el-table-column>

            <el-table-column label="风险等级" width="100">
              <template #default="{ row }">
                <el-tag :type="getRiskType(row.riskLevel)">
                  {{ getRiskText(row.riskLevel) }}
                </el-tag>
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
                  <el-button size="small" @click="viewReview(row)">
                    <el-icon><View /></el-icon>
                    查看
                  </el-button>
                  <el-button size="small" type="primary" @click="auditReview(row)">
                    <el-icon><Edit /></el-icon>
                    审核
                  </el-button>
                  <el-dropdown @command="handleAction">
                    <el-button size="small">
                      更多<el-icon class="el-icon--right"><arrow-down /></el-icon>
                    </el-button>
                    <template #dropdown>
                      <el-dropdown-menu>
                        <el-dropdown-item :command="`approve_${row.id}`">
                          <el-icon><CircleCheck /></el-icon>通过审核
                        </el-dropdown-item>
                        <el-dropdown-item :command="`reject_${row.id}`">
                          <el-icon><CircleClose /></el-icon>拒绝审核
                        </el-dropdown-item>
                        <el-dropdown-item :command="`hide_${row.id}`">
                          <el-icon><Hide /></el-icon>隐藏评价
                        </el-dropdown-item>
                        <el-dropdown-item :command="`delete_${row.id}`" class="danger">
                          <el-icon><Delete /></el-icon>删除评价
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
          <div v-loading="loading" class="review-grid">
            <div
              v-for="review in reviews"
              :key="review.id"
              class="review-card"
              @click="viewReview(review)"
            >
              <div class="card-header">
                <div class="user-info-header">
                  <img :src="review.user.avatar" :alt="review.user.nickname" class="user-avatar" />
                  <div class="user-name">{{ review.user.nickname }}</div>
                </div>
                <el-tag :type="getStatusType(review.status)" size="small">
                  {{ getStatusText(review.status) }}
                </el-tag>
              </div>

              <div class="card-content">
                <div class="product-info-card">
                  <img :src="review.product.image" :alt="review.product.name" class="product-image" />
                  <div class="product-name-card">{{ review.product.name }}</div>
                </div>

                <div class="rating-section">
                  <el-rate v-model="review.rating" disabled size="small" />
                  <span class="rating-text-card">{{ review.rating }}分</span>
                </div>

                <div class="review-content-card">{{ review.content }}</div>

                <div v-if="review.images?.length" class="review-images-card">
                  <img v-for="image in review.images.slice(0, 3)" :key="image" :src="image" class="review-image-card" />
                  <span v-if="review.images.length > 3" class="image-more-card">+{{ review.images.length - 3 }}</span>
                </div>

                <div class="review-meta">
                  <div class="meta-item">
                    <span class="meta-label">风险等级:</span>
                    <el-tag :type="getRiskType(review.riskLevel)" size="small">
                      {{ getRiskText(review.riskLevel) }}
                    </el-tag>
                  </div>
                </div>
              </div>

              <div class="card-footer">
                <div class="time-info">{{ formatDateTime(review.createdAt) }}</div>
                <div class="action-buttons-card">
                  <el-button size="small" @click.stop="auditReview(review)">审核</el-button>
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

    <!-- 评价详情对话框 -->
    <el-dialog
      v-model="showReviewDialog"
      title="评价详情"
      width="900px"
      @close="closeReviewDialog"
    >
      <div v-if="selectedReview" class="review-detail-dialog">
        <div class="detail-sections">
          <div class="detail-section">
            <h4>用户信息</h4>
            <div class="detail-content">
              <div class="user-info-detail">
                <img :src="selectedReview.user.avatar" :alt="selectedReview.user.nickname" class="user-avatar-large" />
                <div class="user-details-large">
                  <div class="user-name-large">{{ selectedReview.user.nickname }}</div>
                  <div class="user-id-large">用户ID: {{ selectedReview.user.id }}</div>
                  <div class="user-member-large">{{ selectedReview.user.memberLevel || '普通用户' }}</div>
                  <div class="user-history">历史评价: {{ selectedReview.user.reviewCount || 0 }}条</div>
                </div>
              </div>
            </div>
          </div>

          <div class="detail-section">
            <h4>商品信息</h4>
            <div class="detail-content">
              <div class="product-info-detail">
                <img :src="selectedReview.product.image" :alt="selectedReview.product.name" class="product-image-large" />
                <div class="product-details-large">
                  <div class="product-name-large">{{ selectedReview.product.name }}</div>
                  <div class="product-sku-large">SKU: {{ selectedReview.product.sku }}</div>
                  <div class="product-price">价格: ¥{{ selectedReview.product.price }}</div>
                </div>
              </div>
            </div>
          </div>

          <div class="detail-section">
            <h4>评价内容</h4>
            <div class="detail-content">
              <div class="review-rating-large">
                <el-rate v-model="selectedReview.rating" disabled />
                <span class="rating-text-large">{{ selectedReview.rating }}分</span>
              </div>
              <div class="review-content-large">{{ selectedReview.content }}</div>
              <div v-if="selectedReview.images?.length" class="review-images-large">
                <img v-for="image in selectedReview.images" :key="image" :src="image" class="review-image-large" @click="previewImage(image)" />
              </div>
            </div>
          </div>

          <div class="detail-section">
            <h4>风险分析</h4>
            <div class="detail-content">
              <div class="risk-analysis">
                <div class="risk-level">
                  <span class="risk-label">风险等级:</span>
                  <el-tag :type="getRiskType(selectedReview.riskLevel)">
                    {{ getRiskText(selectedReview.riskLevel) }}
                  </el-tag>
                </div>
                <div v-if="selectedReview.riskFactors?.length" class="risk-factors">
                  <div class="risk-factors-title">风险因素:</div>
                  <div v-for="factor in selectedReview.riskFactors" :key="factor.type" class="risk-factor">
                    <el-tag :type="factor.level === 'high' ? 'danger' : factor.level === 'medium' ? 'warning' : 'info'" size="small">
                      {{ factor.description }}
                    </el-tag>
                  </div>
                </div>
                <div v-else class="no-risk">
                  <el-tag type="success">该评价暂无风险因素</el-tag>
                </div>
              </div>
            </div>
          </div>

          <div class="detail-section">
            <h4>审核记录</h4>
            <div class="detail-content">
              <div class="audit-logs">
                <div v-for="log in selectedReview.auditLogs || []" :key="log.id" class="audit-log-item">
                  <div class="log-time">{{ formatDateTime(log.timestamp) }}</div>
                  <div class="log-action">{{ log.action }}</div>
                  <div class="log-operator">{{ log.operator }}</div>
                  <div class="log-reason">{{ log.reason || '-' }}</div>
                </div>
                <div v-if="!selectedReview.auditLogs?.length" class="no-logs">
                  暂无审核记录
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="audit-section">
          <h4>审核操作</h4>
          <div class="audit-form">
            <el-form :model="auditForm" label-width="100px">
              <el-form-item label="审核结果">
                <el-radio-group v-model="auditForm.result">
                  <el-radio label="approved">通过</el-radio>
                  <el-radio label="rejected">拒绝</el-radio>
                  <el-radio label="manual_review">需人工复审</el-radio>
                </el-radio-group>
              </el-form-item>
              <el-form-item label="审核理由">
                <el-input v-model="auditForm.reason" type="textarea" :rows="3" placeholder="请输入审核理由" />
              </el-form-item>
            </el-form>
          </div>
        </div>
      </div>

      <template #footer>
        <el-button @click="closeReviewDialog">关闭</el-button>
        <el-button type="primary" @click="submitAudit" :loading="auditing">提交审核</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Refresh, Download, MagicStick, Select, Search, List, Grid, View, Edit, ArrowDown,
  CircleCheck, CircleClose, Hide, Delete, Star
} from '@element-plus/icons-vue'

const router = useRouter()

// 响应式数据
const loading = ref(false)
const syncing = ref(false)
const exporting = ref(false)
const auditing = ref(false)
const reviews = ref([])
const selectedReviews = ref([])
const viewMode = ref('table')
const currentPage = ref(1)
const pageSize = ref(20)
const totalCount = ref(0)
const showPreview = ref(true)
const showReviewDialog = ref(false)
const selectedReview = ref(null)

// 评价统计数据
const reviewStats = ref({
  totalReviews: 2567,
  pendingReviews: 45,
  rejectedReviews: 23,
  avgRating: 4.6
})

// 搜索参数
const searchParams = reactive({
  keyword: '',
  rating: '',
  status: '',
  riskLevel: '',
  dateRange: []
})

// 审核表单
const auditForm = reactive({
  result: 'approved',
  reason: ''
})

// 预览评价数据
const previewReviews = ref([
  {
    id: 1,
    user: {
      nickname: '张小明',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=40&h=40&fit=crop&crop=face'
    },
    rating: 5,
    content: '商品质量很好，物流速度很快，服务态度也很棒！强烈推荐！',
    images: [],
    createdAt: '2024-03-22 15:30:00'
  },
  {
    id: 2,
    user: {
      nickname: '李小华',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=40&h=40&fit=crop&crop=face'
    },
    rating: 4,
    content: '整体还不错，就是包装有点简陋，希望改进。',
    images: ['https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=100&h=100&fit=crop'],
    createdAt: '2024-03-21 10:15:00'
  },
  {
    id: 3,
    user: {
      nickname: '王大锤',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=40&h=40&fit=crop&crop=face'
    },
    rating: 5,
    content: '超级满意！颜值很高，功能也很实用，值得购买！',
    images: [],
    createdAt: '2024-03-20 14:20:00'
  }
])

// 模拟评价数据
const mockReviews = ref([
  {
    id: 'RV001',
    user: {
      id: 'U001',
      nickname: '张小明',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=60&h=60&fit=crop&crop=face',
      memberLevel: 'VIP会员',
      reviewCount: 25
    },
    product: {
      id: 'P001',
      name: 'iPhone 15 Pro 256GB 钛金属',
      sku: 'APL-IP15P-256-TI',
      image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=100&h=100&fit=crop',
      price: 9999
    },
    rating: 5,
    content: '商品质量非常好，外观设计很漂亮，性能也很强劲。物流速度很快，包装很仔细。客服态度也很好，有问必答。总体来说非常满意，强烈推荐给大家！',
    images: [
      'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=200&h=200&fit=crop',
      'https://images.unsplash.com/photo-1574944985070-8f3ebc6b79d2?w=200&h=200&fit=crop'
    ],
    status: 'approved',
    riskLevel: 'normal',
    riskFactors: [],
    auditLogs: [
      {
        id: 1,
        timestamp: '2024-03-22 16:00:00',
        action: '自动审核通过',
        operator: '系统自动',
        reason: '内容正常，无违规词汇'
      }
    ],
    createdAt: '2024-03-22 15:30:00',
    updatedAt: '2024-03-22 16:00:00'
  },
  {
    id: 'RV002',
    user: {
      id: 'U002',
      nickname: '李小华',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=60&h=60&fit=crop&crop=face',
      memberLevel: '普通用户',
      reviewCount: 8
    },
    product: {
      id: 'P002',
      name: '华为Mate60 Pro 512GB 雅川青',
      sku: 'HW-M60P-512-YCQ',
      image: 'https://images.unsplash.com/photo-1580910051074-3eb694886505?w=100&h=100&fit=crop',
      price: 6999
    },
    rating: 3,
    content: '手机整体还可以，但是电池续航不如预期，拍照效果一般般，价格稍微有点贵。',
    images: [
      'https://images.unsplash.com/photo-1566479179817-61928db35f1d?w=200&h=200&fit=crop'
    ],
    status: 'pending',
    riskLevel: 'normal',
    riskFactors: [],
    auditLogs: [],
    createdAt: '2024-03-21 10:15:00',
    updatedAt: '2024-03-21 10:15:00'
  },
  {
    id: 'RV003',
    user: {
      id: 'U003',
      nickname: '王大锤',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=60&h=60&fit=crop&crop=face',
      memberLevel: '黄金会员',
      reviewCount: 156
    },
    product: {
      id: 'P003',
      name: 'SK-II 神仙水护肤精华 230ml',
      sku: 'SKII-SXS-230ML-01',
      image: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=100&h=100&fit=crop',
      price: 1690
    },
    rating: 5,
    content: '用了几天了，皮肤状态确实有改善，保湿效果很好，会继续使用。包装很精美，是正品。',
    images: [],
    status: 'approved',
    riskLevel: 'normal',
    riskFactors: [],
    auditLogs: [
      {
        id: 1,
        timestamp: '2024-03-20 14:45:00',
        action: '人工审核通过',
        operator: '审核员001',
        reason: '内容真实，符合产品特性'
      }
    ],
    createdAt: '2024-03-20 14:20:00',
    updatedAt: '2024-03-20 14:45:00'
  },
  {
    id: 'RV004',
    user: {
      id: 'U004',
      nickname: '赵小美',
      avatar: 'https://images.unsplash.com/photo-1494790108755-2616b60ef77d?w=60&h=60&fit=crop&crop=face',
      memberLevel: '普通用户',
      reviewCount: 2
    },
    product: {
      id: 'P004',
      name: 'UNIQLO 轻型羽绒服 90%白鸭绒',
      sku: 'UNI-YRS-90WYR-001',
      image: 'https://images.unsplash.com/photo-1544966503-7cc5ac882d5f?w=100&h=100&fit=crop',
      price: 299
    },
    rating: 1,
    content: '垃圾产品！质量太差了，穿了一天就坏了！店家态度恶劣，强烈不推荐！差评！',
    images: [],
    status: 'rejected',
    riskLevel: 'violation',
    riskFactors: [
      { type: 'malicious_review', level: 'high', description: '包含恶意攻击性语言' },
      { type: 'extreme_rating', level: 'medium', description: '评分与内容不符' }
    ],
    auditLogs: [
      {
        id: 1,
        timestamp: '2024-03-19 09:30:00',
        action: '审核拒绝',
        operator: '审核员002',
        reason: '包含恶意攻击性语言，违反评价规范'
      }
    ],
    createdAt: '2024-03-19 09:15:00',
    updatedAt: '2024-03-19 09:30:00'
  }
])

// 方法
const loadReviews = async () => {
  loading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))

    let filteredReviews = [...mockReviews.value]

    // 应用搜索过滤
    if (searchParams.keyword) {
      const keyword = searchParams.keyword.toLowerCase()
      filteredReviews = filteredReviews.filter(review =>
        review.content.toLowerCase().includes(keyword) ||
        review.user.nickname.toLowerCase().includes(keyword) ||
        review.product.name.toLowerCase().includes(keyword)
      )
    }

    if (searchParams.rating) {
      filteredReviews = filteredReviews.filter(review => review.rating === parseInt(searchParams.rating))
    }

    if (searchParams.status) {
      filteredReviews = filteredReviews.filter(review => review.status === searchParams.status)
    }

    if (searchParams.riskLevel) {
      filteredReviews = filteredReviews.filter(review => review.riskLevel === searchParams.riskLevel)
    }

    const startIndex = (currentPage.value - 1) * pageSize.value
    const endIndex = startIndex + pageSize.value

    reviews.value = filteredReviews.slice(startIndex, endIndex)
    totalCount.value = filteredReviews.length

    console.log('⭐ 评价数据加载完成:', {
      总数: filteredReviews.length,
      当前页: reviews.value.length
    })

  } catch (error) {
    console.error('加载评价失败:', error)
    ElMessage.error('加载评价失败')
  } finally {
    loading.value = false
  }
}

const syncWithFrontend = async () => {
  syncing.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 1000))
    ElMessage.success('前台评价数据同步完成')
    loadReviews()
  } catch (error) {
    ElMessage.error('同步失败')
  } finally {
    syncing.value = false
  }
}

const exportReviewData = async () => {
  exporting.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 1000))
    ElMessage.success('评价数据导出成功')
  } finally {
    exporting.value = false
  }
}

const autoReview = () => {
  ElMessage.info('智能审核功能开发中...')
}

const batchApprove = () => {
  if (selectedReviews.value.length === 0) {
    ElMessage.warning('请先选择评价')
    return
  }
  ElMessage.info(`批量审核 ${selectedReviews.value.length} 条评价`)
}

const handleSearch = () => {
  currentPage.value = 1
  loadReviews()
}

const resetSearch = () => {
  Object.assign(searchParams, {
    keyword: '',
    rating: '',
    status: '',
    riskLevel: '',
    dateRange: []
  })
  handleSearch()
}

const handleSelectionChange = (selection) => {
  selectedReviews.value = selection
}

const viewReview = (review) => {
  selectedReview.value = review
  showReviewDialog.value = true
  // 重置审核表单
  Object.assign(auditForm, {
    result: 'approved',
    reason: ''
  })
}

const auditReview = (review) => {
  viewReview(review)
}

const submitAudit = async () => {
  if (!auditForm.result) {
    ElMessage.warning('请选择审核结果')
    return
  }

  auditing.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 1000))

    // 更新选中评价的状态
    const reviewIndex = mockReviews.value.findIndex(r => r.id === selectedReview.value.id)
    if (reviewIndex > -1) {
      mockReviews.value[reviewIndex].status = auditForm.result
      mockReviews.value[reviewIndex].updatedAt = new Date().toISOString().replace('T', ' ').slice(0, 19)

      // 添加审核记录
      if (!mockReviews.value[reviewIndex].auditLogs) {
        mockReviews.value[reviewIndex].auditLogs = []
      }
      mockReviews.value[reviewIndex].auditLogs.push({
        id: Date.now(),
        timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19),
        action: `审核${getStatusText(auditForm.result)}`,
        operator: '当前管理员',
        reason: auditForm.reason || '-'
      })
    }

    ElMessage.success('审核提交成功')
    closeReviewDialog()
    loadReviews()
  } catch (error) {
    ElMessage.error('审核提交失败')
  } finally {
    auditing.value = false
  }
}

const handleAction = (command) => {
  const [action, reviewId] = command.split('_')
  ElMessage.info(`执行操作: ${action} for ${reviewId}`)
}

const closeReviewDialog = () => {
  showReviewDialog.value = false
  selectedReview.value = null
  Object.assign(auditForm, {
    result: 'approved',
    reason: ''
  })
}

const previewImage = (imageUrl) => {
  // 图片预览功能
  ElMessage.info('图片预览功能开发中...')
}

const handleSizeChange = (size) => {
  pageSize.value = size
  currentPage.value = 1
  loadReviews()
}

const handleCurrentChange = (page) => {
  currentPage.value = page
  loadReviews()
}

// 工具函数
const getStatusType = (status) => {
  const types = {
    'pending': 'warning',
    'approved': 'success',
    'rejected': 'danger',
    'manual_review': 'info'
  }
  return types[status] || 'info'
}

const getStatusText = (status) => {
  const texts = {
    'pending': '待审核',
    'approved': '已通过',
    'rejected': '已拒绝',
    'manual_review': '需人工审核'
  }
  return texts[status] || status
}

const getRiskType = (riskLevel) => {
  const types = {
    'normal': 'success',
    'suspicious': 'warning',
    'violation': 'danger',
    'malicious': 'danger'
  }
  return types[riskLevel] || 'info'
}

const getRiskText = (riskLevel) => {
  const texts = {
    'normal': '正常',
    'suspicious': '可疑',
    'violation': '违规',
    'malicious': '恶意'
  }
  return texts[riskLevel] || riskLevel
}

const formatTime = (dateStr) => {
  return new Date(dateStr).toLocaleTimeString()
}

const formatDateTime = (dateTimeStr) => {
  return new Date(dateTimeStr).toLocaleString()
}

// 生命周期
onMounted(() => {
  console.log('🚀 评价审核管理系统初始化...')
  loadReviews()

  setTimeout(() => {
    ElMessage({
      message: '⭐ 评价审核管理系统加载完成，智能识别恶意评价',
      type: 'success',
      duration: 3000
    })
  }, 1000)
})
</script>

<style scoped>
.review-management {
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

.review-stats-section {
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
.stats-icon.pending { background: rgba(230, 162, 60, 0.1); }
.stats-icon.rejected { background: rgba(245, 108, 108, 0.1); }
.stats-icon.avg-rating { background: rgba(103, 194, 58, 0.1); }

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

.frontend-preview-section {
  margin-bottom: 20px;
}

.preview-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.review-preview {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
  border-radius: 8px;
}

.mini-program-review {
  width: 350px;
  background: white;
  border-radius: 20px;
  overflow: hidden;
  margin: 0 auto;
}

.review-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px;
  background: #4CAF50;
  color: white;
}

.header-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 500;
}

.rating-summary {
  text-align: center;
  font-size: 14px;
}

.stars {
  color: #FFD700;
  font-size: 12px;
}

.review-list-preview {
  padding: 15px;
  max-height: 400px;
  overflow-y: auto;
}

.review-item-preview {
  border-bottom: 1px solid #eee;
  padding: 12px 0;
}

.review-item-preview:last-child {
  border-bottom: none;
}

.reviewer-info {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 8px;
}

.reviewer-avatar {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  object-fit: cover;
}

.reviewer-details {
  flex: 1;
}

.reviewer-name {
  font-size: 14px;
  font-weight: 500;
  color: #303133;
}

.review-rating {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
  color: #666;
}

.rating-text {
  color: #666;
}

.review-content {
  font-size: 13px;
  color: #303133;
  line-height: 1.4;
  margin-bottom: 8px;
}

.review-images {
  display: flex;
  gap: 5px;
  margin-bottom: 8px;
}

.review-image {
  width: 40px;
  height: 40px;
  object-fit: cover;
  border-radius: 4px;
}

.review-time {
  font-size: 11px;
  color: #999;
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

.review-list-section {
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

.user-avatar-small {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
}

.user-details {
  flex: 1;
}

.user-name {
  font-size: 14px;
  font-weight: 500;
  color: #303133;
  margin-bottom: 2px;
}

.user-id {
  font-size: 12px;
  color: #909399;
}

.product-info-cell {
  display: flex;
  align-items: center;
  gap: 12px;
}

.product-image-small {
  width: 40px;
  height: 40px;
  object-fit: cover;
  border-radius: 4px;
}

.product-details {
  flex: 1;
}

.product-name {
  font-size: 14px;
  color: #303133;
  margin-bottom: 2px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.product-sku {
  font-size: 12px;
  color: #909399;
}

.rating-cell {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
}

.rating-text {
  font-size: 12px;
  color: #606266;
}

.review-content-cell {
  max-width: 300px;
}

.content-text {
  font-size: 14px;
  color: #303133;
  line-height: 1.4;
  margin-bottom: 8px;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
}

.content-images {
  display: flex;
  gap: 5px;
  align-items: center;
}

.content-image {
  width: 30px;
  height: 30px;
  object-fit: cover;
  border-radius: 3px;
}

.image-more {
  font-size: 12px;
  color: #909399;
}

.action-buttons {
  display: flex;
  gap: 4px;
  align-items: center;
}

.cards-view {
  padding: 20px 0;
}

.review-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
  gap: 20px;
}

.review-card {
  border: 1px solid #EBEEF5;
  border-radius: 8px;
  overflow: hidden;
  background: white;
  transition: all 0.3s;
  cursor: pointer;
}

.review-card:hover {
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

.user-info-header {
  display: flex;
  align-items: center;
  gap: 10px;
}

.user-avatar {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  object-fit: cover;
}

.card-content {
  padding: 15px;
}

.product-info-card {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 12px;
}

.product-image {
  width: 40px;
  height: 40px;
  object-fit: cover;
  border-radius: 4px;
}

.product-name-card {
  font-size: 14px;
  color: #303133;
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.rating-section {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
}

.rating-text-card {
  font-size: 14px;
  color: #606266;
}

.review-content-card {
  font-size: 14px;
  color: #303133;
  line-height: 1.4;
  margin-bottom: 12px;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
}

.review-images-card {
  display: flex;
  gap: 8px;
  align-items: center;
  margin-bottom: 12px;
}

.review-image-card {
  width: 50px;
  height: 50px;
  object-fit: cover;
  border-radius: 4px;
}

.image-more-card {
  font-size: 12px;
  color: #909399;
}

.review-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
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

.review-detail-dialog {
  max-height: 70vh;
  overflow-y: auto;
}

.detail-sections {
  display: flex;
  flex-direction: column;
  gap: 20px;
  margin-bottom: 20px;
}

.detail-section h4 {
  margin: 0 0 15px 0;
  color: #303133;
  font-size: 16px;
  border-bottom: 1px solid #eee;
  padding-bottom: 8px;
}

.detail-content {
  padding: 10px 0;
}

.user-info-detail {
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

.user-details-large {
  flex: 1;
}

.user-name-large {
  font-size: 18px;
  font-weight: 500;
  color: #303133;
  margin-bottom: 4px;
}

.user-id-large {
  font-size: 14px;
  color: #909399;
  margin-bottom: 4px;
}

.user-member-large {
  font-size: 14px;
  color: #67C23A;
  font-weight: 500;
  margin-bottom: 4px;
}

.user-history {
  font-size: 12px;
  color: #606266;
}

.product-info-detail {
  display: flex;
  align-items: center;
  gap: 15px;
}

.product-image-large {
  width: 80px;
  height: 80px;
  object-fit: cover;
  border-radius: 8px;
}

.product-details-large {
  flex: 1;
}

.product-name-large {
  font-size: 16px;
  font-weight: 500;
  color: #303133;
  margin-bottom: 4px;
}

.product-sku-large {
  font-size: 14px;
  color: #909399;
  margin-bottom: 4px;
}

.product-price {
  font-size: 14px;
  color: #e74c3c;
  font-weight: 500;
}

.review-rating-large {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 15px;
}

.rating-text-large {
  font-size: 16px;
  color: #303133;
  font-weight: 500;
}

.review-content-large {
  font-size: 16px;
  color: #303133;
  line-height: 1.6;
  margin-bottom: 15px;
}

.review-images-large {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.review-image-large {
  width: 100px;
  height: 100px;
  object-fit: cover;
  border-radius: 8px;
  cursor: pointer;
  transition: transform 0.3s;
}

.review-image-large:hover {
  transform: scale(1.1);
}

.risk-analysis {
  padding: 10px 0;
}

.risk-level {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.risk-label {
  color: #606266;
  font-weight: 500;
}

.risk-factors-title {
  font-size: 14px;
  color: #606266;
  margin-bottom: 10px;
}

.risk-factors {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.risk-factor {
  display: flex;
  align-items: center;
}

.no-risk {
  text-align: center;
  padding: 20px;
}

.audit-logs {
  max-height: 200px;
  overflow-y: auto;
}

.audit-log-item {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr 2fr;
  gap: 10px;
  padding: 8px 0;
  border-bottom: 1px solid #f0f0f0;
  font-size: 13px;
}

.log-time {
  color: #909399;
}

.log-action {
  color: #303133;
  font-weight: 500;
}

.log-operator {
  color: #606266;
}

.log-reason {
  color: #606266;
}

.no-logs {
  text-align: center;
  padding: 20px;
  color: #909399;
}

.audit-section h4 {
  margin: 0 0 15px 0;
  color: #303133;
  font-size: 16px;
  border-bottom: 1px solid #eee;
  padding-bottom: 8px;
}

.audit-form {
  background: #f8f9fa;
  padding: 20px;
  border-radius: 8px;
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

  .mini-program-review {
    width: 100%;
    max-width: 300px;
  }

  .review-grid {
    grid-template-columns: 1fr;
  }

  .product-info-detail {
    flex-direction: column;
    text-align: center;
  }

  .review-images-large {
    justify-content: center;
  }
}
</style>