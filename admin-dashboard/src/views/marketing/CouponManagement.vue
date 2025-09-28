<template>
  <div class="coupon-management">
    <!-- 页面标题 -->
    <div class="page-header">
      <h1>🎫 优惠券管理</h1>
      <p>创建和管理各类优惠券，提升用户购买转化率</p>
    </div>

    <!-- 操作工具栏 -->
    <div class="toolbar">
      <el-button type="primary" @click="showAddDialog" :icon="Plus">
        创建优惠券
      </el-button>
      <el-button @click="refreshCoupons" :icon="Refresh" :loading="loading">
        刷新数据
      </el-button>
      <el-button @click="exportCoupons" :icon="Download">
        导出数据
      </el-button>
    </div>

    <!-- 筛选条件 -->
    <div class="filter-section">
      <el-form inline>
        <el-form-item label="优惠券类型">
          <el-select v-model="filters.type" placeholder="全部类型" clearable>
            <el-option label="满减券" value="discount" />
            <el-option label="折扣券" value="percentage" />
            <el-option label="免运费券" value="shipping" />
            <el-option label="新人专享" value="newuser" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="filters.status" placeholder="全部状态" clearable>
            <el-option label="未开始" value="upcoming" />
            <el-option label="进行中" value="active" />
            <el-option label="已结束" value="expired" />
            <el-option label="已停用" value="disabled" />
          </el-select>
        </el-form-item>
        <el-form-item label="创建时间">
          <el-date-picker
            v-model="filters.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="applyFilters">搜索</el-button>
          <el-button @click="resetFilters">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <!-- 优惠券列表 -->
    <div class="coupon-list">
      <el-table :data="paginatedCoupons" v-loading="loading" stripe>
        <el-table-column label="优惠券信息" min-width="280">
          <template #default="{ row }">
            <div class="coupon-info">
              <div class="coupon-preview">
                <div class="coupon-card" :class="getCouponTypeClass(row.type)">
                  <div class="coupon-amount">
                    <span v-if="row.type === 'discount'">￥{{ row.discountAmount }}</span>
                    <span v-else-if="row.type === 'percentage'">{{ row.discountPercent }}折</span>
                    <span v-else-if="row.type === 'shipping'">免运费</span>
                    <span v-else>优惠券</span>
                  </div>
                  <div class="coupon-condition">
                    <span v-if="row.minAmount > 0">满{{ row.minAmount }}元可用</span>
                    <span v-else>无门槛</span>
                  </div>
                </div>
              </div>
              <div class="coupon-details">
                <div class="coupon-name">{{ row.name }}</div>
                <div class="coupon-desc">{{ row.description }}</div>
                <div class="coupon-meta">
                  <el-tag :type="getCouponStatusType(row.status)" size="small">
                    {{ getCouponStatusText(row.status) }}
                  </el-tag>
                  <span class="coupon-type">{{ getCouponTypeText(row.type) }}</span>
                </div>
              </div>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="使用情况" width="120" align="center">
          <template #default="{ row }">
            <div class="usage-info">
              <div class="usage-numbers">
                <div class="used">已用: {{ row.usedCount }}</div>
                <div class="total">总数: {{ row.totalCount }}</div>
              </div>
              <el-progress
                :percentage="getUsagePercentage(row)"
                :status="getUsagePercentage(row) > 80 ? 'exception' : 'success'"
                :stroke-width="4"
              />
            </div>
          </template>
        </el-table-column>

        <el-table-column label="有效期" width="180">
          <template #default="{ row }">
            <div class="validity-period">
              <div class="start-time">{{ formatDateTime(row.startTime) }}</div>
              <div class="end-time">{{ formatDateTime(row.endTime) }}</div>
              <div class="remaining-time" :class="getTimeStatus(row)">
                {{ getRemainingTimeText(row) }}
              </div>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="适用范围" width="120">
          <template #default="{ row }">
            <div class="applicable-scope">
              <el-tag size="small" v-if="row.applicableProducts.length === 0">全部商品</el-tag>
              <el-tag size="small" v-else>{{ row.applicableProducts.length }}个商品</el-tag>
              <br>
              <el-tag size="small" type="info" v-if="row.applicableCategories.length > 0">
                {{ row.applicableCategories.length }}个分类
              </el-tag>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <div class="action-buttons">
              <el-button size="small" @click="viewCoupon(row)" :icon="View">
                查看
              </el-button>
              <el-button size="small" type="primary" @click="editCoupon(row)" :icon="Edit">
                编辑
              </el-button>
              <el-dropdown @command="(command) => handleMoreAction(command, row)">
                <el-button size="small" :icon="MoreFilled">
                  更多
                </el-button>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item command="toggle" :icon="row.status === 'active' ? 'VideoPause' : 'VideoPlay'">
                      {{ row.status === 'active' ? '停用' : '启用' }}
                    </el-dropdown-item>
                    <el-dropdown-item command="copy" :icon="CopyDocument">
                      复制优惠券
                    </el-dropdown-item>
                    <el-dropdown-item command="share" :icon="Share">
                      分享链接
                    </el-dropdown-item>
                    <el-dropdown-item command="delete" :icon="Delete" divided>
                      删除
                    </el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </div>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.size"
          :page-sizes="[10, 20, 50, 100]"
          :total="filteredCoupons.length"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </div>

    <!-- 创建/编辑优惠券对话框 -->
    <el-dialog
      v-model="showDialog"
      :title="isEdit ? '编辑优惠券' : '创建优惠券'"
      width="70%"
      :close-on-click-modal="false"
    >
      <el-form
        ref="couponFormRef"
        :model="couponForm"
        :rules="couponRules"
        label-width="120px"
        class="coupon-form"
      >
        <el-tabs v-model="activeTab">
          <!-- 基础信息 -->
          <el-tab-pane label="基础信息" name="basic">
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="优惠券名称" prop="name">
                  <el-input v-model="couponForm.name" placeholder="请输入优惠券名称" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="优惠券类型" prop="type">
                  <el-select v-model="couponForm.type" placeholder="选择类型">
                    <el-option label="满减券" value="discount" />
                    <el-option label="折扣券" value="percentage" />
                    <el-option label="免运费券" value="shipping" />
                    <el-option label="新人专享" value="newuser" />
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>

            <el-form-item label="优惠券描述" prop="description">
              <el-input
                v-model="couponForm.description"
                type="textarea"
                :rows="3"
                placeholder="请输入优惠券描述"
              />
            </el-form-item>

            <!-- 优惠金额设置 -->
            <el-row :gutter="20">
              <el-col :span="12" v-if="couponForm.type === 'discount'">
                <el-form-item label="优惠金额" prop="discountAmount">
                  <el-input-number
                    v-model="couponForm.discountAmount"
                    :min="0.01"
                    :step="0.01"
                    :precision="2"
                    placeholder="优惠金额"
                  />
                  <span class="input-suffix">元</span>
                </el-form-item>
              </el-col>
              <el-col :span="12" v-if="couponForm.type === 'percentage'">
                <el-form-item label="折扣比例" prop="discountPercent">
                  <el-input-number
                    v-model="couponForm.discountPercent"
                    :min="0.1"
                    :max="9.9"
                    :step="0.1"
                    :precision="1"
                    placeholder="折扣比例"
                  />
                  <span class="input-suffix">折</span>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="使用门槛" prop="minAmount">
                  <el-input-number
                    v-model="couponForm.minAmount"
                    :min="0"
                    :step="1"
                    :precision="2"
                    placeholder="最低消费金额"
                  />
                  <span class="input-suffix">元（0表示无门槛）</span>
                </el-form-item>
              </el-col>
            </el-row>

            <!-- 发放数量和有效期 -->
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="发放数量" prop="totalCount">
                  <el-input-number
                    v-model="couponForm.totalCount"
                    :min="1"
                    :step="1"
                    placeholder="优惠券总数量"
                  />
                  <span class="input-suffix">张</span>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="每人限领" prop="limitPerUser">
                  <el-input-number
                    v-model="couponForm.limitPerUser"
                    :min="1"
                    :step="1"
                    placeholder="每人限领数量"
                  />
                  <span class="input-suffix">张</span>
                </el-form-item>
              </el-col>
            </el-row>

            <el-form-item label="有效期" prop="validityPeriod">
              <el-date-picker
                v-model="couponForm.validityPeriod"
                type="datetimerange"
                range-separator="至"
                start-placeholder="开始时间"
                end-placeholder="结束时间"
                format="YYYY-MM-DD HH:mm:ss"
                value-format="YYYY-MM-DD HH:mm:ss"
              />
            </el-form-item>
          </el-tab-pane>

          <!-- 适用范围 -->
          <el-tab-pane label="适用范围" name="scope">
            <el-form-item label="适用商品">
              <el-radio-group v-model="couponForm.productScope">
                <el-radio label="all">全部商品</el-radio>
                <el-radio label="categories">指定分类</el-radio>
                <el-radio label="products">指定商品</el-radio>
              </el-radio-group>
            </el-form-item>

            <!-- 指定分类 -->
            <el-form-item v-if="couponForm.productScope === 'categories'" label="选择分类">
              <el-select
                v-model="couponForm.applicableCategories"
                multiple
                placeholder="选择适用的商品分类"
                style="width: 100%"
              >
                <el-option
                  v-for="category in categoryOptions"
                  :key="category.id"
                  :label="category.name"
                  :value="category.id"
                />
              </el-select>
            </el-form-item>

            <!-- 指定商品 -->
            <el-form-item v-if="couponForm.productScope === 'products'" label="选择商品">
              <el-select
                v-model="couponForm.applicableProducts"
                multiple
                filterable
                remote
                placeholder="搜索并选择适用的商品"
                :remote-method="searchProducts"
                :loading="searchLoading"
                style="width: 100%"
              >
                <el-option
                  v-for="product in productOptions"
                  :key="product.id"
                  :label="product.name"
                  :value="product.id"
                />
              </el-select>
            </el-form-item>

            <el-form-item label="用户限制">
              <el-checkbox-group v-model="couponForm.userRestrictions">
                <el-checkbox label="newUser">仅限新用户</el-checkbox>
                <el-checkbox label="vipUser">仅限VIP用户</el-checkbox>
                <el-checkbox label="memberLevel">指定会员等级</el-checkbox>
              </el-checkbox-group>
            </el-form-item>

            <el-form-item v-if="couponForm.userRestrictions.includes('memberLevel')" label="会员等级">
              <el-select
                v-model="couponForm.requiredMemberLevels"
                multiple
                placeholder="选择会员等级"
              >
                <el-option label="青铜会员" value="bronze" />
                <el-option label="白银会员" value="silver" />
                <el-option label="黄金会员" value="gold" />
                <el-option label="铂金会员" value="platinum" />
                <el-option label="钻石会员" value="diamond" />
              </el-select>
            </el-form-item>
          </el-tab-pane>

          <!-- 发放设置 -->
          <el-tab-pane label="发放设置" name="distribution">
            <el-form-item label="发放方式">
              <el-radio-group v-model="couponForm.distributionMethod">
                <el-radio label="manual">手动发放</el-radio>
                <el-radio label="auto">自动发放</el-radio>
                <el-radio label="code">兑换码发放</el-radio>
              </el-radio-group>
            </el-form-item>

            <el-form-item v-if="couponForm.distributionMethod === 'auto'" label="自动发放条件">
              <el-checkbox-group v-model="couponForm.autoDistributionConditions">
                <el-checkbox label="register">用户注册</el-checkbox>
                <el-checkbox label="firstOrder">首次下单</el-checkbox>
                <el-checkbox label="orderAmount">订单金额达到</el-checkbox>
                <el-checkbox label="birthday">生日当天</el-checkbox>
              </el-checkbox-group>
            </el-form-item>

            <el-form-item v-if="couponForm.autoDistributionConditions.includes('orderAmount')" label="订单金额">
              <el-input-number
                v-model="couponForm.orderAmountThreshold"
                :min="0"
                :step="1"
                placeholder="订单金额阈值"
              />
              <span class="input-suffix">元</span>
            </el-form-item>

            <el-form-item v-if="couponForm.distributionMethod === 'code'" label="兑换码">
              <el-input v-model="couponForm.exchangeCode" placeholder="输入兑换码" />
              <el-button @click="generateExchangeCode">随机生成</el-button>
            </el-form-item>

            <el-form-item label="发放时间">
              <el-radio-group v-model="couponForm.distributionTiming">
                <el-radio label="immediate">立即发放</el-radio>
                <el-radio label="scheduled">定时发放</el-radio>
              </el-radio-group>
            </el-form-item>

            <el-form-item v-if="couponForm.distributionTiming === 'scheduled'" label="发放时间">
              <el-date-picker
                v-model="couponForm.scheduledTime"
                type="datetime"
                placeholder="选择发放时间"
                format="YYYY-MM-DD HH:mm:ss"
                value-format="YYYY-MM-DD HH:mm:ss"
              />
            </el-form-item>
          </el-tab-pane>
        </el-tabs>
      </el-form>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="showDialog = false">取消</el-button>
          <el-button type="primary" @click="saveCoupon" :loading="saving">
            {{ isEdit ? '更新' : '创建' }}
          </el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 优惠券详情对话框 -->
    <el-dialog v-model="showDetailDialog" title="优惠券详情" width="50%">
      <div v-if="currentCoupon" class="coupon-detail">
        <div class="detail-section">
          <h3>基础信息</h3>
          <el-descriptions :column="2" border>
            <el-descriptions-item label="优惠券名称">{{ currentCoupon.name }}</el-descriptions-item>
            <el-descriptions-item label="类型">{{ getCouponTypeText(currentCoupon.type) }}</el-descriptions-item>
            <el-descriptions-item label="优惠金额">
              <span v-if="currentCoupon.type === 'discount'">￥{{ currentCoupon.discountAmount }}</span>
              <span v-else-if="currentCoupon.type === 'percentage'">{{ currentCoupon.discountPercent }}折</span>
              <span v-else>免运费</span>
            </el-descriptions-item>
            <el-descriptions-item label="使用门槛">
              {{ currentCoupon.minAmount > 0 ? `满${currentCoupon.minAmount}元` : '无门槛' }}
            </el-descriptions-item>
            <el-descriptions-item label="状态">
              <el-tag :type="getCouponStatusType(currentCoupon.status)">
                {{ getCouponStatusText(currentCoupon.status) }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="有效期">
              {{ formatDateTime(currentCoupon.startTime) }} 至 {{ formatDateTime(currentCoupon.endTime) }}
            </el-descriptions-item>
          </el-descriptions>
        </div>

        <div class="detail-section">
          <h3>使用统计</h3>
          <el-row :gutter="20">
            <el-col :span="8">
              <div class="stat-card">
                <div class="stat-number">{{ currentCoupon.totalCount }}</div>
                <div class="stat-label">总发放量</div>
              </div>
            </el-col>
            <el-col :span="8">
              <div class="stat-card">
                <div class="stat-number">{{ currentCoupon.usedCount }}</div>
                <div class="stat-label">已使用</div>
              </div>
            </el-col>
            <el-col :span="8">
              <div class="stat-card">
                <div class="stat-number">{{ getUsagePercentage(currentCoupon) }}%</div>
                <div class="stat-label">使用率</div>
              </div>
            </el-col>
          </el-row>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Plus, Refresh, Download, View, Edit, Delete, Share, CopyDocument,
  MoreFilled, VideoPause, VideoPlay
} from '@element-plus/icons-vue'

