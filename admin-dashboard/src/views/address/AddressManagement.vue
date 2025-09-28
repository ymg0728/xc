<template>
  <div class="address-management">
    <!-- 页面标题和操作栏 -->
    <div class="page-header">
      <div class="header-content">
        <div class="header-left">
          <h1>📍 收货地址管理系统</h1>
          <p>统一管理用户收货地址，地址风控和配送优化分析</p>
        </div>
        <div class="header-actions">
          <el-button type="primary" @click="syncWithFrontend" :loading="syncing">
            <el-icon><Refresh /></el-icon>
            同步前台地址数据
          </el-button>
          <el-button @click="exportAddressData" :loading="exporting">
            <el-icon><Download /></el-icon>
            导出地址数据
          </el-button>
          <el-button @click="riskAnalysis">
            <el-icon><Warning /></el-icon>
            风险分析
          </el-button>
        </div>
      </div>
    </div>

    <!-- 地址统计数据 -->
    <div class="address-stats-section">
      <el-row :gutter="20">
        <el-col :span="6">
          <el-card class="stats-card">
            <div class="stats-content">
              <div class="stats-icon total">📍</div>
              <div class="stats-info">
                <div class="stats-number">{{ addressStats.totalAddresses }}</div>
                <div class="stats-label">总地址数</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stats-card">
            <div class="stats-content">
              <div class="stats-icon active">✅</div>
              <div class="stats-info">
                <div class="stats-number">{{ addressStats.activeAddresses }}</div>
                <div class="stats-label">有效地址</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stats-card">
            <div class="stats-content">
              <div class="stats-icon risk">⚠️</div>
              <div class="stats-info">
                <div class="stats-number">{{ addressStats.riskAddresses }}</div>
                <div class="stats-label">风险地址</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stats-card">
            <div class="stats-content">
              <div class="stats-icon delivery">🚚</div>
              <div class="stats-info">
                <div class="stats-number">{{ addressStats.deliverySuccessRate }}%</div>
                <div class="stats-label">配送成功率</div>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 前台地址预览 -->
    <div class="frontend-preview-section">
      <el-card>
        <template #header>
          <div class="preview-header">
            <span>📱 小程序地址管理实时预览</span>
            <el-switch
              v-model="showPreview"
              active-text="显示预览"
              inactive-text="隐藏预览"
            />
          </div>
        </template>
        <div v-show="showPreview" class="address-preview">
          <div class="mini-program-address">
            <div class="address-header">
              <div class="header-title">
                <el-icon><Location /></el-icon>
                <span>收货地址管理</span>
              </div>
              <div class="add-address-btn">+ 新增地址</div>
            </div>
            <div class="address-list-preview">
              <div v-for="address in previewAddresses.slice(0, 3)" :key="address.id"
                   class="address-item-preview" :class="{ default: address.isDefault }">
                <div class="address-content-preview">
                  <div class="address-info-top">
                    <span class="recipient-name">{{ address.recipientName }}</span>
                    <span class="recipient-phone">{{ address.recipientPhone }}</span>
                    <div v-if="address.isDefault" class="default-badge">默认</div>
                  </div>
                  <div class="address-detail">
                    {{ address.fullAddress }}
                  </div>
                  <div class="address-actions">
                    <span class="action-edit">编辑</span>
                    <span class="action-delete">删除</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </el-card>
    </div>

    <!-- 搜索和筛选 -->
    <div class="search-section">
      <el-card>
        <div class="search-form">
          <el-row :gutter="20">
            <el-col :span="6">
              <el-input
                v-model="searchParams.keyword"
                placeholder="搜索用户昵称、收件人、地址..."
                clearable
                @input="handleSearch"
              >
                <template #prefix>
                  <el-icon><Search /></el-icon>
                </template>
              </el-input>
            </el-col>
            <el-col :span="4">
              <el-select v-model="searchParams.province" placeholder="省份" clearable @change="loadCities">
                <el-option label="全部省份" value="" />
                <el-option
                  v-for="province in provinces"
                  :key="province.code"
                  :label="province.name"
                  :value="province.code"
                />
              </el-select>
            </el-col>
            <el-col :span="4">
              <el-select v-model="searchParams.city" placeholder="城市" clearable>
                <el-option label="全部城市" value="" />
                <el-option
                  v-for="city in cities"
                  :key="city.code"
                  :label="city.name"
                  :value="city.code"
                />
              </el-select>
            </el-col>
            <el-col :span="4">
              <el-select v-model="searchParams.riskLevel" placeholder="风险等级" clearable>
                <el-option label="全部等级" value="" />
                <el-option label="安全" value="safe" />
                <el-option label="低风险" value="low" />
                <el-option label="中风险" value="medium" />
                <el-option label="高风险" value="high" />
              </el-select>
            </el-col>
            <el-col :span="6">
              <el-date-picker
                v-model="searchParams.dateRange"
                type="datetimerange"
                range-separator="至"
                start-placeholder="开始时间"
                end-placeholder="结束时间"
                format="YYYY-MM-DD HH:mm"
                value-format="YYYY-MM-DD HH:mm"
                @change="handleSearch"
              />
            </el-col>
          </el-row>
          <div class="search-actions">
            <el-button type="primary" @click="handleSearch">
              <el-icon><Search /></el-icon>
              搜索
            </el-button>
            <el-button @click="resetSearch">
              <el-icon><Refresh /></el-icon>
              重置
            </el-button>
          </div>
        </div>
      </el-card>
    </div>

    <!-- 地址列表 -->
    <div class="address-list-section">
      <el-card>
        <template #header>
          <div class="list-header">
            <span>地址列表 ({{ totalCount }})</span>
            <div class="list-actions">
              <el-button-group>
                <el-button
                  :type="viewMode === 'table' ? 'primary' : 'default'"
                  @click="viewMode = 'table'"
                >
                  <el-icon><List /></el-icon>
                  表格视图
                </el-button>
                <el-button
                  :type="viewMode === 'cards' ? 'primary' : 'default'"
                  @click="viewMode = 'cards'"
                >
                  <el-icon><Grid /></el-icon>
                  卡片视图
                </el-button>
              </el-button-group>
            </div>
          </div>
        </template>

        <!-- 表格视图 -->
        <div v-if="viewMode === 'table'">
          <el-table
            v-loading="loading"
            :data="addresses"
            @selection-change="handleSelectionChange"
            stripe
            style="width: 100%"
          >
            <el-table-column type="selection" width="55" />

            <el-table-column label="用户信息" min-width="200">
              <template #default="{ row }">
                <div class="user-info-cell">
                  <img :src="row.user.avatar" :alt="row.user.nickname" class="user-avatar-small" />
                  <div class="user-details">
                    <div class="user-name">{{ row.user.nickname }}</div>
                    <div class="user-id">ID: {{ row.user.id }}</div>
                  </div>
                </div>
              </template>
            </el-table-column>

            <el-table-column label="收件人信息" min-width="200">
              <template #default="{ row }">
                <div class="recipient-info">
                  <div class="recipient-name">{{ row.recipientName }}</div>
                  <div class="recipient-phone">{{ row.recipientPhone }}</div>
                </div>
              </template>
            </el-table-column>

            <el-table-column label="详细地址" min-width="300">
              <template #default="{ row }">
                <div class="address-detail-cell">
                  <div class="address-location">
                    {{ row.province }} {{ row.city }} {{ row.district }}
                  </div>
                  <div class="address-detail">{{ row.detailAddress }}</div>
                  <div v-if="row.isDefault" class="default-indicator">默认地址</div>
                </div>
              </template>
            </el-table-column>

            <el-table-column label="使用次数" width="100">
              <template #default="{ row }">
                <span class="usage-count">{{ row.usageCount }}</span>
              </template>
            </el-table-column>

            <el-table-column label="风险等级" width="120">
              <template #default="{ row }">
                <el-tag :type="getRiskType(row.riskLevel)">
                  {{ getRiskText(row.riskLevel) }}
                </el-tag>
              </template>
            </el-table-column>

            <el-table-column label="创建时间" width="160">
              <template #default="{ row }">
                {{ formatDateTime(row.createdAt) }}
              </template>
            </el-table-column>

            <el-table-column label="操作" width="200" fixed="right">
              <template #default="{ row }">
                <div class="action-buttons">
                  <el-button size="small" @click="viewAddress(row)">
                    <el-icon><View /></el-icon>
                    查看
                  </el-button>
                  <el-button size="small" type="primary" @click="editAddress(row)">
                    <el-icon><Edit /></el-icon>
                    编辑
                  </el-button>
                  <el-dropdown @command="handleAction">
                    <el-button size="small">
                      更多<el-icon class="el-icon--right"><arrow-down /></el-icon>
                    </el-button>
                    <template #dropdown>
                      <el-dropdown-menu>
                        <el-dropdown-item :command="`verify_${row.id}`">
                          <el-icon><CircleCheck /></el-icon>验证地址
                        </el-dropdown-item>
                        <el-dropdown-item :command="`risk_${row.id}`">
                          <el-icon><Warning /></el-icon>风险标记
                        </el-dropdown-item>
                        <el-dropdown-item :command="`disable_${row.id}`" class="danger">
                          <el-icon><CircleClose /></el-icon>禁用地址
                        </el-dropdown-item>
                      </el-dropdown-menu>
                    </template>
                  </el-dropdown>
                </div>
              </template>
            </el-table-column>
          </el-table>
        </div>

        <!-- 卡片视图 -->
        <div v-else class="cards-view">
          <div v-loading="loading" class="address-grid">
            <div
              v-for="address in addresses"
              :key="address.id"
              class="address-card"
              @click="viewAddress(address)"
            >
              <div class="card-header">
                <div class="user-info-header">
                  <img :src="address.user.avatar" :alt="address.user.nickname" class="user-avatar" />
                  <span>{{ address.user.nickname }}</span>
                </div>
                <el-tag :type="getRiskType(address.riskLevel)" size="small">
                  {{ getRiskText(address.riskLevel) }}
                </el-tag>
              </div>

              <div class="card-content">
                <div class="recipient-section">
                  <div class="recipient-name">{{ address.recipientName }}</div>
                  <div class="recipient-phone">{{ address.recipientPhone }}</div>
                  <div v-if="address.isDefault" class="default-badge">默认地址</div>
                </div>

                <div class="address-location-card">
                  {{ address.province }} {{ address.city }} {{ address.district }}
                </div>
                <div class="address-detail-card">
                  {{ address.detailAddress }}
                </div>

                <div class="address-meta">
                  <div class="meta-item">
                    <span class="meta-label">使用次数:</span>
                    <span class="meta-value">{{ address.usageCount }}</span>
                  </div>
                  <div class="meta-item">
                    <span class="meta-label">最后使用:</span>
                    <span class="meta-value">{{ formatDate(address.lastUsedAt) }}</span>
                  </div>
                </div>
              </div>

              <div class="card-footer">
                <div class="time-info">{{ formatDateTime(address.createdAt) }}</div>
                <div class="action-buttons-card">
                  <el-button size="small" @click.stop="editAddress(address)">编辑</el-button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 分页 -->
        <div class="pagination-wrapper">
          <el-pagination
            v-model:current-page="currentPage"
            v-model:page-size="pageSize"
            :total="totalCount"
            :page-sizes="[10, 20, 50, 100]"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
          />
        </div>
      </el-card>
    </div>

    <!-- 地址详情对话框 -->
    <el-dialog
      v-model="showAddressDialog"
      title="地址详情"
      width="800px"
      @close="closeAddressDialog"
    >
      <div v-if="selectedAddress" class="address-detail-dialog">
        <div class="detail-sections">
          <div class="detail-section">
            <h4>用户信息</h4>
            <div class="detail-content">
              <div class="user-info-detail">
                <img :src="selectedAddress.user.avatar" :alt="selectedAddress.user.nickname" class="user-avatar-large" />
                <div class="user-details-large">
                  <div class="user-name-large">{{ selectedAddress.user.nickname }}</div>
                  <div class="user-id-large">用户ID: {{ selectedAddress.user.id }}</div>
                  <div class="user-member-large">{{ selectedAddress.user.memberLevel || '普通用户' }}</div>
                </div>
              </div>
            </div>
          </div>

          <div class="detail-section">
            <h4>地址信息</h4>
            <div class="detail-content">
              <div class="address-info-grid">
                <div class="info-item">
                  <span class="label">收件人:</span>
                  <span class="value">{{ selectedAddress.recipientName }}</span>
                </div>
                <div class="info-item">
                  <span class="label">联系电话:</span>
                  <span class="value">{{ selectedAddress.recipientPhone }}</span>
                </div>
                <div class="info-item">
                  <span class="label">所在地区:</span>
                  <span class="value">{{ selectedAddress.province }} {{ selectedAddress.city }} {{ selectedAddress.district }}</span>
                </div>
                <div class="info-item">
                  <span class="label">详细地址:</span>
                  <span class="value">{{ selectedAddress.detailAddress }}</span>
                </div>
                <div class="info-item">
                  <span class="label">邮政编码:</span>
                  <span class="value">{{ selectedAddress.postalCode || '未填写' }}</span>
                </div>
                <div class="info-item">
                  <span class="label">是否默认:</span>
                  <span class="value">{{ selectedAddress.isDefault ? '是' : '否' }}</span>
                </div>
              </div>
            </div>
          </div>

          <div class="detail-section">
            <h4>使用统计</h4>
            <div class="detail-content">
              <div class="usage-stats">
                <div class="stat-item">
                  <span class="stat-label">使用次数:</span>
                  <span class="stat-value">{{ selectedAddress.usageCount }}</span>
                </div>
                <div class="stat-item">
                  <span class="stat-label">最后使用:</span>
                  <span class="stat-value">{{ formatDateTime(selectedAddress.lastUsedAt) }}</span>
                </div>
                <div class="stat-item">
                  <span class="stat-label">配送成功率:</span>
                  <span class="stat-value">{{ selectedAddress.deliverySuccessRate }}%</span>
                </div>
                <div class="stat-item">
                  <span class="stat-label">风险等级:</span>
                  <el-tag :type="getRiskType(selectedAddress.riskLevel)">
                    {{ getRiskText(selectedAddress.riskLevel) }}
                  </el-tag>
                </div>
              </div>
            </div>
          </div>

          <div class="detail-section">
            <h4>风险分析</h4>
            <div class="detail-content">
              <div class="risk-analysis">
                <div v-if="selectedAddress.riskFactors?.length" class="risk-factors">
                  <div v-for="factor in selectedAddress.riskFactors" :key="factor.type" class="risk-factor">
                    <el-tag :type="factor.level === 'high' ? 'danger' : factor.level === 'medium' ? 'warning' : 'info'" size="small">
                      {{ factor.description }}
                    </el-tag>
                  </div>
                </div>
                <div v-else class="no-risk">
                  <el-tag type="success">该地址暂无风险因素</el-tag>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <template #footer>
        <el-button @click="closeAddressDialog">关闭</el-button>
        <el-button type="primary" @click="editAddress(selectedAddress)">编辑地址</el-button>
      </template>
    </el-dialog>

    <!-- 地址风险分析弹窗 -->
    <el-dialog
      v-model="showRiskAnalysisModal"
      title="地址风险分析报告"
      width="900px"
      :close-on-click-modal="false"
    >
      <div v-loading="riskAnalysisLoading" element-loading-text="正在分析地址风险...">
        <div v-if="riskAnalysisData" class="risk-analysis-content">
          <!-- 风险概览 -->
          <div class="risk-overview">
            <h3>🎯 风险分析概览</h3>
            <div class="overview-grid">
              <div class="overview-item">
                <div class="overview-label">分析时间</div>
                <div class="overview-value">{{ riskAnalysisData.analysisTime }}</div>
              </div>
              <div class="overview-item">
                <div class="overview-label">总体风险评分</div>
                <div class="overview-value score" :class="{
                  high: riskAnalysisData.riskScore < 70,
                  medium: riskAnalysisData.riskScore >= 70 && riskAnalysisData.riskScore < 85,
                  low: riskAnalysisData.riskScore >= 85
                }">
                  {{ riskAnalysisData.riskScore }}/100
                </div>
              </div>
              <div class="overview-item">
                <div class="overview-label">分析样本</div>
                <div class="overview-value">{{ riskAnalysisData.riskStats.total }} 个地址</div>
              </div>
            </div>
          </div>

          <!-- 风险等级分布 -->
          <div class="risk-distribution">
            <h3>📊 风险等级分布</h3>
            <div class="distribution-grid">
              <div class="distribution-item safe">
                <div class="distribution-icon">✅</div>
                <div class="distribution-content">
                  <div class="distribution-label">安全</div>
                  <div class="distribution-count">{{ riskAnalysisData.riskStats.safe }}</div>
                  <div class="distribution-percent">{{ ((riskAnalysisData.riskStats.safe / riskAnalysisData.riskStats.total) * 100).toFixed(1) }}%</div>
                </div>
              </div>
              <div class="distribution-item low">
                <div class="distribution-icon">⚠️</div>
                <div class="distribution-content">
                  <div class="distribution-label">低风险</div>
                  <div class="distribution-count">{{ riskAnalysisData.riskStats.low }}</div>
                  <div class="distribution-percent">{{ ((riskAnalysisData.riskStats.low / riskAnalysisData.riskStats.total) * 100).toFixed(1) }}%</div>
                </div>
              </div>
              <div class="distribution-item medium">
                <div class="distribution-icon">🔶</div>
                <div class="distribution-content">
                  <div class="distribution-label">中风险</div>
                  <div class="distribution-count">{{ riskAnalysisData.riskStats.medium }}</div>
                  <div class="distribution-percent">{{ ((riskAnalysisData.riskStats.medium / riskAnalysisData.riskStats.total) * 100).toFixed(1) }}%</div>
                </div>
              </div>
              <div class="distribution-item high">
                <div class="distribution-icon">🔴</div>
                <div class="distribution-content">
                  <div class="distribution-label">高风险</div>
                  <div class="distribution-count">{{ riskAnalysisData.riskStats.high }}</div>
                  <div class="distribution-percent">{{ ((riskAnalysisData.riskStats.high / riskAnalysisData.riskStats.total) * 100).toFixed(1) }}%</div>
                </div>
              </div>
            </div>
          </div>

          <!-- 高风险地区 -->
          <div v-if="riskAnalysisData.highRiskRegions.length > 0" class="high-risk-regions">
            <h3>🗺️ 高风险地区分析</h3>
            <div class="regions-list">
              <div
                v-for="region in riskAnalysisData.highRiskRegions"
                :key="region.region"
                class="region-item"
              >
                <div class="region-name">{{ region.region }}</div>
                <div class="region-stats">
                  <span class="risk-rate">风险率: {{ region.riskRate }}%</span>
                  <span class="total-count">总数: {{ region.total }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- 异常模式 -->
          <div class="risk-patterns">
            <h3>🔍 异常模式检测</h3>
            <div class="patterns-list">
              <div
                v-for="pattern in riskAnalysisData.patterns"
                :key="pattern.type"
                class="pattern-item"
                :class="pattern.risk"
              >
                <div class="pattern-header">
                  <div class="pattern-type">{{ pattern.type }}</div>
                  <div class="pattern-count">发现 {{ pattern.count }} 例</div>
                </div>
                <div class="pattern-description">{{ pattern.description }}</div>
              </div>
            </div>
          </div>

          <!-- 处理建议 -->
          <div class="risk-suggestions">
            <h3>💡 处理建议</h3>
            <div class="suggestions-grid">
              <div
                v-for="suggestion in riskAnalysisData.suggestions"
                :key="suggestion.level"
                class="suggestion-group"
              >
                <div class="suggestion-level">{{ suggestion.level }}</div>
                <ul class="suggestion-items">
                  <li v-for="item in suggestion.items" :key="item">{{ item }}</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="closeRiskAnalysis">关闭</el-button>
          <el-button type="primary" @click="exportRiskReport" :disabled="!riskAnalysisData">
            导出报告
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Refresh, Download, Warning, Search, List, Grid, View, Edit, ArrowDown,
  CircleCheck, CircleClose, Location
} from '@element-plus/icons-vue'

