<template>
  <div class="member-levels">
    <div class="page-header">
      <h1>会员等级</h1>
      <p>管理会员等级体系，设置不同等级的权益和升级条件</p>
    </div>

    <el-card v-loading="loading">
      <div class="toolbar">
        <el-button type="primary" @click="handleAddLevel">新增等级</el-button>
        <el-button type="success" @click="handleRefresh">刷新数据</el-button>
        <el-button type="info" @click="handlePreview">预览效果</el-button>
      </div>

      <div class="levels-overview">
        <el-row :gutter="20">
          <el-col :span="6" v-for="level in memberLevels" :key="level.id">
            <el-card class="level-card" :class="{ 'premium-level': level.isPremium }">
              <div class="level-header">
                <div class="level-icon" :style="{ backgroundColor: level.color }">
                  <i :class="level.icon"></i>
                </div>
                <div class="level-info">
                  <h3>{{ level.name }}</h3>
                  <p>{{ level.description }}</p>
                </div>
              </div>
              
              <div class="level-requirements">
                <h4>升级条件</h4>
                <ul>
                  <li v-for="requirement in level.requirements" :key="requirement">
                    {{ requirement }}
                  </li>
                </ul>
              </div>
              
              <div class="level-benefits">
                <h4>会员权益</h4>
                <ul>
                  <li v-for="benefit in level.benefits" :key="benefit">
                    {{ benefit }}
                  </li>
                </ul>
              </div>
              
              <div class="level-stats">
                <div class="stat">
                  <span class="label">当前人数</span>
                  <span class="value">{{ level.memberCount }}</span>
                </div>
                <div class="stat">
                  <span class="label">月增长</span>
                  <span class="value" :class="{ 'positive': level.growth > 0, 'negative': level.growth < 0 }">
                    {{ level.growth > 0 ? '+' : '' }}{{ level.growth }}%
                  </span>
                </div>
              </div>
              
              <div class="level-actions">
                <el-button type="primary" size="small" @click="handleEdit(level)">编辑</el-button>
                <el-button type="warning" size="small" @click="handleSettings(level)">设置</el-button>
                <el-button type="danger" size="small" @click="handleDelete(level)" v-if="!level.isDefault">删除</el-button>
              </div>
            </el-card>
          </el-col>
        </el-row>
      </div>

      <div class="detailed-table">
        <h3>等级详细信息</h3>
        <el-table :data="memberLevels" style="width: 100%" stripe>
          <el-table-column prop="name" label="等级名称" width="120">
            <template #default="{ row }">
              <div style="display: flex; align-items: center;">
                <div class="mini-icon" :style="{ backgroundColor: row.color }"></div>
                <span style="margin-left: 8px;">{{ row.name }}</span>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="order" label="等级顺序" width="100" />
          <el-table-column prop="memberCount" label="会员数量" width="120" />
          <el-table-column prop="discountRate" label="折扣率" width="100">
            <template #default="{ row }">
              <span style="color: #E6A23C; font-weight: bold;">{{ row.discountRate }}%</span>
            </template>
          </el-table-column>
          <el-table-column prop="pointsMultiplier" label="积分倍率" width="100">
            <template #default="{ row }">
              <span style="color: #67C23A; font-weight: bold;">{{ row.pointsMultiplier }}x</span>
            </template>
          </el-table-column>
          <el-table-column prop="status" label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="row.status === 'active' ? 'success' : 'danger'">
                {{ row.status === 'active' ? '启用' : '禁用' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="createTime" label="创建时间" width="160" />
          <el-table-column label="操作" width="200">
            <template #default="{ row }">
              <el-button type="primary" size="small" @click="handleEdit(row)">编辑</el-button>
              <el-button type="info" size="small" @click="handleViewMembers(row)">查看会员</el-button>
              <el-button type="success" size="small" @click="handleUpgrade(row)">批量升级</el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div class="development-notice">
        <el-alert
          title="功能开发中..."
          type="info"
          description="会员等级管理功能正在开发中，当前显示为模拟数据"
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

const loading = ref(false)
const memberLevels = ref([])

const loadMemberLevels = async () => {
  loading.value = true
  try {
    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 500))
    memberLevels.value = [
      {
        id: 1,
        name: '普通会员',
        description: '基础会员等级',
        order: 1,
        color: '#909399',
        icon: 'el-icon-user',
        memberCount: 12456,
        growth: 5.2,
        discountRate: 95,
        pointsMultiplier: 1,
        status: 'active',
        isDefault: true,
        isPremium: false,
        requirements: ['注册成为会员'],
        benefits: ['基础积分返还', '生日特惠'],
        createTime: '2023-09-01 10:00:00'
      },
      {
        id: 2,
        name: '青铜会员',
        description: '初级会员等级',
        order: 2,
        color: '#CD7F32',
        icon: 'el-icon-medal',
        memberCount: 3456,
        growth: 12.8,
        discountRate: 90,
        pointsMultiplier: 1.2,
        status: 'active',
        isDefault: false,
        isPremium: false,
        requirements: ['累计消费满500元', '月活跃天数≥5天'],
        benefits: ['销购价优惠', '优先客服', '积分加倍'],
        createTime: '2023-09-01 10:00:00'
      },
      {
        id: 3,
        name: '白银会员',
        description: '中级会员等级',
        order: 3,
        color: '#C0C0C0',
        icon: 'el-icon-trophy',
        memberCount: 1234,
        growth: 8.5,
        discountRate: 85,
        pointsMultiplier: 1.5,
        status: 'active',
        isDefault: false,
        isPremium: false,
        requirements: ['累计消费满2000元', '月活跃天数≦10天'],
        benefits: ['优惠幅度更大', '免运费权益', '专属客服'],
        createTime: '2023-09-01 10:00:00'
      },
      {
        id: 4,
        name: '黄金会员',
        description: '高级会员等级',
        order: 4,
        color: '#FFD700',
        icon: 'el-icon-star-on',
        memberCount: 456,
        growth: 15.3,
        discountRate: 80,
        pointsMultiplier: 2,
        status: 'active',
        isDefault: false,
        isPremium: true,
        requirements: ['累计消费满5000元', '月活跃天数≦15天'],
        benefits: ['无限免运费', '生日特大优惠', 'VIP专线客服'],
        createTime: '2023-09-01 10:00:00'
      }
    ]
  } finally {
    loading.value = false
  }
}

