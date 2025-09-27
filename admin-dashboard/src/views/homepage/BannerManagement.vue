<template>
  <div class="banner-management">
    <!-- 页面标题 -->
    <div class="page-header">
      <h1>🎨 轮播图管理</h1>
      <p>管理首页轮播图，支持图片、视频、链接设置，实时同步到小程序</p>
    </div>

    <!-- 操作工具栏 -->
    <div class="toolbar">
      <el-button type="primary" @click="showAddDialog" :icon="Plus">
        添加轮播图
      </el-button>
      <el-button @click="previewHomepage" :icon="View">
        预览首页效果
      </el-button>
      <el-button @click="refreshBanners" :icon="Refresh" :loading="loading">
        刷新数据
      </el-button>
    </div>

    <!-- 轮播图列表 -->
    <div class="banner-list">
      <div class="banner-preview">
        <div class="preview-title">📱 小程序预览效果</div>
        <div class="miniprogram-preview">
          <swiper
            class="preview-swiper"
            :pagination="{ clickable: true }"
            :autoplay="{ delay: 3000 }"
            :modules="[Pagination, Autoplay]"
          >
            <swiper-slide v-for="banner in activeBanners" :key="banner.id">
              <div class="preview-slide">
                <img
                  v-if="banner.type === 'image'"
                  :src="banner.image"
                  :alt="banner.title"
                  class="preview-image"
                />
                <video
                  v-else-if="banner.type === 'video'"
                  :src="banner.videoUrl"
                  :poster="banner.image"
                  class="preview-video"
                  muted
                  loop
                  autoplay
                />
                <div class="preview-content">
                  <div class="preview-title-text">{{ banner.title }}</div>
                  <div class="preview-subtitle">{{ banner.subtitle }}</div>
                </div>
              </div>
            </swiper-slide>
          </swiper>
        </div>
      </div>

      <!-- 管理列表 -->
      <div class="management-list">
        <div class="list-header">
          <h3>🛠️ 轮播图管理列表</h3>
          <div class="list-actions">
            <el-switch
              v-model="showInactive"
              active-text="显示已停用"
              inactive-text="仅显示启用"
            />
          </div>
        </div>

        <!-- 拖拽排序 -->
        <draggable
          v-model="bannerList"
          @change="onSortChange"
          item-key="id"
          class="draggable-list"
          handle=".drag-handle"
        >
          <template #item="{ element: banner, index }">
            <div
              class="banner-item"
              :class="{
                'inactive': !banner.active,
                'dragging': banner.isDragging
              }"
            >
              <!-- 拖拽手柄 -->
              <div class="drag-handle">
                <el-icon><rank /></el-icon>
              </div>

              <!-- 序号 -->
              <div class="banner-order">
                {{ index + 1 }}
              </div>

              <!-- 预览图 -->
              <div class="banner-preview-thumb">
                <img :src="banner.image" :alt="banner.title" />
                <div v-if="banner.type === 'video'" class="video-indicator">🎬</div>
              </div>

              <!-- 基本信息 -->
              <div class="banner-info">
                <div class="banner-title">
                  <el-tag :type="banner.active ? 'success' : 'info'" size="small">
                    {{ banner.active ? '启用' : '停用' }}
                  </el-tag>
                  <strong>{{ banner.title }}</strong>
                </div>
                <div class="banner-subtitle">{{ banner.subtitle }}</div>
                <div class="banner-meta">
                  <span class="meta-item">类型: {{ banner.type === 'image' ? '图片' : '视频' }}</span>
                  <span class="meta-item">创建: {{ formatDate(banner.createdAt) }}</span>
                  <span class="meta-item" v-if="banner.link">链接: {{ banner.link }}</span>
                </div>
              </div>

              <!-- 状态和数据 -->
              <div class="banner-stats">
                <div class="stat-item">
                  <span class="stat-label">点击量</span>
                  <span class="stat-value">{{ banner.clickCount || 0 }}</span>
                </div>
                <div class="stat-item">
                  <span class="stat-label">展示量</span>
                  <span class="stat-value">{{ banner.viewCount || 0 }}</span>
                </div>
                <div class="stat-item">
                  <span class="stat-label">点击率</span>
                  <span class="stat-value">{{ calculateClickRate(banner) }}%</span>
                </div>
              </div>

              <!-- 操作按钮 -->
              <div class="banner-actions">
                <el-button size="small" @click="previewBanner(banner)" :icon="View">
                  预览
                </el-button>
                <el-button size="small" @click="editBanner(banner)" :icon="Edit">
                  编辑
                </el-button>
                <el-button
                  size="small"
                  :type="banner.active ? 'warning' : 'success'"
                  @click="toggleBannerStatus(banner)"
                >
                  {{ banner.active ? '停用' : '启用' }}
                </el-button>
                <el-button
                  size="small"
                  type="danger"
                  @click="deleteBanner(banner)"
                  :icon="Delete"
                >
                  删除
                </el-button>
              </div>
            </div>
          </template>
        </draggable>

        <!-- 空状态 -->
        <div v-if="bannerList.length === 0" class="empty-state">
          <div class="empty-icon">🎨</div>
          <div class="empty-text">还没有轮播图</div>
          <div class="empty-desc">点击上方按钮添加第一个轮播图</div>
        </div>
      </div>
    </div>

    <!-- 添加/编辑弹窗 -->
    <el-dialog
      v-model="showDialog"
      :title="isEdit ? '编辑轮播图' : '添加轮播图'"
      width="800px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="bannerFormRef"
        :model="bannerForm"
        :rules="bannerRules"
        label-width="100px"
      >
        <el-tabs v-model="activeTab">
          <!-- 基本信息 -->
          <el-tab-pane label="📝 基本信息" name="basic">
            <el-form-item label="轮播图标题" prop="title" required>
              <el-input
                v-model="bannerForm.title"
                placeholder="请输入轮播图标题，将显示在小程序中"
                maxlength="50"
                show-word-limit
              />
            </el-form-item>

            <el-form-item label="副标题" prop="subtitle">
              <el-input
                v-model="bannerForm.subtitle"
                placeholder="请输入副标题（可选）"
                maxlength="100"
                show-word-limit
              />
            </el-form-item>

            <el-form-item label="内容类型" prop="type" required>
              <el-radio-group v-model="bannerForm.type">
                <el-radio label="image">📷 图片轮播</el-radio>
                <el-radio label="video">🎬 视频轮播</el-radio>
              </el-radio-group>
            </el-form-item>

            <el-form-item label="状态" prop="active">
              <el-switch
                v-model="bannerForm.active"
                active-text="启用"
                inactive-text="停用"
              />
              <span class="form-help">停用后不会在小程序中显示</span>
            </el-form-item>
          </el-tab-pane>

          <!-- 媒体内容 -->
          <el-tab-pane label="🖼️ 媒体内容" name="media">
            <!-- 图片上传 -->
            <el-form-item label="主图片" prop="image" required>
              <div class="media-upload">
                <el-upload
                  class="banner-upload"
                  :action="uploadUrl"
                  :headers="uploadHeaders"
                  :on-success="onImageSuccess"
                  :on-error="onUploadError"
                  :before-upload="beforeImageUpload"
                  :show-file-list="false"
                  accept="image/*"
                >
                  <div v-if="bannerForm.image" class="uploaded-image">
                    <img :src="bannerForm.image" alt="轮播图" />
                    <div class="image-overlay">
                      <el-button size="small" @click.stop="removeImage">删除</el-button>
                    </div>
                  </div>
                  <div v-else class="upload-placeholder">
                    <el-icon class="upload-icon"><upload-filled /></el-icon>
                    <div class="upload-text">点击上传图片</div>
                    <div class="upload-tip">建议尺寸: 750x350px，支持 JPG、PNG 格式</div>
                  </div>
                </el-upload>
              </div>
            </el-form-item>

            <!-- 视频上传（仅视频类型） -->
            <el-form-item
              v-if="bannerForm.type === 'video'"
              label="视频文件"
              prop="videoUrl"
            >
              <div class="media-upload">
                <el-upload
                  class="video-upload"
                  :action="uploadUrl"
                  :headers="uploadHeaders"
                  :on-success="onVideoSuccess"
                  :on-error="onUploadError"
                  :before-upload="beforeVideoUpload"
                  :show-file-list="false"
                  accept="video/*"
                >
                  <div v-if="bannerForm.videoUrl" class="uploaded-video">
                    <video :src="bannerForm.videoUrl" controls />
                    <div class="video-overlay">
                      <el-button size="small" @click.stop="removeVideo">删除</el-button>
                    </div>
                  </div>
                  <div v-else class="upload-placeholder">
                    <el-icon class="upload-icon"><video-camera /></el-icon>
                    <div class="upload-text">点击上传视频</div>
                    <div class="upload-tip">支持 MP4 格式，建议时长不超过30秒</div>
                  </div>
                </el-upload>
              </div>
            </el-form-item>
          </el-tab-pane>

          <!-- 链接设置 -->
          <el-tab-pane label="🔗 链接设置" name="link">
            <el-form-item label="点击行为" prop="actionType">
              <el-radio-group v-model="bannerForm.actionType">
                <el-radio label="none">无链接</el-radio>
                <el-radio label="page">跳转页面</el-radio>
                <el-radio label="product">商品详情</el-radio>
                <el-radio label="category">商品分类</el-radio>
                <el-radio label="external">外部链接</el-radio>
              </el-radio-group>
            </el-form-item>

            <!-- 页面跳转 -->
            <el-form-item
              v-if="bannerForm.actionType === 'page'"
              label="目标页面"
              prop="targetPage"
            >
              <el-select v-model="bannerForm.targetPage" placeholder="选择跳转页面">
                <el-option label="商品列表" value="/pages/product-list/product-list" />
                <el-option label="用户中心" value="/pages/profile/profile" />
                <el-option label="购物车" value="/pages/cart/cart" />
                <el-option label="订单列表" value="/pages/orders/orders" />
                <el-option label="会员中心" value="/pages/member/member" />
                <el-option label="优惠券" value="/pages/coupon/coupon" />
              </el-select>
            </el-form-item>

            <!-- 商品详情 -->
            <el-form-item
              v-if="bannerForm.actionType === 'product'"
              label="目标商品"
              prop="targetProduct"
            >
              <el-select
                v-model="bannerForm.targetProduct"
                placeholder="搜索选择商品"
                filterable
                remote
                :remote-method="searchProducts"
                :loading="searchLoading"
              >
                <el-option
                  v-for="product in productOptions"
                  :key="product.id"
                  :label="product.name"
                  :value="product.id"
                />
              </el-select>
            </el-form-item>

            <!-- 商品分类 -->
            <el-form-item
              v-if="bannerForm.actionType === 'category'"
              label="目标分类"
              prop="targetCategory"
            >
              <el-cascader
                v-model="bannerForm.targetCategory"
                :options="categoryOptions"
                :props="{ checkStrictly: true }"
                placeholder="选择商品分类"
              />
            </el-form-item>

            <!-- 外部链接 -->
            <el-form-item
              v-if="bannerForm.actionType === 'external'"
              label="外部链接"
              prop="externalUrl"
            >
              <el-input
                v-model="bannerForm.externalUrl"
                placeholder="请输入完整的网址，如：https://example.com"
              />
            </el-form-item>
          </el-tab-pane>

          <!-- 高级设置 -->
          <el-tab-pane label="⚙️ 高级设置" name="advanced">
            <el-form-item label="显示时间">
              <el-date-picker
                v-model="bannerForm.displayTime"
                type="datetimerange"
                range-separator="至"
                start-placeholder="开始时间"
                end-placeholder="结束时间"
                format="YYYY-MM-DD HH:mm:ss"
                value-format="YYYY-MM-DD HH:mm:ss"
              />
              <div class="form-help">不设置则永久显示</div>
            </el-form-item>

            <el-form-item label="目标用户">
              <el-checkbox-group v-model="bannerForm.targetUsers">
                <el-checkbox label="all">所有用户</el-checkbox>
                <el-checkbox label="new">新用户</el-checkbox>
                <el-checkbox label="member">会员用户</el-checkbox>
                <el-checkbox label="vip">VIP用户</el-checkbox>
              </el-checkbox-group>
            </el-form-item>

            <el-form-item label="显示平台">
              <el-checkbox-group v-model="bannerForm.platforms">
                <el-checkbox label="miniprogram">微信小程序</el-checkbox>
                <el-checkbox label="h5">H5页面</el-checkbox>
                <el-checkbox label="app">APP应用</el-checkbox>
              </el-checkbox-group>
            </el-form-item>
          </el-tab-pane>
        </el-tabs>
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="showDialog = false">取消</el-button>
          <el-button @click="previewBannerForm" :icon="View">预览效果</el-button>
          <el-button type="primary" @click="saveBanner" :loading="saving">
            {{ isEdit ? '保存修改' : '添加轮播图' }}
          </el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 预览弹窗 -->
    <el-dialog v-model="showPreviewDialog" title="轮播图预览" width="400px">
      <div class="preview-container">
        <div class="preview-phone">
          <div class="preview-banner">
            <img v-if="previewData.image" :src="previewData.image" alt="预览" />
            <div class="preview-overlay">
              <div class="preview-title">{{ previewData.title }}</div>
              <div class="preview-subtitle">{{ previewData.subtitle }}</div>
            </div>
          </div>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, View, Refresh, Edit, Delete, Rank, UploadFilled, VideoCamera } from '@element-plus/icons-vue'