const router = useRouter()

// 响应式数据
const loading = ref(false)
const syncing = ref(false)
const exporting = ref(false)
const addresses = ref([])
const selectedAddresses = ref([])
const viewMode = ref('table')
const currentPage = ref(1)
const pageSize = ref(20)
const totalCount = ref(0)
const showPreview = ref(true)
const showAddressDialog = ref(false)
const selectedAddress = ref(null)

// 风险分析相关
const showRiskAnalysisModal = ref(false)
const riskAnalysisData = ref(null)
const riskAnalysisLoading = ref(false)

// 地址统计数据
const addressStats = ref({
  totalAddresses: 1256,
  activeAddresses: 1198,
  riskAddresses: 23,
  deliverySuccessRate: 96.8
})

// 搜索参数
const searchParams = reactive({
  keyword: '',
  province: '',
  city: '',
  riskLevel: '',
  dateRange: []
})

// 省市数据
const provinces = ref([
  { code: '110000', name: '北京市' },
  { code: '310000', name: '上海市' },
  { code: '440000', name: '广东省' },
  { code: '320000', name: '江苏省' },
  { code: '330000', name: '浙江省' }
])

const cities = ref([])

// 预览地址数据
const previewAddresses = ref([
  {
    id: 1,
    recipientName: '张小明',
    recipientPhone: '138****8888',
    fullAddress: '北京市朝阳区三里屯街道工体北路8号院2号楼3单元401室',
    isDefault: true
  },
  {
    id: 2,
    recipientName: '李小华',
    recipientPhone: '139****9999',
    fullAddress: '上海市浦东新区陆家嘴街道世纪大道88号环球金融中心88层',
    isDefault: false
  },
  {
    id: 3,
    recipientName: '王大锤',
    recipientPhone: '136****6666',
    fullAddress: '广东省深圳市南山区粤海街道深南大道10000号腾讯大厦35层',
    isDefault: false
  }
])

