<template>
  <div class="announcement-management">
    <div class="page-header">
      <h1>公告管理</h1>
      <p>管理平台公告发布和维护</p>
    </div>

    <!-- 公告统计概览 -->
    <div class="announcement-stats">
      <el-row :gutter="20">
        <el-col :span="6">
          <el-card class="stat-card">
            <div class="stat-content">
              <div class="stat-icon total">
                <el-icon><Document /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-number">{{ stats.totalCount }}</div>
                <div class="stat-label">总公告数</div>
                <div class="stat-sub">{{ stats.publishedCount }}条已发布</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stat-card">
            <div class="stat-content">
              <div class="stat-icon active">
                <el-icon><Bell /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-number">{{ stats.activeCount }}</div>
                <div class="stat-label">进行中</div>
                <div class="stat-sub">用户可见公告</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stat-card">
            <div class="stat-content">
              <div class="stat-icon pending">
                <el-icon><Clock /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-number">{{ stats.pendingCount }}</div>
                <div class="stat-label">待发布</div>
                <div class="stat-sub">定时发布公告</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stat-card">
            <div class="stat-content">
              <div class="stat-icon views">
                <el-icon><View /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-number">{{ formatNumber(stats.totalViews) }}</div>
                <div class="stat-label">总浏览量</div>
                <div class="stat-sub">{{ formatNumber(stats.todayViews) }}今日浏览</div>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 筛选搜索栏 -->
    <el-card class="filter-card">
      <el-form :model="filterForm" inline>
        <el-form-item label="公告状态">
          <el-select v-model="filterForm.status" placeholder="选择状态" clearable>
            <el-option label="已发布" value="published" />
            <el-option label="草稿" value="draft" />
            <el-option label="定时发布" value="scheduled" />
            <el-option label="已下线" value="offline" />
          </el-select>
        </el-form-item>
        <el-form-item label="公告类型">
          <el-select v-model="filterForm.type" placeholder="选择类型" clearable>
            <el-option label="系统公告" value="system" />
            <el-option label="活动公告" value="activity" />
            <el-option label="维护公告" value="maintenance" />
            <el-option label="紧急公告" value="emergency" />
          </el-select>
        </el-form-item>
        <el-form-item label="重要程度">
          <el-select v-model="filterForm.priority" placeholder="选择重要程度" clearable>
            <el-option label="高" value="high" />
            <el-option label="中" value="medium" />
            <el-option label="低" value="low" />
          </el-select>
        </el-form-item>
        <el-form-item label="发布时间">
          <el-date-picker
            v-model="filterForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
          />
        </el-form-item>
        <el-form-item label="关键词">
          <el-input
            v-model="filterForm.keyword"
            placeholder="搜索公告标题或内容"
            clearable
            style="width: 200px;"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="searchAnnouncements">
            <el-icon><Search /></el-icon>
            搜索
          </el-button>
          <el-button @click="resetFilter">重置</el-button>
          <el-button type="success" @click="exportAnnouncements">
            <el-icon><Download /></el-icon>
            导出
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 公告列表 -->
    <el-card>
      <template #header>
        <div class="card-header">
          <span>公告列表</span>
          <div class="header-controls">
            <el-button type="primary" @click="addAnnouncement">
              <el-icon><Plus /></el-icon>
              新增公告
            </el-button>
            <el-button type="warning" @click="batchPublish" :disabled="!selectedAnnouncements.length">
              批量发布
            </el-button>
            <el-button type="info" @click="batchOffline" :disabled="!selectedAnnouncements.length">
              批量下线
            </el-button>
          </div>
        </div>
      </template>

      <el-table
        v-loading="loading"
        :data="announcementList"
        stripe
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column type="expand" width="30">
          <template #default="{ row }">
            <div class="expand-content">
              <div class="announcement-preview">
                <h4>公告预览</h4>
                <div class="preview-content" v-html="row.content"></div>
              </div>
              <div class="announcement-settings">
                <h4>发布设置</h4>
                <el-descriptions :column="2" size="small">
                  <el-descriptions-item label="显示位置">{{ getDisplayPositionText(row.displayPosition) }}</el-descriptions-item>
                  <el-descriptions-item label="是否置顶">{{ row.isTop ? '是' : '否' }}</el-descriptions-item>
                  <el-descriptions-item label="是否弹窗">{{ row.isPopup ? '是' : '否' }}</el-descriptions-item>
                  <el-descriptions-item label="目标用户">{{ getTargetUsersText(row.targetUsers) }}</el-descriptions-item>
                  <el-descriptions-item label="发布时间">{{ row.publishTime || '立即发布' }}</el-descriptions-item>
                  <el-descriptions-item label="结束时间">{{ row.endTime || '永久有效' }}</el-descriptions-item>
                </el-descriptions>
              </div>
              <div class="announcement-stats-detail" v-if="row.status === 'published'">
                <h4>统计数据</h4>
                <el-descriptions :column="3" size="small">
                  <el-descriptions-item label="浏览次数">{{ formatNumber(row.viewCount) }}</el-descriptions-item>
                  <el-descriptions-item label="点击次数">{{ formatNumber(row.clickCount) }}</el-descriptions-item>
                  <el-descriptions-item label="点击率">{{ ((row.clickCount / row.viewCount) * 100).toFixed(2) }}%</el-descriptions-item>
                </el-descriptions>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="公告标题" min-width="250">
          <template #default="{ row }">
            <div class="announcement-title">
              <div class="title-text">
                <el-tag v-if="row.isTop" type="danger" size="small" style="margin-right: 8px;">置顶</el-tag>
                <el-tag v-if="row.isPopup" type="warning" size="small" style="margin-right: 8px;">弹窗</el-tag>
                {{ row.title }}
              </div>
              <div class="title-meta">
                <el-tag :type="getTypeStyle(row.type)" size="small">{{ getTypeText(row.type) }}</el-tag>
                <el-tag :type="getPriorityStyle(row.priority)" size="small">{{ getPriorityText(row.priority) }}</el-tag>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="发布状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="getStatusStyle(row.status)">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="发布时间" width="160">
          <template #default="{ row }">
            <div v-if="row.publishTime">
              {{ row.publishTime }}
            </div>
            <div v-else class="text-muted">未设置</div>
          </template>
        </el-table-column>
        <el-table-column label="结束时间" width="160">
          <template #default="{ row }">
            <div v-if="row.endTime">
              {{ row.endTime }}
            </div>
            <div v-else class="text-muted">永久有效</div>
          </template>
        </el-table-column>
        <el-table-column label="浏览/点击" width="120" align="center">
          <template #default="{ row }">
            <div class="stats-info">
              <div class="view-count">{{ formatNumber(row.viewCount) }}</div>
              <div class="click-count">{{ formatNumber(row.clickCount) }}</div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="创建者" width="100">
          <template #default="{ row }">
            {{ row.creator }}
          </template>
        </el-table-column>
        <el-table-column label="创建时间" width="160">
          <template #default="{ row }">
            {{ row.createTime }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <div class="action-buttons">
              <el-button type="primary" size="small" @click="viewAnnouncement(row)">
                查看
              </el-button>
              <el-button type="warning" size="small" @click="editAnnouncement(row)">
                编辑
              </el-button>
              <el-button
                v-if="row.status === 'draft'"
                type="success"
                size="small"
                @click="publishAnnouncement(row)"
              >
                发布
              </el-button>
              <el-button
                v-if="row.status === 'published'"
                type="info"
                size="small"
                @click="offlineAnnouncement(row)"
              >
                下线
              </el-button>
              <el-button
                type="danger"
                size="small"
                @click="deleteAnnouncement(row)"
              >
                删除
              </el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="pagination.currentPage"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 公告详情/编辑对话框 -->
    <el-dialog
      v-model="announcementDialogVisible"
      :title="dialogMode === 'add' ? '新增公告' : dialogMode === 'edit' ? '编辑公告' : '公告详情'"
      width="900px"
      :close-on-click-modal="false"
    >
      <el-form
        :model="announcementForm"
        :rules="announcementRules"
        ref="announcementFormRef"
        label-width="100px"
        v-if="dialogMode !== 'view'"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="公告标题" prop="title">
              <el-input v-model="announcementForm.title" placeholder="请输入公告标题" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="公告类型" prop="type">
              <el-select v-model="announcementForm.type" placeholder="选择公告类型" style="width: 100%;">
                <el-option label="系统公告" value="system" />
                <el-option label="活动公告" value="activity" />
                <el-option label="维护公告" value="maintenance" />
                <el-option label="紧急公告" value="emergency" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="重要程度" prop="priority">
              <el-select v-model="announcementForm.priority" placeholder="选择重要程度" style="width: 100%;">
                <el-option label="高" value="high" />
                <el-option label="中" value="medium" />
                <el-option label="低" value="low" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="显示位置">
              <el-checkbox-group v-model="announcementForm.displayPosition">
                <el-checkbox label="home">首页</el-checkbox>
                <el-checkbox label="user">用户中心</el-checkbox>
                <el-checkbox label="popup">弹窗</el-checkbox>
              </el-checkbox-group>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="发布时间">
              <el-date-picker
                v-model="announcementForm.publishTime"
                type="datetime"
                placeholder="选择发布时间"
                style="width: 100%;"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="结束时间">
              <el-date-picker
                v-model="announcementForm.endTime"
                type="datetime"
                placeholder="选择结束时间"
                style="width: 100%;"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item>
              <el-checkbox v-model="announcementForm.isTop">置顶显示</el-checkbox>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item>
              <el-checkbox v-model="announcementForm.isPopup">弹窗提醒</el-checkbox>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item>
              <el-checkbox v-model="announcementForm.sendNotification">发送通知</el-checkbox>
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="目标用户">
          <el-radio-group v-model="announcementForm.targetUsers">
            <el-radio label="all">全部用户</el-radio>
            <el-radio label="members">会员用户</el-radio>
            <el-radio label="new">新用户</el-radio>
            <el-radio label="active">活跃用户</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item label="公告内容" prop="content">
          <el-input
            v-model="announcementForm.content"
            type="textarea"
            :rows="8"
            placeholder="请输入公告内容，支持HTML格式"
          />
        </el-form-item>

        <el-form-item label="附件链接">
          <el-input v-model="announcementForm.attachmentUrl" placeholder="可选：附件或相关链接" />
        </el-form-item>
      </el-form>

      <!-- 查看模式 -->
      <div v-else class="announcement-view">
        <div class="view-header">
          <h2>{{ selectedAnnouncement?.title }}</h2>
          <div class="view-meta">
            <el-tag :type="getTypeStyle(selectedAnnouncement?.type)" size="small">
              {{ getTypeText(selectedAnnouncement?.type) }}
            </el-tag>
            <el-tag :type="getPriorityStyle(selectedAnnouncement?.priority)" size="small">
              {{ getPriorityText(selectedAnnouncement?.priority) }}
            </el-tag>
            <span class="create-time">{{ selectedAnnouncement?.createTime }}</span>
          </div>
        </div>

        <div class="view-content" v-html="selectedAnnouncement?.content"></div>

        <div class="view-footer">
          <el-descriptions :column="2" border>
            <el-descriptions-item label="创建者">{{ selectedAnnouncement?.creator }}</el-descriptions-item>
            <el-descriptions-item label="发布时间">{{ selectedAnnouncement?.publishTime || '未设置' }}</el-descriptions-item>
            <el-descriptions-item label="结束时间">{{ selectedAnnouncement?.endTime || '永久有效' }}</el-descriptions-item>
            <el-descriptions-item label="浏览次数">{{ formatNumber(selectedAnnouncement?.viewCount || 0) }}</el-descriptions-item>
          </el-descriptions>
        </div>
      </div>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="announcementDialogVisible = false">取消</el-button>
          <el-button
            v-if="dialogMode !== 'view'"
            type="primary"
            @click="saveAnnouncement"
          >
            {{ dialogMode === 'add' ? '发布公告' : '保存修改' }}
          </el-button>
          <el-button
            v-if="dialogMode === 'view' && selectedAnnouncement?.status === 'draft'"
            type="success"
            @click="publishAnnouncement(selectedAnnouncement)"
          >
            发布公告
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Document,
  Bell,
  Clock,
  View,
  Search,
  Download,
  Plus
} from '@element-plus/icons-vue'

