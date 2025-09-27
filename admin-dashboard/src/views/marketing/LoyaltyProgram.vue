<template>
  <div class="loyalty-program">
    <!-- 页面头部 -->
    <div class="page-header">
      <h1>积分系统</h1>
      <p class="page-description">管理用户积分、会员等级和忠诚度计划</p>
    </div>

    <!-- 统计卡片 -->
    <div class="stats-cards">
      <div class="stats-card">
        <div class="stats-icon">⭐</div>
        <div class="stats-content">
          <h3>总积分池</h3>
          <p class="stats-number">{{ stats.totalPoints }}</p>
          <span class="stats-trend positive">+{{ stats.pointsGrowth }}万</span>
        </div>
      </div>
      <div class="stats-card">
        <div class="stats-icon">👥</div>
        <div class="stats-content">
          <h3>会员用户</h3>
          <p class="stats-number">{{ stats.memberUsers }}</p>
          <span class="stats-trend positive">{{ stats.memberRate }}%</span>
        </div>
      </div>
      <div class="stats-card">
        <div class="stats-icon">🏆</div>
        <div class="stats-content">
          <h3>VIP用户</h3>
          <p class="stats-number">{{ stats.vipUsers }}</p>
          <span class="stats-trend positive">+{{ stats.vipGrowth }}%</span>
        </div>
      </div>
      <div class="stats-card">
        <div class="stats-icon">💎</div>
        <div class="stats-content">
          <h3>兑换次数</h3>
          <p class="stats-number">{{ stats.redemptions }}</p>
          <span class="stats-trend positive">本月</span>
        </div>
      </div>
    </div>

    <!-- 功能区域 -->
    <div class="content-area">
      <div class="loyalty-section">
        <h2>🎁 积分系统工具</h2>
        <div class="feature-grid">
          <div class="feature-card">
            <h3>积分规则</h3>
            <p>设置积分获取和消耗规则</p>
          </div>
          <div class="feature-card">
            <h3>等级管理</h3>
            <p>配置会员等级和升级条件</p>
          </div>
          <div class="feature-card">
            <h3>积分商城</h3>
            <p>管理积分兑换商品和优惠</p>
          </div>
          <div class="feature-card">
            <h3>活动管理</h3>
            <p>创建积分翻倍和特殊活动</p>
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
  totalPoints: 245.6,
  pointsGrowth: 23.4,
  memberUsers: 1856,
  memberRate: 78.5,
  vipUsers: 234,
  vipGrowth: 12.3,
  redemptions: 456
})
</script>

<style scoped>
.loyalty-program {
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

.loyalty-section h2 {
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