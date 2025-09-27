<template>
  <div class="banner-management">
    <!-- 页面标题 -->
    <div class="page-header">
      <h1>🎨 轮播图管理</h1>
      <p>管理首页轮播图，支持图片、视频、链接设置，实时同步到小程序</p>
    </div>

    <!-- 数据统计卡片 -->
    <div class="stats-section">
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-icon">📊</div>
          <div class="stat-content">
            <div class="stat-value">{{ bannerList.length }}</div>
            <div class="stat-label">总轮播图</div>
            <div class="stat-trend positive">
              📈 {{ activeBanners.length }} 个启用中
            </div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon">👁️</div>
          <div class="stat-content">
            <div class="stat-value">{{ totalViews.toLocaleString() }}</div>
            <div class="stat-label">总浏览量</div>
            <div class="stat-trend positive">
              ↗ 今日: {{ todayViews }}
            </div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon">📱</div>
          <div class="stat-content">
            <div class="stat-value">{{ clickCount.toLocaleString() }}</div>
            <div class="stat-label">总点击量</div>
            <div class="stat-trend positive">
              📊 点击率: {{ clickRate }}%
            </div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon">🔄</div>
          <div class="stat-content">
            <div class="stat-value">{{ lastUpdateTime }}</div>
            <div class="stat-label">最后更新</div>
            <div class="stat-trend">
              📅 {{ getRelativeTime(lastUpdateTime) }}
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 操作工具栏 -->
    <div class="toolbar">
      <div class="toolbar-left">
        <button class="btn btn-primary" @click="showAddDialog = true">
          ➕ 添加轮播图
        </button>
        <button class="btn btn-secondary" @click="showBatchUpload = true">
          📤 批量上传
        </button>
        <button class="btn btn-secondary" @click="exportBanners">
          📥 导出数据
        </button>
        <button class="btn btn-warning" @click="showBatchActions" :disabled="selectedBanners.length === 0">
          ⚙️ 批量操作 ({{ selectedBanners.length }})
        </button>
      </div>
      <div class="toolbar-right">
        <input
          type="search"
          v-model="searchQuery"
          placeholder="🔍 搜索轮播图..."
          class="search-input"
          @input="searchBanners"
        />
        <button class="btn btn-secondary" @click="previewHomepage">
          👁️ 预览首页效果
        </button>
        <button class="btn btn-secondary" @click="refreshBanners" :disabled="loading">
          {{ loading ? '⏳ 刷新中...' : '🔄 刷新数据' }}
        </button>
      </div>
    </div>

    <!-- 轮播图列表 -->
    <div class="banner-list">
      <div class="banner-preview">
        <div class="preview-title">📱 小程序预览效果</div>
        <div class="miniprogram-preview">
          <div class="preview-swiper">
            <div
              v-for="banner in activeBanners"
              :key="banner.id"
              class="preview-slide"
            >
              <img
                v-if="banner.type === 'image'"
                :src="banner.image"
                :alt="banner.title"
                class="preview-image"
              />
              <div class="preview-content">
                <h3>{{ banner.title }}</h3>
                <p v-if="banner.subtitle">{{ banner.subtitle }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 管理列表 -->
      <div class="management-list">
        <div class="list-header">
          <h3>🛠️ 轮播图管理列表</h3>
          <div class="list-actions">
            <label class="switch">
              <input type="checkbox" v-model="showInactive">
              <span class="slider"></span>
              <span class="switch-text">{{ showInactive ? '显示已停用' : '仅显示启用' }}</span>
            </label>
          </div>
        </div>

        <div class="data-table">
          <div class="table-header">
            <div class="col-select">
              <input type="checkbox" @change="toggleSelectAll" :checked="allSelected">
            </div>
            <div class="col-id">ID</div>
            <div class="col-preview">预览</div>
            <div class="col-title">标题</div>
            <div class="col-subtitle">副标题</div>
            <div class="col-stats">数据</div>
            <div class="col-type">类型</div>
            <div class="col-status">状态</div>
            <div class="col-sort">排序</div>
            <div class="col-actions">操作</div>
          </div>

          <div v-if="loading" class="loading-row">
            <div class="loading-spinner">⏳ 加载中...</div>
          </div>

          <div
            v-for="banner in paginatedBanners"
            :key="banner.id"
            class="table-row"
            :class="{ selected: selectedBanners.includes(banner.id) }"
          >
            <div class="col-select">
              <input
                type="checkbox"
                :value="banner.id"
                v-model="selectedBanners"
                @change="updateSelection"
              >
            </div>
            <div class="col-id">{{ banner.id }}</div>
            <div class="col-preview">
              <div class="banner-thumb" @click="viewBannerDetail(banner)">
                <img :src="banner.image" :alt="banner.title" />
                <div class="thumb-overlay">
                  <span>👁️</span>
                </div>
              </div>
            </div>
            <div class="col-title">
              <div class="title-content">
                <div class="title-text">{{ banner.title }}</div>
                <div class="title-meta">创建: {{ formatDate(banner.createTime) }}</div>
              </div>
            </div>
            <div class="col-subtitle">{{ banner.subtitle || '无' }}</div>
            <div class="col-stats">
              <div class="stats-mini">
                <div class="stat-item">
                  <span class="stat-label">浏览:</span>
                  <span class="stat-value">{{ banner.views || 0 }}</span>
                </div>
                <div class="stat-item">
                  <span class="stat-label">点击:</span>
                  <span class="stat-value">{{ banner.clicks || 0 }}</span>
                </div>
                <div class="stat-item">
                  <span class="stat-label">CTR:</span>
                  <span class="stat-value">{{ calculateCTR(banner) }}%</span>
                </div>
              </div>
            </div>
            <div class="col-type">
              <span class="tag" :class="banner.type === 'image' ? 'tag-success' : 'tag-warning'">
                {{ banner.type === 'image' ? '📷 图片' : '🎬 视频' }}
              </span>
            </div>
            <div class="col-status">
              <label class="switch small">
                <input type="checkbox" v-model="banner.active" @change="updateBannerStatus(banner)">
                <span class="slider"></span>
              </label>
              <div class="status-text">{{ banner.active ? '启用' : '停用' }}</div>
            </div>
            <div class="col-sort">
              <div class="sort-controls">
                <button class="sort-btn" @click="moveBanner(banner, 'up')" :disabled="banner.sort === 1">⬆️</button>
                <span>{{ banner.sort }}</span>
                <button class="sort-btn" @click="moveBanner(banner, 'down')" :disabled="banner.sort === bannerList.length">⬇️</button>
              </div>
            </div>
            <div class="col-actions">
              <div class="action-buttons">
                <button class="action-btn view" @click="viewBannerDetail(banner)" title="查看详情">👁️</button>
                <button class="action-btn edit" @click="editBanner(banner)" title="编辑">✏️</button>
                <button class="action-btn copy" @click="copyBanner(banner)" title="复制">📋</button>
                <button class="action-btn delete" @click="deleteBanner(banner)" title="删除">🗑️</button>
              </div>
            </div>
          </div>
        </div>

        <!-- 分页 -->
        <div class="pagination" v-if="totalPages > 1">
          <button
            class="page-btn"
            @click="currentPage--"
            :disabled="currentPage <= 1"
          >
            ← 上一页
          </button>

          <span class="page-info">
            第 {{ currentPage }} 页，共 {{ totalPages }} 页
            (显示 {{ startIndex + 1 }}-{{ Math.min(endIndex, filteredBanners.length) }} 条，共 {{ filteredBanners.length }} 条)
          </span>

          <button
            class="page-btn"
            @click="currentPage++"
            :disabled="currentPage >= totalPages"
          >
            下一页 →
          </button>
        </div>
      </div>
    </div>

    <!-- 添加/编辑对话框 -->
    <div v-if="showAddDialog" class="modal-overlay" @click="handleDialogClose">
      <div class="modal-dialog" @click.stop>
        <div class="modal-header">
          <h3>{{ isEdit ? '编辑轮播图' : '添加轮播图' }}</h3>
          <button class="close-btn" @click="handleDialogClose">✕</button>
        </div>

        <div class="modal-body">
          <form @submit.prevent="saveBanner">
            <div class="form-group">
              <label for="title">标题 *</label>
              <input
                id="title"
                type="text"
                v-model="bannerForm.title"
                placeholder="请输入轮播图标题"
                maxlength="50"
                required
              />
              <small>{{ bannerForm.title.length }}/50</small>
            </div>

            <div class="form-group">
              <label for="subtitle">副标题</label>
              <input
                id="subtitle"
                type="text"
                v-model="bannerForm.subtitle"
                placeholder="请输入副标题（可选）"
                maxlength="100"
              />
              <small>{{ bannerForm.subtitle.length }}/100</small>
            </div>

            <div class="form-group">
              <label for="image">图片 *</label>
              <div class="image-upload-area">
                <div v-if="bannerForm.image" class="image-preview">
                  <img :src="bannerForm.image" alt="预览" />
                  <div class="image-actions">
                    <button type="button" class="btn btn-small btn-secondary" @click="replaceImage">
                      📤 重新上传
                    </button>
                    <button type="button" class="btn btn-small btn-danger" @click="removeImage">
                      🗑️ 删除
                    </button>
                  </div>
                </div>
                <div v-else class="upload-placeholder" @click="uploadImage">
                  <div class="upload-icon">📁</div>
                  <div class="upload-text">点击上传图片</div>
                  <div class="upload-hint">支持 JPG、PNG 格式，建议尺寸 750x350</div>
                </div>
                <input
                  ref="imageInput"
                  type="file"
                  accept="image/*"
                  style="display: none"
                  @change="handleImageUpload"
                />
              </div>
              <div class="form-group-alt">
                <label>或输入图片URL</label>
                <input
                  type="url"
                  v-model="bannerForm.image"
                  placeholder="https://example.com/image.jpg"
                />
              </div>
            </div>

            <div class="form-group">
              <label for="linkUrl">链接URL</label>
              <input
                id="linkUrl"
                type="url"
                v-model="bannerForm.linkUrl"
                placeholder="点击跳转链接（可选）"
              />
            </div>

            <div class="form-group">
              <label for="sort">排序</label>
              <input
                id="sort"
                type="number"
                v-model.number="bannerForm.sort"
                min="1"
                max="999"
              />
            </div>

            <div class="form-group">
              <label class="checkbox-label">
                <input type="checkbox" v-model="bannerForm.active">
                <span class="checkmark"></span>
                启用状态
              </label>
            </div>
          </form>
        </div>

        <div class="modal-footer">
          <button class="btn btn-secondary" @click="handleDialogClose">取消</button>
          <button class="btn btn-primary" @click="saveBanner" :disabled="saving">
            {{ saving ? '⏳ 保存中...' : (isEdit ? '更新' : '添加') }}
          </button>
        </div>
      </div>
    </div>

    <!-- 轮播图详情模态框 -->
    <div v-if="showDetailModal" class="modal-overlay" @click="closeDetailModal">
      <div class="modal-dialog detail-modal" @click.stop>
        <div class="modal-header">
          <h3>🔍 轮播图详情</h3>
          <button class="close-btn" @click="closeDetailModal">✕</button>
        </div>
        <div class="modal-body">
          <div v-if="selectedBanner" class="banner-detail">
            <div class="detail-image">
              <img :src="selectedBanner.image" :alt="selectedBanner.title" />
            </div>
            <div class="detail-info">
              <div class="info-section">
                <h4>基本信息</h4>
                <div class="info-grid">
                  <div class="info-item">
                    <label>标题:</label>
                    <span>{{ selectedBanner.title }}</span>
                  </div>
                  <div class="info-item">
                    <label>副标题:</label>
                    <span>{{ selectedBanner.subtitle || '无' }}</span>
                  </div>
                  <div class="info-item">
                    <label>类型:</label>
                    <span>{{ selectedBanner.type === 'image' ? '图片' : '视频' }}</span>
                  </div>
                  <div class="info-item">
                    <label>状态:</label>
                    <span>{{ selectedBanner.active ? '启用' : '停用' }}</span>
                  </div>
                  <div class="info-item">
                    <label>排序:</label>
                    <span>{{ selectedBanner.sort }}</span>
                  </div>
                  <div class="info-item">
                    <label>创建时间:</label>
                    <span>{{ selectedBanner.createTime }}</span>
                  </div>
                </div>
              </div>
              <div class="info-section">
                <h4>数据统计</h4>
                <div class="stats-grid">
                  <div class="stat-item">
                    <div class="stat-value">{{ selectedBanner.views || 0 }}</div>
                    <div class="stat-label">浏览量</div>
                  </div>
                  <div class="stat-item">
                    <div class="stat-value">{{ selectedBanner.clicks || 0 }}</div>
                    <div class="stat-label">点击量</div>
                  </div>
                  <div class="stat-item">
                    <div class="stat-value">{{ calculateCTR(selectedBanner) }}%</div>
                    <div class="stat-label">点击率</div>
                  </div>
                </div>
              </div>
              <div class="info-section" v-if="selectedBanner.linkUrl">
                <h4>链接信息</h4>
                <div class="link-info">
                  <a :href="selectedBanner.linkUrl" target="_blank" class="link-url">
                    {{ selectedBanner.linkUrl }}
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" @click="closeDetailModal">关闭</button>
          <button class="btn btn-primary" @click="editBanner(selectedBanner)">编辑</button>
        </div>
      </div>
    </div>

    <!-- 批量上传对话框 -->
    <div v-if="showBatchUpload" class="modal-overlay" @click="closeBatchUpload">
      <div class="modal-dialog" @click.stop>
        <div class="modal-header">
          <h3>📤 批量上传轮播图</h3>
          <button class="close-btn" @click="closeBatchUpload">✕</button>
        </div>
        <div class="modal-body">
          <div class="batch-upload-area">
            <div class="upload-zone" @drop="handleBatchDrop" @dragover.prevent>
              <input type="file" ref="batchInput" multiple accept="image/*" style="display: none" @change="handleBatchUpload">
              <div class="upload-content">
                <div class="upload-icon">📁</div>
                <div class="upload-text">拖拽图片到此处或点击上传</div>
                <div class="upload-hint">支持同时上传多张图片，JPG、PNG格式</div>
                <button type="button" class="btn btn-primary" @click="$refs.batchInput.click()">
                  选择文件
                </button>
              </div>
            </div>
            <div v-if="batchFiles.length > 0" class="batch-preview">
              <h4>待上传文件 ({{ batchFiles.length }})</h4>
              <div class="file-list">
                <div v-for="(file, index) in batchFiles" :key="index" class="file-item">
                  <img :src="file.preview" :alt="file.name" class="file-thumb">
                  <div class="file-info">
                    <div class="file-name">{{ file.name }}</div>
                    <div class="file-size">{{ formatFileSize(file.size) }}</div>
                  </div>
                  <button class="btn btn-small btn-danger" @click="removeBatchFile(index)">删除</button>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" @click="closeBatchUpload">取消</button>
          <button class="btn btn-primary" @click="confirmBatchUpload" :disabled="batchFiles.length === 0 || batchUploading">
            {{ batchUploading ? '上传中...' : `确认上传 (${batchFiles.length})` }}
          </button>
        </div>
      </div>
    </div>

    <!-- 批量操作对话框 -->
    <div v-if="showBatchActionsModal" class="modal-overlay" @click="closeBatchActions">
      <div class="modal-dialog" @click.stop>
        <div class="modal-header">
          <h3>⚙️ 批量操作</h3>
          <button class="close-btn" @click="closeBatchActions">✕</button>
        </div>
        <div class="modal-body">
          <div class="batch-actions">
            <div class="selected-info">
              <p>已选择 {{ selectedBanners.length }} 个轮播图</p>
            </div>
            <div class="action-list">
              <button class="action-item" @click="batchEnable">
                <span class="action-icon">✅</span>
                <div class="action-content">
                  <div class="action-title">批量启用</div>
                  <div class="action-desc">启用所有选中的轮播图</div>
                </div>
              </button>
              <button class="action-item" @click="batchDisable">
                <span class="action-icon">🚫</span>
                <div class="action-content">
                  <div class="action-title">批量停用</div>
                  <div class="action-desc">停用所有选中的轮播图</div>
                </div>
              </button>
              <button class="action-item" @click="batchDelete">
                <span class="action-icon">🗑️</span>
                <div class="action-content">
                  <div class="action-title">批量删除</div>
                  <div class="action-desc">删除所有选中的轮播图</div>
                </div>
              </button>
              <button class="action-item" @click="batchExport">
                <span class="action-icon">📥</span>
                <div class="action-content">
                  <div class="action-title">导出数据</div>
                  <div class="action-desc">导出选中轮播图的信息</div>
                </div>
              </button>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" @click="closeBatchActions">取消</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'

// 响应式数据
const loading = ref(false)
const saving = ref(false)
const showAddDialog = ref(false)
const showInactive = ref(false)
const isEdit = ref(false)
const showDetailModal = ref(false)
const showBatchUpload = ref(false)
const showBatchActionsModal = ref(false)
const selectedBanner = ref(null)
const selectedBanners = ref([])
const searchQuery = ref('')
const currentPage = ref(1)
const pageSize = 10
const batchFiles = ref([])
const batchUploading = ref(false)

// 统计数据
const totalViews = ref(128500)
const todayViews = ref(2580)
const clickCount = ref(8920)
const clickRate = computed(() => clickCount.value > 0 ? ((clickCount.value / totalViews.value) * 100).toFixed(2) : 0)
const lastUpdateTime = ref('2024-09-27 15:30')

const bannerList = ref([
  {
    id: 1,
    title: '春季新品上市',
    subtitle: '限时优惠，抢购从速',
    type: 'image',
    image: 'https://picsum.photos/750/350?random=1',
    active: true,
    sort: 1,
    linkUrl: '/products/spring-collection',
    createTime: '2024-03-01 10:00:00',
    views: 25680,
    clicks: 2156,
    updateTime: '2024-09-26 14:20:00'
  },
  {
    id: 2,
    title: '夏日清仓大促',
    subtitle: '全场五折起，错过再等一年',
    type: 'image',
    image: 'https://picsum.photos/750/350?random=2',
    active: true,
    sort: 2,
    linkUrl: '/promotions/summer-sale',
    createTime: '2024-03-02 14:30:00',
    views: 32450,
    clicks: 3892,
    updateTime: '2024-09-27 09:15:00'
  },
  {
    id: 3,
    title: '会员专享福利',
    subtitle: '成为会员即享专属优惠',
    type: 'image',
    image: 'https://picsum.photos/750/350?random=3',
    active: false,
    sort: 3,
    linkUrl: '/membership',
    createTime: '2024-03-03 09:15:00',
    views: 12890,
    clicks: 956,
    updateTime: '2024-09-25 16:30:00'
  },
  {
    id: 4,
    title: '品质生活专区',
    subtitle: '精选好物，品质保证',
    type: 'image',
    image: 'https://picsum.photos/750/350?random=4',
    active: true,
    sort: 4,
    linkUrl: '/categories/lifestyle',
    createTime: '2024-03-05 11:20:00',
    views: 18750,
    clicks: 1247,
    updateTime: '2024-09-27 11:45:00'
  },
  {
    id: 5,
    title: '限时秒杀活动',
    subtitle: '每日精选，限量抢购',
    type: 'image',
    image: 'https://picsum.photos/750/350?random=5',
    active: true,
    sort: 5,
    linkUrl: '/flash-sale',
    createTime: '2024-03-08 16:45:00',
    views: 45260,
    clicks: 5890,
    updateTime: '2024-09-27 15:30:00'
  }
])

const bannerForm = reactive({
  id: null,
  title: '',
  subtitle: '',
  type: 'image',
  image: '',
  linkUrl: '',
  sort: 1,
  active: true
})

// 重新定义的计算属性
const activeBanners = computed(() => {
  return bannerList.value
    .filter(banner => banner.active)
    .sort((a, b) => a.sort - b.sort)
})

// 方法
const refreshBanners = async () => {
  loading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 1000))
    console.log('轮播图数据刷新成功')
  } catch (error) {
    console.error('刷新失败：', error.message)
  } finally {
    loading.value = false
  }
}