import { Swiper, SwiperSlide } from 'swiper/vue'
import { Pagination, Autoplay } from 'swiper/modules'
import draggable from 'vuedraggable'
import 'swiper/css'
import 'swiper/css/pagination'
import 'swiper/css/autoplay'
// import api, { frontendSyncApi } from '@/utils/api'

// 响应式数据
const loading = ref(false)
const saving = ref(false)
const showDialog = ref(false)
const showPreviewDialog = ref(false)
const showInactive = ref(false)
const isEdit = ref(false)
const activeTab = ref('basic')
const searchLoading = ref(false)

const bannerList = ref([
  {
    id: 1,
    title: '春季新品上市',
    subtitle: '限时优惠，抢购从速',
    type: 'image',
    image: 'https://picsum.photos/750/350?random=1',
    active: true,
    clickCount: 156,
    viewCount: 2340,
    createdAt: '2024-03-01 10:00:00',
    actionType: 'category',
    targetCategory: ['electronics', 'phones']
  },
  {
    id: 2,
    title: '品质生活节',
    subtitle: '精选好货，品质保证',
    type: 'image',
    image: 'https://picsum.photos/750/350?random=2',
    active: true,
    clickCount: 89,
    viewCount: 1890,
    createdAt: '2024-03-02 14:30:00',
    actionType: 'product',
    targetProduct: 'product_123'
  }
])

