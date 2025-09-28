<template>
  <div class="user-analysis">
    <!-- 页面头部 -->
    <div class="page-header">
      <h2>用户分析</h2>
      <div class="header-actions">
        <el-date-picker
          v-model="dateRange"
          type="datetimerange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          @change="refreshData"
        />
        <el-button type="primary" @click="exportUserReport">
          <el-icon><Document /></el-icon>
          导出用户报告
        </el-button>
      </div>
    </div>

    <!-- 用户概览指标 -->
    <div class="metrics-grid">
      <el-card class="metric-card">
        <div class="metric-content">
          <div class="metric-icon total-users">
            <el-icon><User /></el-icon>
          </div>
          <div class="metric-info">
            <div class="metric-value">{{ formatNumber(userMetrics.totalUsers) }}</div>
            <div class="metric-label">总用户数</div>
            <div class="metric-change positive">
              <el-icon><TrendCharts /></el-icon>
              +{{ userMetrics.userGrowth }}%
            </div>
          </div>
        </div>
      </el-card>

      <el-card class="metric-card">
        <div class="metric-content">
          <div class="metric-icon active-users">
            <el-icon><UserFilled /></el-icon>
          </div>
          <div class="metric-info">
            <div class="metric-value">{{ formatNumber(userMetrics.activeUsers) }}</div>
            <div class="metric-label">活跃用户数</div>
            <div class="metric-change positive">
              <el-icon><TrendCharts /></el-icon>
              +{{ userMetrics.activeGrowth }}%
            </div>
          </div>
        </div>
      </el-card>

      <el-card class="metric-card">
        <div class="metric-content">
          <div class="metric-icon new-users">
            <el-icon><Plus /></el-icon>
          </div>
          <div class="metric-info">
            <div class="metric-value">{{ formatNumber(userMetrics.newUsers) }}</div>
            <div class="metric-label">新增用户数</div>
            <div class="metric-change positive">
              <el-icon><TrendCharts /></el-icon>
              +{{ userMetrics.newUserGrowth }}%
            </div>
          </div>
        </div>
      </el-card>

      <el-card class="metric-card">
        <div class="metric-content">
          <div class="metric-icon retention-rate">
            <el-icon><Refresh /></el-icon>
          </div>
          <div class="metric-info">
            <div class="metric-value">{{ userMetrics.retentionRate }}%</div>
            <div class="metric-label">用户留存率</div>
            <div class="metric-change negative">
              <el-icon><TrendCharts /></el-icon>
              {{ userMetrics.retentionChange }}%
            </div>
          </div>
        </div>
      </el-card>
    </div>

    <!-- 图表区域 -->
    <div class="charts-section">
      <el-row :gutter="20">
        <!-- 用户增长趋势 -->
        <el-col :span="16">
          <el-card class="chart-card">
            <template #header>
              <div class="chart-header">
                <h3>用户增长趋势</h3>
                <el-radio-group v-model="growthPeriod" @change="updateGrowthChart">
                  <el-radio-button label="7days">近7天</el-radio-button>
                  <el-radio-button label="30days">近30天</el-radio-button>
                  <el-radio-button label="90days">近90天</el-radio-button>
                </el-radio-group>
              </div>
            </template>
            <div ref="userGrowthChart" class="chart-container"></div>
          </el-card>
        </el-col>

        <!-- 用户年龄分布 -->
        <el-col :span="8">
          <el-card class="chart-card">
            <template #header>
              <h3>用户年龄分布</h3>
            </template>
            <div ref="ageDistributionChart" class="chart-container-small"></div>
          </el-card>
        </el-col>
      </el-row>

      <el-row :gutter="20" style="margin-top: 20px;">
        <!-- 用户地域分布 -->
        <el-col :span="12">
          <el-card class="chart-card">
            <template #header>
              <h3>用户地域分布</h3>
            </template>
            <div ref="regionChart" class="chart-container-medium"></div>
          </el-card>
        </el-col>

        <!-- 用户活跃度分析 -->
        <el-col :span="12">
          <el-card class="chart-card">
            <template #header>
              <h3>用户活跃度分析</h3>
            </template>
            <div ref="activityChart" class="chart-container-medium"></div>
          </el-card>
        </el-col>
      </el-row>

      <el-row :gutter="20" style="margin-top: 20px;">
        <!-- 用户行为分析 -->
        <el-col :span="16">
          <el-card class="chart-card">
            <template #header>
              <h3>用户行为热力图</h3>
            </template>
            <div ref="behaviorHeatmapChart" class="chart-container"></div>
          </el-card>
        </el-col>

        <!-- 用户留存率 -->
        <el-col :span="8">
          <el-card class="chart-card">
            <template #header>
              <h3>用户留存率</h3>
            </template>
            <div ref="retentionChart" class="chart-container-small"></div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 用户详细列表 -->
    <el-card class="table-card">
      <template #header>
        <div class="table-header">
          <h3>用户详细列表</h3>
          <div class="table-actions">
            <el-input
              v-model="searchKeyword"
              placeholder="搜索用户昵称/手机号"
              style="width: 200px; margin-right: 10px;"
              @input="handleSearch"
            >
              <template #prefix>
                <el-icon><Search /></el-icon>
              </template>
            </el-input>
            <el-select v-model="statusFilter" placeholder="用户状态" @change="handleFilter">
              <el-option label="全部状态" value=""></el-option>
              <el-option label="正常" value="active"></el-option>
              <el-option label="已冻结" value="frozen"></el-option>
              <el-option label="已注销" value="deleted"></el-option>
            </el-select>
            <el-select v-model="levelFilter" placeholder="用户等级" @change="handleFilter">
              <el-option label="全部等级" value=""></el-option>
              <el-option label="普通用户" value="normal"></el-option>
              <el-option label="VIP用户" value="vip"></el-option>
              <el-option label="SVIP用户" value="svip"></el-option>
            </el-select>
          </div>
        </div>
      </template>

      <el-table :data="filteredUserData" style="width: 100%" v-loading="tableLoading">
        <el-table-column prop="avatar" label="头像" width="80">
          <template #default="{ row }">
            <el-avatar :src="row.avatar" :size="40">
              {{ row.nickname.charAt(0) }}
            </el-avatar>
          </template>
        </el-table-column>
        <el-table-column prop="nickname" label="昵称" width="120"></el-table-column>
        <el-table-column prop="phone" label="手机号" width="120">
          <template #default="{ row }">
            {{ row.phone ? hidePhone(row.phone) : '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="gender" label="性别" width="80">
          <template #default="{ row }">
            <el-tag :type="row.gender === '男' ? 'primary' : row.gender === '女' ? 'success' : 'info'" size="small">
              {{ row.gender || '未知' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="age" label="年龄" width="80"></el-table-column>
        <el-table-column prop="region" label="地区" width="120"></el-table-column>
        <el-table-column prop="level" label="等级" width="100">
          <template #default="{ row }">
            <el-tag :type="getLevelType(row.level)" size="small">
              {{ getLevelText(row.level) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="totalSpent" label="消费金额" width="120" sortable>
          <template #default="{ row }">
            ¥{{ formatNumber(row.totalSpent) }}
          </template>
        </el-table-column>
        <el-table-column prop="orderCount" label="订单数" width="100" sortable></el-table-column>
        <el-table-column prop="lastActiveTime" label="最后活跃" width="120">
          <template #default="{ row }">
            {{ formatTime(row.lastActiveTime) }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)" size="small">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="viewUserDetail(row)">
              查看详情
            </el-button>
            <el-button type="primary" link @click="viewUserOrders(row)">
              订单记录
            </el-button>
            <el-button
              :type="row.status === 'active' ? 'warning' : 'success'"
              link
              @click="toggleUserStatus(row)"
            >
              {{ row.status === 'active' ? '冻结' : '解冻' }}
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="totalItems"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 用户详情对话框 -->
    <el-dialog v-model="userDetailVisible" title="用户详细信息" width="800px">
      <div v-if="selectedUser" class="user-detail">
        <el-row :gutter="20">
          <el-col :span="6">
            <div class="user-avatar-section">
              <el-avatar :src="selectedUser.avatar" :size="100">
                {{ selectedUser.nickname.charAt(0) }}
              </el-avatar>
              <h3>{{ selectedUser.nickname }}</h3>
              <el-tag :type="getLevelType(selectedUser.level)">
                {{ getLevelText(selectedUser.level) }}
              </el-tag>
            </div>
          </el-col>
          <el-col :span="18">
            <div class="user-info-section">
              <el-descriptions :column="2" border>
                <el-descriptions-item label="手机号">
                  {{ selectedUser.phone || '-' }}
                </el-descriptions-item>
                <el-descriptions-item label="性别">
                  {{ selectedUser.gender || '未知' }}
                </el-descriptions-item>
                <el-descriptions-item label="年龄">
                  {{ selectedUser.age }}岁
                </el-descriptions-item>
                <el-descriptions-item label="地区">
                  {{ selectedUser.region }}
                </el-descriptions-item>
                <el-descriptions-item label="注册时间">
                  {{ formatTime(selectedUser.registerTime) }}
                </el-descriptions-item>
                <el-descriptions-item label="最后活跃">
                  {{ formatTime(selectedUser.lastActiveTime) }}
                </el-descriptions-item>
                <el-descriptions-item label="总消费">
                  ¥{{ formatNumber(selectedUser.totalSpent) }}
                </el-descriptions-item>
                <el-descriptions-item label="订单数量">
                  {{ selectedUser.orderCount }}个
                </el-descriptions-item>
                <el-descriptions-item label="平均订单价值">
                  ¥{{ selectedUser.orderCount > 0 ? Math.round(selectedUser.totalSpent / selectedUser.orderCount) : 0 }}
                </el-descriptions-item>
                <el-descriptions-item label="账户状态">
                  <el-tag :type="getStatusType(selectedUser.status)">
                    {{ getStatusText(selectedUser.status) }}
                  </el-tag>
                </el-descriptions-item>
              </el-descriptions>
            </div>
          </el-col>
        </el-row>

        <div class="user-stats-section">
          <h4>用户行为统计</h4>
          <div ref="userActivityChart" style="height: 300px;"></div>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed, nextTick } from 'vue'
import * as echarts from 'echarts'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Document,
  User,
  UserFilled,
  Plus,
  Refresh,
  TrendCharts,
  Search
} from '@element-plus/icons-vue'

// 响应式数据
const dateRange = ref<[Date, Date]>([
  new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
  new Date()
])
const growthPeriod = ref('30days')
const searchKeyword = ref('')
const statusFilter = ref('')
const levelFilter = ref('')
const currentPage = ref(1)
const pageSize = ref(20)
const totalItems = ref(0)
const tableLoading = ref(false)
const userDetailVisible = ref(false)
const selectedUser = ref(null)

// 图表引用
const userGrowthChart = ref<HTMLElement>()
const ageDistributionChart = ref<HTMLElement>()
const regionChart = ref<HTMLElement>()
const activityChart = ref<HTMLElement>()
const behaviorHeatmapChart = ref<HTMLElement>()
const retentionChart = ref<HTMLElement>()
const userActivityChart = ref<HTMLElement>()

// 用户指标数据
const userMetrics = reactive({
  totalUsers: 84756,
  userGrowth: 12.5,
  activeUsers: 23847,
  activeGrowth: 18.3,
  newUsers: 1247,
  newUserGrowth: 25.6,
  retentionRate: 67.8,
  retentionChange: -2.4
})

// 用户数据
const userData = ref([
  {
    id: 1,
    avatar: '/images/avatars/user1.jpg',
    nickname: '张小明',
    phone: '13812345678',
    gender: '男',
    age: 28,
    region: '北京市朝阳区',
    level: 'vip',
    totalSpent: 15680,
    orderCount: 23,
    registerTime: '2023-01-15 10:30:00',
    lastActiveTime: '2024-01-20 14:20:00',
    status: 'active'
  },
  {
    id: 2,
    avatar: '/images/avatars/user2.jpg',
    nickname: '李美女',
    phone: '13987654321',
    gender: '女',
    age: 25,
    region: '上海市浦东新区',
    level: 'svip',
    totalSpent: 28990,
    orderCount: 45,
    registerTime: '2023-03-22 09:15:00',
    lastActiveTime: '2024-01-21 11:45:00',
    status: 'active'
  },
  {
    id: 3,
    avatar: '/images/avatars/user3.jpg',
    nickname: '王大力',
    phone: '13765432109',
    gender: '男',
    age: 35,
    region: '广州市天河区',
    level: 'normal',
    totalSpent: 5230,
    orderCount: 12,
    registerTime: '2023-06-08 16:45:00',
    lastActiveTime: '2024-01-19 20:15:00',
    status: 'active'
  },
  {
    id: 4,
    avatar: '/images/avatars/user4.jpg',
    nickname: '刘小红',
    phone: '13654321098',
    gender: '女',
    age: 22,
    region: '深圳市南山区',
    level: 'vip',
    totalSpent: 12450,
    orderCount: 18,
    registerTime: '2023-08-12 14:20:00',
    lastActiveTime: '2024-01-18 09:30:00',
    status: 'frozen'
  },
  {
    id: 5,
    avatar: '/images/avatars/user5.jpg',
    nickname: '陈大海',
    phone: '13543210987',
    gender: '男',
    age: 42,
    region: '杭州市西湖区',
    level: 'normal',
    totalSpent: 8760,
    orderCount: 15,
    registerTime: '2023-04-18 11:10:00',
    lastActiveTime: '2024-01-17 15:40:00',
    status: 'active'
  },
  {
    id: 6,
    avatar: '/images/avatars/user6.jpg',
    nickname: '赵小花',
    phone: '13432109876',
    gender: '女',
    age: 31,
    region: '成都市锦江区',
    level: 'vip',
    totalSpent: 19870,
    orderCount: 34,
    registerTime: '2023-02-28 13:25:00',
    lastActiveTime: '2024-01-21 16:50:00',
    status: 'active'
  },
  {
    id: 7,
    avatar: '/images/avatars/user7.jpg',
    nickname: '孙小军',
    phone: '13321098765',
    gender: '男',
    age: 29,
    region: '武汉市江汉区',
    level: 'normal',
    totalSpent: 3450,
    orderCount: 8,
    registerTime: '2023-09-05 10:15:00',
    lastActiveTime: '2024-01-16 12:20:00',
    status: 'deleted'
  },
  {
    id: 8,
    avatar: '/images/avatars/user8.jpg',
    nickname: '周美丽',
    phone: '13210987654',
    gender: '女',
    age: 27,
    region: '西安市雁塔区',
    level: 'svip',
    totalSpent: 35260,
    orderCount: 56,
    registerTime: '2023-01-08 15:40:00',
    lastActiveTime: '2024-01-21 18:10:00',
    status: 'active'
  }
])

// 计算属性
const filteredUserData = computed(() => {
  let filtered = userData.value

  if (searchKeyword.value) {
    filtered = filtered.filter(item =>
      item.nickname.includes(searchKeyword.value) ||
      (item.phone && item.phone.includes(searchKeyword.value))
    )
  }

  if (statusFilter.value) {
    filtered = filtered.filter(item => item.status === statusFilter.value)
  }

  if (levelFilter.value) {
    filtered = filtered.filter(item => item.level === levelFilter.value)
  }

  totalItems.value = filtered.length
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filtered.slice(start, end)
})

// 方法
const formatNumber = (num: number) => {
  return num.toLocaleString('zh-CN')
}

const hidePhone = (phone: string) => {
  if (!phone) return '-'
  return phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2')
}

const formatTime = (time: string) => {
  return new Date(time).toLocaleDateString('zh-CN')
}

const getLevelType = (level: string) => {
  const typeMap: Record<string, string> = {
    'normal': 'info',
    'vip': 'warning',
    'svip': 'danger'
  }
  return typeMap[level] || 'info'
}

const getLevelText = (level: string) => {
  const textMap: Record<string, string> = {
    'normal': '普通用户',
    'vip': 'VIP用户',
    'svip': 'SVIP用户'
  }
  return textMap[level] || '未知'
}

const getStatusType = (status: string) => {
  const typeMap: Record<string, string> = {
    'active': 'success',
    'frozen': 'warning',
    'deleted': 'danger'
  }
  return typeMap[status] || 'info'
}

const getStatusText = (status: string) => {
  const textMap: Record<string, string> = {
    'active': '正常',
    'frozen': '已冻结',
    'deleted': '已注销'
  }
  return textMap[status] || '未知'
}

const refreshData = () => {
  console.log('刷新用户数据，日期范围：', dateRange.value)
}

const exportUserReport = () => {
  try {
    // 准备用户指标数据
    const metricsData = [
      ['用户指标报告', '', '', ''],
      ['指标名称', '数值', '单位', '增长率'],
      ['总用户数', userMetrics.totalUsers.toLocaleString(), '人', `+${userMetrics.userGrowth}%`],
      ['活跃用户数', userMetrics.activeUsers.toLocaleString(), '人', `+${userMetrics.activeGrowth}%`],
      ['新增用户数', userMetrics.newUsers.toLocaleString(), '人', `+${userMetrics.newUserGrowth}%`],
      ['用户留存率', userMetrics.retentionRate, '%', `${userMetrics.retentionChange}%`],
      ['', '', '', ''],
      ['用户详细数据', '', '', ''],
      ['用户ID', '昵称', '手机号', '性别', '年龄', '地区', '等级', '消费金额', '订单数', '注册时间', '最后活跃', '状态']
    ]

    // 添加用户详细数据
    userData.value.forEach(user => {
      metricsData.push([
        user.id,
        user.nickname,
        user.phone ? hidePhone(user.phone) : '-',
        user.gender || '未知',
        user.age,
        user.region,
        getLevelText(user.level),
        `¥${user.totalSpent.toLocaleString()}`,
        user.orderCount,
        formatTime(user.registerTime),
        formatTime(user.lastActiveTime),
        getStatusText(user.status)
      ])
    })

    // 添加统计摘要
    const totalSpent = userData.value.reduce((sum, user) => sum + user.totalSpent, 0)
    const avgSpent = totalSpent / userData.value.length
    const totalOrders = userData.value.reduce((sum, user) => sum + user.orderCount, 0)
    const avgOrders = totalOrders / userData.value.length

    metricsData.push(
      ['', '', '', ''],
      ['统计摘要', '', '', ''],
      ['总消费金额', `¥${totalSpent.toLocaleString()}`, '', ''],
      ['平均消费金额', `¥${Math.round(avgSpent).toLocaleString()}`, '', ''],
      ['总订单数', totalOrders.toLocaleString(), '', ''],
      ['平均订单数', Math.round(avgOrders), '', ''],
      ['报告生成时间', new Date().toLocaleString('zh-CN'), '', ''],
      ['数据日期范围', `${dateRange.value[0].toLocaleDateString()} - ${dateRange.value[1].toLocaleDateString()}`, '', '']
    )

    // 添加BOM以支持中文
    const BOM = '\uFEFF'
    const csvContent = BOM + metricsData.map(row =>
      row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')
    ).join('\n')

    // 创建并下载文件
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)
    link.setAttribute('href', url)
    link.setAttribute('download', `用户分析报告_${new Date().toLocaleDateString().replace(/\//g, '-')}.csv`)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)

    ElMessage.success('用户报告导出成功！')
  } catch (error) {
    console.error('导出用户报告失败:', error)
    ElMessage.error('导出用户报告失败，请重试')
  }
}

const handleSearch = () => {
  currentPage.value = 1
}

const handleFilter = () => {
  currentPage.value = 1
}

const handleSizeChange = (size: number) => {
  pageSize.value = size
  currentPage.value = 1
}

const handleCurrentChange = (page: number) => {
  currentPage.value = page
}

const viewUserDetail = (user: any) => {
  selectedUser.value = user
  userDetailVisible.value = true
  nextTick(() => {
    initUserActivityChart()
  })
}

const viewUserOrders = (user: any) => {
  ElMessage.info(`查看 ${user.nickname} 的订单记录`)
}

const toggleUserStatus = async (user: any) => {
  const action = user.status === 'active' ? '冻结' : '解冻'
  try {
    await ElMessageBox.confirm(
      `确定要${action}用户 ${user.nickname} 吗？`,
      '确认操作',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    user.status = user.status === 'active' ? 'frozen' : 'active'
    ElMessage.success(`用户${action}成功`)
  } catch {
    ElMessage.info('已取消操作')
  }
}

// 图表初始化
const initUserGrowthChart = () => {
  if (!userGrowthChart.value) return

  const chart = echarts.init(userGrowthChart.value)
  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'cross'
      }
    },
    legend: {
      data: ['新增用户', '活跃用户', '累计用户']
    },
    xAxis: {
      type: 'category',
      data: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '新增用户',
        type: 'bar',
        data: [1200, 1350, 1180, 1420, 980, 1650, 1480, 1320, 1580, 1720, 1650, 1890],
        itemStyle: {
          color: '#5470c6'
        }
      },
      {
        name: '活跃用户',
        type: 'line',
        data: [8500, 9200, 8800, 9600, 8200, 10200, 9800, 9400, 10100, 10800, 10500, 11200],
        smooth: true,
        itemStyle: {
          color: '#91cc75'
        }
      },
      {
        name: '累计用户',
        type: 'line',
        data: [15000, 18500, 22000, 26500, 31000, 36200, 42000, 48500, 55800, 63500, 71200, 84756],
        smooth: true,
        itemStyle: {
          color: '#fac858'
        }
      }
    ]
  }
  chart.setOption(option)
}

