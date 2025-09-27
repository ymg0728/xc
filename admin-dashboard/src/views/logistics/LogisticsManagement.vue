<template>
  <div class="logistics-management">
    <!-- 统计面板 -->
    <div class="stats-panel">
      <div class="stat-card">
        <div class="stat-icon">📦</div>
        <div class="stat-info">
          <div class="stat-number">{{ stats.totalOrders }}</div>
          <div class="stat-label">待发货订单</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">🚚</div>
        <div class="stat-info">
          <div class="stat-number">{{ stats.inTransit }}</div>
          <div class="stat-label">运输中订单</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">✅</div>
        <div class="stat-info">
          <div class="stat-number">{{ stats.delivered }}</div>
          <div class="stat-label">今日送达</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">💰</div>
        <div class="stat-info">
          <div class="stat-number">¥{{ stats.shippingRevenue }}</div>
          <div class="stat-label">运费收入</div>
        </div>
      </div>
    </div>

    <!-- 功能标签页 -->
    <div class="main-content">
      <div class="tab-navigation">
        <button
          v-for="tab in tabs"
          :key="tab.key"
          @click="activeTab = tab.key"
          class="tab-btn"
          :class="{ active: activeTab === tab.key }"
        >
          {{ tab.icon }} {{ tab.label }}
        </button>
      </div>

      <div class="tab-content">
        <!-- 物流公司管理 -->
        <div v-if="activeTab === 'companies'" class="tab-panel">
          <div class="panel-header">
            <h3>物流公司管理</h3>
            <button @click="addLogisticsCompany" class="add-btn">
              ➕ 添加物流公司
            </button>
          </div>

          <div class="companies-list">
            <div class="list-header">
              <div class="header-cell">公司名称</div>
              <div class="header-cell">编码</div>
              <div class="header-cell">联系方式</div>
              <div class="header-cell">服务范围</div>
              <div class="header-cell">状态</div>
              <div class="header-cell">操作</div>
            </div>
            <div
              v-for="company in logisticsCompanies"
              :key="company.id"
              class="company-item"
            >
              <div class="company-cell">
                <div class="company-info">
                  <img :src="company.logo" :alt="company.name" class="company-logo" />
                  <div>
                    <div class="company-name">{{ company.name }}</div>
                    <div class="company-desc">{{ company.description }}</div>
                  </div>
                </div>
              </div>
              <div class="company-cell">{{ company.code }}</div>
              <div class="company-cell">
                <div class="contact-info">
                  <div class="contact-phone">{{ company.phone }}</div>
                  <div class="contact-website">{{ company.website }}</div>
                </div>
              </div>
              <div class="company-cell">{{ company.serviceArea }}</div>
              <div class="company-cell">
                <span class="status-badge" :class="company.status">
                  {{ company.status === 'active' ? '启用' : '禁用' }}
                </span>
              </div>
              <div class="company-cell">
                <div class="action-buttons">
                  <button @click="editCompany(company)" class="action-btn edit-btn">编辑</button>
                  <button
                    @click="toggleCompanyStatus(company)"
                    class="action-btn toggle-btn"
                  >
                    {{ company.status === 'active' ? '禁用' : '启用' }}
                  </button>
                  <button @click="deleteCompany(company)" class="action-btn delete-btn">删除</button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 运费模板 -->
        <div v-if="activeTab === 'shipping'" class="tab-panel">
          <div class="panel-header">
            <h3>运费模板管理</h3>
            <button @click="addShippingTemplate" class="add-btn">
              ➕ 添加运费模板
            </button>
          </div>

          <div class="shipping-templates">
            <div
              v-for="template in shippingTemplates"
              :key="template.id"
              class="template-card"
            >
              <div class="template-header">
                <div class="template-title">{{ template.name }}</div>
                <div class="template-actions">
                  <button @click="editTemplate(template)" class="template-action-btn">编辑</button>
                  <button @click="copyTemplate(template)" class="template-action-btn">复制</button>
                  <button @click="deleteTemplate(template)" class="template-action-btn delete">删除</button>
                </div>
              </div>
              <div class="template-content">
                <div class="template-info">
                  <div class="info-item">
                    <label>计费方式:</label>
                    <span>{{ template.calcMethod === 'weight' ? '按重量' : '按件数' }}</span>
                  </div>
                  <div class="info-item">
                    <label>默认运费:</label>
                    <span>¥{{ template.defaultFee }}</span>
                  </div>
                  <div class="info-item">
                    <label>免邮门槛:</label>
                    <span>{{ template.freeThreshold > 0 ? `满¥${template.freeThreshold}免邮` : '无免邮' }}</span>
                  </div>
                </div>
                <div class="template-regions">
                  <div class="regions-header">配送区域 ({{ template.regions.length }}个)</div>
                  <div class="regions-list">
                    <span
                      v-for="region in template.regions.slice(0, 5)"
                      :key="region.id"
                      class="region-tag"
                    >
                      {{ region.name }}
                    </span>
                    <span v-if="template.regions.length > 5" class="more-regions">
                      +{{ template.regions.length - 5 }}...
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 物流跟踪 -->
        <div v-if="activeTab === 'tracking'" class="tab-panel">
          <div class="panel-header">
            <h3>物流跟踪管理</h3>
            <div class="tracking-search">
              <input
                type="text"
                v-model="trackingSearch"
                @input="searchTracking"
                placeholder="搜索订单号或运单号"
                class="search-input"
              />
              <button @click="refreshTracking" class="refresh-btn">🔄 刷新</button>
            </div>
          </div>

          <div class="tracking-list">
            <div class="list-header">
              <div class="header-cell">订单号</div>
              <div class="header-cell">运单号</div>
              <div class="header-cell">物流公司</div>
              <div class="header-cell">收货地址</div>
              <div class="header-cell">当前状态</div>
              <div class="header-cell">最后更新</div>
              <div class="header-cell">操作</div>
            </div>
            <div
              v-for="tracking in filteredTracking"
              :key="tracking.id"
              class="tracking-item"
            >
              <div class="tracking-cell">
                <div class="order-number">{{ tracking.orderNumber }}</div>
              </div>
              <div class="tracking-cell">
                <div class="tracking-number">{{ tracking.trackingNumber }}</div>
                <button
                  @click="copyTrackingNumber(tracking.trackingNumber)"
                  class="copy-btn"
                >
                  📋
                </button>
              </div>
              <div class="tracking-cell">
                <div class="logistics-company">
                  <img :src="tracking.company.logo" :alt="tracking.company.name" class="company-logo-small" />
                  <span>{{ tracking.company.name }}</span>
                </div>
              </div>
              <div class="tracking-cell">
                <div class="address-info">
                  <div class="address-name">{{ tracking.recipient.name }}</div>
                  <div class="address-detail">{{ tracking.recipient.address }}</div>
                </div>
              </div>
              <div class="tracking-cell">
                <span class="status-badge" :class="tracking.status">
                  {{ getTrackingStatusText(tracking.status) }}
                </span>
              </div>
              <div class="tracking-cell">
                <div class="update-time">{{ formatDate(tracking.lastUpdate) }}</div>
              </div>
              <div class="tracking-cell">
                <div class="action-buttons">
                  <button @click="viewTrackingDetail(tracking)" class="action-btn view-btn">详情</button>
                  <button @click="updateTracking(tracking)" class="action-btn update-btn">更新</button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 配送范围 -->
        <div v-if="activeTab === 'coverage'" class="tab-panel">
          <div class="panel-header">
            <h3>配送范围管理</h3>
            <button @click="addCoverageArea" class="add-btn">
              ➕ 添加配送区域
            </button>
          </div>

          <div class="coverage-map">
            <div class="map-container">
              <div class="map-placeholder">
                🗺️ 配送范围地图视图
                <p>显示当前配送覆盖区域</p>
              </div>
            </div>
            <div class="coverage-list">
              <h4>配送区域列表</h4>
              <div class="coverage-tree">
                <div
                  v-for="province in coverageAreas"
                  :key="province.id"
                  class="province-item"
                >
                  <div class="province-header" @click="toggleProvince(province.id)">
                    <span class="toggle-icon">{{ province.expanded ? '▼' : '▶' }}</span>
                    <span class="province-name">{{ province.name }}</span>
                    <span class="coverage-status" :class="province.status">
                      {{ province.status === 'full' ? '全覆盖' : '部分覆盖' }}
                    </span>
                  </div>
                  <div v-if="province.expanded" class="cities-list">
                    <div
                      v-for="city in province.cities"
                      :key="city.id"
                      class="city-item"
                      :class="{ covered: city.covered }"
                    >
                      <label class="city-checkbox">
                        <input
                          type="checkbox"
                          v-model="city.covered"
                          @change="updateCityCoverage(province.id, city.id)"
                        />
                        <span class="city-name">{{ city.name }}</span>
                      </label>
                      <span class="shipping-fee">运费: ¥{{ city.shippingFee }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 统计报表 -->
        <div v-if="activeTab === 'statistics'" class="tab-panel">
          <div class="panel-header">
            <h3>物流统计报表</h3>
            <div class="stats-filters">
              <select v-model="statsTimeRange" @change="loadStatistics" class="filter-select">
                <option value="today">今日</option>
                <option value="week">本周</option>
                <option value="month">本月</option>
                <option value="quarter">本季度</option>
                <option value="year">今年</option>
              </select>
              <button @click="exportStatistics" class="export-btn">📊 导出报表</button>
            </div>
          </div>

          <div class="statistics-content">
            <div class="stats-cards">
              <div class="stats-card">
                <div class="stats-title">配送效率</div>
                <div class="stats-chart">
                  <div class="chart-placeholder">
                    📈 配送时效图表
                    <div class="chart-data">
                      <div class="data-item">
                        <span class="data-label">平均配送时间</span>
                        <span class="data-value">{{ statistics.avgDeliveryTime }}天</span>
                      </div>
                      <div class="data-item">
                        <span class="data-label">准时率</span>
                        <span class="data-value">{{ statistics.onTimeRate }}%</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div class="stats-card">
                <div class="stats-title">物流成本</div>
                <div class="stats-chart">
                  <div class="chart-placeholder">
                    💰 成本分析图表
                    <div class="chart-data">
                      <div class="data-item">
                        <span class="data-label">平均运费</span>
                        <span class="data-value">¥{{ statistics.avgShippingCost }}</span>
                      </div>
                      <div class="data-item">
                        <span class="data-label">免邮率</span>
                        <span class="data-value">{{ statistics.freeShippingRate }}%</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div class="stats-card">
                <div class="stats-title">配送区域分布</div>
                <div class="stats-chart">
                  <div class="chart-placeholder">
                    🗺️ 区域分布图
                    <div class="chart-data">
                      <div
                        v-for="region in statistics.regionDistribution"
                        :key="region.name"
                        class="data-item"
                      >
                        <span class="data-label">{{ region.name }}</span>
                        <span class="data-value">{{ region.percentage }}%</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div class="detailed-stats">
              <h4>详细统计数据</h4>
              <div class="stats-table">
                <div class="table-header">
                  <div class="header-cell">物流公司</div>
                  <div class="header-cell">订单数量</div>
                  <div class="header-cell">平均时效</div>
                  <div class="header-cell">运费收入</div>
                  <div class="header-cell">客户评价</div>
                </div>
                <div
                  v-for="stat in statistics.companyStats"
                  :key="stat.companyId"
                  class="table-row"
                >
                  <div class="table-cell">{{ stat.companyName }}</div>
                  <div class="table-cell">{{ stat.orderCount }}</div>
                  <div class="table-cell">{{ stat.avgDeliveryTime }}天</div>
                  <div class="table-cell">¥{{ stat.revenue }}</div>
                  <div class="table-cell">
                    <div class="rating">
                      <span class="rating-score">{{ stat.rating }}</span>
                      <span class="rating-stars">{{ '⭐'.repeat(Math.floor(stat.rating)) }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 添加/编辑物流公司模态框 -->
    <div v-if="showCompanyModal" class="modal-overlay" @click="closeCompanyModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>{{ editingCompany ? '编辑物流公司' : '添加物流公司' }}</h3>
          <button @click="closeCompanyModal" class="close-btn">×</button>
        </div>
        <div class="modal-body">
          <div class="form-group">
            <label>公司名称 *</label>
            <input v-model="companyForm.name" type="text" placeholder="请输入公司名称" class="form-input" />
          </div>
          <div class="form-group">
            <label>公司编码 *</label>
            <input v-model="companyForm.code" type="text" placeholder="请输入公司编码" class="form-input" />
          </div>
          <div class="form-group">
            <label>公司logo</label>
            <input v-model="companyForm.logo" type="text" placeholder="请输入logo地址" class="form-input" />
          </div>
          <div class="form-group">
            <label>联系电话</label>
            <input v-model="companyForm.phone" type="text" placeholder="请输入联系电话" class="form-input" />
          </div>
          <div class="form-group">
            <label>官方网站</label>
            <input v-model="companyForm.website" type="text" placeholder="请输入官方网站" class="form-input" />
          </div>
          <div class="form-group">
            <label>服务范围</label>
            <input v-model="companyForm.serviceArea" type="text" placeholder="请输入服务范围" class="form-input" />
          </div>
          <div class="form-group">
            <label>公司描述</label>
            <textarea v-model="companyForm.description" placeholder="请输入公司描述" class="form-textarea"></textarea>
          </div>
        </div>
        <div class="modal-footer">
          <button @click="closeCompanyModal" class="cancel-btn">取消</button>
          <button @click="saveCompany" class="confirm-btn">{{ editingCompany ? '更新' : '添加' }}</button>
        </div>
      </div>
    </div>

    <!-- 物流跟踪详情模态框 -->
    <div v-if="showTrackingModal" class="modal-overlay" @click="closeTrackingModal">
      <div class="modal-content large" @click.stop>
        <div class="modal-header">
          <h3>物流跟踪详情</h3>
          <button @click="closeTrackingModal" class="close-btn">×</button>
        </div>
        <div class="modal-body">
          <div class="tracking-detail">
            <div class="tracking-info">
              <div class="info-row">
                <label>订单号:</label>
                <span>{{ currentTracking?.orderNumber }}</span>
              </div>
              <div class="info-row">
                <label>运单号:</label>
                <span>{{ currentTracking?.trackingNumber }}</span>
              </div>
              <div class="info-row">
                <label>物流公司:</label>
                <span>{{ currentTracking?.company.name }}</span>
              </div>
              <div class="info-row">
                <label>收件人:</label>
                <span>{{ currentTracking?.recipient.name }} {{ currentTracking?.recipient.phone }}</span>
              </div>
              <div class="info-row">
                <label>收货地址:</label>
                <span>{{ currentTracking?.recipient.address }}</span>
              </div>
            </div>

            <div class="tracking-timeline">
              <h4>物流轨迹</h4>
              <div class="timeline">
                <div
                  v-for="(step, index) in currentTracking?.timeline"
                  :key="index"
                  class="timeline-item"
                  :class="{ current: index === 0 }"
                >
                  <div class="timeline-time">{{ formatDateTime(step.time) }}</div>
                  <div class="timeline-status">{{ step.status }}</div>
                  <div class="timeline-location">{{ step.location }}</div>
                  <div class="timeline-description">{{ step.description }}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'

// 响应式数据
const activeTab = ref('companies')
const trackingSearch = ref('')
const statsTimeRange = ref('month')
const showCompanyModal = ref(false)
const showTrackingModal = ref(false)
const editingCompany = ref(null)
const currentTracking = ref(null)

// 统计数据
const stats = ref({
  totalOrders: 45,
  inTransit: 28,
  delivered: 16,
  shippingRevenue: 1250.80
})

// 标签页配置
const tabs = [
  { key: 'companies', label: '物流公司', icon: '🏢' },
  { key: 'shipping', label: '运费模板', icon: '💰' },
  { key: 'tracking', label: '物流跟踪', icon: '📍' },
  { key: 'coverage', label: '配送范围', icon: '🗺️' },
  { key: 'statistics', label: '统计报表', icon: '📊' }
]

// 表单数据
const companyForm = ref({
  name: '',
  code: '',
  logo: '',
  phone: '',
  website: '',
  serviceArea: '',
  description: ''
})

// 物流公司数据
const logisticsCompanies = ref([])
const shippingTemplates = ref([])
const trackingList = ref([])
const coverageAreas = ref([])
const statistics = ref({})

// 计算属性
const filteredTracking = computed(() => {
  if (!trackingSearch.value.trim()) {
    return trackingList.value
  }

  const keyword = trackingSearch.value.toLowerCase()
  return trackingList.value.filter(item =>
    item.orderNumber.toLowerCase().includes(keyword) ||
    item.trackingNumber.toLowerCase().includes(keyword)
  )
})

// 初始化数据
onMounted(() => {
  loadLogisticsCompanies()
  loadShippingTemplates()
  loadTrackingList()
  loadCoverageAreas()
  loadStatistics()
})

// 加载物流公司数据
const loadLogisticsCompanies = () => {
  logisticsCompanies.value = [
    {
      id: 1,
      name: '顺丰速运',
      code: 'SF',
      logo: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=40&h=40&fit=crop',
      phone: '95338',
      website: 'www.sf-express.com',
      serviceArea: '全国',
      description: '专业的综合性快递物流服务商',
      status: 'active'
    },
    {
      id: 2,
      name: '中通快递',
      code: 'ZTO',
      logo: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=40&h=40&fit=crop',
      phone: '95311',
      website: 'www.zto.com',
      serviceArea: '全国',
      description: '全网型快递企业',
      status: 'active'
    },
    {
      id: 3,
      name: '韵达速递',
      code: 'YD',
      logo: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=40&h=40&fit=crop',
      phone: '95546',
      website: 'www.yunda56.com',
      serviceArea: '全国',
      description: '全国性快递品牌',
      status: 'inactive'
    }
  ]
}

// 加载运费模板
const loadShippingTemplates = () => {
  shippingTemplates.value = [
    {
      id: 1,
      name: '全国包邮模板',
      calcMethod: 'weight',
      defaultFee: 8,
      freeThreshold: 99,
      regions: [
        { id: 1, name: '江浙沪' },
        { id: 2, name: '广东' },
        { id: 3, name: '北京' },
        { id: 4, name: '四川' },
        { id: 5, name: '湖北' },
        { id: 6, name: '山东' }
      ]
    },
    {
      id: 2,
      name: '重货模板',
      calcMethod: 'weight',
      defaultFee: 15,
      freeThreshold: 199,
      regions: [
        { id: 1, name: '华东地区' },
        { id: 2, name: '华南地区' },
        { id: 3, name: '华北地区' }
      ]
    },
    {
      id: 3,
      name: '偏远地区模板',
      calcMethod: 'weight',
      defaultFee: 25,
      freeThreshold: 0,
      regions: [
        { id: 1, name: '新疆' },
        { id: 2, name: '西藏' },
        { id: 3, name: '内蒙古' }
      ]
    }
  ]
}

// 加载物流跟踪数据
const loadTrackingList = () => {
  trackingList.value = [
    {
      id: 1,
      orderNumber: 'ORD202412010001',
      trackingNumber: 'SF1234567890',
      company: {
        name: '顺丰速运',
        logo: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=40&h=40&fit=crop'
      },
      recipient: {
        name: '张小明',
        phone: '138****8888',
        address: '上海市浦东新区张江高科技园区'
      },
      status: 'in_transit',
      lastUpdate: '2024-12-01T10:30:00Z',
      timeline: [
        {
          time: '2024-12-01T10:30:00Z',
          status: '运输中',
          location: '上海转运中心',
          description: '快件已从上海转运中心发出，正在运往目的地'
        },
        {
          time: '2024-12-01T08:15:00Z',
          status: '已揽件',
          location: '上海浦东分拣中心',
          description: '快件已在分拣中心进行分拣'
        },
        {
          time: '2024-11-30T16:20:00Z',
          status: '已发货',
          location: '商家仓库',
          description: '商家已发货，快件已交给快递公司'
        }
      ]
    },
    {
      id: 2,
      orderNumber: 'ORD202412010002',
      trackingNumber: 'ZTO9876543210',
      company: {
        name: '中通快递',
        logo: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=40&h=40&fit=crop'
      },
      recipient: {
        name: '李小红',
        phone: '139****9999',
        address: '北京市朝阳区三里屯'
      },
      status: 'delivered',
      lastUpdate: '2024-12-01T14:20:00Z',
      timeline: [
        {
          time: '2024-12-01T14:20:00Z',
          status: '已签收',
          location: '北京朝阳三里屯',
          description: '快件已签收，签收人：李小红'
        },
        {
          time: '2024-12-01T09:30:00Z',
          status: '派送中',
          location: '北京朝阳分部',
          description: '快件正在派送中，请准备签收'
        },
        {
          time: '2024-11-30T22:15:00Z',
          status: '到达目的地',
          location: '北京朝阳分拣中心',
          description: '快件已到达目的地分拣中心'
        }
      ]
    }
  ]
}

// 加载配送范围数据
const loadCoverageAreas = () => {
  coverageAreas.value = [
    {
      id: 1,
      name: '江苏省',
      status: 'full',
      expanded: false,
      cities: [
        { id: 1, name: '南京市', covered: true, shippingFee: 8 },
        { id: 2, name: '苏州市', covered: true, shippingFee: 8 },
        { id: 3, name: '无锡市', covered: true, shippingFee: 8 },
        { id: 4, name: '常州市', covered: true, shippingFee: 10 }
      ]
    },
    {
      id: 2,
      name: '广东省',
      status: 'partial',
      expanded: false,
      cities: [
        { id: 5, name: '广州市', covered: true, shippingFee: 10 },
        { id: 6, name: '深圳市', covered: true, shippingFee: 10 },
        { id: 7, name: '东莞市', covered: false, shippingFee: 15 },
        { id: 8, name: '佛山市', covered: true, shippingFee: 12 }
      ]
    }
  ]
}

// 加载统计数据
const loadStatistics = () => {
  statistics.value = {
    avgDeliveryTime: 2.8,
    onTimeRate: 94.5,
    avgShippingCost: 12.5,
    freeShippingRate: 68.2,
    regionDistribution: [
      { name: '华东', percentage: 35.2 },
      { name: '华南', percentage: 28.6 },
      { name: '华北', percentage: 18.4 },
      { name: '西南', percentage: 12.1 },
      { name: '其他', percentage: 5.7 }
    ],
    companyStats: [
      {
        companyId: 1,
        companyName: '顺丰速运',
        orderCount: 145,
        avgDeliveryTime: 1.5,
        revenue: 2280.50,
        rating: 4.8
      },
      {
        companyId: 2,
        companyName: '中通快递',
        orderCount: 189,
        avgDeliveryTime: 2.2,
        revenue: 1896.30,
        rating: 4.5
      },
      {
        companyId: 3,
        companyName: '韵达速递',
        orderCount: 78,
        avgDeliveryTime: 2.8,
        revenue: 936.40,
        rating: 4.3
      }
    ]
  }
}

// 添加物流公司
const addLogisticsCompany = () => {
  editingCompany.value = null
  companyForm.value = {
    name: '',
    code: '',
    logo: '',
    phone: '',
    website: '',
    serviceArea: '',
    description: ''
  }
  showCompanyModal.value = true
}

// 编辑物流公司
const editCompany = (company) => {
  editingCompany.value = company
  companyForm.value = { ...company }
  showCompanyModal.value = true
}

// 保存物流公司
const saveCompany = () => {
  if (!companyForm.value.name || !companyForm.value.code) {
    alert('请填写必填字段')
    return
  }

  if (editingCompany.value) {
    // 更新现有公司
    const index = logisticsCompanies.value.findIndex(c => c.id === editingCompany.value.id)
    if (index !== -1) {
      logisticsCompanies.value[index] = { ...logisticsCompanies.value[index], ...companyForm.value }
    }
  } else {
    // 添加新公司
    const newCompany = {
      id: Date.now(),
      ...companyForm.value,
      status: 'active'
    }
    logisticsCompanies.value.push(newCompany)
  }

  closeCompanyModal()
  alert('保存成功')
}

// 删除物流公司
const deleteCompany = (company) => {
  if (confirm(`确定要删除 ${company.name} 吗？`)) {
    const index = logisticsCompanies.value.findIndex(c => c.id === company.id)
    if (index !== -1) {
      logisticsCompanies.value.splice(index, 1)
      alert('删除成功')
    }
  }
}

// 切换公司状态
const toggleCompanyStatus = (company) => {
  company.status = company.status === 'active' ? 'inactive' : 'active'
  alert(`${company.name} 已${company.status === 'active' ? '启用' : '禁用'}`)
}

// 查看物流详情
const viewTrackingDetail = (tracking) => {
  currentTracking.value = tracking
  showTrackingModal.value = true
}

// 复制运单号
const copyTrackingNumber = (trackingNumber) => {
  navigator.clipboard.writeText(trackingNumber).then(() => {
    alert('运单号已复制到剪贴板')
  })
}

// 切换省份展开状态
const toggleProvince = (provinceId) => {
  const province = coverageAreas.value.find(p => p.id === provinceId)
  if (province) {
    province.expanded = !province.expanded
  }
}

// 更新城市配送状态
const updateCityCoverage = (provinceId, cityId) => {
  console.log('更新配送范围:', provinceId, cityId)
}

// 关闭模态框
const closeCompanyModal = () => {
  showCompanyModal.value = false
  editingCompany.value = null
}

const closeTrackingModal = () => {
  showTrackingModal.value = false
  currentTracking.value = null
}

// 其他功能
const addShippingTemplate = () => alert('添加运费模板功能开发中...')
const editTemplate = () => alert('编辑运费模板功能开发中...')
const copyTemplate = () => alert('复制运费模板功能开发中...')
const deleteTemplate = () => alert('删除运费模板功能开发中...')
const addCoverageArea = () => alert('添加配送区域功能开发中...')
const searchTracking = () => {}
const refreshTracking = () => alert('刷新物流信息...')
const updateTracking = () => alert('更新物流信息功能开发中...')
const exportStatistics = () => alert('导出统计报表功能开发中...')

// 辅助函数
const getTrackingStatusText = (status) => {
  const statusMap = {
    pending: '待发货',
    shipped: '已发货',
    in_transit: '运输中',
    out_for_delivery: '派送中',
    delivered: '已送达',
    exception: '异常'
  }
  return statusMap[status] || status
}

const formatDate = (dateString) => {
  const date = new Date(dateString)
  return date.toLocaleDateString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const formatDateTime = (dateString) => {
  const date = new Date(dateString)
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}
</script>

<style scoped>
.logistics-management {
  padding: 20px;
  background: #f5f5f5;
  min-height: 100vh;
}

/* 统计面板 */
.stats-panel {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 20px;
}

.stat-card {
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  gap: 15px;
}

.stat-icon {
  font-size: 36px;
  width: 60px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f0f0f0;
  border-radius: 50%;
}

.stat-number {
  font-size: 24px;
  font-weight: bold;
  color: #333;
}

.stat-label {
  font-size: 14px;
  color: #666;
  margin-top: 5px;
}

/* 主要内容 */
.main-content {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

/* 标签导航 */
.tab-navigation {
  display: flex;
  border-bottom: 1px solid #e0e0e0;
  background: #f8f9fa;
}

.tab-btn {
  padding: 15px 20px;
  background: none;
  border: none;
  cursor: pointer;
  font-size: 14px;
  color: #666;
  border-bottom: 2px solid transparent;
  transition: all 0.2s;
}

.tab-btn:hover {
  background: #e9ecef;
  color: #333;
}

.tab-btn.active {
  color: #007bff;
  border-bottom-color: #007bff;
  background: white;
}

/* 标签页内容 */
.tab-content {
  padding: 0;
}

.tab-panel {
  padding: 20px;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.panel-header h3 {
  margin: 0;
  color: #333;
  font-size: 18px;
}

.add-btn {
  background: #007bff;
  color: white;
  border: none;
  padding: 10px 16px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
}

.add-btn:hover {
  background: #0056b3;
}

/* 物流公司列表 */
.companies-list {
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  overflow: hidden;
}

.list-header {
  display: grid;
  grid-template-columns: 2fr 1fr 1.5fr 1fr 80px 120px;
  background: #f8f9fa;
  border-bottom: 1px solid #e0e0e0;
}

.header-cell {
  padding: 12px 15px;
  font-weight: 600;
  color: #333;
  font-size: 14px;
}

.company-item {
  display: grid;
  grid-template-columns: 2fr 1fr 1.5fr 1fr 80px 120px;
  border-bottom: 1px solid #f0f0f0;
  transition: background-color 0.2s;
}

.company-item:hover {
  background: #f8f9fa;
}

.company-cell {
  padding: 15px;
  display: flex;
  align-items: center;
  font-size: 14px;
}

.company-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.company-logo {
  width: 40px;
  height: 40px;
  border-radius: 4px;
  object-fit: cover;
}

.company-name {
  font-weight: 500;
  color: #333;
  margin-bottom: 2px;
}

.company-desc {
  font-size: 12px;
  color: #666;
}

.contact-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.contact-phone {
  color: #333;
}

.contact-website {
  font-size: 12px;
  color: #007bff;
}

.status-badge {
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
}

.status-badge.active {
  background: #d4edda;
  color: #155724;
}

.status-badge.inactive {
  background: #f8d7da;
  color: #721c24;
}

.action-buttons {
  display: flex;
  gap: 5px;
}

.action-btn {
  padding: 4px 8px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
}

.edit-btn {
  background: #17a2b8;
  color: white;
}

.toggle-btn {
  background: #ffc107;
  color: #333;
}

.delete-btn {
  background: #dc3545;
  color: white;
}

/* 运费模板 */
.shipping-templates {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 20px;
}

.template-card {
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  overflow: hidden;
  background: white;
}

.template-header {
  padding: 15px 20px;
  background: #f8f9fa;
  border-bottom: 1px solid #e0e0e0;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.template-title {
  font-weight: 500;
  color: #333;
  font-size: 16px;
}

.template-actions {
  display: flex;
  gap: 8px;
}

.template-action-btn {
  padding: 4px 8px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
  background: #6c757d;
  color: white;
}

.template-action-btn.delete {
  background: #dc3545;
}

.template-content {
  padding: 20px;
}

.template-info {
  margin-bottom: 15px;
}

.info-item {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
  font-size: 14px;
}

.info-item label {
  color: #666;
}

.info-item span {
  color: #333;
  font-weight: 500;
}

.template-regions {
  border-top: 1px solid #f0f0f0;
  padding-top: 15px;
}

.regions-header {
  font-size: 13px;
  color: #666;
  margin-bottom: 8px;
}

.regions-list {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}

.region-tag {
  background: #e9ecef;
  color: #495057;
  padding: 2px 8px;
  border-radius: 10px;
  font-size: 12px;
}

.more-regions {
  color: #6c757d;
  font-size: 12px;
}

/* 物流跟踪 */
.tracking-search {
  display: flex;
  gap: 10px;
  align-items: center;
}

.search-input {
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
  width: 300px;
}

.refresh-btn {
  padding: 8px 12px;
  background: #28a745;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
}

.tracking-list {
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  overflow: hidden;
}

.tracking-list .list-header {
  grid-template-columns: 1fr 1.5fr 1fr 1.5fr 100px 120px 100px;
}

.tracking-item {
  display: grid;
  grid-template-columns: 1fr 1.5fr 1fr 1.5fr 100px 120px 100px;
  border-bottom: 1px solid #f0f0f0;
}

.tracking-cell {
  padding: 15px;
  display: flex;
  align-items: center;
  font-size: 14px;
}

.order-number {
  font-weight: 500;
  color: #007bff;
}

.tracking-number {
  color: #333;
  margin-right: 8px;
}

.copy-btn {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 14px;
  color: #6c757d;
}

.logistics-company {
  display: flex;
  align-items: center;
  gap: 8px;
}

.company-logo-small {
  width: 24px;
  height: 24px;
  border-radius: 4px;
  object-fit: cover;
}

.address-info {
  display: flex;
  flex-direction: column;
}

.address-name {
  font-weight: 500;
  color: #333;
  margin-bottom: 2px;
}

.address-detail {
  font-size: 12px;
  color: #666;
}

.status-badge.pending {
  background: #fff3cd;
  color: #856404;
}

.status-badge.shipped {
  background: #d1ecf1;
  color: #0c5460;
}

.status-badge.in_transit {
  background: #cce5ff;
  color: #004085;
}

.status-badge.delivered {
  background: #d4edda;
  color: #155724;
}

.status-badge.exception {
  background: #f8d7da;
  color: #721c24;
}

.update-time {
  font-size: 12px;
  color: #666;
}

.view-btn {
  background: #17a2b8;
  color: white;
}

.update-btn {
  background: #ffc107;
  color: #333;
}

/* 配送范围 */
.coverage-map {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 20px;
  height: 500px;
}

.map-container {
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  overflow: hidden;
}

.map-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: #f8f9fa;
  color: #6c757d;
  font-size: 24px;
}

.map-placeholder p {
  font-size: 14px;
  margin-top: 10px;
}

.coverage-list {
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  padding: 20px;
  overflow-y: auto;
}

.coverage-list h4 {
  margin: 0 0 15px 0;
  color: #333;
}

.coverage-tree {
  max-height: 400px;
  overflow-y: auto;
}

.province-item {
  margin-bottom: 10px;
}

.province-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px;
  background: #f8f9fa;
  border-radius: 4px;
  cursor: pointer;
}

.toggle-icon {
  color: #6c757d;
  font-size: 12px;
}

.province-name {
  font-weight: 500;
  color: #333;
}

.coverage-status {
  margin-left: auto;
  padding: 2px 8px;
  border-radius: 10px;
  font-size: 12px;
}

.coverage-status.full {
  background: #d4edda;
  color: #155724;
}

.coverage-status.partial {
  background: #fff3cd;
  color: #856404;
}

.cities-list {
  margin-top: 8px;
  margin-left: 20px;
}

.city-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 12px;
  border-radius: 4px;
  margin-bottom: 4px;
}

.city-item.covered {
  background: #e8f5e8;
}

.city-checkbox {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}

.city-name {
  font-size: 14px;
  color: #333;
}

.shipping-fee {
  font-size: 12px;
  color: #666;
}

/* 统计报表 */
.stats-filters {
  display: flex;
  gap: 10px;
  align-items: center;
}

.filter-select {
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
}

.export-btn {
  padding: 8px 12px;
  background: #28a745;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
}

.statistics-content {
  margin-top: 20px;
}

.stats-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.stats-card {
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  overflow: hidden;
  background: white;
}

.stats-title {
  padding: 15px 20px;
  background: #f8f9fa;
  border-bottom: 1px solid #e0e0e0;
  font-weight: 500;
  color: #333;
}

.stats-chart {
  padding: 20px;
}

.chart-placeholder {
  text-align: center;
  color: #6c757d;
  font-size: 16px;
  padding: 20px 0;
}

.chart-data {
  margin-top: 15px;
}

.data-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid #f0f0f0;
}

.data-item:last-child {
  border-bottom: none;
}

.data-label {
  color: #666;
  font-size: 14px;
}

.data-value {
  font-weight: 500;
  color: #333;
  font-size: 14px;
}

.detailed-stats h4 {
  margin: 0 0 15px 0;
  color: #333;
}

.stats-table {
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  overflow: hidden;
}

.table-header {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr 1fr 1fr;
  background: #f8f9fa;
  border-bottom: 1px solid #e0e0e0;
}

.table-row {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr 1fr 1fr;
  border-bottom: 1px solid #f0f0f0;
}

.table-cell {
  padding: 12px 15px;
  font-size: 14px;
  display: flex;
  align-items: center;
}

.rating {
  display: flex;
  align-items: center;
  gap: 5px;
}

.rating-score {
  font-weight: 500;
  color: #333;
}

.rating-stars {
  color: #ffc107;
}

/* 物流跟踪详情 */
.tracking-detail {
  max-height: 500px;
  overflow-y: auto;
}

.tracking-info {
  margin-bottom: 20px;
  padding-bottom: 20px;
  border-bottom: 1px solid #e0e0e0;
}

.info-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
  font-size: 14px;
}

