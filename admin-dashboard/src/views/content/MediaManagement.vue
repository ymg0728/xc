<template>
  <div class="media-management">
    <!-- 页面头部 -->
    <div class="page-header">
      <h1>媒体管理</h1>
      <p class="page-description">管理图片、视频、音频等多媒体文件资源</p>
    </div>

    <!-- 统计卡片 -->
    <div class="stats-cards">
      <div class="stats-card">
        <div class="stats-icon">🖼️</div>
        <div class="stats-content">
          <h3>图片文件</h3>
          <p class="stats-number">{{ stats.totalImages }}</p>
          <span class="stats-trend positive">+{{ stats.imagesGrowth }}个</span>
        </div>
      </div>
      <div class="stats-card">
        <div class="stats-icon">🎥</div>
        <div class="stats-content">
          <h3>视频文件</h3>
          <p class="stats-number">{{ stats.totalVideos }}</p>
          <span class="stats-trend positive">+{{ stats.videosGrowth }}个</span>
        </div>
      </div>
      <div class="stats-card">
        <div class="stats-icon">💾</div>
        <div class="stats-content">
          <h3>存储空间</h3>
          <p class="stats-number">{{ stats.storageUsed }}GB</p>
          <span class="stats-trend neutral">{{ stats.storagePercent }}%</span>
        </div>
      </div>
      <div class="stats-card">
        <div class="stats-icon">⬆️</div>
        <div class="stats-content">
          <h3>本月上传</h3>
          <p class="stats-number">{{ stats.monthlyUploads }}</p>
          <span class="stats-trend positive">+{{ stats.uploadsGrowth }}%</span>
        </div>
      </div>
    </div>

    <!-- 功能区域 -->
    <div class="content-area">
      <div class="management-section">
        <h2>📁 媒体管理工具</h2>
        <div class="feature-grid">
          <div class="feature-card">
            <h3>文件上传</h3>
            <p>批量上传和拖拽上传支持</p>
          </div>
          <div class="feature-card">
            <h3>图片编辑</h3>
            <p>在线图片裁剪和基础编辑</p>
          </div>
          <div class="feature-card">
            <h3>文件夹管理</h3>
            <p>分类整理和标签管理</p>
          </div>
          <div class="feature-card">
            <h3>CDN分发</h3>
            <p>全球加速和缓存优化</p>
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
  totalImages: 2456,
  imagesGrowth: 156,
  totalVideos: 89,
  videosGrowth: 12,
  storageUsed: 245.6,
  storagePercent: 68.2,
  monthlyUploads: 234,
  uploadsGrowth: 28.5
})
</script>

<style scoped>
.media-management {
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

.management-section h2 {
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