// 模拟地址数据
const mockAddresses = ref([
  {
    id: 'ADDR001',
    user: {
      id: 'U001',
      nickname: '张小明',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=60&h=60&fit=crop&crop=face',
      memberLevel: 'VIP会员'
    },
    recipientName: '张小明',
    recipientPhone: '13811118888',
    province: '北京市',
    city: '朝阳区',
    district: '三里屯街道',
    detailAddress: '工体北路8号院2号楼3单元401室',
    postalCode: '100027',
    isDefault: true,
    usageCount: 15,
    lastUsedAt: '2024-03-20 15:30:00',
    deliverySuccessRate: 100,
    riskLevel: 'safe',
    riskFactors: [],
    createdAt: '2024-01-15 10:30:00',
    updatedAt: '2024-03-20 15:30:00'
  },
  {
    id: 'ADDR002',
    user: {
      id: 'U002',
      nickname: '李小华',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=60&h=60&fit=crop&crop=face',
      memberLevel: '普通用户'
    },
    recipientName: '李小华',
    recipientPhone: '13922229999',
    province: '上海市',
    city: '浦东新区',
    district: '陆家嘴街道',
    detailAddress: '世纪大道88号环球金融中心88层',
    postalCode: '200120',
    isDefault: false,
    usageCount: 3,
    lastUsedAt: '2024-03-18 14:20:00',
    deliverySuccessRate: 95,
    riskLevel: 'low',
    riskFactors: [
      { type: 'delivery_failure', level: 'low', description: '曾有1次配送失败记录' }
    ],
    createdAt: '2024-02-20 14:20:00',
    updatedAt: '2024-03-18 14:20:00'
  },
  {
    id: 'ADDR003',
    user: {
      id: 'U003',
      nickname: '王大锤',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=60&h=60&fit=crop&crop=face',
      memberLevel: '黄金会员'
    },
    recipientName: '王大锤',
    recipientPhone: '13633336666',
    province: '广东省',
    city: '深圳市',
    district: '南山区',
    detailAddress: '粤海街道深南大道10000号腾讯大厦35层',
    postalCode: '518000',
    isDefault: true,
    usageCount: 8,
    lastUsedAt: '2024-03-22 09:15:00',
    deliverySuccessRate: 98,
    riskLevel: 'safe',
    riskFactors: [],
    createdAt: '2024-01-10 09:15:00',
    updatedAt: '2024-03-22 09:15:00'
  },
  {
    id: 'ADDR004',
    user: {
      id: 'U004',
      nickname: '赵小美',
      avatar: 'https://images.unsplash.com/photo-1494790108755-2616b60ef77d?w=60&h=60&fit=crop&crop=face',
      memberLevel: '普通用户'
    },
    recipientName: '赵小美',
    recipientPhone: '15055555555',
    province: '江苏省',
    city: '南京市',
    district: '建邺区',
    detailAddress: '江东中路369号新城科技园A座20层',
    postalCode: '210019',
    isDefault: false,
    usageCount: 1,
    lastUsedAt: '2024-03-15 16:45:00',
    deliverySuccessRate: 85,
    riskLevel: 'medium',
    riskFactors: [
      { type: 'unusual_location', level: 'medium', description: '地址位置异常' },
      { type: 'new_address', level: 'low', description: '新增地址，使用次数较少' }
    ],
    createdAt: '2024-03-15 16:45:00',
    updatedAt: '2024-03-15 16:45:00'
  }
])

