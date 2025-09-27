<template>
  <div class="product-edit">
    <div class="page-header">
      <div class="header-left">
        <button class="btn-back" @click="goBack">← 返回</button>
        <h1>{{ isEdit ? '编辑商品' : '添加商品' }}</h1>
      </div>
      <div class="header-actions">
        <button class="btn btn-secondary" @click="saveDraft">保存草稿</button>
        <button class="btn btn-primary" @click="saveProduct">{{ isEdit ? '更新商品' : '创建商品' }}</button>
      </div>
    </div>

    <div class="form-container">
      <!-- 基本信息 -->
      <div class="form-section">
        <h3>基本信息</h3>
        <div class="form-grid">
          <div class="form-row">
            <label class="required">商品名称</label>
            <input
              type="text"
              v-model="form.name"
              placeholder="请输入商品名称"
              class="form-input"
              :class="{ error: errors.name }"
            >
            <div v-if="errors.name" class="error-text">{{ errors.name }}</div>
          </div>

          <div class="form-row">
            <label class="required">商品SKU</label>
            <input
              type="text"
              v-model="form.sku"
              placeholder="请输入商品SKU"
              class="form-input"
              :class="{ error: errors.sku }"
            >
            <div v-if="errors.sku" class="error-text">{{ errors.sku }}</div>
          </div>

          <div class="form-row">
            <label class="required">商品分类</label>
            <select v-model="form.categoryId" class="form-input" :class="{ error: errors.categoryId }">
              <option value="">请选择分类</option>
              <option v-for="category in categories" :key="category.id" :value="category.id">
                {{ category.name }}
              </option>
            </select>
            <div v-if="errors.categoryId" class="error-text">{{ errors.categoryId }}</div>
          </div>

          <div class="form-row">
            <label class="required">商品标签</label>
            <div class="tag-input">
              <div class="tag-list">
                <span v-for="(tag, index) in form.tags" :key="index" class="tag">
                  {{ tag }}
                  <button @click="removeTag(index)" class="tag-remove">×</button>
                </span>
              </div>
              <input
                type="text"
                v-model="newTag"
                @keyup.enter="addTag"
                placeholder="输入标签，按回车添加"
                class="tag-new-input"
              >
            </div>
          </div>
        </div>
      </div>

      <!-- 价格库存 -->
      <div class="form-section">
        <h3>价格库存</h3>
        <div class="form-grid">
          <div class="form-row">
            <label class="required">销售价格</label>
            <div class="input-group">
              <span class="input-prefix">¥</span>
              <input
                type="number"
                v-model="form.price"
                placeholder="0.00"
                class="form-input"
                :class="{ error: errors.price }"
                step="0.01"
                min="0"
              >
            </div>
            <div v-if="errors.price" class="error-text">{{ errors.price }}</div>
          </div>

          <div class="form-row">
            <label>市场价格</label>
            <div class="input-group">
              <span class="input-prefix">¥</span>
              <input
                type="number"
                v-model="form.marketPrice"
                placeholder="0.00"
                class="form-input"
                step="0.01"
                min="0"
              >
            </div>
          </div>

          <div class="form-row">
            <label class="required">库存数量</label>
            <input
              type="number"
              v-model="form.stock"
              placeholder="0"
              class="form-input"
              :class="{ error: errors.stock }"
              min="0"
            >
            <div v-if="errors.stock" class="error-text">{{ errors.stock }}</div>
          </div>

          <div class="form-row">
            <label>库存预警</label>
            <input
              type="number"
              v-model="form.stockAlert"
              placeholder="10"
              class="form-input"
              min="0"
            >
          </div>
        </div>
      </div>

      <!-- 商品图片 -->
      <div class="form-section">
        <h3>商品图片</h3>
        <div class="image-upload-section">
          <div class="main-image-upload">
            <label>主图 (必须)</label>
            <div class="image-upload-area" @click="selectMainImage" :class="{ error: errors.mainImage }">
              <img v-if="form.mainImage" :src="form.mainImage" alt="主图预览" class="image-preview">
              <div v-else class="upload-placeholder">
                <span class="upload-icon">📷</span>
                <span>点击上传主图</span>
              </div>
            </div>
            <div v-if="errors.mainImage" class="error-text">{{ errors.mainImage }}</div>
          </div>

          <div class="gallery-images-upload">
            <label>商品图库 (可选，最多8张)</label>
            <div class="gallery-grid">
              <div
                v-for="(image, index) in form.images"
                :key="index"
                class="gallery-item"
              >
                <img :src="image" alt="商品图片" class="gallery-image">
                <button @click="removeImage(index)" class="image-remove">×</button>
              </div>
              <div
                v-if="form.images.length < 8"
                class="gallery-upload-area"
                @click="selectGalleryImage"
              >
                <span class="upload-icon">+</span>
                <span>添加图片</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 商品描述 -->
      <div class="form-section">
        <h3>商品描述</h3>
        <div class="form-row">
          <label>简短描述</label>
          <textarea
            v-model="form.shortDescription"
            placeholder="请输入商品简短描述"
            class="form-textarea"
            rows="3"
          ></textarea>
        </div>
        <div class="form-row">
          <label>详细描述</label>
          <div class="rich-editor">
            <div class="editor-toolbar">
              <button type="button" @click="formatText('bold')" class="toolbar-btn">B</button>
              <button type="button" @click="formatText('italic')" class="toolbar-btn">I</button>
              <button type="button" @click="formatText('underline')" class="toolbar-btn">U</button>
              <button type="button" @click="insertList()" class="toolbar-btn">•</button>
            </div>
            <div
              ref="editor"
              class="editor-content"
              contenteditable="true"
              @input="updateDescription"
              v-html="form.description"
            ></div>
          </div>
        </div>
      </div>

      <!-- 规格参数 -->
      <div class="form-section">
        <h3>规格参数</h3>
        <div class="specs-manager">
          <div
            v-for="(spec, index) in form.specifications"
            :key="index"
            class="spec-row"
          >
            <input
              type="text"
              v-model="spec.name"
              placeholder="参数名称"
              class="spec-input"
            >
            <input
              type="text"
              v-model="spec.value"
              placeholder="参数值"
              class="spec-input"
            >
            <button @click="removeSpec(index)" class="spec-remove">删除</button>
          </div>
          <button @click="addSpec" class="btn btn-outline">+ 添加规格参数</button>
        </div>
      </div>

      <!-- 状态设置 -->
      <div class="form-section">
        <h3>状态设置</h3>
        <div class="form-grid">
          <div class="form-row">
            <label>商品状态</label>
            <select v-model="form.status" class="form-input">
              <option value="active">上架销售</option>
              <option value="inactive">下架</option>
              <option value="draft">草稿</option>
            </select>
          </div>

          <div class="form-row">
            <label>排序权重</label>
            <input
              type="number"
              v-model="form.sortOrder"
              placeholder="数值越大排序越靠前"
              class="form-input"
              min="0"
            >
          </div>

          <div class="form-row">
            <label class="checkbox-label">
              <input type="checkbox" v-model="form.isFeatured">
              设为推荐商品
            </label>
          </div>

          <div class="form-row">
            <label class="checkbox-label">
              <input type="checkbox" v-model="form.isNew">
              设为新品
            </label>
          </div>
        </div>
      </div>
    </div>

    <!-- 隐藏的文件输入 -->
    <input
      ref="mainImageInput"
      type="file"
      accept="image/*"
      @change="handleMainImageUpload"
      style="display: none"
    >
    <input
      ref="galleryImageInput"
      type="file"
      accept="image/*"
      multiple
      @change="handleGalleryImageUpload"
      style="display: none"
    >
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()

