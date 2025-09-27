<template>
  <div class="campaign-management">
    <!-- 页面标题 -->
    <div class="page-header">
      <h1>🎯 营销活动管理</h1>
      <p>策划和管理各类营销活动，提升品牌曝光和销售转化</p>
    </div>

    <!-- 操作工具栏 -->
    <div class="toolbar">
      <el-button type="primary" @click="showAddDialog" :icon="Plus">
        创建活动
      </el-button>
      <el-button @click="refreshCampaigns" :icon="Refresh" :loading="loading">
        刷新数据
      </el-button>
      <el-button @click="openTemplateDialog" :icon="DocumentCopy">
        活动模板
      </el-button>
    </div>

    <!-- 活动统计概览 -->
    <div class="campaign-overview">
      <el-row :gutter="20">
        <el-col :span="6">
          <div class="stats-card active">
            <div class="stats-icon">🏃‍♂️</div>
            <div class="stats-content">
              <div class="stats-title">进行中活动</div>
              <div class="stats-number">{{ activeCampaigns.length }}</div>
              <div class="stats-note">累计参与 {{ totalParticipants }}人</div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stats-card success">
            <div class="stats-icon">🎉</div>
            <div class="stats-content">
              <div class="stats-title">已完成活动</div>
              <div class="stats-number">{{ completedCampaigns.length }}</div>
              <div class="stats-note">总转化率 {{ avgConversionRate }}%</div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stats-card revenue">
            <div class="stats-icon">💰</div>
            <div class="stats-content">
              <div class="stats-title">活动收入</div>
              <div class="stats-number">￥{{ totalRevenue.toLocaleString() }}</div>
              <div class="stats-note">本月新增 +15.2%</div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stats-card growth">
            <div class="stats-icon">📈</div>
            <div class="stats-content">
              <div class="stats-title">新增用户</div>
              <div class="stats-number">{{ newUsers }}</div>
              <div class="stats-note">活动带来新用户</div>
            </div>
          </div>
        </el-col>
      </el-row>
    </div>

    <!-- 筛选条件 -->
    <div class="filter-section">
      <el-form inline>
        <el-form-item label="活动类型">
          <el-select v-model="filters.type" placeholder="全部类型" clearable>
            <el-option label="限时抢购" value="flash_sale" />
            <el-option label="满减活动" value="discount" />
            <el-option label="拼团活动" value="group_buy" />
            <el-option label="新人福利" value="newcomer" />
            <el-option label="节日促销" value="festival" />
          </el-select>
        </el-form-item>
        <el-form-item label="活动状态">
          <el-select v-model="filters.status" placeholder="全部状态" clearable>
            <el-option label="未开始" value="upcoming" />
            <el-option label="进行中" value="active" />
            <el-option label="已结束" value="ended" />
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

    <!-- 活动列表 -->
    <div class="campaign-list">
      <el-table :data="paginatedCampaigns" v-loading="loading" stripe>
        <el-table-column label="活动信息" min-width="280">
          <template #default="{ row }">
            <div class="campaign-info">
              <div class="campaign-banner">
                <img :src="row.banner" :alt="row.name" class="banner-image">
                <div class="campaign-type">{{ getCampaignTypeText(row.type) }}</div>
              </div>
              <div class="campaign-details">
                <div class="campaign-name">{{ row.name }}</div>
                <div class="campaign-desc">{{ row.description }}</div>
                <div class="campaign-meta">
                  <el-tag :type="getCampaignStatusType(row.status)" size="small">
                    {{ getCampaignStatusText(row.status) }}
                  </el-tag>
                  <span class="creator">创建人: {{ row.creator }}</span>
                </div>
              </div>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="活动时间" width="180">
          <template #default="{ row }">
            <div class="time-info">
              <div class="start-time">开始: {{ formatDateTime(row.startTime) }}</div>
              <div class="end-time">结束: {{ formatDateTime(row.endTime) }}</div>
              <div class="duration">
                <el-tag size="small" :type="getTimeStatusType(row)">
                  {{ getTimeStatusText(row) }}
                </el-tag>
              </div>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="参与数据" width="150" align="center">
          <template #default="{ row }">
            <div class="participation-data">
              <div class="participants">
                <span class="number">{{ row.participants }}</span>
                <span class="label">参与人数</span>
              </div>
              <div class="conversion">
                <span class="number">{{ row.conversionRate }}%</span>
                <span class="label">转化率</span>
              </div>
              <div class="revenue">
                <span class="number">￥{{ row.revenue.toLocaleString() }}</span>
                <span class="label">活动收入</span>
              </div>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="活动规则" width="200">
          <template #default="{ row }">
            <div class="campaign-rules">
              <div v-if="row.type === 'flash_sale'" class="rule-item">
                <span class="rule-label">限时价格:</span>
                <span class="rule-value">￥{{ row.flashPrice }}</span>
              </div>
              <div v-if="row.type === 'discount'" class="rule-item">
                <span class="rule-label">满减条件:</span>
                <span class="rule-value">满{{ row.minAmount }}减{{ row.discountAmount }}</span>
              </div>
              <div v-if="row.type === 'group_buy'" class="rule-item">
                <span class="rule-label">成团人数:</span>
                <span class="rule-value">{{ row.groupSize }}人</span>
              </div>
              <div class="rule-item">
                <span class="rule-label">适用商品:</span>
                <span class="rule-value">{{ row.applicableProducts.length }}个</span>
              </div>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <div class="action-buttons">
              <el-button size="small" @click="viewCampaign(row)" :icon="View">
                查看
              </el-button>
              <el-button
                size="small"
                type="primary"
                @click="editCampaign(row)"
                :icon="Edit"
                :disabled="row.status === 'active'"
              >
                编辑
              </el-button>
              <el-dropdown @command="(command) => handleMoreAction(command, row)">
                <el-button size="small" :icon="MoreFilled">
                  更多
                </el-button>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item
                      command="toggle"
                      :icon="row.status === 'active' ? 'VideoPause' : 'VideoPlay'"
                      :disabled="row.status === 'ended'"
                    >
                      {{ row.status === 'active' ? '停用' : '启用' }}
                    </el-dropdown-item>
                    <el-dropdown-item command="copy" :icon="CopyDocument">
                      复制活动
                    </el-dropdown-item>
                    <el-dropdown-item command="share" :icon="Share">
                      分享推广
                    </el-dropdown-item>
                    <el-dropdown-item command="report" :icon="TrendCharts">
                      数据报告
                    </el-dropdown-item>
                    <el-dropdown-item command="delete" :icon="Delete" divided>
                      删除活动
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
          :total="filteredCampaigns.length"
          layout="total, sizes, prev, pager, next, jumper"
        />
      </div>
    </div>

    <!-- 创建/编辑活动对话框 -->
    <el-dialog
      v-model="showDialog"
      :title="isEdit ? '编辑活动' : '创建活动'"
      width="80%"
      :close-on-click-modal="false"
    >
      <el-form
        ref="campaignFormRef"
        :model="campaignForm"
        :rules="campaignRules"
        label-width="120px"
        class="campaign-form"
      >
        <el-tabs v-model="activeTab">
          <!-- 基础信息 -->
          <el-tab-pane label="基础信息" name="basic">
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="活动名称" prop="name">
                  <el-input v-model="campaignForm.name" placeholder="请输入活动名称" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="活动类型" prop="type">
                  <el-select v-model="campaignForm.type" placeholder="选择活动类型">
                    <el-option label="限时抢购" value="flash_sale" />
                    <el-option label="满减活动" value="discount" />
                    <el-option label="拼团活动" value="group_buy" />
                    <el-option label="新人福利" value="newcomer" />
                    <el-option label="节日促销" value="festival" />
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>

            <el-form-item label="活动描述" prop="description">
              <el-input
                v-model="campaignForm.description"
                type="textarea"
                :rows="3"
                placeholder="请输入活动描述"
              />
            </el-form-item>

            <el-form-item label="活动横图" prop="banner">
              <el-upload
                class="banner-uploader"
                :show-file-list="false"
                :before-upload="beforeBannerUpload"
                :on-success="handleBannerSuccess"
              >
                <img v-if="campaignForm.banner" :src="campaignForm.banner" class="banner-preview">
                <el-icon v-else class="banner-uploader-icon"><Plus /></el-icon>
              </el-upload>
              <div class="upload-tip">建议尺寸：750x300px，支持JPG、PNG格式</div>
            </el-form-item>

            <el-form-item label="活动时间" prop="timeRange">
              <el-date-picker
                v-model="campaignForm.timeRange"
                type="datetimerange"
                range-separator="至"
                start-placeholder="开始时间"
                end-placeholder="结束时间"
                format="YYYY-MM-DD HH:mm:ss"
                value-format="YYYY-MM-DD HH:mm:ss"
              />
            </el-form-item>
          </el-tab-pane>

          <!-- 活动规则 -->
          <el-tab-pane label="活动规则" name="rules">
            <!-- 限时抢购规则 -->
            <div v-if="campaignForm.type === 'flash_sale'">
              <el-form-item label="抢购价格" prop="flashPrice">
                <el-input-number
                  v-model="campaignForm.flashPrice"
                  :min="0.01"
                  :step="0.01"
                  :precision="2"
                  placeholder="抢购价格"
                />
                <span class="input-suffix">元</span>
              </el-form-item>
              <el-form-item label="抢购数量" prop="flashStock">
                <el-input-number
                  v-model="campaignForm.flashStock"
                  :min="1"
                  placeholder="抢购数量"
                />
                <span class="input-suffix">件</span>
              </el-form-item>
            </div>

            <!-- 满减活动规则 -->
            <div v-if="campaignForm.type === 'discount'">
              <el-row :gutter="20">
                <el-col :span="12">
                  <el-form-item label="满减门槛" prop="minAmount">
                    <el-input-number
                      v-model="campaignForm.minAmount"
                      :min="0"
                      :step="1"
                      placeholder="满多少元"
                    />
                    <span class="input-suffix">元</span>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="减免金额" prop="discountAmount">
                    <el-input-number
                      v-model="campaignForm.discountAmount"
                      :min="0.01"
                      :step="0.01"
                      :precision="2"
                      placeholder="减多少元"
                    />
                    <span class="input-suffix">元</span>
                  </el-form-item>
                </el-col>
              </el-row>
            </div>

            <!-- 拼团活动规则 -->
            <div v-if="campaignForm.type === 'group_buy'">
              <el-row :gutter="20">
                <el-col :span="12">
                  <el-form-item label="成团人数" prop="groupSize">
                    <el-input-number
                      v-model="campaignForm.groupSize"
                      :min="2"
                      placeholder="成团人数"
                    />
                    <span class="input-suffix">人</span>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="拼团价格" prop="groupPrice">
                    <el-input-number
                      v-model="campaignForm.groupPrice"
                      :min="0.01"
                      :step="0.01"
                      :precision="2"
                      placeholder="拼团价格"
                    />
                    <span class="input-suffix">元</span>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-form-item label="拼团时长" prop="groupDuration">
                <el-input-number
                  v-model="campaignForm.groupDuration"
                  :min="1"
                  :max="72"
                  placeholder="拼团时长"
                />
                <span class="input-suffix">小时</span>
              </el-form-item>
            </div>

            <el-form-item label="参与限制">
              <el-row :gutter="20">
                <el-col :span="12">
                  <el-form-item label="每人限购" prop="limitPerUser">
                    <el-input-number
                      v-model="campaignForm.limitPerUser"
                      :min="1"
                      placeholder="每人限购数量"
                    />
                    <span class="input-suffix">件</span>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="用户限制">
                    <el-checkbox-group v-model="campaignForm.userRestrictions">
                      <el-checkbox label="newUser">仅限新用户</el-checkbox>
                      <el-checkbox label="member">仅限会员</el-checkbox>
                    </el-checkbox-group>
                  </el-form-item>
                </el-col>
              </el-row>
            </el-form-item>
          </el-tab-pane>

          <!-- 适用商品 -->
          <el-tab-pane label="适用商品" name="products">
            <el-form-item label="商品范围">
              <el-radio-group v-model="campaignForm.productScope">
                <el-radio label="all">全部商品</el-radio>
                <el-radio label="categories">指定分类</el-radio>
                <el-radio label="products">指定商品</el-radio>
              </el-radio-group>
            </el-form-item>

            <el-form-item v-if="campaignForm.productScope === 'categories'" label="选择分类">
              <el-select
                v-model="campaignForm.applicableCategories"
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

            <el-form-item v-if="campaignForm.productScope === 'products'" label="选择商品">
              <el-select
                v-model="campaignForm.applicableProducts"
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
          </el-tab-pane>

          <!-- 推广设置 -->
          <el-tab-pane label="推广设置" name="promotion">
            <el-form-item label="推广渠道">
              <el-checkbox-group v-model="campaignForm.promotionChannels">
                <el-checkbox label="miniprogram">小程序内推广</el-checkbox>
                <el-checkbox label="wechat">微信朋友圈</el-checkbox>
                <el-checkbox label="sms">短信推送</el-checkbox>
                <el-checkbox label="push">消息推送</el-checkbox>
              </el-checkbox-group>
            </el-form-item>

            <el-form-item label="推广素材">
              <div class="promotion-materials">
                <div class="material-item">
                  <el-upload
                    class="material-uploader"
                    :show-file-list="false"
                    :before-upload="beforeMaterialUpload"
                  >
                    <el-button :icon="Plus">上传分享图</el-button>
                  </el-upload>
                </div>
                <div class="material-item">
                  <el-input
                    v-model="campaignForm.shareText"
                    type="textarea"
                    :rows="3"
                    placeholder="分享文案"
                  />
                </div>
              </div>
            </el-form-item>

            <el-form-item label="推广时间">
              <el-radio-group v-model="campaignForm.promotionTiming">
                <el-radio label="immediate">立即推广</el-radio>
                <el-radio label="scheduled">定时推广</el-radio>
              </el-radio-group>
            </el-form-item>

            <el-form-item v-if="campaignForm.promotionTiming === 'scheduled'" label="推广时间">
              <el-date-picker
                v-model="campaignForm.scheduledPromotionTime"
                type="datetime"
                placeholder="选择推广时间"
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
          <el-button type="primary" @click="saveCampaign" :loading="saving">
            {{ isEdit ? '更新' : '创建' }}
          </el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Plus, Refresh, DocumentCopy, View, Edit, Delete, Share,
  CopyDocument, TrendCharts, MoreFilled, VideoPause, VideoPlay
} from '@element-plus/icons-vue'

