<template>
  <div class="authentication-management">
    <!-- 页面头部 -->
    <div class="page-header">
      <h1>🔐 身份验证管理</h1>
      <p>管理用户实名认证、企业认证和安全验证信息</p>
    </div>

    <!-- 统计卡片 -->
    <div class="stats-cards">
      <el-row :gutter="20">
        <el-col :span="6">
          <el-card>
            <div class="stat-item">
              <div class="stat-icon">👤</div>
              <div class="stat-content">
                <div class="stat-value">{{ authStats.totalUsers }}</div>
                <div class="stat-label">总用户数</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card>
            <div class="stat-item">
              <div class="stat-icon">✅</div>
              <div class="stat-content">
                <div class="stat-value">{{ authStats.verifiedUsers }}</div>
                <div class="stat-label">已验证用户</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card>
            <div class="stat-item">
              <div class="stat-icon">⏳</div>
              <div class="stat-content">
                <div class="stat-value">{{ authStats.pendingVerifications }}</div>
                <div class="stat-label">待审核认证</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card>
            <div class="stat-item">
              <div class="stat-icon">📈</div>
              <div class="stat-content">
                <div class="stat-value">{{ authStats.verificationRate }}%</div>
                <div class="stat-label">认证成功率</div>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 认证类型分析 -->
    <el-row :gutter="20">
      <el-col :span="12">
        <el-card class="chart-card">
          <div class="chart-header">
            <h3>📊 认证类型分布</h3>
            <el-button type="primary" @click="showFrontendPreview = true">
              📱 前台页面预览
            </el-button>
          </div>
          <div class="chart-container">
            <div class="auth-type-chart">
              <div class="auth-type-item" v-for="(type, index) in authTypes" :key="index">
                <div class="type-info">
                  <div class="type-icon">{{ type.icon }}</div>
                  <div class="type-details">
                    <div class="type-name">{{ type.name }}</div>
                    <div class="type-count">{{ type.count }}人</div>
                  </div>
                </div>
                <div class="type-progress">
                  <div class="progress-bar" :style="{ width: type.percentage + '%' }"></div>
                </div>
                <div class="type-percentage">{{ type.percentage }}%</div>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="12">
        <el-card class="chart-card">
          <div class="chart-header">
            <h3>📈 认证趋势分析</h3>
          </div>
          <div class="chart-container">
            <div ref="authTrendChart" style="width: 100%; height: 300px;"></div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 认证状态监控 -->
    <el-row :gutter="20" style="margin-top: 20px;">
      <el-col :span="8">
        <el-card>
          <h3>🛡️ 安全认证状态</h3>
          <div class="security-stats">
            <div class="security-item">
              <div class="security-icon">📱</div>
              <div class="security-info">
                <div class="security-name">手机号认证</div>
                <div class="security-desc">已绑定手机号用户</div>
              </div>
              <div class="security-value">95%</div>
            </div>
            <div class="security-item">
              <div class="security-icon">📧</div>
              <div class="security-info">
                <div class="security-name">邮箱认证</div>
                <div class="security-desc">已绑定邮箱用户</div>
              </div>
              <div class="security-value">68%</div>
            </div>
            <div class="security-item">
              <div class="security-icon">🆔</div>
              <div class="security-info">
                <div class="security-name">实名认证</div>
                <div class="security-desc">完成实名认证用户</div>
              </div>
              <div class="security-value">42%</div>
            </div>
            <div class="security-item">
              <div class="security-icon">🔐</div>
              <div class="security-info">
                <div class="security-name">双因子认证</div>
                <div class="security-desc">启用2FA认证用户</div>
              </div>
              <div class="security-value">28%</div>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="8">
        <el-card>
          <h3>⚠️ 风险等级监控</h3>
          <div class="risk-monitor">
            <div class="risk-item low">
              <div class="risk-label">低风险用户</div>
              <div class="risk-count">2,456</div>
              <div class="risk-percentage">78%</div>
            </div>
            <div class="risk-item medium">
              <div class="risk-label">中风险用户</div>
              <div class="risk-count">567</div>
              <div class="risk-percentage">18%</div>
            </div>
            <div class="risk-item high">
              <div class="risk-label">高风险用户</div>
              <div class="risk-count">123</div>
              <div class="risk-percentage">4%</div>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="8">
        <el-card>
          <h3>📊 认证审核效率</h3>
          <div class="audit-efficiency">
            <div class="efficiency-item">
              <div class="efficiency-label">平均审核时间</div>
              <div class="efficiency-value">2.5小时</div>
            </div>
            <div class="efficiency-item">
              <div class="efficiency-label">当日处理量</div>
              <div class="efficiency-value">156件</div>
            </div>
            <div class="efficiency-item">
              <div class="efficiency-label">审核通过率</div>
              <div class="efficiency-value">92%</div>
            </div>
            <div class="efficiency-item">
              <div class="efficiency-label">待处理积压</div>
              <div class="efficiency-value">23件</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 认证记录表格 -->
    <el-card class="table-card" style="margin-top: 20px;">
      <div class="table-header">
        <h3>🔐 认证记录管理</h3>
        <div class="table-actions">
          <el-form :inline="true" :model="searchForm" class="search-form">
            <el-form-item label="用户ID">
              <el-input v-model="searchForm.userId" placeholder="用户ID" clearable />
            </el-form-item>
            <el-form-item label="认证类型">
              <el-select v-model="searchForm.authType" placeholder="请选择" clearable>
                <el-option label="实名认证" value="identity" />
                <el-option label="企业认证" value="enterprise" />
                <el-option label="手机认证" value="phone" />
                <el-option label="邮箱认证" value="email" />
              </el-select>
            </el-form-item>
            <el-form-item label="认证状态">
              <el-select v-model="searchForm.status" placeholder="请选择" clearable>
                <el-option label="待审核" value="pending" />
                <el-option label="已通过" value="approved" />
                <el-option label="已拒绝" value="rejected" />
                <el-option label="已过期" value="expired" />
              </el-select>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="handleSearch">🔍 搜索</el-button>
              <el-button @click="handleReset">🔄 重置</el-button>
            </el-form-item>
          </el-form>
          <div style="margin-top: 10px;">
            <el-button @click="handleRefresh">🔄 刷新</el-button>
            <el-button type="success" @click="handleBatchApprove" :disabled="!selectedRecords.length">
              ✅ 批量通过
            </el-button>
            <el-button type="warning" @click="handleExport">📊 导出数据</el-button>
          </div>
        </div>
      </div>

      <el-table
        :data="authRecords"
        style="width: 100%"
        v-loading="loading"
        @selection-change="handleSelectionChange"
        row-key="id"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="认证ID" width="120" />
        <el-table-column label="用户信息" width="200">
          <template #default="scope">
            <div class="user-info">
              <el-avatar :size="40" :src="scope.row.user.avatar" />
              <div class="user-details">
                <div class="user-name">{{ scope.row.user.nickname }}</div>
                <div class="user-id">ID: {{ scope.row.user.id }}</div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="认证类型" width="120">
          <template #default="scope">
            <el-tag :type="getAuthTypeTagType(scope.row.authType)">
              {{ getAuthTypeLabel(scope.row.authType) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="realName" label="真实姓名" width="120" />
        <el-table-column prop="idNumber" label="证件号码" width="180">
          <template #default="scope">
            {{ scope.row.idNumber ? maskIdNumber(scope.row.idNumber) : '未提供' }}
          </template>
        </el-table-column>
        <el-table-column label="认证状态" width="120">
          <template #default="scope">
            <el-tag :type="getStatusTagType(scope.row.status)">
              {{ getStatusLabel(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="submitTime" label="提交时间" width="160" />
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="scope">
            <el-button
              v-if="scope.row.status === 'pending'"
              type="success"
              size="small"
              @click="handleApprove(scope.row)"
            >
              ✅ 通过
            </el-button>
            <el-button
              v-if="scope.row.status === 'pending'"
              type="danger"
              size="small"
              @click="handleReject(scope.row)"
            >
              ❌ 拒绝
            </el-button>
            <el-button
              type="primary"
              size="small"
              @click="handleViewDetail(scope.row)"
            >
              👁️ 详情
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.size"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 前台页面预览弹窗 -->
    <el-dialog
      v-model="showFrontendPreview"
      title="📱 前台实名认证页面预览"
      width="400px"
      center
    >
      <div class="frontend-preview">
        <div class="phone-frame">
          <div class="phone-header">
            <div class="status-bar">
              <span>9:41</span>
              <span>🔋</span>
            </div>
            <div class="nav-bar">
              <span class="back-btn">‹</span>
              <span class="title">实名认证</span>
              <span class="help-btn">?</span>
            </div>
          </div>

          <div class="phone-content">
            <!-- 认证状态提示 -->
            <div class="auth-status">
              <div class="status-icon">🆔</div>
              <div class="status-text">
                <div class="status-title">实名认证</div>
                <div class="status-desc">为了您的账户安全，请完成实名认证</div>
              </div>
            </div>

            <!-- 认证表单 -->
            <div class="auth-form">
              <div class="form-item">
                <label>真实姓名</label>
                <input type="text" placeholder="请输入您的真实姓名" />
              </div>

              <div class="form-item">
                <label>证件类型</label>
                <select>
                  <option>身份证</option>
                  <option>护照</option>
                  <option>港澳通行证</option>
                </select>
              </div>

              <div class="form-item">
                <label>证件号码</label>
                <input type="text" placeholder="请输入证件号码" />
              </div>

              <div class="form-item">
                <label>手机号码</label>
                <input type="text" placeholder="请输入手机号码" value="138****8888" disabled />
              </div>
            </div>

            <!-- 证件照片上传 -->
            <div class="upload-section">
              <div class="upload-title">请上传证件照片</div>
              <div class="upload-items">
                <div class="upload-item">
                  <div class="upload-box">
                    <div class="upload-icon">📷</div>
                    <div class="upload-text">身份证正面</div>
                  </div>
                </div>
                <div class="upload-item">
                  <div class="upload-box">
                    <div class="upload-icon">📷</div>
                    <div class="upload-text">身份证反面</div>
                  </div>
                </div>
              </div>
            </div>

            <!-- 温馨提示 -->
            <div class="auth-tips">
              <div class="tips-title">💡 温馨提示</div>
              <div class="tips-list">
                <div class="tip-item">• 请确保证件信息清晰可见</div>
                <div class="tip-item">• 上传的照片需为彩色原件扫描件</div>
                <div class="tip-item">• 认证信息仅用于身份验证</div>
                <div class="tip-item">• 审核时间为1-3个工作日</div>
              </div>
            </div>
          </div>

          <!-- 底部提交按钮 -->
          <div class="auth-footer">
            <button class="submit-btn">提交认证</button>
          </div>
        </div>
      </div>
    </el-dialog>

    <!-- 认证详情弹窗 -->
    <el-dialog
      v-model="showAuthDetail"
      title="认证详情"
      width="800px"
    >
      <div v-if="currentAuth" class="auth-detail">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="认证ID">{{ currentAuth.id }}</el-descriptions-item>
          <el-descriptions-item label="用户昵称">{{ currentAuth.user.nickname }}</el-descriptions-item>
          <el-descriptions-item label="认证类型">{{ getAuthTypeLabel(currentAuth.authType) }}</el-descriptions-item>
          <el-descriptions-item label="真实姓名">{{ currentAuth.realName }}</el-descriptions-item>
          <el-descriptions-item label="证件号码">{{ currentAuth.idNumber }}</el-descriptions-item>
          <el-descriptions-item label="手机号码">{{ currentAuth.phoneNumber }}</el-descriptions-item>
          <el-descriptions-item label="认证状态">{{ getStatusLabel(currentAuth.status) }}</el-descriptions-item>
          <el-descriptions-item label="提交时间">{{ currentAuth.submitTime }}</el-descriptions-item>
          <el-descriptions-item v-if="currentAuth.auditBy" label="审核人">{{ currentAuth.auditBy }}</el-descriptions-item>
          <el-descriptions-item v-if="currentAuth.auditTime" label="审核时间">{{ currentAuth.auditTime }}</el-descriptions-item>
          <el-descriptions-item v-if="currentAuth.auditRemark" label="审核备注" span="2">{{ currentAuth.auditRemark }}</el-descriptions-item>
        </el-descriptions>

        <!-- 证件照片 -->
        <div v-if="currentAuth.documents" style="margin-top: 20px;">
          <h4>证件照片</h4>
          <el-row :gutter="20">
            <el-col :span="12" v-for="(doc, index) in currentAuth.documents" :key="index">
              <div class="document-item">
                <div class="document-title">{{ doc.title }}</div>
                <el-image
                  :src="doc.url"
                  style="width: 100%; height: 200px;"
                  fit="contain"
                  :preview-src-list="[doc.url]"
                />
              </div>
            </el-col>
          </el-row>
        </div>
      </div>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="showAuthDetail = false">关闭</el-button>
          <el-button v-if="currentAuth?.status === 'pending'" type="success" @click="handleApprove(currentAuth)">
            ✅ 通过
          </el-button>
          <el-button v-if="currentAuth?.status === 'pending'" type="danger" @click="handleReject(currentAuth)">
            ❌ 拒绝
          </el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 审核弹窗 -->
    <el-dialog
      v-model="showAuditDialog"
      :title="auditAction === 'approve' ? '通过认证' : '拒绝认证'"
      width="500px"
    >
      <el-form :model="auditForm" label-width="80px">
        <el-form-item label="审核备注">
          <el-input
            v-model="auditForm.remark"
            type="textarea"
            :rows="4"
            :placeholder="auditAction === 'approve' ? '请输入通过理由（可选）' : '请输入拒绝理由'"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="showAuditDialog = false">取消</el-button>
          <el-button
            :type="auditAction === 'approve' ? 'success' : 'danger'"
            @click="handleConfirmAudit"
          >
            确认{{ auditAction === 'approve' ? '通过' : '拒绝' }}
          </el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

// 响应式数据
const loading = ref(false)
const showFrontendPreview = ref(false)
const showAuthDetail = ref(false)
const showAuditDialog = ref(false)
const currentAuth = ref(null)
const selectedRecords = ref([])
const auditAction = ref('approve')

// 统计数据
const authStats = ref({
  totalUsers: 3146,
  verifiedUsers: 1978,
  pendingVerifications: 23,
  verificationRate: 92.5
})

// 认证类型分布数据
const authTypes = ref([
  { icon: '📱', name: '手机认证', count: 2987, percentage: 95 },
  { icon: '📧', name: '邮箱认证', count: 2140, percentage: 68 },
  { icon: '🆔', name: '实名认证', count: 1321, percentage: 42 },
  { icon: '🏢', name: '企业认证', count: 157, percentage: 5 }
])

// 搜索表单
const searchForm = reactive({
  userId: '',
  authType: '',
  status: ''
})

// 审核表单
const auditForm = reactive({
  remark: ''
})

// 分页配置
const pagination = reactive({
  page: 1,
  size: 20,
  total: 0
})

// 模拟认证记录数据
const authRecords = ref([
  {
    id: 'AUTH001',
    user: {
      id: 'u001',
      nickname: '张小明',
      avatar: 'https://via.placeholder.com/40'
    },
    authType: 'identity',
    realName: '张小明',
    idNumber: '110101199001011234',
    phoneNumber: '13812345678',
    status: 'pending',
    submitTime: '2024-01-15 14:30:25',
    documents: [
      { title: '身份证正面', url: 'https://via.placeholder.com/300x200' },
      { title: '身份证反面', url: 'https://via.placeholder.com/300x200' }
    ]
  },
  {
    id: 'AUTH002',
    user: {
      id: 'u002',
      nickname: '李小红',
      avatar: 'https://via.placeholder.com/40'
    },
    authType: 'enterprise',
    realName: '李小红',
    idNumber: '110101199002022345',
    phoneNumber: '13823456789',
    status: 'approved',
    submitTime: '2024-01-14 16:20:15',
    auditBy: '管理员A',
    auditTime: '2024-01-15 09:30:00',
    auditRemark: '证件信息清晰，审核通过'
  },
  {
    id: 'AUTH003',
    user: {
      id: 'u003',
      nickname: '王大力',
      avatar: 'https://via.placeholder.com/40'
    },
    authType: 'identity',
    realName: '王大力',
    idNumber: '110101199003033456',
    phoneNumber: '13834567890',
    status: 'rejected',
    submitTime: '2024-01-13 10:45:30',
    auditBy: '管理员B',
    auditTime: '2024-01-14 11:20:00',
    auditRemark: '证件照片模糊，请重新上传'
  }
])

// 方法定义
const getAuthTypeLabel = (type) => {
  const labels = {
    identity: '实名认证',
    enterprise: '企业认证',
    phone: '手机认证',
    email: '邮箱认证'
  }
  return labels[type] || type
}

const getAuthTypeTagType = (type) => {
  const types = {
    identity: 'success',
    enterprise: 'warning',
    phone: 'info',
    email: 'primary'
  }
  return types[type] || 'info'
}

const getStatusLabel = (status) => {
  const labels = {
    pending: '待审核',
    approved: '已通过',
    rejected: '已拒绝',
    expired: '已过期'
  }
  return labels[status] || status
}

const getStatusTagType = (status) => {
  const types = {
    pending: 'warning',
    approved: 'success',
    rejected: 'danger',
    expired: 'info'
  }
  return types[status] || 'info'
}

const maskIdNumber = (idNumber) => {
  if (!idNumber) return ''
  return idNumber.replace(/(\d{6})\d{8}(\d{4})/, '$1********$2')
}

const handleSearch = () => {
  pagination.page = 1
  loadAuthData()
}

const handleReset = () => {
  Object.assign(searchForm, {
    userId: '',
    authType: '',
    status: ''
  })
  pagination.page = 1
  loadAuthData()
}

const handleRefresh = () => {
  loadAuthData()
  ElMessage.success('数据已刷新')
}

const handleSelectionChange = (selection) => {
  selectedRecords.value = selection
}

const handleBatchApprove = async () => {
  const pendingRecords = selectedRecords.value.filter(record => record.status === 'pending')

  if (pendingRecords.length === 0) {
    ElMessage.warning('请选择待审核的记录')
    return
  }

  try {
    await ElMessageBox.confirm(`确定要批量通过这 ${pendingRecords.length} 条认证吗？`, '批量审核', {
      type: 'warning'
    })

    // 模拟批量审核API调用
    pendingRecords.forEach(record => {
      record.status = 'approved'
      record.auditBy = '管理员'
      record.auditTime = new Date().toLocaleString()
      record.auditRemark = '批量审核通过'
    })

    ElMessage.success(`已成功通过 ${pendingRecords.length} 条认证`)
    selectedRecords.value = []
  } catch (error) {
    console.log('取消批量审核')
  }
}

const handleApprove = (record) => {
  currentAuth.value = record
  auditAction.value = 'approve'
  auditForm.remark = ''
  showAuditDialog.value = true
}

const handleReject = (record) => {
  currentAuth.value = record
  auditAction.value = 'reject'
  auditForm.remark = ''
  showAuditDialog.value = true
}

const handleConfirmAudit = () => {
  if (auditAction.value === 'reject' && !auditForm.remark.trim()) {
    ElMessage.warning('拒绝认证必须填写理由')
    return
  }

  // 模拟审核API调用
  currentAuth.value.status = auditAction.value === 'approve' ? 'approved' : 'rejected'
  currentAuth.value.auditBy = '管理员'
  currentAuth.value.auditTime = new Date().toLocaleString()
  currentAuth.value.auditRemark = auditForm.remark

  ElMessage.success(`${auditAction.value === 'approve' ? '通过' : '拒绝'}认证成功`)
  showAuditDialog.value = false
  showAuthDetail.value = false
}

const handleViewDetail = (record) => {
  currentAuth.value = record
  showAuthDetail.value = true
}

const handleExport = () => {
  ElMessage.success('导出功能开发中...')
}

const handleSizeChange = (size) => {
  pagination.size = size
  loadAuthData()
}

const handleCurrentChange = (page) => {
  pagination.page = page
  loadAuthData()
}

const loadAuthData = () => {
  loading.value = true
  setTimeout(() => {
    pagination.total = authRecords.value.length
    loading.value = false
  }, 500)
}

// 生命周期
onMounted(() => {
  loadAuthData()
})
</script>

<style scoped>
.authentication-management {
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
  color: #606266;
}

.stats-cards {
  margin-bottom: 20px;
}

.stat-item {
  display: flex;
  align-items: center;
  padding: 20px;
}

.stat-icon {
  font-size: 32px;
  margin-right: 16px;
}

.stat-content {
  flex: 1;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
  line-height: 1;
}

.stat-label {
  font-size: 14px;
  color: #909399;
  margin-top: 4px;
}

.chart-card {
  margin-bottom: 20px;
}

.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.chart-header h3 {
  margin: 0;
  font-size: 16px;
  color: #303133;
}

/* 认证类型图表样式 */
.auth-type-chart {
  padding: 20px 0;
}

.auth-type-item {
  display: flex;
  align-items: center;
  margin-bottom: 16px;
}

.auth-type-item:last-child {
  margin-bottom: 0;
}

.type-info {
  display: flex;
  align-items: center;
  width: 140px;
}

.type-icon {
  font-size: 24px;
  margin-right: 12px;
}

.type-details {
  flex: 1;
}

.type-name {
  font-size: 14px;
  color: #303133;
  margin-bottom: 2px;
}

.type-count {
  font-size: 12px;
  color: #909399;
}

.type-progress {
  flex: 1;
  height: 8px;
  background: #f0f0f0;
  border-radius: 4px;
  margin: 0 12px;
  overflow: hidden;
}

.progress-bar {
  height: 100%;
  background: #409eff;
  transition: width 0.3s ease;
}

.type-percentage {
  width: 40px;
  text-align: right;
  font-size: 12px;
  font-weight: 500;
  color: #303133;
}

/* 安全认证状态 */
.security-stats {
  padding: 16px 0;
}

.security-item {
  display: flex;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #f0f0f0;
}

.security-item:last-child {
  border-bottom: none;
}

.security-icon {
  font-size: 24px;
  margin-right: 12px;
}

.security-info {
  flex: 1;
}

.security-name {
  font-size: 14px;
  color: #303133;
  margin-bottom: 2px;
}

.security-desc {
  font-size: 12px;
  color: #909399;
}

.security-value {
  font-size: 16px;
  font-weight: bold;
  color: #409eff;
}

/* 风险等级监控 */
.risk-monitor {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 16px 0;
}

.risk-item {
  padding: 16px;
  border-radius: 8px;
  text-align: center;
}

.risk-item.low {
  background: #f0f9ff;
  border: 1px solid #67c23a;
}

.risk-item.medium {
  background: #fdf6ec;
  border: 1px solid #e6a23c;
}

.risk-item.high {
  background: #fef0f0;
  border: 1px solid #f56c6c;
}

.risk-label {
  font-size: 12px;
  color: #606266;
  margin-bottom: 8px;
}

.risk-count {
  font-size: 20px;
  font-weight: bold;
  color: #303133;
  margin-bottom: 4px;
}

.risk-percentage {
  font-size: 14px;
  color: #909399;
}

/* 审核效率 */
.audit-efficiency {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  padding: 16px 0;
}

.efficiency-item {
  text-align: center;
}

.efficiency-label {
  font-size: 12px;
  color: #606266;
  margin-bottom: 8px;
}

.efficiency-value {
  font-size: 18px;
  font-weight: bold;
  color: #303133;
}

.table-card {
  margin-bottom: 20px;
}

.table-header {
  margin-bottom: 16px;
}

.table-header h3 {
  margin: 0 0 16px 0;
  font-size: 16px;
  color: #303133;
}

.search-form {
  margin: 0;
}

.user-info {
  display: flex;
  align-items: center;
}

.user-details {
  margin-left: 12px;
}

.user-name {
  font-weight: 500;
  color: #303133;
}

.user-id {
  font-size: 12px;
  color: #909399;
}

.pagination-wrapper {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}

/* 前台预览样式 */
.frontend-preview {
  display: flex;
  justify-content: center;
}

.phone-frame {
  width: 320px;
  height: 568px;
  background: #000;
  border-radius: 20px;
  padding: 8px;
  box-shadow: 0 0 20px rgba(0, 0, 0, 0.3);
  position: relative;
}

.phone-header {
  background: #fff;
  border-radius: 12px 12px 0 0;
  padding: 8px 16px;
}

.status-bar {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  font-weight: 500;
  margin-bottom: 8px;
}

.nav-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 16px;
  font-weight: 500;
}

.phone-content {
  background: #f5f5f5;
  height: calc(100% - 120px);
  overflow-y: auto;
  padding: 16px;
}

.auth-status {
  background: white;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 16px;
  display: flex;
  align-items: center;
}

.status-icon {
  font-size: 32px;
  margin-right: 16px;
}

.status-title {
  font-size: 16px;
  font-weight: 500;
  color: #303133;
  margin-bottom: 4px;
}

.status-desc {
  font-size: 12px;
  color: #909399;
}

.auth-form {
  background: white;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 16px;
}

.form-item {
  margin-bottom: 16px;
}

.form-item:last-child {
  margin-bottom: 0;
}

.form-item label {
  display: block;
  font-size: 14px;
  color: #303133;
  margin-bottom: 8px;
}

.form-item input,
.form-item select {
  width: 100%;
  padding: 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
}

.form-item input:disabled {
  background: #f5f5f5;
  color: #999;
}

.upload-section {
  background: white;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 16px;
}

.upload-title {
  font-size: 14px;
  color: #303133;
  margin-bottom: 16px;
}

.upload-items {
  display: flex;
  gap: 16px;
}

.upload-item {
  flex: 1;
}

.upload-box {
  border: 2px dashed #ddd;
  border-radius: 8px;
  padding: 20px;
  text-align: center;
  background: #fafafa;
}

.upload-icon {
  font-size: 24px;
  margin-bottom: 8px;
}

.upload-text {
  font-size: 12px;
  color: #666;
}

.auth-tips {
  background: white;
  border-radius: 8px;
  padding: 20px;
}

.tips-title {
  font-size: 14px;
  color: #303133;
  margin-bottom: 12px;
}

.tip-item {
  font-size: 12px;
  color: #666;
  margin-bottom: 8px;
}

.tip-item:last-child {
  margin-bottom: 0;
}

.auth-footer {
  position: absolute;
  bottom: 8px;
  left: 8px;
  right: 8px;
  height: 52px;
  background: white;
  border-radius: 0 0 12px 12px;
  display: flex;
  align-items: center;
  padding: 0 16px;
  border-top: 1px solid #eee;
}

.submit-btn {
  width: 100%;
  background: #409eff;
  color: white;
  border: none;
  padding: 12px;
  border-radius: 6px;
  font-size: 16px;
  font-weight: 500;
}

.auth-detail {
  margin: 20px 0;
}

.document-item {
  margin-bottom: 16px;
}

.document-title {
  font-size: 14px;
  color: #303133;
  margin-bottom: 8px;
}
</style>