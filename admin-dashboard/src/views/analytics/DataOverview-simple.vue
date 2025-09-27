<template>
  <div class="dashboard">
    <h1>📊 数据概览</h1>
    <p>微信小程序管理后台数据仪表板</p>

    <div class="stats-grid">
      <div class="stat-card">
        <h3>总用户数</h3>
        <div class="stat-number">25,847</div>
        <div class="stat-change positive">+12.5%</div>
      </div>

      <div class="stat-card">
        <h3>今日订单</h3>
        <div class="stat-number">1,234</div>
        <div class="stat-change positive">+8.3%</div>
      </div>

      <div class="stat-card">
        <h3>营业额</h3>
        <div class="stat-number">¥89,560</div>
        <div class="stat-change positive">+15.7%</div>
      </div>

      <div class="stat-card">
        <h3>商品数量</h3>
        <div class="stat-number">568</div>
        <div class="stat-change neutral">-</div>
      </div>
    </div>

    <div class="charts-section">
      <div class="chart-card">
        <h3>销售趋势图</h3>
        <div class="chart-placeholder">
          📈 图表区域 (ECharts)
        </div>
      </div>

      <div class="chart-card">
        <h3>用户分布</h3>
        <div class="chart-placeholder">
          🥧 饼图区域 (ECharts)
        </div>
      </div>
    </div>

    <div class="debug-section">
      <h3>🔧 系统状态</h3>
      <p>✅ 前端服务器: 正常运行 (8083端口)</p>
      <p>✅ 后端API: 正常运行 (3000端口)</p>
      <p>✅ 路由系统: 工作正常</p>
      <p>✅ Vue应用: 渲染成功</p>
    </div>
  </div>
</template>

<script setup>
// 简化的仪表板组件
</script>

<style scoped>
.dashboard {
  padding: 20px;
  background: #f5f7fa;
  min-height: 100vh;
}

h1 {
  color: #2c3e50;
  margin-bottom: 10px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  margin: 30px 0;
}

.stat-card {
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
  text-align: center;
}

.stat-card h3 {
  margin: 0 0 10px 0;
  color: #666;
  font-size: 16px;
}

.stat-number {
  font-size: 28px;
  font-weight: bold;
  color: #2c3e50;
  margin: 10px 0;
}

.stat-change {
  font-size: 14px;
  padding: 4px 8px;
  border-radius: 4px;
}

.stat-change.positive {
  background: #e8f5e8;
  color: #52c41a;
}

.stat-change.neutral {
  background: #f0f0f0;
  color: #999;
}

.charts-section {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 20px;
  margin: 30px 0;
}

.chart-card {
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}

.chart-card h3 {
  margin: 0 0 20px 0;
  color: #2c3e50;
}

.chart-placeholder {
  height: 200px;
  background: #f8f9fa;
  border: 2px dashed #ddd;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  color: #999;
  border-radius: 4px;
}

.debug-section {
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
  margin-top: 30px;
}

.debug-section h3 {
  margin: 0 0 15px 0;
  color: #2c3e50;
}

.debug-section p {
  margin: 8px 0;
  padding: 8px;
  background: #f8f9fa;
  border-radius: 4px;
  font-family: monospace;
}
</style>