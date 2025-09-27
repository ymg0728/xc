<template>
  <div class="statistics-overview">
    <div class="page-header">
      <h1>📊 数据统计分析</h1>
      <p>销售统计、用户分析、行为数据、经营报表</p>
    </div>

    <div class="stats-section">
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-icon">📈</div>
          <div class="stat-content">
            <div class="stat-value">¥156,789</div>
            <div class="stat-label">今日销售额</div>
            <div class="stat-change positive">+12.5%</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">👥</div>
          <div class="stat-content">
            <div class="stat-value">2,458</div>
            <div class="stat-label">活跃用户</div>
            <div class="stat-change positive">+8.3%</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">🛒</div>
          <div class="stat-content">
            <div class="stat-value">356</div>
            <div class="stat-label">今日订单</div>
            <div class="stat-change negative">-2.1%</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">💰</div>
          <div class="stat-content">
            <div class="stat-value">¥441</div>
            <div class="stat-label">客单价</div>
            <div class="stat-change positive">+15.2%</div>
          </div>
        </div>
      </div>
    </div>

    <div class="charts-section">
      <div class="chart-container">
        <h3>销售趋势</h3>
        <div class="chart-placeholder">
          <div class="chart-mock">
            📈 销售趋势图表
            <div class="chart-description">
              最近30天销售额变化趋势，显示稳步增长态势
            </div>
          </div>
        </div>
      </div>

      <div class="chart-container">
        <h3>用户来源分析</h3>
        <div class="chart-placeholder">
          <div class="chart-mock">
            🥧 用户来源饼图
            <div class="source-stats">
              <div class="source-item">
                <span class="color-dot" style="background: #3498db;"></span>
                微信搜索: 45%
              </div>
              <div class="source-item">
                <span class="color-dot" style="background: #e74c3c;"></span>
                朋友分享: 30%
              </div>
              <div class="source-item">
                <span class="color-dot" style="background: #2ecc71;"></span>
                直接访问: 25%
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="data-tables">
      <div class="table-section">
        <h3>热销商品排行</h3>
        <table class="data-table">
          <thead>
            <tr>
              <th>排名</th>
              <th>商品名称</th>
              <th>销量</th>
              <th>销售额</th>
              <th>增长率</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>1</td>
              <td>iPhone 15 Pro</td>
              <td>89</td>
              <td>¥799,110</td>
              <td class="positive">+25.6%</td>
            </tr>
            <tr>
              <td>2</td>
              <td>Nike Air Max</td>
              <td>156</td>
              <td>¥140,244</td>
              <td class="positive">+18.3%</td>
            </tr>
            <tr>
              <td>3</td>
              <td>MacBook Pro</td>
              <td>23</td>
              <td>¥459,540</td>
              <td class="negative">-5.2%</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="table-section">
        <h3>用户活跃度分析</h3>
        <table class="data-table">
          <thead>
            <tr>
              <th>时间段</th>
              <th>访问量</th>
              <th>页面浏览</th>
              <th>转化率</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>09:00-12:00</td>
              <td>1,256</td>
              <td>5,680</td>
              <td>12.5%</td>
            </tr>
            <tr>
              <td>12:00-15:00</td>
              <td>2,145</td>
              <td>8,960</td>
              <td>15.8%</td>
            </tr>
            <tr>
              <td>15:00-18:00</td>
              <td>1,890</td>
              <td>7,234</td>
              <td>13.2%</td>
            </tr>
            <tr>
              <td>18:00-21:00</td>
              <td>3,456</td>
              <td>12,890</td>
              <td>18.9%</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div class="export-section">
      <h3>数据导出</h3>
      <div class="export-options">
        <button class="btn btn-primary">导出销售报表</button>
        <button class="btn btn-secondary">导出用户数据</button>
        <button class="btn btn-secondary">导出财务报表</button>
        <button class="btn btn-secondary">自定义报表</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

onMounted(() => {
  console.log('✅ 数据统计页面已加载')
})
</script>

<style scoped>
.statistics-overview {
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
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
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
  margin-bottom: 4px;
}

.stat-change {
  font-size: 12px;
  font-weight: 500;
}

.stat-change.positive {
  color: #2ecc71;
}

.stat-change.negative {
  color: #e74c3c;
}

.charts-section {
  padding: 24px;
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 24px;
  border-bottom: 1px solid #eee;
}

.chart-container {
  background: #f8f9fa;
  border-radius: 8px;
  padding: 20px;
}

.chart-container h3 {
  margin: 0 0 16px 0;
  color: #2c3e50;
  font-size: 16px;
}

.chart-placeholder {
  height: 200px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: white;
  border-radius: 4px;
  border: 2px dashed #ddd;
}

.chart-mock {
  text-align: center;
  color: #7f8c8d;
  font-size: 16px;
}

.chart-description {
  font-size: 12px;
  margin-top: 8px;
}

.source-stats {
  margin-top: 16px;
  text-align: left;
}

.source-item {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
  font-size: 14px;
}

.color-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
}

.data-tables {
  padding: 24px;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
  border-bottom: 1px solid #eee;
}

.table-section h3 {
  margin: 0 0 16px 0;
  color: #2c3e50;
  font-size: 16px;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;
}

.data-table th,
.data-table td {
  padding: 8px 12px;
  text-align: left;
  border-bottom: 1px solid #eee;
}

.data-table th {
  background: #f8f9fa;
  font-weight: 600;
  color: #2c3e50;
}

.positive {
  color: #27ae60;
  font-weight: 500;
}

.negative {
  color: #e74c3c;
  font-weight: 500;
}

.export-section {
  padding: 24px;
}

.export-section h3 {
  margin: 0 0 16px 0;
  color: #2c3e50;
}

.export-options {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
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

@media (max-width: 768px) {
  .stats-grid {
    grid-template-columns: 1fr 1fr;
  }

  .charts-section {
    grid-template-columns: 1fr;
  }

  .data-tables {
    grid-template-columns: 1fr;
  }

  .export-options {
    flex-direction: column;
  }

  .export-options .btn {
    width: 100%;
  }
}
</style>