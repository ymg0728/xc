<template>
  <div class="create-coupon">
    <div class="page-header">
      <h1>创建优惠券</h1>
      <div class="breadcrumb">
        <router-link to="/dashboard">首页</router-link>
        <span>/</span>
        <router-link to="/dashboard/marketing/coupons">优惠券管理</router-link>
        <span>/</span>
        <span>创建优惠券</span>
      </div>
    </div>

    <div class="coupon-form-container">
      <el-form
        :model="couponForm"
        :rules="rules"
        ref="couponFormRef"
        label-width="120px"
        class="coupon-form"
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
              <el-form-item label="优惠券名称" prop="name">
                <el-input
                  v-model="couponForm.name"
                  placeholder="请输入优惠券名称"
                  maxlength="50"
                  show-word-limit
                />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="优惠券类型" prop="type">
                <el-select v-model="couponForm.type" style="width: 100%">
                  <el-option label="满减券" value="full_reduction" />
                  <el-option label="打折券" value="discount" />
                  <el-option label="立减券" value="immediate_reduction" />
                  <el-option label="包邮券" value="free_shipping" />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>

          <el-form-item label="优惠券描述">
            <el-input
              v-model="couponForm.description"
              type="textarea"
              :rows="3"
              placeholder="请输入优惠券描述"
              maxlength="200"
              show-word-limit
            />
          </el-form-item>
        </el-card>

        <!-- 优惠设置 -->
        <el-card class="form-section">
          <template #header>
            <div class="section-title">
              <i class="el-icon-money"></i>
              优惠设置
            </div>
          </template>

          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item
                :label="couponForm.type === 'discount' ? '折扣比例' : '优惠金额'"
                prop="discountValue"
              >
                <el-input-number
                  v-model="couponForm.discountValue"
                  :min="couponForm.type === 'discount' ? 0.1 : 1"
                  :max="couponForm.type === 'discount' ? 9.9 : 10000"
                  :precision="couponForm.type === 'discount' ? 1 : 2"
                  style="width: 100%"
                >
                  <template #append>{{ couponForm.type === 'discount' ? '折' : '元' }}</template>
                </el-input-number>
              </el-form-item>
            </el-col>
            <el-col :span="12" v-if="couponForm.type === 'full_reduction'">
              <el-form-item label="使用门槛" prop="minAmount">
                <el-input-number
                  v-model="couponForm.minAmount"
                  :min="0"
                  :precision="2"
                  style="width: 100%"
                >
                  <template #append>元</template>
                </el-input-number>
              </el-form-item>
            </el-col>
          </el-row>

          <el-row :gutter="20" v-if="couponForm.type === 'discount'">
            <el-col :span="12">
              <el-form-item label="最高优惠" prop="maxDiscount">
                <el-input-number
                  v-model="couponForm.maxDiscount"
                  :min="0"
                  :precision="2"
                  style="width: 100%"
                >
                  <template #append>元</template>
                </el-input-number>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="使用门槛" prop="minAmount">
                <el-input-number
                  v-model="couponForm.minAmount"
                  :min="0"
                  :precision="2"
                  style="width: 100%"
                >
                  <template #append>元</template>
                </el-input-number>
              </el-form-item>
            </el-col>
          </el-row>
        </el-card>

        <!-- 发放设置 -->
        <el-card class="form-section">
          <template #header>
            <div class="section-title">
              <i class="el-icon-present"></i>
              发放设置
            </div>
          </template>

          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="发放总量" prop="totalQuantity">
                <el-input-number
                  v-model="couponForm.totalQuantity"
                  :min="1"
                  style="width: 100%"
                >
                  <template #append>张</template>
                </el-input-number>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="每人限领" prop="limitPerUser">
                <el-input-number
                  v-model="couponForm.limitPerUser"
                  :min="1"
                  style="width: 100%"
                >
                  <template #append>张</template>
                </el-input-number>
              </el-form-item>
            </el-col>
          </el-row>

          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="发放开始时间" prop="issueStartTime">
                <el-date-picker
                  v-model="couponForm.issueStartTime"
                  type="datetime"
                  placeholder="选择发放开始时间"
                  style="width: 100%"
                />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="发放结束时间" prop="issueEndTime">
                <el-date-picker
                  v-model="couponForm.issueEndTime"
                  type="datetime"
                  placeholder="选择发放结束时间"
                  style="width: 100%"
                />
              </el-form-item>
            </el-col>
          </el-row>
        </el-card>

        <!-- 使用规则 -->
        <el-card class="form-section">
          <template #header>
            <div class="section-title">
              <i class="el-icon-setting"></i>
              使用规则
            </div>
          </template>

          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="有效期类型" prop="validityType">
                <el-radio-group v-model="couponForm.validityType">
                  <el-radio label="fixed">固定时间</el-radio>
                  <el-radio label="relative">相对时间</el-radio>
                </el-radio-group>
              </el-form-item>
            </el-col>
          </el-row>

          <el-row :gutter="20" v-if="couponForm.validityType === 'fixed'">
            <el-col :span="12">
              <el-form-item label="使用开始时间" prop="useStartTime">
                <el-date-picker
                  v-model="couponForm.useStartTime"
                  type="datetime"
                  placeholder="选择使用开始时间"
                  style="width: 100%"
                />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="使用结束时间" prop="useEndTime">
                <el-date-picker
                  v-model="couponForm.useEndTime"
                  type="datetime"
                  placeholder="选择使用结束时间"
                  style="width: 100%"
                />
              </el-form-item>
            </el-col>
          </el-row>

          <el-row :gutter="20" v-if="couponForm.validityType === 'relative'">
            <el-col :span="12">
              <el-form-item label="有效天数" prop="validityDays">
                <el-input-number
                  v-model="couponForm.validityDays"
                  :min="1"
                  :max="365"
                  style="width: 100%"
                >
                  <template #append>天</template>
                </el-input-number>
              </el-form-item>
            </el-col>
          </el-row>

          <el-form-item label="适用商品">
            <el-radio-group v-model="couponForm.applicableProducts">
              <el-radio label="all">全部商品</el-radio>
              <el-radio label="category">指定分类</el-radio>
              <el-radio label="specific">指定商品</el-radio>
            </el-radio-group>
          </el-form-item>

          <el-form-item v-if="couponForm.applicableProducts === 'category'" label="选择分类">
            <el-select
              v-model="couponForm.selectedCategories"
              multiple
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

          <el-form-item v-if="couponForm.applicableProducts === 'specific'" label="选择商品">
            <el-button @click="selectProductsDialog = true">选择商品</el-button>
            <div v-if="couponForm.selectedProducts.length > 0" class="selected-products">
              <el-tag
                v-for="product in couponForm.selectedProducts"
                :key="product.id"
                closable
                @close="removeProduct(product.id)"
                style="margin-right: 8px; margin-top: 8px"
              >
                {{ product.name }}
              </el-tag>
            </div>
          </el-form-item>
        </el-card>

        <!-- 提交按钮 -->
        <div class="form-actions">
          <el-button size="large" @click="resetForm">重置</el-button>
          <el-button type="primary" size="large" @click="submitForm" :loading="submitting">
            {{ submitting ? '创建中...' : '创建优惠券' }}
          </el-button>
        </div>
      </el-form>
    </div>

    <!-- 选择商品对话框 -->
    <el-dialog
      title="选择商品"
      v-model="selectProductsDialog"
      width="800px"
    >
      <el-input
        v-model="productSearchKeyword"
        placeholder="搜索商品名称"
        @input="searchProducts"
        style="margin-bottom: 16px"
      />
      <el-table
        :data="availableProducts"
        @selection-change="handleProductSelection"
        style="width: 100%"
        max-height="400px"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column label="商品图片" width="80">
          <template #default="{ row }">
            <img :src="row.image" alt="" style="width: 50px; height: 50px; object-fit: cover; border-radius: 4px" />
          </template>
        </el-table-column>
        <el-table-column label="商品名称" prop="name" />
        <el-table-column label="价格" width="100">
          <template #default="{ row }">
            <span>¥{{ row.price }}</span>
          </template>
        </el-table-column>
        <el-table-column label="分类" prop="categoryName" width="100" />
      </el-table>
      <template #footer>
        <el-button @click="selectProductsDialog = false">取消</el-button>
        <el-button type="primary" @click="confirmProductSelection">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'

