<template>
  <div class="recommendation-management">
    <!-- 页面标题和操作 -->
    <div class="page-header">
      <div class="header-left">
        <h1>⭐ 推荐商品管理</h1>
        <p>管理首页推荐商品，支持多种推荐类型和自定义排序</p>
      </div>
      <div class="header-actions">
        <el-button type="primary" @click="showAddDialog = true">
          <el-icon><Plus /></el-icon>
          添加推荐
        </el-button>
        <el-button @click="saveOrder" :loading="saving">
          <el-icon><Check /></el-icon>
          保存排序
        </el-button>
        <el-button @click="refreshProducts" :loading="refreshing">
          <el-icon><Refresh /></el-icon>
          刷新商品
        </el-button>
      </div>
    </div>

    <!-- 推荐类型标签 -->
    <div class="recommendation-tabs">
      <el-tabs v-model="activeTab" @tab-change="handleTabChange">
        <el-tab-pane
          v-for="type in recommendationTypes"
          :key="type.key"
          :label="type.label"
          :name="type.key"
        >
          <template #label>
            <span>{{ type.icon }} {{ type.label }}</span>
          </template>
        </el-tab-pane>
      </el-tabs>
    </div>

    <!-- 小程序预览区域 -->
    <div class="preview-section">
      <div class="preview-header">
        <h3>📱 小程序首页推荐区预览</h3>
        <div class="preview-controls">
          <el-switch
            v-model="previewMode"
            active-text="实时预览"
            inactive-text="编辑模式"
          />
          <el-select v-model="previewType" placeholder="选择预览类型" style="width: 150px; margin-left: 12px;">
            <el-option
              v-for="type in recommendationTypes"
              :key="type.key"
              :label="type.label"
              :value="type.key"
            />
          </el-select>
        </div>
      </div>

      <div class="miniprogram-preview">
        <div class="preview-device">
          <div class="preview-screen">
            <div class="preview-status-bar">
              <span class="time">9:41</span>
              <span class="indicators">📶 📶 🔋</span>
            </div>

            <!-- 推荐商品区域预览 -->
            <div class="recommendation-preview">
              <div class="section-title">
                <span class="title-icon">{{ getCurrentTypeIcon() }}</span>
                <span class="title-text">{{ getCurrentTypeLabel() }}</span>
                <span class="more-link">更多 ></span>
              </div>

              <!-- 不同布局预览 -->
              <div class="products-container" :class="`layout-${getCurrentType()?.layout}`">
                <!-- 横向滚动布局 -->
                <div v-if="getCurrentType()?.layout === 'horizontal'" class="horizontal-products">
                  <div
                    v-for="product in getPreviewProducts().slice(0, 5)"
                    :key="product.id"
                    class="product-card horizontal"
                  >
                    <div class="product-image">
                      <img :src="product.images?.[0] || '/placeholder-product.jpg'" :alt="product.name" />
                      <div v-if="product.discount" class="discount-badge">{{ product.discount }}折</div>
                    </div>
                    <div class="product-info">
                      <div class="product-name">{{ product.name }}</div>
                      <div class="product-price">
                        <span class="current-price">¥{{ product.price }}</span>
                        <span v-if="product.originalPrice" class="original-price">¥{{ product.originalPrice }}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- 网格布局 -->
                <div v-else-if="getCurrentType()?.layout === 'grid'" class="grid-products">
                  <div
                    v-for="product in getPreviewProducts().slice(0, 6)"
                    :key="product.id"
                    class="product-card grid"
                  >
                    <div class="product-image">
                      <img :src="product.images?.[0] || '/placeholder-product.jpg'" :alt="product.name" />
                      <div v-if="product.discount" class="discount-badge">{{ product.discount }}折</div>
                    </div>
                    <div class="product-info">
                      <div class="product-name">{{ product.name }}</div>
                      <div class="product-price">
                        <span class="current-price">¥{{ product.price }}</span>
                        <span v-if="product.originalPrice" class="original-price">¥{{ product.originalPrice }}</span>
                      </div>
                      <div class="product-sales">已售{{ product.salesCount || 0 }}件</div>
                    </div>
                  </div>
                </div>

                <!-- 列表布局 -->
                <div v-else class="list-products">
                  <div
                    v-for="product in getPreviewProducts().slice(0, 3)"
                    :key="product.id"
                    class="product-card list"
                  >
                    <div class="product-image">
                      <img :src="product.images?.[0] || '/placeholder-product.jpg'" :alt="product.name" />
                      <div v-if="product.discount" class="discount-badge">{{ product.discount }}折</div>
                    </div>
                    <div class="product-info">
                      <div class="product-name">{{ product.name }}</div>
                      <div class="product-desc">{{ product.description || '暂无描述' }}</div>
                      <div class="product-price">
                        <span class="current-price">¥{{ product.price }}</span>
                        <span v-if="product.originalPrice" class="original-price">¥{{ product.originalPrice }}</span>
                        <span class="sales-count">已售{{ product.salesCount || 0 }}件</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 推荐商品管理列表 -->
    <div class="management-section">
      <div class="section-header">
        <h3>🔧 {{ getCurrentTypeLabel() }}管理</h3>
        <div class="section-actions">
          <el-input
            v-model="searchKeyword"
            placeholder="搜索商品..."
            style="width: 200px"
            clearable
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
          <el-select v-model="filterStatus" placeholder="状态筛选" style="width: 120px;">
            <el-option label="全部" value="" />
            <el-option label="启用" value="active" />
            <el-option label="禁用" value="inactive" />
          </el-select>
        </div>
      </div>

      <!-- 可拖拽的推荐列表 -->
      <div class="recommendation-list">
        <draggable
          v-model="currentRecommendations"
          group="recommendations"
          @start="drag = true"
          @end="drag = false"
          item-key="id"
          class="draggable-list"
        >
          <template #item="{ element: recommendation, index }">
            <div class="recommendation-card" :class="{ 'dragging': drag }">
              <div class="drag-handle">
                <el-icon><Rank /></el-icon>
              </div>

              <div class="recommendation-info">
                <div class="product-preview">
                  <div class="image-preview">
                    <img
                      :src="recommendation.product?.images?.[0] || '/placeholder-product.jpg'"
                      :alt="recommendation.product?.name"
                    />
                  </div>
                  <div class="info-details">
                    <div class="product-title">{{ recommendation.product?.name }}</div>
                    <div class="product-meta">
                      <span class="sort-order">排序: {{ index + 1 }}</span>
                      <span class="product-price">¥{{ recommendation.product?.price }}</span>
                      <span class="sales-count">销量: {{ recommendation.product?.salesCount || 0 }}</span>
                      <span class="status" :class="recommendation.status">
                        {{ recommendation.status === 'active' ? '✅ 启用' : '❌ 禁用' }}
                      </span>
                    </div>
                    <div class="recommendation-reason">
                      推荐理由: {{ recommendation.reason || '暂无' }}
                    </div>
                  </div>
                </div>
              </div>

              <div class="recommendation-actions">
                <el-button size="small" @click="editRecommendation(recommendation)">
                  <el-icon><Edit /></el-icon>
                  编辑
                </el-button>
                <el-button
                  size="small"
                  :type="recommendation.status === 'active' ? 'warning' : 'success'"
                  @click="toggleStatus(recommendation)"
                >
                  {{ recommendation.status === 'active' ? '禁用' : '启用' }}
                </el-button>
                <el-button
                  size="small"
                  type="danger"
                  @click="removeRecommendation(recommendation)"
                >
                  <el-icon><Delete /></el-icon>
                  移除
                </el-button>
              </div>
            </div>
          </template>
        </draggable>

        <!-- 空状态 -->
        <div v-if="currentRecommendations.length === 0" class="empty-state">
          <div class="empty-icon">📦</div>
          <div class="empty-text">暂无推荐商品</div>
          <el-button type="primary" @click="showAddDialog = true">添加推荐</el-button>
        </div>
      </div>
    </div>

    <!-- 添加/编辑推荐对话框 -->
    <el-dialog
      v-model="showAddDialog"
      :title="editingRecommendation ? '编辑推荐' : '添加推荐'"
      width="800px"
      @close="resetForm"
    >
      <el-form
        ref="recommendationFormRef"
        :model="recommendationForm"
        :rules="recommendationRules"
        label-width="100px"
      >
        <el-form-item label="推荐类型" prop="type">
          <el-select v-model="recommendationForm.type" placeholder="选择推荐类型" style="width: 100%;">
            <el-option
              v-for="type in recommendationTypes"
              :key="type.key"
              :label="type.label"
              :value="type.key"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="选择商品" prop="productId">
          <div class="product-selector">
            <el-input
              v-model="productSearchKeyword"
              placeholder="搜索商品..."
              @input="searchProducts"
              clearable
            >
              <template #prefix>
                <el-icon><Search /></el-icon>
              </template>
            </el-input>

            <div class="product-list">
              <div
                v-for="product in searchProductResults"
                :key="product.id"
                class="product-option"
                :class="{ 'selected': recommendationForm.productId === product.id }"
                @click="selectProduct(product)"
              >
                <div class="product-image">
                  <img :src="product.images?.[0] || '/placeholder-product.jpg'" :alt="product.name" />
                </div>
                <div class="product-info">
                  <div class="product-name">{{ product.name }}</div>
                  <div class="product-price">¥{{ product.price }}</div>
                  <div class="product-sales">销量: {{ product.salesCount || 0 }}</div>
                </div>
                <div v-if="recommendationForm.productId === product.id" class="selected-icon">
                  <el-icon><Check /></el-icon>
                </div>
              </div>
            </div>
          </div>
        </el-form-item>

        <el-form-item label="推荐理由">
          <el-input
            v-model="recommendationForm.reason"
            type="textarea"
            placeholder="请输入推荐理由（可选）"
            :rows="3"
            maxlength="100"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="权重设置">
          <el-slider
            v-model="recommendationForm.weight"
            :min="1"
            :max="100"
            show-input
            style="width: 100%;"
          />
          <div class="weight-tips">权重越高，排序越靠前（相同类型内）</div>
        </el-form-item>

        <el-form-item label="状态">
          <el-switch
            v-model="recommendationForm.isActive"
            active-text="启用"
            inactive-text="禁用"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="showAddDialog = false">取消</el-button>
          <el-button type="primary" @click="saveRecommendation" :loading="submitting">
            {{ editingRecommendation ? '更新' : '添加' }}
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Edit, Delete, Check, Search, Rank, Refresh } from '@element-plus/icons-vue'
import draggable from 'vuedraggable'
import api from '@/utils/api'