.info-row label {
  color: #666;
  min-width: 80px;
}

.info-row span {
  color: #333;
  flex: 1;
  text-align: right;
}

.tracking-timeline h4 {
  margin: 0 0 15px 0;
  color: #333;
}

.timeline {
  position: relative;
}

.timeline-item {
  position: relative;
  padding: 15px 0 15px 40px;
  border-left: 2px solid #e9ecef;
}

.timeline-item.current {
  border-left-color: #007bff;
}

.timeline-item::before {
  content: '';
  position: absolute;
  left: -6px;
  top: 20px;
  width: 10px;
  height: 10px;
  background: #e9ecef;
  border-radius: 50%;
}

.timeline-item.current::before {
  background: #007bff;
}

.timeline-item:last-child {
  border-left: none;
}

.timeline-time {
  font-size: 12px;
  color: #666;
  margin-bottom: 5px;
}

.timeline-status {
  font-weight: 500;
  color: #333;
  margin-bottom: 3px;
}

.timeline-location {
  font-size: 13px;
  color: #666;
  margin-bottom: 5px;
}

.timeline-description {
  font-size: 14px;
  color: #333;
}

/* 模态框 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background: white;
  border-radius: 8px;
  width: 90%;
  max-width: 600px;
  max-height: 90vh;
  overflow-y: auto;
}

.modal-content.large {
  max-width: 800px;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  border-bottom: 1px solid #e0e0e0;
}

.modal-header h3 {
  margin: 0;
  color: #333;
}

.close-btn {
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: #999;
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.close-btn:hover {
  color: #333;
}

.modal-body {
  padding: 20px;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding: 20px;
  border-top: 1px solid #e0e0e0;
}

.cancel-btn {
  padding: 8px 16px;
  border: 1px solid #ddd;
  background: white;
  color: #333;
  border-radius: 4px;
  cursor: pointer;
}

.cancel-btn:hover {
  background: #f8f9fa;
}

.confirm-btn {
  padding: 8px 16px;
  border: none;
  background: #007bff;
  color: white;
  border-radius: 4px;
  cursor: pointer;
}

.confirm-btn:hover {
  background: #0056b3;
}

/* 表单样式 */
.form-group {
  margin-bottom: 15px;
}