const initAgeDistributionChart = () => {
  if (!ageDistributionChart.value) return

  const chart = echarts.init(ageDistributionChart.value)
  const option = {
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b} : {c} ({d}%)'
    },
    series: [
      {
        name: '年龄分布',
        type: 'pie',
        radius: '60%',
        data: [
          { value: 15642, name: '18-25岁' },
          { value: 28945, name: '26-35岁' },
          { value: 23876, name: '36-45岁' },
          { value: 12456, name: '46-55岁' },
          { value: 3837, name: '55岁以上' }
        ],
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        }
      }
    ]
  }
  chart.setOption(option)
}

const initRegionChart = () => {
  if (!regionChart.value) return

  const chart = echarts.init(regionChart.value)
  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    xAxis: {
      type: 'value'
    },
    yAxis: {
      type: 'category',
      data: ['北京', '上海', '广州', '深圳', '杭州', '成都', '武汉', '西安', '南京', '苏州']
    },
    series: [
      {
        type: 'bar',
        data: [12456, 10832, 9876, 8945, 7234, 6789, 5432, 4876, 4321, 3765],
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
            { offset: 0, color: '#83bff6' },
            { offset: 0.5, color: '#188df0' },
            { offset: 1, color: '#188df0' }
          ])
        }
      }
    ]
  }
  chart.setOption(option)
}