const previewHomepage = () => {
  console.log('预览功能开发中...')
}

const editBanner = (banner) => {
  isEdit.value = true
  Object.assign(bannerForm, banner)
  showAddDialog.value = true
}

const deleteBanner = async (banner) => {
  if (confirm(`确定要删除轮播图"${banner.title}"吗？`)) {
    const index = bannerList.value.findIndex(b => b.id === banner.id)
    if (index > -1) {
      bannerList.value.splice(index, 1)
      console.log('删除成功')
    }
  }
}

const updateBannerStatus = (banner) => {
  console.log(`轮播图"${banner.title}"${banner.active ? '已启用' : '已停用'}`)
}

const saveBanner = async () => {
  saving.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 1000))

    if (isEdit.value) {
      const index = bannerList.value.findIndex(b => b.id === bannerForm.id)
      if (index > -1) {
        bannerList.value[index] = { ...bannerForm }
      }
      console.log('更新成功')
    } else {
      const newBanner = {
        ...bannerForm,
        id: Date.now(),
        createTime: new Date().toLocaleString()
      }
      bannerList.value.push(newBanner)
      console.log('添加成功')
    }

    showAddDialog.value = false
    resetForm()
  } catch (error) {
    console.error('保存失败：', error.message)
  } finally {
    saving.value = false
  }
}

