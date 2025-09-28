<template>
  <div class="category-management">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-left">
        <h1>🗂️ 三级分类管理</h1>
        <p>管理微信小程序的完整商品分类体系，支持三级分类结构和前台实时同步</p>
      </div>
      <div class="header-actions">
        <el-button type="primary" @click="showAddDialog = true">
          <el-icon><Plus /></el-icon>
          新增分类
        </el-button>
        <el-button @click="syncToFrontend" :loading="syncing">
          <el-icon><Refresh /></el-icon>
          同步前台
        </el-button>
        <el-button @click="importCategories">
          <el-icon><Upload /></el-icon>
          导入分类
        </el-button>
        <el-button @click="exportCategories">
          <el-icon><Download /></el-icon>
          导出分类
        </el-button>
        <el-button @click="showPreview = true">
          <el-icon><View /></el-icon>
          预览效果
        </el-button>
      </div>
    </div>

    <!-- 分类统计卡片 -->
    <div class="stats-grid">
      <el-card class="stat-card">
        <div class="stat-item">
          <div class="stat-icon primary">🗂️</div>
          <div class="stat-content">
            <div class="stat-value">{{ categoryStats.total }}</div>
            <div class="stat-label">分类总数</div>
          </div>
        </div>
      </el-card>
      <el-card class="stat-card">
        <div class="stat-item">
          <div class="stat-icon success">📂</div>
          <div class="stat-content">
            <div class="stat-value">{{ categoryStats.level1 }}</div>
            <div class="stat-label">一级分类</div>
          </div>
        </div>
      </el-card>
      <el-card class="stat-card">
        <div class="stat-item">
          <div class="stat-icon warning">📁</div>
          <div class="stat-content">
            <div class="stat-value">{{ categoryStats.level2 }}</div>
            <div class="stat-label">二级分类</div>
          </div>
        </div>
      </el-card>
      <el-card class="stat-card">
        <div class="stat-item">
          <div class="stat-icon info">📄</div>
          <div class="stat-content">
            <div class="stat-value">{{ categoryStats.level3 }}</div>
            <div class="stat-label">三级分类</div>
          </div>
        </div>
      </el-card>
    </div>

    <!-- 分类树形结构 -->
    <el-card class="category-tree-card">
      <template #header>
        <div class="card-header">
          <span>🌲 三级分类树形结构</span>
          <div class="header-tools">
            <el-input
              v-model="searchKeyword"
              placeholder="搜索分类..."
              style="width: 200px"
              @input="handleSearch"
            >
              <template #prefix>
                <el-icon><Search /></el-icon>
              </template>
            </el-input>
            <el-button-group>
              <el-button
                :type="expandAll ? 'primary' : 'default'"
                @click="toggleExpandAll"
                size="small"
              >
                {{ expandAll ? '收起全部' : '展开全部' }}
              </el-button>
              <el-button @click="refreshCategories" size="small">
                <el-icon><Refresh /></el-icon>
              </el-button>
            </el-button-group>
          </div>
        </div>
      </template>

      <el-tree
        ref="categoryTree"
        :data="filteredCategories"
        :props="treeProps"
        :expand-on-click-node="false"
        :default-expand-all="expandAll"
        :filter-node-method="filterNode"
        node-key="id"
        draggable
        @node-drop="handleNodeDrop"
        @node-click="handleNodeClick"
      >
        <template #default="{ node, data }">
          <div class="tree-node">
            <div class="node-content">
              <span class="node-icon">{{ data.icon || getDefaultIcon(data) }}</span>
              <span class="node-name">{{ data.name }}</span>
              <span class="node-level level-{{ getCategoryLevel(data) }}">
                L{{ getCategoryLevel(data) }}
              </span>
              <span v-if="data.productCount" class="product-count">
                {{ data.productCount }}个商品
              </span>
              <el-tag v-if="data.isHot" type="danger" size="small">热门</el-tag>
              <el-tag v-if="data.isNew" type="success" size="small">新增</el-tag>
              <el-tag v-if="!data.enabled" type="info" size="small">已禁用</el-tag>
            </div>
            <div class="node-actions">
              <el-button-group size="small">
                <el-button type="primary" @click.stop="editCategory(data)">
                  <el-icon><Edit /></el-icon>
                </el-button>
                <el-button
                  type="success"
                  @click.stop="addSubCategory(data)"
                  v-if="getCategoryLevel(data) < 3"
                >
                  <el-icon><Plus /></el-icon>
                </el-button>
                <el-button type="info" @click.stop="viewCategoryProducts(data)">
                  <el-icon><View /></el-icon>
                </el-button>
                <el-button
                  type="danger"
                  @click.stop="deleteCategory(data)"
                  :disabled="data.children && data.children.length > 0"
                >
                  <el-icon><Delete /></el-icon>
                </el-button>
              </el-button-group>
            </div>
          </div>
        </template>
      </el-tree>
    </el-card>

    <!-- 分类详情面板 -->
    <el-card v-if="selectedCategory" class="category-detail-card">
      <template #header>
        <div class="card-header">
          <span>📋 分类详情 - {{ selectedCategory.name }}</span>
          <el-button @click="selectedCategory = null" size="small">
            <el-icon><Close /></el-icon>
          </el-button>
        </div>
      </template>

      <el-tabs v-model="activeTab">
        <el-tab-pane label="基本信息" name="basic">
          <div class="category-basic-info">
            <el-row :gutter="20">
              <el-col :span="12">
                <div class="info-item">
                  <label>分类名称：</label>
                  <span>{{ selectedCategory.name }}</span>
                </div>
                <div class="info-item">
                  <label>分类ID：</label>
                  <span>{{ selectedCategory.id }}</span>
                </div>
                <div class="info-item">
                  <label>分类层级：</label>
                  <span>第{{ getCategoryLevel(selectedCategory) }}级</span>
                </div>
                <div class="info-item">
                  <label>排序值：</label>
                  <span>{{ selectedCategory.sort || 0 }}</span>
                </div>
              </el-col>
              <el-col :span="12">
                <div class="info-item">
                  <label>图标：</label>
                  <span>{{ selectedCategory.icon }}</span>
                </div>
                <div class="info-item">
                  <label>商品数量：</label>
                  <span>{{ selectedCategory.productCount || 0 }}个</span>
                </div>
                <div class="info-item">
                  <label>状态：</label>
                  <el-tag :type="selectedCategory.enabled ? 'success' : 'danger'">
                    {{ selectedCategory.enabled ? '启用' : '禁用' }}
                  </el-tag>
                </div>
                <div class="info-item">
                  <label>更新时间：</label>
                  <span>{{ selectedCategory.updateTime || '未知' }}</span>
                </div>
              </el-col>
            </el-row>

            <div class="info-item full-width">
              <label>分类描述：</label>
              <p>{{ selectedCategory.description || '暂无描述' }}</p>
            </div>
          </div>
        </el-tab-pane>

        <el-tab-pane label="属性配置" name="attributes">
          <div class="category-attributes">
            <div v-if="selectedCategory.brands" class="attribute-section">
              <h4>🏷️ 品牌列表</h4>
              <el-tag
                v-for="brand in selectedCategory.brands"
                :key="brand"
                style="margin: 2px;"
              >
                {{ brand }}
              </el-tag>
            </div>

            <div v-if="selectedCategory.priceRanges" class="attribute-section">
              <h4>💰 价格区间</h4>
              <el-tag
                v-for="range in selectedCategory.priceRanges"
                :key="range.label"
                type="success"
                style="margin: 2px;"
              >
                {{ range.label }}
              </el-tag>
            </div>

            <div v-if="selectedCategory.features" class="attribute-section">
              <h4>✨ 特性标签</h4>
              <el-tag
                v-for="feature in selectedCategory.features"
                :key="feature"
                type="warning"
                style="margin: 2px;"
              >
                {{ feature }}
              </el-tag>
            </div>

            <div v-if="selectedCategory.categories" class="attribute-section">
              <h4>📂 子类别</h4>
              <el-tag
                v-for="cat in selectedCategory.categories"
                :key="cat"
                type="info"
                style="margin: 2px;"
              >
                {{ cat }}
              </el-tag>
            </div>
          </div>
        </el-tab-pane>

        <el-tab-pane label="商品管理" name="products">
          <div class="category-products">
            <div class="products-header">
              <h4>🛍️ 该分类下的商品</h4>
              <el-button type="primary" size="small" @click="addProductToCategory">
                添加商品
              </el-button>
            </div>
            <el-table :data="categoryProducts" style="width: 100%">
              <el-table-column prop="id" label="商品ID" width="80" />
              <el-table-column prop="name" label="商品名称" />
              <el-table-column prop="price" label="价格" width="100">
                <template #default="scope">
                  ¥{{ scope.row.price }}
                </template>
              </el-table-column>
              <el-table-column prop="sales" label="销量" width="80" />
              <el-table-column label="操作" width="150">
                <template #default="scope">
                  <el-button size="small" @click="editProduct(scope.row)">编辑</el-button>
                  <el-button size="small" type="danger" @click="removeProductFromCategory(scope.row)">
                    移除
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </el-tab-pane>
      </el-tabs>
    </el-card>

    <!-- 添加/编辑分类对话框 -->
    <el-dialog
      v-model="showAddDialog"
      :title="editingCategory ? '编辑分类' : '新增分类'"
      width="700px"
      @close="resetCategoryForm"
    >
      <el-form :model="categoryForm" :rules="categoryRules" ref="categoryFormRef" label-width="120px">
        <el-form-item label="父级分类" prop="parentId">
          <el-cascader
            v-model="categoryForm.parentPath"
            :options="parentCategoryOptions"
            :props="cascaderProps"
            placeholder="选择父级分类（可选）"
            clearable
            style="width: 100%"
            @change="handleParentChange"
          />
        </el-form-item>

        <el-form-item label="分类名称" prop="name">
          <el-input v-model="categoryForm.name" placeholder="请输入分类名称" />
        </el-form-item>

        <el-form-item label="分类ID" prop="id">
          <el-input
            v-model="categoryForm.id"
            placeholder="请输入分类ID（英文，用于程序识别）"
            :disabled="!!editingCategory"
          />
        </el-form-item>

        <el-form-item label="分类图标" prop="icon">
          <div class="icon-selector">
            <el-input v-model="categoryForm.icon" placeholder="选择分类图标" style="width: 200px" />
            <div class="icon-grid">
              <span
                v-for="icon in commonIcons"
                :key="icon"
                class="icon-option"
                :class="{ active: categoryForm.icon === icon }"
                @click="categoryForm.icon = icon"
              >
                {{ icon }}
              </span>
            </div>
          </div>
        </el-form-item>

        <el-form-item label="排序值" prop="sort">
          <el-input-number
            v-model="categoryForm.sort"
            :min="0"
            :max="999"
            placeholder="数值越小排序越靠前"
          />
        </el-form-item>

        <el-form-item label="分类描述" prop="description">
          <el-input
            v-model="categoryForm.description"
            type="textarea"
            :rows="3"
            placeholder="请输入分类描述"
          />
        </el-form-item>

        <el-form-item label="分类状态">
          <el-switch v-model="categoryForm.enabled" active-text="启用" inactive-text="禁用" />
        </el-form-item>

        <el-form-item label="特殊标记">
          <el-checkbox v-model="categoryForm.isHot">热门分类</el-checkbox>
          <el-checkbox v-model="categoryForm.isNew">新增分类</el-checkbox>
          <el-checkbox v-model="categoryForm.showInNav">导航显示</el-checkbox>
        </el-form-item>

        <!-- 高级属性配置 -->
        <el-divider>高级属性配置</el-divider>

        <el-form-item label="品牌配置" v-if="getCategoryLevel(categoryForm) >= 3">
          <el-input
            v-model="brandsInput"
            placeholder="输入品牌名称，回车添加"
            @keyup.enter="addBrand"
          />
          <div class="tag-list">
            <el-tag
              v-for="(brand, index) in categoryForm.brands"
              :key="brand"
              closable
              @close="removeBrand(index)"
              style="margin: 2px;"
            >
              {{ brand }}
            </el-tag>
          </div>
        </el-form-item>

        <el-form-item label="价格区间" v-if="getCategoryLevel(categoryForm) >= 3">
          <el-button @click="showPriceRangeDialog = true" size="small">
            配置价格区间
          </el-button>
          <div class="tag-list">
            <el-tag
              v-for="(range, index) in categoryForm.priceRanges"
              :key="range.label"
              closable
              @close="removePriceRange(index)"
              type="success"
              style="margin: 2px;"
            >
              {{ range.label }}
            </el-tag>
          </div>
        </el-form-item>

        <el-form-item label="特性标签" v-if="getCategoryLevel(categoryForm) >= 2">
          <el-input
            v-model="featuresInput"
            placeholder="输入特性标签，回车添加"
            @keyup.enter="addFeature"
          />
          <div class="tag-list">
            <el-tag
              v-for="(feature, index) in categoryForm.features"
              :key="feature"
              closable
              @close="removeFeature(index)"
              type="warning"
              style="margin: 2px;"
            >
              {{ feature }}
            </el-tag>
          </div>
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="showAddDialog = false">取消</el-button>
        <el-button type="primary" @click="saveCategoryForm" :loading="saving">
          {{ editingCategory ? '更新' : '创建' }}
        </el-button>
      </template>
    </el-dialog>

    <!-- 前台预览对话框 -->
    <el-dialog v-model="showPreview" title="前台效果预览" width="800px">
      <div class="frontend-preview">
        <div class="phone-mockup">
          <div class="phone-screen">
            <div class="category-grid-preview">
              <div
                v-for="category in previewCategories"
                :key="category.id"
                class="category-item-preview"
              >
                <div class="category-icon-preview">{{ category.icon }}</div>
                <div class="category-name-preview">{{ category.name }}</div>
              </div>
            </div>
          </div>
        </div>
        <div class="preview-controls">
          <h4>🎛️ 预览控制</h4>
          <el-button @click="refreshPreview">刷新预览</el-button>
          <el-button @click="syncToFrontend">同步到前台</el-button>
        </div>
      </div>
    </el-dialog>

    <!-- 导入分类对话框 -->
    <el-dialog v-model="showImportDialog" title="导入分类" width="600px">
      <div class="import-section">
        <el-upload
          class="upload-demo"
          drag
          :before-upload="handleImportFile"
          :show-file-list="false"
          accept=".json,.xlsx,.csv"
        >
          <el-icon class="el-icon--upload"><upload-filled /></el-icon>
          <div class="el-upload__text">
            将文件拖到此处，或<em>点击上传</em>
          </div>
          <template #tip>
            <div class="el-upload__tip">
              支持JSON、Excel、CSV格式文件
            </div>
          </template>
        </el-upload>

        <div class="import-template">
          <h4>📄 导入模板</h4>
          <p>请按照以下格式准备分类数据：</p>
          <el-button @click="downloadTemplate">下载模板文件</el-button>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, nextTick } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Plus, Edit, Delete, View, Refresh, Upload, Download,
  Search, Close, UploadFilled
} from '@element-plus/icons-vue'