// 响应式数据
const loading = ref(false)
const saving = ref(false)
const searchLoading = ref(false)
const showDialog = ref(false)
const showTemplateDialog = ref(false)
const isEdit = ref(false)
const activeTab = ref('basic')

// 筛选条件
const filters = reactive({
  type: '',
  status: '',
  dateRange: []
})

// 分页
const pagination = reactive({
  page: 1,
  size: 10
})

// 活动列表数据
const campaigns = ref([
  {
    id: 1,
    name: '春季新品限时抢购',
    description: '精选防护用品春季新品，限时5折抢购',
    type: 'flash_sale',
    status: 'active',
    banner: 'https://picsum.photos/750/300?random=1',
    startTime: '2024-03-01 10:00:00',
    endTime: '2024-03-31 23:59:59',
    participants: 1580,
    conversionRate: 15.6,
    revenue: 89600,
    flashPrice: 99.9,
    flashStock: 500,
    applicableProducts: [1, 2, 3],
    creator: '张经理',
    createdAt: '2024-02-28 09:00:00'
  },
  {
    id: 2,
    name: '满100减20超值优惠',
    description: '全场商品满100元减20元，多买多省',
    type: 'discount',
    status: 'active',
    banner: 'https://picsum.photos/750/300?random=2',
    startTime: '2024-03-01 00:00:00',
    endTime: '2024-04-30 23:59:59',
    participants: 2340,
    conversionRate: 23.4,
    revenue: 156000,
    minAmount: 100,
    discountAmount: 20,
    applicableProducts: [],
    creator: '李经理',
    createdAt: '2024-02-25 14:30:00'
  },
  {
    id: 3,
    name: '防护面具拼团特惠',
    description: '3人成团享受拼团价，高品质防护面具',
    type: 'group_buy',
    status: 'upcoming',
    banner: 'https://picsum.photos/750/300?random=3',
    startTime: '2024-04-01 10:00:00',
    endTime: '2024-04-15 23:59:59',
    participants: 0,
    conversionRate: 0,
    revenue: 0,
    groupSize: 3,
    groupPrice: 68.8,
    groupDuration: 24,
    applicableProducts: [4, 5],
    creator: '王经理',
    createdAt: '2024-03-20 16:45:00'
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

// 活动表单
const campaignForm = reactive({
  name: '',
  description: '',
  type: 'flash_sale',
  banner: '',
  timeRange: [],
  flashPrice: 0,
  flashStock: 0,
  minAmount: 0,
  discountAmount: 0,
  groupSize: 2,
  groupPrice: 0,
  groupDuration: 24,
  limitPerUser: 1,
  userRestrictions: [],
  productScope: 'all',
  applicableCategories: [],
  applicableProducts: [],
  promotionChannels: ['miniprogram'],
  shareText: '',
  promotionTiming: 'immediate',
  scheduledPromotionTime: ''
})

// 表单验证规则
const campaignRules = {
  name: [
    { required: true, message: '请输入活动名称', trigger: 'blur' }
  ],
  type: [
    { required: true, message: '请选择活动类型', trigger: 'change' }
  ],
  timeRange: [
    { required: true, message: '请选择活动时间', trigger: 'change' }
  ]
}

// 计算属性
const activeCampaigns = computed(() =>
  campaigns.value.filter(c => c.status === 'active')
)

const completedCampaigns = computed(() =>
  campaigns.value.filter(c => c.status === 'ended')
)

const totalParticipants = computed(() =>
  campaigns.value.reduce((sum, c) => sum + c.participants, 0)
)

const totalRevenue = computed(() =>
  campaigns.value.reduce((sum, c) => sum + c.revenue, 0)
)

const avgConversionRate = computed(() => {
  const completed = completedCampaigns.value
  if (completed.length === 0) return 0
  const total = completed.reduce((sum, c) => sum + c.conversionRate, 0)
  return (total / completed.length).toFixed(1)
})

const newUsers = computed(() =>
  Math.floor(totalParticipants.value * 0.35) // 假设35%为新用户
)

const filteredCampaigns = computed(() => {
  let result = campaigns.value

  if (filters.type) {
    result = result.filter(campaign => campaign.type === filters.type)
  }

  if (filters.status) {
    result = result.filter(campaign => campaign.status === filters.status)
  }

  if (filters.dateRange && filters.dateRange.length === 2) {
    const [start, end] = filters.dateRange
    result = result.filter(campaign => {
      const createTime = new Date(campaign.createdAt)
      return createTime >= start && createTime <= end
    })
  }

  return result
})

const paginatedCampaigns = computed(() => {
  const start = (pagination.page - 1) * pagination.size
  const end = start + pagination.size
  return filteredCampaigns.value.slice(start, end)
})

// 方法
const refreshCampaigns = async () => {
  try {
    loading.value = true
    // TODO: 调用API获取活动列表
    ElMessage.success('活动数据已刷新')
  } catch (error) {
    ElMessage.error('刷新失败：' + error.message)
  } finally {
    loading.value = false
  }
}

const showAddDialog = () => {
  isEdit.value = false
  resetCampaignForm()
  showDialog.value = true
  activeTab.value = 'basic'
}

const editCampaign = (campaign) => {
  isEdit.value = true
  Object.assign(campaignForm, {
    ...campaign,
    timeRange: [campaign.startTime, campaign.endTime]
  })
  showDialog.value = true
  activeTab.value = 'basic'
}

const viewCampaign = (campaign) => {
  // TODO: 打开活动详情页面
  ElMessage.info('活动详情功能开发中')
}

const saveCampaign = async () => {
  try {
    saving.value = true
    // TODO: 调用API保存活动
    ElMessage.success(isEdit.value ? '活动更新成功' : '活动创建成功')
    showDialog.value = false
    await refreshCampaigns()
  } catch (error) {
    ElMessage.error('保存失败：' + error.message)
  } finally {
    saving.value = false
  }
}

const handleMoreAction = async (command, campaign) => {
  switch (command) {
    case 'toggle':
      await toggleCampaignStatus(campaign)
      break
    case 'copy':
      await copyCampaign(campaign)
      break
    case 'share':
      await shareCampaign(campaign)
      break
    case 'report':
      await showCampaignReport(campaign)
      break
    case 'delete':
      await deleteCampaign(campaign)
      break
  }
}

const toggleCampaignStatus = async (campaign) => {
  try {
    const newStatus = campaign.status === 'active' ? 'disabled' : 'active'
    // TODO: 调用API切换状态
    campaign.status = newStatus
    ElMessage.success(`活动已${newStatus === 'active' ? '启用' : '停用'}`)
  } catch (error) {
    ElMessage.error('操作失败：' + error.message)
  }
}

const copyCampaign = async (campaign) => {
  try {
    // TODO: 调用复制API
    ElMessage.success('活动复制成功')
    await refreshCampaigns()
  } catch (error) {
    ElMessage.error('复制失败：' + error.message)
  }
}

const shareCampaign = async (campaign) => {
  try {
    const shareUrl = `${window.location.origin}/campaign/${campaign.id}`
    await navigator.clipboard.writeText(shareUrl)
    ElMessage.success('推广链接已复制到剪贴板')
  } catch (error) {
    ElMessage.error('复制链接失败')
  }
}

const showCampaignReport = (campaign) => {
  // TODO: 显示活动数据报告
  ElMessage.info('数据报告功能开发中')
}

const deleteCampaign = async (campaign) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除活动"${campaign.name}"吗？此操作不可恢复。`,
      '删除确认',
      {
        confirmButtonText: '确定删除',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    // TODO: 调用删除API
    const index = campaigns.value.findIndex(c => c.id === campaign.id)
    if (index !== -1) {
      campaigns.value.splice(index, 1)
    }

    ElMessage.success('活动删除成功')
  } catch (error) {
    // 用户取消或删除失败
  }
}

const searchProducts = async (query) => {
  if (!query) {
    productOptions.value = []
    return
  }

  try {
    searchLoading.value = true
    // TODO: 调用商品搜索API
    productOptions.value = [
      { id: 1, name: '防护服A型号' },
      { id: 2, name: '防护面具N95' },
      { id: 3, name: '医用手套' }
    ].filter(product => product.name.includes(query))
  } catch (error) {
    ElMessage.error('搜索商品失败')
  } finally {
    searchLoading.value = false
  }
}

const beforeBannerUpload = (file) => {
  const isImage = file.type.startsWith('image/')
  const isLt2M = file.size / 1024 / 1024 < 2

  if (!isImage) {
    ElMessage.error('只能上传图片文件!')
    return false
  }
  if (!isLt2M) {
    ElMessage.error('图片大小不能超过 2MB!')
    return false
  }
  return true
}

const handleBannerSuccess = (response) => {
  campaignForm.banner = response.url
}

const beforeMaterialUpload = (file) => {
  return beforeBannerUpload(file)
}

const resetCampaignForm = () => {
  Object.assign(campaignForm, {
    name: '',
    description: '',
    type: 'flash_sale',
    banner: '',
    timeRange: [],
    flashPrice: 0,
    flashStock: 0,
    minAmount: 0,
    discountAmount: 0,
    groupSize: 2,
    groupPrice: 0,
    groupDuration: 24,
    limitPerUser: 1,
    userRestrictions: [],
    productScope: 'all',
    applicableCategories: [],
    applicableProducts: [],
    promotionChannels: ['miniprogram'],
    shareText: '',
    promotionTiming: 'immediate',
    scheduledPromotionTime: ''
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

const openTemplateDialog = () => {
  // TODO: 显示活动模板对话框
  ElMessage.info('活动模板功能开发中')
}

// 工具方法
const getCampaignTypeText = (type) => {
  const texts = {
    flash_sale: '限时抢购',
    discount: '满减活动',
    group_buy: '拼团活动',
    newcomer: '新人福利',
    festival: '节日促销'
  }
  return texts[type] || '营销活动'
}

const getCampaignStatusType = (status) => {
  const types = {
    upcoming: 'info',
    active: 'success',
    ended: 'warning',
    disabled: 'danger'
  }
  return types[status] || 'info'
}

const getCampaignStatusText = (status) => {
  const texts = {
    upcoming: '未开始',
    active: '进行中',
    ended: '已结束',
    disabled: '已停用'
  }
  return texts[status] || '未知状态'
}

const getTimeStatusType = (campaign) => {
  const now = new Date()
  const startTime = new Date(campaign.startTime)
  const endTime = new Date(campaign.endTime)

  if (now < startTime) return 'info'
  if (now > endTime) return 'warning'
  return 'success'
}

const getTimeStatusText = (campaign) => {
  const now = new Date()
  const startTime = new Date(campaign.startTime)
  const endTime = new Date(campaign.endTime)

  if (now < startTime) {
    const diffDays = Math.ceil((startTime - now) / (1000 * 60 * 60 * 24))
    return `${diffDays}天后开始`
  }
  if (now > endTime) return '已结束'

  const diffDays = Math.ceil((endTime - now) / (1000 * 60 * 60 * 24))
  return `剩余${diffDays}天`
}

const formatDateTime = (dateTimeStr) => {
  return new Date(dateTimeStr).toLocaleDateString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// 生命周期
onMounted(() => {
  refreshCampaigns()
})
</script>

<style scoped>
.campaign-management {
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

.campaign-overview {
  margin-bottom: 30px;
}

.stats-card {
  padding: 20px;
  border-radius: 12px;
  background: white;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  gap: 16px;
}

.stats-card.active {
  border-left: 4px solid #409eff;
}

.stats-card.success {
  border-left: 4px solid #67c23a;
}

.stats-card.revenue {
  border-left: 4px solid #e6a23c;
}

.stats-card.growth {
  border-left: 4px solid #f56c6c;
}

.stats-icon {
  font-size: 32px;
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: rgba(64, 158, 255, 0.1);
}

.stats-title {
  font-size: 14px;
  color: #909399;
  margin-bottom: 4px;
}

.stats-number {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
  margin-bottom: 4px;
}

.stats-note {
  font-size: 12px;
  color: #909399;
}

.filter-section {
  margin-bottom: 20px;
  padding: 16px;
  background: #f8f9fa;
  border-radius: 8px;
}

.campaign-list {
  background: white;
  border-radius: 8px;
  overflow: hidden;
}

.campaign-info {
  display: flex;
  gap: 16px;
  align-items: center;
}

.campaign-banner {
  position: relative;
  flex-shrink: 0;
  width: 120px;
  height: 60px;
  border-radius: 8px;
  overflow: hidden;
}

.banner-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.campaign-type {
  position: absolute;
  top: 4px;
  right: 4px;
  background: rgba(0, 0, 0, 0.7);
  color: white;
  font-size: 10px;
  padding: 2px 6px;
  border-radius: 4px;
}

.campaign-details {
  flex: 1;
}

.campaign-name {
  font-weight: 600;
  color: #303133;
  margin-bottom: 4px;
}

.campaign-desc {
  color: #909399;
  font-size: 12px;
  margin-bottom: 8px;
}

.campaign-meta {
  display: flex;
  gap: 12px;
  align-items: center;
}

.creator {
  font-size: 12px;
  color: #606266;
}

.time-info {
  font-size: 12px;
}

.start-time, .end-time {
  color: #606266;
  margin-bottom: 4px;
}

.duration {
  margin-top: 4px;
}

.participation-data {
  text-align: center;
  font-size: 12px;
}

.participation-data > div {
  margin-bottom: 8px;
}

.number {
  display: block;
  font-weight: 600;
  color: #303133;
}

.label {
  color: #909399;
}

.campaign-rules {
  font-size: 12px;
}

.rule-item {
  display: flex;
  margin-bottom: 4px;
}

.rule-label {
  color: #909399;
  margin-right: 8px;
  min-width: 60px;
}

.rule-value {
  color: #303133;
  font-weight: 600;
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

.campaign-form {
  max-height: 60vh;
  overflow-y: auto;
}

.banner-uploader {
  border: 1px dashed #d9d9d9;
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  width: 300px;
  height: 120px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.banner-uploader:hover {
  border-color: #409eff;
}

.banner-uploader-icon {
  font-size: 28px;
  color: #8c939d;
}

.banner-preview {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.upload-tip {
  margin-top: 8px;
  font-size: 12px;
  color: #909399;
}

.input-suffix {
  margin-left: 8px;
  color: #909399;
  font-size: 12px;
}

.promotion-materials {
  display: flex;
  gap: 20px;
  align-items: flex-start;
}

.material-item {
  flex: 1;
}

.material-uploader {
  width: 100%;
}
</style>