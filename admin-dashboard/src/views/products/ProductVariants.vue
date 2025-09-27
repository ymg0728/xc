<template>
  <div class="product-variants">
    <div class="page-header">
      <h1>规格管理</h1>
      <div class="header-actions">
        <el-button type="primary" @click="createVariant">
          新建规格
        </el-button>
      </div>
    </div>

    <!-- 规格分类tabs -->
    <el-tabs v-model="activeTab" @tab-click="handleTabClick">
      <el-tab-pane label="颜色规格" name="color">
        <VariantCategory
          :variants="colorVariants"
          category="color"
          @edit="editVariant"
          @delete="deleteVariant"
          @batch-delete="batchDeleteVariants"
        />
      </el-tab-pane>
      <el-tab-pane label="尺寸规格" name="size">
        <VariantCategory
          :variants="sizeVariants"
          category="size"
          @edit="editVariant"
          @delete="deleteVariant"
          @batch-delete="batchDeleteVariants"
        />
      </el-tab-pane>
      <el-tab-pane label="材质规格" name="material">
        <VariantCategory
          :variants="materialVariants"
          category="material"
          @edit="editVariant"
          @delete="deleteVariant"
          @batch-delete="batchDeleteVariants"
        />
      </el-tab-pane>
      <el-tab-pane label="自定义规格" name="custom">
        <VariantCategory
          :variants="customVariants"
          category="custom"
          @edit="editVariant"
          @delete="deleteVariant"
          @batch-delete="batchDeleteVariants"
        />
      </el-tab-pane>
    </el-tabs>

    <!-- 新建/编辑规格对话框 -->
    <el-dialog
      :title="editMode ? '编辑规格' : '新建规格'"
      v-model="variantDialog"
      width="600px"
    >
      <el-form :model="variantForm" :rules="variantRules" ref="variantFormRef" label-width="100px">
        <el-form-item label="规格分类" prop="category">
          <el-select v-model="variantForm.category" placeholder="请选择规格分类" style="width: 100%">
            <el-option label="颜色规格" value="color" />
            <el-option label="尺寸规格" value="size" />
            <el-option label="材质规格" value="material" />
            <el-option label="自定义规格" value="custom" />
          </el-select>
        </el-form-item>

        <el-form-item label="规格名称" prop="name">
          <el-input v-model="variantForm.name" placeholder="请输入规格名称" />
        </el-form-item>

        <el-form-item label="规格描述">
          <el-input
            v-model="variantForm.description"
            type="textarea"
            :rows="3"
            placeholder="请输入规格描述"
          />
        </el-form-item>

        <el-form-item label="规格值">
          <div class="variant-values">
            <div class="values-list">
              <div
                v-for="(value, index) in variantForm.values"
                :key="index"
                class="value-item"
              >
                <el-input
                  v-model="value.name"
                  placeholder="规格值名称"
                  style="width: 150px; margin-right: 10px"
                />
                <el-input
                  v-model="value.code"
                  placeholder="规格值代码"
                  style="width: 100px; margin-right: 10px"
                />
                <el-color-picker
                  v-if="variantForm.category === 'color'"
                  v-model="value.color"
                  style="margin-right: 10px"
                />
                <el-input-number
                  v-model="value.sort"
                  :min="0"
                  placeholder="排序"
                  style="width: 80px; margin-right: 10px"
                />
                <el-button
                  type="danger"
                  size="small"
                  @click="removeValue(index)"
                  :disabled="variantForm.values.length <= 1"
                >
                  删除
                </el-button>
              </div>
            </div>
            <el-button type="primary" @click="addValue" style="margin-top: 10px">
              添加规格值
            </el-button>
          </div>
        </el-form-item>

        <el-form-item label="状态">
          <el-switch
            v-model="variantForm.status"
            active-text="启用"
            inactive-text="禁用"
          />
        </el-form-item>

        <el-form-item label="排序">
          <el-input-number v-model="variantForm.sort" :min="0" />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="variantDialog = false">取消</el-button>
        <el-button type="primary" @click="saveVariant" :loading="saving">
          {{ editMode ? '更新' : '创建' }}
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import VariantCategory from './components/VariantCategory.vue'

// 当前激活的tab
const activeTab = ref('color')

// 规格数据
const colorVariants = ref([])
const sizeVariants = ref([])
const materialVariants = ref([])
const customVariants = ref([])

// 对话框状态
const variantDialog = ref(false)
const editMode = ref(false)
const saving = ref(false)