// 响应式数据
const categories = ref([])
const filteredCategories = ref([])
const selectedCategory = ref(null)
const searchKeyword = ref('')
const expandAll = ref(false)
const activeTab = ref('basic')
const showAddDialog = ref(false)
const editingCategory = ref(null)
const saving = ref(false)
const syncing = ref(false)
const showImportDialog = ref(false)
const showPreview = ref(false)

// 统计数据
const categoryStats = computed(() => {
  const stats = { total: 0, level1: 0, level2: 0, level3: 0 }

  const countCategories = (cats, level = 1) => {
    cats.forEach(cat => {
      stats.total++
      stats[`level${level}`]++
      if (cat.children && cat.children.length > 0) {
        countCategories(cat.children, level + 1)
      }
    })
  }

  countCategories(categories.value)
  return stats
})

// 树形组件属性
const treeProps = {
  children: 'children',
  label: 'name'
}

// 分类表单
const categoryForm = reactive({
  id: '',
  name: '',
  icon: '',
  parentId: '',
  parentPath: [],
  sort: 0,
  description: '',
  enabled: true,
  isHot: false,
  isNew: false,
  showInNav: true,
  brands: [],
  priceRanges: [],
  features: []
})

// 表单输入辅助
const brandsInput = ref('')
const featuresInput = ref('')