const bannerForm = reactive({
  title: '',
  subtitle: '',
  type: 'image',
  image: '',
  videoUrl: '',
  active: true,
  actionType: 'none',
  targetPage: '',
  targetProduct: '',
  targetCategory: [],
  externalUrl: '',
  displayTime: [],
  targetUsers: ['all'],
  platforms: ['miniprogram']
})

const previewData = reactive({
  title: '',
  subtitle: '',
  image: ''
})

const productOptions = ref([])
const categoryOptions = ref([
  {
    value: 'electronics',
    label: '数码电子',
    children: [
      { value: 'phones', label: '智能手机' },
      { value: 'computers', label: '电脑设备' }
    ]
  }
])

// 计算属性
const activeBanners = computed(() => {
  return bannerList.value.filter(banner => banner.active)
})

const uploadUrl = computed(() => '/api/upload/single')
const uploadHeaders = computed(() => ({
  'Authorization': `Bearer ${localStorage.getItem('admin_token')}`
}))

// 表单验证规则
const bannerRules = {
  title: [
    { required: true, message: '请输入轮播图标题', trigger: 'blur' }
  ],
  type: [
    { required: true, message: '请选择内容类型', trigger: 'change' }
  ],
  image: [
    { required: true, message: '请上传轮播图片', trigger: 'change' }
  ]
}

