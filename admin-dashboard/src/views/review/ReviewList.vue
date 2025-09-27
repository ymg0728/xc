<template>
  <div class="review-list">
    <div class="page-header">
      <h1>评价列表</h1>
      <p>查看和管理商品评价</p>
    </div>

    <!-- 统计卡片 -->
    <div class="stats-cards">
      <el-card class="stat-card">
        <div class="stat-content">
          <div class="stat-value">{{ stats.totalReviews }}</div>
          <div class="stat-label">评价总数</div>
        </div>
        <el-icon class="stat-icon" color="#409eff"><ChatDotRound /></el-icon>
      </el-card>
      <el-card class="stat-card">
        <div class="stat-content">
          <div class="stat-value">{{ stats.pendingReviews }}</div>
          <div class="stat-label">待审核</div>
        </div>
        <el-icon class="stat-icon" color="#e6a23c"><Clock /></el-icon>
      </el-card>
      <el-card class="stat-card">
        <div class="stat-content">
          <div class="stat-value">{{ stats.avgRating }}</div>
          <div class="stat-label">平均评分</div>
        </div>
        <el-icon class="stat-icon" color="#f56c6c"><Star /></el-icon>
      </el-card>
      <el-card class="stat-card">
        <div class="stat-content">
          <div class="stat-value">{{ stats.todayReviews }}</div>
          <div class="stat-label">今日新增</div>
        </div>
        <el-icon class="stat-icon" color="#67c23a"><Plus /></el-icon>
      </el-card>
    </div>

    <!-- 搜索筛选栏 -->
    <el-card class="filter-card">
      <el-form :model="filterForm" inline>
        <el-form-item label="商品名称">
          <el-input v-model="filterForm.productName" placeholder="请输入商品名称" style="width: 200px;" />
        </el-form-item>
        <el-form-item label="用户名">
          <el-input v-model="filterForm.userName" placeholder="请输入用户名" style="width: 150px;" />
        </el-form-item>
        <el-form-item label="评分">
          <el-select v-model="filterForm.rating" placeholder="请选择评分" style="width: 120px;">
            <el-option label="5星" value="5" />
            <el-option label="4星" value="4" />
            <el-option label="3星" value="3" />
            <el-option label="2星" value="2" />
            <el-option label="1星" value="1" />
          </el-select>
        </el-form-item>
        <el-form-item label="审核状态">
          <el-select v-model="filterForm.status" placeholder="请选择状态" style="width: 120px;">
            <el-option label="待审核" value="pending" />
            <el-option label="已通过" value="approved" />
            <el-option label="已拒绝" value="rejected" />
          </el-select>
        </el-form-item>
        <el-form-item label="评价时间">
          <el-date-picker
            v-model="filterForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            style="width: 240px;"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="searchReviews">
            <el-icon><Search /></el-icon>
            搜索
          </el-button>
          <el-button @click="resetFilter">重置</el-button>
          <el-button type="success" @click="batchApprove" :disabled="selectedReviews.length === 0">批量通过</el-button>
          <el-button type="warning" @click="batchReject" :disabled="selectedReviews.length === 0">批量拒绝</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 评价列表 -->
    <el-card class="reviews-card">
      <template #header>
        <div class="card-header">
          <span>评价列表</span>
          <div>
            <el-tag type="info">{{ reviews.length }}</el-tag>
            <span style="margin-left: 8px;">条评价</span>
          </div>
        </div>
      </template>

      <el-table
        v-loading="loading"
        :data="reviews"
        @selection-change="handleSelectionChange"
        stripe
        style="width: 100%"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column label="商品信息" min-width="200">
          <template #default="{ row }">
            <div class="product-info">
              <img :src="row.productImage" alt="" class="product-image" />
              <div>
                <div style="font-weight: bold;">{{ row.productName }}</div>
                <div style="font-size: 12px; color: #999;">规格: {{ row.productSpec }}</div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="用户信息" width="150">
          <template #default="{ row }">
            <div>
              <div style="font-weight: bold;">{{ row.userName }}</div>
              <div style="font-size: 12px; color: #999;">{{ row.userPhone }}</div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="评分" width="120">
          <template #default="{ row }">
            <el-rate
              v-model="row.rating"
              disabled
              size="small"
              :colors="['#f7ba2a', '#f7ba2a', '#f7ba2a']"
            />
            <div style="text-align: center; margin-top: 4px;">{{ row.rating }}/5</div>
          </template>
        </el-table-column>
        <el-table-column label="评价内容" min-width="250">
          <template #default="{ row }">
            <div class="review-content">
              <p>{{ row.content }}</p>
              <div v-if="row.images && row.images.length" class="review-images">
                <img
                  v-for="(image, index) in row.images.slice(0, 3)"
                  :key="index"
                  :src="image"
                  alt=""
                  class="review-image"
                  @click="previewImage(image)"
                />
                <span v-if="row.images.length > 3" class="more-images">+{{ row.images.length - 3 }}</span>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">{{ getStatusText(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="reviewTime" label="评价时间" width="140" />
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" size="small" @click="viewReview(row)">查看详情</el-button>
            <el-button
              v-if="row.status === 'pending'"
              type="success"
              size="small"
              @click="approveReview(row)"
            >通过</el-button>
            <el-button
              v-if="row.status === 'pending'"
              type="warning"
              size="small"
              @click="rejectReview(row)"
            >拒绝</el-button>
            <el-button
              v-if="row.status === 'approved'"
              type="info"
              size="small"
              @click="replyReview(row)"
            >回复</el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 评价详情对话框 -->
    <el-dialog v-model="reviewDetailVisible" title="评价详情" width="800px">
      <div v-if="selectedReview" class="review-detail">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="订单号">{{ selectedReview.orderNo }}</el-descriptions-item>
          <el-descriptions-item label="商品名称">{{ selectedReview.productName }}</el-descriptions-item>
          <el-descriptions-item label="用户名">{{ selectedReview.userName }}</el-descriptions-item>
          <el-descriptions-item label="用户手机">{{ selectedReview.userPhone }}</el-descriptions-item>
          <el-descriptions-item label="评价时间">{{ selectedReview.reviewTime }}</el-descriptions-item>
          <el-descriptions-item label="评分">
            <el-rate
              v-model="selectedReview.rating"
              disabled
              :colors="['#f7ba2a', '#f7ba2a', '#f7ba2a']"
            />
            <span style="margin-left: 10px;">{{ selectedReview.rating }}/5</span>
          </el-descriptions-item>
        </el-descriptions>

        <el-divider>评价内容</el-divider>
        <div class="review-content-detail">
          <p>{{ selectedReview.content }}</p>
        </div>

        <div v-if="selectedReview.images && selectedReview.images.length">
          <el-divider>评价图片</el-divider>
          <div class="review-images-grid">
            <img
              v-for="(image, index) in selectedReview.images"
              :key="index"
              :src="image"
              alt=""
              class="review-image-large"
              @click="previewImage(image)"
            />
          </div>
        </div>

        <div v-if="selectedReview.reply">
          <el-divider>商家回复</el-divider>
          <div class="merchant-reply">
            <p>{{ selectedReview.reply.content }}</p>
            <div class="reply-meta">
              <span>回复时间: {{ selectedReview.reply.time }}</span>
              <span style="margin-left: 20px;">回复人: {{ selectedReview.reply.author }}</span>
            </div>
          </div>
        </div>
      </div>

      <template #footer>
        <el-button @click="reviewDetailVisible = false">关闭</el-button>
        <el-button
          v-if="selectedReview && selectedReview.status === 'pending'"
          type="success"
          @click="approveReview(selectedReview)"
        >通过</el-button>
        <el-button
          v-if="selectedReview && selectedReview.status === 'pending'"
          type="warning"
          @click="rejectReview(selectedReview)"
        >拒绝</el-button>
        <el-button
          v-if="selectedReview && selectedReview.status === 'approved'"
          type="primary"
          @click="replyReview(selectedReview)"
        >回复评价</el-button>
      </template>
    </el-dialog>

    <!-- 回复评价对话框 -->
    <el-dialog v-model="replyVisible" title="回复评价" width="600px">
      <el-form :model="replyForm" label-width="100px">
        <el-form-item label="回复内容">
          <el-input
            v-model="replyForm.content"
            type="textarea"
            :rows="5"
            placeholder="请输入回复内容"
            maxlength="500"
            show-word-limit
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="replyVisible = false">取消</el-button>
        <el-button type="primary" @click="submitReply">确认回复</el-button>
      </template>
    </el-dialog>

    <!-- 审核理由对话框 -->
    <el-dialog v-model="auditVisible" title="审核评价" width="500px">
      <el-form :model="auditForm" label-width="100px">
        <el-form-item label="审核操作">
          <el-radio-group v-model="auditForm.action">
            <el-radio label="approve">通过</el-radio>
            <el-radio label="reject">拒绝</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="审核理由">
          <el-input
            v-model="auditForm.reason"
            type="textarea"
            :rows="3"
            placeholder="请输入审核理由"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="auditVisible = false">取消</el-button>
        <el-button type="primary" @click="submitAudit">确认审核</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, ChatDotRound, Clock, Star, Plus } from '@element-plus/icons-vue'

