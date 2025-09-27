<template>
  <div class="completed-orders">
    <div class="page-header">
      <h1>已完成订单</h1>
      <p>查看已确认收货的完成订单</p>
    </div>

    <!-- 统计卡片 -->
    <div class="stats-cards">
      <el-card class="stat-card">
        <div class="stat-content">
          <div class="stat-value">{{ stats.totalOrders }}</div>
          <div class="stat-label">完成订单总数</div>
        </div>
        <el-icon class="stat-icon" color="#67c23a"><SuccessFilled /></el-icon>
      </el-card>
      <el-card class="stat-card">
        <div class="stat-content">
          <div class="stat-value">¥{{ stats.totalAmount }}</div>
          <div class="stat-label">完成订单总额</div>
        </div>
        <el-icon class="stat-icon" color="#e6a23c"><Money /></el-icon>
      </el-card>
      <el-card class="stat-card">
        <div class="stat-content">
          <div class="stat-value">{{ stats.todayCompleted }}</div>
          <div class="stat-label">今日完成</div>
        </div>
        <el-icon class="stat-icon" color="#409eff"><Calendar /></el-icon>
      </el-card>
      <el-card class="stat-card">
        <div class="stat-content">
          <div class="stat-value">{{ stats.avgRating }}/5</div>
          <div class="stat-label">平均评分</div>
        </div>
        <el-icon class="stat-icon" color="#f56c6c"><Star /></el-icon>
      </el-card>
    </div>

    <!-- 搜索筛选栏 -->
    <el-card class="filter-card">
      <el-form :model="filterForm" inline>
        <el-form-item label="订单号">
          <el-input v-model="filterForm.orderNo" placeholder="请输入订单号" style="width: 200px;" />
        </el-form-item>
        <el-form-item label="用户手机">
          <el-input v-model="filterForm.userPhone" placeholder="请输入用户手机号" style="width: 200px;" />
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
        <el-form-item label="完成时间">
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
          <el-button type="primary" @click="searchOrders">
            <el-icon><Search /></el-icon>
            搜索
          </el-button>
          <el-button @click="resetFilter">重置</el-button>
          <el-button type="info" @click="exportOrders">导出订单</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 订单列表 -->
    <el-card class="orders-card">
      <template #header>
        <div class="card-header">
          <span>已完成订单列表</span>
          <div>
            <el-tag type="success">{{ orders.length }}</el-tag>
            <span style="margin-left: 8px;">个订单</span>
          </div>
        </div>
      </template>

      <el-table
        v-loading="loading"
        :data="orders"
        stripe
        style="width: 100%"
      >
        <el-table-column prop="orderNo" label="订单号" width="180" />
        <el-table-column label="用户信息" width="150">
          <template #default="{ row }">
            <div>
              <div style="font-weight: bold;">{{ row.userName }}</div>
              <div style="font-size: 12px; color: #999;">{{ row.userPhone }}</div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="商品信息" min-width="200">
          <template #default="{ row }">
            <div class="product-info">
              <img :src="row.productImage" alt="" class="product-image" />
              <div>
                <div style="font-weight: bold;">{{ row.productName }}</div>
                <div style="font-size: 12px; color: #999;">
                  规格: {{ row.productSpec }} | 数量: {{ row.quantity }}
                </div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="totalAmount" label="订单金额" width="100">
          <template #default="{ row }">
            <span style="color: #67c23a; font-weight: bold;">¥{{ row.totalAmount }}</span>
          </template>
        </el-table-column>
        <el-table-column label="评价信息" width="150">
          <template #default="{ row }">
            <div v-if="row.rating">
              <el-rate
                v-model="row.rating"
                disabled
                size="small"
                :colors="['#f7ba2a', '#f7ba2a', '#f7ba2a']"
              />
              <div style="font-size: 12px; color: #999; margin-top: 2px;">
                {{ row.reviewDate }}
              </div>
            </div>
            <el-tag v-else type="info" size="small">未评价</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="completedTime" label="完成时间" width="140" />
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" size="small" @click="viewOrder(row)">查看</el-button>
            <el-button type="info" size="small" @click="viewReview(row)" :disabled="!row.rating">查看评价</el-button>
            <el-button type="warning" size="small" @click="downloadInvoice(row)">发票</el-button>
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

    <!-- 订单详情对话框 -->
    <el-dialog v-model="orderDetailVisible" title="订单详情" width="800px">
      <div v-if="selectedOrder" class="order-detail">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="订单号">{{ selectedOrder.orderNo }}</el-descriptions-item>
          <el-descriptions-item label="订单状态">
            <el-tag type="success">已完成</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="用户姓名">{{ selectedOrder.userName }}</el-descriptions-item>
          <el-descriptions-item label="用户手机">{{ selectedOrder.userPhone }}</el-descriptions-item>
          <el-descriptions-item label="订单金额">
            <span style="color: #67c23a; font-weight: bold;">¥{{ selectedOrder.totalAmount }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="完成时间">{{ selectedOrder.completedTime }}</el-descriptions-item>
          <el-descriptions-item label="收货地址" :span="2">
            {{ selectedOrder.shippingAddress }}
          </el-descriptions-item>
        </el-descriptions>

        <el-divider>商品信息</el-divider>
        <div class="product-detail">
          <img :src="selectedOrder.productImage" alt="" class="product-image-large" />
          <div class="product-info-detail">
            <h3>{{ selectedOrder.productName }}</h3>
            <p>规格: {{ selectedOrder.productSpec }}</p>
            <p>数量: {{ selectedOrder.quantity }}</p>
            <p>单价: ¥{{ selectedOrder.unitPrice }}</p>
            <p>总价: ¥{{ selectedOrder.totalAmount }}</p>
          </div>
        </div>

        <el-divider>物流信息</el-divider>
        <el-descriptions :column="2" border>
          <el-descriptions-item label="快递公司">{{ selectedOrder.courierName }}</el-descriptions-item>
          <el-descriptions-item label="快递单号">{{ selectedOrder.trackingNo }}</el-descriptions-item>
          <el-descriptions-item label="发货时间">{{ selectedOrder.shippedTime }}</el-descriptions-item>
          <el-descriptions-item label="送达时间">{{ selectedOrder.deliveredTime }}</el-descriptions-item>
        </el-descriptions>

        <div v-if="selectedOrder.rating">
          <el-divider>用户评价</el-divider>
          <div class="review-info">
            <div class="review-rating">
              <el-rate
                v-model="selectedOrder.rating"
                disabled
                :colors="['#f7ba2a', '#f7ba2a', '#f7ba2a']"
              />
              <span style="margin-left: 10px; font-weight: bold;">{{ selectedOrder.rating }}/5</span>
            </div>
            <div class="review-content">
              <p>{{ selectedOrder.reviewContent }}</p>
              <div class="review-images" v-if="selectedOrder.reviewImages && selectedOrder.reviewImages.length">
                <img
                  v-for="(image, index) in selectedOrder.reviewImages"
                  :key="index"
                  :src="image"
                  alt=""
                  class="review-image"
                />
              </div>
              <div class="review-meta">
                <span>评价时间: {{ selectedOrder.reviewDate }}</span>
              </div>
            </div>
          </div>
        </div>

        <el-divider>订单时间线</el-divider>
        <el-timeline>
          <el-timeline-item
            v-for="timeline in selectedOrder.timeline"
            :key="timeline.id"
            :timestamp="timeline.time"
            :type="timeline.type"
          >
            <div style="font-weight: bold;">{{ timeline.status }}</div>
            <div style="font-size: 12px; color: #999; margin-top: 4px;">{{ timeline.description }}</div>
          </el-timeline-item>
        </el-timeline>
      </div>

      <template #footer>
        <el-button @click="orderDetailVisible = false">关闭</el-button>
        <el-button type="warning" @click="downloadInvoice(selectedOrder)">下载发票</el-button>
      </template>
    </el-dialog>

    <!-- 评价详情对话框 -->
    <el-dialog v-model="reviewDetailVisible" title="用户评价详情" width="600px">
      <div v-if="selectedOrder && selectedOrder.rating" class="review-detail">
        <div class="review-header">
          <div class="user-info">
            <strong>{{ selectedOrder.userName }}</strong>
            <span style="color: #999; margin-left: 10px;">{{ selectedOrder.reviewDate }}</span>
          </div>
          <div class="rating-info">
            <el-rate
              v-model="selectedOrder.rating"
              disabled
              :colors="['#f7ba2a', '#f7ba2a', '#f7ba2a']"
            />
            <span style="margin-left: 10px; font-weight: bold;">{{ selectedOrder.rating }}/5</span>
          </div>
        </div>

        <div class="review-content-detail">
          <h4>评价内容：</h4>
          <p>{{ selectedOrder.reviewContent }}</p>
        </div>

        <div v-if="selectedOrder.reviewImages && selectedOrder.reviewImages.length" class="review-images-detail">
          <h4>评价图片：</h4>
          <div class="images-grid">
            <img
              v-for="(image, index) in selectedOrder.reviewImages"
              :key="index"
              :src="image"
              alt=""
              class="review-image-large"
              @click="previewImage(image)"
            />
          </div>
        </div>

        <div class="order-info-in-review">
          <h4>订单信息：</h4>
          <p>订单号: {{ selectedOrder.orderNo }}</p>
          <p>商品: {{ selectedOrder.productName }}</p>
          <p>订单金额: ¥{{ selectedOrder.totalAmount }}</p>
        </div>
      </div>

      <template #footer>
        <el-button @click="reviewDetailVisible = false">关闭</el-button>
        <el-button type="primary" @click="replyReview">回复评价</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, SuccessFilled, Money, Calendar, Star } from '@element-plus/icons-vue'