// 方法
const formatDate = (dateStr) => {
  return new Date(dateStr).toLocaleDateString()
}

const calculateClickRate = (banner) => {
  if (!banner.viewCount || banner.viewCount === 0) return 0
  return ((banner.clickCount || 0) / banner.viewCount * 100).toFixed(1)
}

const showAddDialog = () => {
  isEdit.value = false
  resetForm()
  showDialog.value = true
}

const editBanner = (banner) => {
  isEdit.value = true
  Object.assign(bannerForm, banner)
  showDialog.value = true
}

const resetForm = () => {
  Object.assign(bannerForm, {
    title: '',
    subtitle: '',
    type: 'image',
    image: '',
    videoUrl: '',
    active: true,
    actionType: 'none',
    targetPage: '',
    targetProduct: '',
    targetCategory: [],
    externalUrl: '',
    displayTime: [],
    targetUsers: ['all'],
    platforms: ['miniprogram']
  })
}

const saveBanner = async () => {
  try {
    saving.value = true

    // 获取当前的轮播图列表
    const currentBanners = [...bannerList.value]

    if (isEdit.value) {
      // 更新现有轮播图
      const index = currentBanners.findIndex(b => b.id === bannerForm.id)
      if (index !== -1) {
        currentBanners[index] = {
          ...bannerForm,
          id: bannerForm.id,
          updatedAt: new Date().toISOString()
        }
      }
    } else {
      // 添加新轮播图
      const newId = Math.max(...currentBanners.map(b => b.id || 0), 0) + 1
      const newBanner = {
        ...bannerForm,
        id: newId,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        clickCount: 0,
        viewCount: 0
      }
      currentBanners.push(newBanner)
    }

    // 更新本地数据
    bannerList.value = currentBanners
    ElMessage.success(isEdit.value ? '轮播图更新成功' : '轮播图添加成功')
    showDialog.value = false

  } catch (error) {
    ElMessage.error('操作失败：' + error.message)
  } finally {
    saving.value = false
  }
}