const router = useRouter()

// 表单数据
const couponForm = reactive({
  name: '',
  type: 'full_reduction',
  description: '',
  discountValue: 0,
  minAmount: 0,
  maxDiscount: 0,
  totalQuantity: 100,
  limitPerUser: 1,
  issueStartTime: null,
  issueEndTime: null,
  validityType: 'fixed',
  useStartTime: null,
  useEndTime: null,
  validityDays: 7,
  applicableProducts: 'all',
  selectedCategories: [],
  selectedProducts: []
})

// 表单验证规则
const rules = {
  name: [
    { required: true, message: '请输入优惠券名称', trigger: 'blur' },
    { min: 2, max: 50, message: '长度在 2 到 50 个字符', trigger: 'blur' }
  ],
  type: [
    { required: true, message: '请选择优惠券类型', trigger: 'change' }
  ],
  discountValue: [
    { required: true, message: '请输入优惠金额或折扣比例', trigger: 'blur' }
  ],
  totalQuantity: [
    { required: true, message: '请输入发放总量', trigger: 'blur' }
  ],
  limitPerUser: [
    { required: true, message: '请输入每人限领数量', trigger: 'blur' }
  ],
  issueStartTime: [
    { required: true, message: '请选择发放开始时间', trigger: 'change' }
  ],
  issueEndTime: [
    { required: true, message: '请选择发放结束时间', trigger: 'change' }
  ]
}