const loading = ref(false)
const announcementDialogVisible = ref(false)
const dialogMode = ref('add') // add, edit, view
const selectedAnnouncement = ref(null)
const selectedAnnouncements = ref([])
const announcementFormRef = ref(null)

// 统计数据
const stats = ref({
  totalCount: 45,
  publishedCount: 32,
  activeCount: 18,
  pendingCount: 8,
  totalViews: 156789,
  todayViews: 2456
})

// 筛选表单
const filterForm = reactive({
  status: '',
  type: '',
  priority: '',
  dateRange: [],
  keyword: ''
})

// 公告表单
const announcementForm = reactive({
  title: '',
  type: 'system',
  priority: 'medium',
  content: '',
  displayPosition: ['home'],
  publishTime: null,
  endTime: null,
  isTop: false,
  isPopup: false,
  sendNotification: false,
  targetUsers: 'all',
  attachmentUrl: ''
})

// 表单验证规则
const announcementRules = {
  title: [
    { required: true, message: '请输入公告标题', trigger: 'blur' },
    { min: 2, max: 100, message: '标题长度在 2 到 100 个字符', trigger: 'blur' }
  ],
  type: [
    { required: true, message: '请选择公告类型', trigger: 'change' }
  ],
  priority: [
    { required: true, message: '请选择重要程度', trigger: 'change' }
  ],
  content: [
    { required: true, message: '请输入公告内容', trigger: 'blur' },
    { min: 10, message: '内容至少10个字符', trigger: 'blur' }
  ]
}

