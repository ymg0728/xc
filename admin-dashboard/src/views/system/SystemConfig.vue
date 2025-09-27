<template>
  <div class="system-config">
    <!-- 页面头部 -->
    <div class="page-header">
      <h1>系统配置</h1>
      <p class="page-description">管理系统基础设置、参数配置和全局选项</p>
    </div>

    <!-- 统计卡片 -->
    <div class="stats-cards">
      <div class="stats-card">
        <div class="stats-icon">⚙️</div>
        <div class="stats-content">
          <h3>配置项目</h3>
          <p class="stats-number">{{ stats.totalConfigs }}</p>
          <span class="stats-trend positive">已配置</span>
        </div>
      </div>
      <div class="stats-card">
        <div class="stats-icon">🔄</div>
        <div class="stats-content">
          <h3>系统状态</h3>
          <p class="stats-number">正常</p>
          <span class="stats-trend positive">运行{{ stats.uptime }}天</span>
        </div>
      </div>
      <div class="stats-card">
        <div class="stats-icon">📊</div>
        <div class="stats-content">
          <h3>内存使用</h3>
          <p class="stats-number">{{ stats.memoryUsage }}%</p>
          <span class="stats-trend neutral">{{ stats.memoryTotal }}GB</span>
        </div>
      </div>
      <div class="stats-card">
        <div class="stats-icon">💾</div>
        <div class="stats-content">
          <h3>存储空间</h3>
          <p class="stats-number">{{ stats.diskUsage }}%</p>
          <span class="stats-trend neutral">{{ stats.diskTotal }}TB</span>
        </div>
      </div>
    </div>

    <!-- 功能区域 -->
    <div class="content-area">
      <div class="config-section">
        <h2>🔧 系统配置工具</h2>
        <div class="feature-grid">
          <div class="feature-card">
            <h3>基础设置</h3>
            <p>网站名称、LOGO和基本信息</p>
          </div>
          <div class="feature-card">
            <h3>邮件配置</h3>
            <p>SMTP服务器和邮件模板设置</p>
          </div>
          <div class="feature-card">
            <h3>缓存设置</h3>
            <p>Redis缓存和页面缓存配置</p>
          </div>
          <div class="feature-card">
            <h3>安全配置</h3>
            <p>防火墙、SSL证书和安全策略</p>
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
  totalConfigs: 68,
  uptime: 127,
  memoryUsage: 78.5,
  memoryTotal: 16,
  diskUsage: 42.3,
  diskTotal: 2
})
</script>

<style scoped>
.system-config {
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

.config-section h2 {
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