// 其他状态
const couponFormRef = ref()
const submitting = ref(false)
const selectProductsDialog = ref(false)
const productSearchKeyword = ref('')

// 数据
const categories = ref([
  { id: '1', name: '电子数码' },
  { id: '2', name: '服装鞋帽' },
  { id: '3', name: '家居生活' },
  { id: '4', name: '美妆护肤' },
  { id: '5', name: '食品饮料' }
])

const availableProducts = ref([
  {
    id: '1',
    name: 'iPhone 14 Pro Max',
    price: '8999.00',
    categoryName: '电子数码',
    image: 'https://via.placeholder.com/60x60'
  },
  {
    id: '2',
    name: '华为 Mate 50',
    price: '4999.00',
    categoryName: '电子数码',
    image: 'https://via.placeholder.com/60x60'
  }
])

const selectedProductsForDialog = ref([])

// 搜索商品
const searchProducts = () => {
  // 模拟搜索功能
  console.log('搜索商品:', productSearchKeyword.value)
}

// 处理商品选择
const handleProductSelection = (selection) => {
  selectedProductsForDialog.value = selection
}

// 确认商品选择
const confirmProductSelection = () => {
  couponForm.selectedProducts = [...selectedProductsForDialog.value]
  selectProductsDialog.value = false
}

// 移除商品
const removeProduct = (productId) => {
  const index = couponForm.selectedProducts.findIndex(p => p.id === productId)
  if (index > -1) {
    couponForm.selectedProducts.splice(index, 1)
  }
}

// 表单提交
const submitForm = async () => {
  try {
    await couponFormRef.value.validate()

    // 验证时间设置
    if (couponForm.validityType === 'fixed') {
      if (!couponForm.useStartTime || !couponForm.useEndTime) {
        ElMessage.error('请设置使用时间')
        return
      }
    } else {
      if (!couponForm.validityDays) {
        ElMessage.error('请设置有效天数')
        return
      }
    }

    submitting.value = true

    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 2000))

    ElMessage.success('优惠券创建成功！')
    router.push('/dashboard/marketing/coupons')
  } catch (error) {
    console.error('表单验证失败:', error)
  } finally {
    submitting.value = false
  }
}

const resetForm = () => {
  couponFormRef.value.resetFields()
  Object.assign(couponForm, {
    selectedCategories: [],
    selectedProducts: []
  })
}

onMounted(() => {
  // 初始化页面数据
})
</script>

<style scoped>
.create-coupon {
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

.coupon-form-container {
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

.selected-products {
  margin-top: 8px;
  padding: 8px;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  background: #fafafa;
  min-height: 40px;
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