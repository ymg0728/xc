<template>
  <div class="coupon-management">
    <div class="page-header">
      <h1>🎫 优惠券管理系统</h1>
      <p>创建和管理优惠券、会员权益、促销活动等营销工具</p>
    </div>

    <div class="stats-section">
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-icon">🎫</div>
          <div class="stat-content">
            <div class="stat-value">45</div>
            <div class="stat-label">活跃优惠券</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">👥</div>
          <div class="stat-content">
            <div class="stat-value">1,256</div>
            <div class="stat-label">总领取次数</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">💰</div>
          <div class="stat-content">
            <div class="stat-value">¥12,580</div>
            <div class="stat-label">优惠总额</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">📈</div>
          <div class="stat-content">
            <div class="stat-value">68%</div>
            <div class="stat-label">使用率</div>
          </div>
        </div>
      </div>
    </div>

    <div class="action-bar">
      <div class="search-area">
        <input type="text" placeholder="搜索优惠券名称..." class="search-input">
        <select class="filter-select">
          <option value="">全部类型</option>
          <option value="discount">满减券</option>
          <option value="percentage">折扣券</option>
          <option value="shipping">包邮券</option>
        </select>
        <select class="filter-select">
          <option value="">全部状态</option>
          <option value="active">进行中</option>
          <option value="pending">未开始</option>
          <option value="expired">已过期</option>
        </select>
      </div>
      <div class="action-buttons">
        <button class="btn btn-primary">+ 创建优惠券</button>
        <button class="btn btn-secondary">批量操作</button>
      </div>
    </div>

    <div class="table-container">
      <table class="coupon-table">
        <thead>
          <tr>
            <th><input type="checkbox"></th>
            <th>优惠券信息</th>
            <th>类型</th>
            <th>优惠金额</th>
            <th>使用条件</th>
            <th>领取/使用</th>
            <th>有效期</th>
            <th>状态</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><input type="checkbox"></td>
            <td>
              <div class="coupon-info">
                <div class="coupon-name">新用户专享券</div>
                <div class="coupon-desc">新用户注册即可领取</div>
              </div>
            </td>
            <td><span class="type-badge type-discount">满减券</span></td>
            <td>¥20</td>
            <td>满100元使用</td>
            <td>
              <div class="usage-stats">
                <div>已领取: 256</div>
                <div>已使用: 189</div>
              </div>
            </td>
            <td>2024-09-20 ~ 2024-12-31</td>
            <td><span class="status-badge status-active">进行中</span></td>
            <td>
              <div class="action-buttons-inline">
                <button class="btn-text">编辑</button>
                <button class="btn-text">复制</button>
                <button class="btn-text">停用</button>
              </div>
            </td>
          </tr>
          <tr>
            <td><input type="checkbox"></td>
            <td>
              <div class="coupon-info">
                <div class="coupon-name">双11大促券</div>
                <div class="coupon-desc">双11活动期间限时发放</div>
              </div>
            </td>
            <td><span class="type-badge type-percentage">折扣券</span></td>
            <td>8.5折</td>
            <td>满200元使用</td>
            <td>
              <div class="usage-stats">
                <div>已领取: 1,089</div>
                <div>已使用: 756</div>
              </div>
            </td>
            <td>2024-11-01 ~ 2024-11-15</td>
            <td><span class="status-badge status-pending">未开始</span></td>
            <td>
              <div class="action-buttons-inline">
                <button class="btn-text">编辑</button>
                <button class="btn-text">复制</button>
                <button class="btn-text">删除</button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="marketing-tools">
      <h3>营销工具</h3>
      <div class="tools-grid">
        <div class="tool-card">
          <div class="tool-icon">🎁</div>
          <div class="tool-content">
            <h4>会员等级</h4>
            <p>设置会员等级和专属权益</p>
            <button class="btn btn-outline">管理</button>
          </div>
        </div>
        <div class="tool-card">
          <div class="tool-icon">⭐</div>
          <div class="tool-content">
            <h4>积分系统</h4>
            <p>配置积分获取和兑换规则</p>
            <button class="btn btn-outline">管理</button>
          </div>
        </div>
        <div class="tool-card">
          <div class="tool-icon">🎪</div>
          <div class="tool-content">
            <h4>活动管理</h4>
            <p>创建限时活动和促销</p>
            <button class="btn btn-outline">管理</button>
          </div>
        </div>
        <div class="tool-card">
          <div class="tool-icon">📊</div>
          <div class="tool-content">
            <h4>营销分析</h4>
            <p>查看营销活动效果统计</p>
            <button class="btn btn-outline">查看</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