// 响应式数据
const loading = ref(false)
const reviews = ref([])
const selectedReviews = ref([])
const currentPage = ref(1)
const pageSize = ref(20)
const total = ref(0)
const reviewDetailVisible = ref(false)
const replyVisible = ref(false)
const auditVisible = ref(false)
const selectedReview = ref(null)

// 统计数据
const stats = ref({
  totalReviews: 2847,
  pendingReviews: 23,
  avgRating: 4.6,
  todayReviews: 18
})

// 筛选表单
const filterForm = reactive({
  productName: '',
  userName: '',
  rating: '',
  status: '',
  dateRange: null
})

// 回复表单
const replyForm = reactive({
  content: ''
})

// 审核表单
const auditForm = reactive({
  action: 'approve',
  reason: ''
})

// 模拟数据
const mockReviews = [
  {
    id: 1,
    orderNo: 'ORD202309270001',
    productName: '苹果 iPhone 15 Pro',
    productSpec: '深空黑色 256GB',
    productImage: 'https://via.placeholder.com/60x60',
    userName: '张三',
    userPhone: '13800138001',
    rating: 5,
    content: '手机质量很好，颜值很高，拍照效果也不错，物流很快，包装也很仔细。总体来说很满意，推荐购买！',
    images: [
      'https://via.placeholder.com/80x80',
      'https://via.placeholder.com/80x80',
      'https://via.placeholder.com/80x80'
    ],
    status: 'approved',
    reviewTime: '2023-09-27 16:30:00',
    reply: {
      content: '感谢您的好评！我们会继续努力提供更好的产品和服务。',
      time: '2023-09-27 18:00:00',
      author: '客服小张'
    }
  },
  {
    id: 2,
    orderNo: 'ORD202309270002',
    productName: '华为 Mate 60 Pro',
    productSpec: '雅川青 512GB',
    productImage: 'https://via.placeholder.com/60x60',
    userName: '李四',
    userPhone: '13800138002',
    rating: 3,
    content: '手机整体还行，但是电池续航有点短，希望能改进一下。',
    images: [],
    status: 'pending',
    reviewTime: '2023-09-27 14:20:00',
    reply: null
  },
  {
    id: 3,
    orderNo: 'ORD202309270003',
    productName: '小米14 Pro',
    productSpec: '黑色 256GB',
    productImage: 'https://via.placeholder.com/60x60',
    userName: '王五',
    userPhone: '13800138003',
    rating: 1,
    content: '手机有明显质量问题，充电器也不好用，非常失望。',
    images: [
      'https://via.placeholder.com/80x80',
      'https://via.placeholder.com/80x80'
    ],
    status: 'pending',
    reviewTime: '2023-09-27 12:15:00',
    reply: null
  }
]