// 分页
const pagination = reactive({
  currentPage: 1,
  pageSize: 20,
  total: 100
})

// 公告列表数据
const announcementList = ref([
  {
    id: 1,
    title: '【重要】平台系统升级维护通知',
    type: 'maintenance',
    priority: 'high',
    status: 'published',
    content: '<p>尊敬的用户，为了给您提供更好的服务体验，我们将于2024年1月20日02:00-06:00进行系统升级维护。</p><p>维护期间可能会影响部分功能的正常使用，给您带来不便敬请谅解。</p>',
    displayPosition: ['home', 'user', 'popup'],
    publishTime: '2024-01-15 10:00:00',
    endTime: '2024-01-25 10:00:00',
    isTop: true,
    isPopup: true,
    sendNotification: true,
    targetUsers: 'all',
    attachmentUrl: '',
    viewCount: 15680,
    clickCount: 2340,
    creator: '系统管理员',
    createTime: '2024-01-15 09:30:00'
  },
  {
    id: 2,
    title: '春节活动大促销开始啦！',
    type: 'activity',
    priority: 'medium',
    status: 'published',
    content: '<p>🎉 春节特惠活动正式开始！</p><p>活动期间：全场商品8折起，满199减50，满399减100！</p><p>更有神秘大奖等你来抽，快来参与吧！</p>',
    displayPosition: ['home'],
    publishTime: '2024-01-16 08:00:00',
    endTime: '2024-02-15 23:59:59',
    isTop: false,
    isPopup: false,
    sendNotification: true,
    targetUsers: 'all',
    attachmentUrl: 'https://example.com/activity',
    viewCount: 8920,
    clickCount: 1450,
    creator: '运营部小王',
    createTime: '2024-01-16 07:45:00'
  },
  {
    id: 3,
    title: '新用户注册送好礼',
    type: 'system',
    priority: 'low',
    status: 'scheduled',
    content: '<p>欢迎新用户加入我们的大家庭！</p><p>注册即送新手大礼包，包含：</p><ul><li>20元无门槛优惠券</li><li>会员体验卡1张</li><li>免费积分500分</li></ul>',
    displayPosition: ['home', 'user'],
    publishTime: '2024-01-18 09:00:00',
    endTime: null,
    isTop: false,
    isPopup: true,
    sendNotification: false,
    targetUsers: 'new',
    attachmentUrl: '',
    viewCount: 0,
    clickCount: 0,
    creator: '运营部小李',
    createTime: '2024-01-17 16:20:00'
  },
  {
    id: 4,
    title: '会员权益升级通知',
    type: 'system',
    priority: 'medium',
    status: 'draft',
    content: '<p>亲爱的会员用户，我们的会员权益即将全面升级！</p><p>新增权益包括：</p><ul><li>专属客服通道</li><li>生日特权礼包</li><li>积分翻倍活动</li><li>优先发货服务</li></ul>',
    displayPosition: ['user'],
    publishTime: null,
    endTime: null,
    isTop: false,
    isPopup: false,
    sendNotification: true,
    targetUsers: 'members',
    attachmentUrl: '',
    viewCount: 0,
    clickCount: 0,
    creator: '客服部主管',
    createTime: '2024-01-17 14:10:00'
  },
  {
    id: 5,
    title: '【紧急】支付系统临时故障修复中',
    type: 'emergency',
    priority: 'high',
    status: 'offline',
    content: '<p>⚠️ 紧急通知：</p><p>我们发现支付系统出现临时故障，目前技术团队正在紧急修复中。</p><p>预计修复时间：30分钟内</p><p>给您带来不便深表歉意，请稍后再试。</p>',
    displayPosition: ['home', 'user', 'popup'],
    publishTime: '2024-01-17 15:30:00',
    endTime: '2024-01-17 17:00:00',
    isTop: true,
    isPopup: true,
    sendNotification: true,
    targetUsers: 'all',
    attachmentUrl: '',
    viewCount: 5420,
    clickCount: 280,
    creator: '技术部主管',
    createTime: '2024-01-17 15:25:00'
  }
])