const resetForm = () => {
  Object.assign(bannerForm, {
    id: null,
    title: '',
    subtitle: '',
    type: 'image',
    image: '',
    linkUrl: '',
    sort: 1,
    active: true
  })
  isEdit.value = false
}

const handleDialogClose = () => {
  resetForm()
  showAddDialog.value = false
}

// 新增方法
const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString('zh-CN')
}

const getRelativeTime = (dateString) => {
  const now = new Date()
  const date = new Date(dateString)
  const diffMs = now - date
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
  const diffDays = Math.floor(diffHours / 24)

  if (diffDays > 0) {
    return `${diffDays}天前`
  } else if (diffHours > 0) {
    return `${diffHours}小时前`
  } else {
    return '刚刚'
  }
}

const calculateCTR = (banner) => {
  if (!banner.views || banner.views === 0) return 0
  return ((banner.clicks / banner.views) * 100).toFixed(2)
}

const searchBanners = () => {
  currentPage.value = 1
}

const exportBanners = () => {
  const dataToExport = selectedBanners.value.length > 0
    ? bannerList.value.filter(banner => selectedBanners.value.includes(banner.id))
    : bannerList.value

  const csvContent = "data:text/csv;charset=utf-8,"
    + "ID,标题,副标题,类型,状态,排序,浏览量,点击量,点击率,创建时间\n"
    + dataToExport.map(banner =>
        `${banner.id},"${banner.title}","${banner.subtitle || ''}","${banner.type}","${banner.active ? '启用' : '停用'}",${banner.sort},${banner.views || 0},${banner.clicks || 0},${calculateCTR(banner)}%,"${banner.createTime}"`
      ).join("\n")

  const encodedUri = encodeURI(csvContent)
  const link = document.createElement("a")
  link.setAttribute("href", encodedUri)
  link.setAttribute("download", `轮播图数据_${new Date().toLocaleDateString()}.csv`)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)

  console.log('导出轮播图数据完成')
}