const toggleBannerStatus = async (banner) => {
  try {
    banner.active = !banner.active
    // TODO: 调用状态更新API
    ElMessage.success(`轮播图已${banner.active ? '启用' : '停用'}`)
  } catch (error) {
    banner.active = !banner.active // 回滚状态
    ElMessage.error('状态更新失败：' + error.message)
  }
}

const deleteBanner = async (banner) => {
  try {
    await ElMessageBox.confirm('确定要删除这个轮播图吗？', '确认删除', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })

    // TODO: 调用删除API
    const index = bannerList.value.findIndex(item => item.id === banner.id)
    if (index > -1) {
      bannerList.value.splice(index, 1)
    }

    ElMessage.success('轮播图删除成功')
  } catch (error) {
    // 用户取消或删除失败
  }
}

const onSortChange = async () => {
  try {
    // 更新轮播图顺序
    const updatedBanners = bannerList.value.map((banner, index) => ({
      ...banner,
      sort: index + 1,
      updatedAt: new Date().toISOString()
    }))

    bannerList.value = updatedBanners
    ElMessage.success('排序已更新')
  } catch (error) {
    ElMessage.error('排序更新失败：' + error.message)
  }
}

const previewBanner = (banner) => {
  Object.assign(previewData, banner)
  showPreviewDialog.value = true
}

const previewBannerForm = () => {
  Object.assign(previewData, bannerForm)
  showPreviewDialog.value = true
}

const previewHomepage = () => {
  window.open('/preview/homepage', '_blank')
}