// 响应式数据
const recommendations = ref([])
const products = ref([])
const searchProductResults = ref([])
const activeTab = ref('hot')
const previewType = ref('hot')
const previewMode = ref(true)
const searchKeyword = ref('')
const productSearchKeyword = ref('')
const filterStatus = ref('')
const showAddDialog = ref(false)
const editingRecommendation = ref(null)
const drag = ref(false)
const saving = ref(false)
const submitting = ref(false)
const refreshing = ref(false)

// 推荐类型配置
const recommendationTypes = ref([
  {
    key: 'hot',
    label: '热销推荐',
    icon: '🔥',
    layout: 'horizontal',
    maxCount: 10
  },
  {
    key: 'new',
    label: '新品推荐',
    icon: '✨',
    layout: 'grid',
    maxCount: 8
  },
  {
    key: 'discount',
    label: '特价优惠',
    icon: '💰',
    layout: 'list',
    maxCount: 6
  },
  {
    key: 'featured',
    label: '精选好物',
    icon: '⭐',
    layout: 'grid',
    maxCount: 8
  }
])

// 表单数据
const recommendationForm = reactive({
  type: 'hot',
  productId: '',
  reason: '',
  weight: 50,
  isActive: true
})

// 表单验证规则
const recommendationRules = {
  type: [
    { required: true, message: '请选择推荐类型', trigger: 'change' }
  ],
  productId: [
    { required: true, message: '请选择商品', trigger: 'change' }
  ]
}

