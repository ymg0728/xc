<template>
  <div class="content-management">
    <div class="page-header">
      <h1>📢 内容管理系统</h1>
      <p>管理公告、文章、帮助文档、媒体文件等内容</p>
    </div>

    <div class="content-tabs">
      <button class="tab-btn active">系统公告</button>
      <button class="tab-btn">帮助文档</button>
      <button class="tab-btn">媒体素材</button>
      <button class="tab-btn">轮播横幅</button>
    </div>

    <div class="action-bar">
      <div class="search-area">
        <input type="text" placeholder="搜索内容标题..." class="search-input">
        <select class="filter-select">
          <option value="">全部状态</option>
          <option value="published">已发布</option>
          <option value="draft">草稿</option>
          <option value="archived">已归档</option>
        </select>
      </div>
      <div class="action-buttons">
        <button class="btn btn-primary">+ 新建公告</button>
        <button class="btn btn-secondary">批量操作</button>
      </div>
    </div>

    <div class="table-container">
      <table class="content-table">
        <thead>
          <tr>
            <th><input type="checkbox"></th>
            <th>标题</th>
            <th>类型</th>
            <th>状态</th>
            <th>发布时间</th>
            <th>浏览量</th>
            <th>创建者</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><input type="checkbox"></td>
            <td>
              <div class="content-info">
                <div class="content-title">双11活动公告</div>
                <div class="content-summary">双11购物节即将开始，全场商品...</div>
              </div>
            </td>
            <td><span class="type-badge type-announcement">系统公告</span></td>
            <td><span class="status-badge status-published">已发布</span></td>
            <td>2024-09-27 10:00</td>
            <td>1,256</td>
            <td>管理员</td>
            <td>
              <div class="action-buttons-inline">
                <button class="btn-text">编辑</button>
                <button class="btn-text">预览</button>
                <button class="btn-text">下架</button>
              </div>
            </td>
          </tr>
          <tr>
            <td><input type="checkbox"></td>
            <td>
              <div class="content-info">
                <div class="content-title">如何使用优惠券</div>
                <div class="content-summary">详细介绍优惠券的使用方法和注意事项...</div>
              </div>
            </td>
            <td><span class="type-badge type-help">帮助文档</span></td>
            <td><span class="status-badge status-published">已发布</span></td>
            <td>2024-09-25 14:30</td>
            <td>856</td>
            <td>客服小王</td>
            <td>
              <div class="action-buttons-inline">
                <button class="btn-text">编辑</button>
                <button class="btn-text">预览</button>
                <button class="btn-text">归档</button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="media-gallery">
      <h3>媒体素材库</h3>
      <div class="gallery-actions">
        <button class="btn btn-primary">上传图片</button>
        <button class="btn btn-secondary">上传视频</button>
        <div class="gallery-filter">
          <select class="filter-select">
            <option value="">全部类型</option>
            <option value="image">图片</option>
            <option value="video">视频</option>
            <option value="document">文档</option>
          </select>
        </div>
      </div>
      <div class="media-grid">
        <div class="media-item">
          <img src="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120'><rect width='120' height='120' fill='%23f0f0f0'/><text x='60' y='60' text-anchor='middle' dy='.3em' font-size='14' fill='%23999'>图片</text></svg>" alt="媒体文件">
          <div class="media-info">
            <div class="media-name">banner1.jpg</div>
            <div class="media-size">256KB</div>
          </div>
          <div class="media-actions">
            <button class="btn-icon">👁️</button>
            <button class="btn-icon">📋</button>
            <button class="btn-icon">🗑️</button>
          </div>
        </div>
        <div class="media-item">
          <img src="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120'><rect width='120' height='120' fill='%23e3f2fd'/><text x='60' y='60' text-anchor='middle' dy='.3em' font-size='14' fill='%232196f3'>视频</text></svg>" alt="视频文件">
          <div class="media-info">
            <div class="media-name">product_intro.mp4</div>
            <div class="media-size">12.5MB</div>
          </div>
          <div class="media-actions">
            <button class="btn-icon">👁️</button>
            <button class="btn-icon">📋</button>
            <button class="btn-icon">🗑️</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

onMounted(() => {
  console.log('✅ 内容管理页面已加载')
})
</script>

<style scoped>
.content-management {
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

.content-tabs {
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

.table-container {
  overflow-x: auto;
}

.content-table {
  width: 100%;
  border-collapse: collapse;
}

.content-table th,
.content-table td {
  padding: 12px;
  text-align: left;
  border-bottom: 1px solid #eee;
}

.content-table th {
  background: #f8f9fa;
  font-weight: 600;
  color: #2c3e50;
}

.content-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.content-title {
  font-weight: 500;
  color: #2c3e50;
}

.content-summary {
  font-size: 12px;
  color: #7f8c8d;
  max-width: 200px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.type-badge {
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
}

.type-announcement {
  background: #d1ecf1;
  color: #0c5460;
}

.type-help {
  background: #f8d7da;
  color: #721c24;
}

.status-badge {
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
}

.status-published {
  background: #d4edda;
  color: #155724;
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

.media-gallery {
  padding: 24px;
  border-top: 1px solid #eee;
}

.media-gallery h3 {
  margin: 0 0 16px 0;
  color: #2c3e50;
}

.gallery-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.gallery-filter {
  display: flex;
  gap: 12px;
}

.media-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 16px;
}

.media-item {
  border: 1px solid #eee;
  border-radius: 8px;
  overflow: hidden;
  transition: all 0.2s;
}

.media-item:hover {
  border-color: #3498db;
  box-shadow: 0 2px 8px rgba(52, 152, 219, 0.1);
}

.media-item img {
  width: 100%;
  height: 120px;
  object-fit: cover;
}

.media-info {
  padding: 8px;
}

.media-name {
  font-size: 12px;
  font-weight: 500;
  color: #2c3e50;
  margin-bottom: 4px;
}

.media-size {
  font-size: 11px;
  color: #7f8c8d;
}

.media-actions {
  padding: 8px;
  display: flex;
  justify-content: space-between;
  background: #f8f9fa;
}

.btn-icon {
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
  transition: all 0.2s;
}

.btn-icon:hover {
  background: #e9ecef;
}

@media (max-width: 768px) {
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

  .media-grid {
    grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  }
}
</style>