onMounted(() => {
  console.log('✅ 优惠券管理页面已加载')
})
</script>

<style scoped>
.coupon-management {
  background: white;
  border-radius: 8px;
  overflow: hidden;
}

.page-header {
  padding: 24px;
  border-bottom: 1px solid #eee;
}

.page-header h1 {
  margin: 0 0 8px 0;
  font-size: 24px;
  color: #2c3e50;
}

.page-header p {
  margin: 0;
  color: #7f8c8d;
  font-size: 14px;
}

.stats-section {
  padding: 24px;
  border-bottom: 1px solid #eee;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
}

.stat-card {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 20px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  gap: 16px;
}

.stat-icon {
  font-size: 32px;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 14px;
  opacity: 0.9;
}

.action-bar {
  padding: 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
  border-bottom: 1px solid #eee;
}

.search-area {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.search-input,
.filter-select {
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
}

.search-input {
  width: 200px;
}

.action-buttons {
  display: flex;
  gap: 8px;
}

.btn {
  padding: 8px 16px;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  border: none;
  transition: all 0.2s;
}

.btn-primary {
  background: #3498db;
  color: white;
}

.btn-primary:hover {
  background: #2980b9;
}

.btn-secondary {
  background: #ecf0f1;
  color: #2c3e50;
}

.btn-secondary:hover {
  background: #d5dbdb;
}

.btn-outline {
  background: transparent;
  color: #3498db;
  border: 1px solid #3498db;
  padding: 6px 12px;
  font-size: 12px;
}

.btn-outline:hover {
  background: #3498db;
  color: white;
}

.table-container {
  overflow-x: auto;
}

.coupon-table {
  width: 100%;
  border-collapse: collapse;
}

.coupon-table th,
.coupon-table td {
  padding: 12px;
  text-align: left;
  border-bottom: 1px solid #eee;
}

.coupon-table th {
  background: #f8f9fa;
  font-weight: 600;
  color: #2c3e50;
}

.coupon-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.coupon-name {
  font-weight: 500;
  color: #2c3e50;
}

.coupon-desc {
  font-size: 12px;
  color: #7f8c8d;
}

.type-badge {
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
}

.type-discount {
  background: #d1ecf1;
  color: #0c5460;
}

.type-percentage {
  background: #f8d7da;
  color: #721c24;
}

.usage-stats {
  font-size: 12px;
  color: #666;
}

.status-badge {
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
}

.status-active {
  background: #d4edda;
  color: #155724;
}

.status-pending {
  background: #fff3cd;
  color: #856404;
}

.action-buttons-inline {
  display: flex;
  gap: 8px;
}

.btn-text {
  background: none;
  border: none;
  color: #3498db;
  cursor: pointer;
  font-size: 12px;
  padding: 4px 8px;
}

.btn-text:hover {
  background: #ecf0f1;
  border-radius: 4px;
}

.marketing-tools {
  padding: 24px;
  border-top: 1px solid #eee;
}

.marketing-tools h3 {
  margin: 0 0 16px 0;
  color: #2c3e50;
}

.tools-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 16px;
}

.tool-card {
  border: 1px solid #eee;
  border-radius: 8px;
  padding: 16px;
  display: flex;
  align-items: center;
  gap: 12px;
  transition: all 0.2s;
}

.tool-card:hover {
  border-color: #3498db;
  box-shadow: 0 2px 8px rgba(52, 152, 219, 0.1);
}

.tool-icon {
  font-size: 24px;
}

.tool-content h4 {
  margin: 0 0 4px 0;
  color: #2c3e50;
  font-size: 14px;
}

.tool-content p {
  margin: 0 0 8px 0;
  color: #7f8c8d;
  font-size: 12px;
}

@media (max-width: 768px) {
  .stats-grid {
    grid-template-columns: 1fr 1fr;
  }

  .action-bar {
    flex-direction: column;
    align-items: stretch;
  }

  .search-area {
    flex-direction: column;
  }

  .search-input {
    width: 100%;
  }

  .tools-grid {
    grid-template-columns: 1fr;
  }
}
</style>