// 方法
const loadAddresses = async () => {
  loading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))

    let filteredAddresses = [...mockAddresses.value]

    // 应用搜索过滤
    if (searchParams.keyword) {
      const keyword = searchParams.keyword.toLowerCase()
      filteredAddresses = filteredAddresses.filter(address =>
        address.user.nickname.toLowerCase().includes(keyword) ||
        address.recipientName.toLowerCase().includes(keyword) ||
        address.detailAddress.toLowerCase().includes(keyword)
      )
    }

    if (searchParams.province) {
      filteredAddresses = filteredAddresses.filter(address => address.province === searchParams.province)
    }

    if (searchParams.city) {
      filteredAddresses = filteredAddresses.filter(address => address.city === searchParams.city)
    }

    if (searchParams.riskLevel) {
      filteredAddresses = filteredAddresses.filter(address => address.riskLevel === searchParams.riskLevel)
    }

    const startIndex = (currentPage.value - 1) * pageSize.value
    const endIndex = startIndex + pageSize.value

    addresses.value = filteredAddresses.slice(startIndex, endIndex)
    totalCount.value = filteredAddresses.length

    console.log('📍 地址数据加载完成:', {
      总数: filteredAddresses.length,
      当前页: addresses.value.length
    })

  } catch (error) {
    console.error('加载地址失败:', error)
    ElMessage.error('加载地址失败')
  } finally {
    loading.value = false
  }
}