const viewBannerDetail = (banner) => {
  selectedBanner.value = banner
  showDetailModal.value = true
}

const closeDetailModal = () => {
  showDetailModal.value = false
  selectedBanner.value = null
}

const copyBanner = (banner) => {
  const newBanner = {
    ...banner,
    id: Date.now(),
    title: banner.title + ' (副本)',
    sort: bannerList.value.length + 1,
    createTime: new Date().toLocaleString(),
    views: 0,
    clicks: 0
  }
  bannerList.value.push(newBanner)
  console.log('轮播图复制成功')
}

const moveBanner = (banner, direction) => {
  const currentIndex = bannerList.value.findIndex(b => b.id === banner.id)
  if (currentIndex === -1) return

  let targetIndex
  if (direction === 'up' && currentIndex > 0) {
    targetIndex = currentIndex - 1
  } else if (direction === 'down' && currentIndex < bannerList.value.length - 1) {
    targetIndex = currentIndex + 1
  } else {
    return
  }

  // 交换排序值
  const currentSort = banner.sort
  const targetBanner = bannerList.value[targetIndex]
  banner.sort = targetBanner.sort
  targetBanner.sort = currentSort

  // 重新排序数组
  bannerList.value.sort((a, b) => a.sort - b.sort)
  console.log(`轮播图"${banner.title}"排序已调整`)
}

