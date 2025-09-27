<template>
  <div class="finance-overview">
    <div class="page-header">
      <h1>💰 财务管理系统</h1>
      <p>交易记录、资金流水、收支统计、提现管理</p>
    </div>

    <div class="stats-section">
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-icon">💰</div>
          <div class="stat-content">
            <div class="stat-value">¥156,789</div>
            <div class="stat-label">总收入</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">📊</div>
          <div class="stat-content">
            <div class="stat-value">¥89,456</div>
            <div class="stat-label">今日交易</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">💳</div>
          <div class="stat-content">
            <div class="stat-value">¥12,580</div>
            <div class="stat-label">待结算</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">🏦</div>
          <div class="stat-content">
            <div class="stat-value">¥5,680</div>
            <div class="stat-label">待提现</div>
          </div>
        </div>
      </div>
    </div>

    <div class="finance-tabs">
      <button class="tab-btn active">交易记录</button>
      <button class="tab-btn">资金流水</button>
      <button class="tab-btn">提现管理</button>
      <button class="tab-btn">财务报表</button>
    </div>

    <div class="table-container">
      <table class="finance-table">
        <thead>
          <tr>
            <th>交易时间</th>
            <th>订单号</th>
            <th>用户</th>
            <th>交易类型</th>
            <th>金额</th>
            <th>手续费</th>
            <th>状态</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>2024-09-27 14:30</td>
            <td>ORDER20240927001</td>
            <td>张三</td>
            <td><span class="type-badge type-income">商品支付</span></td>
            <td class="amount income">+¥299.00</td>
            <td>¥8.97</td>
            <td><span class="status-badge status-success">已完成</span></td>
            <td>
              <button class="btn-text">详情</button>
            </td>
          </tr>
          <tr>
            <td>2024-09-27 13:45</td>
            <td>REFUND20240927001</td>
            <td>李四</td>
            <td><span class="type-badge type-expense">退款</span></td>
            <td class="amount expense">-¥199.00</td>
            <td>¥0.00</td>
            <td><span class="status-badge status-processing">处理中</span></td>
            <td>
              <button class="btn-text">详情</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="quick-actions">
      <h3>快捷操作</h3>
      <div class="actions-grid">
        <div class="action-card">
          <div class="action-icon">📝</div>
          <div class="action-content">
            <h4>对账单</h4>
            <p>生成和下载对账单</p>
            <button class="btn btn-outline">生成</button>
          </div>
        </div>
        <div class="action-card">
          <div class="action-icon">💸</div>
          <div class="action-content">
            <h4>批量提现</h4>
            <p>处理待提现申请</p>
            <button class="btn btn-outline">处理</button>
          </div>
        </div>
        <div class="action-card">
          <div class="action-icon">📈</div>
          <div class="action-content">
            <h4>财务分析</h4>
            <p>查看收支趋势图表</p>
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
  console.log('✅ 财务管理页面已加载')
})
</script>

<style scoped>
.finance-overview {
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

.finance-tabs {
  display: flex;
  padding: 0 24px;
  border-bottom: 1px solid #eee;
}

.tab-btn {
  padding: 12px 24px;
  background: none;
  border: none;
  cursor: pointer;
  color: #666;
  border-bottom: 2px solid transparent;
}

.tab-btn.active {
  color: #3498db;
  border-bottom-color: #3498db;
}

.table-container {
  overflow-x: auto;
  padding: 24px;
}

.finance-table {
  width: 100%;
  border-collapse: collapse;
}

.finance-table th,
.finance-table td {
  padding: 12px;
  text-align: left;
  border-bottom: 1px solid #eee;
}

.finance-table th {
  background: #f8f9fa;
  font-weight: 600;
  color: #2c3e50;
}

.type-badge {
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
}

.type-income {
  background: #d4edda;
  color: #155724;
}

.type-expense {
  background: #f8d7da;
  color: #721c24;
}

.amount {
  font-weight: 600;
}

.amount.income {
  color: #27ae60;
}

.amount.expense {
  color: #e74c3c;
}

.status-badge {
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
}

.status-success {
  background: #d4edda;
  color: #155724;
}

.status-processing {
  background: #fff3cd;
  color: #856404;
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

.quick-actions {
  padding: 24px;
  border-top: 1px solid #eee;
}

.quick-actions h3 {
  margin: 0 0 16px 0;
  color: #2c3e50;
}

.actions-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 16px;
}

.action-card {
  border: 1px solid #eee;
  border-radius: 8px;
  padding: 16px;
  display: flex;
  align-items: center;
  gap: 12px;
  transition: all 0.2s;
}

.action-card:hover {
  border-color: #3498db;
  box-shadow: 0 2px 8px rgba(52, 152, 219, 0.1);
}

.action-icon {
  font-size: 24px;
}

.action-content h4 {
  margin: 0 0 4px 0;
  color: #2c3e50;
  font-size: 14px;
}

.action-content p {
  margin: 0 0 8px 0;
  color: #7f8c8d;
  font-size: 12px;
}

.btn {
  padding: 8px 16px;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  border: none;
  transition: all 0.2s;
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
</style>