// 响应式数据
const loading = ref(false)
const saving = ref(false)
const searchLoading = ref(false)
const showDialog = ref(false)
const showDetailDialog = ref(false)
const isEdit = ref(false)
const activeTab = ref('basic')
const currentCoupon = ref(null)

// 筛选条件
const filters = reactive({
  type: '',
  status: '',
  dateRange: []
})

// 分页
const pagination = reactive({
  page: 1,
  size: 20
})

// 优惠券列表数据
const coupons = ref([
  {
    id: 1,
    name: '新用户专享大礼包',
    description: '新注册用户专享50元无门槛优惠券',
    type: 'discount',
    discountAmount: 50,
    discountPercent: null,
    minAmount: 0,
    totalCount: 1000,
    usedCount: 234,
    limitPerUser: 1,
    status: 'active',
    startTime: '2024-03-01 00:00:00',
    endTime: '2024-06-30 23:59:59',
    applicableProducts: [],
    applicableCategories: [],
    userRestrictions: ['newUser'],
    distributionMethod: 'auto',
    createdAt: '2024-03-01 10:00:00'
  },
  {
    id: 2,
    name: '满100减20优惠券',
    description: '全场商品满100元减20元',
    type: 'discount',
    discountAmount: 20,
    discountPercent: null,
    minAmount: 100,
    totalCount: 500,
    usedCount: 89,
    limitPerUser: 3,
    status: 'active',
    startTime: '2024-03-01 00:00:00',
    endTime: '2024-03-31 23:59:59',
    applicableProducts: [],
    applicableCategories: [],
    userRestrictions: [],
    distributionMethod: 'manual',
    createdAt: '2024-03-01 10:00:00'
  },
  {
    id: 3,
    name: '防护服8折优惠券',
    description: '防护服专区8折优惠',
    type: 'percentage',
    discountAmount: null,
    discountPercent: 8.0,
    minAmount: 50,
    totalCount: 200,
    usedCount: 156,
    limitPerUser: 1,
    status: 'active',
    startTime: '2024-03-01 00:00:00',
    endTime: '2024-04-30 23:59:59',
    applicableProducts: [],
    applicableCategories: [1],
    userRestrictions: [],
    distributionMethod: 'code',
    exchangeCode: 'PROTECT80',
    createdAt: '2024-03-01 10:00:00'
  }
])