// 响应式数据
const loading = ref(false)
const orders = ref([])
const currentPage = ref(1)
const pageSize = ref(20)
const total = ref(0)
const orderDetailVisible = ref(false)
const reviewDetailVisible = ref(false)
const selectedOrder = ref(null)

// 统计数据
const stats = ref({
  totalOrders: 1248,
  totalAmount: '2,567,890',
  todayCompleted: 36,
  avgRating: 4.7
})

// 筛选表单
const filterForm = reactive({
  orderNo: '',
  userPhone: '',
  rating: '',
  dateRange: null
})

// 模拟数据
const mockOrders = [
  {
    id: 1,
    orderNo: 'ORD202309270001',
    userName: '张三',
    userPhone: '13800138001',
    shippingAddress: '北京市朝阳区建国路100号',
    productName: '苹果 iPhone 15 Pro',
    productSpec: '深空黑色 256GB',
    productImage: 'https://via.placeholder.com/60x60',
    quantity: 1,
    unitPrice: 8999,
    totalAmount: 8999,
    courierName: '顺丰速运',
    trackingNo: 'SF1234567890',
    orderTime: '2023-09-27 10:30:00',
    shippedTime: '2023-09-27 14:30:00',
    deliveredTime: '2023-09-28 16:20:00',
    completedTime: '2023-09-28 16:25:00',
    rating: 5,
    reviewContent: '商品质量很好，物流很快，服务态度也很棒！强烈推荐！',
    reviewDate: '2023-09-28 18:30:00',
    reviewImages: [
      'https://via.placeholder.com/100x100',
      'https://via.placeholder.com/100x100'
    ],
    timeline: [
      { id: 1, time: '2023-09-27 10:30:00', status: '下单成功', description: '用户成功下单', type: 'success' },
      { id: 2, time: '2023-09-27 11:00:00', status: '开始处理', description: '订单进入处理流程', type: 'primary' },
      { id: 3, time: '2023-09-27 14:30:00', status: '已发货', description: '商品已发货', type: 'primary' },
      { id: 4, time: '2023-09-28 16:20:00', status: '已送达', description: '用户确认收货', type: 'success' },
      { id: 5, time: '2023-09-28 18:30:00', status: '已评价', description: '用户完成评价', type: 'success' }
    ]
  },
  {
    id: 2,
    orderNo: 'ORD202309270002',
    userName: '李四',
    userPhone: '13800138002',
    shippingAddress: '上海市浦东新区张江高科技园区',
    productName: '华为 Mate 60 Pro',
    productSpec: '雅川青 512GB',
    productImage: 'https://via.placeholder.com/60x60',
    quantity: 1,
    unitPrice: 6999,
    totalAmount: 6999,
    courierName: '中通快递',
    trackingNo: 'ZT9876543210',
    orderTime: '2023-09-27 09:15:00',
    shippedTime: '2023-09-27 15:45:00',
    deliveredTime: '2023-09-28 14:10:00',
    completedTime: '2023-09-28 14:15:00',
    rating: 4,
    reviewContent: '手机不错，就是包装有点简陋。',
    reviewDate: '2023-09-28 20:15:00',
    reviewImages: [],
    timeline: [
      { id: 1, time: '2023-09-27 09:15:00', status: '下单成功', description: '用户成功下单', type: 'success' },
      { id: 2, time: '2023-09-27 10:00:00', status: '开始处理', description: '订单进入处理流程', type: 'primary' },
      { id: 3, time: '2023-09-27 15:45:00', status: '已发货', description: '商品已发货', type: 'primary' },
      { id: 4, time: '2023-09-28 14:10:00', status: '已送达', description: '用户确认收货', type: 'success' },
      { id: 5, time: '2023-09-28 20:15:00', status: '已评价', description: '用户完成评价', type: 'success' }
    ]
  }
]