const loadCities = () => {
  // 根据选择的省份加载对应城市
  if (searchParams.province === '110000') {
    cities.value = [
      { code: '110100', name: '北京市' }
    ]
  } else if (searchParams.province === '310000') {
    cities.value = [
      { code: '310100', name: '上海市' }
    ]
  } else if (searchParams.province === '440000') {
    cities.value = [
      { code: '440100', name: '广州市' },
      { code: '440300', name: '深圳市' },
      { code: '440600', name: '佛山市' }
    ]
  } else {
    cities.value = []
  }
}

const syncWithFrontend = async () => {
  syncing.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 1000))
    ElMessage.success('前台地址数据同步完成')
    loadAddresses()
  } catch (error) {
    ElMessage.error('同步失败')
  } finally {
    syncing.value = false
  }
}

const exportAddressData = async () => {
  exporting.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 1000))
    ElMessage.success('地址数据导出成功')
  } finally {
    exporting.value = false
  }
}

const riskAnalysis = async () => {
  try {
    riskAnalysisLoading.value = true
    showRiskAnalysisModal.value = true

    // 模拟分析处理时间
    await new Promise(resolve => setTimeout(resolve, 1500))

    // 分析所有地址的风险分布
    const allAddresses = addresses.value
    const riskStats = {
      total: allAddresses.length,
      safe: allAddresses.filter(addr => addr.riskLevel === 'safe').length,
      low: allAddresses.filter(addr => addr.riskLevel === 'low').length,
      medium: allAddresses.filter(addr => addr.riskLevel === 'medium').length,
      high: allAddresses.filter(addr => addr.riskLevel === 'high' || !addr.riskLevel).length
    }

    // 地域风险分析
    const regionRisks = {}
    allAddresses.forEach(addr => {
      const region = `${addr.province}-${addr.city}`
      if (!regionRisks[region]) {
        regionRisks[region] = { total: 0, risk: 0 }
      }
      regionRisks[region].total++
      if (addr.riskLevel === 'medium' || addr.riskLevel === 'high') {
        regionRisks[region].risk++
      }
    })

    // 计算高风险地区
    const highRiskRegions = Object.entries(regionRisks)
      .map(([region, data]) => ({
        region,
        riskRate: ((data.risk / data.total) * 100).toFixed(1),
        total: data.total,
        riskCount: data.risk
      }))
      .filter(item => parseFloat(item.riskRate) > 20)
      .sort((a, b) => parseFloat(b.riskRate) - parseFloat(a.riskRate))
      .slice(0, 10)

    // 异常模式检测
    const patterns = [
      {
        type: '频繁更换地址',
        description: '用户在短期内频繁更换收货地址',
        risk: '中等',
        count: Math.floor(Math.random() * 15) + 3
      },
      {
        type: '虚假地址',
        description: '地址信息不完整或存在明显错误',
        risk: '高',
        count: Math.floor(Math.random() * 8) + 1
      },
      {
        type: '配送失败集中',
        description: '特定地区配送失败率异常高',
        risk: '中等',
        count: Math.floor(Math.random() * 12) + 2
      }
    ]

    // 风险建议
    const suggestions = [
      {
        level: '立即处理',
        items: [
          '对高风险地址进行人工验证',
          '暂停异常地址的配送服务',
          '联系相关用户确认地址信息'
        ]
      },
      {
        level: '优化建议',
        items: [
          '加强地址验证机制',
          '建立地区风险评估模型',
          '提升配送网络覆盖质量'
        ]
      },
      {
        level: '监控建议',
        items: [
          '定期更新风险评估数据',
          '建立地址变更监控预警',
          '持续跟踪配送成功率'
        ]
      }
    ]

    riskAnalysisData.value = {
      riskStats,
      highRiskRegions,
      patterns,
      suggestions,
      analysisTime: new Date().toLocaleString(),
      riskScore: Math.max(0, 100 - (riskStats.medium * 2 + riskStats.high * 5))
    }

    riskAnalysisLoading.value = false
    ElMessage.success('风险分析完成！')

    // 记录分析日志
    console.log('地址风险分析完成', {
      analysisTime: new Date().toISOString(),
      totalAnalyzed: allAddresses.length,
      riskStats: riskStats,
      highRiskRegionsCount: highRiskRegions.length,
      operator: '管理员'
    })

  } catch (error) {
    riskAnalysisLoading.value = false
    console.error('风险分析失败:', error)
    ElMessage.error('风险分析失败：' + error.message)
  }
}