// 分类选项
const categoryOptions = ref([
  { id: 1, name: '防护服' },
  { id: 2, name: '防护面具' },
  { id: 3, name: '防护手套' },
  { id: 4, name: '防护鞋套' },
  { id: 5, name: '消毒用品' },
  { id: 6, name: '医疗器械' }
])

// 商品选项
const productOptions = ref([])

// 优惠券表单
const couponForm = reactive({
  name: '',
  description: '',
  type: 'discount',
  discountAmount: 0,
  discountPercent: 8.0,
  minAmount: 0,
  totalCount: 100,
  limitPerUser: 1,
  validityPeriod: [],
  productScope: 'all',
  applicableCategories: [],
  applicableProducts: [],
  userRestrictions: [],
  requiredMemberLevels: [],
  distributionMethod: 'manual',
  autoDistributionConditions: [],
  orderAmountThreshold: 0,
  exchangeCode: '',
  distributionTiming: 'immediate',
  scheduledTime: ''
})

// 表单验证规则
const couponRules = {
  name: [
    { required: true, message: '请输入优惠券名称', trigger: 'blur' }
  ],
  type: [
    { required: true, message: '请选择优惠券类型', trigger: 'change' }
  ],
  discountAmount: [
    { required: true, message: '请输入优惠金额', trigger: 'blur' }
  ],
  discountPercent: [
    { required: true, message: '请输入折扣比例', trigger: 'blur' }
  ],
  totalCount: [
    { required: true, message: '请输入发放数量', trigger: 'blur' }
  ],
  validityPeriod: [
    { required: true, message: '请选择有效期', trigger: 'change' }
  ]
}

