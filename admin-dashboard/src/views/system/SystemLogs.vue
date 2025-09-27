<template>
  <div class="system-logs">
    <!-- 页面头部 -->
    <div class="page-header">
      <h1>系统日志</h1>
      <p class="page-description">查看系统运行日志、错误记录和用户操作日志</p>
    </div>

    <!-- 统计卡片 -->
    <div class="stats-cards">
      <div class="stats-card">
        <div class="stats-icon">📋</div>
        <div class="stats-content">
          <h3>总日志数</h3>
          <p class="stats-number">{{ stats.totalLogs }}</p>
          <span class="stats-trend positive">+{{ stats.logsGrowth }}条</span>
        </div>
      </div>
      <div class="stats-card">
        <div class="stats-icon">❌</div>
        <div class="stats-content">
          <h3>错误日志</h3>
          <p class="stats-number">{{ stats.errorLogs }}</p>
          <span class="stats-trend negative">需关注</span>
        </div>
      </div>
      <div class="stats-card">
        <div class="stats-icon">⚠️</div>
        <div class="stats-content">
          <h3>警告日志</h3>
          <p class="stats-number">{{ stats.warningLogs }}</p>
          <span class="stats-trend neutral">待处理</span>
        </div>
      </div>
      <div class="stats-card">
        <div class="stats-icon">📊</div>
        <div class="stats-content">
          <h3>今日日志</h3>
          <p class="stats-number">{{ stats.todayLogs }}</p>
          <span class="stats-trend positive">活跃</span>
        </div>
      </div>
    </div>

    <!-- 功能区域 -->
    <div class="content-area">
      <div class="logs-section">
        <h2>📝 日志管理工具</h2>
        <div class="feature-grid">
          <div class="feature-card">
            <h3>日志查看</h3>
            <p>实时查看和检索系统日志</p>
          </div>
          <div class="feature-card">
            <h3>日志分析</h3>
            <p>日志统计和趋势分析</p>
          </div>
          <div class="feature-card">
            <h3>错误监控</h3>
            <p>错误日志报警和通知</p>
          </div>
          <div class="feature-card">
            <h3>日志清理</h3>
            <p>定期清理和归档历史日志</p>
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
  totalLogs: 45678,
  logsGrowth: 1234,
  errorLogs: 89,
  warningLogs: 234,
  todayLogs: 567
})
</script>

<style scoped>
.system-logs {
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

.stats-trend.neutral {
  color: #1890ff;
  background: #e6f7ff;
}

.content-area {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  padding: 24px;
}

.logs-section h2 {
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