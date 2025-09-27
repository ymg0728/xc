<template>
  <div class="product-add">
    <div class="page-header">
      <h1>添加商品</h1>
      <div class="breadcrumb">
        <router-link to="/dashboard">首页</router-link>
        <span>/</span>
        <router-link to="/dashboard/products/list">商品管理</router-link>
        <span>/</span>
        <span>添加商品</span>
      </div>
    </div>

    <div class="add-form-container">
      <el-form
        :model="productForm"
        :rules="rules"
        ref="productFormRef"
        label-width="120px"
        class="product-form"
      >
        <!-- 基本信息 -->
        <el-card class="form-section">
          <template #header>
            <div class="section-title">
              <i class="el-icon-info"></i>
              基本信息
            </div>
          </template>

          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="商品名称" prop="name">
                <el-input
                  v-model="productForm.name"
                  placeholder="请输入商品名称"
                  maxlength="100"
                  show-word-limit
                />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="商品分类" prop="categoryId">
                <el-select
                  v-model="productForm.categoryId"
                  placeholder="请选择商品分类"
                  style="width: 100%"
                >
                  <el-option
                    v-for="category in categories"
                    :key="category.id"
                    :label="category.name"
                    :value="category.id"
                  />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>

          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="商品价格" prop="price">
                <el-input-number
                  v-model="productForm.price"
                  :min="0"
                  :precision="2"
                  placeholder="请输入商品价格"
                  style="width: 100%"
                >
                  <template #prepend>¥</template>
                </el-input-number>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="库存数量" prop="stock">
                <el-input-number
                  v-model="productForm.stock"
                  :min="0"
                  placeholder="请输入库存数量"
                  style="width: 100%"
                />
              </el-form-item>
            </el-col>
          </el-row>

          <el-form-item label="商品描述" prop="description">
            <el-input
              v-model="productForm.description"
              type="textarea"
              :rows="4"
              placeholder="请输入商品描述"
              maxlength="500"
              show-word-limit
            />
          </el-form-item>
        </el-card>

        <!-- 商品图片 -->
        <el-card class="form-section">
          <template #header>
            <div class="section-title">
              <i class="el-icon-picture"></i>
              商品图片
            </div>
          </template>

          <el-form-item label="商品主图" prop="mainImage">
            <el-upload
              class="image-uploader"
              action="/api/upload"
              :show-file-list="false"
              :on-success="handleMainImageSuccess"
              :before-upload="beforeImageUpload"
            >
              <img v-if="productForm.mainImage" :src="productForm.mainImage" class="uploaded-image" />
              <el-icon v-else class="uploader-icon"><Plus /></el-icon>
            </el-upload>
          </el-form-item>

          <el-form-item label="商品详情图">
            <el-upload
              class="detail-images-uploader"
              action="/api/upload"
              list-type="picture-card"
              :file-list="productForm.detailImages"
              :on-success="handleDetailImageSuccess"
              :on-remove="handleDetailImageRemove"
              :before-upload="beforeImageUpload"
              multiple
            >
              <el-icon><Plus /></el-icon>
            </el-upload>
          </el-form-item>
        </el-card>

        <!-- 商品规格 -->
        <el-card class="form-section">
          <template #header>
            <div class="section-title">
              <i class="el-icon-menu"></i>
              商品规格
            </div>
          </template>

          <el-form-item label="是否多规格">
            <el-switch
              v-model="hasVariants"
              @change="handleVariantToggle"
            />
          </el-form-item>

          <div v-if="hasVariants" class="variants-section">
            <el-button
              type="primary"
              @click="addVariant"
              style="margin-bottom: 20px"
            >
              添加规格
            </el-button>

            <el-table :data="productForm.variants" border>
              <el-table-column label="规格名称" width="200">
                <template #default="{ row, $index }">
                  <el-input
                    v-model="row.name"
                    placeholder="如：颜色、尺码"
                    size="small"
                  />
                </template>
              </el-table-column>
              <el-table-column label="规格值">
                <template #default="{ row, $index }">
                  <el-tag
                    v-for="(value, valueIndex) in row.values"
                    :key="valueIndex"
                    closable
                    @close="removeVariantValue(row, valueIndex)"
                    style="margin-right: 8px"
                  >
                    {{ value }}
                  </el-tag>
                  <el-input
                    v-if="row.inputVisible"
                    ref="variantInputRef"
                    v-model="row.inputValue"
                    size="small"
                    style="width: 100px"
                    @keyup.enter="confirmVariantValue(row)"
                    @blur="confirmVariantValue(row)"
                  />
                  <el-button
                    v-else
                    size="small"
                    @click="showVariantInput(row)"
                  >
                    + 添加值
                  </el-button>
                </template>
              </el-table-column>
              <el-table-column label="操作" width="100">
                <template #default="{ row, $index }">
                  <el-button
                    type="danger"
                    size="small"
                    @click="removeVariant($index)"
                  >
                    删除
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </el-card>

        <!-- 商品状态 -->
        <el-card class="form-section">
          <template #header>
            <div class="section-title">
              <i class="el-icon-setting"></i>
              商品状态
            </div>
          </template>

          <el-row :gutter="20">
            <el-col :span="8">
              <el-form-item label="商品状态">
                <el-select v-model="productForm.status" style="width: 100%">
                  <el-option label="草稿" value="draft" />
                  <el-option label="上架" value="active" />
                  <el-option label="下架" value="inactive" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="是否推荐">
                <el-switch v-model="productForm.featured" />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="是否新品">
                <el-switch v-model="productForm.isNew" />
              </el-form-item>
            </el-col>
          </el-row>
        </el-card>

        <!-- 提交按钮 -->
        <div class="form-actions">
          <el-button size="large" @click="resetForm">重置</el-button>
          <el-button type="primary" size="large" @click="submitForm" :loading="submitting">
            {{ submitting ? '保存中...' : '保存商品' }}
          </el-button>
        </div>
      </el-form>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'

