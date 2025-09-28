<template>
  <div class="version-management">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-content">
        <h1 class="page-title">🔄 版本管理</h1>
        <p class="page-description">管理系统版本更新、迭代升级和数据迁移</p>
      </div>
      <div class="header-actions">
        <el-button type="primary" @click="checkForUpdates" :loading="checking">
          检查更新
        </el-button>
        <el-button type="success" @click="createNewVersion">
          创建新版本
        </el-button>
      </div>
    </div>

    <!-- 当前版本信息 -->
    <el-card class="version-card" shadow="hover">
      <template #header>
        <div class="card-header">
          <span>📱 当前版本信息</span>
          <el-tag :type="versionStatus.type" size="large">{{ versionStatus.text }}</el-tag>
        </div>
      </template>

      <div class="version-info-grid">
        <div class="info-item">
          <div class="info-label">前台版本</div>
          <div class="info-value">{{ currentVersion.frontend }}</div>
        </div>
        <div class="info-item">
          <div class="info-label">后台版本</div>
          <div class="info-value">{{ currentVersion.backend }}</div>
        </div>
        <div class="info-item">
          <div class="info-label">API版本</div>
          <div class="info-value">{{ currentVersion.api }}</div>
        </div>
        <div class="info-item">
          <div class="info-label">数据库版本</div>
          <div class="info-value">{{ currentVersion.database }}</div>
        </div>
        <div class="info-item">
          <div class="info-label">发布时间</div>
          <div class="info-value">{{ currentVersion.releaseDate }}</div>
        </div>
        <div class="info-item">
          <div class="info-label">更新检查</div>
          <div class="info-value">{{ lastCheckTime }}</div>
        </div>
      </div>
    </el-card>

    <!-- 可用更新 -->
    <el-card v-if="availableUpdate" class="update-card" shadow="hover">
      <template #header>
        <div class="card-header">
          <span>🆕 可用更新</span>
          <el-tag type="warning" size="large">{{ availableUpdate.version }}</el-tag>
        </div>
      </template>

      <div class="update-content">
        <div class="update-info">
          <h3>{{ availableUpdate.title }}</h3>
          <p class="update-description">{{ availableUpdate.description }}</p>

          <div class="update-features">
            <h4>🎯 主要更新内容：</h4>
            <ul>
              <li v-for="feature in availableUpdate.features" :key="feature">
                {{ feature }}
              </li>
            </ul>
          </div>

          <div class="update-meta">
            <el-tag v-if="availableUpdate.isForced" type="danger" size="small">强制更新</el-tag>
            <el-tag v-if="availableUpdate.migrationRequired" type="warning" size="small">需要数据迁移</el-tag>
            <el-tag type="info" size="small">发布时间: {{ availableUpdate.releaseDate }}</el-tag>
          </div>
        </div>

        <div class="update-actions">
          <el-button
            type="primary"
            size="large"
            @click="performUpdate"
            :loading="updating"
          >
            立即更新
          </el-button>
          <el-button
            v-if="!availableUpdate.isForced"
            type="default"
            size="large"
            @click="postponeUpdate"
          >
            稍后提醒
          </el-button>
        </div>
      </div>
    </el-card>

    <!-- 版本历史 -->
    <el-card class="history-card" shadow="hover">
      <template #header>
        <div class="card-header">
          <span>📜 版本历史</span>
          <el-tag type="info" size="small">共 {{ versionHistory.length }} 个版本</el-tag>
        </div>
      </template>

      <el-timeline>
        <el-timeline-item
          v-for="version in versionHistory"
          :key="version.version"
          :timestamp="version.releaseDate"
          :type="getTimelineType(version)"
        >
          <el-card class="timeline-card">
            <div class="timeline-header">
              <h4>{{ version.version }} - {{ version.title }}</h4>
              <div class="timeline-tags">
                <el-tag v-if="version.version === currentVersion.frontend" type="success" size="small">当前版本</el-tag>
                <el-tag v-if="version.isForced" type="danger" size="small">强制更新</el-tag>
                <el-tag v-if="version.migrationRequired" type="warning" size="small">数据迁移</el-tag>
              </div>
            </div>

            <p class="timeline-description">{{ version.description }}</p>

            <div class="timeline-features">
              <ul>
                <li v-for="feature in version.features.slice(0, 3)" :key="feature">
                  {{ feature }}
                </li>
              </ul>
              <el-button
                v-if="version.features.length > 3"
                type="text"
                @click="showVersionDetails(version)"
              >
                查看全部 {{ version.features.length }} 项更新
              </el-button>
            </div>
          </el-card>
        </el-timeline-item>
      </el-timeline>
    </el-card>

    <!-- 版本详情对话框 -->
    <el-dialog
      v-model="versionDetailVisible"
      :title="`${selectedVersion?.version} 版本详情`"
      width="600px"
    >
      <div v-if="selectedVersion" class="version-detail">
        <div class="detail-section">
          <h4>📋 版本信息</h4>
          <div class="detail-grid">
            <div class="detail-item">
              <span class="detail-label">版本号：</span>
              <span class="detail-value">{{ selectedVersion.version }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">发布时间：</span>
              <span class="detail-value">{{ selectedVersion.releaseDate }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">更新类型：</span>
              <span class="detail-value">
                <el-tag v-if="selectedVersion.isForced" type="danger" size="small">强制更新</el-tag>
                <el-tag v-else type="success" size="small">可选更新</el-tag>
              </span>
            </div>
          </div>
        </div>

        <div class="detail-section">
          <h4>📝 更新描述</h4>
          <p>{{ selectedVersion.description }}</p>
        </div>

        <div class="detail-section">
          <h4>🎯 更新内容</h4>
          <ul>
            <li v-for="feature in selectedVersion.features" :key="feature">
              {{ feature }}
            </li>
          </ul>
        </div>

        <div v-if="selectedVersion.migrationRequired" class="detail-section">
          <h4>⚠️ 数据迁移说明</h4>
          <el-alert
            title="此版本需要数据迁移"
            description="更新过程中将自动进行数据迁移，请确保数据已备份"
            type="warning"
            :closable="false"
          />
        </div>
      </div>
    </el-dialog>

    <!-- 创建新版本对话框 -->
    <el-dialog
      v-model="createVersionVisible"
      title="🆕 创建新版本"
      width="700px"
    >
      <el-form :model="newVersionForm" :rules="versionRules" ref="versionFormRef" label-width="120px">
        <el-form-item label="版本号" prop="version">
          <el-input v-model="newVersionForm.version" placeholder="例如: 1.2.0" />
        </el-form-item>

        <el-form-item label="版本标题" prop="title">
          <el-input v-model="newVersionForm.title" placeholder="例如: 重大功能更新" />
        </el-form-item>

        <el-form-item label="版本描述" prop="description">
          <el-input
            v-model="newVersionForm.description"
            type="textarea"
            :rows="3"
            placeholder="描述本次更新的主要内容和改进..."
          />
        </el-form-item>

        <el-form-item label="更新功能">
          <div class="features-input">
            <el-input
              v-for="(feature, index) in newVersionForm.features"
              :key="index"
              v-model="newVersionForm.features[index]"
              placeholder="输入更新功能描述"
              class="feature-input"
            >
              <template #append>
                <el-button @click="removeFeature(index)" type="danger" :icon="Delete" />
              </template>
            </el-input>
            <el-button @click="addFeature" type="primary" :icon="Plus">添加功能</el-button>
          </div>
        </el-form-item>

        <el-form-item label="更新设置">
          <el-checkbox v-model="newVersionForm.isForced">强制更新</el-checkbox>
          <el-checkbox v-model="newVersionForm.migrationRequired">需要数据迁移</el-checkbox>
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="createVersionVisible = false">取消</el-button>
        <el-button type="primary" @click="submitNewVersion" :loading="creating">
          创建版本
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Delete } from '@element-plus/icons-vue'
import api from '@/utils/api'

// 响应式数据
const checking = ref(false)
const updating = ref(false)
const creating = ref(false)
const versionDetailVisible = ref(false)
const createVersionVisible = ref(false)
const selectedVersion = ref(null)

// 当前版本信息
const currentVersion = reactive({
  frontend: '1.0.0',
  backend: '1.0.0',
  api: '1.0.0',
  database: '1.0.0',
  releaseDate: '2024-01-01'
})

// 版本状态
const versionStatus = reactive({
  type: 'success',
  text: '最新版本'
})

// 可用更新
const availableUpdate = ref(null)
const lastCheckTime = ref('从未检查')

// 版本历史
const versionHistory = ref([
  {
    version: '1.0.0',
    title: '正式版发布',
    description: '微信小程序电商平台正式上线',
    features: [
      '✨ 完整的电商功能体系',
      '🛒 购物车和订单管理',
      '👥 用户会员系统',
      '💰 支付和充值功能',
      '📱 响应式界面设计'
    ],
    releaseDate: '2024-01-01',
    isForced: false,
    migrationRequired: false
  }
])

// 新版本表单
const newVersionForm = reactive({
  version: '',
  title: '',
  description: '',
  features: [''],
  isForced: false,
  migrationRequired: false
})

// 表单验证规则
const versionRules = {
  version: [
    { required: true, message: '请输入版本号', trigger: 'blur' },
    { pattern: /^\d+\.\d+\.\d+$/, message: '版本号格式应为 x.x.x', trigger: 'blur' }
  ],
  title: [
    { required: true, message: '请输入版本标题', trigger: 'blur' }
  ],
  description: [
    { required: true, message: '请输入版本描述', trigger: 'blur' }
  ]
}

const versionFormRef = ref(null)

// 检查更新
const checkForUpdates = async () => {
  checking.value = true
  try {
    // 模拟检查更新
    await new Promise(resolve => setTimeout(resolve, 1500))

    // 模拟发现更新
    availableUpdate.value = {
      version: '1.1.0',
      title: '重大功能更新',
      description: '修复前后台数据连接问题，新增实时同步功能',
      features: [
        '🔗 修复前后台数据断开连接问题',
        '🛒 修复购物车数据丢失Bug',
        '⚡ 新增实时数据同步功能',
        '🎨 优化用户界面体验',
        '🛡️ 加强数据安全防护'
      ],
      releaseDate: '2024-01-15',
      isForced: true,
      migrationRequired: true
    }

    lastCheckTime.value = new Date().toLocaleString()
    versionStatus.type = 'warning'
    versionStatus.text = '有可用更新'

    ElMessage.success('发现新版本更新')
  } catch (error) {
    ElMessage.error('检查更新失败: ' + error.message)
  } finally {
    checking.value = false
  }
}

// 执行更新
const performUpdate = async () => {
  try {
    const result = await ElMessageBox.confirm(
      `确定要更新到版本 ${availableUpdate.value.version} 吗？\\n\\n${availableUpdate.value.description}`,
      '确认更新',
      {
        confirmButtonText: '立即更新',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    if (result === 'confirm') {
      updating.value = true

      // 模拟更新过程
      ElMessage.info('正在下载更新...')
      await new Promise(resolve => setTimeout(resolve, 2000))

      ElMessage.info('正在安装更新...')
      await new Promise(resolve => setTimeout(resolve, 2000))

      if (availableUpdate.value.migrationRequired) {
        ElMessage.info('正在进行数据迁移...')
        await new Promise(resolve => setTimeout(resolve, 1500))
      }

      // 更新成功
      currentVersion.frontend = availableUpdate.value.version
      currentVersion.backend = availableUpdate.value.version
      currentVersion.api = availableUpdate.value.version
      currentVersion.database = availableUpdate.value.version
      currentVersion.releaseDate = new Date().toISOString().split('T')[0]

      // 添加到历史记录
      versionHistory.value.unshift({...availableUpdate.value})

      availableUpdate.value = null
      versionStatus.type = 'success'
      versionStatus.text = '最新版本'

      ElMessage.success('更新完成！系统将在5秒后重启...')

      setTimeout(() => {
        location.reload()
      }, 5000)
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('更新失败: ' + error.message)
    }
  } finally {
    updating.value = false
  }
}

// 推迟更新
const postponeUpdate = () => {
  ElMessage.info('已设置稍后提醒，将在明天再次提醒您')
}

// 显示版本详情
const showVersionDetails = (version) => {
  selectedVersion.value = version
  versionDetailVisible.value = true
}

// 获取时间轴类型
const getTimelineType = (version) => {
  if (version.version === currentVersion.frontend) return 'primary'
  if (version.isForced) return 'danger'
  return 'success'
}

// 添加功能
const addFeature = () => {
  newVersionForm.features.push('')
}

// 移除功能
const removeFeature = (index) => {
  if (newVersionForm.features.length > 1) {
    newVersionForm.features.splice(index, 1)
  }
}

// 创建新版本
const submitNewVersion = async () => {
  try {
    await versionFormRef.value.validate()

    creating.value = true

    // 过滤空的功能项
    const features = newVersionForm.features.filter(f => f.trim())

    const newVersion = {
      ...newVersionForm,
      features,
      releaseDate: new Date().toISOString().split('T')[0]
    }

    // 模拟创建版本
    await new Promise(resolve => setTimeout(resolve, 1000))

    versionHistory.value.unshift(newVersion)

    // 重置表单
    Object.assign(newVersionForm, {
      version: '',
      title: '',
      description: '',
      features: [''],
      isForced: false,
      migrationRequired: false
    })

    createVersionVisible.value = false
    ElMessage.success('新版本创建成功')
  } catch (error) {
    console.error('创建版本失败:', error)
  } finally {
    creating.value = false
  }
}

// 组件挂载时加载数据
onMounted(() => {
  lastCheckTime.value = new Date().toLocaleString()
})
</script>

<style scoped>
.version-management {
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

.version-card,
.update-card,
.history-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.version-info-grid {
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

.update-content {
  display: flex;
  gap: 30px;
  align-items: flex-start;
}

.update-info {
  flex: 1;
}

.update-info h3 {
  margin: 0 0 12px 0;
  color: #303133;
}

.update-description {
  margin: 0 0 20px 0;
  color: #606266;
  line-height: 1.6;
}

.update-features h4 {
  margin: 0 0 8px 0;
  color: #303133;
  font-size: 14px;
}

.update-features ul {
  margin: 0;
  padding-left: 20px;
  color: #606266;
}

.update-features li {
  margin-bottom: 4px;
}

.update-meta {
  margin-top: 16px;
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.update-actions {
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 140px;
}

.timeline-card {
  margin-top: 8px;
}

.timeline-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 8px;
}

.timeline-header h4 {
  margin: 0;
  color: #303133;
}

.timeline-tags {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.timeline-description {
  margin: 0 0 12px 0;
  color: #606266;
  line-height: 1.5;
}

.timeline-features ul {
  margin: 0;
  padding-left: 20px;
  color: #606266;
}

.timeline-features li {
  margin-bottom: 2px;
}

.version-detail {
  max-height: 500px;
  overflow-y: auto;
}

.detail-section {
  margin-bottom: 24px;
}

.detail-section h4 {
  margin: 0 0 12px 0;
  color: #303133;
  font-size: 16px;
}

.detail-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
}

.detail-item {
  display: flex;
  gap: 8px;
}

.detail-label {
  color: #909399;
  font-weight: 500;
  min-width: 80px;
}

.detail-value {
  color: #303133;
  flex: 1;
}

.detail-section ul {
  margin: 0;
  padding-left: 20px;
  color: #606266;
}

.detail-section li {
  margin-bottom: 6px;
  line-height: 1.5;
}

.features-input {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.feature-input {
  width: 100%;
}
</style>