const toggleSelectAll = () => {
  if (allSelected.value) {
    selectedBanners.value = []
  } else {
    selectedBanners.value = paginatedBanners.value.map(banner => banner.id)
  }
}

const updateSelection = () => {
  // 选择状态更新
}

const showBatchActions = () => {
  showBatchActionsModal.value = true
}

const closeBatchActions = () => {
  showBatchActionsModal.value = false
}

const batchEnable = () => {
  selectedBanners.value.forEach(id => {
    const banner = bannerList.value.find(b => b.id === id)
    if (banner) banner.active = true
  })
  console.log(`已启用${selectedBanners.value.length}个轮播图`)
  closeBatchActions()
}

const batchDisable = () => {
  selectedBanners.value.forEach(id => {
    const banner = bannerList.value.find(b => b.id === id)
    if (banner) banner.active = false
  })
  console.log(`已停用${selectedBanners.value.length}个轮播图`)
  closeBatchActions()
}

const batchDelete = () => {
  if (confirm(`确定要删除选中的${selectedBanners.value.length}个轮播图吗？`)) {
    bannerList.value = bannerList.value.filter(banner => !selectedBanners.value.includes(banner.id))
    selectedBanners.value = []
    console.log('批量删除完成')
    closeBatchActions()
  }
}

const batchExport = () => {
  exportBanners()
  closeBatchActions()
}

