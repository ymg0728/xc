<template>
  <div class="review-audit">
    <div class="page-header">
      <h1>评价审核</h1>
      <p>审核待处理的用户评价内容</p>
    </div>

    <!-- 审核统计概览 -->
    <div class="audit-stats">
      <el-row :gutter="20">
        <el-col :span="6">
          <el-card class="stat-card">
            <div class="stat-content">
              <div class="stat-icon pending">
                <el-icon><Clock /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-number">{{ auditStats.pendingCount }}</div>
                <div class="stat-label">待审核</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stat-card">
            <div class="stat-content">
              <div class="stat-icon approved">
                <el-icon><Check /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-number">{{ auditStats.approvedToday }}</div>
                <div class="stat-label">今日通过</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stat-card">
            <div class="stat-content">
              <div class="stat-icon rejected">
                <el-icon><Close /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-number">{{ auditStats.rejectedToday }}</div>
                <div class="stat-label">今日拒绝</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stat-card">
            <div class="stat-content">
              <div class="stat-icon efficiency">
                <el-icon><TrendCharts /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-number">{{ auditStats.efficiency }}%</div>
                <div class="stat-label">审核效率</div>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 筛选工具栏 -->
    <el-card class="filter-card">
      <el-form :model="filterForm" inline>
        <el-form-item label="审核状态">
          <el-select v-model="filterForm.auditStatus" placeholder="选择状态" clearable>
            <el-option label="待审核" value="pending" />
            <el-option label="已通过" value="approved" />
            <el-option label="已拒绝" value="rejected" />
            <el-option label="需复审" value="review" />
          </el-select>
        </el-form-item>
        <el-form-item label="风险等级">
          <el-select v-model="filterForm.riskLevel" placeholder="选择风险等级" clearable>
            <el-option label="低风险" value="low" />
            <el-option label="中风险" value="medium" />
            <el-option label="高风险" value="high" />
          </el-select>
        </el-form-item>
        <el-form-item label="评价时间">
          <el-date-picker
            v-model="filterForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
          />
        </el-form-item>
        <el-form-item label="关键词">
          <el-input
            v-model="filterForm.keyword"
            placeholder="搜索评价内容或商品名称"
            clearable
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="searchReviews">
            <el-icon><Search /></el-icon>
            搜索
          </el-button>
          <el-button @click="resetFilter">重置</el-button>
          <el-button type="success" @click="batchApprove" :disabled="!selectedReviews.length">
            批量通过
          </el-button>
          <el-button type="danger" @click="batchReject" :disabled="!selectedReviews.length">
            批量拒绝
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 审核列表 -->
    <el-card>
      <el-table
        v-loading="loading"
        :data="auditList"
        stripe
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column label="评价信息" min-width="300">
          <template #default="{ row }">
            <div class="review-info">
              <div class="review-header">
                <span class="user-name">{{ row.userName }}</span>
                <el-rate
                  v-model="row.rating"
                  disabled
                  size="small"
                  class="rating"
                />
                <el-tag
                  :type="getRiskLevelType(row.riskLevel)"
                  size="small"
                  class="risk-tag"
                >
                  {{ getRiskLevelText(row.riskLevel) }}
                </el-tag>
              </div>
              <div class="review-content">{{ row.content }}</div>
              <div class="review-images" v-if="row.images && row.images.length > 0">
                <el-image
                  v-for="(image, index) in row.images"
                  :key="index"
                  :src="image"
                  class="review-image"
                  :preview-src-list="row.images"
                  :initial-index="index"
                  fit="cover"
                />
              </div>
              <div class="review-meta">
                <span>商品：{{ row.productName }}</span>
                <span>时间：{{ row.createTime }}</span>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="自动检测" width="150">
          <template #default="{ row }">
            <div class="auto-detection">
              <div class="detection-item">
                <span class="detection-label">敏感词：</span>
                <el-tag
                  :type="row.sensitiveWords > 0 ? 'danger' : 'success'"
                  size="small"
                >
                  {{ row.sensitiveWords || 0 }}处
                </el-tag>
              </div>
              <div class="detection-item">
                <span class="detection-label">广告识别：</span>
                <el-tag
                  :type="row.isAd ? 'warning' : 'success'"
                  size="small"
                >
                  {{ row.isAd ? '疑似' : '正常' }}
                </el-tag>
              </div>
              <div class="detection-item">
                <span class="detection-label">情感分析：</span>
                <el-tag
                  :type="getSentimentType(row.sentiment)"
                  size="small"
                >
                  {{ getSentimentText(row.sentiment) }}
                </el-tag>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="审核状态" width="120" align="center">
          <template #default="{ row }">
            <el-tag :type="getAuditStatusType(row.auditStatus)">
              {{ getAuditStatusText(row.auditStatus) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="审核信息" width="180">
          <template #default="{ row }">
            <div class="audit-info" v-if="row.auditStatus !== 'pending'">
              <div class="auditor">审核员：{{ row.auditor }}</div>
              <div class="audit-time">{{ row.auditTime }}</div>
              <div class="audit-reason" v-if="row.auditReason">
                原因：{{ row.auditReason }}
              </div>
            </div>
            <div v-else class="waiting-audit">待审核</div>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <div class="action-buttons">
              <el-button
                type="primary"
                size="small"
                @click="viewReviewDetail(row)"
              >
                查看详情
              </el-button>
              <el-button
                v-if="row.auditStatus === 'pending'"
                type="success"
                size="small"
                @click="approveReview(row)"
              >
                通过
              </el-button>
              <el-button
                v-if="row.auditStatus === 'pending'"
                type="danger"
                size="small"
                @click="rejectReview(row)"
              >
                拒绝
              </el-button>
              <el-button
                v-if="row.auditStatus === 'approved'"
                type="warning"
                size="small"
                @click="revokeApproval(row)"
              >
                撤销
              </el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="pagination.currentPage"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 审核详情对话框 -->
    <el-dialog
      v-model="detailDialogVisible"
      title="评价详情"
      width="800px"
    >
      <div class="review-detail" v-if="selectedReview">
        <div class="detail-section">
          <h4>基本信息</h4>
          <el-descriptions :column="2" border>
            <el-descriptions-item label="用户">{{ selectedReview.userName }}</el-descriptions-item>
            <el-descriptions-item label="评分">
              <el-rate v-model="selectedReview.rating" disabled />
            </el-descriptions-item>
            <el-descriptions-item label="商品">{{ selectedReview.productName }}</el-descriptions-item>
            <el-descriptions-item label="评价时间">{{ selectedReview.createTime }}</el-descriptions-item>
            <el-descriptions-item label="用户IP">{{ selectedReview.userIP }}</el-descriptions-item>
            <el-descriptions-item label="设备信息">{{ selectedReview.deviceInfo }}</el-descriptions-item>
          </el-descriptions>
        </div>

        <div class="detail-section">
          <h4>评价内容</h4>
          <div class="review-content-detail">{{ selectedReview.content }}</div>
          <div class="review-images-detail" v-if="selectedReview.images && selectedReview.images.length > 0">
            <h5>评价图片</h5>
            <el-image
              v-for="(image, index) in selectedReview.images"
              :key="index"
              :src="image"
              class="detail-image"
              :preview-src-list="selectedReview.images"
              :initial-index="index"
              fit="cover"
            />
          </div>
        </div>

        <div class="detail-section">
          <h4>自动检测结果</h4>
          <el-descriptions :column="1" border>
            <el-descriptions-item label="敏感词检测">
              <el-tag :type="selectedReview.sensitiveWords > 0 ? 'danger' : 'success'">
                {{ selectedReview.sensitiveWords > 0 ? `发现${selectedReview.sensitiveWords}处敏感词` : '无敏感词' }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="广告识别">
              <el-tag :type="selectedReview.isAd ? 'warning' : 'success'">
                {{ selectedReview.isAd ? '疑似广告内容' : '正常评价内容' }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="情感分析">
              <el-tag :type="getSentimentType(selectedReview.sentiment)">
                {{ getSentimentText(selectedReview.sentiment) }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="风险等级">
              <el-tag :type="getRiskLevelType(selectedReview.riskLevel)">
                {{ getRiskLevelText(selectedReview.riskLevel) }}
              </el-tag>
            </el-descriptions-item>
          </el-descriptions>
        </div>

        <div class="detail-section" v-if="selectedReview.auditStatus !== 'pending'">
          <h4>审核记录</h4>
          <el-descriptions :column="2" border>
            <el-descriptions-item label="审核状态">
              <el-tag :type="getAuditStatusType(selectedReview.auditStatus)">
                {{ getAuditStatusText(selectedReview.auditStatus) }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="审核员">{{ selectedReview.auditor }}</el-descriptions-item>
            <el-descriptions-item label="审核时间">{{ selectedReview.auditTime }}</el-descriptions-item>
            <el-descriptions-item label="审核原因" v-if="selectedReview.auditReason">
              {{ selectedReview.auditReason }}
            </el-descriptions-item>
          </el-descriptions>
        </div>

        <!-- 审核操作 -->
        <div class="detail-section" v-if="selectedReview.auditStatus === 'pending'">
          <h4>审核操作</h4>
          <el-form :model="auditForm" label-width="80px">
            <el-form-item label="审核结果">
              <el-radio-group v-model="auditForm.result">
                <el-radio label="approved">通过</el-radio>
                <el-radio label="rejected">拒绝</el-radio>
                <el-radio label="review">需要复审</el-radio>
              </el-radio-group>
            </el-form-item>
            <el-form-item label="审核原因" v-if="auditForm.result !== 'approved'">
              <el-input
                v-model="auditForm.reason"
                type="textarea"
                rows="3"
                placeholder="请输入审核原因"
              />
            </el-form-item>
          </el-form>
        </div>
      </div>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="detailDialogVisible = false">取消</el-button>
          <el-button
            v-if="selectedReview && selectedReview.auditStatus === 'pending'"
            type="primary"
            @click="submitAudit"
          >
            提交审核
          </el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 拒绝原因对话框 -->
    <el-dialog
      v-model="rejectDialogVisible"
      title="拒绝原因"
      width="500px"
    >
      <el-form :model="rejectForm" label-width="80px">
        <el-form-item label="拒绝原因" required>
          <el-select v-model="rejectForm.reason" placeholder="选择拒绝原因">
            <el-option label="包含敏感词汇" value="sensitive" />
            <el-option label="疑似广告内容" value="advertisement" />
            <el-option label="内容不真实" value="fake" />
            <el-option label="恶意差评" value="malicious" />
            <el-option label="违反社区规定" value="violation" />
            <el-option label="其他原因" value="other" />
          </el-select>
        </el-form-item>
        <el-form-item label="详细说明" v-if="rejectForm.reason">
          <el-input
            v-model="rejectForm.description"
            type="textarea"
            rows="3"
            placeholder="请详细说明拒绝原因"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="rejectDialogVisible = false">取消</el-button>
          <el-button type="danger" @click="confirmReject">确认拒绝</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Clock,
  Check,
  Close,
  TrendCharts,
  Search
} from '@element-plus/icons-vue'

const loading = ref(false)
const detailDialogVisible = ref(false)
const rejectDialogVisible = ref(false)
const selectedReviews = ref([])
const selectedReview = ref(null)

// 审核统计数据
const auditStats = ref({
  pendingCount: 23,
  approvedToday: 156,
  rejectedToday: 8,
  efficiency: 95
})

// 筛选表单
const filterForm = reactive({
  auditStatus: '',
  riskLevel: '',
  dateRange: [],
  keyword: ''
})

// 分页数据
const pagination = reactive({
  currentPage: 1,
  pageSize: 20,
  total: 234
})

// 审核表单
const auditForm = reactive({
  result: 'approved',
  reason: ''
})

// 拒绝表单
const rejectForm = reactive({
  reason: '',
  description: ''
})

// 待审核列表数据
const auditList = ref([
  {
    id: 1,
    userName: '张三',
    userIP: '192.168.1.100',
    deviceInfo: 'iPhone 14 Pro',
    rating: 5,
    content: '商品质量非常好，包装精美，发货速度快，服务态度也很棒！强烈推荐给大家，下次还会再来购买的。',
    images: [
      'https://picsum.photos/200/200?random=1',
      'https://picsum.photos/200/200?random=2'
    ],
    productName: 'iPhone 14 Pro 256GB 深空黑色',
    createTime: '2024-01-15 14:30:00',
    riskLevel: 'low',
    sensitiveWords: 0,
    isAd: false,
    sentiment: 'positive',
    auditStatus: 'pending',
    auditor: '',
    auditTime: '',
    auditReason: ''
  },
  {
    id: 2,
    userName: '李四',
    userIP: '192.168.1.101',
    deviceInfo: 'Samsung Galaxy S23',
    rating: 1,
    content: '这个商品质量太差了，完全不值这个价格，客服态度也不好，建议大家不要购买，浪费钱！',
    images: [],
    productName: '无线蓝牙耳机',
    createTime: '2024-01-15 13:45:00',
    riskLevel: 'medium',
    sensitiveWords: 2,
    isAd: false,
    sentiment: 'negative',
    auditStatus: 'pending',
    auditor: '',
    auditTime: '',
    auditReason: ''
  },
  {
    id: 3,
    userName: '王五',
    userIP: '192.168.1.102',
    deviceInfo: 'Xiaomi 13',
    rating: 5,
    content: '超级好用的产品！推荐微信号xxxxx，可以享受更多优惠哦！',
    images: ['https://picsum.photos/200/200?random=3'],
    productName: '智能手表',
    createTime: '2024-01-15 12:20:00',
    riskLevel: 'high',
    sensitiveWords: 1,
    isAd: true,
    sentiment: 'positive',
    auditStatus: 'pending',
    auditor: '',
    auditTime: '',
    auditReason: ''
  },
  {
    id: 4,
    userName: '赵六',
    userIP: '192.168.1.103',
    deviceInfo: 'iPhone 13',
    rating: 4,
    content: '商品不错，物流也很快，包装很好，没有损坏，整体满意！',
    images: [],
    productName: '运动鞋',
    createTime: '2024-01-15 11:10:00',
    riskLevel: 'low',
    sensitiveWords: 0,
    isAd: false,
    sentiment: 'positive',
    auditStatus: 'approved',
    auditor: '管理员A',
    auditTime: '2024-01-15 15:30:00',
    auditReason: ''
  },
  {
    id: 5,
    userName: '孙七',
    userIP: '192.168.1.104',
    deviceInfo: 'Huawei P50',
    rating: 2,
    content: '垃圾产品，骗钱的，大家千万别买！店家就是骗子！',
    images: [],
    productName: '数据线',
    createTime: '2024-01-15 10:30:00',
    riskLevel: 'high',
    sensitiveWords: 3,
    isAd: false,
    sentiment: 'negative',
    auditStatus: 'rejected',
    auditor: '管理员B',
    auditTime: '2024-01-15 16:00:00',
    auditReason: '包含恶意攻击性语言'
  }
])

// 获取风险等级类型
const getRiskLevelType = (level) => {
  const types = {
    low: 'success',
    medium: 'warning',
    high: 'danger'
  }
  return types[level] || 'info'
}

// 获取风险等级文本
const getRiskLevelText = (level) => {
  const texts = {
    low: '低风险',
    medium: '中风险',
    high: '高风险'
  }
  return texts[level] || '未知'
}

// 获取情感分析类型
const getSentimentType = (sentiment) => {
  const types = {
    positive: 'success',
    neutral: 'info',
    negative: 'danger'
  }
  return types[sentiment] || 'info'
}

// 获取情感分析文本
const getSentimentText = (sentiment) => {
  const texts = {
    positive: '积极',
    neutral: '中性',
    negative: '消极'
  }
  return texts[sentiment] || '未知'
}

// 获取审核状态类型
const getAuditStatusType = (status) => {
  const types = {
    pending: 'warning',
    approved: 'success',
    rejected: 'danger',
    review: 'info'
  }
  return types[status] || 'info'
}

// 获取审核状态文本
const getAuditStatusText = (status) => {
  const texts = {
    pending: '待审核',
    approved: '已通过',
    rejected: '已拒绝',
    review: '需复审'
  }
  return texts[status] || '未知'
}

// 搜索评价
const searchReviews = () => {
  loading.value = true
  // 模拟API调用
  setTimeout(() => {
    ElMessage.success('搜索完成')
    loading.value = false
  }, 1000)
}

// 重置筛选
const resetFilter = () => {
  Object.assign(filterForm, {
    auditStatus: '',
    riskLevel: '',
    dateRange: [],
    keyword: ''
  })
  searchReviews()
}

// 处理选择变化
const handleSelectionChange = (selection) => {
  selectedReviews.value = selection
}

// 批量通过
const batchApprove = async () => {
  try {
    await ElMessageBox.confirm(
      `确定要批量通过选中的 ${selectedReviews.value.length} 条评价吗？`,
      '确认操作',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    // 模拟API调用
    loading.value = true
    setTimeout(() => {
      selectedReviews.value.forEach(review => {
        review.auditStatus = 'approved'
        review.auditor = '当前管理员'
        review.auditTime = new Date().toLocaleString()
      })

      ElMessage.success(`批量通过 ${selectedReviews.value.length} 条评价成功`)
      selectedReviews.value = []
      updateStats()
      loading.value = false
    }, 1000)
  } catch {
    // 用户取消操作
  }
}

// 批量拒绝
const batchReject = async () => {
  try {
    await ElMessageBox.confirm(
      `确定要批量拒绝选中的 ${selectedReviews.value.length} 条评价吗？`,
      '确认操作',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    // 模拟API调用
    loading.value = true
    setTimeout(() => {
      selectedReviews.value.forEach(review => {
        review.auditStatus = 'rejected'
        review.auditor = '当前管理员'
        review.auditTime = new Date().toLocaleString()
        review.auditReason = '批量审核拒绝'
      })

      ElMessage.success(`批量拒绝 ${selectedReviews.value.length} 条评价成功`)
      selectedReviews.value = []
      updateStats()
      loading.value = false
    }, 1000)
  } catch {
    // 用户取消操作
  }
}

// 查看评价详情
const viewReviewDetail = (review) => {
  selectedReview.value = review
  auditForm.result = 'approved'
  auditForm.reason = ''
  detailDialogVisible.value = true
}

// 通过评价
const approveReview = (review) => {
  review.auditStatus = 'approved'
  review.auditor = '当前管理员'
  review.auditTime = new Date().toLocaleString()
  ElMessage.success('评价已通过')
  updateStats()
}

// 拒绝评价
const rejectReview = (review) => {
  selectedReview.value = review
  rejectForm.reason = ''
  rejectForm.description = ''
  rejectDialogVisible.value = true
}

// 确认拒绝
const confirmReject = () => {
  if (!rejectForm.reason) {
    ElMessage.warning('请选择拒绝原因')
    return
  }

  selectedReview.value.auditStatus = 'rejected'
  selectedReview.value.auditor = '当前管理员'
  selectedReview.value.auditTime = new Date().toLocaleString()
  selectedReview.value.auditReason = rejectForm.description || rejectForm.reason

  ElMessage.success('评价已拒绝')
  rejectDialogVisible.value = false
  updateStats()
}

// 撤销通过
const revokeApproval = async (review) => {
  try {
    await ElMessageBox.confirm(
      '确定要撤销对此评价的通过审核吗？',
      '确认操作',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    review.auditStatus = 'pending'
    review.auditor = ''
    review.auditTime = ''
    review.auditReason = ''

    ElMessage.success('审核状态已撤销')
    updateStats()
  } catch {
    // 用户取消操作
  }
}

// 提交审核
const submitAudit = () => {
  if (auditForm.result !== 'approved' && !auditForm.reason) {
    ElMessage.warning('请输入审核原因')
    return
  }

  selectedReview.value.auditStatus = auditForm.result
  selectedReview.value.auditor = '当前管理员'
  selectedReview.value.auditTime = new Date().toLocaleString()
  selectedReview.value.auditReason = auditForm.reason

  ElMessage.success('审核提交成功')
  detailDialogVisible.value = false
  updateStats()
}

// 更新统计数据
const updateStats = () => {
  const pendingCount = auditList.value.filter(item => item.auditStatus === 'pending').length
  auditStats.value.pendingCount = pendingCount
}

// 分页处理
const handleSizeChange = (val) => {
  pagination.pageSize = val
  searchReviews()
}

const handleCurrentChange = (val) => {
  pagination.currentPage = val
  searchReviews()
}

// 加载数据
const loadAuditData = async () => {
  loading.value = true
  try {
    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 500))
    updateStats()
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadAuditData()
})
</script>

<style scoped>
.review-audit {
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

.audit-stats {
  margin-bottom: 20px;
}

.stat-card {
  border: none;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}

.stat-content {
  display: flex;
  align-items: center;
  gap: 15px;
}

.stat-icon {
  width: 50px;
  height: 50px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  color: white;
}

.stat-icon.pending {
  background: linear-gradient(135deg, #f39c12, #e67e22);
}

.stat-icon.approved {
  background: linear-gradient(135deg, #27ae60, #2ecc71);
}

.stat-icon.rejected {
  background: linear-gradient(135deg, #e74c3c, #c0392b);
}

.stat-icon.efficiency {
  background: linear-gradient(135deg, #3498db, #2980b9);
}

.stat-info {
  flex: 1;
}

.stat-number {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 14px;
  color: #909399;
}

.filter-card {
  margin-bottom: 20px;
}

.review-info {
  padding: 10px 0;
}

.review-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 8px;
}

.user-name {
  font-weight: bold;
  color: #303133;
}

.rating {
  margin-left: 5px;
}

.risk-tag {
  margin-left: auto;
}

.review-content {
  color: #606266;
  line-height: 1.6;
  margin-bottom: 10px;
}

.review-images {
  display: flex;
  gap: 8px;
  margin-bottom: 8px;
}

.review-image {
  width: 60px;
  height: 60px;
  border-radius: 4px;
}

.review-meta {
  font-size: 12px;
  color: #909399;
  display: flex;
  gap: 15px;
}

.auto-detection {
  padding: 5px 0;
}

.detection-item {
  display: flex;
  align-items: center;
  gap: 5px;
  margin-bottom: 4px;
}

.detection-label {
  font-size: 12px;
  color: #909399;
  min-width: 60px;
}

.audit-info {
  font-size: 12px;
  color: #606266;
}

.auditor, .audit-time {
  margin-bottom: 2px;
}

.audit-reason {
  color: #f56c6c;
}

.waiting-audit {
  font-size: 12px;
  color: #909399;
  text-align: center;
}

.action-buttons {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.pagination-wrapper {
  margin-top: 20px;
  display: flex;
  justify-content: center;
}

.review-detail {
  max-height: 70vh;
  overflow-y: auto;
}

.detail-section {
  margin-bottom: 20px;
}

.detail-section h4 {
  margin: 0 0 10px 0;
  color: #303133;
  font-size: 16px;
  border-bottom: 1px solid #ebeef5;
  padding-bottom: 5px;
}

.detail-section h5 {
  margin: 10px 0 5px 0;
  color: #606266;
  font-size: 14px;
}

.review-content-detail {
  padding: 10px;
  background: #f5f7fa;
  border-radius: 4px;
  line-height: 1.6;
  color: #606266;
}

.review-images-detail {
  margin-top: 10px;
}

.detail-image {
  width: 100px;
  height: 100px;
  margin-right: 10px;
  margin-bottom: 10px;
  border-radius: 4px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

@media (max-width: 768px) {
  .review-audit {
    padding: 10px;
  }

  .audit-stats :deep(.el-col) {
    margin-bottom: 10px;
  }

  .stat-content {
    flex-direction: column;
    text-align: center;
    gap: 8px;
  }

  .review-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 5px;
  }

  .risk-tag {
    margin-left: 0;
  }

  .action-buttons {
    flex-direction: row;
    flex-wrap: wrap;
  }
}
</style>