// 格式化数字
const formatNumber = (num) => {
  return num.toLocaleString()
}

// 获取公告类型样式
const getTypeStyle = (type) => {
  const styles = {
    system: 'primary',
    activity: 'success',
    maintenance: 'warning',
    emergency: 'danger'
  }
  return styles[type] || 'info'
}

// 获取公告类型文本
const getTypeText = (type) => {
  const texts = {
    system: '系统公告',
    activity: '活动公告',
    maintenance: '维护公告',
    emergency: '紧急公告'
  }
  return texts[type] || '未知'
}

// 获取优先级样式
const getPriorityStyle = (priority) => {
  const styles = {
    high: 'danger',
    medium: 'warning',
    low: 'success'
  }
  return styles[priority] || 'info'
}

// 获取优先级文本
const getPriorityText = (priority) => {
  const texts = {
    high: '高',
    medium: '中',
    low: '低'
  }
  return texts[priority] || '未知'
}

// 获取状态样式
const getStatusStyle = (status) => {
  const styles = {
    published: 'success',
    draft: 'info',
    scheduled: 'warning',
    offline: 'danger'
  }
  return styles[status] || 'info'
}

// 获取状态文本
const getStatusText = (status) => {
  const texts = {
    published: '已发布',
    draft: '草稿',
    scheduled: '定时发布',
    offline: '已下线'
  }
  return texts[status] || '未知'
}