// 判断是否编辑模式
const isEdit = computed(() => !!route.params.id)

// 表单数据
const form = ref({
  name: '',
  sku: '',
  categoryId: '',
  tags: [],
  price: '',
  marketPrice: '',
  stock: '',
  stockAlert: 10,
  mainImage: '',
  images: [],
  shortDescription: '',
  description: '',
  specifications: [],
  status: 'active',
  sortOrder: 0,
  isFeatured: false,
  isNew: false
})

// 其他数据
const newTag = ref('')
const errors = ref({})
const mainImageInput = ref(null)
const galleryImageInput = ref(null)
const editor = ref(null)

// 分类数据
const categories = ref([
  { id: 1, name: '数码电子' },
  { id: 2, name: '服装鞋帽' },
  { id: 3, name: '家居用品' },
  { id: 4, name: '美妆护肤' },
  { id: 5, name: '运动户外' }
])

// 方法
const goBack = () => {
  if (isEdit.value) {
    router.push(`/admin/products/detail/${route.params.id}`)
  } else {
    router.push('/admin/products/list')
  }
}

const validateForm = () => {
  errors.value = {}

  if (!form.value.name.trim()) {
    errors.value.name = '请输入商品名称'
  }

  if (!form.value.sku.trim()) {
    errors.value.sku = '请输入商品SKU'
  }

  if (!form.value.categoryId) {
    errors.value.categoryId = '请选择商品分类'
  }

  if (!form.value.price || form.value.price <= 0) {
    errors.value.price = '请输入有效的销售价格'
  }

  if (!form.value.stock || form.value.stock < 0) {
    errors.value.stock = '请输入有效的库存数量'
  }

  if (!form.value.mainImage) {
    errors.value.mainImage = '请上传商品主图'
  }

  return Object.keys(errors.value).length === 0
}