// 方法
const getStatusType = (status) => {
  const types = {
    pending: 'warning',
    approved: 'success',
    rejected: 'danger'
  }
  return types[status] || 'info'
}

const getStatusText = (status) => {
  const texts = {
    pending: '待审核',
    approved: '已通过',
    rejected: '已拒绝'
  }
  return texts[status] || status
}

const loadReviews = async () => {
  loading.value = true
  try {
    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 500))
    reviews.value = mockReviews
    total.value = mockReviews.length
  } catch (error) {
    ElMessage.error('加载评价列表失败')
  } finally {
    loading.value = false
  }
}

const searchReviews = () => {
  loadReviews()
}

const resetFilter = () => {
  filterForm.productName = ''
  filterForm.userName = ''
  filterForm.rating = ''
  filterForm.status = ''
  filterForm.dateRange = null
  loadReviews()
}

const handleSelectionChange = (selection) => {
  selectedReviews.value = selection
}

const batchApprove = async () => {
  const pendingReviews = selectedReviews.value.filter(review => review.status === 'pending')
  if (pendingReviews.length === 0) {
    ElMessage.warning('请选择待审核的评价')
    return
  }

  try {
    await ElMessageBox.confirm(`确定批量通过 ${pendingReviews.length} 条评价吗？`, '确认批量通过', {
      type: 'success'
    })

    // 模拟API调用
    ElMessage.success(`成功通过 ${pendingReviews.length} 条评价`)
    loadReviews()
  } catch {
    // 用户取消
  }
}