const initActivityChart = () => {
  if (!activityChart.value) return

  const chart = echarts.init(activityChart.value)
  const option = {
    tooltip: {
      trigger: 'item'
    },
    series: [
      {
        type: 'pie',
        radius: ['40%', '70%'],
        avoidLabelOverlap: false,
        label: {
          show: false,
          position: 'center'
        },
        emphasis: {
          label: {
            show: true,
            fontSize: '20',
            fontWeight: 'bold'
          }
        },
        labelLine: {
          show: false
        },
        data: [
          { value: 35643, name: '高活跃用户' },
          { value: 28956, name: '中活跃用户' },
          { value: 20157, name: '低活跃用户' }
        ]
      }
    ]
  }
  chart.setOption(option)
}

const initBehaviorHeatmapChart = () => {
  if (!behaviorHeatmapChart.value) return

  const chart = echarts.init(behaviorHeatmapChart.value)

  const hours = ['12a', '1a', '2a', '3a', '4a', '5a', '6a', '7a', '8a', '9a', '10a', '11a',
                 '12p', '1p', '2p', '3p', '4p', '5p', '6p', '7p', '8p', '9p', '10p', '11p']
  const days = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']

  const data = []
  for (let i = 0; i < 7; i++) {
    for (let j = 0; j < 24; j++) {
      data.push([j, i, Math.floor(Math.random() * 100)])
    }
  }

  const option = {
    tooltip: {
      position: 'top'
    },
    grid: {
      height: '50%',
      top: '10%'
    },
    xAxis: {
      type: 'category',
      data: hours,
      splitArea: {
        show: true
      }
    },
    yAxis: {
      type: 'category',
      data: days,
      splitArea: {
        show: true
      }
    },
    visualMap: {
      min: 0,
      max: 100,
      calculable: true,
      orient: 'horizontal',
      left: 'center',
      bottom: '15%'
    },
    series: [
      {
        name: '用户活跃度',
        type: 'heatmap',
        data: data,
        label: {
          show: false
        },
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        }
      }
    ]
  }
  chart.setOption(option)
}