const uploadImage = () => {
  document.querySelector('input[type="file"]').click()
}

const replaceImage = () => {
  document.querySelector('input[type="file"]').click()
}

const removeImage = () => {
  bannerForm.image = ''
}

const handleImageUpload = (event) => {
  const file = event.target.files[0]
  if (file) {
    const reader = new FileReader()
    reader.onload = (e) => {
      bannerForm.image = e.target.result
    }
    reader.readAsDataURL(file)
  }
}

const closeBatchUpload = () => {
  showBatchUpload.value = false
  batchFiles.value = []
}

const handleBatchUpload = (event) => {
  const files = Array.from(event.target.files)
  files.forEach(file => {
    if (file.type.startsWith('image/')) {
      const reader = new FileReader()
      reader.onload = (e) => {
        batchFiles.value.push({
          name: file.name,
          size: file.size,
          preview: e.target.result
        })
      }
      reader.readAsDataURL(file)
    }
  })
}

const handleBatchDrop = (event) => {
  event.preventDefault()
  const files = Array.from(event.dataTransfer.files)
  files.forEach(file => {
    if (file.type.startsWith('image/')) {
      const reader = new FileReader()
      reader.onload = (e) => {
        batchFiles.value.push({
          name: file.name,
          size: file.size,
          preview: e.target.result
        })
      }
      reader.readAsDataURL(file)
    }
  })
}

const removeBatchFile = (index) => {
  batchFiles.value.splice(index, 1)
}

const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

const confirmBatchUpload = async () => {
  batchUploading.value = true
  try {
    // 模拟批量上传
    await new Promise(resolve => setTimeout(resolve, 2000))

    // 添加到轮播图列表
    batchFiles.value.forEach((file, index) => {
      const newBanner = {
        id: Date.now() + index,
        title: file.name.replace(/\.[^/.]+$/, ""),
        subtitle: '',
        type: 'image',
        image: file.preview,
        linkUrl: '',
        sort: bannerList.value.length + index + 1,
        active: true,
        createTime: new Date().toLocaleString(),
        views: 0,
        clicks: 0
      }
      bannerList.value.push(newBanner)
    })

    console.log(`批量上传${batchFiles.value.length}个轮播图成功`)
    closeBatchUpload()
  } catch (error) {
    console.error('批量上传失败：', error.message)
  } finally {
    batchUploading.value = false
  }
}

// 计算属性
const filteredBanners = computed(() => {
  let result = bannerList.value

  // 搜索过滤
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(banner =>
      banner.title.toLowerCase().includes(query) ||
      banner.subtitle.toLowerCase().includes(query)
    )
  }

  // 状态过滤
  if (!showInactive.value) {
    result = result.filter(banner => banner.active)
  }

  return result.sort((a, b) => a.sort - b.sort)
})

const totalPages = computed(() => Math.ceil(filteredBanners.value.length / pageSize))
const startIndex = computed(() => (currentPage.value - 1) * pageSize)
const endIndex = computed(() => startIndex.value + pageSize)

const paginatedBanners = computed(() => {
  return filteredBanners.value.slice(startIndex.value, endIndex.value)
})

const allSelected = computed(() => {
  return selectedBanners.value.length === paginatedBanners.value.length && paginatedBanners.value.length > 0
})

onMounted(() => {
  refreshBanners()
})
</script>

<style scoped>
.banner-management {
  padding: 20px;
  background: #f5f5f5;
  min-height: calc(100vh - 64px);
}

.page-header {
  background: white;
  padding: 20px;
  border-radius: 8px;
  margin-bottom: 20px;
  box-shadow: 0 2px 12px rgba(0,0,0,0.1);
}

.page-header h1 {
  color: #2c3e50;
  margin-bottom: 8px;
  font-size: 24px;
}

.page-header p {
  color: #7f8c8d;
  margin: 0;
}

/* 统计卡片样式 */
.stats-section {
  margin-bottom: 20px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
}

.stat-card {
  background: white;
  padding: 24px;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0,0,0,0.1);
  display: flex;
  align-items: center;
  gap: 16px;
}

.stat-icon {
  font-size: 32px;
  width: 60px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 12px;
}

.stat-content {
  flex: 1;
}

.stat-value {
  font-size: 24px;
  font-weight: 700;
  color: #2c3e50;
  margin-bottom: 4px;
}

.stat-label {
  color: #7f8c8d;
  margin-bottom: 4px;
}

.stat-trend {
  font-size: 12px;
  font-weight: 600;
}

.stat-trend.positive {
  color: #27ae60;
}

.toolbar {
  background: white;
  padding: 15px 20px;
  border-radius: 8px;
  margin-bottom: 20px;
  box-shadow: 0 2px 12px rgba(0,0,0,0.1);
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
}

.toolbar-left, .toolbar-right {
  display: flex;
  gap: 12px;
  align-items: center;
}

.search-input {
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  width: 200px;
  font-size: 14px;
}

.btn {
  padding: 8px 16px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.2s ease;
}

.btn-primary {
  background: #007bff;
  color: white;
}

.btn-primary:hover {
  background: #0056b3;
}