const batchReject = async () => {
  const pendingReviews = selectedReviews.value.filter(review => review.status === 'pending')
  if (pendingReviews.length === 0) {
    ElMessage.warning('请选择待审核的评价')
    return
  }

  try {
    await ElMessageBox.confirm(`确定批量拒绝 ${pendingReviews.length} 条评价吗？`, '确认批量拒绝', {
      type: 'warning'
    })

    // 模拟API调用
    ElMessage.success(`成功拒绝 ${pendingReviews.length} 条评价`)
    loadReviews()
  } catch {
    // 用户取消
  }
}

const viewReview = (review) => {
  selectedReview.value = review
  reviewDetailVisible.value = true
}

const approveReview = async (review) => {
  try {
    await ElMessageBox.confirm('确定通过这条评价吗？', '确认通过', {
      type: 'success'
    })

    // 模拟API调用
    ElMessage.success('评价已通过')
    loadReviews()
    if (reviewDetailVisible.value) {
      reviewDetailVisible.value = false
    }
  } catch {
    // 用户取消
  }
}

const rejectReview = async (review) => {
  selectedReview.value = review
  auditForm.action = 'reject'
  auditForm.reason = ''
  auditVisible.value = true
}

const replyReview = (review) => {
  selectedReview.value = review
  replyForm.content = ''
  replyVisible.value = true
}

const submitReply = async () => {
  if (!replyForm.content.trim()) {
    ElMessage.warning('请输入回复内容')
    return
  }

  try {
    // 模拟API调用
    ElMessage.success('回复发送成功')
    replyVisible.value = false
    loadReviews()
  } catch (error) {
    ElMessage.error('回复发送失败')
  }
}

const submitAudit = async () => {
  if (!auditForm.reason.trim()) {
    ElMessage.warning('请输入审核理由')
    return
  }

  try {
    // 模拟API调用
    const action = auditForm.action === 'approve' ? '通过' : '拒绝'
    ElMessage.success(`评价已${action}`)
    auditVisible.value = false
    loadReviews()
  } catch (error) {
    ElMessage.error('审核失败')
  }
}

const previewImage = (image) => {
  // 图片预览功能
  ElMessage.info('图片预览功能开发中...')
}

const handleSizeChange = (size) => {
  pageSize.value = size
  loadReviews()
}

const handleCurrentChange = (page) => {
  currentPage.value = page
  loadReviews()
}

// 生命周期
onMounted(() => {
  loadReviews()
})
</script>

<style scoped>
.review-list {
  padding: 20px;
}

.page-header {
  margin-bottom: 20px;
}

.page-header h1 {
  margin: 0 0 8px 0;
  color: #303133;
  font-size: 28px;
}

.page-header p {
  margin: 0;
  color: #606266;
  font-size: 14px;
}

.stats-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 20px;
}

.stat-card {
  position: relative;
  overflow: hidden;
}

.stat-content {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
  margin-bottom: 8px;
}

.stat-label {
  font-size: 14px;
  color: #909399;
}

.stat-icon {
  position: absolute;
  top: 50%;
  right: 20px;
  transform: translateY(-50%);
  font-size: 32px;
  opacity: 0.3;
}

.filter-card {
  margin-bottom: 20px;
}

.reviews-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.product-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.product-image {
  width: 60px;
  height: 60px;
  border-radius: 6px;
  object-fit: cover;
}

.review-content {
  max-width: 250px;
}

.review-content p {
  margin: 0 0 10px 0;
  line-height: 1.5;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.review-images {
  display: flex;
  gap: 4px;
  align-items: center;
}

.review-image {
  width: 40px;
  height: 40px;
  border-radius: 4px;
  object-fit: cover;
  cursor: pointer;
}

.more-images {
  font-size: 12px;
  color: #999;
  margin-left: 4px;
}

.pagination-container {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}

.review-detail {
  max-height: 600px;
  overflow-y: auto;
}

.review-content-detail {
  background: #f8f9fa;
  padding: 15px;
  border-radius: 6px;
  margin: 15px 0;
}

.review-content-detail p {
  margin: 0;
  line-height: 1.6;
}

.review-images-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: 10px;
}

.review-image-large {
  width: 120px;
  height: 120px;
  border-radius: 8px;
  object-fit: cover;
  cursor: pointer;
  transition: transform 0.2s;
}

.review-image-large:hover {
  transform: scale(1.05);
}

.merchant-reply {
  background: #e8f4ff;
  padding: 15px;
  border-radius: 6px;
  border-left: 4px solid #409eff;
}

.merchant-reply p {
  margin: 0 0 10px 0;
  line-height: 1.6;
}

.reply-meta {
  font-size: 12px;
  color: #666;
}
</style>