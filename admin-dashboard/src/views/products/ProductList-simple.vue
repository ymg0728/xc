<template>
  <div class="product-management">
    <div class="page-header">
      <h1>🛍️ 商品管理系统</h1>
      <p>完整的商品管理功能，包括商品列表、库存、规格、分类等</p>
    </div>

    <div class="stats-section">
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-icon">📦</div>
          <div class="stat-content">
            <div class="stat-value">128</div>
            <div class="stat-label">商品总数</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">✅</div>
          <div class="stat-content">
            <div class="stat-value">105</div>
            <div class="stat-label">在售商品</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">⚠️</div>
          <div class="stat-content">
            <div class="stat-value">8</div>
            <div class="stat-label">库存不足</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">🔄</div>
          <div class="stat-content">
            <div class="stat-value">15</div>
            <div class="stat-label">待审核</div>
          </div>
        </div>
      </div>
    </div>

    <div class="action-bar">
      <div class="search-area">
        <input type="text" placeholder="搜索商品名称、SKU..." class="search-input">
        <select class="filter-select">
          <option value="">全部分类</option>
          <option value="1">服装</option>
          <option value="2">数码</option>
          <option value="3">家居</option>
        </select>
        <select class="filter-select">
          <option value="">全部状态</option>
          <option value="on_sale">在售</option>
          <option value="off_sale">下架</option>
          <option value="pending">待审核</option>
        </select>
      </div>
      <div class="action-buttons">
        <button class="btn btn-primary" @click="goToAddProduct">+ 添加商品</button>
        <button class="btn btn-secondary">批量操作</button>
        <button class="btn btn-secondary">导入/导出</button>
      </div>
    </div>

    <div class="table-container">
      <table class="product-table">
        <thead>
          <tr>
            <th><input type="checkbox"></th>
            <th>商品信息</th>
            <th>SKU</th>
            <th>分类</th>
            <th>价格</th>
            <th>库存</th>
            <th>状态</th>
            <th>销量</th>
            <th>创建时间</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="product in products" :key="product.id">
            <td><input type="checkbox"></td>
            <td>
              <div class="product-info" @click="goToProductDetail(product.id)" style="cursor: pointer;">
                <img src="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='50' height='50'><rect width='50' height='50' fill='%23f0f0f0'/><text x='25' y='25' text-anchor='middle' dy='.3em' font-size='12' fill='%23999'>图片</text></svg>" alt="商品图片" class="product-image">
                <div class="product-details">
                  <div class="product-name">{{ product.name }}</div>
                  <div class="product-desc">{{ product.description }}</div>
                </div>
              </div>
            </td>
            <td>{{ product.sku }}</td>
            <td>{{ product.category }}</td>
            <td>¥{{ product.price.toLocaleString() }}</td>
            <td><span :class="product.stock < 10 ? 'stock-low' : 'stock-normal'">{{ product.stock }}</span></td>
            <td><span class="status-badge status-active">在售</span></td>
            <td>{{ product.sales }}</td>
            <td>{{ product.createTime }}</td>
            <td>
              <div class="action-buttons-inline">
                <button class="btn-text" @click="goToEditProduct(product.id)">编辑</button>
                <button class="btn-text" @click="handleStockManagement(product.id)">{{ product.stock < 10 ? '补货' : '库存' }}</button>
                <button class="btn-text" @click="handleProductStatusChange(product.id, 'toggle')">下架</button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="pagination">
      <span>共 128 条记录</span>
      <div class="pagination-controls">
        <button class="page-btn" disabled>上一页</button>
        <span class="page-info">1 / 13</span>
        <button class="page-btn">下一页</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