// 关闭风险分析弹窗
const closeRiskAnalysis = () => {
  showRiskAnalysisModal.value = false
  riskAnalysisData.value = null
}

// 导出风险分析报告
const exportRiskReport = () => {
  if (!riskAnalysisData.value) return

  try {
    const reportData = []
    const data = riskAnalysisData.value

    // 风险统计概览
    reportData.push(['风险分析报告'])
    reportData.push(['分析时间', data.analysisTime])
    reportData.push(['总体风险评分', `${data.riskScore}/100`])
    reportData.push([])

    // 风险等级分布
    reportData.push(['风险等级分布'])
    reportData.push(['等级', '数量', '占比'])
    reportData.push(['安全', data.riskStats.safe, `${((data.riskStats.safe / data.riskStats.total) * 100).toFixed(1)}%`])
    reportData.push(['低风险', data.riskStats.low, `${((data.riskStats.low / data.riskStats.total) * 100).toFixed(1)}%`])
    reportData.push(['中风险', data.riskStats.medium, `${((data.riskStats.medium / data.riskStats.total) * 100).toFixed(1)}%`])
    reportData.push(['高风险', data.riskStats.high, `${((data.riskStats.high / data.riskStats.total) * 100).toFixed(1)}%`])
    reportData.push([])

    // 高风险地区
    reportData.push(['高风险地区'])
    reportData.push(['地区', '风险率', '总数量', '风险数量'])
    data.highRiskRegions.forEach(region => {
      reportData.push([region.region, `${region.riskRate}%`, region.total, region.riskCount])
    })

    // 构建CSV内容
    const csvContent = reportData
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n')

    // 添加BOM以支持中文
    const BOM = '\uFEFF'
    const blob = new Blob([BOM + csvContent], {
      type: 'text/csv;charset=utf-8;'
    })

    // 创建下载链接
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)
    link.setAttribute('href', url)

    // 生成文件名
    const now = new Date()
    const dateStr = now.toISOString().slice(0, 19).replace(/[:-]/g, '').replace('T', '_')
    link.setAttribute('download', `地址风险分析报告_${dateStr}.csv`)

    // 触发下载
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)

    // 清理资源
    URL.revokeObjectURL(url)

    ElMessage.success('风险分析报告导出成功！')
  } catch (error) {
    console.error('导出风险报告失败:', error)
    ElMessage.error('导出失败：' + error.message)
  }
}