const refreshBanners = async () => {
  try {
    loading.value = true
    // 模拟刷新数据 - 这里可以调用真实的API
    ElMessage.success('轮播图数据已刷新')
  } catch (error) {
    ElMessage.error('刷新失败：' + error.message)
  } finally {
    loading.value = false
  }
}

// 文件上传处理
const beforeImageUpload = (file) => {
  const isImage = file.type.startsWith('image/')
  const isLt10M = file.size / 1024 / 1024 < 10

  if (!isImage) {
    ElMessage.error('只能上传图片文件!')
    return false
  }
  if (!isLt10M) {
    ElMessage.error('图片大小不能超过 10MB!')
    return false
  }
  return true
}

const beforeVideoUpload = (file) => {
  const isVideo = file.type.startsWith('video/')
  const isLt100M = file.size / 1024 / 1024 < 100

  if (!isVideo) {
    ElMessage.error('只能上传视频文件!')
    return false
  }
  if (!isLt100M) {
    ElMessage.error('视频大小不能超过 100MB!')
    return false
  }
  return true
}

const onImageSuccess = (response) => {
  if (response.success) {
    bannerForm.image = response.data.file.fileUrl
    ElMessage.success('图片上传成功')
  } else {
    ElMessage.error('图片上传失败：' + response.message)
  }
}

const onVideoSuccess = (response) => {
  if (response.success) {
    bannerForm.videoUrl = response.data.file.fileUrl
    ElMessage.success('视频上传成功')
  } else {
    ElMessage.error('视频上传失败：' + response.message)
  }
}

const onUploadError = (error) => {
  ElMessage.error('上传失败：' + error.message)
}

const removeImage = () => {
  bannerForm.image = ''
}

const removeVideo = () => {
  bannerForm.videoUrl = ''
}

const searchProducts = async (query) => {
  if (!query) return

  try {
    searchLoading.value = true
    // TODO: 调用商品搜索API
    productOptions.value = [
      { id: 'product_123', name: '示例商品1' },
      { id: 'product_456', name: '示例商品2' }
    ]
  } catch (error) {
    ElMessage.error('搜索失败：' + error.message)
  } finally {
    searchLoading.value = false
  }
}

// 生命周期
onMounted(() => {
  refreshBanners()
})
</script>

<style scoped>
.banner-management {
  padding: 20px;
}

.page-header {
  margin-bottom: 30px;
}

.page-header h1 {
  margin: 0 0 8px 0;
  color: #303133;
  font-size: 28px;
}

.page-header p {
  margin: 0;
  color: #606266;
  font-size: 14px;
}

.toolbar {
  display: flex;
  gap: 12px;
  margin-bottom: 20px;
}

.banner-list {
  display: grid;
  grid-template-columns: 380px 1fr;
  gap: 20px;
}

/* 预览区域 */
.banner-preview {
  background: white;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  height: fit-content;
  position: sticky;
  top: 20px;
}

.preview-title {
  font-size: 16px;
  font-weight: bold;
  margin-bottom: 15px;
  color: #303133;
}

.miniprogram-preview {
  width: 340px;
  height: 180px;
  border: 2px solid #e4e7ed;
  border-radius: 12px;
  overflow: hidden;
  position: relative;
}

.preview-swiper {
  width: 100%;
  height: 100%;
}

.preview-slide {
  width: 100%;
  height: 100%;
  position: relative;
}

.preview-image,
.preview-video {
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
  padding: 20px 15px 15px;
}

.preview-title-text {
  font-size: 16px;
  font-weight: bold;
  margin-bottom: 4px;
}

.preview-subtitle {
  font-size: 12px;
  opacity: 0.9;
}

/* 管理列表 */
.management-list {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  border-bottom: 1px solid #ebeef5;
}

.list-header h3 {
  margin: 0;
  color: #303133;
}

.draggable-list {
  padding: 10px;
}

.banner-item {
  display: flex;
  align-items: center;
  padding: 15px;
  border: 1px solid #ebeef5;
  border-radius: 8px;
  margin-bottom: 10px;
  background: white;
  transition: all 0.2s;
}

