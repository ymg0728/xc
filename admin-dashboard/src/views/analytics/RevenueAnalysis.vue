<template>
  <div class="revenue-analysis">
    <!-- 页面头部 -->
    <div class="page-header">
      <h1>收入分析</h1>
      <p class="page-description">分析收入趋势、利润率和财务指标</p>
    </div>

    <!-- 统计卡片 -->
    <div class="stats-cards">
      <div class="stats-card">
        <div class="stats-icon">💰</div>
        <div class="stats-content">
          <h3>总收入</h3>
          <p class="stats-number">¥{{ stats.totalRevenue }}</p>
          <span class="stats-trend positive">+{{ stats.revenueGrowth }}%</span>
        </div>
      </div>
      <div class="stats-card">
        <div class="stats-icon">📈</div>
        <div class="stats-content">
          <h3>月收入</h3>
          <p class="stats-number">¥{{ stats.monthlyRevenue }}</p>
          <span class="stats-trend positive">+{{ stats.monthlyGrowth }}%</span>
        </div>
      </div>
      <div class="stats-card">
        <div class="stats-icon">💹</div>
        <div class="stats-content">
          <h3>利润率</h3>
          <p class="stats-number">{{ stats.profitMargin }}%</p>
          <span class="stats-trend positive">+{{ stats.marginGrowth }}%</span>
        </div>
      </div>
      <div class="stats-card">
        <div class="stats-icon">💸</div>
        <div class="stats-content">
          <h3>平均订单价值</h3>
          <p class="stats-number">¥{{ stats.avgOrderValue }}</p>
          <span class="stats-trend positive">+{{ stats.aovGrowth }}%</span>
        </div>
      </div>
    </div>

    <!-- 功能区域 -->
    <div class="content-area">
      <div class="analysis-section">
        <h2>💹 收入分析工具</h2>
        <div class="feature-grid">
          <div class="feature-card">
            <h3>收入趋势</h3>
            <p>分析收入变化趋势和季节性</p>
          </div>
          <div class="feature-card">
            <h3>产品贡献</h3>
            <p>各产品对总收入的贡献分析</p>
          </div>
          <div class="feature-card">
            <h3>成本分析</h3>
            <p>成本结构和利润优化分析</p>
          </div>
          <div class="feature-card">
            <h3>预测模型</h3>
            <p>基于历史数据的收入预测</p>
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
  totalRevenue: 2456789,
  revenueGrowth: 25.6,
  monthlyRevenue: 234567,
  monthlyGrowth: 18.2,
  profitMargin: 32.4,
  marginGrowth: 3.1,
  avgOrderValue: 456,
  aovGrowth: 12.7
})
</script>

<style scoped>
.revenue-analysis {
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