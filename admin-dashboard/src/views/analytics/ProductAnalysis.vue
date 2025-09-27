<template>
  <div class="product-analysis">
    <!-- 页面头部 -->
    <div class="page-header">
      <h1>商品分析</h1>
      <p class="page-description">分析商品销售表现、库存状况和用户偏好数据</p>
    </div>

    <!-- 统计卡片 -->
    <div class="stats-cards">
      <div class="stats-card">
        <div class="stats-icon">📊</div>
        <div class="stats-content">
          <h3>商品总数</h3>
          <p class="stats-number">{{ stats.totalProducts }}</p>
          <span class="stats-trend positive">+{{ stats.productGrowth }}%</span>
        </div>
      </div>
      <div class="stats-card">
        <div class="stats-icon">🏆</div>
        <div class="stats-content">
          <h3>热销商品</h3>
          <p class="stats-number">{{ stats.hotProducts }}</p>
          <span class="stats-trend positive">+{{ stats.hotGrowth }}%</span>
        </div>
      </div>
      <div class="stats-card">
        <div class="stats-icon">⚠️</div>
        <div class="stats-content">
          <h3>库存预警</h3>
          <p class="stats-number">{{ stats.lowStockProducts }}</p>
          <span class="stats-trend negative">需要补货</span>
        </div>
      </div>
      <div class="stats-card">
        <div class="stats-icon">💰</div>
        <div class="stats-content">
          <h3>平均客单价</h3>
          <p class="stats-number">¥{{ stats.avgOrderValue }}</p>
          <span class="stats-trend positive">+{{ stats.valueGrowth }}%</span>
        </div>
      </div>
    </div>

    <!-- 功能区域 -->
    <div class="content-area">
      <div class="analysis-section">
        <h2>📈 商品分析工具</h2>
        <div class="feature-grid">
          <div class="feature-card">
            <h3>销量分析</h3>
            <p>分析商品销售趋势和季节性变化</p>
          </div>
          <div class="feature-card">
            <h3>库存分析</h3>
            <p>监控库存周转率和预警管理</p>
          </div>
          <div class="feature-card">
            <h3>用户偏好</h3>
            <p>分析用户购买行为和偏好数据</p>
          </div>
          <div class="feature-card">
            <h3>竞品对比</h3>
            <p>对比同类商品的市场表现</p>
          </div>
        </div>
        <div class="development-notice">
          <p>🚧 功能开发中，敬请期待...</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'

// 页面数据
const stats = reactive({
  totalProducts: 1256,
  productGrowth: 12.5,
  hotProducts: 89,
  hotGrowth: 8.3,
  lowStockProducts: 23,
  avgOrderValue: 298,
  valueGrowth: 15.7
})
</script>

<style scoped>
.product-analysis {
  padding: 20px;
}

.page-header {
  margin-bottom: 30px;
}

.page-header h1 {
  font-size: 28px;
  color: #333;
  margin-bottom: 8px;
}

.page-description {
  color: #666;
  font-size: 14px;
}

.stats-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.stats-card {
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  display: flex;
  align-items: center;
  gap: 15px;
}

.stats-icon {
  font-size: 32px;
  width: 60px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f5f5f5;
  border-radius: 50%;
}

.stats-content h3 {
  font-size: 14px;
  color: #666;
  margin-bottom: 5px;
}

.stats-number {
  font-size: 24px;
  font-weight: bold;
  color: #333;
  margin-bottom: 5px;
}

.stats-trend {
  font-size: 12px;
  padding: 2px 6px;
  border-radius: 4px;
}

.stats-trend.positive {
  color: #52c41a;
  background: #f6ffed;
}

.stats-trend.negative {
  color: #ff4d4f;
  background: #fff2f0;
}

.content-area {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  padding: 24px;
}

.analysis-section h2 {
  font-size: 20px;
  color: #333;
  margin-bottom: 20px;
}

.feature-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  margin-bottom: 30px;
}

.feature-card {
  padding: 16px;
  border: 2px dashed #d9d9d9;
  border-radius: 6px;
  text-align: center;
}

.feature-card h3 {
  font-size: 16px;
  color: #333;
  margin-bottom: 8px;
}

.feature-card p {
  font-size: 14px;
  color: #666;
}

.development-notice {
  text-align: center;
  padding: 20px;
  background: #f0f2f5;
  border-radius: 6px;
}

.development-notice p {
  color: #666;
  font-size: 16px;
  margin: 0;
}
</style>