// 计算属性
const currentRecommendations = computed({
  get() {
    return recommendations.value
      .filter(rec => rec.type === activeTab.value)
      .filter(rec => {
        if (searchKeyword.value) {
          return rec.product?.name?.includes(searchKeyword.value)
        }
        return true
      })
      .filter(rec => {
        if (filterStatus.value) {
          return rec.status === filterStatus.value
        }
        return true
      })
      .sort((a, b) => (b.weight || 0) - (a.weight || 0))
  },
  set(newValue) {
    // 更新排序
    newValue.forEach((item, index) => {
      item.sortOrder = index
    })
  }
})

// 方法
const getCurrentType = () => {
  return recommendationTypes.value.find(type => type.key === previewType.value)
}

const getCurrentTypeIcon = () => {
  return getCurrentType()?.icon || '⭐'
}

const getCurrentTypeLabel = () => {
  return getCurrentType()?.label || '推荐商品'
}

const getPreviewProducts = () => {
  return recommendations.value
    .filter(rec => rec.type === previewType.value && rec.status === 'active')
    .sort((a, b) => (b.weight || 0) - (a.weight || 0))
    .map(rec => rec.product)
    .filter(Boolean)
}

const handleTabChange = (tabName) => {
  activeTab.value = tabName
  previewType.value = tabName
}