const handleSearch = () => {
  currentPage.value = 1
  loadAddresses()
}

const resetSearch = () => {
  Object.assign(searchParams, {
    keyword: '',
    province: '',
    city: '',
    riskLevel: '',
    dateRange: []
  })
  cities.value = []
  handleSearch()
}

const handleSelectionChange = (selection) => {
  selectedAddresses.value = selection
}

const viewAddress = (address) => {
  selectedAddress.value = address
  showAddressDialog.value = true
}

const editAddress = (address) => {
  ElMessage.info(`编辑地址: ${address.id}`)
}

const handleAction = (command) => {
  const [action, addressId] = command.split('_')
  ElMessage.info(`执行操作: ${action} for ${addressId}`)
}

const closeAddressDialog = () => {
  showAddressDialog.value = false
  selectedAddress.value = null
}

const handleSizeChange = (size) => {
  pageSize.value = size
  currentPage.value = 1
  loadAddresses()
}

const handleCurrentChange = (page) => {
  currentPage.value = page
  loadAddresses()
}

// 工具函数
const getRiskType = (riskLevel) => {
  const types = {
    'safe': 'success',
    'low': 'info',
    'medium': 'warning',
    'high': 'danger'
  }
  return types[riskLevel] || 'info'
}

const getRiskText = (riskLevel) => {
  const texts = {
    'safe': '安全',
    'low': '低风险',
    'medium': '中风险',
    'high': '高风险'
  }
  return texts[riskLevel] || riskLevel
}

const formatDate = (dateStr) => {
  return new Date(dateStr).toLocaleDateString()
}

const formatDateTime = (dateTimeStr) => {
  return new Date(dateTimeStr).toLocaleString()
}

// 生命周期
onMounted(() => {
  console.log('🚀 地址管理系统初始化...')
  loadAddresses()

  setTimeout(() => {
    ElMessage({
      message: '📍 地址管理系统加载完成，同步前台地址数据',
      type: 'success',
      duration: 3000
    })
  }, 1000)
})
</script>

<style scoped>
.address-management {
  padding: 20px;
  background: #f5f5f5;
  min-height: 100vh;
}

.page-header {
  margin-bottom: 20px;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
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

.address-stats-section {
  margin-bottom: 20px;
}

.stats-card {
  text-align: center;
}

.stats-content {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
}

.stats-icon {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
}

.stats-icon.total { background: rgba(64, 158, 255, 0.1); }
.stats-icon.active { background: rgba(103, 194, 58, 0.1); }
.stats-icon.risk { background: rgba(245, 108, 108, 0.1); }
.stats-icon.delivery { background: rgba(230, 162, 60, 0.1); }

.stats-info {
  text-align: left;
}

.stats-number {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
  line-height: 1;
}

.stats-label {
  font-size: 14px;
  color: #606266;
  margin-top: 4px;
}

.frontend-preview-section {
  margin-bottom: 20px;
}

.preview-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.address-preview {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
  border-radius: 8px;
}

.mini-program-address {
  width: 350px;
  background: white;
  border-radius: 20px;
  overflow: hidden;
  margin: 0 auto;
}

.address-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px;
  background: #4CAF50;
  color: white;
}

.header-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 500;
}

.add-address-btn {
  font-size: 14px;
  padding: 5px 10px;
  background: rgba(255,255,255,0.2);
  border-radius: 4px;
}

.address-list-preview {
  padding: 15px;
}

.address-item-preview {
  border: 1px solid #eee;
  border-radius: 8px;
  padding: 12px;
  margin-bottom: 10px;
  background: #f9f9f9;
}

.address-item-preview.default {
  border-color: #4CAF50;
  background: #f0f8f0;
}