const initRetentionChart = () => {
  if (!retentionChart.value) return

  const chart = echarts.init(retentionChart.value)
  const option = {
    tooltip: {
      trigger: 'axis'
    },
    xAxis: {
      type: 'category',
      data: ['第1天', '第3天', '第7天', '第14天', '第30天']
    },
    yAxis: {
      type: 'value',
      axisLabel: {
        formatter: '{value}%'
      }
    },
    series: [
      {
        name: '留存率',
        type: 'line',
        data: [100, 85, 67, 54, 42],
        smooth: true,
        itemStyle: {
          color: '#ee6666'
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(238, 102, 102, 0.3)' },
            { offset: 1, color: 'rgba(238, 102, 102, 0.1)' }
          ])
        }
      }
    ]
  }
  chart.setOption(option)
}

const initUserActivityChart = () => {
  if (!userActivityChart.value) return

  const chart = echarts.init(userActivityChart.value)
  const option = {
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['页面浏览', '商品查看', '下单次数']
    },
    xAxis: {
      type: 'category',
      data: ['1月', '2月', '3月', '4月', '5月', '6月']
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '页面浏览',
        type: 'bar',
        data: [45, 52, 38, 67, 43, 58]
      },
      {
        name: '商品查看',
        type: 'bar',
        data: [23, 28, 20, 34, 22, 31]
      },
      {
        name: '下单次数',
        type: 'line',
        data: [3, 4, 2, 6, 3, 5]
      }
    ]
  }
  chart.setOption(option)
}