// 计算属性
const filteredCoupons = computed(() => {
  let result = coupons.value

  if (filters.type) {
    result = result.filter(coupon => coupon.type === filters.type)
  }

  if (filters.status) {
    result = result.filter(coupon => coupon.status === filters.status)
  }

  if (filters.dateRange && filters.dateRange.length === 2) {
    const [start, end] = filters.dateRange
    result = result.filter(coupon => {
      const createTime = new Date(coupon.createdAt)
      return createTime >= start && createTime <= end
    })
  }

  return result
})

const paginatedCoupons = computed(() => {
  const start = (pagination.page - 1) * pagination.size
  const end = start + pagination.size
  return filteredCoupons.value.slice(start, end)
})

// 方法
const refreshCoupons = async () => {
  try {
    loading.value = true

    // 模拟API调用延迟
    await new Promise(resolve => setTimeout(resolve, 800))

    // 模拟从本地存储获取更新的优惠券数据
    const storedCoupons = localStorage.getItem('coupons')
    if (storedCoupons) {
      try {
        coupons.value = JSON.parse(storedCoupons)
      } catch (e) {
        console.error('解析存储的优惠券数据失败:', e)
      }
    }

    // 更新优惠券状态（检查是否过期）
    const now = new Date()
    coupons.value.forEach(coupon => {
      const endTime = new Date(coupon.endTime)
      if (endTime < now && coupon.status !== 'expired') {
        coupon.status = 'expired'
      }
    })

    // 保存更新后的数据
    localStorage.setItem('coupons', JSON.stringify(coupons.value))

    ElMessage.success('优惠券数据已刷新')
  } catch (error) {
    ElMessage.error('刷新失败：' + error.message)
  } finally {
    loading.value = false
  }
}

