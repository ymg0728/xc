<template>
  <div class="data-backup">
    <!-- 页面头部 -->
    <div class="page-header">
      <h1>数据备份</h1>
      <p class="page-description">管理数据库备份、文件备份和恢复策略</p>
    </div>

    <!-- 统计卡片 -->
    <div class="stats-cards">
      <div class="stats-card">
        <div class="stats-icon">💾</div>
        <div class="stats-content">
          <h3>备份总数</h3>
          <p class="stats-number">{{ stats.totalBackups }}</p>
          <span class="stats-trend positive">+{{ stats.backupsGrowth }}个</span>
        </div>
      </div>
      <div class="stats-card">
        <div class="stats-icon">✅</div>
        <div class="stats-content">
          <h3>最近备份</h3>
          <p class="stats-number">{{ stats.lastBackup }}小时前</p>
          <span class="stats-trend positive">成功</span>
        </div>
      </div>
      <div class="stats-card">
        <div class="stats-icon">📦</div>
        <div class="stats-content">
          <h3>备份大小</h3>
          <p class="stats-number">{{ stats.backupSize }}GB</p>
          <span class="stats-trend neutral">总容量</span>
        </div>
      </div>
      <div class="stats-card">
        <div class="stats-icon">🔄</div>
        <div class="stats-content">
          <h3>自动备份</h3>
          <p class="stats-number">已开启</p>
          <span class="stats-trend positive">每日{{ stats.autoBackupTime }}点</span>
        </div>
      </div>
    </div>

    <!-- 功能区域 -->
    <div class="content-area">
      <div class="backup-section">
        <h2>💿 数据备份工具</h2>
        <div class="feature-grid">
          <div class="feature-card">
            <h3>手动备份</h3>
            <p>立即创建数据库和文件备份</p>
          </div>
          <div class="feature-card">
            <h3>自动备份</h3>
            <p>设置定时备份策略和频率</p>
          </div>
          <div class="feature-card">
            <h3>备份恢复</h3>
            <p>从备份文件恢复数据</p>
          </div>
          <div class="feature-card">
            <h3>远程存储</h3>
            <p>备份到云存储和外部服务器</p>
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
  totalBackups: 156,
  backupsGrowth: 8,
  lastBackup: 2,
  backupSize: 24.8,
  autoBackupTime: 2
})
</script>

<style scoped>
.data-backup {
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

.backup-section h2 {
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