// 表单数据
const variantForm = reactive({
  id: '',
  category: 'color',
  name: '',
  description: '',
  values: [
    { name: '', code: '', color: '', sort: 0 }
  ],
  status: true,
  sort: 0
})

// 表单验证规则
const variantRules = {
  category: [
    { required: true, message: '请选择规格分类', trigger: 'change' }
  ],
  name: [
    { required: true, message: '请输入规格名称', trigger: 'blur' },
    { min: 2, max: 50, message: '长度在 2 到 50 个字符', trigger: 'blur' }
  ]
}

const variantFormRef = ref()

// 获取规格数据
const getVariants = async () => {
  try {
    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 500))

    // 模拟数据
    colorVariants.value = [
      {
        id: '1',
        name: '颜色',
        description: '商品颜色规格',
        category: 'color',
        values: [
          { name: '红色', code: 'red', color: '#ff0000', sort: 1 },
          { name: '蓝色', code: 'blue', color: '#0000ff', sort: 2 },
          { name: '绿色', code: 'green', color: '#00ff00', sort: 3 },
          { name: '黑色', code: 'black', color: '#000000', sort: 4 },
          { name: '白色', code: 'white', color: '#ffffff', sort: 5 }
        ],
        status: true,
        sort: 1,
        createdAt: '2024-01-15 10:30:00',
        usageCount: 25
      }
    ]

    sizeVariants.value = [
      {
        id: '2',
        name: '尺寸',
        description: '服装尺寸规格',
        category: 'size',
        values: [
          { name: 'XS', code: 'xs', sort: 1 },
          { name: 'S', code: 's', sort: 2 },
          { name: 'M', code: 'm', sort: 3 },
          { name: 'L', code: 'l', sort: 4 },
          { name: 'XL', code: 'xl', sort: 5 },
          { name: 'XXL', code: 'xxl', sort: 6 }
        ],
        status: true,
        sort: 2,
        createdAt: '2024-01-15 11:00:00',
        usageCount: 18
      }
    ]

    materialVariants.value = [
      {
        id: '3',
        name: '材质',
        description: '商品材质规格',
        category: 'material',
        values: [
          { name: '纯棉', code: 'cotton', sort: 1 },
          { name: '聚酯纤维', code: 'polyester', sort: 2 },
          { name: '真丝', code: 'silk', sort: 3 },
          { name: '羊毛', code: 'wool', sort: 4 }
        ],
        status: true,
        sort: 3,
        createdAt: '2024-01-15 14:20:00',
        usageCount: 12
      }
    ]

    customVariants.value = [
      {
        id: '4',
        name: '包装规格',
        description: '商品包装规格',
        category: 'custom',
        values: [
          { name: '单装', code: 'single', sort: 1 },
          { name: '套装', code: 'set', sort: 2 },
          { name: '礼盒装', code: 'gift', sort: 3 }
        ],
        status: true,
        sort: 4,
        createdAt: '2024-01-15 16:45:00',
        usageCount: 8
      }
    ]
  } catch (error) {
    ElMessage.error('获取规格数据失败')
  }
}

// tab切换
const handleTabClick = (tab) => {
  activeTab.value = tab.name
}

// 新建规格
const createVariant = () => {
  editMode.value = false
  resetForm()
  variantForm.category = activeTab.value
  variantDialog.value = true
}

// 编辑规格
const editVariant = (variant) => {
  editMode.value = true
  Object.assign(variantForm, {
    id: variant.id,
    category: variant.category,
    name: variant.name,
    description: variant.description,
    values: JSON.parse(JSON.stringify(variant.values)),
    status: variant.status,
    sort: variant.sort
  })
  variantDialog.value = true
}

// 删除规格
const deleteVariant = async (variant) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除规格"${variant.name}"吗？删除后无法恢复。`,
      '删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 500))

    ElMessage.success('删除成功')
    getVariants()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

// 批量删除规格
const batchDeleteVariants = async (variants) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除选中的 ${variants.length} 个规格吗？删除后无法恢复。`,
      '批量删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 800))

    ElMessage.success(`成功删除 ${variants.length} 个规格`)
    getVariants()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('批量删除失败')
    }
  }
}

// 添加规格值
const addValue = () => {
  variantForm.values.push({
    name: '',
    code: '',
    color: '',
    sort: variantForm.values.length
  })
}

// 删除规格值
const removeValue = (index) => {
  variantForm.values.splice(index, 1)
}

