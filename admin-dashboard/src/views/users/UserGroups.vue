<template>
  <div class="user-groups">
    <div class="page-header">
      <h1>用户分组</h1>
      <p>管理用户分组，设置不同组别的权限和功能</p>
    </div>

    <el-card v-loading="loading">
      <div class="toolbar">
        <el-button type="primary" @click="handleAddGroup">新增分组</el-button>
        <el-button type="success" @click="handleRefresh">刷新数据</el-button>
      </div>

      <el-table :data="groupList" style="width: 100%" stripe>
        <el-table-column prop="id" label="分组ID" width="80" />
        <el-table-column prop="name" label="分组名称" width="150" />
        <el-table-column prop="description" label="分组描述" />
        <el-table-column prop="memberCount" label="成员数量" width="120" />
        <el-table-column prop="createTime" label="创建时间" width="160" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 'active' ? 'success' : 'danger'">
              {{ row.status === 'active' ? '激活' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="250">
          <template #default="{ row }">
            <el-button type="primary" size="small" @click="handleEdit(row)">编辑</el-button>
            <el-button type="info" size="small" @click="handleViewMembers(row)">成员管理</el-button>
            <el-button type="warning" size="small" @click="handlePermissions(row)">权限设置</el-button>
            <el-button type="danger" size="small" @click="handleDelete(row)">删除</el-button>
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
          description="用户分组管理功能正在开发中，当前显示为模拟数据"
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
const groupList = ref([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

const loadGroupList = async () => {
  loading.value = true
  try {
    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 500))
    groupList.value = [
      {
        id: 1,
        name: '管理员组',
        description: '系统管理员，具有最高权限',
        memberCount: 5,
        createTime: '2023-09-01 10:30:00',
        status: 'active'
      },
      {
        id: 2,
        name: '运营组',
        description: '负责日常运营管理工作',
        memberCount: 12,
        createTime: '2023-09-02 14:20:00',
        status: 'active'
      },
      {
        id: 3,
        name: '客服组',
        description: '负责客户服务和支持',
        memberCount: 8,
        createTime: '2023-09-03 09:15:00',
        status: 'active'
      },
      {
        id: 4,
        name: '普通用户',
        description: '普通用户组，具有基本功能权限',
        memberCount: 1024,
        createTime: '2023-09-01 00:00:00',
        status: 'active'
      }
    ]
    total.value = 4
  } finally {
    loading.value = false
  }
}

const handleAddGroup = () => {
  ElMessage.info('新增分组功能开发中...')
}

const handleRefresh = () => {
  loadGroupList()
}

const handleEdit = (row) => {
  ElMessage.info(`编辑分组 ${row.name} 功能开发中...`)
}

const handleViewMembers = (row) => {
  ElMessage.info(`查看分组 ${row.name} 的成员功能开发中...`)
}

const handlePermissions = (row) => {
  ElMessage.info(`设置分组 ${row.name} 的权限功能开发中...`)
}

const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm(`确定删除分组 ${row.name} 吗？该操作不可撤销。`, '确认删除', {
      type: 'warning'
    })
    ElMessage.success('删除分组功能开发中...')
  } catch {
    // 用户取消
  }
}

const handleSizeChange = (val) => {
  pageSize.value = val
  loadGroupList()
}

const handleCurrentChange = (val) => {
  currentPage.value = val
  loadGroupList()
}

onMounted(() => {
  loadGroupList()
})
</script>

<style scoped>
.user-groups {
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

.pagination {
  margin-top: 20px;
  text-align: center;
}

.development-notice {
  margin-top: 20px;
}
</style>