const handleAddLevel = () => {
  ElMessage.info('新增会员等级功能开发中...')
}

const handleRefresh = () => {
  loadMemberLevels()
}

const handlePreview = () => {
  ElMessage.info('预览效果功能开发中...')
}

const handleEdit = (level) => {
  ElMessage.info(`编辑会员等级 ${level.name} 功能开发中...`)
}

const handleSettings = (level) => {
  ElMessage.info(`设置会员等级 ${level.name} 功能开发中...`)
}

const handleDelete = async (level) => {
  try {
    await ElMessageBox.confirm(`确定删除会员等级 ${level.name} 吗？该操作不可撤销。`, '确认删除', {
      type: 'warning'
    })
    ElMessage.success('删除会员等级功能开发中...')
  } catch {
    // 用户取消
  }
}

const handleViewMembers = (level) => {
  ElMessage.info(`查看 ${level.name} 会员列表功能开发中...`)
}

const handleUpgrade = (level) => {
  ElMessage.info(`批量升级到 ${level.name} 功能开发中...`)
}

onMounted(() => {
  loadMemberLevels()
})
</script>

<style scoped>
.member-levels {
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

.toolbar .el-button {
  margin-right: 10px;
}

.levels-overview {
  margin-bottom: 30px;
}

.level-card {
  margin-bottom: 20px;
  border-radius: 12px;
  transition: all 0.3s ease;
}

.level-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
}

.premium-level {
  border: 2px solid #FFD700;
  background: linear-gradient(135deg, #FFF9E6 0%, #FFFBF0 100%);
}

.level-header {
  display: flex;
  align-items: center;
  margin-bottom: 15px;
}

.level-icon {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 24px;
  margin-right: 15px;
}

.level-info h3 {
  margin: 0 0 5px 0;
  color: #303133;
  font-size: 18px;
}

.level-info p {
  margin: 0;
  color: #606266;
  font-size: 14px;
}

.level-requirements,
.level-benefits {
  margin-bottom: 15px;
}

.level-requirements h4,
.level-benefits h4 {
  margin: 0 0 8px 0;
  color: #303133;
  font-size: 14px;
  font-weight: bold;
}

.level-requirements ul,
.level-benefits ul {
  margin: 0;
  padding-left: 16px;
  color: #606266;
  font-size: 12px;
}

.level-requirements li,
.level-benefits li {
  margin-bottom: 4px;
}

.level-stats {
  display: flex;
  justify-content: space-between;
  margin-bottom: 15px;
  padding: 10px;
  background-color: #f5f7fa;
  border-radius: 6px;
}

.stat {
  text-align: center;
}

.stat .label {
  display: block;
  color: #909399;
  font-size: 12px;
  margin-bottom: 4px;
}

.stat .value {
  display: block;
  color: #303133;
  font-size: 16px;
  font-weight: bold;
}

.stat .value.positive {
  color: #67C23A;
}

.stat .value.negative {
  color: #F56C6C;
}

.level-actions {
  text-align: center;
}

.level-actions .el-button {
  margin: 0 5px;
}

.detailed-table {
  margin-top: 30px;
}

.detailed-table h3 {
  margin: 0 0 15px 0;
  color: #303133;
  font-size: 20px;
}

.mini-icon {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  display: inline-block;
}

.development-notice {
  margin-top: 20px;
}
</style>