const loadRecommendations = async () => {
  try {
    const response = await api.get('/admin/recommendations')
    if (response.success) {
      recommendations.value = response.data
    }
  } catch (error) {
    console.error('加载推荐商品失败:', error)
    ElMessage.error('加载推荐商品失败')
  }
}

const loadProducts = async () => {
  try {
    const response = await api.get('/admin/products', {
      params: { page: 1, limit: 1000 }
    })
    if (response.success) {
      products.value = response.data.list || []
      searchProductResults.value = products.value.slice(0, 10)
    }
  } catch (error) {
    console.error('加载商品失败:', error)
  }
}

const searchProducts = () => {
  if (!productSearchKeyword.value) {
    searchProductResults.value = products.value.slice(0, 10)
    return
  }

  searchProductResults.value = products.value
    .filter(product =>
      product.name.includes(productSearchKeyword.value) ||
      product.description?.includes(productSearchKeyword.value)
    )
    .slice(0, 20)
}

const selectProduct = (product) => {
  recommendationForm.productId = product.id
}

const editRecommendation = (recommendation) => {
  editingRecommendation.value = recommendation
  recommendationForm.type = recommendation.type
  recommendationForm.productId = recommendation.productId
  recommendationForm.reason = recommendation.reason
  recommendationForm.weight = recommendation.weight
  recommendationForm.isActive = recommendation.status === 'active'
  showAddDialog.value = true
}

const saveRecommendation = async () => {
  submitting.value = true
  try {
    const recommendationData = {
      type: recommendationForm.type,
      productId: recommendationForm.productId,
      reason: recommendationForm.reason,
      weight: recommendationForm.weight,
      status: recommendationForm.isActive ? 'active' : 'inactive',
      sortOrder: editingRecommendation.value ? editingRecommendation.value.sortOrder : 999
    }

    let response
    if (editingRecommendation.value) {
      response = await api.put(`/admin/recommendations/${editingRecommendation.value.id}`, recommendationData)
    } else {
      response = await api.post('/admin/recommendations', recommendationData)
    }

    if (response.success) {
      ElMessage.success(editingRecommendation.value ? '推荐更新成功' : '推荐添加成功')
      showAddDialog.value = false
      resetForm()
      loadRecommendations()
    } else {
      ElMessage.error(response.message || '操作失败')
    }
  } catch (error) {
    console.error('保存推荐失败:', error)
    ElMessage.error('保存推荐失败')
  } finally {
    submitting.value = false
  }
}

