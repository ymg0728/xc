<template>
  <div class="product-inventory">
    <div class="page-header">
      <h1>库存管理</h1>
      <div class="header-actions">
        <el-button type="primary" @click="batchAdjustDialog = true">
          批量调整库存
        </el-button>
        <el-button @click="exportInventory">
          导出库存报表
        </el-button>
      </div>
    </div>

    <!-- 筛选条件 -->
    <el-card class="filter-card">
      <el-form :model="filterForm" inline>
        <el-form-item label="商品名称">
          <el-input
            v-model="filterForm.productName"
            placeholder="请输入商品名称"
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="商品分类">
          <el-select
            v-model="filterForm.categoryId"
            placeholder="请选择分类"
            style="width: 150px"
          >
            <el-option label="全部" value="" />
            <el-option
              v-for="category in categories"
              :key="category.id"
              :label="category.name"
              :value="category.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="库存状态">
          <el-select
            v-model="filterForm.stockStatus"
            placeholder="请选择状态"
            style="width: 150px"
          >
            <el-option label="全部" value="" />
            <el-option label="正常" value="normal" />
            <el-option label="库存不足" value="low" />
            <el-option label="缺货" value="out" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="searchInventory">搜索</el-button>
          <el-button @click="resetFilter">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 库存统计 -->
    <el-row :gutter="20" class="stats-row">
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-item">
            <div class="stat-icon" style="background: #e6f7ff; color: #1890ff">
              <i class="el-icon-goods"></i>
            </div>
            <div class="stat-content">
              <div class="stat-number">{{ inventoryStats.totalProducts }}</div>
              <div class="stat-label">商品总数</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-item">
            <div class="stat-icon" style="background: #f6ffed; color: #52c41a">
              <i class="el-icon-check"></i>
            </div>
            <div class="stat-content">
              <div class="stat-number">{{ inventoryStats.normalStock }}</div>
              <div class="stat-label">库存正常</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-item">
            <div class="stat-icon" style="background: #fff7e6; color: #fa8c16">
              <i class="el-icon-warning"></i>
            </div>
            <div class="stat-content">
              <div class="stat-number">{{ inventoryStats.lowStock }}</div>
              <div class="stat-label">库存不足</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-item">
            <div class="stat-icon" style="background: #fff2f0; color: #f5222d">
              <i class="el-icon-close"></i>
            </div>
            <div class="stat-content">
              <div class="stat-number">{{ inventoryStats.outOfStock }}</div>
              <div class="stat-label">缺货商品</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 库存列表 -->
    <el-card class="table-card">
      <el-table
        :data="inventoryList"
        v-loading="loading"
        style="width: 100%"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />

        <el-table-column label="商品信息" width="300">
          <template #default="{ row }">
            <div class="product-info">
              <img :src="row.image" alt="" class="product-image" />
              <div class="product-details">
                <div class="product-name">{{ row.name }}</div>
                <div class="product-sku">SKU: {{ row.sku }}</div>
                <div class="product-category">{{ row.categoryName }}</div>
              </div>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="当前库存" width="120" align="center">
          <template #default="{ row }">
            <div class="stock-info">
              <div class="stock-number" :class="getStockStatusClass(row.stock, row.minStock)">
                {{ row.stock }}
              </div>
              <div class="stock-unit">{{ row.unit || '件' }}</div>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="最低库存" width="100" align="center">
          <template #default="{ row }">
            <span>{{ row.minStock || '-' }}</span>
          </template>
        </el-table-column>

        <el-table-column label="库存状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="getStockStatusType(row.stock, row.minStock)">
              {{ getStockStatusText(row.stock, row.minStock) }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column label="销售价格" width="100" align="center">
          <template #default="{ row }">
            <span>¥{{ row.price }}</span>
          </template>
        </el-table-column>

        <el-table-column label="成本价格" width="100" align="center">
          <template #default="{ row }">
            <span>¥{{ row.costPrice || '-' }}</span>
          </template>
        </el-table-column>

        <el-table-column label="库存价值" width="120" align="center">
          <template #default="{ row }">
            <span>¥{{ (row.stock * (row.costPrice || row.price)).toFixed(2) }}</span>
          </template>
        </el-table-column>

        <el-table-column label="最后更新" width="150" align="center">
          <template #default="{ row }">
            <div>{{ formatDate(row.updatedAt) }}</div>
          </template>
        </el-table-column>

        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" size="small" @click="adjustStock(row)">
              调整库存
            </el-button>
            <el-button size="small" @click="viewHistory(row)">
              库存记录
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.size"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="getInventoryList"
          @current-change="getInventoryList"
        />
      </div>
    </el-card>

    <!-- 调整库存对话框 -->
    <el-dialog
      title="调整库存"
      v-model="adjustDialog"
      width="500px"
    >
      <el-form :model="adjustForm" :rules="adjustRules" ref="adjustFormRef" label-width="100px">
        <el-form-item label="商品名称">
          <span>{{ adjustForm.productName }}</span>
        </el-form-item>
        <el-form-item label="当前库存">
          <span>{{ adjustForm.currentStock }}</span>
        </el-form-item>
        <el-form-item label="调整类型" prop="type">
          <el-radio-group v-model="adjustForm.type">
            <el-radio label="increase">增加库存</el-radio>
            <el-radio label="decrease">减少库存</el-radio>
            <el-radio label="set">设置库存</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="调整数量" prop="quantity">
          <el-input-number
            v-model="adjustForm.quantity"
            :min="adjustForm.type === 'decrease' ? -adjustForm.currentStock : 0"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="调整原因" prop="reason">
          <el-select v-model="adjustForm.reason" style="width: 100%">
            <el-option label="采购入库" value="purchase" />
            <el-option label="销售出库" value="sale" />
            <el-option label="盘点调整" value="inventory" />
            <el-option label="损耗报废" value="waste" />
            <el-option label="其他" value="other" />
          </el-select>
        </el-form-item>
        <el-form-item label="备注">
          <el-input
            v-model="adjustForm.remark"
            type="textarea"
            :rows="3"
            placeholder="请输入备注信息"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="adjustDialog = false">取消</el-button>
        <el-button type="primary" @click="confirmAdjust" :loading="adjusting">
          确认调整
        </el-button>
      </template>
    </el-dialog>

    <!-- 批量调整对话框 -->
    <el-dialog
      title="批量调整库存"
      v-model="batchAdjustDialog"
      width="600px"
    >
      <el-alert
        title="提示"
        type="warning"
        :closable="false"
        style="margin-bottom: 20px"
      >
        <template #default>
          已选择 {{ selectedProducts.length }} 个商品进行批量调整
        </template>
      </el-alert>

      <el-form :model="batchAdjustForm" :rules="batchAdjustRules" ref="batchAdjustFormRef" label-width="100px">
        <el-form-item label="调整类型" prop="type">
          <el-radio-group v-model="batchAdjustForm.type">
            <el-radio label="increase">增加库存</el-radio>
            <el-radio label="decrease">减少库存</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="调整数量" prop="quantity">
          <el-input-number
            v-model="batchAdjustForm.quantity"
            :min="1"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="调整原因" prop="reason">
          <el-select v-model="batchAdjustForm.reason" style="width: 100%">
            <el-option label="采购入库" value="purchase" />
            <el-option label="盘点调整" value="inventory" />
            <el-option label="损耗报废" value="waste" />
            <el-option label="其他" value="other" />
          </el-select>
        </el-form-item>
        <el-form-item label="备注">
          <el-input
            v-model="batchAdjustForm.remark"
            type="textarea"
            :rows="3"
            placeholder="请输入备注信息"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="batchAdjustDialog = false">取消</el-button>
        <el-button type="primary" @click="confirmBatchAdjust" :loading="batchAdjusting">
          确认调整
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

// 筛选表单
const filterForm = reactive({
  productName: '',
  categoryId: '',
  stockStatus: ''
})

// 分页数据
const pagination = reactive({
  page: 1,
  size: 20,
  total: 0
})

// 数据状态
const loading = ref(false)
const inventoryList = ref([])
const selectedProducts = ref([])

// 统计数据
const inventoryStats = ref({
  totalProducts: 156,
  normalStock: 128,
  lowStock: 23,
  outOfStock: 5
})

// 分类数据
const categories = ref([
  { id: '1', name: '电子数码' },
  { id: '2', name: '服装鞋帽' },
  { id: '3', name: '家居生活' },
  { id: '4', name: '美妆护肤' },
  { id: '5', name: '食品饮料' }
])

// 调整库存对话框
const adjustDialog = ref(false)
const adjusting = ref(false)
const adjustForm = reactive({
  productId: '',
  productName: '',
  currentStock: 0,
  type: 'increase',
  quantity: 0,
  reason: '',
  remark: ''
})

const adjustRules = {
  type: [{ required: true, message: '请选择调整类型', trigger: 'change' }],
  quantity: [{ required: true, message: '请输入调整数量', trigger: 'blur' }],
  reason: [{ required: true, message: '请选择调整原因', trigger: 'change' }]
}

// 批量调整对话框
const batchAdjustDialog = ref(false)
const batchAdjusting = ref(false)
const batchAdjustForm = reactive({
  type: 'increase',
  quantity: 0,
  reason: '',
  remark: ''
})

const batchAdjustRules = {
  type: [{ required: true, message: '请选择调整类型', trigger: 'change' }],
  quantity: [{ required: true, message: '请输入调整数量', trigger: 'blur' }],
  reason: [{ required: true, message: '请选择调整原因', trigger: 'change' }]
}

const adjustFormRef = ref()
const batchAdjustFormRef = ref()

// 获取库存列表
const getInventoryList = async () => {
  loading.value = true
  try {
    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 800))

    // 模拟数据
    inventoryList.value = [
      {
        id: '1',
        name: 'iPhone 14 Pro Max',
        sku: 'IP14PM001',
        categoryName: '电子数码',
        image: 'https://via.placeholder.com/60x60',
        stock: 45,
        minStock: 10,
        price: 8999,
        costPrice: 7500,
        unit: '台',
        updatedAt: new Date()
      },
      {
        id: '2',
        name: '华为 Mate 50',
        sku: 'HWM50001',
        categoryName: '电子数码',
        image: 'https://via.placeholder.com/60x60',
        stock: 3,
        minStock: 5,
        price: 4999,
        costPrice: 4200,
        unit: '台',
        updatedAt: new Date()
      },
      {
        id: '3',
        name: '小米13 Ultra',
        sku: 'MI13U001',
        categoryName: '电子数码',
        image: 'https://via.placeholder.com/60x60',
        stock: 0,
        minStock: 5,
        price: 5999,
        costPrice: 5100,
        unit: '台',
        updatedAt: new Date()
      }
    ]

    pagination.total = 156
  } catch (error) {
    ElMessage.error('获取库存数据失败')
  } finally {
    loading.value = false
  }
}

