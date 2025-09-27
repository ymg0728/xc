<template>
  <div class="product-detail">
    <div class="page-header">
      <div class="header-left">
        <button class="btn-back" @click="goBack">← 返回商品列表</button>
        <h1>商品详情</h1>
      </div>
      <div class="header-actions">
        <button class="btn btn-secondary" @click="editProduct">编辑商品</button>
        <button class="btn btn-primary" @click="showStockModal = true">库存管理</button>
      </div>
    </div>

    <!-- 商品基本信息 -->
    <div class="info-section">
      <div class="product-images">
        <div class="main-image">
          <img :src="product.mainImage" :alt="product.name" />
        </div>
        <div class="thumbnail-list">
          <div
            v-for="(image, index) in product.images"
            :key="index"
            class="thumbnail"
            :class="{ active: currentImageIndex === index }"
            @click="currentImageIndex = index"
          >
            <img :src="image" :alt="`商品图片${index + 1}`" />
          </div>
        </div>
      </div>

      <div class="product-info">
        <div class="info-row">
          <label>商品名称:</label>
          <span>{{ product.name }}</span>
        </div>
        <div class="info-row">
          <label>商品SKU:</label>
          <span>{{ product.sku }}</span>
        </div>
        <div class="info-row">
          <label>商品分类:</label>
          <span>{{ product.category }}</span>
        </div>
        <div class="info-row">
          <label>商品价格:</label>
          <span class="price">¥{{ product.price }}</span>
        </div>
        <div class="info-row">
          <label>市场价:</label>
          <span class="market-price">¥{{ product.marketPrice }}</span>
        </div>
        <div class="info-row">
          <label>库存数量:</label>
          <span :class="stockClass">{{ product.stock }}</span>
        </div>
        <div class="info-row">
          <label>商品状态:</label>
          <span :class="statusClass">{{ statusText }}</span>
        </div>
        <div class="info-row">
          <label>累计销量:</label>
          <span>{{ product.salesCount }}</span>
        </div>
        <div class="info-row">
          <label>创建时间:</label>
          <span>{{ product.createTime }}</span>
        </div>
        <div class="info-row">
          <label>更新时间:</label>
          <span>{{ product.updateTime }}</span>
        </div>
      </div>
    </div>

    <!-- 商品描述 -->
    <div class="description-section">
      <h3>商品描述</h3>
      <div class="description-content" v-html="product.description"></div>
    </div>

    <!-- 规格参数 -->
    <div class="specs-section">
      <h3>规格参数</h3>
      <div class="specs-table">
        <div v-for="(spec, index) in product.specifications" :key="index" class="spec-row">
          <div class="spec-name">{{ spec.name }}</div>
          <div class="spec-value">{{ spec.value }}</div>
        </div>
      </div>
    </div>

    <!-- 销售数据 -->
    <div class="sales-section">
      <h3>销售数据</h3>
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-label">今日销量</div>
          <div class="stat-value">{{ product.todaySales }}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">本周销量</div>
          <div class="stat-value">{{ product.weekSales }}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">本月销量</div>
          <div class="stat-value">{{ product.monthSales }}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">总销售额</div>
          <div class="stat-value">¥{{ product.totalRevenue }}</div>
        </div>
      </div>
    </div>

    <!-- 库存管理弹窗 -->
    <div v-if="showStockModal" class="modal-overlay" @click="showStockModal = false">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>库存管理</h3>
          <button class="modal-close" @click="showStockModal = false">×</button>
        </div>
        <div class="modal-body">
          <div class="form-row">
            <label>当前库存:</label>
            <span>{{ product.stock }}</span>
          </div>
          <div class="form-row">
            <label>调整类型:</label>
            <select v-model="stockOperation" class="form-input">
              <option value="add">增加库存</option>
              <option value="reduce">减少库存</option>
              <option value="set">设置库存</option>
            </select>
          </div>
          <div class="form-row">
            <label>调整数量:</label>
            <input
              type="number"
              v-model="stockAmount"
              :placeholder="stockOperation === 'set' ? '设置为' : '调整数量'"
              class="form-input"
            >
          </div>
          <div class="form-row">
            <label>备注:</label>
            <textarea v-model="stockRemark" placeholder="库存调整原因" class="form-textarea" rows="3"></textarea>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" @click="showStockModal = false">取消</button>
          <button class="btn btn-primary" @click="updateStock">确认调整</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()

