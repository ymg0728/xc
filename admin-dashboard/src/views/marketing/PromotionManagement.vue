<template>
  <div class="promotion-management">
    <div class="page-header">
      <h1>促销管理</h1>
      <p>管理所有促销活动，包括活动状态、效果跟踪和数据分析</p>
    </div>

    <el-card v-loading="loading">
      <div class="toolbar">
        <el-row :gutter="20">
          <el-col :span="6">
            <el-select v-model="filterStatus" placeholder="活动状态" style="width: 100%;">
              <el-option label="全部" value="all" />
              <el-option label="进行中" value="active" />
              <el-option label="待开始" value="pending" />
              <el-option label="已结束" value="ended" />
              <el-option label="已暂停" value="paused" />
            </el-select>
          </el-col>
          <el-col :span="6">
            <el-select v-model="filterType" placeholder="活动类型" style="width: 100%;">
              <el-option label="全部" value="all" />
              <el-option label="满减优惠" value="discount" />
              <el-option label="折扣销售" value="sale" />
              <el-option label="积分倍增" value="points" />
              <el-option label="抽奖活动" value="lottery" />
            </el-select>
          </el-col>
          <el-col :span="6">
            <el-input v-model="searchKeyword" placeholder="搜索活动名称" clearable />
          </el-col>
          <el-col :span="6">
            <el-button type="primary" @click="handleSearch">搜索</el-button>
            <el-button type="success" @click="handleCreate">新建活动</el-button>
          </el-col>
        </el-row>
      </div>

      <div class="summary-cards">
        <el-row :gutter="20">
          <el-col :span="6" v-for="summary in summaryData" :key="summary.title">
            <el-card class="summary-card">
              <div class="summary-content">
                <div class="summary-icon" :style="{ color: summary.color }">
                  <i :class="summary.icon"></i>
                </div>
                <div class="summary-info">
                  <h3>{{ summary.value }}</h3>
                  <p>{{ summary.title }}</p>
                </div>
              </div>
            </el-card>
          </el-col>
        </el-row>
      </div>

      <el-table :data="promotionList" style="width: 100%" stripe>
        <el-table-column prop="id" label="活动ID" width="100" />
        <el-table-column prop="name" label="活动名称" width="200" />
        <el-table-column prop="type" label="活动类型" width="120">
          <template #default="{ row }">
            <el-tag :type="getTypeColor(row.type)">{{ getTypeText(row.type) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="discount" label="优惠力度" width="120">
          <template #default="{ row }">
            <span style="color: #E6A23C; font-weight: bold;">{{ row.discount }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="participantCount" label="参与人数" width="120">
          <template #default="{ row }">
            <span style="color: #67C23A;">{{ row.participantCount }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="revenue" label="带来收入" width="120">
          <template #default="{ row }">
            <span style="color: #409EFF; font-weight: bold;">￥{{ row.revenue }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="timeRange" label="活动时间" width="200" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusColor(row.status)">{{ getStatusText(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="250">
          <template #default="{ row }">
            <el-button type="primary" size="small" @click="handleView(row)">查看</el-button>
            <el-button type="warning" size="small" @click="handleEdit(row)" v-if="row.status !== 'ended'">编辑</el-button>
            <el-button type="success" size="small" @click="handleStart(row)" v-if="row.status === 'pending'">启动</el-button>
            <el-button type="info" size="small" @click="handlePause(row)" v-if="row.status === 'active'">暂停</el-button>
            <el-button type="danger" size="small" @click="handleEnd(row)" v-if="row.status === 'active'">结束</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="total"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>

      <div class="development-notice">
        <el-alert
          title="功能开发中..."
          type="info"
          description="促销管理功能正在开发中，当前显示为模拟数据"
          show-icon
          :closable="false"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useRouter } from 'vue-router'

const router = useRouter()
const loading = ref(false)
const promotionList = ref([])
const filterStatus = ref('all')
const filterType = ref('all')
const searchKeyword = ref('')
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

const summaryData = ref([
  {
    title: '进行中活动',
    value: '12',
    icon: 'el-icon-trophy',
    color: '#67C23A'
  },
  {
    title: '总参与人数',
    value: '8,456',
    icon: 'el-icon-user',
    color: '#409EFF'
  },
  {
    title: '本月收入',
    value: '￥186,230',
    icon: 'el-icon-money',
    color: '#E6A23C'
  },
  {
    title: '转化率',
    value: '12.5%',
    icon: 'el-icon-pie-chart',
    color: '#F56C6C'
  }
])

const loadPromotionList = async () => {
  loading.value = true
  try {
    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 500))
    promotionList.value = [
      {
        id: 'P001',
        name: '双11狂欢活动',
        type: 'discount',
        discount: '满300减50',
        participantCount: 2345,
        revenue: '89,560',
        timeRange: '2023-11-01 至 2023-11-12',
        status: 'active'
      },
      {
        id: 'P002',
        name: '新用户首单特惠',
        type: 'sale',
        discount: '8折',
        participantCount: 856,
        revenue: '15,680',
        timeRange: '2023-09-01 至 2023-12-31',
        status: 'active'
      },
      {
        id: 'P003',
        name: '会员积分倍增',
        type: 'points',
        discount: '2倍积分',
        participantCount: 1234,
        revenue: '45,230',
        timeRange: '2023-09-15 至 2023-09-30',
        status: 'ended'
      },
      {
        id: 'P004',
        name: '中秋抽奖大转盘',
        type: 'lottery',
        discount: '大奖888元',
        participantCount: 5678,
        revenue: '32,150',
        timeRange: '2023-09-10 至 2023-09-15',
        status: 'ended'
      },
      {
        id: 'P005',
        name: '国庆节特惠',
        type: 'discount',
        discount: '满200减30',
        participantCount: 0,
        revenue: '0',
        timeRange: '2023-10-01 至 2023-10-07',
        status: 'pending'
      }
    ]
    total.value = 5
  } finally {
    loading.value = false
  }
}

const getTypeColor = (type) => {
  const colorMap = {
    discount: 'primary',
    sale: 'success',
    points: 'warning',
    lottery: 'danger'
  }
  return colorMap[type] || 'info'
}

const getTypeText = (type) => {
  const textMap = {
    discount: '满减优惠',
    sale: '折扣销售',
    points: '积分倍增',
    lottery: '抽奖活动'
  }
  return textMap[type] || '未知'
}

const getStatusColor = (status) => {
  const colorMap = {
    active: 'success',
    pending: 'warning',
    ended: 'info',
    paused: 'danger'
  }
  return colorMap[status] || 'info'
}

const getStatusText = (status) => {
  const textMap = {
    active: '进行中',
    pending: '待开始',
    ended: '已结束',
    paused: '已暂停'
  }
  return textMap[status] || '未知'
}

const handleSearch = () => {
  ElMessage.success('搜索功能开发中...')
  loadPromotionList()
}

const handleCreate = () => {
  router.push('/marketing/create-campaign')
}

const handleView = (row) => {
  ElMessage.info(`查看活动 ${row.name} 详情功能开发中...`)
}

const handleEdit = (row) => {
  ElMessage.info(`编辑活动 ${row.name} 功能开发中...`)
}

const handleStart = async (row) => {
  try {
    await ElMessageBox.confirm(`确定启动活动 ${row.name} 吗？`, '确认启动', {
      type: 'warning'
    })
    ElMessage.success('活动启动功能开发中...')
  } catch {
    // 用户取消
  }
}

const handlePause = async (row) => {
  try {
    await ElMessageBox.confirm(`确定暂停活动 ${row.name} 吗？`, '确认暂停', {
      type: 'warning'
    })
    ElMessage.success('活动暂停功能开发中...')
  } catch {
    // 用户取消
  }
}

const handleEnd = async (row) => {
  try {
    await ElMessageBox.confirm(`确定结束活动 ${row.name} 吗？结束后不可恢复。`, '确认结束', {
      type: 'warning'
    })
    ElMessage.success('活动结束功能开发中...')
  } catch {
    // 用户取消
  }
}

const handleSizeChange = (val) => {
  pageSize.value = val
  loadPromotionList()
}

const handleCurrentChange = (val) => {
  currentPage.value = val
  loadPromotionList()
}

onMounted(() => {
  loadPromotionList()
})
</script>

<style scoped>
.promotion-management {
  padding: 20px;
}

.page-header {
  margin-bottom: 20px;
}

.page-header h1 {
  margin: 0 0 8px 0;
  color: #303133;
  font-size: 28px;
}

.page-header p {
  margin: 0;
  color: #606266;
  font-size: 14px;
}

.toolbar {
  margin-bottom: 20px;
}

.summary-cards {
  margin-bottom: 20px;
}

.summary-card {
  border-radius: 8px;
}

.summary-content {
  display: flex;
  align-items: center;
}

.summary-icon {
  font-size: 32px;
  margin-right: 15px;
}

.summary-info h3 {
  margin: 0 0 5px 0;
  font-size: 20px;
  color: #303133;
}

.summary-info p {
  margin: 0;
  color: #606266;
  font-size: 14px;
}

.pagination {
  margin-top: 20px;
  text-align: center;
}

.development-notice {
  margin-top: 20px;
}
</style>