// 搜索库存
const searchInventory = () => {
  pagination.page = 1
  getInventoryList()
}

// 重置筛选
const resetFilter = () => {
  Object.assign(filterForm, {
    productName: '',
    categoryId: '',
    stockStatus: ''
  })
  searchInventory()
}

// 表格选择
const handleSelectionChange = (selection) => {
  selectedProducts.value = selection
}

// 库存状态相关
const getStockStatusClass = (stock, minStock) => {
  if (stock === 0) return 'stock-out'
  if (stock <= minStock) return 'stock-low'
  return 'stock-normal'
}

const getStockStatusType = (stock, minStock) => {
  if (stock === 0) return 'danger'
  if (stock <= minStock) return 'warning'
  return 'success'
}

const getStockStatusText = (stock, minStock) => {
  if (stock === 0) return '缺货'
  if (stock <= minStock) return '库存不足'
  return '正常'
}

// 调整库存
const adjustStock = (product) => {
  Object.assign(adjustForm, {
    productId: product.id,
    productName: product.name,
    currentStock: product.stock,
    type: 'increase',
    quantity: 0,
    reason: '',
    remark: ''
  })
  adjustDialog.value = true
}

// 确认调整
const confirmAdjust = async () => {
  try {
    await adjustFormRef.value.validate()

    adjusting.value = true

    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 1000))

    ElMessage.success('库存调整成功')
    adjustDialog.value = false
    getInventoryList()
  } catch (error) {
    console.error('调整失败:', error)
  } finally {
    adjusting.value = false
  }
}