const showAddDialog = () => {
  isEdit.value = false
  resetCouponForm()
  showDialog.value = true
  activeTab.value = 'basic'
}

const editCoupon = (coupon) => {
  isEdit.value = true
  currentCoupon.value = coupon
  Object.assign(couponForm, {
    ...coupon,
    validityPeriod: [coupon.startTime, coupon.endTime]
  })
  showDialog.value = true
  activeTab.value = 'basic'
}

const viewCoupon = (coupon) => {
  currentCoupon.value = coupon
  showDetailDialog.value = true
}

const saveCoupon = async () => {
  try {
    saving.value = true

    // 表单验证
    if (!couponForm.name.trim()) {
      ElMessage.error('请输入优惠券名称')
      return
    }

    if (!couponForm.type) {
      ElMessage.error('请选择优惠券类型')
      return
    }

    if (couponForm.type === 'discount' && (!couponForm.discountAmount || couponForm.discountAmount <= 0)) {
      ElMessage.error('请输入有效的优惠金额')
      return
    }

    if (couponForm.type === 'percentage' && (!couponForm.discountPercent || couponForm.discountPercent <= 0 || couponForm.discountPercent >= 10)) {
      ElMessage.error('请输入有效的折扣比例(0.1-9.9)')
      return
    }

    if (!couponForm.validityPeriod || couponForm.validityPeriod.length !== 2) {
      ElMessage.error('请选择有效期')
      return
    }

    if (!couponForm.totalCount || couponForm.totalCount <= 0) {
      ElMessage.error('请输入有效的发放数量')
      return
    }

    // 模拟API调用延迟
    await new Promise(resolve => setTimeout(resolve, 1000))

    if (isEdit.value) {
      // 更新现有优惠券
      const index = coupons.value.findIndex(c => c.id === currentCoupon.value.id)
      if (index !== -1) {
        const updatedCoupon = {
          ...currentCoupon.value,
          ...couponForm,
          startTime: couponForm.validityPeriod[0],
          endTime: couponForm.validityPeriod[1],
          updatedAt: new Date().toISOString()
        }
        coupons.value[index] = updatedCoupon

        // 更新本地存储
        localStorage.setItem('coupons', JSON.stringify(coupons.value))
      }
      ElMessage.success('优惠券更新成功')
    } else {
      // 创建新优惠券
      const newCoupon = {
        id: Date.now(),
        ...couponForm,
        startTime: couponForm.validityPeriod[0],
        endTime: couponForm.validityPeriod[1],
        usedCount: 0,
        status: new Date() < new Date(couponForm.validityPeriod[0]) ? 'upcoming' : 'active',
        createdAt: new Date().toISOString()
      }

      coupons.value.unshift(newCoupon)

      // 保存到本地存储
      localStorage.setItem('coupons', JSON.stringify(coupons.value))

      ElMessage.success('优惠券创建成功')
    }

    showDialog.value = false
    await refreshCoupons()
  } catch (error) {
    ElMessage.error('保存失败：' + error.message)
  } finally {
    saving.value = false
  }
}

