<template>
  <div class="user-permissions">
    <div class="page-header">
      <h1>用户权限</h1>
      <p>管理用户和组的权限设置，控制系统功能访问</p>
    </div>

    <el-card v-loading="loading">
      <div class="toolbar">
        <el-select v-model="selectedType" placeholder="请选择权限类型" style="width: 200px; margin-right: 10px;">
          <el-option label="用户权限" value="user" />
          <el-option label="组权限" value="group" />
          <el-option label="角色权限" value="role" />
        </el-select>
        <el-button type="primary" @click="handleAddPermission">新增权限</el-button>
        <el-button type="success" @click="handleRefresh">刷新数据</el-button>
      </div>

      <el-table :data="permissionList" style="width: 100%" stripe>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="name" label="权限名称" width="150" />
        <el-table-column prop="code" label="权限码" width="200" />
        <el-table-column prop="type" label="权限类型" width="120">
          <template #default="{ row }">
            <el-tag :type="getTypeColor(row.type)">{{ getTypeText(row.type) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="module" label="所属模块" width="120" />
        <el-table-column prop="description" label="描述" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 'active' ? 'success' : 'danger'">
              {{ row.status === 'active' ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200">
          <template #default="{ row }">
            <el-button type="primary" size="small" @click="handleEdit(row)">编辑</el-button>
            <el-button type="info" size="small" @click="handleAssign(row)">分配</el-button>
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
          description="用户权限管理功能正在开发中，当前显示为模拟数据"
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
const permissionList = ref([])
const selectedType = ref('user')
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

const loadPermissionList = async () => {
  loading.value = true
  try {
    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 500))
    permissionList.value = [
      {
        id: 1,
        name: '用户管理',
        code: 'user:manage',
        type: 'menu',
        module: '用户模块',
        description: '管理系统用户信息',
        status: 'active'
      },
      {
        id: 2,
        name: '用户新增',
        code: 'user:create',
        type: 'button',
        module: '用户模块',
        description: '新增系统用户',
        status: 'active'
      },
      {
        id: 3,
        name: '用户编辑',
        code: 'user:edit',
        type: 'button',
        module: '用户模块',
        description: '编辑用户信息',
        status: 'active'
      },
      {
        id: 4,
        name: '用户删除',
        code: 'user:delete',
        type: 'button',
        module: '用户模块',
        description: '删除系统用户',
        status: 'active'
      },
      {
        id: 5,
        name: '财务管理',
        code: 'finance:manage',
        type: 'menu',
        module: '财务模块',
        description: '管理财务相关功能',
        status: 'active'
      }
    ]
    total.value = 5
  } finally {
    loading.value = false
  }
}

const getTypeColor = (type) => {
  const colorMap = {
    menu: 'primary',
    button: 'success',
    api: 'warning',
    data: 'info'
  }
  return colorMap[type] || 'info'
}

const getTypeText = (type) => {
  const textMap = {
    menu: '菜单权限',
    button: '按钮权限',
    api: 'API权限',
    data: '数据权限'
  }
  return textMap[type] || '未知'
}

const handleAddPermission = () => {
  ElMessage.info('新增权限功能开发中...')
}

const handleRefresh = () => {
  loadPermissionList()
}

const handleEdit = (row) => {
  ElMessage.info(`编辑权限 ${row.name} 功能开发中...`)
}

const handleAssign = (row) => {
  ElMessage.info(`分配权限 ${row.name} 功能开发中...`)
}

const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm(`确定删除权限 ${row.name} 吗？该操作不可撤销。`, '确认删除', {
      type: 'warning'
    })
    ElMessage.success('删除权限功能开发中...')
  } catch {
    // 用户取消
  }
}

const handleSizeChange = (val) => {
  pageSize.value = val
  loadPermissionList()
}

const handleCurrentChange = (val) => {
  currentPage.value = val
  loadPermissionList()
}

onMounted(() => {
  loadPermissionList()
})
</script>

<style scoped>
.user-permissions {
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