.btn-secondary {
  background: #6c757d;
  color: white;
}

.btn-secondary:hover {
  background: #545b62;
}

.btn-danger {
  background: #dc3545;
  color: white;
}

.btn-danger:hover {
  background: #c82333;
}

.btn-small {
  padding: 4px 8px;
  font-size: 12px;
}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.banner-list {
  display: grid;
  grid-template-columns: 1fr 2fr;
  gap: 20px;
}

.banner-preview {
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0,0,0,0.1);
}

.preview-title {
  font-size: 16px;
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 15px;
}

.miniprogram-preview {
  border: 2px dashed #e0e0e0;
  border-radius: 8px;
  overflow: hidden;
}

.preview-swiper {
  width: 100%;
  height: 200px;
  position: relative;
}

.preview-slide {
  width: 100%;
  height: 100%;
  position: relative;
  overflow: hidden;
}

.preview-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.preview-content {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: linear-gradient(transparent, rgba(0,0,0,0.7));
  color: white;
  padding: 20px;
}

.preview-content h3 {
  margin: 0 0 5px 0;
  font-size: 18px;
}

.preview-content p {
  margin: 0;
  font-size: 14px;
  opacity: 0.9;
}

.management-list {
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0,0,0,0.1);
}

.list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.list-header h3 {
  margin: 0;
  color: #2c3e50;
}

