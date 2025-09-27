<template>
  <div class="permission-management">
    <!-- 页面头部 -->
    <div class="page-header">
      <h1>权限管理</h1>
      <p class="page-description">管理系统权限点、访问控制和操作授权</p>
    </div>

    <!-- 统计卡片 -->
    <div class="stats-cards">
      <div class="stats-card">
        <div class="stats-icon">🔐</div>
        <div class="stats-content">
          <h3>权限节点</h3>
          <p class="stats-number">{{ stats.totalPermissions }}</p>
          <span class="stats-trend positive">+{{ stats.permissionsGrowth }}个</span>
        </div>
      </div>
      <div class="stats-card">
        <div class="stats-icon">👥</div>
        <div class="stats-content">
          <h3>用户授权</h3>
          <p class="stats-number">{{ stats.authorizedUsers }}</p>
          <span class="stats-trend positive">{{ stats.authorizationRate }}%</span>
        </div>
      </div>
      <div class="stats-card">
        <div class="stats-icon">🎭</div>
        <div class="stats-content">
          <h3>角色数量</h3>
          <p class="stats-number">{{ stats.totalRoles }}</p>
          <span class="stats-trend neutral">已配置</span>
        </div>
      </div>
      <div class="stats-card">
        <div class="stats-icon">🚫</div>
        <div class="stats-content">
          <h3>访问拒绝</h3>
          <p class="stats-number">{{ stats.deniedAccess }}</p>
          <span class="stats-trend negative">今日</span>
        </div>
      </div>
    </div>

    <!-- 功能区域 -->
    <div class="content-area">
      <div class="permission-section">
        <h2>🛡️ 权限管理工具</h2>
        <div class="feature-grid">
          <div class="feature-card">
            <h3>权限配置</h3>
            <p>创建和编辑系统权限节点</p>
          </div>
          <div class="feature-card">
            <h3>角色分配</h3>
            <p>权限与角色的映射关系</p>
          </div>
          <div class="feature-card">
            <h3>用户授权</h3>
            <p>为用户分配角色和权限</p>
          </div>
          <div class="feature-card">
            <h3>访问控制</h3>
            <p>基于权限的访问控制策略</p>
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
  totalPermissions: 156,
  permissionsGrowth: 8,
  authorizedUsers: 89,
  authorizationRate: 92.7,
  totalRoles: 12,
  deniedAccess: 23
})
</script>

<style scoped>
.permission-management {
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

.permission-section h2 {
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