const updateGrowthChart = () => {
  console.log('更新用户增长图：', growthPeriod.value)
  initUserGrowthChart()
}

// 生命周期
onMounted(() => {
  nextTick(() => {
    initUserGrowthChart()
    initAgeDistributionChart()
    initRegionChart()
    initActivityChart()
    initBehaviorHeatmapChart()
    initRetentionChart()
  })
})
</script>

<style scoped lang="scss">
.user-analysis {
  padding: 20px;
  background-color: #f5f5f5;
  min-height: 100vh;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;

  h2 {
    margin: 0;
    color: #303133;
  }

  .header-actions {
    display: flex;
    gap: 10px;
    align-items: center;
  }
}

.metrics-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 20px;
  margin-bottom: 20px;
}

.metric-card {
  .metric-content {
    display: flex;
    align-items: center;
    padding: 10px;

    .metric-icon {
      width: 60px;
      height: 60px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-right: 15px;
      font-size: 24px;
      color: white;

      &.total-users {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      }

      &.active-users {
        background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
      }

      &.new-users {
        background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
      }

      &.retention-rate {
        background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
      }
    }

    .metric-info {
      flex: 1;

      .metric-value {
        font-size: 28px;
        font-weight: bold;
        color: #303133;
        line-height: 1.2;
      }

      .metric-label {
        color: #909399;
        font-size: 14px;
        margin: 5px 0;
      }

      .metric-change {
        display: flex;
        align-items: center;
        font-size: 12px;
        font-weight: 500;

        &.positive {
          color: #67C23A;
        }

        &.negative {
          color: #F56C6C;
        }

        .el-icon {
          margin-right: 4px;
        }
      }
    }
  }
}

