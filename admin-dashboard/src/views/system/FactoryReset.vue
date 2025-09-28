<template>
  <div class="factory-reset">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-content">
        <h1 class="page-title">🔄 数据库恢复出厂设置</h1>
        <p class="page-description">清空所有数据，恢复系统到初始状态</p>
      </div>
      <div class="header-actions">
        <el-button type="info" @click="refreshStatus" :loading="loading">
          刷新状态
        </el-button>
        <el-button type="primary" @click="previewReset" :loading="loading">
          预览重置
        </el-button>
      </div>
    </div>

    <!-- 危险警告 -->
    <el-alert
      title="⚠️ 危险操作警告"
      type="error"
      :closable="false"
      show-icon
    >
      <template #default>
        <p><strong>此操作将永久删除所有数据，包括：</strong></p>
        <ul>
          <li>所有用户账户和个人信息</li>
          <li>所有商品和分类数据</li>
          <li>所有订单和交易记录</li>
          <li>所有系统配置和设置</li>
          <li>所有上传的文件和图片</li>
        </ul>
        <p><strong>操作后系统将恢复到全新安装状态，此过程不可逆！</strong></p>
      </template>
    </el-alert>

    <!-- 当前状态 -->
    <el-card class="status-card" shadow="hover">
      <template #header>
        <div class="card-header">
          <span>📊 当前系统状态</span>
          <el-tag :type="getStatusType()" size="large">{{ getStatusText() }}</el-tag>
        </div>
      </template>

      <div v-if="resetStatus.isResetting" class="reset-progress">
        <div class="progress-info">
          <h3>🔄 正在执行恢复出厂设置</h3>
          <p class="current-step">当前步骤: {{ resetStatus.currentStep }}</p>
          <p class="start-time">开始时间: {{ formatTime(resetStatus.startTime) }}</p>
        </div>

        <el-progress
          :percentage="resetStatus.progress"
          :status="resetStatus.errors.length > 0 ? 'exception' : 'success'"
          :stroke-width="8"
        />

        <div v-if="resetStatus.errors.length > 0" class="error-list">
          <h4>❌ 错误信息:</h4>
          <ul>
            <li v-for="error in resetStatus.errors" :key="error" class="error-item">
              {{ error }}
            </li>
          </ul>
        </div>

        <div class="progress-actions">
          <el-button type="danger" @click="emergencyStop" :loading="stopping">
            🛑 紧急停止
          </el-button>
        </div>
      </div>

      <div v-else class="system-info">
        <div class="info-grid">
          <div class="info-item">
            <div class="info-label">系统状态</div>
            <div class="info-value">正常运行</div>
          </div>
          <div class="info-item">
            <div class="info-label">上次重置</div>
            <div class="info-value">{{ lastResetTime || '从未重置' }}</div>
          </div>
          <div class="info-item">
            <div class="info-label">数据库大小</div>
            <div class="info-value">{{ databaseSize || '计算中...' }}</div>
          </div>
          <div class="info-item">
            <div class="info-label">总数据记录</div>
            <div class="info-value">{{ totalRecords || '计算中...' }}</div>
          </div>
        </div>
      </div>
    </el-card>

    <!-- 数据统计预览 -->
    <el-card v-if="previewData" class="preview-card" shadow="hover">
      <template #header>
        <div class="card-header">
          <span>📋 重置预览</span>
          <el-tag type="warning" size="small">将要删除的数据</el-tag>
        </div>
      </template>

      <div class="preview-content">
        <div class="preview-summary">
          <div class="summary-item">
            <div class="summary-number">{{ previewData.totalCollections }}</div>
            <div class="summary-label">数据表</div>
          </div>
          <div class="summary-item">
            <div class="summary-number">{{ previewData.totalRecords }}</div>
            <div class="summary-label">总记录数</div>
          </div>
          <div class="summary-item">
            <div class="summary-number">{{ previewData.estimatedTime }}</div>
            <div class="summary-label">预计时间</div>
          </div>
        </div>

        <div class="collections-table">
          <h4>📊 数据表统计</h4>
          <el-table :data="previewData.collections" style="width: 100%" size="small">
            <el-table-column prop="name" label="数据表名称" min-width="200" />
            <el-table-column prop="count" label="记录数量" width="120" align="center">
              <template #default="scope">
                <el-tag :type="scope.row.count > 0 ? 'warning' : 'info'" size="small">
                  {{ scope.row.count }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
        </div>

        <div class="default-data-info">
          <h4>📦 将要插入的默认数据</h4>
          <div class="default-data-grid">
            <div class="data-item">
              <div class="data-label">管理员用户</div>
              <div class="data-value">{{ previewData.defaultDataToInsert.adminUsers }} 个</div>
            </div>
            <div class="data-item">
              <div class="data-label">商品分类</div>
              <div class="data-value">{{ previewData.defaultDataToInsert.categories }} 个</div>
            </div>
            <div class="data-item">
              <div class="data-label">示例商品</div>
              <div class="data-value">{{ previewData.defaultDataToInsert.products }} 个</div>
            </div>
            <div class="data-item">
              <div class="data-label">会员等级</div>
              <div class="data-value">{{ previewData.defaultDataToInsert.memberLevels }} 个</div>
            </div>
          </div>
        </div>

        <div class="warnings-section">
          <h4>⚠️ 重要提醒</h4>
          <ul class="warning-list">
            <li v-for="warning in previewData.warnings" :key="warning" class="warning-item">
              {{ warning }}
            </li>
          </ul>
        </div>

        <div class="preview-actions">
          <el-button type="danger" size="large" @click="showResetConfirmation">
            🔄 执行恢复出厂设置
          </el-button>
        </div>
      </div>
    </el-card>

    <!-- 重置确认对话框 -->
    <el-dialog
      v-model="confirmationVisible"
      title="🔄 确认恢复出厂设置"
      width="600px"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
    >
      <div class="confirmation-content">
        <el-alert
          title="最后警告"
          type="error"
          :closable="false"
          show-icon
        >
          <template #default>
            您即将执行恢复出厂设置操作，此操作将：
            <ul>
              <li>永久删除所有数据</li>
              <li>清空所有用户账户</li>
              <li>移除所有商品和订单</li>
              <li>重置所有系统配置</li>
            </ul>
            <strong>此操作无法撤销！</strong>
          </template>
        </el-alert>

        <div class="confirmation-form">
          <h4>安全确认</h4>
          <p>请输入确认码以继续操作：</p>
          <el-input
            v-model="confirmationCode"
            placeholder="请输入: FACTORY_RESET_CONFIRMED"
            size="large"
            style="margin: 16px 0;"
          />

          <el-checkbox v-model="acknowledgeRisk">
            我已充分了解此操作的风险，并确认要继续执行
          </el-checkbox>
        </div>
      </div>

      <template #footer>
        <el-button @click="confirmationVisible = false">取消</el-button>
        <el-button
          type="danger"
          @click="executeReset"
          :loading="executing"
          :disabled="!isConfirmationValid"
        >
          确认执行重置
        </el-button>
      </template>
    </el-dialog>

    <!-- 重置完成对话框 -->
    <el-dialog
      v-model="completionVisible"
      title="✅ 恢复出厂设置完成"
      width="500px"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
    >
      <div class="completion-content">
        <el-result
          icon="success"
          title="操作完成"
          sub-title="数据库已成功恢复到出厂设置状态"
        >
          <template #extra>
            <div class="completion-info">
              <p>🎉 系统已重置完成</p>
              <p>📝 默认管理员账户: admin / admin123456</p>
              <p>🔄 页面将在 <span class="countdown">{{ countdown }}</span> 秒后自动刷新</p>
            </div>
          </template>
        </el-result>
      </div>

      <template #footer>
        <el-button type="primary" @click="reloadPage">
          立即刷新页面
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onUnmounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import api from '@/utils/api'

// 响应式数据
const loading = ref(false)
const executing = ref(false)
const stopping = ref(false)
const confirmationVisible = ref(false)
const completionVisible = ref(false)
const confirmationCode = ref('')
const acknowledgeRisk = ref(false)
const countdown = ref(5)

// 状态数据
const resetStatus = reactive({
  isResetting: false,
  currentStep: null,
  progress: 0,
  startTime: null,
  errors: []
})

const previewData = ref(null)
const lastResetTime = ref(null)
const databaseSize = ref(null)
const totalRecords = ref(0)

// 定时器
let statusTimer = null
let countdownTimer = null

// 计算属性
const isConfirmationValid = computed(() => {
  return confirmationCode.value === 'FACTORY_RESET_CONFIRMED' && acknowledgeRisk.value
})

// 获取状态类型
const getStatusType = () => {
  if (resetStatus.isResetting) return 'warning'
  if (resetStatus.errors.length > 0) return 'danger'
  return 'success'
}

// 获取状态文本
const getStatusText = () => {
  if (resetStatus.isResetting) return '重置中'
  if (resetStatus.errors.length > 0) return '有错误'
  return '正常'
}

// 格式化时间
const formatTime = (time) => {
  if (!time) return 'N/A'
  return new Date(time).toLocaleString()
}

// 刷新状态
const refreshStatus = async () => {
  loading.value = true
  try {
    const response = await api.get('/factory-reset/status')
    Object.assign(resetStatus, response.data)

    // 如果正在重置，启动定时刷新
    if (resetStatus.isResetting) {
      startStatusPolling()
    } else {
      stopStatusPolling()
    }
  } catch (error) {
    ElMessage.error('获取状态失败: ' + error.message)
  } finally {
    loading.value = false
  }
}

// 预览重置
const previewReset = async () => {
  loading.value = true
  try {
    const response = await api.get('/factory-reset/preview')
    previewData.value = response.data

    // 计算总记录数
    totalRecords.value = response.data.totalRecords

    ElMessage.success('重置预览加载完成')
  } catch (error) {
    ElMessage.error('预览重置失败: ' + error.message)
  } finally {
    loading.value = false
  }
}

// 显示重置确认
const showResetConfirmation = () => {
  confirmationCode.value = ''
  acknowledgeRisk.value = false
  confirmationVisible.value = true
}

// 执行重置
const executeReset = async () => {
  executing.value = true
  try {
    await api.post('/factory-reset/execute', {
      confirmationCode: confirmationCode.value
    })

    confirmationVisible.value = false
    ElMessage.success('恢复出厂设置已启动')

    // 启动状态轮询
    startStatusPolling()
  } catch (error) {
    ElMessage.error('启动重置失败: ' + error.message)
  } finally {
    executing.value = false
  }
}

// 紧急停止
const emergencyStop = async () => {
  stopping.value = true
  try {
    await api.post('/factory-reset/emergency-stop')
    ElMessage.warning('重置操作已紧急停止')
    await refreshStatus()
  } catch (error) {
    ElMessage.error('紧急停止失败: ' + error.message)
  } finally {
    stopping.value = false
  }
}

// 开始状态轮询
const startStatusPolling = () => {
  stopStatusPolling()
  statusTimer = setInterval(async () => {
    await refreshStatus()

    // 如果重置完成，显示完成对话框
    if (!resetStatus.isResetting && resetStatus.progress === 100) {
      stopStatusPolling()
      showCompletionDialog()
    }
  }, 2000)
}

// 停止状态轮询
const stopStatusPolling = () => {
  if (statusTimer) {
    clearInterval(statusTimer)
    statusTimer = null
  }
}

// 显示完成对话框
const showCompletionDialog = () => {
  completionVisible.value = true
  countdown.value = 5

  countdownTimer = setInterval(() => {
    countdown.value--
    if (countdown.value <= 0) {
      reloadPage()
    }
  }, 1000)
}

// 重新加载页面
const reloadPage = () => {
  if (countdownTimer) {
    clearInterval(countdownTimer)
  }
  location.reload()
}

// 组件挂载
onMounted(() => {
  refreshStatus()
})

// 组件卸载
onUnmounted(() => {
  stopStatusPolling()
  if (countdownTimer) {
    clearInterval(countdownTimer)
  }
})
</script>

<style scoped>
.factory-reset {
  padding: 20px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin-bottom: 20px;
  padding-bottom: 20px;
  border-bottom: 1px solid #ebeef5;
}

.header-content h1 {
  margin: 0 0 8px 0;
  font-size: 28px;
  color: #303133;
}

.page-description {
  margin: 0;
  color: #606266;
  font-size: 14px;
}

.header-actions {
  display: flex;
  gap: 12px;
}

.status-card,
.preview-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.reset-progress {
  text-align: center;
}

.progress-info h3 {
  margin: 0 0 16px 0;
  color: #409eff;
}

.current-step {
  margin: 8px 0;
  font-size: 16px;
  color: #606266;
}

.start-time {
  margin: 8px 0 20px 0;
  font-size: 14px;
  color: #909399;
}

.error-list {
  margin-top: 16px;
  text-align: left;
}

.error-item {
  color: #f56c6c;
  margin-bottom: 4px;
}

.progress-actions {
  margin-top: 20px;
}

.system-info .info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.info-label {
  font-size: 12px;
  color: #909399;
  font-weight: 500;
}

.info-value {
  font-size: 16px;
  color: #303133;
  font-weight: 600;
}

.preview-summary {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
  margin-bottom: 30px;
  text-align: center;
}

.summary-item {
  padding: 20px;
  background: #f8f9fa;
  border-radius: 8px;
}

.summary-number {
  font-size: 32px;
  font-weight: bold;
  color: #409eff;
  margin-bottom: 8px;
}

.summary-label {
  font-size: 14px;
  color: #606266;
}

.collections-table,
.default-data-info,
.warnings-section {
  margin-bottom: 30px;
}

.collections-table h4,
.default-data-info h4,
.warnings-section h4 {
  margin: 0 0 16px 0;
  color: #303133;
}

.default-data-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
}

.data-item {
  display: flex;
  justify-content: space-between;
  padding: 12px;
  background: #f8f9fa;
  border-radius: 6px;
}

.data-label {
  color: #606266;
}

.data-value {
  color: #303133;
  font-weight: 600;
}

.warning-list {
  margin: 0;
  padding-left: 20px;
}

.warning-item {
  margin-bottom: 8px;
  color: #e6a23c;
  line-height: 1.5;
}

.preview-actions {
  text-align: center;
  margin-top: 30px;
}

.confirmation-content {
  margin-bottom: 20px;
}

.confirmation-form {
  margin-top: 20px;
}

.confirmation-form h4 {
  margin: 0 0 16px 0;
  color: #303133;
}

.completion-info {
  text-align: center;
}

.completion-info p {
  margin: 8px 0;
  color: #606266;
}

.countdown {
  color: #409eff;
  font-weight: bold;
}
</style>