.banner-item:hover {
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.banner-item.inactive {
  opacity: 0.6;
  background: #fafafa;
}

.drag-handle {
  cursor: grab;
  color: #c0c4cc;
  margin-right: 10px;
  padding: 5px;
}

.drag-handle:active {
  cursor: grabbing;
}

.banner-order {
  width: 30px;
  height: 30px;
  background: #409eff;
  color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  margin-right: 15px;
}

.banner-preview-thumb {
  width: 120px;
  height: 60px;
  border-radius: 6px;
  overflow: hidden;
  margin-right: 15px;
  position: relative;
}

.banner-preview-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.video-indicator {
  position: absolute;
  top: 5px;
  right: 5px;
  background: rgba(0,0,0,0.7);
  color: white;
  padding: 2px 6px;
  border-radius: 3px;
  font-size: 12px;
}

.banner-info {
  flex: 1;
  margin-right: 15px;
}

.banner-title {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 6px;
}

.banner-subtitle {
  color: #606266;
  font-size: 14px;
  margin-bottom: 8px;
}

.banner-meta {
  display: flex;
  gap: 15px;
  font-size: 12px;
  color: #909399;
}

.banner-stats {
  display: flex;
  gap: 20px;
  margin-right: 15px;
}

.stat-item {
  text-align: center;
}

.stat-label {
  display: block;
  font-size: 12px;
  color: #909399;
  margin-bottom: 4px;
}

.stat-value {
  display: block;
  font-size: 16px;
  font-weight: bold;
  color: #409eff;
}

.banner-actions {
  display: flex;
  gap: 8px;
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: #909399;
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 16px;
}

.empty-text {
  font-size: 16px;
  margin-bottom: 8px;
}

.empty-desc {
  font-size: 14px;
}

/* 对话框样式 */
.media-upload {
  width: 100%;
}

.banner-upload,
.video-upload {
  width: 100%;
}

.uploaded-image,
.uploaded-video {
  position: relative;
  width: 300px;
  height: 150px;
  border-radius: 6px;
  overflow: hidden;
}

.uploaded-image img,
.uploaded-video video {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.image-overlay,
.video-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.2s;
}

.uploaded-image:hover .image-overlay,
.uploaded-video:hover .video-overlay {
  opacity: 1;
}

.upload-placeholder {
  width: 300px;
  height: 150px;
  border: 2px dashed #d9d9d9;
  border-radius: 6px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: border-color 0.2s;
}

.upload-placeholder:hover {
  border-color: #409eff;
}

.upload-icon {
  font-size: 28px;
  color: #8c939d;
  margin-bottom: 8px;
}

.upload-text {
  color: #606266;
  font-size: 14px;
  margin-bottom: 4px;
}

.upload-tip {
  color: #8c939d;
  font-size: 12px;
}

.form-help {
  font-size: 12px;
  color: #8c939d;
  margin-left: 10px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

/* 预览弹窗 */
.preview-container {
  display: flex;
  justify-content: center;
  padding: 20px;
}

.preview-phone {
  width: 320px;
  background: #f5f5f5;
  border-radius: 20px;
  padding: 20px;
}

.preview-banner {
  width: 100%;
  height: 160px;
  border-radius: 8px;
  overflow: hidden;
  position: relative;
}

.preview-banner img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.preview-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: linear-gradient(transparent, rgba(0,0,0,0.7));
  color: white;
  padding: 15px;
}

.preview-title {
  font-size: 14px;
  font-weight: bold;
  margin-bottom: 4px;
}

.preview-subtitle {
  font-size: 12px;
  opacity: 0.9;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .banner-list {
    grid-template-columns: 1fr;
  }

  .banner-preview {
    position: static;
  }
}

@media (max-width: 768px) {
  .banner-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 15px;
  }

  .banner-stats {
    width: 100%;
    justify-content: space-around;
  }

  .banner-actions {
    width: 100%;
    justify-content: center;
  }
}
</style>