const saveProduct = async () => {
  if (!validateForm()) {
    alert('请检查表单中的错误项')
    return
  }

  try {
    // 这里应该调用API保存商品
    console.log('保存商品:', form.value)
    alert(isEdit.value ? '商品更新成功' : '商品创建成功')
    goBack()
  } catch (error) {
    alert('保存失败：' + error.message)
  }
}

const saveDraft = async () => {
  try {
    form.value.status = 'draft'
    console.log('保存草稿:', form.value)
    alert('草稿保存成功')
  } catch (error) {
    alert('保存草稿失败：' + error.message)
  }
}

// 标签管理
const addTag = () => {
  if (newTag.value.trim() && !form.value.tags.includes(newTag.value.trim())) {
    form.value.tags.push(newTag.value.trim())
    newTag.value = ''
  }
}

const removeTag = (index) => {
  form.value.tags.splice(index, 1)
}

// 图片上传
const selectMainImage = () => {
  mainImageInput.value.click()
}

const selectGalleryImage = () => {
  galleryImageInput.value.click()
}

const handleMainImageUpload = (event) => {
  const file = event.target.files[0]
  if (file) {
    const reader = new FileReader()
    reader.onload = (e) => {
      form.value.mainImage = e.target.result
    }
    reader.readAsDataURL(file)
  }
}

const handleGalleryImageUpload = (event) => {
  const files = Array.from(event.target.files)
  files.forEach(file => {
    if (form.value.images.length < 8) {
      const reader = new FileReader()
      reader.onload = (e) => {
        form.value.images.push(e.target.result)
      }
      reader.readAsDataURL(file)
    }
  })
}

const removeImage = (index) => {
  form.value.images.splice(index, 1)
}

// 富文本编辑器
const formatText = (command) => {
  document.execCommand(command, false, null)
  updateDescription()
}

const insertList = () => {
  document.execCommand('insertUnorderedList', false, null)
  updateDescription()
}

const updateDescription = () => {
  if (editor.value) {
    form.value.description = editor.value.innerHTML
  }
}

// 规格参数管理
const addSpec = () => {
  form.value.specifications.push({ name: '', value: '' })
}

const removeSpec = (index) => {
  form.value.specifications.splice(index, 1)
}

onMounted(() => {
  console.log('✅ 商品编辑页面已加载')

  if (isEdit.value) {
    // 加载商品数据进行编辑
    const productId = route.params.id
    console.log('编辑商品ID:', productId)

    // 模拟加载数据
    form.value = {
      name: 'Apple iPhone 15 Pro',
      sku: 'IP15P-256-BK',
      categoryId: 1,
      tags: ['苹果', '5G', '手机'],
      price: 8999,
      marketPrice: 9999,
      stock: 58,
      stockAlert: 10,
      mainImage: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"><rect width="200" height="200" fill="%23f0f0f0"/><text x="100" y="100" text-anchor="middle" dy=".3em" font-size="16" fill="%23999">主图</text></svg>',
      images: [],
      shortDescription: 'Apple iPhone 15 Pro，钛金属设计，A17 Pro芯片',
      description: '<p>Apple iPhone 15 Pro 采用钛金属设计，配备A17 Pro芯片。</p>',
      specifications: [
        { name: '屏幕尺寸', value: '6.1英寸' },
        { name: '处理器', value: 'A17 Pro' },
        { name: '存储容量', value: '256GB' }
      ],
      status: 'active',
      sortOrder: 0,
      isFeatured: true,
      isNew: false
    }
  }
})
</script>

<style scoped>
.product-edit {
  background: white;
  border-radius: 8px;
  overflow: hidden;
}

.page-header {
  padding: 24px;
  border-bottom: 1px solid #eee;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.btn-back {
  background: none;
  border: none;
  color: #3498db;
  cursor: pointer;
  font-size: 14px;
  padding: 8px 12px;
  border-radius: 4px;
  transition: all 0.2s;
}

