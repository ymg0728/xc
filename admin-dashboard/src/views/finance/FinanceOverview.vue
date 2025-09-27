<template>
  <div class="finance-overview">
    <div class="page-header">
      <h1>财务概览</h1>
      <p>查看整体财务状况，包括收入、支出、利润等核心指标</p>
    </div>

    <div class="overview-cards">
      <el-row :gutter="20">
        <el-col :span="6" v-for="card in overviewCards" :key="card.title">
          <el-card class="overview-card" shadow="hover">
            <div class="card-content">
              <div class="card-icon" :style="{ backgroundColor: card.color }">
                <i :class="card.icon"></i>
              </div>
              <div class="card-info">
                <h3>{{ card.value }}</h3>
                <p>{{ card.title }}</p>
                <span :class="['trend', card.trend > 0 ? 'up' : 'down']">
                  {{ card.trend > 0 ? '↑' : '↓' }} {{ Math.abs(card.trend) }}%
                </span>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <el-card v-loading="loading" class="chart-card">
      <template #header>
        <div class="card-header">
          <span>财务趋势图</span>
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            @change="handleDateChange"
          />
        </div>
      </template>
      
      <div class="chart-container">
        <p class="chart-placeholder">财务趋势图表将在此处显示</p>
      </div>
    </el-card>

    <el-row :gutter="20" style="margin-top: 20px;">
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>最近交易</span>
          </template>
          <el-table :data="recentTransactions" style="width: 100%" size="small">
            <el-table-column prop="id" label="交易ID" width="80" />
            <el-table-column prop="type" label="类型" width="80">
              <template #default="{ row }">
                <el-tag :type="row.type === 'income' ? 'success' : 'danger'" size="small">
                  {{ row.type === 'income' ? '收入' : '支出' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="amount" label="金额" />
            <el-table-column prop="time" label="时间" />
          </el-table>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>分类统计</span>
          </template>
          <div class="category-stats">
            <div v-for="category in categoryStats" :key="category.name" class="category-item">
              <div class="category-info">
                <span class="category-name">{{ category.name }}</span>
                <span class="category-amount">{{ category.amount }}</span>
              </div>
              <div class="category-progress">
                <el-progress :percentage="category.percentage" :color="category.color" :show-text="false" />
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <div class="development-notice">
      <el-alert
        title="功能开发中..."
        type="info"
        description="财务概览功能正在开发中，当前显示为模拟数据和占位图表"
        show-icon
        :closable="false"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const loading = ref(false)
const dateRange = ref([])

const overviewCards = ref([
  {
    title: '今日收入',
    value: '￥128,456',
    icon: 'el-icon-money',
    color: '#67C23A',
    trend: 12.5
  },
  {
    title: '今日支出',
    value: '￥32,890',
    icon: 'el-icon-shopping-cart-full',
    color: '#F56C6C',
    trend: -3.2
  },
  {
    title: '本月利润',
    value: '￥856,234',
    icon: 'el-icon-pie-chart',
    color: '#409EFF',
    trend: 8.9
  },
  {
    title: '总资产',
    value: '￥12,567,890',
    icon: 'el-icon-wallet',
    color: '#E6A23C',
    trend: 15.6
  }
])

const recentTransactions = ref([
  { id: 'T001', type: 'income', amount: '￥1,250', time: '14:30' },
  { id: 'T002', type: 'expense', amount: '￥680', time: '13:45' },
  { id: 'T003', type: 'income', amount: '￥2,100', time: '12:20' },
  { id: 'T004', type: 'expense', amount: '￥350', time: '11:15' },
  { id: 'T005', type: 'income', amount: '￥890', time: '10:30' }
])

const categoryStats = ref([
  { name: '商品销售', amount: '￥456,789', percentage: 65, color: '#409EFF' },
  { name: '会员服务', amount: '￥123,456', percentage: 35, color: '#67C23A' },
  { name: '广告收入', amount: '￥78,901', percentage: 22, color: '#E6A23C' },
  { name: '其他收入', amount: '￥34,567', percentage: 12, color: '#909399' }
])

const loadFinanceData = async () => {
  loading.value = true
  try {
    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 800))
    // 数据已在上方初始化
  } finally {
    loading.value = false
  }
}

const handleDateChange = (dates) => {
  console.log('日期范围变更:', dates)
  // 模拟重新加载数据
  loadFinanceData()
}

onMounted(() => {
  loadFinanceData()
})
</script>

<style scoped>
.finance-overview {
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

.overview-cards {
  margin-bottom: 20px;
}

.overview-card {
  border-radius: 8px;
}

.card-content {
  display: flex;
  align-items: center;
}

.card-icon {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 15px;
  color: white;
  font-size: 24px;
}

.card-info h3 {
  margin: 0 0 5px 0;
  font-size: 24px;
  color: #303133;
}

.card-info p {
  margin: 0 0 5px 0;
  color: #606266;
  font-size: 14px;
}

.trend {
  font-size: 12px;
  font-weight: bold;
}

.trend.up {
  color: #67C23A;
}

.trend.down {
  color: #F56C6C;
}

.chart-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.chart-container {
  height: 300px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #f5f7fa;
  border-radius: 8px;
}

.chart-placeholder {
  color: #909399;
  font-size: 16px;
}

.category-stats {
  padding: 10px 0;
}

.category-item {
  margin-bottom: 15px;
}

.category-info {
  display: flex;
  justify-content: space-between;
  margin-bottom: 5px;
}

.category-name {
  color: #606266;
  font-size: 14px;
}

.category-amount {
  color: #303133;
  font-weight: bold;
}

.category-progress {
  margin-top: 5px;
}

.development-notice {
  margin-top: 20px;
}
</style>