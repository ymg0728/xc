<template>
  <div class="conversion-analysis">
    <!-- 页面头部 -->
    <div class="page-header">
      <h1>转化分析</h1>
      <p class="page-description">分析用户转化漏斗、购买流程和关键转化指标</p>
    </div>

    <!-- 统计卡片 -->
    <div class="stats-cards">
      <div class="stats-card">
        <div class="stats-icon">🎯</div>
        <div class="stats-content">
          <h3>总转化率</h3>
          <p class="stats-number">{{ stats.conversionRate }}%</p>
          <span class="stats-trend positive">+{{ stats.conversionGrowth }}%</span>
        </div>
      </div>
      <div class="stats-card">
        <div class="stats-icon">🛒</div>
        <div class="stats-content">
          <h3>购物车转化</h3>
          <p class="stats-number">{{ stats.cartConversion }}%</p>
          <span class="stats-trend positive">+{{ stats.cartGrowth }}%</span>
        </div>
      </div>
      <div class="stats-card">
        <div class="stats-icon">💳</div>
        <div class="stats-content">
          <h3>支付转化</h3>
          <p class="stats-number">{{ stats.paymentConversion }}%</p>
          <span class="stats-trend negative">{{ stats.paymentGrowth }}%</span>
        </div>
      </div>
      <div class="stats-card">
        <div class="stats-icon">🔄</div>
        <div class="stats-content">
          <h3>复购率</h3>
          <p class="stats-number">{{ stats.repeatPurchase }}%</p>
          <span class="stats-trend positive">+{{ stats.repeatGrowth }}%</span>
        </div>
      </div>
    </div>

    <!-- 功能区域 -->
    <div class="content-area">
      <div class="analysis-section">
        <h2>🔄 转化分析工具</h2>
        <div class="feature-grid">
          <div class="feature-card">
            <h3>转化漏斗</h3>
            <p>分析用户从访问到购买的转化路径</p>
          </div>
          <div class="feature-card">
            <h3>流失分析</h3>
            <p>识别用户流失节点和优化机会</p>
          </div>
          <div class="feature-card">
            <h3>A/B测试</h3>
            <p>对比不同版本的转化效果</p>
          </div>
          <div class="feature-card">
            <h3>目标追踪</h3>
            <p>设置和监控关键转化目标</p>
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
  conversionRate: 3.8,
  conversionGrowth: 0.5,
  cartConversion: 15.2,
  cartGrowth: 2.1,
  paymentConversion: 78.9,
  paymentGrowth: -1.2,
  repeatPurchase: 28.6,
  repeatGrowth: 4.3
})
</script>

<style scoped>
.conversion-analysis {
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