// 数据
const product = ref({
  id: 1,
  name: 'Apple iPhone 15 Pro',
  sku: 'IP15P-256-BK',
  category: '数码电子',
  price: 8999,
  marketPrice: 9999,
  stock: 58,
  status: 'active',
  salesCount: 156,
  createTime: '2024-09-20 10:30:00',
  updateTime: '2024-09-27 14:20:00',
  mainImage: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400"><rect width="400" height="400" fill="%23f0f0f0"/><text x="200" y="200" text-anchor="middle" dy=".3em" font-size="24" fill="%23999">商品主图</text></svg>',
  images: [
    'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><rect width="100" height="100" fill="%23f0f0f0"/><text x="50" y="50" text-anchor="middle" dy=".3em" font-size="12" fill="%23999">图1</text></svg>',
    'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><rect width="100" height="100" fill="%23e3f2fd"/><text x="50" y="50" text-anchor="middle" dy=".3em" font-size="12" fill="%232196f3">图2</text></svg>',
    'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><rect width="100" height="100" fill="%23f3e5f5"/><text x="50" y="50" text-anchor="middle" dy=".3em" font-size="12" fill="%239c27b0">图3</text></svg>'
  ],
  description: '<p>Apple iPhone 15 Pro 采用钛金属设计，配备A17 Pro芯片，支持4800万像素主摄像头。</p><p>主要特点：</p><ul><li>钛金属机身，更轻更坚固</li><li>A17 Pro芯片，性能提升显著</li><li>4800万像素主摄像头</li><li>支持5G网络</li></ul>',
  specifications: [
    { name: '屏幕尺寸', value: '6.1英寸' },
    { name: '分辨率', value: '2556×1179' },
    { name: '处理器', value: 'A17 Pro' },
    { name: '存储容量', value: '256GB' },
    { name: '后置摄像头', value: '4800万像素' },
    { name: '电池容量', value: '3274mAh' },
    { name: '操作系统', value: 'iOS 17' }
  ],
  todaySales: 12,
  weekSales: 45,
  monthSales: 156,
  totalRevenue: 1403844
})

const currentImageIndex = ref(0)
const showStockModal = ref(false)
const stockOperation = ref('add')
const stockAmount = ref('')
const stockRemark = ref('')

// 计算属性
const stockClass = computed(() => {
  if (product.value.stock <= 10) return 'stock-low'
  if (product.value.stock <= 50) return 'stock-medium'
  return 'stock-high'
})

const statusClass = computed(() => {
  return product.value.status === 'active' ? 'status-active' : 'status-inactive'
})

const statusText = computed(() => {
  return product.value.status === 'active' ? '在售' : '下架'
})

// 方法
const goBack = () => {
  router.push('/admin/products/list')
}

const editProduct = () => {
  router.push(`/admin/products/edit/${product.value.id}`)
}

const updateStock = () => {
  if (!stockAmount.value) {
    alert('请输入调整数量')
    return
  }

  let newStock = product.value.stock
  const amount = parseInt(stockAmount.value)

  switch (stockOperation.value) {
    case 'add':
      newStock += amount
      break
    case 'reduce':
      newStock = Math.max(0, newStock - amount)
      break
    case 'set':
      newStock = Math.max(0, amount)
      break
  }

  product.value.stock = newStock
  showStockModal.value = false
  stockAmount.value = ''
  stockRemark.value = ''

  alert('库存调整成功')
}

onMounted(() => {
  console.log('✅ 商品详情页面已加载')
  // 这里可以根据路由参数加载真实商品数据
  // const productId = route.params.id
  // loadProductDetail(productId)
})
</script>

<style scoped>
.product-detail {
  background: white;
  border-radius: 8px;
  overflow: hidden;
}