const router = useRouter()

// 表单数据
const productForm = reactive({
  name: '',
  categoryId: '',
  price: 0,
  stock: 0,
  description: '',
  mainImage: '',
  detailImages: [],
  variants: [],
  status: 'draft',
  featured: false,
  isNew: false
})

// 表单验证规则
const rules = {
  name: [
    { required: true, message: '请输入商品名称', trigger: 'blur' },
    { min: 2, max: 100, message: '长度在 2 到 100 个字符', trigger: 'blur' }
  ],
  categoryId: [
    { required: true, message: '请选择商品分类', trigger: 'change' }
  ],
  price: [
    { required: true, message: '请输入商品价格', trigger: 'blur' },
    { type: 'number', min: 0, message: '价格不能小于0', trigger: 'blur' }
  ],
  stock: [
    { required: true, message: '请输入库存数量', trigger: 'blur' },
    { type: 'number', min: 0, message: '库存不能小于0', trigger: 'blur' }
  ]
}

// 其他状态
const productFormRef = ref()
const categories = ref([
  { id: '1', name: '电子数码' },
  { id: '2', name: '服装鞋帽' },
  { id: '3', name: '家居生活' },
  { id: '4', name: '美妆护肤' },
  { id: '5', name: '食品饮料' }
])
const hasVariants = ref(false)
const submitting = ref(false)

// 图片上传处理
const handleMainImageSuccess = (response) => {
  productForm.mainImage = response.data.url
}

const handleDetailImageSuccess = (response, file, fileList) => {
  productForm.detailImages = fileList
}

const handleDetailImageRemove = (file, fileList) => {
  productForm.detailImages = fileList
}

const beforeImageUpload = (file) => {
  const isJPG = file.type === 'image/jpeg' || file.type === 'image/png'
  const isLt2M = file.size / 1024 / 1024 < 2

  if (!isJPG) {
    ElMessage.error('上传图片只能是 JPG/PNG 格式!')
  }
  if (!isLt2M) {
    ElMessage.error('上传图片大小不能超过 2MB!')
  }
  return isJPG && isLt2M
}

// 规格管理
const addVariant = () => {
  productForm.variants.push({
    name: '',
    values: [],
    inputVisible: false,
    inputValue: ''
  })
}

const removeVariant = (index) => {
  productForm.variants.splice(index, 1)
}

const showVariantInput = (variant) => {
  variant.inputVisible = true
}

const confirmVariantValue = (variant) => {
  if (variant.inputValue) {
    variant.values.push(variant.inputValue)
  }
  variant.inputVisible = false
  variant.inputValue = ''
}

const removeVariantValue = (variant, index) => {
  variant.values.splice(index, 1)
}

const handleVariantToggle = (value) => {
  if (!value) {
    productForm.variants = []
  }
}

// 表单提交
const submitForm = async () => {
  try {
    await productFormRef.value.validate()

    submitting.value = true

    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 2000))

    ElMessage.success('商品创建成功！')
    router.push('/dashboard/products/list')
  } catch (error) {
    console.error('表单验证失败:', error)
  } finally {
    submitting.value = false
  }
}

const resetForm = () => {
  productFormRef.value.resetFields()
  productForm.variants = []
  hasVariants.value = false
}

onMounted(() => {
  // 初始化页面数据
})
</script>

<style scoped>
.product-add {
  padding: 20px;
}

.page-header {
  margin-bottom: 24px;
}

.page-header h1 {
  margin: 0 0 8px 0;
  font-size: 24px;
  font-weight: 500;
}

.breadcrumb {
  color: #666;
  font-size: 14px;
}

.breadcrumb a {
  color: #1890ff;
  text-decoration: none;
}

.breadcrumb span {
  margin: 0 8px;
}

.add-form-container {
  max-width: 800px;
}

.form-section {
  margin-bottom: 24px;
}

.section-title {
  display: flex;
  align-items: center;
  font-weight: 500;
}

.section-title i {
  margin-right: 8px;
  color: #1890ff;
}

.image-uploader {
  border: 1px dashed #d9d9d9;
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  width: 180px;
  height: 180px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.image-uploader:hover {
  border-color: #1890ff;
}

.uploaded-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.uploader-icon {
  font-size: 28px;
  color: #8c939d;
}

.detail-images-uploader {
  width: 100%;
}

.variants-section {
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  padding: 16px;
  margin-top: 16px;
}

.form-actions {
  text-align: center;
  padding: 24px 0;
  border-top: 1px solid #e4e7ed;
  margin-top: 24px;
}

.form-actions .el-button {
  min-width: 120px;
  margin: 0 8px;
}
</style>