// 商品数据
const products = ref([
  {
    id: 1,
    name: 'Apple iPhone 15 Pro',
    description: '256GB 深空黑色',
    sku: 'IP15P-256-BK',
    category: '数码电子',
    price: 8999,
    stock: 58,
    status: 'active',
    sales: 156,
    createTime: '2024-09-20'
  },
  {
    id: 2,
    name: 'Nike Air Max 270',
    description: '男士运动鞋 白色 42码',
    sku: 'NK-AM270-WH-42',
    category: '服装鞋帽',
    price: 899,
    stock: 3,
    status: 'active',
    sales: 89,
    createTime: '2024-09-18'
  }
])

// 页面操作
const goToAddProduct = () => {
  router.push('/admin/products/add')
}

const goToProductDetail = (productId) => {
  router.push(`/admin/products/detail/${productId}`)
}

const goToEditProduct = (productId) => {
  router.push(`/admin/products/edit/${productId}`)
}

const handleStockManagement = (productId) => {
  console.log('打开库存管理弹窗，商品ID:', productId)
  // 这里可以实现库存管理的弹窗逻辑
}

const handleProductStatusChange = (productId, action) => {
  console.log(`商品 ${productId} 执行操作: ${action}`)
  // 这里可以实现商品状态变更的逻辑
}

onMounted(() => {
  console.log('✅ 商品管理页面已加载')
})
</script>

<style scoped>
.product-management {
  background: white;
  border-radius: 8px;
  overflow: hidden;
}

.page-header {
  padding: 24px;
  border-bottom: 1px solid #eee;
}

.page-header h1 {
  margin: 0 0 8px 0;
  font-size: 24px;
  color: #2c3e50;
}

.page-header p {
  margin: 0;
  color: #7f8c8d;
  font-size: 14px;
}

.stats-section {
  padding: 24px;
  border-bottom: 1px solid #eee;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
}

.stat-card {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 20px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  gap: 16px;
}

.stat-icon {
  font-size: 32px;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 14px;
  opacity: 0.9;
}

.action-bar {
  padding: 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
  border-bottom: 1px solid #eee;
}

.search-area {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.search-input,
.filter-select {
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
}

.search-input {
  width: 200px;
}

.action-buttons {
  display: flex;
  gap: 8px;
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

.table-container {
  overflow-x: auto;
}

.product-table {
  width: 100%;
  border-collapse: collapse;
}

.product-table th,
.product-table td {
  padding: 12px;
  text-align: left;
  border-bottom: 1px solid #eee;
}

.product-table th {
  background: #f8f9fa;
  font-weight: 600;
  color: #2c3e50;
}

.product-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.product-image {
  width: 50px;
  height: 50px;
  border-radius: 4px;
  object-fit: cover;
}

.product-name {
  font-weight: 500;
  color: #2c3e50;
  margin-bottom: 4px;
}

.product-desc {
  font-size: 12px;
  color: #7f8c8d;
}

.stock-normal {
  color: #27ae60;
  font-weight: 500;
}

.stock-low {
  color: #e74c3c;
  font-weight: 500;
}

.status-badge {
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
}

.status-active {
  background: #d4edda;
  color: #155724;
}

.action-buttons-inline {
  display: flex;
  gap: 8px;
}

.btn-text {
  background: none;
  border: none;
  color: #3498db;
  cursor: pointer;
  font-size: 12px;
  padding: 4px 8px;
}

.btn-text:hover {
  background: #ecf0f1;
  border-radius: 4px;
}

.pagination {
  padding: 16px 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #f8f9fa;
}

.pagination-controls {
  display: flex;
  align-items: center;
  gap: 12px;
}

.page-btn {
  padding: 6px 12px;
  border: 1px solid #ddd;
  background: white;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
}

.page-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.page-info {
  font-size: 14px;
  color: #666;
}

@media (max-width: 768px) {
  .stats-grid {
    grid-template-columns: 1fr 1fr;
  }

  .action-bar {
    flex-direction: column;
    align-items: stretch;
  }

  .search-area {
    flex-direction: column;
  }

  .search-input {
    width: 100%;
  }
}
</style>