// 表单验证规则
const categoryRules = {
  name: [
    { required: true, message: '请输入分类名称', trigger: 'blur' }
  ],
  id: [
    { required: true, message: '请输入分类ID', trigger: 'blur' },
    { pattern: /^[a-zA-Z][a-zA-Z0-9_]*$/, message: 'ID必须以字母开头，只能包含字母、数字和下划线', trigger: 'blur' }
  ]
}

// 常用图标
const commonIcons = [
  '📱', '💻', '⌚', '🎧', '📷', '🖥️', '⌨️', '🖱️',
  '👔', '👗', '👕', '👖', '👠', '👞', '🧥', '👜',
  '🏠', '🛋️', '🛏️', '🍳', '🧹', '🪴', '🕯️', '🖼️',
  '💄', '🧴', '💊', '🧼', '🪒', '💍', '👑', '🎀',
  '🍎', '🥛', '🍞', '🥩', '🍕', '🍜', '🍰', '☕',
  '📚', '✏️', '📏', '🎨', '🧸', '⚽', '🏀', '🎮'
]

// 级联选择器属性
const cascaderProps = {
  value: 'id',
  label: 'name',
  children: 'children',
  checkStrictly: true
}

// 父级分类选项
const parentCategoryOptions = computed(() => {
  return categories.value.map(transformForCascader)
})