const removeRecommendation = async (recommendation) => {
  try {
    await ElMessageBox.confirm(
      `确定要移除推荐商品"${recommendation.product?.name}"吗？`,
      '移除确认',
      {
        confirmButtonText: '确定移除',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    const response = await api.delete(`/admin/recommendations/${recommendation.id}`)
    if (response.success) {
      ElMessage.success('推荐移除成功')
      loadRecommendations()
    } else {
      ElMessage.error(response.message || '移除失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('移除推荐失败:', error)
      ElMessage.error('移除推荐失败')
    }
  }
}

const toggleStatus = async (recommendation) => {
  try {
    const newStatus = recommendation.status === 'active' ? 'inactive' : 'active'
    const response = await api.put(`/admin/recommendations/${recommendation.id}/status`, {
      status: newStatus
    })

    if (response.success) {
      recommendation.status = newStatus
      ElMessage.success(`推荐已${newStatus === 'active' ? '启用' : '禁用'}`)
    } else {
      ElMessage.error(response.message || '操作失败')
    }
  } catch (error) {
    console.error('切换状态失败:', error)
    ElMessage.error('操作失败')
  }
}

const saveOrder = async () => {
  saving.value = true
  try {
    const orderData = currentRecommendations.value.map((rec, index) => ({
      id: rec.id,
      sortOrder: index,
      weight: 100 - index // 根据位置设置权重
    }))

    const response = await api.put('/admin/recommendations/order', { recommendations: orderData })
    if (response.success) {
      ElMessage.success('排序保存成功')
      loadRecommendations()
    } else {
      ElMessage.error(response.message || '保存排序失败')
    }
  } catch (error) {
    console.error('保存排序失败:', error)
    ElMessage.error('保存排序失败')
  } finally {
    saving.value = false
  }
}

const refreshProducts = async () => {
  refreshing.value = true
  try {
    await loadProducts()
    ElMessage.success('商品数据刷新成功')
  } catch (error) {
    ElMessage.error('刷新失败')
  } finally {
    refreshing.value = false
  }
}

const resetForm = () => {
  editingRecommendation.value = null
  recommendationForm.type = 'hot'
  recommendationForm.productId = ''
  recommendationForm.reason = ''
  recommendationForm.weight = 50
  recommendationForm.isActive = true
  productSearchKeyword.value = ''
  searchProductResults.value = products.value.slice(0, 10)
}

// 监听器
watch(previewType, () => {
  // 预览类型改变时，可以做一些额外处理
})

// 生命周期
onMounted(() => {
  loadRecommendations()
  loadProducts()
})
</script>

<style scoped>
.recommendation-management {
  padding: 20px;
  background: #f5f5f5;
  min-height: 100vh;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.header-left h1 {
  margin: 0 0 5px 0;
  color: #303133;
  font-size: 24px;
}

.header-left p {
  margin: 0;
  color: #606266;
  font-size: 14px;
}

.header-actions {
  display: flex;
  gap: 12px;
}

.recommendation-tabs {
  margin-bottom: 20px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  padding: 0 20px;
}

.preview-section {
  margin-bottom: 30px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  overflow: hidden;
}

.preview-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  border-bottom: 1px solid #EBEEF5;
}

.preview-header h3 {
  margin: 0;
  color: #303133;
}

.preview-controls {
  display: flex;
  align-items: center;
}

.miniprogram-preview {
  padding: 30px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  justify-content: center;
}

.preview-device {
  width: 350px;
  height: 600px;
  background: #000;
  border-radius: 20px;
  padding: 10px;
  box-shadow: 0 8px 30px rgba(0,0,0,0.3);
}

.preview-screen {
  width: 100%;
  height: 100%;
  background: white;
  border-radius: 15px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.preview-status-bar {
  display: flex;
  justify-content: space-between;
  padding: 8px 15px;
  background: #000;
  color: white;
  font-size: 12px;
}

.recommendation-preview {
  flex: 1;
  padding: 20px 15px;
  overflow-y: auto;
}

.section-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 15px;
  padding-bottom: 8px;
  border-bottom: 1px solid #EBEEF5;
}

.title-icon {
  font-size: 16px;
  margin-right: 6px;
}

.title-text {
  font-size: 16px;
  font-weight: bold;
  color: #303133;
  flex: 1;
}

.more-link {
  font-size: 12px;
  color: #909399;
}

.products-container {
  margin-top: 10px;
}

/* 横向滚动布局 */
.horizontal-products {
  display: flex;
  gap: 12px;
  overflow-x: auto;
  padding-bottom: 5px;
}

.product-card.horizontal {
  flex: 0 0 120px;
  background: white;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
}

.product-card.horizontal .product-image {
  width: 100%;
  height: 80px;
  position: relative;
}

.product-card.horizontal .product-info {
  padding: 8px;
}

.product-card.horizontal .product-name {
  font-size: 11px;
  line-height: 1.3;
  margin-bottom: 4px;
  color: #303133;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.product-card.horizontal .current-price {
  font-size: 12px;
  color: #e74c3c;
  font-weight: bold;
}

.product-card.horizontal .original-price {
  font-size: 10px;
  color: #999;
  text-decoration: line-through;
  margin-left: 4px;
}

/* 网格布局 */
.grid-products {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.product-card.grid {
  background: white;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
}

.product-card.grid .product-image {
  width: 100%;
  height: 120px;
  position: relative;
}

.product-card.grid .product-info {
  padding: 10px;
}

.product-card.grid .product-name {
  font-size: 12px;
  line-height: 1.3;
  margin-bottom: 6px;
  color: #303133;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.product-card.grid .current-price {
  font-size: 14px;
  color: #e74c3c;
  font-weight: bold;
}

.product-card.grid .original-price {
  font-size: 11px;
  color: #999;
  text-decoration: line-through;
  margin-left: 4px;
}

.product-card.grid .product-sales {
  font-size: 10px;
  color: #999;
  margin-top: 4px;
}

/* 列表布局 */
.list-products {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.product-card.list {
  display: flex;
  background: white;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
}

.product-card.list .product-image {
  width: 80px;
  height: 80px;
  position: relative;
  flex-shrink: 0;
}

.product-card.list .product-info {
  flex: 1;
  padding: 10px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.product-card.list .product-name {
  font-size: 13px;
  font-weight: 500;
  color: #303133;
  margin-bottom: 4px;
}

.product-card.list .product-desc {
  font-size: 11px;
  color: #606266;
  line-height: 1.3;
  margin-bottom: 6px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.product-card.list .product-price {
  display: flex;
  align-items: center;
  gap: 8px;
}

.product-card.list .current-price {
  font-size: 14px;
  color: #e74c3c;
  font-weight: bold;
}

.product-card.list .original-price {
  font-size: 11px;
  color: #999;
  text-decoration: line-through;
}

.product-card.list .sales-count {
  font-size: 10px;
  color: #999;
}

/* 通用样式 */
.product-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.discount-badge {
  position: absolute;
  top: 4px;
  left: 4px;
  background: #e74c3c;
  color: white;
  font-size: 10px;
  padding: 2px 4px;
  border-radius: 3px;
}

.management-section {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  overflow: hidden;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  border-bottom: 1px solid #EBEEF5;
}

.section-header h3 {
  margin: 0;
  color: #303133;
}

.section-actions {
  display: flex;
  gap: 12px;
}

.recommendation-list {
  padding: 20px;
}

.draggable-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.recommendation-card {
  display: flex;
  align-items: center;
  padding: 16px;
  border: 1px solid #EBEEF5;
  border-radius: 8px;
  background: white;
  transition: all 0.3s;
  cursor: move;
}

.recommendation-card:hover {
  border-color: #C0C4CC;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.recommendation-card.dragging {
  opacity: 0.5;
  transform: rotate(2deg);
}

.drag-handle {
  margin-right: 12px;
  color: #C0C4CC;
  cursor: grab;
}

.drag-handle:active {
  cursor: grabbing;
}

.recommendation-info {
  flex: 1;
}

.product-preview {
  display: flex;
  align-items: center;
  gap: 12px;
}

.image-preview {
  width: 60px;
  height: 60px;
  border: 1px solid #EBEEF5;
  border-radius: 8px;
  overflow: hidden;
  background: #F5F7FA;
}

.image-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.info-details {
  flex: 1;
}

.product-title {
  font-size: 16px;
  font-weight: 500;
  color: #303133;
  margin-bottom: 6px;
}

.product-meta {
  display: flex;
  gap: 16px;
  font-size: 12px;
  color: #606266;
  margin-bottom: 4px;
}

.status.active {
  color: #67C23A;
}

.status.inactive {
  color: #F56C6C;
}

.recommendation-reason {
  font-size: 12px;
  color: #909399;
}

.recommendation-actions {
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
  margin-bottom: 20px;
}

.product-selector {
  width: 100%;
}

.product-list {
  max-height: 300px;
  overflow-y: auto;
  border: 1px solid #EBEEF5;
  border-radius: 4px;
  margin-top: 8px;
}

.product-option {
  display: flex;
  align-items: center;
  padding: 12px;
  border-bottom: 1px solid #EBEEF5;
  cursor: pointer;
  transition: background 0.3s;
  position: relative;
}

.product-option:hover {
  background: #F5F7FA;
}

.product-option.selected {
  background: #e3f2fd;
  border-color: #2196F3;
}

.product-option:last-child {
  border-bottom: none;
}

.product-option .product-image {
  width: 50px;
  height: 50px;
  border-radius: 4px;
  overflow: hidden;
  margin-right: 12px;
  background: #F5F7FA;
}

.product-option .product-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.product-option .product-info {
  flex: 1;
}

.product-option .product-name {
  font-size: 14px;
  color: #303133;
  margin-bottom: 4px;
}

.product-option .product-price {
  font-size: 12px;
  color: #e74c3c;
  font-weight: bold;
  margin-bottom: 2px;
}

.product-option .product-sales {
  font-size: 11px;
  color: #909399;
}

.selected-icon {
  color: #2196F3;
  font-size: 18px;
}

.weight-tips {
  font-size: 12px;
  color: #909399;
  margin-top: 4px;
}

.dialog-footer {
  text-align: right;
}

@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    align-items: stretch;
    gap: 16px;
  }

  .header-actions {
    justify-content: center;
  }

  .preview-device {
    width: 280px;
    height: 500px;
  }

  .grid-products {
    grid-template-columns: 1fr;
  }

  .recommendation-card {
    flex-direction: column;
    text-align: center;
    gap: 12px;
  }

  .product-preview {
    flex-direction: column;
  }

  .recommendation-actions {
    flex-wrap: wrap;
    justify-content: center;
  }

  .section-actions {
    flex-direction: column;
    gap: 8px;
  }
}
</style>