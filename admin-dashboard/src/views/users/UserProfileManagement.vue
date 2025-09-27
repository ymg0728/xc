<template>
  <div class="user-profile-management">
    <div class="page-header">
      <h2>用户资料管理</h2>
      <p>管理用户个人资料信息和档案数据</p>
    </div>

    <!-- 搜索和筛选 -->
    <div class="search-section">
      <el-row :gutter="20">
        <el-col :span="6">
          <el-input
            v-model="searchParams.keyword"
            placeholder="搜索用户姓名、手机号、邮箱"
            clearable
            @input="handleSearch"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </el-col>
        <el-col :span="4">
          <el-select
            v-model="searchParams.verificationStatus"
            placeholder="认证状态"
            clearable
            @change="handleSearch"
          >
            <el-option label="已认证" value="verified" />
            <el-option label="未认证" value="unverified" />
            <el-option label="认证中" value="pending" />
          </el-select>
        </el-col>
        <el-col :span="4">
          <el-select
            v-model="searchParams.completeness"
            placeholder="资料完整度"
            clearable
            @change="handleSearch"
          >
            <el-option label="完整" value="complete" />
            <el-option label="不完整" value="incomplete" />
          </el-select>
        </el-col>
        <el-col :span="6">
          <el-date-picker
            v-model="searchParams.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            @change="handleSearch"
          />
        </el-col>
        <el-col :span="4">
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-col>
      </el-row>
    </div>

    <!-- 统计卡片 -->
    <div class="stats-cards">
      <el-row :gutter="20">
        <el-col :span="6">
          <el-card class="stat-card">
            <div class="stat-content">
              <div class="stat-number">{{ stats.totalUsers }}</div>
              <div class="stat-label">总用户数</div>
            </div>
            <div class="stat-icon">
              <el-icon size="40" color="#409EFF"><User /></el-icon>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stat-card">
            <div class="stat-content">
              <div class="stat-number">{{ stats.verifiedUsers }}</div>
              <div class="stat-label">已认证用户</div>
            </div>
            <div class="stat-icon">
              <el-icon size="40" color="#67C23A"><CircleCheck /></el-icon>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stat-card">
            <div class="stat-content">
              <div class="stat-number">{{ stats.completeProfiles }}</div>
              <div class="stat-label">完整资料</div>
            </div>
            <div class="stat-icon">
              <el-icon size="40" color="#E6A23C"><Document /></el-icon>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stat-card">
            <div class="stat-content">
              <div class="stat-number">{{ stats.activeUsers }}</div>
              <div class="stat-label">活跃用户</div>
            </div>
            <div class="stat-icon">
              <el-icon size="40" color="#F56C6C"><TrendCharts /></el-icon>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 用户资料表格 -->
    <el-card class="table-card">
      <div class="table-header">
        <h3>用户资料列表</h3>
        <div class="table-actions">
          <el-button type="primary" @click="exportData">导出数据</el-button>
          <el-button @click="batchOperation">批量操作</el-button>
        </div>
      </div>

      <el-table
        :data="userProfiles"
        v-loading="loading"
        stripe
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="avatar" label="头像" width="80">
          <template #default="{ row }">
            <el-avatar :src="row.avatar" size="small">
              {{ row.nickname?.charAt(0) }}
            </el-avatar>
          </template>
        </el-table-column>
        <el-table-column prop="nickname" label="昵称" width="120" />
        <el-table-column prop="realName" label="真实姓名" width="120" />
        <el-table-column prop="phone" label="手机号" width="130" />
        <el-table-column prop="email" label="邮箱" width="200" />
        <el-table-column prop="gender" label="性别" width="80">
          <template #default="{ row }">
            <el-tag size="small" :type="row.gender === '男' ? 'primary' : 'success'">
              {{ row.gender || '未填写' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="birthday" label="生日" width="120" />
        <el-table-column prop="region" label="地区" width="150" />
        <el-table-column prop="verificationStatus" label="认证状态" width="100">
          <template #default="{ row }">
            <el-tag
              size="small"
              :type="getVerificationStatusType(row.verificationStatus)"
            >
              {{ getVerificationStatusText(row.verificationStatus) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="completeness" label="完整度" width="100">
          <template #default="{ row }">
            <el-progress :percentage="row.completeness" :width="60" />
          </template>
        </el-table-column>
        <el-table-column prop="lastLoginTime" label="最后登录" width="150">
          <template #default="{ row }">
            {{ formatTime(row.lastLoginTime) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button size="small" @click="viewProfile(row)">查看</el-button>
            <el-button size="small" type="primary" @click="editProfile(row)">编辑</el-button>
            <el-button size="small" type="warning" @click="verifyProfile(row)">认证</el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="pagination.currentPage"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="pagination.total"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 查看资料详情弹窗 -->
    <el-dialog v-model="profileDialogVisible" title="用户资料详情" width="800px">
      <el-descriptions :column="2" border v-if="selectedProfile">
        <el-descriptions-item label="头像">
          <el-avatar :src="selectedProfile.avatar" size="large">
            {{ selectedProfile.nickname?.charAt(0) }}
          </el-avatar>
        </el-descriptions-item>
        <el-descriptions-item label="昵称">{{ selectedProfile.nickname }}</el-descriptions-item>
        <el-descriptions-item label="真实姓名">{{ selectedProfile.realName }}</el-descriptions-item>
        <el-descriptions-item label="性别">{{ selectedProfile.gender || '未填写' }}</el-descriptions-item>
        <el-descriptions-item label="生日">{{ selectedProfile.birthday || '未填写' }}</el-descriptions-item>
        <el-descriptions-item label="手机号">{{ selectedProfile.phone }}</el-descriptions-item>
        <el-descriptions-item label="邮箱">{{ selectedProfile.email || '未填写' }}</el-descriptions-item>
        <el-descriptions-item label="地区">{{ selectedProfile.region || '未填写' }}</el-descriptions-item>
        <el-descriptions-item label="职业">{{ selectedProfile.occupation || '未填写' }}</el-descriptions-item>
        <el-descriptions-item label="兴趣爱好">{{ selectedProfile.interests || '未填写' }}</el-descriptions-item>
        <el-descriptions-item label="个人简介" :span="2">
          {{ selectedProfile.bio || '未填写' }}
        </el-descriptions-item>
        <el-descriptions-item label="认证状态">
          <el-tag :type="getVerificationStatusType(selectedProfile.verificationStatus)">
            {{ getVerificationStatusText(selectedProfile.verificationStatus) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="资料完整度">
          <el-progress :percentage="selectedProfile.completeness" />
        </el-descriptions-item>
        <el-descriptions-item label="注册时间">{{ formatTime(selectedProfile.registerTime) }}</el-descriptions-item>
        <el-descriptions-item label="最后登录">{{ formatTime(selectedProfile.lastLoginTime) }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>

    <!-- 编辑资料弹窗 -->
    <el-dialog v-model="editDialogVisible" title="编辑用户资料" width="600px">
      <el-form :model="editForm" :rules="editRules" ref="editFormRef" label-width="100px">
        <el-form-item label="昵称" prop="nickname">
          <el-input v-model="editForm.nickname" />
        </el-form-item>
        <el-form-item label="真实姓名" prop="realName">
          <el-input v-model="editForm.realName" />
        </el-form-item>
        <el-form-item label="性别" prop="gender">
          <el-radio-group v-model="editForm.gender">
            <el-radio label="男">男</el-radio>
            <el-radio label="女">女</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="生日" prop="birthday">
          <el-date-picker v-model="editForm.birthday" type="date" placeholder="选择生日" />
        </el-form-item>
        <el-form-item label="手机号" prop="phone">
          <el-input v-model="editForm.phone" />
        </el-form-item>
        <el-form-item label="邮箱" prop="email">
          <el-input v-model="editForm.email" />
        </el-form-item>
        <el-form-item label="地区" prop="region">
          <el-input v-model="editForm.region" />
        </el-form-item>
        <el-form-item label="职业" prop="occupation">
          <el-input v-model="editForm.occupation" />
        </el-form-item>
        <el-form-item label="兴趣爱好" prop="interests">
          <el-input v-model="editForm.interests" type="textarea" rows="2" />
        </el-form-item>
        <el-form-item label="个人简介" prop="bio">
          <el-input v-model="editForm.bio" type="textarea" rows="3" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="editDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveProfile">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Search,
  User,
  CircleCheck,
  Document,
  TrendCharts
} from '@element-plus/icons-vue'

// 响应式数据
const loading = ref(false)
const userProfiles = ref([])
const selectedProfiles = ref([])
const profileDialogVisible = ref(false)
const editDialogVisible = ref(false)
const selectedProfile = ref(null)
const editFormRef = ref(null)

// 搜索参数
const searchParams = reactive({
  keyword: '',
  verificationStatus: '',
  completeness: '',
  dateRange: []
})

// 统计数据
const stats = reactive({
  totalUsers: 0,
  verifiedUsers: 0,
  completeProfiles: 0,
  activeUsers: 0
})

// 分页参数
const pagination = reactive({
  currentPage: 1,
  pageSize: 20,
  total: 0
})

// 编辑表单
const editForm = reactive({
  id: '',
  nickname: '',
  realName: '',
  gender: '',
  birthday: '',
  phone: '',
  email: '',
  region: '',
  occupation: '',
  interests: '',
  bio: ''
})

// 表单验证规则
const editRules = {
  nickname: [
    { required: true, message: '请输入昵称', trigger: 'blur' }
  ],
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '手机号格式不正确', trigger: 'blur' }
  ],
  email: [
    { type: 'email', message: '邮箱格式不正确', trigger: 'blur' }
  ]
}

// 方法
const loadUserProfiles = async () => {
  loading.value = true
  try {
    // 模拟API调用
    const mockData = [
      {
        id: 1,
        avatar: '',
        nickname: '小明',
        realName: '张小明',
        phone: '13800138001',
        email: 'xiaoming@example.com',
        gender: '男',
        birthday: '1990-01-01',
        region: '北京市朝阳区',
        occupation: '软件工程师',
        interests: '编程、阅读、运动',
        bio: '热爱技术的程序员',
        verificationStatus: 'verified',
        completeness: 85,
        registerTime: new Date('2023-01-01'),
        lastLoginTime: new Date()
      },
      {
        id: 2,
        avatar: '',
        nickname: '小红',
        realName: '李小红',
        phone: '13800138002',
        email: 'xiaohong@example.com',
        gender: '女',
        birthday: '1992-05-15',
        region: '上海市浦东区',
        occupation: '设计师',
        interests: '设计、旅行、摄影',
        bio: '喜欢美的事物',
        verificationStatus: 'pending',
        completeness: 70,
        registerTime: new Date('2023-02-01'),
        lastLoginTime: new Date(Date.now() - 86400000)
      }
    ]

    userProfiles.value = mockData
    pagination.total = mockData.length

    // 更新统计数据
    stats.totalUsers = mockData.length
    stats.verifiedUsers = mockData.filter(u => u.verificationStatus === 'verified').length
    stats.completeProfiles = mockData.filter(u => u.completeness >= 80).length
    stats.activeUsers = mockData.filter(u => {
      const lastLogin = new Date(u.lastLoginTime)
      const threeDaysAgo = new Date(Date.now() - 3 * 86400000)
      return lastLogin > threeDaysAgo
    }).length

  } catch (error) {
    ElMessage.error('加载用户资料失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.currentPage = 1
  loadUserProfiles()
}

const resetSearch = () => {
  Object.assign(searchParams, {
    keyword: '',
    verificationStatus: '',
    completeness: '',
    dateRange: []
  })
  handleSearch()
}

const handleSelectionChange = (selection) => {
  selectedProfiles.value = selection
}

const handleSizeChange = (size) => {
  pagination.pageSize = size
  loadUserProfiles()
}

const handleCurrentChange = (page) => {
  pagination.currentPage = page
  loadUserProfiles()
}

const viewProfile = (profile) => {
  selectedProfile.value = profile
  profileDialogVisible.value = true
}

const editProfile = (profile) => {
  Object.assign(editForm, profile)
  editDialogVisible.value = true
}

const saveProfile = async () => {
  if (!editFormRef.value) return

  try {
    await editFormRef.value.validate()

    // 模拟保存操作
    ElMessage.success('保存成功')
    editDialogVisible.value = false
    loadUserProfiles()
  } catch (error) {
    ElMessage.error('保存失败')
  }
}

const verifyProfile = async (profile) => {
  try {
    await ElMessageBox.confirm('确定要审核该用户的身份认证吗？', '提示', {
      type: 'warning'
    })

    // 模拟认证操作
    ElMessage.success('认证状态已更新')
    loadUserProfiles()
  } catch (error) {
    // 用户取消
  }
}

const exportData = () => {
  ElMessage.info('正在导出数据...')
}

const batchOperation = () => {
  if (selectedProfiles.value.length === 0) {
    ElMessage.warning('请先选择要操作的用户')
    return
  }
  ElMessage.info(`已选择 ${selectedProfiles.value.length} 个用户`)
}

const getVerificationStatusType = (status) => {
  const types = {
    verified: 'success',
    pending: 'warning',
    unverified: 'info'
  }
  return types[status] || 'info'
}

const getVerificationStatusText = (status) => {
  const texts = {
    verified: '已认证',
    pending: '认证中',
    unverified: '未认证'
  }
  return texts[status] || '未知'
}

const formatTime = (time) => {
  if (!time) return '未知'
  return new Date(time).toLocaleString('zh-CN')
}

// 生命周期
onMounted(() => {
  loadUserProfiles()
})
</script>

<style scoped>
.user-profile-management {
  padding: 20px;
}

.page-header {
  margin-bottom: 20px;
}

.page-header h2 {
  margin: 0 0 8px 0;
  color: #303133;
}

.page-header p {
  margin: 0;
  color: #909399;
  font-size: 14px;
}

.search-section {
  background: white;
  padding: 20px;
  border-radius: 8px;
  margin-bottom: 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.stats-cards {
  margin-bottom: 20px;
}

.stat-card {
  height: 100px;
}

.stat-card :deep(.el-card__body) {
  padding: 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.stat-content .stat-number {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
  margin-bottom: 4px;
}

.stat-content .stat-label {
  font-size: 12px;
  color: #909399;
}

.table-card {
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.table-header h3 {
  margin: 0;
  color: #303133;
}

.pagination-wrapper {
  margin-top: 20px;
  text-align: right;
}

:deep(.el-table) {
  font-size: 14px;
}

:deep(.el-table .cell) {
  padding: 8px 0;
}
</style>