const handleMoreAction = async (command, coupon) => {
  switch (command) {
    case 'toggle':
      await toggleCouponStatus(coupon)
      break
    case 'copy':
      await copyCoupon(coupon)
      break
    case 'share':
      await shareCoupon(coupon)
      break
    case 'delete':
      await deleteCoupon(coupon)
      break
  }
}

const toggleCouponStatus = async (coupon) => {
  try {
    const newStatus = coupon.status === 'active' ? 'disabled' : 'active'

    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 500))

    // 更新优惠券状态
    coupon.status = newStatus

    // 更新本地存储
    const updatedCoupons = coupons.value.map(c =>
      c.id === coupon.id ? { ...c, status: newStatus } : c
    )
    coupons.value = updatedCoupons
    localStorage.setItem('coupons', JSON.stringify(updatedCoupons))

    ElMessage.success(`优惠券已${newStatus === 'active' ? '启用' : '停用'}`)
  } catch (error) {
    ElMessage.error('操作失败：' + error.message)
  }
}

const copyCoupon = async (coupon) => {
  try {
    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 800))

    // 创建复制的优惠券
    const copiedCoupon = {
      ...coupon,
      id: Date.now(),
      name: `${coupon.name} (副本)`,
      usedCount: 0,
      status: 'disabled', // 新复制的优惠券默认为禁用状态
      createdAt: new Date().toISOString(),
      exchangeCode: coupon.exchangeCode ? `${coupon.exchangeCode}_COPY` : ''
    }

    // 如果原优惠券已过期，调整新优惠券的有效期
    const now = new Date()
    const endTime = new Date(coupon.endTime)
    if (endTime < now) {
      const newStartTime = new Date()
      const newEndTime = new Date(newStartTime.getTime() + 30 * 24 * 60 * 60 * 1000) // 30天后
      copiedCoupon.startTime = newStartTime.toISOString().replace('T', ' ').substring(0, 19)
      copiedCoupon.endTime = newEndTime.toISOString().replace('T', ' ').substring(0, 19)
      copiedCoupon.status = 'active'
    }

    // 添加到优惠券列表
    coupons.value.unshift(copiedCoupon)

    // 保存到本地存储
    localStorage.setItem('coupons', JSON.stringify(coupons.value))

    ElMessage.success('优惠券复制成功')
    await refreshCoupons()
  } catch (error) {
    ElMessage.error('复制失败：' + error.message)
  }
}

const shareCoupon = async (coupon) => {
  try {
    const shareUrl = `${window.location.origin}/coupon/${coupon.id}`
    await navigator.clipboard.writeText(shareUrl)
    ElMessage.success('分享链接已复制到剪贴板')
  } catch (error) {
    ElMessage.error('复制链接失败')
  }
}