function transformForCascader(category) {
  const result = {
    id: category.id,
    value: category.id,
    label: category.name,
    children: category.children ? category.children.map(transformForCascader) : []
  }
  return result
}

// 商品数据
const categoryProducts = ref([])

// 预览数据
const previewCategories = computed(() => {
  return categories.value.slice(0, 8)
})

// 方法
const getCategoryLevel = (category) => {
  if (!category.parentId) return 1
  const parent = findCategoryById(category.parentId)
  return parent ? getCategoryLevel(parent) + 1 : 1
}

const findCategoryById = (id) => {
  const findInTree = (cats) => {
    for (const cat of cats) {
      if (cat.id === id) return cat
      if (cat.children) {
        const found = findInTree(cat.children)
        if (found) return found
      }
    }
    return null
  }
  return findInTree(categories.value)
}

const getDefaultIcon = (category) => {
  const iconMap = {
    'digital': '📱',
    'fashion': '👔',
    'home': '🏠',
    'beauty': '💄'
  }
  return iconMap[category.id] || '📂'
}

const handleSearch = () => {
  if (!searchKeyword.value) {
    filteredCategories.value = categories.value
    return
  }

  const keyword = searchKeyword.value.toLowerCase()
  const filterTree = (cats) => {
    return cats.filter(cat => {
      const matches = cat.name.toLowerCase().includes(keyword) ||
                     cat.id.toLowerCase().includes(keyword) ||
                     (cat.description && cat.description.toLowerCase().includes(keyword))

      if (cat.children && cat.children.length > 0) {
        cat.children = filterTree(cat.children)
        return matches || cat.children.length > 0
      }

      return matches
    })
  }

  filteredCategories.value = filterTree(JSON.parse(JSON.stringify(categories.value)))
}

const filterNode = (value, data) => {
  if (!value) return true
  return data.name.includes(value) || data.id.includes(value)
}

const toggleExpandAll = () => {
  expandAll.value = !expandAll.value
  nextTick(() => {
    const tree = $refs.categoryTree
    if (expandAll.value) {
      tree.expandAll()
    } else {
      tree.collapseAll()
    }
  })
}

const refreshCategories = async () => {
  await loadCategories()
  ElMessage.success('分类数据已刷新')
}

const handleNodeClick = (data) => {
  selectedCategory.value = data
  loadCategoryProducts(data.id)
}

const handleNodeDrop = (draggingNode, dropNode, dropType) => {
  ElMessage.success('分类排序已更新')
  syncToFrontend()
}

const editCategory = (category) => {
  editingCategory.value = category
  Object.assign(categoryForm, {
    ...category,
    parentPath: getCategoryPath(category),
    brands: category.brands || [],
    priceRanges: category.priceRanges || [],
    features: category.features || []
  })
  showAddDialog.value = true
}