// 保存规格
const saveVariant = async () => {
  try {
    await variantFormRef.value.validate()

    // 验证规格值
    const hasEmptyValues = variantForm.values.some(value => !value.name || !value.code)
    if (hasEmptyValues) {
      ElMessage.error('请填写完整的规格值信息')
      return
    }

    saving.value = true

    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 1000))

    ElMessage.success(editMode.value ? '更新成功' : '创建成功')
    variantDialog.value = false
    getVariants()
  } catch (error) {
    console.error('保存失败:', error)
  } finally {
    saving.value = false
  }
}

// 重置表单
const resetForm = () => {
  Object.assign(variantForm, {
    id: '',
    category: 'color',
    name: '',
    description: '',
    values: [
      { name: '', code: '', color: '', sort: 0 }
    ],
    status: true,
    sort: 0
  })
}

onMounted(() => {
  getVariants()
})
</script>

<script>
// VariantCategory组件
const VariantCategory = {
  name: 'VariantCategory',
  props: {
    variants: {
      type: Array,
      default: () => []
    },
    category: {
      type: String,
      required: true
    }
  },
  emits: ['edit', 'delete', 'batch-delete'],
  setup(props, { emit }) {
    const selectedVariants = ref([])
    const loading = ref(false)

    const handleSelectionChange = (selection) => {
      selectedVariants.value = selection
    }

    const editVariant = (variant) => {
      emit('edit', variant)
    }

    const deleteVariant = (variant) => {
      emit('delete', variant)
    }

    const batchDelete = () => {
      if (selectedVariants.value.length === 0) {
        ElMessage.warning('请选择要删除的规格')
        return
      }
      emit('batch-delete', selectedVariants.value)
    }

    const formatDate = (date) => {
      return new Date(date).toLocaleString()
    }

    return {
      selectedVariants,
      loading,
      handleSelectionChange,
      editVariant,
      deleteVariant,
      batchDelete,
      formatDate
    }
  },
  template: `
    <div class="variant-category">
      <div class="category-header">
        <el-button
          type="danger"
          @click="batchDelete"
          :disabled="selectedVariants.length === 0"
        >
          批量删除
        </el-button>
      </div>

      <el-table
        :data="variants"
        v-loading="loading"
        @selection-change="handleSelectionChange"
        style="width: 100%"
      >
        <el-table-column type="selection" width="55" />

        <el-table-column label="规格名称" width="200">
          <template #default="{ row }">
            <div class="variant-name">
              <span>{{ row.name }}</span>
              <el-tag
                v-if="!row.status"
                type="danger"
                size="small"
                style="margin-left: 8px"
              >
                已禁用
              </el-tag>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="规格值" min-width="300">
          <template #default="{ row }">
            <div class="variant-values-display">
              <el-tag
                v-for="value in row.values"
                :key="value.code"
                size="small"
                style="margin-right: 8px; margin-bottom: 4px"
              >
                <span
                  v-if="category === 'color'"
                  class="color-dot"
                  :style="{ backgroundColor: value.color }"
                ></span>
                {{ value.name }}
              </el-tag>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="使用次数" width="100" align="center">
          <template #default="{ row }">
            <span>{{ row.usageCount || 0 }}</span>
          </template>
        </el-table-column>

        <el-table-column label="排序" width="80" align="center">
          <template #default="{ row }">
            <span>{{ row.sort }}</span>
          </template>
        </el-table-column>

        <el-table-column label="创建时间" width="160">
          <template #default="{ row }">
            <span>{{ formatDate(row.createdAt) }}</span>
          </template>
        </el-table-column>

        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" size="small" @click="editVariant(row)">
              编辑
            </el-button>
            <el-button type="danger" size="small" @click="deleteVariant(row)">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>
  `
}

export { VariantCategory }
</script>

<style scoped>
.product-variants {
  padding: 20px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.page-header h1 {
  margin: 0;
  font-size: 24px;
  font-weight: 500;
}

.variant-values {
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  padding: 16px;
}

.values-list {
  max-height: 300px;
  overflow-y: auto;
}

.value-item {
  display: flex;
  align-items: center;
  margin-bottom: 10px;
}

.value-item:last-child {
  margin-bottom: 0;
}

.category-header {
  margin-bottom: 16px;
  text-align: right;
}

.variant-name {
  display: flex;
  align-items: center;
}

.variant-values-display {
  display: flex;
  flex-wrap: wrap;
}

.color-dot {
  display: inline-block;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  margin-right: 4px;
  border: 1px solid #d9d9d9;
  vertical-align: middle;
}
</style>