.address-info-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.recipient-name {
  font-weight: 500;
  font-size: 14px;
}

.recipient-phone {
  font-size: 12px;
  color: #666;
}

.default-badge {
  background: #4CAF50;
  color: white;
  font-size: 10px;
  padding: 2px 6px;
  border-radius: 3px;
}

.address-detail {
  font-size: 12px;
  color: #666;
  margin-bottom: 8px;
  line-height: 1.4;
}

.address-actions {
  display: flex;
  gap: 15px;
  font-size: 12px;
}

.action-edit {
  color: #409EFF;
}

.action-delete {
  color: #F56C6C;
}

.search-section {
  margin-bottom: 20px;
}

.search-form {
  padding: 20px;
}

.search-actions {
  margin-top: 20px;
  text-align: right;
}

.address-list-section {
  background: white;
}

.list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.user-info-cell {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-avatar-small {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
}

.user-details {
  flex: 1;
}

.user-name {
  font-size: 14px;
  font-weight: 500;
  color: #303133;
  margin-bottom: 2px;
}

.user-id {
  font-size: 12px;
  color: #909399;
}

.recipient-info {
  font-size: 14px;
}

.recipient-name {
  font-weight: 500;
  color: #303133;
  margin-bottom: 4px;
}

.recipient-phone {
  color: #606266;
  font-size: 13px;
}

.address-detail-cell {
  font-size: 14px;
}

.address-location {
  color: #303133;
  font-weight: 500;
  margin-bottom: 4px;
}

.address-detail {
  color: #606266;
  margin-bottom: 4px;
  line-height: 1.4;
}

.default-indicator {
  color: #67C23A;
  font-size: 12px;
  font-weight: 500;
}

.usage-count {
  color: #303133;
  font-weight: 500;
}

.action-buttons {
  display: flex;
  gap: 4px;
  align-items: center;
}

.cards-view {
  padding: 20px 0;
}

.address-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 20px;
}

.address-card {
  border: 1px solid #EBEEF5;
  border-radius: 8px;
  overflow: hidden;
  background: white;
  transition: all 0.3s;
  cursor: pointer;
}

.address-card:hover {
  border-color: #C0C4CC;
  box-shadow: 0 4px 12px rgba(0,0,0,0.15);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px;
  background: #f8f9fa;
  border-bottom: 1px solid #eee;
}

.user-info-header {
  display: flex;
  align-items: center;
  gap: 10px;
}

.user-avatar {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  object-fit: cover;
}

.card-content {
  padding: 15px;
}

.recipient-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.recipient-name {
  font-size: 16px;
  font-weight: 500;
  color: #303133;
}

.recipient-phone {
  font-size: 14px;
  color: #606266;
}

.default-badge {
  background: #67C23A;
  color: white;
  font-size: 10px;
  padding: 2px 6px;
  border-radius: 3px;
}

.address-location-card {
  font-size: 14px;
  font-weight: 500;
  color: #303133;
  margin-bottom: 8px;
}

.address-detail-card {
  font-size: 14px;
  color: #606266;
  margin-bottom: 15px;
  line-height: 1.4;
}

.address-meta {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  margin-bottom: 15px;
}

.meta-item {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.meta-label {
  color: #909399;
}

.meta-value {
  color: #303133;
  font-weight: 500;
}

.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px;
  background: #f8f9fa;
  border-top: 1px solid #eee;
}

.time-info {
  font-size: 12px;
  color: #909399;
}

.pagination-wrapper {
  margin-top: 20px;
  text-align: center;
}

.address-detail-dialog {
  max-height: 60vh;
  overflow-y: auto;
}

.detail-sections {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.detail-section h4 {
  margin: 0 0 15px 0;
  color: #303133;
  font-size: 16px;
  border-bottom: 1px solid #eee;
  padding-bottom: 8px;
}

.detail-content {
  padding: 10px 0;
}

.user-info-detail {
  display: flex;
  align-items: center;
  gap: 15px;
}

.user-avatar-large {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  object-fit: cover;
}

.user-details-large {
  flex: 1;
}

.user-name-large {
  font-size: 18px;
  font-weight: 500;
  color: #303133;
  margin-bottom: 4px;
}

.user-id-large {
  font-size: 14px;
  color: #909399;
  margin-bottom: 4px;
}

.user-member-large {
  font-size: 14px;
  color: #67C23A;
  font-weight: 500;
}

.address-info-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 15px;
}

.info-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 14px;
}

.label {
  color: #606266;
  font-weight: 500;
}

.value {
  color: #303133;
  text-align: right;
}

.usage-stats {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 15px;
}

.stat-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 14px;
}

.stat-label {
  color: #606266;
  font-weight: 500;
}

.stat-value {
  color: #303133;
  font-weight: 500;
}

.risk-analysis {
  padding: 10px 0;
}

.risk-factors {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.risk-factor {
  display: flex;
  align-items: center;
}

.no-risk {
  text-align: center;
  padding: 20px;
}

.danger {
  color: #F56C6C;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .header-content {
    flex-direction: column;
    align-items: stretch;
    gap: 16px;
  }

  .header-actions {
    justify-content: center;
  }

  .mini-program-address {
    width: 100%;
    max-width: 300px;
  }

  .address-grid {
    grid-template-columns: 1fr;
  }

  .address-info-grid {
    grid-template-columns: 1fr;
  }

  .usage-stats {
    grid-template-columns: 1fr;
  }
}
</style>