// 方法
const loadOrders = async () => {
  loading.value = true
  try {
    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 500))
    orders.value = mockOrders
    total.value = mockOrders.length
  } catch (error) {
    ElMessage.error('加载订单列表失败')
  } finally {
    loading.value = false
  }
}

const searchOrders = () => {
  loadOrders()
}

const resetFilter = () => {
  filterForm.orderNo = ''
  filterForm.userPhone = ''
  filterForm.rating = ''
  filterForm.dateRange = null
  loadOrders()
}

const exportOrders = () => {
  ElMessage.success('订单导出功能开发中...')
}

const viewOrder = (order) => {
  selectedOrder.value = order
  orderDetailVisible.value = true
}

const viewReview = (order) => {
  if (!order.rating) {
    ElMessage.warning('该订单暂无评价')
    return
  }
  selectedOrder.value = order
  reviewDetailVisible.value = true
}

const downloadInvoice = (order) => {
  ElMessage.success(`正在生成订单 ${order.orderNo} 的发票...`)
}

const previewImage = (image) => {
  // 预览图片功能
  ElMessage.info('图片预览功能开发中...')
}

const replyReview = () => {
  ElMessage.success('评价回复功能开发中...')
}

const handleSizeChange = (size) => {
  pageSize.value = size
  loadOrders()
}

