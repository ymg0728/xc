<template>
  <div class="article-management">
    <!-- 页面头部 -->
    <div class="page-header">
      <h1>文章管理</h1>
      <p class="page-description">管理网站文章内容、发布状态和SEO设置</p>
    </div>

    <!-- 统计卡片 -->
    <div class="stats-cards">
      <div class="stats-card">
        <div class="stats-icon">📝</div>
        <div class="stats-content">
          <h3>总文章数</h3>
          <p class="stats-number">{{ stats.totalArticles }}</p>
          <span class="stats-trend positive">+{{ stats.articlesGrowth }}篇</span>
        </div>
      </div>
      <div class="stats-card">
        <div class="stats-icon">✅</div>
        <div class="stats-content">
          <h3>已发布</h3>
          <p class="stats-number">{{ stats.publishedArticles }}</p>
          <span class="stats-trend positive">{{ stats.publishedRate }}%</span>
        </div>
      </div>
      <div class="stats-card">
        <div class="stats-icon">📄</div>
        <div class="stats-content">
          <h3>草稿</h3>
          <p class="stats-number">{{ stats.draftArticles }}</p>
          <span class="stats-trend neutral">待发布</span>
        </div>
      </div>
      <div class="stats-card">
        <div class="stats-icon">📊</div>
        <div class="stats-content">
          <h3>总阅读量</h3>
          <p class="stats-number">{{ stats.totalViews }}</p>
          <span class="stats-trend positive">+{{ stats.viewsGrowth }}%</span>
        </div>
      </div>
    </div>

    <!-- 功能区域 -->
    <div class="content-area">
      <div class="management-section">
        <h2>📚 文章管理工具</h2>
        <div class="feature-grid">
          <div class="feature-card">
            <h3>文章编辑器</h3>
            <p>富文本编辑器，支持Markdown语法</p>
          </div>
          <div class="feature-card">
            <h3>分类管理</h3>
            <p>文章分类和标签体系管理</p>
          </div>
          <div class="feature-card">
            <h3>SEO优化</h3>
            <p>元标题、描述和关键词设置</p>
          </div>
          <div class="feature-card">
            <h3>发布管理</h3>
            <p>定时发布和状态控制</p>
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
  totalArticles: 156,
  articlesGrowth: 12,
  publishedArticles: 134,
  publishedRate: 85.9,
  draftArticles: 22,
  totalViews: 45678,
  viewsGrowth: 23.4
})
</script>

<style scoped>
.article-management {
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