// 获取显示位置文本
const getDisplayPositionText = (positions) => {
  const positionTexts = {
    home: '首页',
    user: '用户中心',
    popup: '弹窗'
  }
  return positions.map(pos => positionTexts[pos]).join('、')
}

// 获取目标用户文本
const getTargetUsersText = (target) => {
  const texts = {
    all: '全部用户',
    members: '会员用户',
    new: '新用户',
    active: '活跃用户'
  }
  return texts[target] || '未知'
}

// 搜索公告
const searchAnnouncements = () => {
  loading.value = true
  setTimeout(() => {
    ElMessage.success('搜索完成')
    loading.value = false
  }, 1000)
}

// 重置筛选
const resetFilter = () => {
  Object.assign(filterForm, {
    status: '',
    type: '',
    priority: '',
    dateRange: [],
    keyword: ''
  })
  searchAnnouncements()
}

// 导出公告
const exportAnnouncements = () => {
  try {
    // 辅助函数：类型转换
    const getTypeText = (type) => {
      const typeMap = {
        system: '系统公告',
        activity: '活动公告',
        maintenance: '维护公告',
        emergency: '紧急公告'
      }
      return typeMap[type] || type
    }

    // 辅助函数：状态转换
    const getStatusText = (status) => {
      const statusMap = {
        published: '已发布',
        draft: '草稿',
        scheduled: '定时发布',
        offline: '已下线'
      }
      return statusMap[status] || status
    }

    // 辅助函数：优先级转换
    const getPriorityText = (priority) => {
      const priorityMap = {
        high: '高',
        medium: '中',
        low: '低'
      }
      return priorityMap[priority] || priority
    }

    // 辅助函数：清理HTML标签
    const stripHtml = (html) => {
      return html.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim()
    }

    // 准备导出数据
    const exportData = [
      ['公告管理导出报告', '', '', ''],
      ['导出时间：' + new Date().toLocaleString('zh-CN'), '', '', ''],
      ['', '', '', ''],
      ['概览统计', '', '', ''],
      ['总公告数', stats.value.totalCount, '', ''],
      ['已发布公告', stats.value.publishedCount, '', ''],
      ['进行中公告', stats.value.activeCount, '', ''],
      ['待发布公告', stats.value.pendingCount, '', ''],
      ['总浏览量', stats.value.totalViews.toLocaleString(), '', ''],
      ['今日浏览量', stats.value.todayViews.toLocaleString(), '', ''],
      ['', '', '', ''],
      ['公告详细数据', '', '', ''],
      [
        '公告ID', '标题', '类型', '优先级', '状态', '发布时间', '结束时间',
        '是否置顶', '是否弹窗', '显示位置', '浏览量', '点击量', '创建者', '创建时间', '内容摘要'
      ]
    ]

    // 添加公告详细数据
    announcementList.value.forEach(announcement => {
      exportData.push([
        announcement.id,
        announcement.title,
        getTypeText(announcement.type),
        getPriorityText(announcement.priority),
        getStatusText(announcement.status),
        announcement.publishTime,
        announcement.endTime,
        announcement.isTop ? '是' : '否',
        announcement.isPopup ? '是' : '否',
        Array.isArray(announcement.displayPosition) ? announcement.displayPosition.join(', ') : announcement.displayPosition,
        announcement.viewCount?.toLocaleString() || 0,
        announcement.clickCount?.toLocaleString() || 0,
        announcement.creator,
        announcement.createTime,
        stripHtml(announcement.content).substring(0, 100) + (announcement.content.length > 100 ? '...' : '')
      ])
    })

    // 添加统计分析
    const totalViews = announcementList.value.reduce((sum, item) => sum + (item.viewCount || 0), 0)
    const totalClicks = announcementList.value.reduce((sum, item) => sum + (item.clickCount || 0), 0)
    const avgViews = Math.round(totalViews / announcementList.value.length)
    const avgClicks = Math.round(totalClicks / announcementList.value.length)
    const clickRate = totalViews > 0 ? ((totalClicks / totalViews) * 100).toFixed(2) : 0

    exportData.push(
      ['', '', '', ''],
      ['统计分析', '', '', ''],
      ['总浏览量', totalViews.toLocaleString(), '', ''],
      ['总点击量', totalClicks.toLocaleString(), '', ''],
      ['平均浏览量', avgViews.toLocaleString(), '', ''],
      ['平均点击量', avgClicks.toLocaleString(), '', ''],
      ['平均点击率', clickRate + '%', '', ''],
      ['公告类型分布', '', '', ''],
      ['系统公告', announcementList.value.filter(item => item.type === 'system').length + '条', '', ''],
      ['活动公告', announcementList.value.filter(item => item.type === 'activity').length + '条', '', ''],
      ['维护公告', announcementList.value.filter(item => item.type === 'maintenance').length + '条', '', ''],
      ['紧急公告', announcementList.value.filter(item => item.type === 'emergency').length + '条', '', '']
    )

    // 添加BOM以支持中文
    const BOM = '\uFEFF'
    const csvContent = BOM + exportData.map(row =>
      row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')
    ).join('\n')

    // 创建并下载文件
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)
    link.setAttribute('href', url)
    link.setAttribute('download', `公告管理报告_${new Date().toLocaleDateString().replace(/\//g, '-')}.csv`)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)

    ElMessage.success('公告数据导出成功！')
  } catch (error) {
    console.error('导出公告数据失败:', error)
    ElMessage.error('导出公告数据失败，请重试')
  }
}

