<template>
  <div class="cart-analytics">
    <!-- 页面头部 -->
    <div class="page-header">
      <h1>🛒 购物车分析</h1>
      <p>分析用户购物车行为和商品加购数据</p>
    </div>

    <!-- 统计卡片 -->
    <div class="stats-cards">
      <el-row :gutter="20">
        <el-col :span="6">
          <el-card>
            <div class="stat-item">
              <div class="stat-icon">🛒</div>
              <div class="stat-content">
                <div class="stat-value">{{ cartStats.activeCartCount }}</div>
                <div class="stat-label">活跃购物车</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card>
            <div class="stat-item">
              <div class="stat-icon">📦</div>
              <div class="stat-content">
                <div class="stat-value">{{ cartStats.totalItems }}</div>
                <div class="stat-label">总商品数量</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card>
            <div class="stat-item">
              <div class="stat-icon">💰</div>
              <div class="stat-content">
                <div class="stat-value">¥{{ cartStats.totalValue.toLocaleString() }}</div>
                <div class="stat-label">购物车总价值</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card>
            <div class="stat-item">
              <div class="stat-icon">📈</div>
              <div class="stat-content">
                <div class="stat-value">{{ cartStats.conversionRate }}%</div>
                <div class="stat-label">购物车转化率</div>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 数据分析图表 -->
    <el-row :gutter="20">
      <el-col :span="12">
        <el-card class="chart-card">
          <div class="chart-header">
            <h3>📊 每日加购趋势</h3>
            <el-button type="primary" @click="showFrontendPreview = true">
              📱 前台页面预览
            </el-button>
          </div>
          <div class="chart-container">
            <div ref="addCartTrendChart" style="width: 100%; height: 300px;"></div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="12">
        <el-card class="chart-card">
          <div class="chart-header">
            <h3>🏆 热门加购商品TOP10</h3>
          </div>
          <div class="chart-container">
            <div ref="topProductsChart" style="width: 100%; height: 300px;"></div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 购物车行为分析 -->
    <el-row :gutter="20" style="margin-top: 20px;">
      <el-col :span="8">
        <el-card>
          <h3>🕒 购物车留存时间分布</h3>
          <div class="retention-stats">
            <div class="retention-item">
              <span class="label">1小时内结算</span>
              <div class="progress-bar">
                <div class="progress" style="width: 45%;"></div>
              </div>
              <span class="value">45%</span>
            </div>
            <div class="retention-item">
              <span class="label">1-24小时</span>
              <div class="progress-bar">
                <div class="progress" style="width: 28%;"></div>
              </div>
              <span class="value">28%</span>
            </div>
            <div class="retention-item">
              <span class="label">1-7天</span>
              <div class="progress-bar">
                <div class="progress" style="width: 18%;"></div>
              </div>
              <span class="value">18%</span>
            </div>
            <div class="retention-item">
              <span class="label">超过7天</span>
              <div class="progress-bar">
                <div class="progress" style="width: 9%;"></div>
              </div>
              <span class="value">9%</span>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="8">
        <el-card>
          <h3>🛍️ 购物车商品数量分布</h3>
          <div class="quantity-stats">
            <div class="quantity-item">
              <span class="label">1-3件</span>
              <div class="quantity-bar">
                <div class="bar" style="width: 60%;"></div>
              </div>
              <span class="value">60%</span>
            </div>
            <div class="quantity-item">
              <span class="label">4-6件</span>
              <div class="quantity-bar">
                <div class="bar" style="width: 25%;"></div>
              </div>
              <span class="value">25%</span>
            </div>
            <div class="quantity-item">
              <span class="label">7-10件</span>
              <div class="quantity-bar">
                <div class="bar" style="width: 12%;"></div>
              </div>
              <span class="value">12%</span>
            </div>
            <div class="quantity-item">
              <span class="label">10件以上</span>
              <div class="quantity-bar">
                <div class="bar" style="width: 3%;"></div>
              </div>
              <span class="value">3%</span>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="8">
        <el-card>
          <h3>💸 购物车价格区间分析</h3>
          <div class="price-stats">
            <div class="price-item">
              <span class="label">0-100元</span>
              <div class="price-circle" style="background: conic-gradient(#409eff 0deg 144deg, #e6f3ff 144deg 360deg);">
                <span>40%</span>
              </div>
            </div>
            <div class="price-item">
              <span class="label">100-500元</span>
              <div class="price-circle" style="background: conic-gradient(#67c23a 0deg 108deg, #f0f9ff 108deg 360deg);">
                <span>30%</span>
              </div>
            </div>
            <div class="price-item">
              <span class="label">500-1000元</span>
              <div class="price-circle" style="background: conic-gradient(#e6a23c 0deg 72deg, #fdf6ec 72deg 360deg);">
                <span>20%</span>
              </div>
            </div>
            <div class="price-item">
              <span class="label">1000元以上</span>
              <div class="price-circle" style="background: conic-gradient(#f56c6c 0deg 36deg, #fef0f0 36deg 360deg);">
                <span>10%</span>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 购物车详细数据表格 -->
    <el-card class="table-card" style="margin-top: 20px;">
      <div class="table-header">
        <h3>🛒 活跃购物车详情</h3>
        <div class="table-actions">
          <el-button @click="handleRefresh">🔄 刷新</el-button>
          <el-button type="warning" @click="handleExport">📊 导出数据</el-button>
        </div>
      </div>

      <el-table
        :data="cartData"
        style="width: 100%"
        v-loading="loading"
        row-key="id"
      >
        <el-table-column prop="id" label="购物车ID" width="120" />
        <el-table-column label="用户信息" width="200">
          <template #default="scope">
            <div class="user-info">
              <el-avatar :size="40" :src="scope.row.user.avatar" />
              <div class="user-details">
                <div class="user-name">{{ scope.row.user.nickname }}</div>
                <div class="user-id">ID: {{ scope.row.user.id }}</div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="itemCount" label="商品数量" width="100">
          <template #default="scope">
            <el-tag type="info">{{ scope.row.itemCount }}件</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="totalPrice" label="总价" width="120">
          <template #default="scope">
            <span class="price">¥{{ scope.row.totalPrice.toFixed(2) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="创建时间" width="160">
          <template #default="scope">
            {{ scope.row.createTime }}
          </template>
        </el-table-column>
        <el-table-column label="最后更新" width="160">
          <template #default="scope">
            {{ scope.row.updateTime }}
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="scope">
            <el-tag :type="getStatusType(scope.row.status)">
              {{ getStatusLabel(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="scope">
            <el-button
              type="primary"
              size="small"
              @click="handleViewCart(scope.row)"
            >
              👁️ 查看详情
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.size"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 前台页面预览弹窗 -->
    <el-dialog
      v-model="showFrontendPreview"
      title="📱 前台购物车页面预览"
      width="400px"
      center
    >
      <div class="frontend-preview">
        <div class="phone-frame">
          <div class="phone-header">
            <div class="status-bar">
              <span>9:41</span>
              <span>🔋</span>
            </div>
            <div class="nav-bar">
              <span class="back-btn">‹</span>
              <span class="title">购物车</span>
              <span class="more-btn">管理</span>
            </div>
          </div>

          <div class="phone-content">
            <!-- 购物车商品列表 -->
            <div class="cart-items">
              <div class="cart-item">
                <div class="item-checkbox">☑️</div>
                <div class="item-image">
                  <img src="https://via.placeholder.com/60" alt="商品图片" />
                </div>
                <div class="item-info">
                  <div class="item-title">苹果iPhone 15 Pro Max</div>
                  <div class="item-spec">深空黑色 256GB</div>
                  <div class="item-price">¥9999.00</div>
                </div>
                <div class="item-quantity">
                  <button class="qty-btn">-</button>
                  <span class="qty-num">1</span>
                  <button class="qty-btn">+</button>
                </div>
              </div>

              <div class="cart-item">
                <div class="item-checkbox">☑️</div>
                <div class="item-image">
                  <img src="https://via.placeholder.com/60" alt="商品图片" />
                </div>
                <div class="item-info">
                  <div class="item-title">华为Mate60 Pro</div>
                  <div class="item-spec">雅川青 512GB</div>
                  <div class="item-price">¥6999.00</div>
                </div>
                <div class="item-quantity">
                  <button class="qty-btn">-</button>
                  <span class="qty-num">1</span>
                  <button class="qty-btn">+</button>
                </div>
              </div>

              <div class="cart-item">
                <div class="item-checkbox">☑️</div>
                <div class="item-image">
                  <img src="https://via.placeholder.com/60" alt="商品图片" />
                </div>
                <div class="item-info">
                  <div class="item-title">小米14 Ultra</div>
                  <div class="item-spec">钛金属黑 1TB</div>
                  <div class="item-price">¥6499.00</div>
                </div>
                <div class="item-quantity">
                  <button class="qty-btn">-</button>
                  <span class="qty-num">2</span>
                  <button class="qty-btn">+</button>
                </div>
              </div>
            </div>

            <!-- 推荐商品 -->
            <div class="recommend-section">
              <div class="recommend-title">🔥 为你推荐</div>
              <div class="recommend-items">
                <div class="recommend-item">
                  <img src="https://via.placeholder.com/80" alt="推荐商品" />
                  <div class="recommend-name">手机壳套装</div>
                  <div class="recommend-price">¥29.90</div>
                  <button class="add-cart-btn">+</button>
                </div>
                <div class="recommend-item">
                  <img src="https://via.placeholder.com/80" alt="推荐商品" />
                  <div class="recommend-name">无线充电器</div>
                  <div class="recommend-price">¥99.00</div>
                  <button class="add-cart-btn">+</button>
                </div>
              </div>
            </div>
          </div>

          <!-- 底部结算栏 -->
          <div class="cart-footer">
            <div class="footer-select">
              <span class="select-all">☑️ 全选</span>
            </div>
            <div class="footer-total">
              <div class="total-text">合计: <span class="total-price">¥22,997.00</span></div>
              <button class="checkout-btn">去结算(4)</button>
            </div>
          </div>
        </div>
      </div>
    </el-dialog>

    <!-- 购物车详情弹窗 -->
    <el-dialog
      v-model="showCartDetail"
      title="购物车详情"
      width="800px"
    >
      <div v-if="currentCart" class="cart-detail">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="购物车ID">{{ currentCart.id }}</el-descriptions-item>
          <el-descriptions-item label="用户昵称">{{ currentCart.user.nickname }}</el-descriptions-item>
          <el-descriptions-item label="商品数量">{{ currentCart.itemCount }}件</el-descriptions-item>
          <el-descriptions-item label="总价">¥{{ currentCart.totalPrice.toFixed(2) }}</el-descriptions-item>
          <el-descriptions-item label="创建时间">{{ currentCart.createTime }}</el-descriptions-item>
          <el-descriptions-item label="最后更新">{{ currentCart.updateTime }}</el-descriptions-item>
        </el-descriptions>

        <h4 style="margin: 20px 0 10px 0;">商品清单</h4>
        <el-table :data="currentCart.items" style="width: 100%">
          <el-table-column prop="name" label="商品名称" />
          <el-table-column prop="spec" label="规格" width="150" />
          <el-table-column prop="price" label="单价" width="100">
            <template #default="scope">
              ¥{{ scope.row.price.toFixed(2) }}
            </template>
          </el-table-column>
          <el-table-column prop="quantity" label="数量" width="80" />
          <el-table-column label="小计" width="100">
            <template #default="scope">
              ¥{{ (scope.row.price * scope.row.quantity).toFixed(2) }}
            </template>
          </el-table-column>
        </el-table>
      </div>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="showCartDetail = false">关闭</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, nextTick } from 'vue'
import { ElMessage } from 'element-plus'

// 响应式数据
const loading = ref(false)
const showFrontendPreview = ref(false)
const showCartDetail = ref(false)
const currentCart = ref(null)

// 统计数据
const cartStats = ref({
  activeCartCount: 1256,
  totalItems: 3567,
  totalValue: 1567892.50,
  conversionRate: 68.5
})

// 分页配置
const pagination = reactive({
  page: 1,
  size: 20,
  total: 0
})

// 模拟购物车数据
const cartData = ref([
  {
    id: 'CART001',
    user: {
      id: 'u001',
      nickname: '张小明',
      avatar: 'https://via.placeholder.com/40'
    },
    itemCount: 3,
    totalPrice: 22997.00,
    createTime: '2024-01-15 10:30:00',
    updateTime: '2024-01-15 14:20:00',
    status: 'active',
    items: [
      { name: '苹果iPhone 15 Pro Max', spec: '深空黑色 256GB', price: 9999.00, quantity: 1 },
      { name: '华为Mate60 Pro', spec: '雅川青 512GB', price: 6999.00, quantity: 1 },
      { name: '小米14 Ultra', spec: '钛金属黑 1TB', price: 6499.00, quantity: 1 }
    ]
  },
  {
    id: 'CART002',
    user: {
      id: 'u002',
      nickname: '李小红',
      avatar: 'https://via.placeholder.com/40'
    },
    itemCount: 2,
    totalPrice: 1299.80,
    createTime: '2024-01-15 09:15:00',
    updateTime: '2024-01-15 13:45:00',
    status: 'active',
    items: [
      { name: '小米手环8', spec: '标准版', price: 299.00, quantity: 2 },
      { name: '华为耳机', spec: 'FreeBuds Pro 2', price: 701.80, quantity: 1 }
    ]
  },
  {
    id: 'CART003',
    user: {
      id: 'u003',
      nickname: '王大力',
      avatar: 'https://via.placeholder.com/40'
    },
    itemCount: 5,
    totalPrice: 856.50,
    createTime: '2024-01-14 16:20:00',
    updateTime: '2024-01-15 11:30:00',
    status: 'abandoned',
    items: [
      { name: '手机壳', spec: 'iPhone 15系列', price: 39.90, quantity: 2 },
      { name: '数据线', spec: 'Type-C 快充', price: 29.90, quantity: 3 }
    ]
  }
])

// 方法定义
const getStatusType = (status) => {
  const types = {
    active: 'success',
    abandoned: 'warning',
    checkout: 'info'
  }
  return types[status] || 'info'
}

const getStatusLabel = (status) => {
  const labels = {
    active: '活跃',
    abandoned: '已放弃',
    checkout: '已结算'
  }
  return labels[status] || status
}

const handleRefresh = () => {
  loading.value = true
  setTimeout(() => {
    loading.value = false
    ElMessage.success('数据已刷新')
  }, 1000)
}

const handleExport = () => {
  ElMessage.success('导出功能开发中...')
}

const handleViewCart = (cart) => {
  currentCart.value = cart
  showCartDetail.value = true
}

const handleSizeChange = (size) => {
  pagination.size = size
  loadCartData()
}

const handleCurrentChange = (page) => {
  pagination.page = page
  loadCartData()
}

const loadCartData = () => {
  loading.value = true
  setTimeout(() => {
    pagination.total = cartData.value.length
    loading.value = false
  }, 500)
}

// 初始化图表
const initCharts = () => {
  nextTick(() => {
    // 这里可以集成 ECharts 或其他图表库
    // 模拟图表初始化
    console.log('Charts initialized')
  })
}

// 生命周期
onMounted(() => {
  loadCartData()
  initCharts()
})
</script>

<style scoped>
.cart-analytics {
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
  color: #606266;
}

.stats-cards {
  margin-bottom: 20px;
}

.stat-item {
  display: flex;
  align-items: center;
  padding: 20px;
}

.stat-icon {
  font-size: 32px;
  margin-right: 16px;
}

.stat-content {
  flex: 1;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
  line-height: 1;
}

.stat-label {
  font-size: 14px;
  color: #909399;
  margin-top: 4px;
}

.chart-card {
  margin-bottom: 20px;
}

.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.chart-header h3 {
  margin: 0;
  font-size: 16px;
  color: #303133;
}

.chart-container {
  position: relative;
}

/* 行为分析样式 */
.retention-stats,
.quantity-stats {
  padding: 16px 0;
}

.retention-item,
.quantity-item {
  display: flex;
  align-items: center;
  margin-bottom: 16px;
}

.retention-item:last-child,
.quantity-item:last-child {
  margin-bottom: 0;
}

.retention-item .label,
.quantity-item .label {
  width: 80px;
  font-size: 12px;
  color: #606266;
}

.progress-bar,
.quantity-bar {
  flex: 1;
  height: 8px;
  background: #f0f0f0;
  border-radius: 4px;
  margin: 0 12px;
  overflow: hidden;
}

.progress,
.bar {
  height: 100%;
  background: #409eff;
  transition: width 0.3s ease;
}

.retention-item .value,
.quantity-item .value {
  width: 40px;
  text-align: right;
  font-size: 12px;
  font-weight: 500;
  color: #303133;
}

/* 价格区间分析 */
.price-stats {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  padding: 16px 0;
}

.price-item {
  text-align: center;
}

.price-item .label {
  display: block;
  font-size: 12px;
  color: #606266;
  margin-bottom: 8px;
}

.price-circle {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto;
  font-size: 12px;
  font-weight: 500;
  color: #303133;
}

.table-card {
  margin-bottom: 20px;
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.table-header h3 {
  margin: 0;
  font-size: 16px;
  color: #303133;
}

.user-info {
  display: flex;
  align-items: center;
}

.user-details {
  margin-left: 12px;
}

.user-name {
  font-weight: 500;
  color: #303133;
}

.user-id {
  font-size: 12px;
  color: #909399;
}

.price {
  color: #f56c6c;
  font-weight: 500;
}

.pagination-wrapper {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}

/* 前台预览样式 */
.frontend-preview {
  display: flex;
  justify-content: center;
}

.phone-frame {
  width: 320px;
  height: 568px;
  background: #000;
  border-radius: 20px;
  padding: 8px;
  box-shadow: 0 0 20px rgba(0, 0, 0, 0.3);
  position: relative;
}

.phone-header {
  background: #fff;
  border-radius: 12px 12px 0 0;
  padding: 8px 16px;
}

.status-bar {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  font-weight: 500;
  margin-bottom: 8px;
}

.nav-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 16px;
  font-weight: 500;
}

.phone-content {
  background: #f5f5f5;
  height: calc(100% - 120px);
  overflow-y: auto;
  padding: 16px;
}

.cart-items {
  background: white;
  border-radius: 8px;
  overflow: hidden;
}

.cart-item {
  display: flex;
  align-items: center;
  padding: 16px;
  border-bottom: 1px solid #f0f0f0;
}

.cart-item:last-child {
  border-bottom: none;
}

.item-checkbox {
  margin-right: 12px;
  font-size: 18px;
}

.item-image {
  width: 60px;
  height: 60px;
  margin-right: 12px;
}

.item-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 4px;
}

.item-info {
  flex: 1;
  margin-right: 12px;
}

.item-title {
  font-size: 14px;
  font-weight: 500;
  color: #333;
  margin-bottom: 4px;
}

.item-spec {
  font-size: 12px;
  color: #999;
  margin-bottom: 4px;
}

.item-price {
  font-size: 14px;
  color: #f56c6c;
  font-weight: 500;
}

.item-quantity {
  display: flex;
  align-items: center;
}

.qty-btn {
  width: 24px;
  height: 24px;
  border: 1px solid #ddd;
  background: white;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
}

.qty-num {
  margin: 0 8px;
  font-size: 14px;
  min-width: 20px;
  text-align: center;
}

.recommend-section {
  background: white;
  border-radius: 8px;
  padding: 16px;
  margin-top: 16px;
}

.recommend-title {
  font-size: 14px;
  font-weight: 500;
  margin-bottom: 12px;
}

.recommend-items {
  display: flex;
  gap: 12px;
}

.recommend-item {
  flex: 1;
  text-align: center;
  position: relative;
}

.recommend-item img {
  width: 80px;
  height: 80px;
  object-fit: cover;
  border-radius: 4px;
  margin-bottom: 8px;
}

.recommend-name {
  font-size: 12px;
  color: #333;
  margin-bottom: 4px;
}

.recommend-price {
  font-size: 12px;
  color: #f56c6c;
  font-weight: 500;
}

.add-cart-btn {
  position: absolute;
  top: -8px;
  right: -8px;
  width: 20px;
  height: 20px;
  background: #409eff;
  color: white;
  border: none;
  border-radius: 50%;
  font-size: 12px;
}

.cart-footer {
  position: absolute;
  bottom: 8px;
  left: 8px;
  right: 8px;
  height: 52px;
  background: white;
  border-radius: 0 0 12px 12px;
  display: flex;
  align-items: center;
  padding: 0 16px;
  border-top: 1px solid #eee;
}

.footer-select {
  flex: 1;
}

.select-all {
  font-size: 14px;
}

.footer-total {
  display: flex;
  align-items: center;
  gap: 12px;
}

.total-text {
  font-size: 14px;
}

.total-price {
  color: #f56c6c;
  font-weight: 500;
}

.checkout-btn {
  background: #409eff;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 16px;
  font-size: 14px;
}

.cart-detail {
  margin: 20px 0;
}
</style>