.btn-back:hover {
  background: #ecf0f1;
}

.header-left h1 {
  margin: 0;
  font-size: 24px;
  color: #2c3e50;
}

.header-actions {
  display: flex;
  gap: 12px;
}

.form-container {
  padding: 24px;
}

.form-section {
  margin-bottom: 32px;
  border: 1px solid #eee;
  border-radius: 8px;
  padding: 24px;
}

.form-section h3 {
  margin: 0 0 20px 0;
  color: #2c3e50;
  font-size: 18px;
  border-bottom: 1px solid #eee;
  padding-bottom: 8px;
}

.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.form-row {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-row label {
  font-weight: 500;
  color: #2c3e50;
  font-size: 14px;
}

.form-row label.required::after {
  content: ' *';
  color: #e74c3c;
}

.form-input,
.form-textarea {
  padding: 10px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
  transition: border-color 0.2s;
}

.form-input:focus,
.form-textarea:focus {
  outline: none;
  border-color: #3498db;
}

.form-input.error,
.form-textarea.error {
  border-color: #e74c3c;
}

.error-text {
  color: #e74c3c;
  font-size: 12px;
}

.input-group {
  display: flex;
  align-items: center;
}

.input-prefix {
  background: #f8f9fa;
  border: 1px solid #ddd;
  border-right: none;
  padding: 10px 12px;
  border-radius: 4px 0 0 4px;
  color: #666;
  font-size: 14px;
}

.input-group .form-input {
  border-radius: 0 4px 4px 0;
}

.tag-input {
  border: 1px solid #ddd;
  border-radius: 4px;
  padding: 8px;
  min-height: 40px;
}

.tag-list {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 8px;
}

.tag {
  background: #3498db;
  color: white;
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 12px;
  display: flex;
  align-items: center;
  gap: 4px;
}

.tag-remove {
  background: none;
  border: none;
  color: white;
  cursor: pointer;
  font-size: 14px;
  padding: 0;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.tag-remove:hover {
  background: rgba(255, 255, 255, 0.2);
}

.tag-new-input {
  border: none;
  outline: none;
  padding: 4px;
  font-size: 14px;
  width: 200px;
}

.image-upload-section {
  display: grid;
  grid-template-columns: 200px 1fr;
  gap: 24px;
}

.image-upload-area,
.gallery-upload-area {
  width: 200px;
  height: 200px;
  border: 2px dashed #ddd;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s;
}

.image-upload-area:hover,
.gallery-upload-area:hover {
  border-color: #3498db;
  background: #f8fafe;
}

.image-upload-area.error {
  border-color: #e74c3c;
}

.image-preview,
.gallery-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 6px;
}

.upload-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  color: #666;
}

.upload-icon {
  font-size: 24px;
}

.gallery-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: 12px;
}

.gallery-item {
  position: relative;
  width: 120px;
  height: 120px;
}

.gallery-upload-area {
  width: 120px;
  height: 120px;
  font-size: 12px;
}

.image-remove {
  position: absolute;
  top: -8px;
  right: -8px;
  background: #e74c3c;
  color: white;
  border: none;
  border-radius: 50%;
  width: 20px;
  height: 20px;
  cursor: pointer;
  font-size: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.rich-editor {
  border: 1px solid #ddd;
  border-radius: 4px;
  overflow: hidden;
}

.editor-toolbar {
  background: #f8f9fa;
  padding: 8px;
  border-bottom: 1px solid #ddd;
  display: flex;
  gap: 4px;
}

.toolbar-btn {
  padding: 4px 8px;
  border: 1px solid #ddd;
  background: white;
  border-radius: 4px;
  cursor: pointer;
  font-weight: bold;
  font-size: 12px;
}

.toolbar-btn:hover {
  background: #e9ecef;
}

.editor-content {
  padding: 12px;
  min-height: 120px;
  outline: none;
  line-height: 1.5;
}

.specs-manager {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.spec-row {
  display: flex;
  gap: 12px;
  align-items: center;
}

.spec-input {
  flex: 1;
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
}

.spec-remove {
  padding: 6px 12px;
  background: #e74c3c;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  font-weight: normal !important;
}

.checkbox-label input[type="checkbox"] {
  margin: 0;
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
}

.btn-outline:hover {
  background: #3498db;
  color: white;
}

@media (max-width: 768px) {
  .form-grid {
    grid-template-columns: 1fr;
  }

  .image-upload-section {
    grid-template-columns: 1fr;
  }

  .gallery-grid {
    grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
  }
}
</style>