.switch {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.switch input {
  opacity: 0;
  width: 0;
  height: 0;
}

.slider {
  position: relative;
  width: 44px;
  height: 24px;
  background-color: #ccc;
  border-radius: 24px;
  transition: 0.4s;
  cursor: pointer;
}

.slider:before {
  position: absolute;
  content: "";
  height: 18px;
  width: 18px;
  left: 3px;
  bottom: 3px;
  background-color: white;
  border-radius: 50%;
  transition: 0.4s;
}

.switch input:checked + .slider {
  background-color: #007bff;
}

.switch input:checked + .slider:before {
  transform: translateX(20px);
}

.switch.small .slider {
  width: 32px;
  height: 18px;
}

.switch.small .slider:before {
  height: 12px;
  width: 12px;
  left: 3px;
  bottom: 3px;
}

.switch.small input:checked + .slider:before {
  transform: translateX(14px);
}

.switch-text {
  font-size: 14px;
  color: #6c757d;
}

.data-table {
  border: 1px solid #e9ecef;
  border-radius: 8px;
  overflow: hidden;
}

.table-header, .table-row {
  display: grid;
  grid-template-columns: 40px 60px 100px 1fr 1fr 120px 100px 80px 60px 140px;
  gap: 8px;
  padding: 12px;
  align-items: center;
}

.table-header {
  background: #f8f9fa;
  font-weight: 600;
  color: #495057;
}

.table-row {
  border-top: 1px solid #e9ecef;
}

.table-row:hover {
  background: #f8f9fa;
}

.loading-row {
  padding: 40px;
  text-align: center;
  color: #6c757d;
}

.banner-thumb {
  width: 60px;
  height: 30px;
  border-radius: 4px;
  overflow: hidden;
}

.banner-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.tag {
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
}

.tag-success {
  background: #d4edda;
  color: #155724;
}

.tag-warning {
  background: #fff3cd;
  color: #856404;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.modal-dialog {
  background: white;
  border-radius: 8px;
  width: 90%;
  max-width: 600px;
  max-height: 80vh;
  overflow-y: auto;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  border-bottom: 1px solid #e9ecef;
}

.modal-header h3 {
  margin: 0;
  color: #2c3e50;
}

.close-btn {
  background: none;
  border: none;
  font-size: 20px;
  cursor: pointer;
  padding: 0;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.modal-body {
  padding: 20px;
}

.form-group {
  margin-bottom: 16px;
}

.form-group label {
  display: block;
  margin-bottom: 4px;
  font-weight: 500;
  color: #495057;
}

.form-group input {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #ced4da;
  border-radius: 4px;
  font-size: 14px;
}

.form-group input:focus {
  outline: none;
  border-color: #007bff;
  box-shadow: 0 0 0 2px rgba(0, 123, 255, 0.25);
}

.form-group small {
  display: block;
  margin-top: 4px;
  color: #6c757d;
  font-size: 12px;
}

.checkbox-label {
  display: flex !important;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}

.checkbox-label input {
  width: auto !important;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 20px;
  border-top: 1px solid #e9ecef;
}

/* 新增样式 */
.table-row.selected {
  background: #e3f2fd;
}

.banner-thumb {
  position: relative;
  cursor: pointer;
}

.thumb-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.2s;
  color: white;
  font-size: 14px;
}

.banner-thumb:hover .thumb-overlay {
  opacity: 1;
}

.title-content {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.title-text {
  font-weight: 500;
  color: #2c3e50;
}

.title-meta {
  font-size: 12px;
  color: #7f8c8d;
}

.stats-mini {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
}

.stat-label {
  color: #7f8c8d;
}

.stat-value {
  color: #2c3e50;
  font-weight: 500;
}

.status-text {
  font-size: 12px;
  color: #7f8c8d;
  margin-top: 4px;
  text-align: center;
}

.sort-controls {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}

.sort-btn {
  background: none;
  border: none;
  padding: 2px;
  cursor: pointer;
  font-size: 12px;
  opacity: 0.7;
  transition: opacity 0.2s;
}

.sort-btn:hover:not(:disabled) {
  opacity: 1;
}

.sort-btn:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

.action-buttons {
  display: flex;
  gap: 4px;
}

.action-btn {
  padding: 6px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  transition: background-color 0.2s;
  min-width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f8f9fa;
}

.action-btn:hover {
  background: #e9ecef;
}

.pagination {
  padding: 20px;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 16px;
  border-top: 1px solid #e9ecef;
}

.page-btn {
  padding: 8px 16px;
  border: 1px solid #ddd;
  border-radius: 4px;
  background: white;
  cursor: pointer;
  transition: all 0.2s;
}

.page-btn:hover:not(:disabled) {
  background: #f8f9fa;
  border-color: #007bff;
}

.page-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.page-info {
  color: #7f8c8d;
  font-size: 14px;
}

/* 图片上传样式 */
.image-upload-area {
  margin-bottom: 16px;
}

.image-preview {
  position: relative;
  display: inline-block;
}

.image-preview img {
  width: 200px;
  height: 100px;
  object-fit: cover;
  border-radius: 8px;
  border: 2px solid #e9ecef;
}

.image-actions {
  position: absolute;
  top: 8px;
  right: 8px;
  display: flex;
  gap: 4px;
}

.upload-placeholder {
  width: 200px;
  height: 100px;
  border: 2px dashed #ddd;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: border-color 0.2s;
}

.upload-placeholder:hover {
  border-color: #007bff;
  background: #f8f9fa;
}

.upload-icon {
  font-size: 32px;
  margin-bottom: 8px;
}

.upload-text {
  font-weight: 500;
  color: #495057;
  margin-bottom: 4px;
}

.upload-hint {
  font-size: 12px;
  color: #6c757d;
}

.form-group-alt {
  margin-top: 12px;
}

.form-group-alt label {
  font-size: 14px;
  color: #6c757d;
}

/* 详情模态框样式 */
.detail-modal {
  max-width: 800px;
}

.banner-detail {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.detail-image img {
  width: 100%;
  height: 200px;
  object-fit: cover;
  border-radius: 8px;
}

.info-section {
  margin-bottom: 20px;
}

.info-section h4 {
  margin-bottom: 12px;
  color: #2c3e50;
  border-bottom: 1px solid #e9ecef;
  padding-bottom: 8px;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 12px;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.info-item label {
  font-size: 12px;
  color: #6c757d;
  font-weight: 500;
}

.info-item span {
  color: #2c3e50;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  text-align: center;
}

.link-url {
  color: #007bff;
  text-decoration: none;
  word-break: break-all;
}

.link-url:hover {
  text-decoration: underline;
}

/* 批量上传样式 */
.batch-upload-area {
  padding: 20px 0;
}

.upload-zone {
  border: 2px dashed #ddd;
  border-radius: 8px;
  padding: 40px;
  text-align: center;
  margin-bottom: 20px;
  transition: border-color 0.2s;
}

.upload-zone:hover {
  border-color: #007bff;
  background: #f8f9fa;
}

.upload-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.batch-preview h4 {
  margin-bottom: 16px;
  color: #2c3e50;
}

.file-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 12px;
}

.file-item {
  border: 1px solid #e9ecef;
  border-radius: 8px;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.file-thumb {
  width: 100%;
  height: 100px;
  object-fit: cover;
  border-radius: 4px;
}

.file-info {
  flex: 1;
}

.file-name {
  font-weight: 500;
  color: #2c3e50;
  margin-bottom: 4px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.file-size {
  font-size: 12px;
  color: #6c757d;
}

/* 批量操作样式 */
.batch-actions {
  padding: 20px 0;
}

.selected-info {
  text-align: center;
  margin-bottom: 20px;
  padding: 16px;
  background: #f8f9fa;
  border-radius: 8px;
}

.action-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 12px;
}

.action-item {
  border: 1px solid #e9ecef;
  border-radius: 8px;
  padding: 16px;
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  transition: all 0.2s;
  background: white;
}

.action-item:hover {
  border-color: #007bff;
  background: #f8f9fa;
}

.action-icon {
  font-size: 24px;
  width: 40px;
  text-align: center;
}

.action-content {
  flex: 1;
}

.action-title {
  font-weight: 500;
  color: #2c3e50;
  margin-bottom: 4px;
}

.action-desc {
  font-size: 12px;
  color: #6c757d;
}

@media (max-width: 768px) {
  .banner-list {
    grid-template-columns: 1fr;
  }

  .toolbar {
    flex-direction: column;
    gap: 8px;
  }

  .toolbar-left, .toolbar-right {
    flex-direction: column;
    gap: 8px;
    width: 100%;
  }

  .search-input {
    width: 100%;
  }

  .table-header, .table-row {
    grid-template-columns: 1fr;
    gap: 4px;
  }

  .modal-dialog {
    width: 95%;
    margin: 20px;
  }

  .banner-detail {
    grid-template-columns: 1fr;
  }

  .stats-grid {
    grid-template-columns: 1fr;
  }

  .file-list {
    grid-template-columns: 1fr;
  }

  .action-list {
    grid-template-columns: 1fr;
  }
}
</style>