.page-header {
  padding: 24px;
  border-bottom: 1px solid #eee;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.btn-back {
  background: none;
  border: none;
  color: #3498db;
  cursor: pointer;
  font-size: 14px;
  padding: 8px 12px;
  border-radius: 4px;
  transition: all 0.2s;
}

.btn-back:hover {
  background: #ecf0f1;
}

.header-left h1 {
  margin: 0;
  font-size: 24px;
  color: #2c3e50;
}

.header-actions {
  display: flex;
  gap: 12px;
}

.info-section {
  padding: 24px;
  display: grid;
  grid-template-columns: 400px 1fr;
  gap: 32px;
  border-bottom: 1px solid #eee;
}

.product-images {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.main-image {
  width: 400px;
  height: 400px;
  border: 1px solid #eee;
  border-radius: 8px;
  overflow: hidden;
}

.main-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.thumbnail-list {
  display: flex;
  gap: 8px;
}

.thumbnail {
  width: 60px;
  height: 60px;
  border: 2px solid #eee;
  border-radius: 4px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.2s;
}

.thumbnail.active {
  border-color: #3498db;
}

.thumbnail img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.product-info {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.info-row {
  display: flex;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #f8f9fa;
}

.info-row label {
  width: 120px;
  font-weight: 500;
  color: #666;
}

.info-row span {
  flex: 1;
  color: #2c3e50;
}

.price {
  color: #e74c3c;
  font-weight: bold;
  font-size: 18px;
}

.market-price {
  color: #999;
  text-decoration: line-through;
}

.stock-high { color: #27ae60; }
.stock-medium { color: #f39c12; }
.stock-low { color: #e74c3c; }

.status-active { color: #27ae60; }
.status-inactive { color: #e74c3c; }

.description-section,
.specs-section,
.sales-section {
  padding: 24px;
  border-bottom: 1px solid #eee;
}

.description-section h3,
.specs-section h3,
.sales-section h3 {
  margin: 0 0 16px 0;
  color: #2c3e50;
}

.description-content {
  line-height: 1.6;
  color: #555;
}

.specs-table {
  display: grid;
  grid-template-columns: 1fr 2fr;
  gap: 1px;
  background: #eee;
  border-radius: 4px;
  overflow: hidden;
}

.spec-row {
  display: contents;
}

.spec-name,
.spec-value {
  background: white;
  padding: 12px 16px;
}

.spec-name {
  font-weight: 500;
  color: #666;
}

.spec-value {
  color: #2c3e50;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
}

.stat-card {
  background: #f8f9fa;
  padding: 20px;
  border-radius: 8px;
  text-align: center;
}

.stat-label {
  font-size: 14px;
  color: #666;
  margin-bottom: 8px;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #2c3e50;
}

.btn {
  padding: 8px 16px;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  border: none;
  transition: all 0.2s;
}

.btn-primary {
  background: #3498db;
  color: white;
}

.btn-primary:hover {
  background: #2980b9;
}

.btn-secondary {
  background: #ecf0f1;
  color: #2c3e50;
}

.btn-secondary:hover {
  background: #d5dbdb;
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
}

.modal-content {
  background: white;
  border-radius: 8px;
  width: 500px;
  max-height: 80vh;
  overflow-y: auto;
}

.modal-header {
  padding: 20px;
  border-bottom: 1px solid #eee;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.modal-header h3 {
  margin: 0;
  color: #2c3e50;
}

.modal-close {
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: #999;
}

.modal-body {
  padding: 20px;
}

.modal-footer {
  padding: 20px;
  border-top: 1px solid #eee;
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

.form-row {
  margin-bottom: 16px;
}

.form-row label {
  display: block;
  margin-bottom: 4px;
  font-weight: 500;
  color: #2c3e50;
}

.form-input,
.form-textarea {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
}

.form-input:focus,
.form-textarea:focus {
  outline: none;
  border-color: #3498db;
}

@media (max-width: 768px) {
  .info-section {
    grid-template-columns: 1fr;
    gap: 24px;
  }

  .product-images {
    align-items: center;
  }

  .main-image {
    width: 100%;
    max-width: 400px;
  }

  .stats-grid {
    grid-template-columns: 1fr 1fr;
  }
}
</style>