.form-group label {
  display: block;
  margin-bottom: 5px;
  font-weight: 500;
  color: #333;
}

.form-input {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
}

.form-textarea {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
  rows: 3;
  resize: vertical;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .coverage-map {
    grid-template-columns: 1fr;
  }

  .stats-cards {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .logistics-management {
    padding: 10px;
  }

  .stats-panel {
    grid-template-columns: repeat(2, 1fr);
    gap: 10px;
  }

  .tab-navigation {
    flex-wrap: wrap;
  }

  .tab-btn {
    flex: 1;
    min-width: 100px;
  }

  .list-header, .company-item, .tracking-item {
    grid-template-columns: 1fr;
    grid-template-rows: repeat(6, auto);
  }

  .header-cell, .company-cell, .tracking-cell {
    padding: 8px 15px;
    border-bottom: 1px solid #f0f0f0;
  }

  .shipping-templates {
    grid-template-columns: 1fr;
  }

  .coverage-map {
    grid-template-columns: 1fr;
    height: auto;
  }

  .map-container {
    height: 300px;
  }

  .stats-cards {
    grid-template-columns: 1fr;
  }

  .table-header, .table-row {
    grid-template-columns: 1fr;
    grid-template-rows: repeat(5, auto);
  }

  .modal-content {
    width: 95%;
    margin: 10px;
  }
}
</style>