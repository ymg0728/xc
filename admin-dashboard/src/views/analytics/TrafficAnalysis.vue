<template>
  <div class="traffic-analysis">
    <!-- 页面头部 -->
    <div class="page-header">
      <h1>流量分析</h1>
      <p class="page-description">监控网站访问量、用户来源和页面浏览数据</p>
    </div>

    <!-- 统计卡片 -->
    <div class="stats-cards">
      <div class="stats-card">
        <div class="stats-icon">👥</div>
        <div class="stats-content">
          <h3>总访问量</h3>
          <p class="stats-number">{{ stats.totalVisits }}</p>
          <span class="stats-trend positive">+{{ stats.visitsGrowth }}%</span>
        </div>
      </div>
      <div class="stats-card">
        <div class="stats-icon">🌟</div>
        <div class="stats-content">
          <h3>独立访客</h3>
          <p class="stats-number">{{ stats.uniqueVisitors }}</p>
          <span class="stats-trend positive">+{{ stats.visitorsGrowth }}%</span>
        </div>
      </div>
      <div class="stats-card">
        <div class="stats-icon">📄</div>
        <div class="stats-content">
          <h3>页面浏览量</h3>
          <p class="stats-number">{{ stats.pageViews }}</p>
          <span class="stats-trend positive">+{{ stats.pageViewsGrowth }}%</span>
        </div>
      </div>
      <div class="stats-card">
        <div class="stats-icon">⏱️</div>
        <div class="stats-content">
          <h3>平均停留时间</h3>
          <p class="stats-number">{{ stats.avgDuration }}分钟</p>
          <span class="stats-trend positive">+{{ stats.durationGrowth }}%</span>
        </div>
      </div>
    </div>

    <!-- 功能区域 -->
    <div class="content-area">
      <div class="analysis-section">
        <h2>📊 流量分析工具</h2>
        <div class="feature-grid">
          <div class="feature-card">
            <h3>实时流量</h3>
            <p>监控当前在线用户和实时访问数据</p>
          </div>
          <div class="feature-card">
            <h3>来源分析</h3>
            <p>分析流量来源渠道和转化效果</p>
          </div>
          <div class="feature-card">
            <h3>地域分布</h3>
            <p>查看访客地理位置分布情况</p>
          </div>
          <div class="feature-card">
            <h3>设备分析</h3>
            <p>统计访问设备类型和操作系统</p>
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
  totalVisits: 45672,
  visitsGrowth: 18.5,
  uniqueVisitors: 28431,
  visitorsGrowth: 22.3,
  pageViews: 98745,
  pageViewsGrowth: 15.8,
  avgDuration: 4.2,
  durationGrowth: 12.1
})
</script>

<style scoped>
.traffic-analysis {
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