// 处理选择变化
const handleSelectionChange = (selection) => {
  selectedAnnouncements.value = selection
}

// 新增公告
const addAnnouncement = () => {
  dialogMode.value = 'add'
  resetAnnouncementForm()
  announcementDialogVisible.value = true
}

// 查看公告
const viewAnnouncement = (announcement) => {
  dialogMode.value = 'view'
  selectedAnnouncement.value = announcement
  announcementDialogVisible.value = true
}

// 编辑公告
const editAnnouncement = (announcement) => {
  dialogMode.value = 'edit'
  selectedAnnouncement.value = announcement
  Object.assign(announcementForm, {
    ...announcement,
    publishTime: announcement.publishTime ? new Date(announcement.publishTime) : null,
    endTime: announcement.endTime ? new Date(announcement.endTime) : null
  })
  announcementDialogVisible.value = true
}

// 重置表单
const resetAnnouncementForm = () => {
  Object.assign(announcementForm, {
    title: '',
    type: 'system',
    priority: 'medium',
    content: '',
    displayPosition: ['home'],
    publishTime: null,
    endTime: null,
    isTop: false,
    isPopup: false,
    sendNotification: false,
    targetUsers: 'all',
    attachmentUrl: ''
  })
}

// 保存公告
const saveAnnouncement = () => {
  announcementFormRef.value.validate((valid) => {
    if (valid) {
      if (dialogMode.value === 'add') {
        const newAnnouncement = {
          id: Date.now(),
          ...announcementForm,
          status: 'published',
          publishTime: announcementForm.publishTime ? announcementForm.publishTime.toISOString().slice(0, 19).replace('T', ' ') : new Date().toISOString().slice(0, 19).replace('T', ' '),
          endTime: announcementForm.endTime ? announcementForm.endTime.toISOString().slice(0, 19).replace('T', ' ') : null,
          viewCount: 0,
          clickCount: 0,
          creator: '当前管理员',
          createTime: new Date().toISOString().slice(0, 19).replace('T', ' ')
        }
        announcementList.value.unshift(newAnnouncement)
        ElMessage.success('公告发布成功')
      } else {
        Object.assign(selectedAnnouncement.value, {
          ...announcementForm,
          publishTime: announcementForm.publishTime ? announcementForm.publishTime.toISOString().slice(0, 19).replace('T', ' ') : selectedAnnouncement.value.publishTime,
          endTime: announcementForm.endTime ? announcementForm.endTime.toISOString().slice(0, 19).replace('T', ' ') : null
        })
        ElMessage.success('公告修改成功')
      }
      announcementDialogVisible.value = false
    }
  })
}