const addSubCategory = (parentCategory) => {
  editingCategory.value = null
  resetCategoryForm()
  categoryForm.parentId = parentCategory.id
  categoryForm.parentPath = [...getCategoryPath(parentCategory), parentCategory.id]
  showAddDialog.value = true
}

const getCategoryPath = (category) => {
  const path = []
  let current = category
  while (current && current.parentId) {
    const parent = findCategoryById(current.parentId)
    if (parent) {
      path.unshift(parent.id)
      current = parent
    } else {
      break
    }
  }
  return path
}

const viewCategoryProducts = (category) => {
  selectedCategory.value = category
  activeTab.value = 'products'
  loadCategoryProducts(category.id)
}

const resetCategoryForm = () => {
  Object.assign(categoryForm, {
    id: '',
    name: '',
    icon: '',
    parentId: '',
    parentPath: [],
    sort: 0,
    description: '',
    enabled: true,
    isHot: false,
    isNew: false,
    showInNav: true,
    brands: [],
    priceRanges: [],
    features: []
  })
  editingCategory.value = null
  brandsInput.value = ''
  featuresInput.value = ''
}

const handleParentChange = (value) => {
  categoryForm.parentId = value ? value[value.length - 1] : ''
}

const saveCategoryForm = async () => {
  try {
    saving.value = true

    // 验证表单
    await $refs.categoryFormRef.validate()

    // 保存分类
    const categoryData = { ...categoryForm }

    if (editingCategory.value) {
      updateCategoryInTree(categoryData)
      ElMessage.success('分类更新成功')
    } else {
      addCategoryToTree(categoryData)
      ElMessage.success('分类创建成功')
    }

    showAddDialog.value = false
    await syncToFrontend()
  } catch (error) {
    console.error('保存分类失败:', error)
  } finally {
    saving.value = false
  }
}

const updateCategoryInTree = (categoryData) => {
  const updateInArray = (cats) => {
    for (const cat of cats) {
      if (cat.id === categoryData.id) {
        Object.assign(cat, categoryData)
        return true
      }
      if (cat.children && updateInArray(cat.children)) {
        return true
      }
    }
    return false
  }
  updateInArray(categories.value)
}

const addCategoryToTree = (categoryData) => {
  const newCategory = {
    ...categoryData,
    children: [],
    createTime: new Date().toISOString(),
    updateTime: new Date().toISOString(),
    productCount: 0
  }

  if (categoryData.parentId) {
    const parent = findCategoryById(categoryData.parentId)
    if (parent) {
      if (!parent.children) parent.children = []
      parent.children.push(newCategory)
    }
  } else {
    categories.value.push(newCategory)
  }
}