const deleteCoupon = async (coupon) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除优惠券"${coupon.name}"吗？此操作不可恢复。`,
      '删除确认',
      {
        confirmButtonText: '确定删除',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    // 检查优惠券是否可以删除
    if (coupon.usedCount > 0) {
      await ElMessageBox.confirm(
        `该优惠券已被使用${coupon.usedCount}次，删除后可能影响用户使用。确认删除吗？`,
        '重要提醒',
        {
          confirmButtonText: '仍要删除',
          cancelButtonText: '取消',
          type: 'error'
        }
      )
    }

    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 500))

    // 从列表中删除优惠券
    const index = coupons.value.findIndex(c => c.id === coupon.id)
    if (index !== -1) {
      coupons.value.splice(index, 1)
    }

    // 更新本地存储
    localStorage.setItem('coupons', JSON.stringify(coupons.value))

    // 记录删除操作到日志
    const deleteLog = {
      id: Date.now(),
      action: 'delete_coupon',
      couponId: coupon.id,
      couponName: coupon.name,
      operator: '管理员',
      timestamp: new Date().toISOString(),
      details: {
        usedCount: coupon.usedCount,
        totalCount: coupon.totalCount,
        type: coupon.type
      }
    }

    // 保存操作日志
    const logs = JSON.parse(localStorage.getItem('operationLogs') || '[]')
    logs.unshift(deleteLog)
    localStorage.setItem('operationLogs', JSON.stringify(logs.slice(0, 1000))) // 保留最近1000条日志

    ElMessage.success('优惠券删除成功')
  } catch (error) {
    // 用户取消或删除失败
    if (error !== 'cancel') {
      ElMessage.error('删除失败：' + error.message)
    }
  }
}

const searchProducts = async (query) => {
  if (!query) {
    productOptions.value = []
    return
  }

  try {
    searchLoading.value = true

    // 模拟API调用延迟
    await new Promise(resolve => setTimeout(resolve, 600))

    // 模拟商品数据库
    const mockProducts = [
      { id: 1, name: '防护服A型号', category: '防护装备', price: 89.9 },
      { id: 2, name: '防护面具N95', category: '防护装备', price: 12.5 },
      { id: 3, name: '医用手套', category: '防护装备', price: 15.8 },
      { id: 4, name: '防护鞋套', category: '防护装备', price: 8.9 },
      { id: 5, name: '消毒液500ml', category: '消毒用品', price: 25.6 },
      { id: 6, name: '酒精湿巾', category: '消毒用品', price: 18.8 },
      { id: 7, name: '体温计', category: '医疗器械', price: 58.0 },
      { id: 8, name: '口罩KN95', category: '防护装备', price: 3.5 },
      { id: 9, name: '防护眼镜', category: '防护装备', price: 45.2 },
      { id: 10, name: '洗手液', category: '消毒用品', price: 12.9 },
      { id: 11, name: '防护服B型号', category: '防护装备', price: 95.0 },
      { id: 12, name: '紫外线消毒灯', category: '消毒设备', price: 128.0 }
    ]

    // 根据查询条件过滤商品
    const filteredProducts = mockProducts.filter(product =>
      product.name.toLowerCase().includes(query.toLowerCase()) ||
      product.category.includes(query)
    )

    // 限制返回结果数量
    productOptions.value = filteredProducts.slice(0, 10).map(product => ({
      id: product.id,
      name: `${product.name} (￥${product.price})`,
      originalName: product.name,
      category: product.category,
      price: product.price
    }))

  } catch (error) {
    ElMessage.error('搜索商品失败')
    productOptions.value = []
  } finally {
    searchLoading.value = false
  }
}

const generateExchangeCode = () => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  let code = ''
  for (let i = 0; i < 8; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  couponForm.exchangeCode = code
}

const resetCouponForm = () => {
  Object.assign(couponForm, {
    name: '',
    description: '',
    type: 'discount',
    discountAmount: 0,
    discountPercent: 8.0,
    minAmount: 0,
    totalCount: 100,
    limitPerUser: 1,
    validityPeriod: [],
    productScope: 'all',
    applicableCategories: [],
    applicableProducts: [],
    userRestrictions: [],
    requiredMemberLevels: [],
    distributionMethod: 'manual',
    autoDistributionConditions: [],
    orderAmountThreshold: 0,
    exchangeCode: '',
    distributionTiming: 'immediate',
    scheduledTime: ''
  })
}

const applyFilters = () => {
  pagination.page = 1
}

const resetFilters = () => {
  Object.assign(filters, {
    type: '',
    status: '',
    dateRange: []
  })
  pagination.page = 1
}

const exportCoupons = () => {
  try {
    const data = filteredCoupons.value

    if (data.length === 0) {
      ElMessage.warning('暂无优惠券数据可导出')
      return
    }

    // 构建CSV内容
    const csvHeader = [
      '优惠券名称', '类型', '优惠金额/折扣', '使用门槛', '总发放量',
      '已使用量', '使用率', '状态', '开始时间', '结束时间', '创建时间'
    ]

    const csvRows = data.map(coupon => [
      coupon.name,
      getCouponTypeText(coupon.type),
      coupon.type === 'discount' ? `￥${coupon.discountAmount}` :
      coupon.type === 'percentage' ? `${coupon.discountPercent}折` : '免运费',
      coupon.minAmount > 0 ? `满${coupon.minAmount}元` : '无门槛',
      coupon.totalCount,
      coupon.usedCount,
      `${getUsagePercentage(coupon)}%`,
      getCouponStatusText(coupon.status),
      coupon.startTime,
      coupon.endTime,
      coupon.createdAt
    ])

    const csvContent = [csvHeader, ...csvRows]
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n')

    // 添加BOM标识确保中文正确显示
    const BOM = '\uFEFF'
    const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)

    const link = document.createElement('a')
    link.href = url
    link.download = `优惠券数据_${new Date().toISOString().split('T')[0]}.csv`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)

    ElMessage.success('优惠券数据导出成功')
  } catch (error) {
    ElMessage.error('导出失败：' + error.message)
  }
}

const handleSizeChange = (size) => {
  pagination.size = size
  pagination.page = 1
}

const handleCurrentChange = (page) => {
  pagination.page = page
}

// 工具方法
const getCouponTypeClass = (type) => {
  const classes = {
    discount: 'discount-coupon',
    percentage: 'percentage-coupon',
    shipping: 'shipping-coupon',
    newuser: 'newuser-coupon'
  }
  return classes[type] || 'default-coupon'
}

const getCouponTypeText = (type) => {
  const texts = {
    discount: '满减券',
    percentage: '折扣券',
    shipping: '免运费券',
    newuser: '新人专享'
  }
  return texts[type] || '优惠券'
}

const getCouponStatusType = (status) => {
  const types = {
    upcoming: 'info',
    active: 'success',
    expired: 'warning',
    disabled: 'danger'
  }
  return types[status] || 'info'
}

const getCouponStatusText = (status) => {
  const texts = {
    upcoming: '未开始',
    active: '进行中',
    expired: '已结束',
    disabled: '已停用'
  }
  return texts[status] || '未知状态'
}

const getUsagePercentage = (coupon) => {
  if (coupon.totalCount === 0) return 0
  return Math.round((coupon.usedCount / coupon.totalCount) * 100)
}

const getTimeStatus = (coupon) => {
  const now = new Date()
  const endTime = new Date(coupon.endTime)
  const diffDays = Math.ceil((endTime - now) / (1000 * 60 * 60 * 24))

  if (diffDays < 0) return 'expired'
  if (diffDays <= 7) return 'expiring'
  return 'normal'
}

const getRemainingTimeText = (coupon) => {
  const now = new Date()
  const endTime = new Date(coupon.endTime)
  const diffDays = Math.ceil((endTime - now) / (1000 * 60 * 60 * 24))

  if (diffDays < 0) return '已过期'
  if (diffDays === 0) return '今日过期'
  if (diffDays <= 7) return `${diffDays}天后过期`
  return `剩余${diffDays}天`
}

const formatDateTime = (dateTimeStr) => {
  return new Date(dateTimeStr).toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// 生命周期
onMounted(() => {
  refreshCoupons()
})
</script>

<style scoped>
.coupon-management {
  padding: 20px;
}

.page-header {
  margin-bottom: 20px;
}

.page-header h1 {
  margin: 0 0 8px 0;
  font-size: 24px;
  color: #303133;
}

.page-header p {
  margin: 0;
  color: #909399;
  font-size: 14px;
}

.toolbar {
  margin-bottom: 20px;
  display: flex;
  gap: 12px;
}

.filter-section {
  margin-bottom: 20px;
  padding: 16px;
  background: #f8f9fa;
  border-radius: 8px;
}

.coupon-list {
  background: white;
  border-radius: 8px;
  overflow: hidden;
}

.coupon-info {
  display: flex;
  gap: 16px;
  align-items: center;
}

.coupon-preview {
  flex-shrink: 0;
}

.coupon-card {
  width: 120px;
  height: 60px;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  color: white;
  font-weight: bold;
}

.discount-coupon {
  background: linear-gradient(135deg, #ff6b6b, #ee5a24);
}

.percentage-coupon {
  background: linear-gradient(135deg, #4ecdc4, #44a08d);
}

.shipping-coupon {
  background: linear-gradient(135deg, #45b7d1, #96c93d);
}

.newuser-coupon {
  background: linear-gradient(135deg, #f093fb, #f5576c);
}

.coupon-amount {
  font-size: 16px;
  line-height: 1;
}

.coupon-condition {
  font-size: 10px;
  opacity: 0.9;
}

.coupon-details {
  flex: 1;
}

.coupon-name {
  font-weight: 600;
  color: #303133;
  margin-bottom: 4px;
}

.coupon-desc {
  color: #909399;
  font-size: 12px;
  margin-bottom: 8px;
}

.coupon-meta {
  display: flex;
  gap: 12px;
  align-items: center;
}

.coupon-type {
  font-size: 12px;
  color: #606266;
}

.usage-info {
  text-align: center;
}

.usage-numbers {
  margin-bottom: 8px;
}

.used, .total {
  font-size: 12px;
  color: #606266;
}

.validity-period {
  font-size: 12px;
}

.start-time, .end-time {
  color: #606266;
  margin-bottom: 2px;
}

.remaining-time {
  font-weight: 600;
}

.remaining-time.normal {
  color: #67c23a;
}

.remaining-time.expiring {
  color: #e6a23c;
}

.remaining-time.expired {
  color: #f56c6c;
}

.applicable-scope {
  text-align: center;
}

.action-buttons {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.pagination-wrapper {
  padding: 20px;
  text-align: center;
  border-top: 1px solid #ebeef5;
}

.coupon-form {
  max-height: 60vh;
  overflow-y: auto;
}

.input-suffix {
  margin-left: 8px;
  color: #909399;
  font-size: 12px;
}

.coupon-detail {
  max-height: 60vh;
  overflow-y: auto;
}

.detail-section {
  margin-bottom: 24px;
}

.detail-section h3 {
  margin: 0 0 16px 0;
  color: #303133;
  font-size: 16px;
  border-left: 4px solid #409eff;
  padding-left: 12px;
}

.stat-card {
  text-align: center;
  padding: 16px;
  background: #f8f9fa;
  border-radius: 8px;
}

.stat-number {
  font-size: 24px;
  font-weight: bold;
  color: #409eff;
  margin-bottom: 4px;
}

.stat-label {
  color: #909399;
  font-size: 12px;
}
</style>