// 发布公告
const publishAnnouncement = async (announcement) => {
  try {
    await ElMessageBox.confirm(
      `确定要发布公告"${announcement.title}"吗？`,
      '确认发布',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    announcement.status = 'published'
    announcement.publishTime = new Date().toISOString().slice(0, 19).replace('T', ' ')
    ElMessage.success('公告发布成功')
    announcementDialogVisible.value = false
  } catch {
    // 用户取消操作
  }
}

// 下线公告
const offlineAnnouncement = async (announcement) => {
  try {
    await ElMessageBox.confirm(
      `确定要下线公告"${announcement.title}"吗？`,
      '确认下线',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    announcement.status = 'offline'
    ElMessage.success('公告已下线')
  } catch {
    // 用户取消操作
  }
}

// 删除公告
const deleteAnnouncement = async (announcement) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除公告"${announcement.title}"吗？此操作不可恢复！`,
      '确认删除',
      {
        confirmButtonText: '确定删除',
        cancelButtonText: '取消',
        type: 'danger'
      }
    )

    const index = announcementList.value.findIndex(item => item.id === announcement.id)
    if (index > -1) {
      announcementList.value.splice(index, 1)
    }
    ElMessage.success('公告删除成功')
  } catch {
    // 用户取消操作
  }
}

// 批量发布
const batchPublish = async () => {
  try {
    await ElMessageBox.confirm(
      `确定要批量发布选中的 ${selectedAnnouncements.value.length} 个公告吗？`,
      '确认批量发布',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    selectedAnnouncements.value.forEach(announcement => {
      if (announcement.status === 'draft') {
        announcement.status = 'published'
        announcement.publishTime = new Date().toISOString().slice(0, 19).replace('T', ' ')
      }
    })

    ElMessage.success(`批量发布 ${selectedAnnouncements.value.length} 个公告成功`)
    selectedAnnouncements.value = []
  } catch {
    // 用户取消操作
  }
}

// 批量下线
const batchOffline = async () => {
  try {
    await ElMessageBox.confirm(
      `确定要批量下线选中的 ${selectedAnnouncements.value.length} 个公告吗？`,
      '确认批量下线',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    selectedAnnouncements.value.forEach(announcement => {
      if (announcement.status === 'published') {
        announcement.status = 'offline'
      }
    })

    ElMessage.success(`批量下线 ${selectedAnnouncements.value.length} 个公告成功`)
    selectedAnnouncements.value = []
  } catch {
    // 用户取消操作
  }
}

// 分页处理
const handleSizeChange = (val) => {
  pagination.pageSize = val
  searchAnnouncements()
}

const handleCurrentChange = (val) => {
  pagination.currentPage = val
  searchAnnouncements()
}

// 加载数据
const loadAnnouncementData = async () => {
  loading.value = true
  try {
    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 500))
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadAnnouncementData()
})
</script>

<style scoped>
.announcement-management {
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

.announcement-stats {
  margin-bottom: 20px;
}

.stat-card {
  border: none;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  transition: transform 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-2px);
}

.stat-content {
  display: flex;
  align-items: center;
  gap: 15px;
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 15px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  color: white;
}

.stat-icon.total {
  background: linear-gradient(135deg, #409EFF, #66b1ff);
}

.stat-icon.active {
  background: linear-gradient(135deg, #67C23A, #85ce61);
}

.stat-icon.pending {
  background: linear-gradient(135deg, #E6A23C, #ebb563);
}

.stat-icon.views {
  background: linear-gradient(135deg, #909399, #b1b3b8);
}

.stat-info {
  flex: 1;
}

.stat-number {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 14px;
  color: #909399;
  margin-bottom: 4px;
}

.stat-sub {
  font-size: 12px;
  color: #606266;
}

.filter-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-controls {
  display: flex;
  gap: 10px;
  align-items: center;
}

.expand-content {
  padding: 20px;
  background-color: #f8f9fa;
  border-radius: 8px;
}

.announcement-preview, .announcement-settings, .announcement-stats-detail {
  margin-bottom: 20px;
}

.announcement-preview:last-child, .announcement-settings:last-child, .announcement-stats-detail:last-child {
  margin-bottom: 0;
}

.announcement-preview h4, .announcement-settings h4, .announcement-stats-detail h4 {
  margin: 0 0 10px 0;
  color: #303133;
  font-size: 16px;
}

.preview-content {
  background: white;
  padding: 15px;
  border-radius: 4px;
  border: 1px solid #ebeef5;
  max-height: 200px;
  overflow-y: auto;
}

.announcement-title {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.title-text {
  font-weight: bold;
  color: #303133;
  font-size: 14px;
}

.title-meta {
  display: flex;
  gap: 5px;
}

.stats-info {
  text-align: center;
}

.view-count, .click-count {
  font-size: 12px;
  color: #606266;
}

.view-count::after {
  content: ' 浏览';
}

.click-count::after {
  content: ' 点击';
}

.text-muted {
  color: #909399;
  font-style: italic;
}

.action-buttons {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.pagination-wrapper {
  margin-top: 20px;
  display: flex;
  justify-content: center;
}

.announcement-view {
  max-height: 70vh;
  overflow-y: auto;
}

.view-header {
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 1px solid #ebeef5;
}

.view-header h2 {
  margin: 0 0 10px 0;
  color: #303133;
  font-size: 24px;
}

.view-meta {
  display: flex;
  align-items: center;
  gap: 10px;
}

.create-time {
  color: #909399;
  font-size: 14px;
  margin-left: auto;
}

.view-content {
  margin-bottom: 20px;
  padding: 20px;
  background-color: #f8f9fa;
  border-radius: 8px;
  line-height: 1.6;
}

.view-footer {
  padding-top: 15px;
  border-top: 1px solid #ebeef5;
}

@media (max-width: 768px) {
  .announcement-management {
    padding: 10px;
  }

  .announcement-stats :deep(.el-col) {
    margin-bottom: 10px;
  }

  .stat-content {
    flex-direction: column;
    text-align: center;
    gap: 8px;
  }

  .action-buttons {
    flex-direction: row;
    flex-wrap: wrap;
  }

  .card-header {
    flex-direction: column;
    gap: 10px;
    align-items: flex-start;
  }

  .header-controls {
    flex-direction: column;
    width: 100%;
  }

  .view-meta {
    flex-direction: column;
    align-items: flex-start;
    gap: 5px;
  }

  .create-time {
    margin-left: 0;
  }
}
</style>