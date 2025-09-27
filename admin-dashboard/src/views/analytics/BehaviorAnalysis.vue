<template>
  <div class="behavior-analysis">
    <!-- 页面头部 -->
    <div class="page-header">
      <h1>行为分析</h1>
      <p class="page-description">分析用户行为模式、路径追踪和交互热点</p>
    </div>

    <!-- 统计卡片 -->
    <div class="stats-cards">
      <div class="stats-card">
        <div class="stats-icon">🖱️</div>
        <div class="stats-content">
          <h3>点击次数</h3>
          <p class="stats-number">{{ stats.totalClicks }}</p>
          <span class="stats-trend positive">+{{ stats.clicksGrowth }}%</span>
        </div>
      </div>
      <div class="stats-card">
        <div class="stats-icon">📱</div>
        <div class="stats-content">
          <h3>会话数</h3>
          <p class="stats-number">{{ stats.sessions }}</p>
          <span class="stats-trend positive">+{{ stats.sessionsGrowth }}%</span>
        </div>
      </div>
      <div class="stats-card">
        <div class="stats-icon">🎯</div>
        <div class="stats-content">
          <h3>跳出率</h3>
          <p class="stats-number">{{ stats.bounceRate }}%</p>
          <span class="stats-trend negative">{{ stats.bounceGrowth }}%</span>
        </div>
      </div>
      <div class="stats-card">
        <div class="stats-icon">📊</div>
        <div class="stats-content">
          <h3>页面深度</h3>
          <p class="stats-number">{{ stats.pageDepth }}</p>
          <span class="stats-trend positive">+{{ stats.depthGrowth }}%</span>
        </div>
      </div>
    </div>

    <!-- 功能区域 -->
    <div class="content-area">
      <div class="analysis-section">
        <h2>👁️ 行为分析工具</h2>
        <div class="feature-grid">
          <div class="feature-card">
            <h3>热点图</h3>
            <p>展示页面点击和滚动热点区域</p>
          </div>
          <div class="feature-card">
            <h3>路径分析</h3>
            <p>追踪用户在网站内的浏览路径</p>
          </div>
          <div class="feature-card">
            <h3>用户录屏</h3>
            <p>记录用户真实操作过程</p>
          </div>
          <div class="feature-card">
            <h3>事件追踪</h3>
            <p>监控特定用户交互事件</p>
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
  totalClicks: 156789,
  clicksGrowth: 8.7,
  sessions: 23456,
  sessionsGrowth: 12.4,
  bounceRate: 42.3,
  bounceGrowth: -2.1,
  pageDepth: 3.2,
  depthGrowth: 5.8
})
</script>

<style scoped>
.behavior-analysis {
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