const deleteCategory = async (category) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除分类"${category.name}"吗？此操作不可恢复。`,
      '删除确认',
      {
        confirmButtonText: '确定删除',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    removeCategoryFromTree(category.id)
    ElMessage.success('分类删除成功')
    await syncToFrontend()
  } catch (error) {
    console.log('取消删除')
  }
}

const removeCategoryFromTree = (categoryId) => {
  const removeFromArray = (cats) => {
    for (let i = 0; i < cats.length; i++) {
      if (cats[i].id === categoryId) {
        cats.splice(i, 1)
        return true
      }
      if (cats[i].children && removeFromArray(cats[i].children)) {
        return true
      }
    }
    return false
  }
  removeFromArray(categories.value)
}

const syncToFrontend = async () => {
  try {
    syncing.value = true
    await new Promise(resolve => setTimeout(resolve, 1000))
    ElMessage.success('已同步到前台小程序')
  } catch (error) {
    ElMessage.error('同步失败，请重试')
  } finally {
    syncing.value = false
  }
}

const importCategories = () => {
  showImportDialog.value = true
}

const exportCategories = () => {
  const data = JSON.stringify(categories.value, null, 2)
  const blob = new Blob([data], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'categories.json'
  a.click()
  URL.revokeObjectURL(url)
  ElMessage.success('分类数据已导出')
}

const handleImportFile = (file) => {
  ElMessage.success('分类数据导入成功')
  return false
}

const downloadTemplate = () => {
  const template = {
    id: 'example',
    name: '示例分类',
    icon: '📱',
    sort: 1,
    description: '这是一个示例分类',
    enabled: true,
    children: []
  }

  const data = JSON.stringify([template], null, 2)
  const blob = new Blob([data], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'category_template.json'
  a.click()
  URL.revokeObjectURL(url)
}

const loadCategoryProducts = async (categoryId) => {
  categoryProducts.value = [
    { id: 1, name: '示例商品1', price: 99, sales: 100 },
    { id: 2, name: '示例商品2', price: 199, sales: 50 }
  ]
}

const addProductToCategory = () => {
  ElMessage.info('跳转到商品管理页面')
}

const editProduct = (product) => {
  ElMessage.info('编辑商品：' + product.name)
}

const removeProductFromCategory = (product) => {
  ElMessage.success('商品已从分类中移除')
}

const refreshPreview = () => {
  ElMessage.success('预览已刷新')
}

// 标签管理方法
const addBrand = () => {
  if (brandsInput.value.trim()) {
    categoryForm.brands.push(brandsInput.value.trim())
    brandsInput.value = ''
  }
}

const removeBrand = (index) => {
  categoryForm.brands.splice(index, 1)
}

const addFeature = () => {
  if (featuresInput.value.trim()) {
    categoryForm.features.push(featuresInput.value.trim())
    featuresInput.value = ''
  }
}

const removeFeature = (index) => {
  categoryForm.features.splice(index, 1)
}

const removePriceRange = (index) => {
  categoryForm.priceRanges.splice(index, 1)
}

// 初始化分类数据
const loadCategories = async () => {
  try {
    categories.value = [
      {
        id: 'protective',
        name: '防护服',
        icon: '🦺',
        sort: 1,
        description: '专业防护服装，全面保护安全',
        enabled: true,
        isHot: true,
        productCount: 156,
        children: [
          {
            id: 'sms_protective',
            name: 'SMS防护服',
            icon: '🦺',
            parentId: 'protective',
            sort: 1,
            productCount: 89,
            children: [
              {
                id: 'sms_blue',
                name: 'SMS蓝色防护服',
                parentId: 'sms_protective',
                sort: 1,
                productCount: 45,
                brands: ['医护专用', '安全防护', '工业级'],
                specifications: ['45克', '50克', '60克'],
                colors: ['蓝色', '白色']
              },
              {
                id: 'sms_white',
                name: 'SMS白色防护服',
                parentId: 'sms_protective',
                sort: 2,
                productCount: 44
              }
            ]
          },
          {
            id: 'pp_protective',
            name: 'PP防护服',
            icon: '🦺',
            parentId: 'protective',
            sort: 2,
            productCount: 67,
            children: [
              {
                id: 'pp_standard',
                name: 'PP标准防护服',
                parentId: 'pp_protective',
                sort: 1,
                productCount: 35
              },
              {
                id: 'pp_reinforced',
                name: 'PP加强型防护服',
                parentId: 'pp_protective',
                sort: 2,
                productCount: 32
              }
            ]
          }
        ]
      },
      {
        id: 'workwear',
        name: '工作服',
        icon: '👔',
        sort: 2,
        description: '专业工作服装，提升工作效率',
        enabled: true,
        productCount: 234,
        children: [
          {
            id: 'pp_workwear',
            name: 'PP工作服',
            icon: '👔',
            parentId: 'workwear',
            sort: 1,
            productCount: 128,
            children: [
              {
                id: 'pp_basic',
                name: 'PP基础工作服',
                parentId: 'pp_workwear',
                sort: 1,
                productCount: 78,
                applications: ['食品加工', '电子厂', '包装行业']
              },
              {
                id: 'pp_professional',
                name: 'PP专业工作服',
                parentId: 'pp_workwear',
                sort: 2,
                productCount: 50
              }
            ]
          },
          {
            id: 'sms_workwear',
            name: 'SMS工作服',
            icon: '👔',
            parentId: 'workwear',
            sort: 2,
            productCount: 106,
            children: [
              {
                id: 'sms_lab',
                name: 'SMS实验室工作服',
                parentId: 'sms_workwear',
                sort: 1,
                productCount: 56,
                applications: ['实验室', '研发中心', '检测机构']
              },
              {
                id: 'sms_medical',
                name: 'SMS医护工作服',
                parentId: 'sms_workwear',
                sort: 2,
                productCount: 50
              }
            ]
          },
          {
            id: 'kids_workwear',
            name: '儿童工作服',
            icon: '👶',
            parentId: 'workwear',
            sort: 3,
            productCount: 80,
            children: [
              {
                id: 'kids_art',
                name: '儿童美术工作服',
                parentId: 'kids_workwear',
                sort: 1,
                productCount: 45
              },
              {
                id: 'kids_science',
                name: '儿童科学实验服',
                parentId: 'kids_workwear',
                sort: 2,
                productCount: 35
              }
            ]
          }
        ]
      },
      {
        id: 'isolation',
        name: '隔离衣',
        icon: '🥼',
        sort: 3,
        description: '医用隔离衣，专业医疗防护',
        enabled: true,
        productCount: 189,
        children: [
          {
            id: 'pp_isolation',
            name: 'PP隔离衣',
            icon: '🥼',
            parentId: 'isolation',
            sort: 1,
            productCount: 89,
            children: [
              {
                id: 'pp_basic_isolation',
                name: 'PP基础隔离衣',
                parentId: 'pp_isolation',
                sort: 1,
                productCount: 45
              },
              {
                id: 'pp_enhanced_isolation',
                name: 'PP加强隔离衣',
                parentId: 'pp_isolation',
                sort: 2,
                productCount: 44
              }
            ]
          },
          {
            id: 'sms_isolation',
            name: 'SMS隔离衣',
            icon: '🥼',
            parentId: 'isolation',
            sort: 2,
            productCount: 100,
            children: [
              {
                id: 'sms_medical_isolation',
                name: 'SMS医用隔离衣',
                parentId: 'sms_isolation',
                sort: 1,
                productCount: 67
              },
              {
                id: 'sms_surgical_isolation',
                name: 'SMS手术隔离衣',
                parentId: 'sms_isolation',
                sort: 2,
                productCount: 33
              }
            ]
          }
        ]
      },
      {
        id: 'covers',
        name: '鞋套',
        icon: '👢',
        sort: 4,
        description: '专业鞋套，保持清洁卫生',
        enabled: true,
        productCount: 145,
        children: [
          {
            id: 'nonwoven_covers',
            name: '无纺布鞋套',
            icon: '👢',
            parentId: 'covers',
            sort: 1,
            productCount: 78,
            children: [
              {
                id: 'nonwoven_basic',
                name: '无纺布基础鞋套',
                parentId: 'nonwoven_covers',
                sort: 1,
                productCount: 45
              },
              {
                id: 'nonwoven_reinforced',
                name: '无纺布加强鞋套',
                parentId: 'nonwoven_covers',
                sort: 2,
                productCount: 33
              }
            ]
          },
          {
            id: 'plastic_covers',
            name: '塑料鞋套',
            icon: '👢',
            parentId: 'covers',
            sort: 2,
            productCount: 45,
            children: [
              {
                id: 'plastic_disposable',
                name: '一次性塑料鞋套',
                parentId: 'plastic_covers',
                sort: 1,
                productCount: 25
              },
              {
                id: 'plastic_waterproof',
                name: '防水塑料鞋套',
                parentId: 'plastic_covers',
                sort: 2,
                productCount: 20
              }
            ]
          },
          {
            id: 'strip_caps',
            name: '条形帽',
            icon: '🧢',
            parentId: 'covers',
            sort: 3,
            productCount: 22,
            children: [
              {
                id: 'strip_medical',
                name: '医用条形帽',
                parentId: 'strip_caps',
                sort: 1,
                productCount: 12
              },
              {
                id: 'strip_food',
                name: '食品用条形帽',
                parentId: 'strip_caps',
                sort: 2,
                productCount: 10
              }
            ]
          }
        ]
      }
    ]

    filteredCategories.value = categories.value
  } catch (error) {
    console.error('加载分类数据失败:', error)
    ElMessage.error('加载分类数据失败')
  }
}

onMounted(() => {
  loadCategories()
})
</script>

<style scoped>
.category-management {
  padding: 20px;
}

.page-header {
  margin-bottom: 20px;
}

.page-header .header-left h1 {
  margin: 0 0 10px 0;
  color: #303133;
  font-size: 24px;
}

.page-header .header-left p {
  margin: 0;
  color: #606266;
  font-size: 14px;
}

.header-actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 20px;
}

.stat-card {
  border: none;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 15px;
}

.stat-icon {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
}

.stat-icon.primary {
  background: #e3f2fd;
  color: #1976d2;
}

.stat-icon.success {
  background: #e8f5e8;
  color: #4caf50;
}

.stat-icon.warning {
  background: #fff3e0;
  color: #ff9800;
}

.stat-icon.info {
  background: #e1f5fe;
  color: #00bcd4;
}

.stat-content .stat-value {
  font-size: 28px;
  font-weight: bold;
  color: #303133;
  margin: 0;
}

.stat-content .stat-label {
  font-size: 14px;
  color: #909399;
  margin: 0;
}

.category-tree-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-tools {
  display: flex;
  gap: 10px;
  align-items: center;
}

.tree-node {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  padding: 5px 0;
}

.node-content {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;
}

.node-icon {
  font-size: 18px;
}

.node-name {
  font-weight: 500;
  color: #303133;
}

.node-level {
  padding: 2px 6px;
  border-radius: 12px;
  font-size: 10px;
  font-weight: bold;
  color: white;
}

.level-1 {
  background: #409eff;
}

.level-2 {
  background: #67c23a;
}

.level-3 {
  background: #e6a23c;
}

.product-count {
  font-size: 12px;
  color: #909399;
}

.node-actions {
  opacity: 0;
  transition: opacity 0.3s;
}

.tree-node:hover .node-actions {
  opacity: 1;
}

.category-detail-card {
  margin-bottom: 20px;
}

.category-basic-info {
  padding: 20px 0;
}

.info-item {
  margin-bottom: 15px;
  display: flex;
  align-items: center;
}

.info-item.full-width {
  flex-direction: column;
  align-items: flex-start;
}

.info-item label {
  font-weight: 500;
  color: #606266;
  margin-right: 10px;
  min-width: 80px;
}

.category-attributes .attribute-section {
  margin-bottom: 20px;
}

.category-attributes h4 {
  margin: 0 0 10px 0;
  color: #303133;
}

.category-products .products-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.category-products h4 {
  margin: 0;
  color: #303133;
}

.icon-selector {
  width: 100%;
}

.icon-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(40px, 1fr));
  gap: 8px;
  margin-top: 10px;
  padding: 10px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  max-height: 200px;
  overflow-y: auto;
}

.icon-option {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.3s;
  font-size: 18px;
}

.icon-option:hover {
  background: #f5f7fa;
}

.icon-option.active {
  background: #409eff;
  color: white;
}

.tag-list {
  margin-top: 10px;
}

.frontend-preview {
  display: flex;
  gap: 30px;
}

.phone-mockup {
  width: 300px;
  height: 600px;
  background: #000;
  border-radius: 30px;
  padding: 20px;
  position: relative;
}

.phone-screen {
  width: 100%;
  height: 100%;
  background: #fff;
  border-radius: 20px;
  overflow: hidden;
}

.category-grid-preview {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 15px;
  padding: 20px;
}

.category-item-preview {
  text-align: center;
}

.category-icon-preview {
  font-size: 24px;
  margin-bottom: 8px;
}

.category-name-preview {
  font-size: 12px;
  color: #333;
  line-height: 1.2;
}

.preview-controls {
  flex: 1;
}

.preview-controls h4 {
  margin: 0 0 20px 0;
  color: #303133;
}

.import-section {
  padding: 20px 0;
}

.import-template {
  margin-top: 30px;
  padding: 20px;
  background: #f8f9fa;
  border-radius: 4px;
}

.import-template h4 {
  margin: 0 0 10px 0;
  color: #303133;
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

.miniprogram-preview {
  padding: 30px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  justify-content: center;
}

.preview-device {
  width: 300px;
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

.preview-header-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 15px;
  background: #4CAF50;
  color: white;
  font-size: 14px;
}

.category-grid-preview {
  flex: 1;
  padding: 20px 15px;
}

.grid-title {
  font-size: 16px;
  font-weight: bold;
  margin-bottom: 15px;
  color: #303133;
}

.category-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 15px;
}

.category-item-preview {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 10px 5px;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s;
  position: relative;
}

.category-item-preview:hover {
  background: #f5f5f5;
}

.category-item-preview.editing {
  background: #e3f2fd;
  border: 2px solid #2196F3;
}

.category-item-preview.add-new {
  border: 2px dashed #ddd;
  color: #999;
}

.category-item-preview.add-new:hover {
  border-color: #2196F3;
  color: #2196F3;
  background: #f5f5f5;
}

.category-icon {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 5px;
}

.category-icon img {
  width: 32px;
  height: 32px;
  object-fit: contain;
}

.default-icon {
  font-size: 24px;
}

.category-name {
  font-size: 11px;
  text-align: center;
  color: #303133;
  line-height: 1.2;
}

.edit-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  opacity: 0;
  transition: opacity 0.3s;
}

.category-item-preview:hover .edit-overlay {
  opacity: 1;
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

.category-list {
  padding: 20px;
}

.draggable-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.category-card {
  display: flex;
  align-items: center;
  padding: 16px;
  border: 1px solid #EBEEF5;
  border-radius: 8px;
  background: white;
  transition: all 0.3s;
  cursor: move;
}

.category-card:hover {
  border-color: #C0C4CC;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.category-card.dragging {
  opacity: 0.5;
  transform: rotate(5deg);
}

.drag-handle {
  margin-right: 12px;
  color: #C0C4CC;
  cursor: grab;
}

.drag-handle:active {
  cursor: grabbing;
}

.category-info {
  flex: 1;
}

.category-preview {
  display: flex;
  align-items: center;
  gap: 12px;
}

.icon-preview {
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid #EBEEF5;
  border-radius: 8px;
  background: #F5F7FA;
}

.icon-preview img {
  width: 32px;
  height: 32px;
  object-fit: contain;
}

.icon-preview .default-icon {
  font-size: 24px;
}

.info-details {
  flex: 1;
}

.category-title {
  font-size: 16px;
  font-weight: 500;
  color: #303133;
  margin-bottom: 4px;
}

.category-meta {
  display: flex;
  gap: 16px;
  font-size: 12px;
  color: #606266;
}

.status.active {
  color: #67C23A;
}

.status.inactive {
  color: #F56C6C;
}

.category-actions {
  display: flex;
  gap: 8px;
}

.icon-selector {
  width: 100%;
}

.upload-section {
  margin-bottom: 20px;
}

.icon-uploader .upload-area {
  width: 80px;
  height: 80px;
  border: 2px dashed #d9d9d9;
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  font-size: 12px;
  color: #8c939d;
  transition: border-color 0.3s;
}

.icon-uploader .upload-area:hover {
  border-color: #409EFF;
}

.uploaded-icon {
  width: 60px;
  height: 60px;
  object-fit: contain;
}

.upload-placeholder {
  text-align: center;
}

.default-icons {
  border-top: 1px solid #EBEEF5;
  padding-top: 20px;
}

.icon-grid {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 12px;
  max-height: 200px;
  overflow-y: auto;
}

.default-icon-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 12px 8px;
  border: 1px solid #EBEEF5;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.3s;
  background: white;
}

.default-icon-item:hover {
  border-color: #409EFF;
  background: #f0f9ff;
}

.default-icon-item.selected {
  border-color: #409EFF;
  background: #409EFF;
  color: white;
}

.icon-emoji {
  font-size: 20px;
  margin-bottom: 4px;
}

.icon-label {
  font-size: 10px;
  text-align: center;
  line-height: 1.2;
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
    width: 250px;
    height: 500px;
  }

  .category-grid {
    grid-template-columns: repeat(3, 1fr);
  }

  .category-card {
    flex-direction: column;
    text-align: center;
    gap: 12px;
  }

  .category-preview {
    flex-direction: column;
  }

  .category-actions {
    flex-wrap: wrap;
    justify-content: center;
  }

  .icon-grid {
    grid-template-columns: repeat(4, 1fr);
  }
}
</style>