const handleCurrentChange = (page) => {
  currentPage.value = page
  loadOrders()
}

// 生命周期
onMounted(() => {
  loadOrders()
})
</script>

<style scoped>
.completed-orders {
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

.orders-card {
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

.pagination-container {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}

.order-detail {
  max-height: 600px;
  overflow-y: auto;
}

.product-detail {
  display: flex;
  gap: 20px;
  align-items: flex-start;
}

.product-image-large {
  width: 120px;
  height: 120px;
  border-radius: 8px;
  object-fit: cover;
}

.product-info-detail h3 {
  margin: 0 0 10px 0;
  color: #303133;
}

.product-info-detail p {
  margin: 5px 0;
  color: #606266;
}

.review-info {
  background: #f8f9fa;
  padding: 20px;
  border-radius: 8px;
}

.review-rating {
  display: flex;
  align-items: center;
  margin-bottom: 15px;
}

.review-content p {
  margin: 10px 0;
  line-height: 1.6;
}

.review-images {
  display: flex;
  gap: 10px;
  margin: 15px 0;
}

.review-image {
  width: 80px;
  height: 80px;
  border-radius: 6px;
  object-fit: cover;
  cursor: pointer;
}

.review-meta {
  font-size: 12px;
  color: #999;
  margin-top: 10px;
}

.review-detail {
  max-height: 500px;
  overflow-y: auto;
}

.review-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 1px solid #ebeef5;
}

.user-info {
  display: flex;
  align-items: center;
}

.rating-info {
  display: flex;
  align-items: center;
}

.review-content-detail h4,
.review-images-detail h4,
.order-info-in-review h4 {
  margin: 20px 0 10px 0;
  color: #303133;
}

.review-content-detail p,
.order-info-in-review p {
  margin: 5px 0;
  line-height: 1.6;
  color: #606266;
}

.images-grid {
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
</style>