// 确认批量调整
const confirmBatchAdjust = async () => {
  if (selectedProducts.value.length === 0) {
    ElMessage.warning('请选择要调整的商品')
    return
  }

  try {
    await batchAdjustFormRef.value.validate()

    batchAdjusting.value = true

    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 1500))

    ElMessage.success(`成功调整 ${selectedProducts.value.length} 个商品的库存`)
    batchAdjustDialog.value = false
    getInventoryList()
  } catch (error) {
    console.error('批量调整失败:', error)
  } finally {
    batchAdjusting.value = false
  }
}

// 查看库存记录
const viewHistory = (product) => {
  ElMessage.info('查看库存记录功能开发中...')
}

// 导出库存报表
const exportInventory = () => {
  ElMessage.info('导出库存报表功能开发中...')
}

// 日期格式化
const formatDate = (date) => {
  return new Date(date).toLocaleString()
}

onMounted(() => {
  getInventoryList()
})
</script>

<style scoped>
.product-inventory {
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

.filter-card {
  margin-bottom: 20px;
}

.stats-row {
  margin-bottom: 20px;
}

.stat-card {
  height: 120px;
}

.stat-item {
  display: flex;
  align-items: center;
  height: 100%;
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  margin-right: 16px;
}

.stat-content {
  flex: 1;
}

.stat-number {
  font-size: 24px;
  font-weight: 600;
  line-height: 1;
  margin-bottom: 4px;
}

.stat-label {
  color: #666;
  font-size: 14px;
}

.table-card {
  margin-bottom: 20px;
}

.product-info {
  display: flex;
  align-items: center;
}

.product-image {
  width: 60px;
  height: 60px;
  border-radius: 4px;
  object-fit: cover;
  margin-right: 12px;
}

.product-details {
  flex: 1;
}

.product-name {
  font-weight: 500;
  margin-bottom: 4px;
}

.product-sku {
  color: #666;
  font-size: 12px;
  margin-bottom: 2px;
}

.product-category {
  color: #999;
  font-size: 12px;
}

.stock-info {
  text-align: center;
}

.stock-number {
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 2px;
}

.stock-normal {
  color: #52c41a;
}

.stock-low {
  color: #fa8c16;
}

.stock-out {
  color: #f5222d;
}

.stock-unit {
  color: #999;
  font-size: 12px;
}

.pagination-wrapper {
  margin-top: 20px;
  text-align: right;
}
</style>