<template>
  <div class="system-config">
    <div class="page-header">
      <h1>⚙️ 系统管理</h1>
      <p>系统配置、权限管理、日志记录、数据备份</p>
    </div>

    <div class="config-tabs">
      <button class="tab-btn active">基础配置</button>
      <button class="tab-btn">权限管理</button>
      <button class="tab-btn">系统日志</button>
      <button class="tab-btn">数据备份</button>
    </div>

    <div class="config-section">
      <div class="config-group">
        <h3>小程序基础信息</h3>
        <div class="config-form">
          <div class="form-row">
            <label>小程序名称</label>
            <input type="text" value="微信小程序电商系统" class="form-input">
          </div>
          <div class="form-row">
            <label>小程序描述</label>
            <textarea class="form-textarea" rows="3">专业的微信小程序电商解决方案，提供完整的购物体验</textarea>
          </div>
          <div class="form-row">
            <label>联系电话</label>
            <input type="text" value="400-888-9999" class="form-input">
          </div>
          <div class="form-row">
            <label>客服邮箱</label>
            <input type="email" value="service@example.com" class="form-input">
          </div>
        </div>
      </div>

      <div class="config-group">
        <h3>支付配置</h3>
        <div class="config-form">
          <div class="form-row">
            <label>微信支付商户号</label>
            <input type="text" value="1234567890" class="form-input">
          </div>
          <div class="form-row">
            <label>支付回调地址</label>
            <input type="url" value="https://api.example.com/payment/callback" class="form-input">
          </div>
          <div class="form-row">
            <label>
              <input type="checkbox" checked> 启用微信支付
            </label>
          </div>
          <div class="form-row">
            <label>
              <input type="checkbox"> 启用支付宝支付
            </label>
          </div>
        </div>
      </div>

      <div class="config-group">
        <h3>物流配置</h3>
        <div class="config-form">
          <div class="form-row">
            <label>默认运费</label>
            <input type="number" value="10" class="form-input">
            <span class="input-suffix">元</span>
          </div>
          <div class="form-row">
            <label>免邮金额</label>
            <input type="number" value="99" class="form-input">
            <span class="input-suffix">元</span>
          </div>
          <div class="form-row">
            <label>发货地址</label>
            <input type="text" value="广东省深圳市南山区科技园" class="form-input">
          </div>
        </div>
      </div>

      <div class="config-group">
        <h3>安全设置</h3>
        <div class="config-form">
          <div class="form-row">
            <label>
              <input type="checkbox" checked> 启用登录验证码
            </label>
          </div>
          <div class="form-row">
            <label>
              <input type="checkbox" checked> 启用操作日志记录
            </label>
          </div>
          <div class="form-row">
            <label>密码复杂度要求</label>
            <select class="form-select">
              <option value="low">低（6位以上）</option>
              <option value="medium" selected>中（8位，包含数字和字母）</option>
              <option value="high">高（12位，包含数字、字母和特殊字符）</option>
            </select>
          </div>
          <div class="form-row">
            <label>登录失败锁定次数</label>
            <input type="number" value="5" class="form-input">
            <span class="input-suffix">次</span>
          </div>
        </div>
      </div>
    </div>

    <div class="system-status">
      <h3>系统状态</h3>
      <div class="status-grid">
        <div class="status-card">
          <div class="status-icon">🖥️</div>
          <div class="status-content">
            <div class="status-label">服务器状态</div>
            <div class="status-value running">正常运行</div>
            <div class="status-detail">运行时间: 15天3小时</div>
          </div>
        </div>
        <div class="status-card">
          <div class="status-icon">💾</div>
          <div class="status-content">
            <div class="status-label">数据库状态</div>
            <div class="status-value running">连接正常</div>
            <div class="status-detail">查询响应: 2ms</div>
          </div>
        </div>
        <div class="status-card">
          <div class="status-icon">🔒</div>
          <div class="status-content">
            <div class="status-label">SSL证书</div>
            <div class="status-value running">有效</div>
            <div class="status-detail">到期时间: 2025-03-15</div>
          </div>
        </div>
        <div class="status-card">
          <div class="status-icon">📊</div>
          <div class="status-content">
            <div class="status-label">存储空间</div>
            <div class="status-value warning">78% 已使用</div>
            <div class="status-detail">剩余: 2.1GB</div>
          </div>
        </div>
      </div>
    </div>

    <div class="action-buttons">
      <button class="btn btn-primary">保存配置</button>
      <button class="btn btn-secondary">重置配置</button>
      <button class="btn btn-warning">重启系统</button>
      <button class="btn btn-danger">清理缓存</button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

onMounted(() => {
  console.log('✅ 系统管理页面已加载')
})
</script>

<style scoped>
.system-config {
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

.config-tabs {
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

.config-section {
  padding: 24px;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
}

.config-group {
  border: 1px solid #eee;
  border-radius: 8px;
  padding: 20px;
}

.config-group h3 {
  margin: 0 0 16px 0;
  color: #2c3e50;
  font-size: 16px;
  border-bottom: 1px solid #eee;
  padding-bottom: 8px;
}

.config-form {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.form-row {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.form-row label {
  font-size: 14px;
  color: #2c3e50;
  font-weight: 500;
}

.form-input,
.form-textarea,
.form-select {
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
  transition: border-color 0.2s;
}

.form-input:focus,
.form-textarea:focus,
.form-select:focus {
  outline: none;
  border-color: #3498db;
}

.input-suffix {
  font-size: 12px;
  color: #666;
  margin-left: 4px;
}

.form-row label input[type="checkbox"] {
  margin-right: 8px;
}

.system-status {
  padding: 24px;
  border-top: 1px solid #eee;
}

.system-status h3 {
  margin: 0 0 16px 0;
  color: #2c3e50;
}

.status-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 16px;
}

.status-card {
  border: 1px solid #eee;
  border-radius: 8px;
  padding: 16px;
  display: flex;
  align-items: center;
  gap: 12px;
}

.status-icon {
  font-size: 24px;
}

.status-label {
  font-size: 12px;
  color: #666;
  margin-bottom: 4px;
}

.status-value {
  font-size: 14px;
  font-weight: 500;
  margin-bottom: 4px;
}

.status-value.running {
  color: #27ae60;
}

.status-value.warning {
  color: #f39c12;
}

.status-detail {
  font-size: 11px;
  color: #999;
}

.action-buttons {
  padding: 24px;
  border-top: 1px solid #eee;
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.btn {
  padding: 10px 20px;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  border: none;
  transition: all 0.2s;
  font-weight: 500;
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

.btn-warning {
  background: #f39c12;
  color: white;
}

.btn-warning:hover {
  background: #e67e22;
}

.btn-danger {
  background: #e74c3c;
  color: white;
}

.btn-danger:hover {
  background: #c0392b;
}

@media (max-width: 768px) {
  .config-section {
    grid-template-columns: 1fr;
  }

  .status-grid {
    grid-template-columns: 1fr;
  }

  .action-buttons {
    flex-direction: column;
  }

  .action-buttons .btn {
    width: 100%;
  }
}
</style>