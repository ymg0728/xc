<template>
  <div class="system-logs">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-content">
        <div class="header-text">
          <h1>📋 系统日志管理</h1>
          <p class="page-description">实时监控系统运行状态，查看错误记录和用户操作日志</p>
        </div>
        <div class="header-actions">
          <el-button type="primary" @click="refreshLogs" :loading="loading">
            <el-icon><Refresh /></el-icon>
            刷新日志
          </el-button>
          <el-button type="success" @click="exportLogs">
            <el-icon><Download /></el-icon>
            导出日志
          </el-button>
          <el-button type="warning" @click="showCleanupDialog = true">
            <el-icon><Delete /></el-icon>
            清理日志
          </el-button>
        </div>
      </div>
    </div>

    <!-- 统计卡片 -->
    <div class="stats-cards">
      <div class="stats-card">
        <div class="stats-icon">
          <el-icon color="#409EFF"><Document /></el-icon>
        </div>
        <div class="stats-content">
          <div class="stats-value">{{ formatNumber(logStats.totalLogs) }}</div>
          <div class="stats-label">总日志数</div>
          <div class="stats-trend positive">
            <el-icon><TrendCharts /></el-icon>
            今日新增 {{ logStats.todayGrowth }}
          </div>
        </div>
      </div>

      <div class="stats-card error">
        <div class="stats-icon">
          <el-icon color="#F56C6C"><WarningFilled /></el-icon>
        </div>
        <div class="stats-content">
          <div class="stats-value">{{ formatNumber(logStats.errorLogs) }}</div>
          <div class="stats-label">错误日志</div>
          <div class="stats-trend negative">
            需要关注处理
          </div>
        </div>
      </div>

      <div class="stats-card warning">
        <div class="stats-icon">
          <el-icon color="#E6A23C"><Warning /></el-icon>
        </div>
        <div class="stats-content">
          <div class="stats-value">{{ formatNumber(logStats.warningLogs) }}</div>
          <div class="stats-label">警告日志</div>
          <div class="stats-trend neutral">
            建议检查
          </div>
        </div>
      </div>

      <div class="stats-card">
        <div class="stats-icon">
          <el-icon color="#67C23A"><CircleCheck /></el-icon>
        </div>
        <div class="stats-content">
          <div class="stats-value">{{ formatNumber(logStats.infoLogs) }}</div>
          <div class="stats-label">信息日志</div>
          <div class="stats-trend positive">
            系统正常运行
          </div>
        </div>
      </div>
    </div>

    <!-- 日志趋势图表 -->
    <el-card class="chart-card" shadow="hover">
      <template #header>
        <div class="card-header">
          <span>📈 日志趋势分析</span>
          <el-select v-model="chartTimeRange" style="width: 120px" @change="updateChartData">
            <el-option label="今日" value="today"></el-option>
            <el-option label="本周" value="week"></el-option>
            <el-option label="本月" value="month"></el-option>
          </el-select>
        </div>
      </template>
      <div ref="logTrendChart" style="height: 300px;"></div>
    </el-card>

    <!-- 日志过滤和搜索 -->
    <el-card class="filter-card" shadow="hover">
      <template #header>
        <span>🔍 日志过滤和搜索</span>
      </template>

      <el-row :gutter="20" class="filter-row">
        <el-col :span="6">
          <el-select v-model="logFilter.level" placeholder="日志级别" clearable @change="filterLogs">
            <el-option label="全部级别" value=""></el-option>
            <el-option label="ERROR" value="error"></el-option>
            <el-option label="WARN" value="warn"></el-option>
            <el-option label="INFO" value="info"></el-option>
            <el-option label="DEBUG" value="debug"></el-option>
          </el-select>
        </el-col>

        <el-col :span="6">
          <el-select v-model="logFilter.source" placeholder="日志来源" clearable @change="filterLogs">
            <el-option label="全部来源" value=""></el-option>
            <el-option label="用户操作" value="user"></el-option>
            <el-option label="系统内核" value="system"></el-option>
            <el-option label="数据库" value="database"></el-option>
            <el-option label="网络请求" value="network"></el-option>
            <el-option label="文件操作" value="file"></el-option>
          </el-select>
        </el-col>

        <el-col :span="6">
          <el-date-picker
            v-model="logFilter.dateRange"
            type="datetimerange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            format="YYYY-MM-DD HH:mm:ss"
            value-format="YYYY-MM-DD HH:mm:ss"
            @change="filterLogs"
          />
        </el-col>

        <el-col :span="6">
          <el-input
            v-model="logFilter.keyword"
            placeholder="搜索关键词..."
            clearable
            @input="handleSearch"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </el-col>
      </el-row>
    </el-card>

    <!-- 日志列表 -->
    <el-card class="logs-table-card" shadow="hover">
      <template #header>
        <div class="card-header">
          <span>📄 系统日志列表</span>
          <div class="table-actions">
            <el-button-group>
              <el-button
                :type="realTimeMode ? 'primary' : 'default'"
                @click="toggleRealTimeMode"
              >
                <el-icon><VideoPlay /></el-icon>
                {{ realTimeMode ? '实时模式' : '静态模式' }}
              </el-button>
              <el-button @click="clearSelection">清除选择</el-button>
              <el-button type="danger" @click="deleteSelectedLogs" :disabled="selectedLogs.length === 0">
                删除选中
              </el-button>
            </el-button-group>
          </div>
        </div>
      </template>

      <el-table
        :data="filteredLogs"
        v-loading="loading"
        @selection-change="handleSelectionChange"
        stripe
        height="500"
      >
        <el-table-column type="selection" width="55" align="center"></el-table-column>

        <el-table-column prop="timestamp" label="时间" width="180" sortable>
          <template #default="{ row }">
            <span>{{ formatDateTime(row.timestamp) }}</span>
          </template>
        </el-table-column>

        <el-table-column prop="level" label="级别" width="80" align="center">
          <template #default="{ row }">
            <el-tag
              :type="getLogLevelType(row.level)"
              size="small"
            >
              {{ row.level.toUpperCase() }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column prop="source" label="来源" width="100">
          <template #default="{ row }">
            <el-tag type="info" size="small">{{ getSourceLabel(row.source) }}</el-tag>
          </template>
        </el-table-column>

        <el-table-column prop="user" label="用户" width="120">
          <template #default="{ row }">
            <span v-if="row.user">{{ row.user }}</span>
            <span v-else class="text-muted">系统</span>
          </template>
        </el-table-column>

        <el-table-column prop="message" label="日志内容" show-overflow-tooltip>
          <template #default="{ row }">
            <span :class="['log-message', row.level]">{{ row.message }}</span>
          </template>
        </el-table-column>

        <el-table-column prop="ip" label="IP地址" width="140">
          <template #default="{ row }">
            <span v-if="row.ip">{{ row.ip }}</span>
            <span v-else class="text-muted">-</span>
          </template>
        </el-table-column>

        <el-table-column label="操作" width="120" fixed="right">
          <template #default="{ row, $index }">
            <el-button type="primary" size="small" @click="viewLogDetail(row)">
              详情
            </el-button>
            <el-button type="danger" size="small" @click="deleteLog($index)">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="pagination.currentPage"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[20, 50, 100, 200]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 系统状态监控 -->
    <el-row :gutter="20" class="monitoring-section">
      <el-col :span="12">
        <el-card shadow="hover">
          <template #header>
            <span>💾 存储空间监控</span>
          </template>
          <div class="storage-info">
            <div class="storage-item">
              <span class="storage-label">日志文件大小</span>
              <span class="storage-value">{{ storageInfo.logSize }}</span>
            </div>
            <div class="storage-item">
              <span class="storage-label">剩余空间</span>
              <span class="storage-value">{{ storageInfo.freeSpace }}</span>
            </div>
            <el-progress
              :percentage="storageInfo.usagePercent"
              :color="getStorageColor(storageInfo.usagePercent)"
              show-text
            ></el-progress>
          </div>
        </el-card>
      </el-col>

      <el-col :span="12">
        <el-card shadow="hover">
          <template #header>
            <span>⚙️ 系统性能</span>
          </template>
          <div class="performance-metrics">
            <div class="metric-item">
              <span class="metric-label">CPU 使用率</span>
              <el-progress :percentage="systemMetrics.cpu" status="success"></el-progress>
            </div>
            <div class="metric-item">
              <span class="metric-label">内存使用率</span>
              <el-progress :percentage="systemMetrics.memory" :status="systemMetrics.memory > 80 ? 'exception' : 'success'"></el-progress>
            </div>
            <div class="metric-item">
              <span class="metric-label">磁盘I/O</span>
              <el-progress :percentage="systemMetrics.diskIO" status="warning"></el-progress>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 日志详情弹窗 -->
    <el-dialog
      v-model="showLogDetail"
      title="日志详情"
      width="60%"
      center
    >
      <div v-if="currentLog" class="log-detail">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="时间">
            {{ formatDateTime(currentLog.timestamp) }}
          </el-descriptions-item>
          <el-descriptions-item label="级别">
            <el-tag :type="getLogLevelType(currentLog.level)">
              {{ currentLog.level.toUpperCase() }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="来源">
            {{ getSourceLabel(currentLog.source) }}
          </el-descriptions-item>
          <el-descriptions-item label="用户">
            {{ currentLog.user || '系统' }}
          </el-descriptions-item>
          <el-descriptions-item label="IP地址">
            {{ currentLog.ip || '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="用户代理">
            {{ currentLog.userAgent || '-' }}
          </el-descriptions-item>
        </el-descriptions>

        <div class="log-content">
          <h4>日志内容</h4>
          <el-input
            type="textarea"
            :model-value="currentLog.message"
            :rows="6"
            readonly
          ></el-input>
        </div>

        <div v-if="currentLog.stackTrace" class="stack-trace">
          <h4>堆栈跟踪</h4>
          <el-input
            type="textarea"
            :model-value="currentLog.stackTrace"
            :rows="8"
            readonly
          ></el-input>
        </div>
      </div>
    </el-dialog>

    <!-- 日志清理对话框 -->
    <el-dialog
      v-model="showCleanupDialog"
      title="日志清理"
      width="50%"
      center
    >
      <div class="cleanup-options">
        <el-form :model="cleanupForm" label-width="120px">
          <el-form-item label="清理规则">
            <el-radio-group v-model="cleanupForm.rule">
              <el-radio label="by_date">按日期清理</el-radio>
              <el-radio label="by_size">按大小清理</el-radio>
              <el-radio label="by_level">按级别清理</el-radio>
            </el-radio-group>
          </el-form-item>

          <el-form-item v-if="cleanupForm.rule === 'by_date'" label="保留天数">
            <el-input-number
              v-model="cleanupForm.days"
              :min="1"
              :max="365"
              placeholder="保留最近N天的日志"
            ></el-input-number>
          </el-form-item>

          <el-form-item v-if="cleanupForm.rule === 'by_size'" label="最大容量">
            <el-select v-model="cleanupForm.maxSize">
              <el-option label="100MB" value="100"></el-option>
              <el-option label="500MB" value="500"></el-option>
              <el-option label="1GB" value="1000"></el-option>
              <el-option label="5GB" value="5000"></el-option>
            </el-select>
          </el-form-item>

          <el-form-item v-if="cleanupForm.rule === 'by_level'" label="清理级别">
            <el-checkbox-group v-model="cleanupForm.levels">
              <el-checkbox label="debug">Debug</el-checkbox>
              <el-checkbox label="info">Info</el-checkbox>
              <el-checkbox label="warn">Warning</el-checkbox>
              <el-checkbox label="error">Error</el-checkbox>
            </el-checkbox-group>
          </el-form-item>

          <el-form-item label="备份清理的日志">
            <el-switch v-model="cleanupForm.backup"></el-switch>
          </el-form-item>
        </el-form>

        <el-alert
          title="警告"
          type="warning"
          description="清理操作不可逆，请确认操作无误后再执行。"
          show-icon
          :closable="false"
        ></el-alert>
      </div>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="showCleanupDialog = false">取消</el-button>
          <el-button type="primary" @click="executeCleanup" :loading="cleanupLoading">
            执行清理
          </el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, nextTick, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import * as echarts from 'echarts'
import {
  Refresh,
  Download,
  Delete,
  Document,
  WarningFilled,
  Warning,
  CircleCheck,
  TrendCharts,
  Search,
  VideoPlay
} from '@element-plus/icons-vue'

// 日志类型定义
interface LogEntry {
  id: string
  timestamp: string
  level: 'error' | 'warn' | 'info' | 'debug'
  source: string
  user?: string
  ip?: string
  userAgent?: string
  message: string
  stackTrace?: string
}

interface LogStats {
  totalLogs: number
  errorLogs: number
  warningLogs: number
  infoLogs: number
  todayGrowth: number
}

interface LogFilter {
  level: string
  source: string
  dateRange: string[]
  keyword: string
}

interface CleanupForm {
  rule: 'by_date' | 'by_size' | 'by_level'
  days: number
  maxSize: string
  levels: string[]
  backup: boolean
}

// 响应式数据
const loading = ref(false)
const realTimeMode = ref(false)
const showLogDetail = ref(false)
const showCleanupDialog = ref(false)
const cleanupLoading = ref(false)
const currentLog = ref<LogEntry | null>(null)
const selectedLogs = ref<LogEntry[]>([])
const logTrendChart = ref<HTMLElement>()
const chartTimeRange = ref('today')

// 日志统计数据
const logStats = reactive<LogStats>({
  totalLogs: 156789,
  errorLogs: 1234,
  warningLogs: 5678,
  infoLogs: 149877,
  todayGrowth: 2847
})

// 系统指标
const systemMetrics = reactive({
  cpu: 45,
  memory: 67,
  diskIO: 23
})

// 存储信息
const storageInfo = reactive({
  logSize: '2.3 GB',
  freeSpace: '45.7 GB',
  usagePercent: 35
})

// 日志过滤条件
const logFilter = reactive<LogFilter>({
  level: '',
  source: '',
  dateRange: [],
  keyword: ''
})

// 清理表单
const cleanupForm = reactive<CleanupForm>({
  rule: 'by_date',
  days: 30,
  maxSize: '1000',
  levels: ['debug'],
  backup: true
})

// 分页
const pagination = reactive({
  currentPage: 1,
  pageSize: 50,
  total: 0
})

// 模拟日志数据
const logs = ref<LogEntry[]>([])

// 计算属性
const filteredLogs = computed(() => {
  let result = logs.value

  // 按级别过滤
  if (logFilter.level) {
    result = result.filter(log => log.level === logFilter.level)
  }

  // 按来源过滤
  if (logFilter.source) {
    result = result.filter(log => log.source === logFilter.source)
  }

  // 按关键词过滤
  if (logFilter.keyword) {
    const keyword = logFilter.keyword.toLowerCase()
    result = result.filter(log =>
      log.message.toLowerCase().includes(keyword) ||
      (log.user && log.user.toLowerCase().includes(keyword)) ||
      (log.ip && log.ip.includes(keyword))
    )
  }

  // 按日期范围过滤
  if (logFilter.dateRange && logFilter.dateRange.length === 2) {
    const [startDate, endDate] = logFilter.dateRange
    result = result.filter(log => {
      const logDate = new Date(log.timestamp)
      return logDate >= new Date(startDate) && logDate <= new Date(endDate)
    })
  }

  pagination.total = result.length
  const start = (pagination.currentPage - 1) * pagination.pageSize
  const end = start + pagination.pageSize
  return result.slice(start, end)
})

// 生成模拟日志数据
const generateMockLogs = (): LogEntry[] => {
  const levels: Array<'error' | 'warn' | 'info' | 'debug'> = ['error', 'warn', 'info', 'debug']
  const sources = ['user', 'system', 'database', 'network', 'file']
  const users = ['admin', 'user123', 'test_user', null]
  const ips = ['192.168.1.100', '10.0.0.50', '172.16.1.25', null]

  const messages = {
    error: [
      '数据库连接失败',
      '文件读取权限不足',
      '用户认证失败',
      '网络请求超时',
      '内存溢出错误'
    ],
    warn: [
      '磁盘空间不足',
      '缓存命中率较低',
      'API调用频率过高',
      '配置文件缺少参数',
      '用户会话即将过期'
    ],
    info: [
      '用户登录成功',
      '数据备份完成',
      '系统启动完成',
      '定时任务执行',
      '用户退出登录'
    ],
    debug: [
      '调试信息输出',
      '变量值检查',
      '函数调用追踪',
      '性能测试数据',
      '内存使用情况'
    ]
  }

  const result: LogEntry[] = []
  const now = new Date()

  for (let i = 0; i < 1000; i++) {
    const level = levels[Math.floor(Math.random() * levels.length)]
    const source = sources[Math.floor(Math.random() * sources.length)]
    const user = users[Math.floor(Math.random() * users.length)]
    const ip = ips[Math.floor(Math.random() * ips.length)]
    const message = messages[level][Math.floor(Math.random() * messages[level].length)]

    // 生成最近7天的随机时间
    const timestamp = new Date(now.getTime() - Math.random() * 7 * 24 * 60 * 60 * 1000)

    result.push({
      id: `log_${i + 1}`,
      timestamp: timestamp.toISOString(),
      level,
      source,
      user,
      ip,
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      message,
      stackTrace: level === 'error' ? `Error at line ${Math.floor(Math.random() * 100)}\n  at function ${Math.floor(Math.random() * 10)}` : undefined
    })
  }

  return result.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
}

// 初始化图表
const initChart = () => {
  if (!logTrendChart.value) return

  const chart = echarts.init(logTrendChart.value)

  const option = {
    title: {
      text: '日志趋势',
      left: 'center',
      textStyle: {
        fontSize: 16
      }
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'cross'
      }
    },
    legend: {
      data: ['ERROR', 'WARN', 'INFO', 'DEBUG'],
      bottom: '5%'
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '15%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: generateTimeLabels()
    },
    yAxis: {
      type: 'value',
      name: '日志数量'
    },
    series: [
      {
        name: 'ERROR',
        type: 'line',
        stack: 'Total',
        areaStyle: {},
        emphasis: { focus: 'series' },
        data: generateRandomData(),
        itemStyle: { color: '#F56C6C' }
      },
      {
        name: 'WARN',
        type: 'line',
        stack: 'Total',
        areaStyle: {},
        emphasis: { focus: 'series' },
        data: generateRandomData(),
        itemStyle: { color: '#E6A23C' }
      },
      {
        name: 'INFO',
        type: 'line',
        stack: 'Total',
        areaStyle: {},
        emphasis: { focus: 'series' },
        data: generateRandomData(),
        itemStyle: { color: '#409EFF' }
      },
      {
        name: 'DEBUG',
        type: 'line',
        stack: 'Total',
        areaStyle: {},
        emphasis: { focus: 'series' },
        data: generateRandomData(),
        itemStyle: { color: '#909399' }
      }
    ]
  }

  chart.setOption(option)

  // 响应式处理
  window.addEventListener('resize', () => {
    chart.resize()
  })
}

// 生成时间标签
const generateTimeLabels = () => {
  const labels = []
  const now = new Date()

  for (let i = 23; i >= 0; i--) {
    const time = new Date(now.getTime() - i * 60 * 60 * 1000)
    labels.push(time.getHours().toString().padStart(2, '0') + ':00')
  }

  return labels
}

// 生成随机数据
const generateRandomData = () => {
  return Array.from({ length: 24 }, () => Math.floor(Math.random() * 100))
}

// 工具函数
const formatNumber = (num: number): string => {
  return num.toLocaleString()
}

const formatDateTime = (dateStr: string): string => {
  return new Date(dateStr).toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
}

const getLogLevelType = (level: string) => {
  const types: Record<string, string> = {
    error: 'danger',
    warn: 'warning',
    info: 'primary',
    debug: 'info'
  }
  return types[level] || 'info'
}

const getSourceLabel = (source: string): string => {
  const labels: Record<string, string> = {
    user: '用户操作',
    system: '系统内核',
    database: '数据库',
    network: '网络请求',
    file: '文件操作'
  }
  return labels[source] || source
}

const getStorageColor = (percent: number) => {
  if (percent < 60) return '#67C23A'
  if (percent < 80) return '#E6A23C'
  return '#F56C6C'
}

// 事件处理函数
const refreshLogs = async () => {
  loading.value = true
  try {
    // 模拟刷新延迟
    await new Promise(resolve => setTimeout(resolve, 1000))
    logs.value = generateMockLogs()
    pagination.currentPage = 1
    ElMessage.success('日志数据已刷新')
  } catch (error) {
    ElMessage.error('刷新失败')
  } finally {
    loading.value = false
  }
}

const exportLogs = () => {
  try {
    const csvContent = generateCSVContent()
    downloadCSV(csvContent, `system_logs_${new Date().toISOString().split('T')[0]}.csv`)
    ElMessage.success('日志导出成功')
  } catch (error) {
    ElMessage.error('导出失败')
  }
}

const generateCSVContent = (): string => {
  const headers = ['时间', '级别', '来源', '用户', 'IP地址', '日志内容']
  const rows = filteredLogs.value.map(log => [
    formatDateTime(log.timestamp),
    log.level.toUpperCase(),
    getSourceLabel(log.source),
    log.user || '系统',
    log.ip || '-',
    log.message.replace(/,/g, '，') // 替换逗号避免CSV格式问题
  ])

  const csvArray = [headers, ...rows]
  return '\uFEFF' + csvArray.map(row => row.map(field => `"${field}"`).join(',')).join('\n')
}

const downloadCSV = (content: string, filename: string) => {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  const url = URL.createObjectURL(blob)
  link.setAttribute('href', url)
  link.setAttribute('download', filename)
  link.style.visibility = 'hidden'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

const toggleRealTimeMode = () => {
  realTimeMode.value = !realTimeMode.value
  if (realTimeMode.value) {
    ElMessage.success('已开启实时模式')
    // 这里可以添加WebSocket连接逻辑
  } else {
    ElMessage.info('已关闭实时模式')
  }
}

const filterLogs = () => {
  pagination.currentPage = 1
}

const handleSearch = () => {
  // 防抖处理
  setTimeout(filterLogs, 300)
}

const handleSelectionChange = (selection: LogEntry[]) => {
  selectedLogs.value = selection
}

const clearSelection = () => {
  selectedLogs.value = []
}

const deleteSelectedLogs = async () => {
  try {
    await ElMessageBox.confirm(
      `确定要删除选中的 ${selectedLogs.value.length} 条日志吗？`,
      '删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    const selectedIds = selectedLogs.value.map(log => log.id)
    logs.value = logs.value.filter(log => !selectedIds.includes(log.id))
    selectedLogs.value = []
    ElMessage.success('删除成功')
  } catch {
    // 用户取消
  }
}

const viewLogDetail = (log: LogEntry) => {
  currentLog.value = log
  showLogDetail.value = true
}

const deleteLog = async (index: number) => {
  try {
    await ElMessageBox.confirm('确定要删除这条日志吗？', '删除确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })

    const actualIndex = (pagination.currentPage - 1) * pagination.pageSize + index
    logs.value.splice(actualIndex, 1)
    ElMessage.success('删除成功')
  } catch {
    // 用户取消
  }
}

const updateChartData = () => {
  // 根据时间范围更新图表数据
  nextTick(() => {
    initChart()
  })
}

const executeCleanup = async () => {
  cleanupLoading.value = true
  try {
    // 模拟清理过程
    await new Promise(resolve => setTimeout(resolve, 2000))

    let cleanedCount = 0
    const originalCount = logs.value.length

    switch (cleanupForm.rule) {
      case 'by_date':
        const cutoffDate = new Date()
        cutoffDate.setDate(cutoffDate.getDate() - cleanupForm.days)
        logs.value = logs.value.filter(log => new Date(log.timestamp) >= cutoffDate)
        break

      case 'by_level':
        logs.value = logs.value.filter(log => !cleanupForm.levels.includes(log.level))
        break

      case 'by_size':
        // 简化处理：按日志数量清理
        const maxLogs = parseInt(cleanupForm.maxSize)
        if (logs.value.length > maxLogs) {
          logs.value = logs.value.slice(0, maxLogs)
        }
        break
    }

    cleanedCount = originalCount - logs.value.length
    showCleanupDialog.value = false

    ElMessage.success(`清理完成，共清理 ${cleanedCount} 条日志`)
  } catch (error) {
    ElMessage.error('清理失败')
  } finally {
    cleanupLoading.value = false
  }
}

const handleSizeChange = (val: number) => {
  pagination.pageSize = val
  pagination.currentPage = 1
}

const handleCurrentChange = (val: number) => {
  pagination.currentPage = val
}

// 生命周期
onMounted(async () => {
  // 初始化数据
  logs.value = generateMockLogs()

  // 初始化图表
  await nextTick()
  initChart()
})
</script>

<style scoped>
.system-logs {
  padding: 20px;
  background-color: #f5f7fa;
}

/* 页面头部样式 */
.page-header {
  margin-bottom: 24px;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: white;
  padding: 24px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.header-text h1 {
  margin: 0 0 8px 0;
  font-size: 24px;
  color: #1f2937;
  font-weight: 600;
}

.page-description {
  margin: 0;
  color: #6b7280;
  font-size: 14px;
}

.header-actions {
  display: flex;
  gap: 12px;
}

/* 统计卡片样式 */
.stats-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  margin-bottom: 24px;
}

.stats-card {
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  border: 1px solid #e5e7eb;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

.stats-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
}

.stats-card.error {
  border-left: 4px solid #f56c6c;
}

.stats-card.warning {
  border-left: 4px solid #e6a23c;
}

.stats-card {
  border-left: 4px solid #409eff;
}

.stats-card .stats-icon {
  margin-bottom: 16px;
}

.stats-value {
  font-size: 32px;
  font-weight: 700;
  color: #1f2937;
  margin-bottom: 4px;
  line-height: 1;
}

.stats-label {
  font-size: 14px;
  color: #6b7280;
  margin-bottom: 8px;
}

.stats-trend {
  font-size: 12px;
  padding: 4px 8px;
  border-radius: 12px;
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.stats-trend.positive {
  background: #f0f9ff;
  color: #0ea5e9;
}

.stats-trend.negative {
  background: #fef2f2;
  color: #ef4444;
}

.stats-trend.neutral {
  background: #fffbeb;
  color: #f59e0b;
}

/* 卡片样式 */
.chart-card,
.filter-card,
.logs-table-card {
  margin-bottom: 24px;
  border-radius: 12px;
  border: 1px solid #e5e7eb;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 600;
  color: #1f2937;
}

/* 过滤区域样式 */
.filter-row {
  margin-bottom: 0;
}

.filter-row .el-col {
  margin-bottom: 16px;
}

/* 表格样式 */
.logs-table-card .el-card__body {
  padding: 0;
}

.table-actions {
  display: flex;
  gap: 12px;
}

.log-message {
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  font-size: 13px;
}

.log-message.error {
  color: #f56c6c;
}

.log-message.warn {
  color: #e6a23c;
}

.log-message.info {
  color: #409eff;
}

.log-message.debug {
  color: #909399;
}

.text-muted {
  color: #9ca3af;
  font-style: italic;
}

/* 分页样式 */
.pagination-wrapper {
  padding: 20px;
  display: flex;
  justify-content: center;
  border-top: 1px solid #e5e7eb;
  background: #fafafa;
}

/* 监控区域样式 */
.monitoring-section {
  margin-top: 24px;
}

.storage-info,
.performance-metrics {
  padding: 4px 0;
}

.storage-item,
.metric-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.storage-label,
.metric-label {
  font-size: 14px;
  color: #6b7280;
  font-weight: 500;
}

.storage-value {
  font-size: 14px;
  color: #1f2937;
  font-weight: 600;
}

.metric-item .el-progress {
  flex: 1;
  margin-left: 16px;
}

/* 弹窗样式 */
.log-detail {
  max-height: 60vh;
  overflow-y: auto;
}

.log-content,
.stack-trace {
  margin-top: 20px;
}

.log-content h4,
.stack-trace h4 {
  margin-bottom: 12px;
  color: #1f2937;
  font-size: 16px;
  font-weight: 600;
}

.cleanup-options {
  padding: 8px 0;
}

.cleanup-options .el-form-item {
  margin-bottom: 20px;
}

.cleanup-options .el-alert {
  margin-top: 20px;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .stats-cards {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .system-logs {
    padding: 16px;
  }

  .header-content {
    flex-direction: column;
    gap: 16px;
    align-items: stretch;
  }

  .header-actions {
    justify-content: center;
  }

  .stats-cards {
    grid-template-columns: 1fr;
  }

  .filter-row .el-col {
    span: 24;
  }

  .card-header {
    flex-direction: column;
    gap: 12px;
    align-items: stretch;
  }

  .table-actions {
    justify-content: center;
    flex-wrap: wrap;
  }

  .monitoring-section .el-col {
    margin-bottom: 20px;
  }
}

@media (max-width: 480px) {
  .header-actions {
    flex-direction: column;
  }

  .header-actions .el-button {
    width: 100%;
  }

  .table-actions .el-button-group {
    flex-direction: column;
    width: 100%;
  }

  .table-actions .el-button {
    width: 100%;
    margin-bottom: 8px;
  }
}

/* 动画效果 */
.stats-card {
  animation: fadeInUp 0.6s ease-out;
}

.stats-card:nth-child(2) {
  animation-delay: 0.1s;
}

.stats-card:nth-child(3) {
  animation-delay: 0.2s;
}

.stats-card:nth-child(4) {
  animation-delay: 0.3s;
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

/* Element Plus 组件样式覆盖 */
.el-table {
  font-size: 14px;
}

.el-table .el-table__header {
  background-color: #f8fafc;
}

.el-table .el-table__header th {
  background-color: #f8fafc !important;
  color: #374151;
  font-weight: 600;
  border-bottom: 2px solid #e5e7eb;
}

.el-table .el-table__row:hover {
  background-color: #f8fafc;
}

.el-card__header {
  padding: 20px 24px;
  border-bottom: 1px solid #e5e7eb;
  background-color: #fafafa;
}

.el-card__body {
  padding: 24px;
}

.el-button + .el-button {
  margin-left: 8px;
}

.el-tag {
  font-weight: 500;
}

.el-progress__text {
  font-size: 12px !important;
  font-weight: 600;
}

/* 自定义滚动条 */
.log-detail::-webkit-scrollbar {
  width: 6px;
}

.log-detail::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 3px;
}

.log-detail::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 3px;
}

.log-detail::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}
</style>