.charts-section {
  margin-bottom: 20px;
}

.chart-card {
  .chart-header {
    display: flex;
    justify-content: space-between;
    align-items: center;

    h3 {
      margin: 0;
      color: #303133;
    }
  }

  .chart-container {
    height: 400px;
  }

  .chart-container-small {
    height: 300px;
  }

  .chart-container-medium {
    height: 350px;
  }
}

.table-card {
  .table-header {
    display: flex;
    justify-content: space-between;
    align-items: center;

    h3 {
      margin: 0;
      color: #303133;
    }

    .table-actions {
      display: flex;
      gap: 10px;
      align-items: center;
    }
  }
}

.pagination-wrapper {
  margin-top: 20px;
  display: flex;
  justify-content: center;
}

.user-detail {
  .user-avatar-section {
    text-align: center;

    h3 {
      margin: 15px 0 10px 0;
      color: #303133;
    }
  }

  .user-info-section {
    margin-top: 20px;
  }

  .user-stats-section {
    margin-top: 30px;

    h4 {
      color: #303133;
      margin-bottom: 15px;
    }
  }
}

:deep(.el-card__body) {
  padding: 20px;
}

:deep(.el-table) {
  .el-table__header {
    th {
      background-color: #fafafa;
      color: #303133;
      font-weight: 600;
    }
  }
}

:deep(.el-descriptions__body) {
  .el-descriptions__table {
    .el-descriptions__cell {
      padding: 8px 15px;
    }
  }
}
</style>