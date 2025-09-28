<template>
  <div class="data-backup">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-content">
        <div>
          <h1>数据备份与恢复</h1>
          <p class="page-description">全面的数据库备份、文件备份和系统恢复管理</p>
        </div>
        <div class="header-actions">
          <el-button type="primary" @click="showCreateBackupDialog = true">
            <el-icon><FolderAdd /></el-icon>
            立即备份
          </el-button>
          <el-button type="warning" @click="showFactoryResetDialog = true">
            <el-icon><RefreshRight /></el-icon>
            恢复出厂设置
          </el-button>
          <el-button @click="refreshData">
            <el-icon><Refresh /></el-icon>
            刷新
          </el-button>
        </div>
      </div>
    </div>

    <!-- 统计卡片 -->
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon database">
          <el-icon><Database /></el-icon>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ stats.totalBackups }}</div>
          <div class="stat-label">备份总数</div>
          <div class="stat-trend positive">
            <el-icon><TrendCharts /></el-icon>
            +{{ stats.backupsGrowth }}个本月
          </div>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon success">
          <el-icon><SuccessFilled /></el-icon>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ stats.lastBackup }}小时前</div>
          <div class="stat-label">最近备份</div>
          <div class="stat-trend positive">备份成功</div>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon storage">
          <el-icon><Box /></el-icon>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ stats.backupSize }}GB</div>
          <div class="stat-label">备份总大小</div>
          <div class="stat-trend neutral">{{ stats.storageUsed }}% 已使用</div>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon auto">
          <el-icon><Clock /></el-icon>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ stats.autoBackupStatus ? '已开启' : '已关闭' }}</div>
          <div class="stat-label">自动备份</div>
          <div class="stat-trend" :class="stats.autoBackupStatus ? 'positive' : 'negative'">
            每日{{ stats.autoBackupTime }}:00
          </div>
        </div>
      </div>
    </div>

    <!-- 功能操作区 -->
    <el-row :gutter="20">
      <!-- 备份管理 -->
      <el-col :span="16">
        <el-card class="backup-card">
          <template #header>
            <div class="card-header">
              <span>备份记录</span>
              <div class="header-controls">
                <el-select v-model="filterType" placeholder="备份类型" style="width: 120px; margin-right: 10px;">
                  <el-option label="全部" value="all" />
                  <el-option label="自动备份" value="auto" />
                  <el-option label="手动备份" value="manual" />
                  <el-option label="系统备份" value="system" />
                </el-select>
                <el-button @click="exportBackupReport">
                  <el-icon><Download /></el-icon>
                  导出报告
                </el-button>
              </div>
            </div>
          </template>

          <el-table :data="filteredBackupList" v-loading="loading" style="width: 100%">
            <el-table-column type="index" label="#" width="50" />
            <el-table-column prop="name" label="备份名称" min-width="200">
              <template #default="{ row }">
                <div class="backup-name">
                  <el-icon class="backup-icon"><FolderOpened /></el-icon>
                  {{ row.name }}
                </div>
              </template>
            </el-table-column>
            <el-table-column prop="type" label="类型" width="100">
              <template #default="{ row }">
                <el-tag :type="getBackupTypeTag(row.type)" size="small">
                  {{ getBackupTypeText(row.type) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="size" label="大小" width="100" align="center">
              <template #default="{ row }">
                {{ formatFileSize(row.size) }}
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态" width="100" align="center">
              <template #default="{ row }">
                <el-tag :type="row.status === 'success' ? 'success' : row.status === 'failed' ? 'danger' : 'warning'" size="small">
                  {{ getStatusText(row.status) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="createTime" label="创建时间" width="160" align="center">
              <template #default="{ row }">
                {{ formatTime(row.createTime) }}
              </template>
            </el-table-column>
            <el-table-column label="操作" width="200" align="center">
              <template #default="{ row }">
                <el-button type="primary" text @click="viewBackupDetails(row)">
                  详情
                </el-button>
                <el-button type="warning" text @click="restoreBackup(row)" :disabled="row.status !== 'success'">
                  恢复
                </el-button>
                <el-button type="success" text @click="downloadBackup(row)" :disabled="row.status !== 'success'">
                  下载
                </el-button>
                <el-button type="danger" text @click="deleteBackup(row)">
                  删除
                </el-button>
              </template>
            </el-table-column>
          </el-table>

          <div class="pagination-wrapper">
            <el-pagination
              v-model:current-page="currentPage"
              v-model:page-size="pageSize"
              :page-sizes="[10, 20, 50, 100]"
              :total="totalBackups"
              layout="total, sizes, prev, pager, next, jumper"
              @size-change="handleSizeChange"
              @current-change="handleCurrentChange"
            />
          </div>
        </el-card>
      </el-col>

      <!-- 设置面板 -->
      <el-col :span="8">
        <el-card class="settings-card">
          <template #header>
            <span>备份设置</span>
          </template>

          <div class="setting-section">
            <h4>自动备份</h4>
            <div class="setting-item">
              <el-switch v-model="backupSettings.autoBackup" @change="updateAutoBackup" />
              <span>启用自动备份</span>
            </div>
            <div class="setting-item" v-if="backupSettings.autoBackup">
              <span>备份时间：</span>
              <el-time-picker v-model="backupSettings.backupTime" format="HH:mm" @change="updateBackupTime" />
            </div>
            <div class="setting-item" v-if="backupSettings.autoBackup">
              <span>备份频率：</span>
              <el-select v-model="backupSettings.frequency" @change="updateFrequency">
                <el-option label="每日" value="daily" />
                <el-option label="每周" value="weekly" />
                <el-option label="每月" value="monthly" />
              </el-select>
            </div>
          </div>

          <el-divider />

          <div class="setting-section">
            <h4>备份保留</h4>
            <div class="setting-item">
              <span>保留天数：</span>
              <el-input-number
                v-model="backupSettings.retentionDays"
                :min="1"
                :max="365"
                @change="updateRetentionDays"
              />
            </div>
            <div class="setting-item">
              <span>最大备份数：</span>
              <el-input-number
                v-model="backupSettings.maxBackups"
                :min="1"
                :max="100"
                @change="updateMaxBackups"
              />
            </div>
          </div>

          <el-divider />

          <div class="setting-section">
            <h4>存储设置</h4>
            <div class="setting-item">
              <el-radio-group v-model="backupSettings.storageType" @change="updateStorageType">
                <el-radio label="local">本地存储</el-radio>
                <el-radio label="cloud">云存储</el-radio>
              </el-radio-group>
            </div>
            <div class="setting-item" v-if="backupSettings.storageType === 'cloud'">
              <span>云存储配置：</span>
              <el-button text @click="showCloudConfig = true">配置</el-button>
            </div>
          </div>

          <el-divider />

          <div class="quick-actions">
            <h4>快速操作</h4>
            <el-button type="primary" block @click="createManualBackup" :loading="creating">
              <el-icon><DocumentAdd /></el-icon>
              创建手动备份
            </el-button>
            <el-button type="warning" block @click="verifyAllBackups" :loading="verifying">
              <el-icon><CircleCheck /></el-icon>
              验证所有备份
            </el-button>
            <el-button type="info" block @click="cleanOldBackups" :loading="cleaning">
              <el-icon><Delete /></el-icon>
              清理旧备份
            </el-button>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 创建备份对话框 -->
    <el-dialog v-model="showCreateBackupDialog" title="创建数据备份" width="600px">
      <el-form :model="backupForm" label-width="100px">
        <el-form-item label="备份名称">
          <el-input v-model="backupForm.name" placeholder="请输入备份名称" />
        </el-form-item>
        <el-form-item label="备份类型">
          <el-radio-group v-model="backupForm.type">
            <el-radio label="full">完整备份</el-radio>
            <el-radio label="incremental">增量备份</el-radio>
            <el-radio label="differential">差异备份</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="备份内容">
          <el-checkbox-group v-model="backupForm.content">
            <el-checkbox label="database">数据库</el-checkbox>
            <el-checkbox label="files">文件系统</el-checkbox>
            <el-checkbox label="config">配置文件</el-checkbox>
            <el-checkbox label="logs">日志文件</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
        <el-form-item label="压缩选项">
          <el-switch v-model="backupForm.compress" />
          <span style="margin-left: 10px;">启用压缩</span>
        </el-form-item>
        <el-form-item label="加密选项">
          <el-switch v-model="backupForm.encrypt" />
          <span style="margin-left: 10px;">启用加密</span>
        </el-form-item>
        <el-form-item label="备份描述">
          <el-input v-model="backupForm.description" type="textarea" rows="3" placeholder="请输入备份描述" />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="showCreateBackupDialog = false">取消</el-button>
        <el-button type="primary" @click="executeBackup" :loading="creating">
          开始备份
        </el-button>
      </template>
    </el-dialog>

    <!-- 恢复出厂设置对话框 -->
    <el-dialog v-model="showFactoryResetDialog" title="恢复出厂设置" width="500px">
      <div class="factory-reset-warning">
        <el-alert
          title="警告：此操作将清除所有数据！"
          type="error"
          description="恢复出厂设置将删除所有用户数据、订单记录、商品信息等，此操作不可逆转！"
          show-icon
          :closable="false"
        />
      </div>

      <div class="reset-options">
        <h4>重置选项：</h4>
        <el-checkbox-group v-model="resetForm.options">
          <el-checkbox label="users">用户数据</el-checkbox>
          <el-checkbox label="products">商品数据</el-checkbox>
          <el-checkbox label="orders">订单数据</el-checkbox>
          <el-checkbox label="settings">系统设置</el-checkbox>
          <el-checkbox label="files">文件数据</el-checkbox>
        </el-checkbox-group>
      </div>

      <div class="confirmation-input">
        <p>请输入 <strong>RESET</strong> 来确认操作：</p>
        <el-input v-model="resetConfirmation" placeholder="输入 RESET 确认" />
      </div>

      <template #footer>
        <el-button @click="showFactoryResetDialog = false">取消</el-button>
        <el-button
          type="danger"
          @click="executeFactoryReset"
          :disabled="resetConfirmation !== 'RESET'"
          :loading="resetting"
        >
          确认重置
        </el-button>
      </template>
    </el-dialog>

    <!-- 备份详情对话框 -->
    <el-dialog v-model="showBackupDetails" title="备份详情" width="700px">
      <div v-if="selectedBackup" class="backup-details">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="备份名称">{{ selectedBackup.name }}</el-descriptions-item>
          <el-descriptions-item label="备份类型">{{ getBackupTypeText(selectedBackup.type) }}</el-descriptions-item>
          <el-descriptions-item label="文件大小">{{ formatFileSize(selectedBackup.size) }}</el-descriptions-item>
          <el-descriptions-item label="创建时间">{{ formatTime(selectedBackup.createTime) }}</el-descriptions-item>
          <el-descriptions-item label="备份状态">
            <el-tag :type="selectedBackup.status === 'success' ? 'success' : 'danger'">
              {{ getStatusText(selectedBackup.status) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="压缩率">{{ selectedBackup.compressionRatio }}%</el-descriptions-item>
          <el-descriptions-item label="备份内容" :span="2">
            <el-tag v-for="item in selectedBackup.content" :key="item" style="margin-right: 5px;">
              {{ getContentText(item) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="文件路径" :span="2">{{ selectedBackup.filePath }}</el-descriptions-item>
          <el-descriptions-item label="MD5校验" :span="2">{{ selectedBackup.md5Hash }}</el-descriptions-item>
          <el-descriptions-item label="备份描述" :span="2">{{ selectedBackup.description || '无描述' }}</el-descriptions-item>
        </el-descriptions>

        <div class="backup-actions" style="margin-top: 20px;">
          <el-button type="primary" @click="downloadBackup(selectedBackup)">
            <el-icon><Download /></el-icon>
            下载备份
          </el-button>
          <el-button type="warning" @click="restoreBackup(selectedBackup)">
            <el-icon><RefreshLeft /></el-icon>
            恢复数据
          </el-button>
          <el-button type="info" @click="verifyBackup(selectedBackup)">
            <el-icon><CircleCheck /></el-icon>
            验证完整性
          </el-button>
        </div>
      </div>
    </el-dialog>

    <!-- 云存储配置对话框 -->
    <el-dialog v-model="showCloudConfig" title="云存储配置" width="500px">
      <el-form :model="cloudConfig" label-width="80px">
        <el-form-item label="存储类型">
          <el-select v-model="cloudConfig.provider">
            <el-option label="阿里云OSS" value="aliyun" />
            <el-option label="腾讯云COS" value="tencent" />
            <el-option label="AWS S3" value="aws" />
            <el-option label="七牛云" value="qiniu" />
          </el-select>
        </el-form-item>
        <el-form-item label="访问密钥">
          <el-input v-model="cloudConfig.accessKey" placeholder="Access Key" />
        </el-form-item>
        <el-form-item label="秘密密钥">
          <el-input v-model="cloudConfig.secretKey" type="password" placeholder="Secret Key" />
        </el-form-item>
        <el-form-item label="存储桶">
          <el-input v-model="cloudConfig.bucket" placeholder="Bucket Name" />
        </el-form-item>
        <el-form-item label="区域">
          <el-input v-model="cloudConfig.region" placeholder="Region" />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="showCloudConfig = false">取消</el-button>
        <el-button type="primary" @click="testCloudConnection">测试连接</el-button>
        <el-button type="primary" @click="saveCloudConfig">保存配置</el-button>
      </template>
    </el-dialog>

    <!-- 进度对话框 -->
    <el-dialog v-model="showProgress" title="操作进度" width="400px" :close-on-click-modal="false">
      <div class="progress-content">
        <el-progress :percentage="progressPercent" :status="progressStatus" />
        <p>{{ progressText }}</p>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, nextTick } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  FolderAdd,
  RefreshRight,
  Refresh,
  Database,
  SuccessFilled,
  Box,
  Clock,
  TrendCharts,
  Download,
  FolderOpened,
  DocumentAdd,
  CircleCheck,
  Delete,
  RefreshLeft
} from '@element-plus/icons-vue'

// 响应式数据
const loading = ref(false)
const creating = ref(false)
const verifying = ref(false)
const cleaning = ref(false)
const resetting = ref(false)

// 分页数据
const currentPage = ref(1)
const pageSize = ref(10)
const totalBackups = ref(0)
const filterType = ref('all')

// 对话框状态
const showCreateBackupDialog = ref(false)
const showFactoryResetDialog = ref(false)
const showBackupDetails = ref(false)
const showCloudConfig = ref(false)
const showProgress = ref(false)

// 进度相关
const progressPercent = ref(0)
const progressStatus = ref('')
const progressText = ref('')

// 选中的备份
const selectedBackup = ref(null)

// 重置确认
const resetConfirmation = ref('')

// 统计数据
const stats = reactive({
  totalBackups: 156,
  backupsGrowth: 8,
  lastBackup: 2,
  backupSize: 24.8,
  storageUsed: 65,
  autoBackupStatus: true,
  autoBackupTime: 2
})

// 备份设置
const backupSettings = reactive({
  autoBackup: true,
  backupTime: new Date(),
  frequency: 'daily',
  retentionDays: 30,
  maxBackups: 10,
  storageType: 'local'
})

// 备份表单
const backupForm = reactive({
  name: '',
  type: 'full',
  content: ['database', 'files'],
  compress: true,
  encrypt: false,
  description: ''
})

// 重置表单
const resetForm = reactive({
  options: []
})

// 云存储配置
const cloudConfig = reactive({
  provider: 'aliyun',
  accessKey: '',
  secretKey: '',
  bucket: '',
  region: ''
})

// 备份列表数据
const backupList = ref([
  {
    id: 1,
    name: 'system_backup_20240128_020000',
    type: 'auto',
    size: 1024 * 1024 * 1024 * 2.5, // 2.5GB
    status: 'success',
    createTime: '2024-01-28 02:00:00',
    content: ['database', 'files', 'config'],
    filePath: '/backup/system_backup_20240128_020000.tar.gz',
    md5Hash: 'e3b0c44298fc1c149afbf4c8996fb924',
    compressionRatio: 65,
    description: '自动系统备份'
  },
  {
    id: 2,
    name: 'manual_backup_20240127_150000',
    type: 'manual',
    size: 1024 * 1024 * 1024 * 1.8, // 1.8GB
    status: 'success',
    createTime: '2024-01-27 15:00:00',
    content: ['database', 'config'],
    filePath: '/backup/manual_backup_20240127_150000.tar.gz',
    md5Hash: 'a2b0c44298fc1c149afbf4c8996fb924',
    compressionRatio: 70,
    description: '升级前手动备份'
  },
  {
    id: 3,
    name: 'emergency_backup_20240126_090000',
    type: 'system',
    size: 1024 * 1024 * 1024 * 3.2, // 3.2GB
    status: 'success',
    createTime: '2024-01-26 09:00:00',
    content: ['database', 'files', 'config', 'logs'],
    filePath: '/backup/emergency_backup_20240126_090000.tar.gz',
    md5Hash: 'b3c0c44298fc1c149afbf4c8996fb924',
    compressionRatio: 60,
    description: '紧急备份'
  },
  {
    id: 4,
    name: 'database_backup_20240125_080000',
    type: 'manual',
    size: 1024 * 1024 * 512, // 512MB
    status: 'failed',
    createTime: '2024-01-25 08:00:00',
    content: ['database'],
    filePath: '/backup/database_backup_20240125_080000.sql.gz',
    md5Hash: '',
    compressionRatio: 0,
    description: '数据库备份失败'
  },
  {
    id: 5,
    name: 'files_backup_20240124_120000',
    type: 'manual',
    size: 1024 * 1024 * 1024 * 0.8, // 0.8GB
    status: 'success',
    createTime: '2024-01-24 12:00:00',
    content: ['files'],
    filePath: '/backup/files_backup_20240124_120000.tar.gz',
    md5Hash: 'c4d0c44298fc1c149afbf4c8996fb924',
    compressionRatio: 75,
    description: '文件系统备份'
  }
])

// 计算属性
const filteredBackupList = computed(() => {
  let filtered = backupList.value

  if (filterType.value !== 'all') {
    filtered = filtered.filter(item => item.type === filterType.value)
  }

  totalBackups.value = filtered.length
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filtered.slice(start, end)
})

// 工具函数
const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

const formatTime = (time: string): string => {
  return new Date(time).toLocaleString('zh-CN')
}

const getBackupTypeTag = (type: string): string => {
  const typeMap = {
    'auto': 'success',
    'manual': 'primary',
    'system': 'warning'
  }
  return typeMap[type] || 'info'
}

const getBackupTypeText = (type: string): string => {
  const textMap = {
    'auto': '自动备份',
    'manual': '手动备份',
    'system': '系统备份',
    'full': '完整备份',
    'incremental': '增量备份',
    'differential': '差异备份'
  }
  return textMap[type] || type
}

const getStatusText = (status: string): string => {
  const statusMap = {
    'success': '成功',
    'failed': '失败',
    'running': '进行中'
  }
  return statusMap[status] || status
}

const getContentText = (content: string): string => {
  const contentMap = {
    'database': '数据库',
    'files': '文件系统',
    'config': '配置文件',
    'logs': '日志文件'
  }
  return contentMap[content] || content
}

// 事件处理方法
const refreshData = async () => {
  loading.value = true
  try {
    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 1000))

    // 更新统计数据
    stats.totalBackups = backupList.value.length
    stats.lastBackup = 2
    stats.backupSize = 24.8

    ElMessage.success('数据刷新成功')
  } catch (error) {
    ElMessage.error('数据刷新失败')
  } finally {
    loading.value = false
  }
}

const createManualBackup = async () => {
  // 自动填充表单
  backupForm.name = `manual_backup_${new Date().toISOString().slice(0, 19).replace(/[-:]/g, '').replace('T', '_')}`
  backupForm.type = 'full'
  backupForm.content = ['database', 'files', 'config']
  backupForm.compress = true
  backupForm.encrypt = false
  backupForm.description = '手动创建的系统备份'

  showCreateBackupDialog.value = true
}

const executeBackup = async () => {
  if (!backupForm.name.trim()) {
    ElMessage.error('请输入备份名称')
    return
  }

  if (backupForm.content.length === 0) {
    ElMessage.error('请选择备份内容')
    return
  }

  creating.value = true
  showCreateBackupDialog.value = false
  showProgress.value = true
  progressPercent.value = 0
  progressStatus.value = ''
  progressText.value = '准备备份...'

  try {
    // 模拟备份过程
    const steps = [
      { text: '检查存储空间...', percent: 10 },
      { text: '锁定数据库...', percent: 20 },
      { text: '备份数据库...', percent: 40 },
      { text: '备份文件系统...', percent: 60 },
      { text: '压缩数据...', percent: 80 },
      { text: '验证备份完整性...', percent: 90 },
      { text: '备份完成', percent: 100 }
    ]

    for (const step of steps) {
      progressText.value = step.text
      progressPercent.value = step.percent
      await new Promise(resolve => setTimeout(resolve, 800))
    }

    // 添加新备份到列表
    const newBackup = {
      id: Date.now(),
      name: backupForm.name,
      type: 'manual',
      size: 1024 * 1024 * 1024 * (1 + Math.random() * 2), // 随机大小
      status: 'success',
      createTime: new Date().toISOString().slice(0, 19).replace('T', ' '),
      content: [...backupForm.content],
      filePath: `/backup/${backupForm.name}.tar.gz`,
      md5Hash: Math.random().toString(36).substring(2, 15),
      compressionRatio: Math.floor(60 + Math.random() * 20),
      description: backupForm.description
    }

    backupList.value.unshift(newBackup)
    stats.totalBackups++

    progressStatus.value = 'success'

    setTimeout(() => {
      showProgress.value = false
      ElMessage.success('备份创建成功！')

      // 重置表单
      Object.assign(backupForm, {
        name: '',
        type: 'full',
        content: ['database', 'files'],
        compress: true,
        encrypt: false,
        description: ''
      })
    }, 1000)

  } catch (error) {
    progressStatus.value = 'exception'
    progressText.value = '备份失败'
    ElMessage.error('备份创建失败')
  } finally {
    creating.value = false
  }
}

const executeFactoryReset = async () => {
  if (resetConfirmation.value !== 'RESET') {
    ElMessage.error('请正确输入确认文字')
    return
  }

  if (resetForm.options.length === 0) {
    ElMessage.error('请选择要重置的数据类型')
    return
  }

  resetting.value = true
  showFactoryResetDialog.value = false
  showProgress.value = true
  progressPercent.value = 0
  progressStatus.value = ''
  progressText.value = '准备重置系统...'

  try {
    const steps = [
      { text: '备份当前数据...', percent: 15 },
      { text: '清理用户数据...', percent: 30 },
      { text: '清理商品数据...', percent: 45 },
      { text: '清理订单数据...', percent: 60 },
      { text: '重置系统设置...', percent: 75 },
      { text: '清理文件数据...', percent: 90 },
      { text: '重置完成', percent: 100 }
    ]

    for (const step of steps) {
      progressText.value = step.text
      progressPercent.value = step.percent
      await new Promise(resolve => setTimeout(resolve, 1000))
    }

    progressStatus.value = 'success'

    setTimeout(() => {
      showProgress.value = false
      ElMessage.success('系统重置完成！')

      // 重置表单
      resetForm.options = []
      resetConfirmation.value = ''
    }, 1000)

  } catch (error) {
    progressStatus.value = 'exception'
    progressText.value = '重置失败'
    ElMessage.error('系统重置失败')
  } finally {
    resetting.value = false
  }
}

const viewBackupDetails = (backup: any) => {
  selectedBackup.value = backup
  showBackupDetails.value = true
}

const restoreBackup = async (backup: any) => {
  if (backup.status !== 'success') {
    ElMessage.error('无法恢复失败的备份')
    return
  }

  try {
    await ElMessageBox.confirm(
      `确定要恢复备份 "${backup.name}" 吗？这将覆盖当前数据！`,
      '确认恢复',
      {
        confirmButtonText: '确认恢复',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    showProgress.value = true
    progressPercent.value = 0
    progressStatus.value = ''
    progressText.value = '开始恢复备份...'

    const steps = [
      { text: '验证备份文件...', percent: 20 },
      { text: '停止相关服务...', percent: 40 },
      { text: '恢复数据库...', percent: 60 },
      { text: '恢复文件系统...', percent: 80 },
      { text: '重启服务...', percent: 90 },
      { text: '恢复完成', percent: 100 }
    ]

    for (const step of steps) {
      progressText.value = step.text
      progressPercent.value = step.percent
      await new Promise(resolve => setTimeout(resolve, 1000))
    }

    progressStatus.value = 'success'

    setTimeout(() => {
      showProgress.value = false
      ElMessage.success('数据恢复成功！')
    }, 1000)

  } catch {
    ElMessage.info('已取消恢复操作')
  }
}

const downloadBackup = (backup: any) => {
  if (backup.status !== 'success') {
    ElMessage.error('无法下载失败的备份')
    return
  }

  // 模拟下载
  const link = document.createElement('a')
  link.href = `#download-${backup.id}`
  link.download = `${backup.name}.tar.gz`
  link.click()

  ElMessage.success('备份下载已开始')
}

const deleteBackup = async (backup: any) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除备份 "${backup.name}" 吗？`,
      '确认删除',
      {
        confirmButtonText: '删除',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    const index = backupList.value.findIndex(item => item.id === backup.id)
    if (index > -1) {
      backupList.value.splice(index, 1)
      stats.totalBackups--
      ElMessage.success('备份删除成功')
    }
  } catch {
    ElMessage.info('已取消删除操作')
  }
}

const verifyBackup = async (backup: any) => {
  ElMessage.info('正在验证备份完整性...')

  // 模拟验证过程
  setTimeout(() => {
    ElMessage.success('备份完整性验证通过')
  }, 2000)
}

const verifyAllBackups = async () => {
  verifying.value = true

  try {
    await new Promise(resolve => setTimeout(resolve, 3000))
    ElMessage.success('所有备份验证完成')
  } catch (error) {
    ElMessage.error('备份验证失败')
  } finally {
    verifying.value = false
  }
}

const cleanOldBackups = async () => {
  cleaning.value = true

  try {
    await new Promise(resolve => setTimeout(resolve, 2000))

    // 模拟清理旧备份
    const oldBackups = backupList.value.filter(item => {
      const createTime = new Date(item.createTime)
      const diffDays = (Date.now() - createTime.getTime()) / (1000 * 60 * 60 * 24)
      return diffDays > backupSettings.retentionDays
    })

    if (oldBackups.length > 0) {
      oldBackups.forEach(backup => {
        const index = backupList.value.findIndex(item => item.id === backup.id)
        if (index > -1) {
          backupList.value.splice(index, 1)
          stats.totalBackups--
        }
      })
      ElMessage.success(`清理了 ${oldBackups.length} 个过期备份`)
    } else {
      ElMessage.info('没有需要清理的过期备份')
    }
  } catch (error) {
    ElMessage.error('清理备份失败')
  } finally {
    cleaning.value = false
  }
}

const exportBackupReport = async () => {
  try {
    // 准备导出数据
    const reportData = [
      ['数据备份报告', '', '', '', '', ''],
      ['备份ID', '备份名称', '备份类型', '文件大小', '创建时间', '状态', '描述'],
      ...backupList.value.map(backup => [
        backup.id,
        backup.name,
        getBackupTypeText(backup.type),
        formatFileSize(backup.size),
        formatTime(backup.createTime),
        getStatusText(backup.status),
        backup.description || '无描述'
      ]),
      ['', '', '', '', '', ''],
      ['统计信息', '', '', '', '', ''],
      ['备份总数', stats.totalBackups, '', '', '', ''],
      ['备份总大小', `${stats.backupSize}GB`, '', '', '', ''],
      ['自动备份状态', stats.autoBackupStatus ? '已开启' : '已关闭', '', '', '', ''],
      ['报告生成时间', new Date().toLocaleString('zh-CN'), '', '', '', '']
    ]

    // 添加BOM以支持中文
    const BOM = '\uFEFF'
    const csvContent = BOM + reportData.map(row =>
      row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')
    ).join('\n')

    // 创建并下载文件
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)
    link.setAttribute('href', url)
    link.setAttribute('download', `备份报告_${new Date().toLocaleDateString().replace(/\//g, '-')}.csv`)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)

    ElMessage.success('备份报告导出成功！')
  } catch (error) {
    console.error('导出备份报告失败:', error)
    ElMessage.error('导出备份报告失败，请重试')
  }
}

// 设置更新方法
const updateAutoBackup = (value: boolean) => {
  ElMessage.success(`自动备份已${value ? '开启' : '关闭'}`)
  stats.autoBackupStatus = value
}

const updateBackupTime = (time: Date) => {
  stats.autoBackupTime = time.getHours()
  ElMessage.success('备份时间已更新')
}

const updateFrequency = (frequency: string) => {
  ElMessage.success(`备份频率已设置为${frequency === 'daily' ? '每日' : frequency === 'weekly' ? '每周' : '每月'}`)
}

const updateRetentionDays = (days: number) => {
  ElMessage.success(`备份保留天数已设置为${days}天`)
}

const updateMaxBackups = (count: number) => {
  ElMessage.success(`最大备份数已设置为${count}个`)
}

const updateStorageType = (type: string) => {
  ElMessage.success(`存储类型已设置为${type === 'local' ? '本地存储' : '云存储'}`)
}

// 云存储方法
const testCloudConnection = async () => {
  ElMessage.info('正在测试云存储连接...')

  setTimeout(() => {
    ElMessage.success('云存储连接测试成功')
  }, 2000)
}

const saveCloudConfig = () => {
  ElMessage.success('云存储配置已保存')
  showCloudConfig.value = false
}

// 分页方法
const handleSizeChange = (size: number) => {
  pageSize.value = size
  currentPage.value = 1
}

const handleCurrentChange = (page: number) => {
  currentPage.value = page
}

// 生命周期
onMounted(() => {
  refreshData()
})
</script>

<style scoped lang="scss">
.data-backup {
  padding: 20px;
  background-color: #f5f7fa;
  min-height: 100vh;
}

.page-header {
  margin-bottom: 24px;

  .header-content {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    background: white;
    padding: 24px;
    border-radius: 8px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);

    h1 {
      font-size: 28px;
      color: #333;
      margin: 0 0 8px 0;
      font-weight: 600;
    }

    .page-description {
      color: #666;
      font-size: 14px;
      margin: 0;
    }

    .header-actions {
      display: flex;
      gap: 12px;
      align-items: center;
    }
  }
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 20px;
  margin-bottom: 24px;
}

.stat-card {
  background: white;
  padding: 24px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  gap: 16px;
  transition: transform 0.2s, box-shadow 0.2s;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
  }

  .stat-icon {
    width: 60px;
    height: 60px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 24px;
    color: white;

    &.database {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    }

    &.success {
      background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
    }

    &.storage {
      background: linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%);
      color: #333;
    }

    &.auto {
      background: linear-gradient(135deg, #a8edea 0%, #fed6e3 100%);
      color: #333;
    }
  }

  .stat-content {
    flex: 1;

    .stat-value {
      font-size: 24px;
      font-weight: 600;
      color: #333;
      margin-bottom: 4px;
    }

    .stat-label {
      font-size: 14px;
      color: #666;
      margin-bottom: 8px;
    }

    .stat-trend {
      display: flex;
      align-items: center;
      gap: 4px;
      font-size: 12px;
      padding: 2px 8px;
      border-radius: 12px;
      width: fit-content;

      &.positive {
        color: #52c41a;
        background: rgba(82, 196, 26, 0.1);
      }

      &.negative {
        color: #f5222d;
        background: rgba(245, 34, 45, 0.1);
      }

      &.neutral {
        color: #1890ff;
        background: rgba(24, 144, 255, 0.1);
      }
    }
  }
}

.backup-card,
.settings-card {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  border-radius: 8px;

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-weight: 600;
    color: #333;

    .header-controls {
      display: flex;
      gap: 10px;
      align-items: center;
    }
  }
}

.backup-name {
  display: flex;
  align-items: center;
  gap: 8px;

  .backup-icon {
    color: #1890ff;
  }
}

.pagination-wrapper {
  margin-top: 16px;
  display: flex;
  justify-content: center;
}

.setting-section {
  margin-bottom: 20px;

  h4 {
    font-size: 16px;
    color: #333;
    margin: 0 0 16px 0;
    font-weight: 600;
  }

  .setting-item {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 12px;
    font-size: 14px;

    span {
      color: #666;
      min-width: 80px;
    }
  }
}

.quick-actions {
  h4 {
    font-size: 16px;
    color: #333;
    margin: 0 0 16px 0;
    font-weight: 600;
  }

  .el-button {
    margin-bottom: 12px;

    &:last-child {
      margin-bottom: 0;
    }
  }
}

.factory-reset-warning {
  margin-bottom: 20px;
}

.reset-options {
  margin: 20px 0;

  h4 {
    font-size: 16px;
    color: #333;
    margin-bottom: 12px;
  }

  .el-checkbox-group {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
}

.confirmation-input {
  margin: 20px 0;

  p {
    font-size: 14px;
    color: #666;
    margin-bottom: 12px;

    strong {
      color: #f5222d;
      font-weight: 600;
    }
  }
}

.backup-details {
  .backup-actions {
    display: flex;
    gap: 12px;
    justify-content: center;
  }
}

.progress-content {
  text-align: center;

  p {
    margin-top: 16px;
    color: #666;
    font-size: 14px;
  }
}

// 响应式设计
@media (max-width: 768px) {
  .data-backup {
    padding: 12px;
  }

  .page-header .header-content {
    flex-direction: column;
    gap: 16px;
    align-items: stretch;

    .header-actions {
      justify-content: flex-end;
    }
  }

  .stats-grid {
    grid-template-columns: 1fr;
  }

  .el-row {
    margin: 0 !important;

    .el-col {
      margin-bottom: 20px;
    }
  }

  .backup-card {
    .header-controls {
      flex-direction: column;
      gap: 8px;
    }
  }

  .setting-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }

  .quick-actions .el-button {
    font-size: 12px;
  }
}

// 表格样式优化
:deep(.el-table) {
  .el-table__header {
    th {
      background-color: #fafafa;
      color: #333;
      font-weight: 600;
    }
  }

  .el-table__row {
    &:hover {
      background-color: #f8f9fa;
    }
  }
}

// 卡片样式优化
:deep(.el-card) {
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);

  .el-card__header {
    background-color: #fafafa;
    border-bottom: 1px solid #ebeef5;
    font-weight: 600;
  }

  .el-card__body {
    padding: 20px;
  }
}

// 对话框样式优化
:deep(.el-dialog) {
  border-radius: 8px;

  .el-dialog__header {
    background-color: #fafafa;
    border-bottom: 1px solid #ebeef5;
    padding: 20px 24px 16px;

    .el-dialog__title {
      font-weight: 600;
      color: #333;
    }
  }

  .el-dialog__body {
    padding: 24px;
  }

  .el-dialog__footer {
    padding: 16px 24px 24px;
    background-color: #fafafa;
    border-top: 1px solid #ebeef5;
  }
}

// 进度条样式优化
:deep(.el-progress) {
  .el-progress__text {
    font-weight: 600;
  }
}

// 描述列表样式优化
:deep(.el-descriptions) {
  .el-descriptions__header {
    margin-bottom: 16px;
  }

  .el-descriptions__title {
    font-size: 16px;
    font-weight: 600;
    color: #333;
  }

  .el-descriptions__body {
    .el-descriptions__table {
      .el-descriptions__cell {
        padding: 12px 16px;

        .el-descriptions__label {
          font-weight: 600;
          color: #333;
        }

        .el-descriptions__content {
          color: #666;
        }
      }
    }
  }
}

// 动画效果
.stat-card,
.backup-card,
.settings-card {
  animation: fadeInUp 0.5s ease-out;
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

// 滚动条样式
::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 3px;
}

::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 3px;
}

::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}
</style>