<template>
  <div class="role-management">
    <!-- 页面头部 -->
    <div class="page-header">
      <h1>角色权限管理</h1>
      <p class="page-description">专业级角色权限管理系统 - 支持角色创建、权限分配、用户绑定和层级管理</p>
    </div>

    <!-- 核心指标卡片 -->
    <div class="metrics-grid">
      <div class="metric-card">
        <div class="metric-icon role-icon">
          <UserIcon />
        </div>
        <div class="metric-content">
          <h3>角色总数</h3>
          <div class="metric-value">{{ roleMetrics.totalRoles }}</div>
          <div class="metric-trend positive">+{{ roleMetrics.newRoles }}个新增</div>
        </div>
      </div>
      <div class="metric-card">
        <div class="metric-icon permission-icon">
          <KeyIcon />
        </div>
        <div class="metric-content">
          <h3>权限节点</h3>
          <div class="metric-value">{{ roleMetrics.totalPermissions }}</div>
          <div class="metric-trend neutral">{{ roleMetrics.activePermissions }}个启用</div>
        </div>
      </div>
      <div class="metric-card">
        <div class="metric-icon user-icon">
          <UsersIcon />
        </div>
        <div class="metric-content">
          <h3>绑定用户</h3>
          <div class="metric-value">{{ roleMetrics.assignedUsers }}</div>
          <div class="metric-trend positive">{{ roleMetrics.assignmentRate }}%覆盖率</div>
        </div>
      </div>
      <div class="metric-card">
        <div class="metric-icon admin-icon">
          <ShieldIcon />
        </div>
        <div class="metric-content">
          <h3>管理员角色</h3>
          <div class="metric-value">{{ roleMetrics.adminRoles }}</div>
          <div class="metric-trend warning">高权限级别</div>
        </div>
      </div>
    </div>

    <!-- 工具栏 -->
    <div class="toolbar">
      <div class="search-section">
        <el-input
          v-model="searchQuery"
          placeholder="搜索角色名称、代码或描述..."
          prefix-icon="Search"
          clearable
          style="width: 300px"
          @input="handleSearch"
        />
      </div>
      <div class="action-section">
        <el-button type="primary" @click="showCreateRoleDialog = true">
          <Plus style="width: 16px; height: 16px; margin-right: 5px" />
          创建角色
        </el-button>
        <el-button @click="showPermissionManagementDialog = true">
          <KeyIcon style="width: 16px; height: 16px; margin-right: 5px" />
          权限管理
        </el-button>
        <el-button @click="exportRoleData">
          <Download style="width: 16px; height: 16px; margin-right: 5px" />
          导出数据
        </el-button>
      </div>
    </div>

    <!-- 角色列表 -->
    <div class="role-list-container">
      <el-table
        :data="filteredRoles"
        v-loading="tableLoading"
        stripe
        border
        style="width: 100%"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="name" label="角色名称" width="150">
          <template #default="{ row }">
            <div class="role-name-cell">
              <div class="role-color" :style="{ backgroundColor: row.color }"></div>
              <span>{{ row.name }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="code" label="角色代码" width="120" />
        <el-table-column prop="description" label="描述" show-overflow-tooltip />
        <el-table-column prop="level" label="权限级别" width="100">
          <template #default="{ row }">
            <el-tag :type="getRoleLevelType(row.level)" size="small">
              {{ getRoleLevelText(row.level) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="userCount" label="用户数量" width="100" align="center">
          <template #default="{ row }">
            <el-badge :value="row.userCount" class="user-badge">
              <UsersIcon style="width: 16px; height: 16px" />
            </el-badge>
          </template>
        </el-table-column>
        <el-table-column prop="permissionCount" label="权限数量" width="100" align="center" />
        <el-table-column prop="status" label="状态" width="80" align="center">
          <template #default="{ row }">
            <el-switch
              v-model="row.status"
              :active-value="1"
              :inactive-value="0"
              @change="handleStatusChange(row)"
            />
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" width="120">
          <template #default="{ row }">
            {{ formatDate(row.createdAt) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button size="small" @click="viewRoleDetail(row)">
              <View style="width: 14px; height: 14px" />
            </el-button>
            <el-button size="small" type="primary" @click="editRole(row)">
              <Edit style="width: 14px; height: 14px" />
            </el-button>
            <el-button size="small" @click="manageRoleUsers(row)">
              <UserIcon style="width: 14px; height: 14px" />
            </el-button>
            <el-button size="small" type="danger" @click="deleteRole(row)">
              <Delete style="width: 14px; height: 14px" />
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页器 -->
      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="totalRoles"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </div>

    <!-- 角色详情对话框 -->
    <el-dialog
      v-model="showRoleDetailDialog"
      :title="`角色详情 - ${currentRole?.name}`"
      width="60%"
      class="role-detail-dialog"
    >
      <div v-if="currentRole" class="role-detail-content">
        <div class="role-basic-info">
          <h3>基本信息</h3>
          <div class="info-grid">
            <div class="info-item">
              <label>角色名称：</label>
              <span>{{ currentRole.name }}</span>
            </div>
            <div class="info-item">
              <label>角色代码：</label>
              <span>{{ currentRole.code }}</span>
            </div>
            <div class="info-item">
              <label>权限级别：</label>
              <el-tag :type="getRoleLevelType(currentRole.level)">
                {{ getRoleLevelText(currentRole.level) }}
              </el-tag>
            </div>
            <div class="info-item">
              <label>创建时间：</label>
              <span>{{ formatDate(currentRole.createdAt) }}</span>
            </div>
          </div>
          <div class="info-item full-width">
            <label>描述：</label>
            <span>{{ currentRole.description }}</span>
          </div>
        </div>

        <div class="role-permissions">
          <h3>权限列表</h3>
          <el-tree
            :data="currentRole.permissions"
            show-checkbox
            node-key="id"
            :default-checked-keys="currentRole.checkedPermissions"
            :props="{ children: 'children', label: 'name' }"
          />
        </div>

        <div class="role-users">
          <h3>绑定用户 ({{ currentRole.users?.length || 0 }}人)</h3>
          <div class="user-list">
            <el-tag
              v-for="user in currentRole.users"
              :key="user.id"
              class="user-tag"
              closable
              @close="removeUserFromRole(user.id)"
            >
              <Avatar :size="20" :src="user.avatar" style="margin-right: 5px" />
              {{ user.name }}
            </el-tag>
          </div>
        </div>
      </div>
    </el-dialog>

    <!-- 创建/编辑角色对话框 -->
    <el-dialog
      v-model="showCreateRoleDialog"
      :title="editingRole ? '编辑角色' : '创建角色'"
      width="50%"
      class="role-form-dialog"
    >
      <el-form
        ref="roleFormRef"
        :model="roleForm"
        :rules="roleFormRules"
        label-width="100px"
      >
        <el-form-item label="角色名称" prop="name">
          <el-input v-model="roleForm.name" placeholder="请输入角色名称" />
        </el-form-item>
        <el-form-item label="角色代码" prop="code">
          <el-input v-model="roleForm.code" placeholder="请输入角色代码（英文）" />
        </el-form-item>
        <el-form-item label="权限级别" prop="level">
          <el-select v-model="roleForm.level" placeholder="请选择权限级别">
            <el-option label="普通用户" :value="1" />
            <el-option label="高级用户" :value="2" />
            <el-option label="管理员" :value="3" />
            <el-option label="超级管理员" :value="4" />
          </el-select>
        </el-form-item>
        <el-form-item label="角色颜色" prop="color">
          <el-color-picker v-model="roleForm.color" />
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input
            v-model="roleForm.description"
            type="textarea"
            :rows="3"
            placeholder="请输入角色描述"
          />
        </el-form-item>
        <el-form-item label="状态">
          <el-switch
            v-model="roleForm.status"
            :active-value="1"
            :inactive-value="0"
            active-text="启用"
            inactive-text="禁用"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="showCreateRoleDialog = false">取消</el-button>
          <el-button type="primary" @click="saveRole" :loading="saving">
            {{ editingRole ? '保存' : '创建' }}
          </el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 用户角色分配对话框 -->
    <el-dialog
      v-model="showUserAssignDialog"
      title="用户角色分配"
      width="60%"
      class="user-assign-dialog"
    >
      <div class="user-assign-content">
        <div class="assign-section">
          <h3>选择用户</h3>
          <el-transfer
            v-model="assignedUserIds"
            :data="allUsers"
            :titles="['可选用户', '已分配用户']"
            :button-texts="['移除', '分配']"
            :format="{
              noChecked: '${total}',
              hasChecked: '${checked}/${total}'
            }"
            filterable
            filter-placeholder="搜索用户"
            style="text-align: left; display: inline-block"
          >
            <template #default="{ option }">
              <div class="user-option">
                <Avatar :size="24" :src="option.avatar" />
                <span style="margin-left: 8px">{{ option.label }}</span>
              </div>
            </template>
          </el-transfer>
        </div>
      </div>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="showUserAssignDialog = false">取消</el-button>
          <el-button type="primary" @click="saveUserAssignment" :loading="saving">
            保存分配
          </el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 权限管理对话框 -->
    <el-dialog
      v-model="showPermissionManagementDialog"
      title="权限节点管理"
      width="70%"
      class="permission-management-dialog"
    >
      <div class="permission-management-content">
        <div class="permission-toolbar">
          <el-button type="primary" @click="addPermissionNode">
            <Plus style="width: 16px; height: 16px; margin-right: 5px" />
            添加权限节点
          </el-button>
          <el-button @click="expandAllPermissions">
            <FolderOpened style="width: 16px; height: 16px; margin-right: 5px" />
            展开全部
          </el-button>
          <el-button @click="collapseAllPermissions">
            <Folder style="width: 16px; height: 16px; margin-right: 5px" />
            折叠全部
          </el-button>
        </div>

        <el-tree
          ref="permissionTreeRef"
          :data="permissionTree"
          show-checkbox
          node-key="id"
          :props="{ children: 'children', label: 'name' }"
          :default-expand-all="false"
          class="permission-tree"
        >
          <template #default="{ node, data }">
            <div class="permission-node">
              <span class="permission-name">{{ data.name }}</span>
              <span class="permission-code">({{ data.code }})</span>
              <div class="permission-actions">
                <el-button size="small" type="text" @click="editPermissionNode(data)">
                  编辑
                </el-button>
                <el-button size="small" type="text" @click="addChildPermission(data)">
                  添加子权限
                </el-button>
                <el-button size="small" type="text" style="color: #f56c6c" @click="deletePermissionNode(data)">
                  删除
                </el-button>
              </div>
            </div>
          </template>
        </el-tree>
      </div>
    </el-dialog>

    <!-- 权限节点编辑对话框 -->
    <el-dialog
      v-model="showPermissionEditDialog"
      :title="editingPermission ? '编辑权限节点' : '添加权限节点'"
      width="40%"
    >
      <el-form
        ref="permissionFormRef"
        :model="permissionForm"
        :rules="permissionFormRules"
        label-width="100px"
      >
        <el-form-item label="权限名称" prop="name">
          <el-input v-model="permissionForm.name" placeholder="请输入权限名称" />
        </el-form-item>
        <el-form-item label="权限代码" prop="code">
          <el-input v-model="permissionForm.code" placeholder="请输入权限代码" />
        </el-form-item>
        <el-form-item label="父权限" prop="parentId">
          <el-tree-select
            v-model="permissionForm.parentId"
            :data="permissionTree"
            :props="{ children: 'children', label: 'name', value: 'id' }"
            placeholder="选择父权限（可选）"
            clearable
            check-strictly
          />
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input
            v-model="permissionForm.description"
            type="textarea"
            :rows="3"
            placeholder="请输入权限描述"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="showPermissionEditDialog = false">取消</el-button>
          <el-button type="primary" @click="savePermissionNode" :loading="saving">
            {{ editingPermission ? '保存' : '添加' }}
          </el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, nextTick } from 'vue'
import type { FormInstance, FormRules, TableInstance } from 'element-plus'
import { ElMessage, ElMessageBox, ElNotification } from 'element-plus'
import {
  Plus, Download, Search, View, Edit, Delete,
  Key as KeyIcon, User as UserIcon, Users as UsersIcon,
  Shield as ShieldIcon, Avatar, FolderOpened, Folder
} from '@element-plus/icons-vue'

// 类型定义
interface Role {
  id: string
  name: string
  code: string
  description: string
  level: number
  color: string
  status: number
  userCount: number
  permissionCount: number
  createdAt: string
  updatedAt: string
  permissions: Permission[]
  checkedPermissions: string[]
  users: User[]
}

interface Permission {
  id: string
  name: string
  code: string
  description: string
  parentId: string | null
  children?: Permission[]
  type: 'menu' | 'button' | 'api'
  level: number
}

interface User {
  id: string
  key: string
  label: string
  name: string
  avatar: string
  email: string
  status: number
}

interface RoleForm {
  id?: string
  name: string
  code: string
  description: string
  level: number
  color: string
  status: number
}

interface PermissionForm {
  id?: string
  name: string
  code: string
  description: string
  parentId: string | null
  type: 'menu' | 'button' | 'api'
}

// 响应式数据
const roleMetrics = reactive({
  totalRoles: 18,
  newRoles: 3,
  totalPermissions: 156,
  activePermissions: 142,
  assignedUsers: 1247,
  assignmentRate: 89.3,
  adminRoles: 5
})

// 表单和对话框状态
const showCreateRoleDialog = ref(false)
const showRoleDetailDialog = ref(false)
const showUserAssignDialog = ref(false)
const showPermissionManagementDialog = ref(false)
const showPermissionEditDialog = ref(false)

// 表单引用
const roleFormRef = ref<FormInstance>()
const permissionFormRef = ref<FormInstance>()
const permissionTreeRef = ref()

// 搜索和过滤
const searchQuery = ref('')
const tableLoading = ref(false)
const saving = ref(false)

// 分页
const currentPage = ref(1)
const pageSize = ref(20)
const totalRoles = ref(0)

// 当前操作数据
const currentRole = ref<Role | null>(null)
const editingRole = ref<Role | null>(null)
const editingPermission = ref<Permission | null>(null)
const selectedRoles = ref<Role[]>([])
const assignedUserIds = ref<string[]>([])

// 角色表单
const roleForm = reactive<RoleForm>({
  name: '',
  code: '',
  description: '',
  level: 1,
  color: '#409EFF',
  status: 1
})

// 权限表单
const permissionForm = reactive<PermissionForm>({
  name: '',
  code: '',
  description: '',
  parentId: null,
  type: 'menu'
})

// 角色表单验证规则
const roleFormRules: FormRules = {
  name: [
    { required: true, message: '请输入角色名称', trigger: 'blur' },
    { min: 2, max: 20, message: '名称长度2-20个字符', trigger: 'blur' }
  ],
  code: [
    { required: true, message: '请输入角色代码', trigger: 'blur' },
    { pattern: /^[A-Z_]+$/, message: '代码只能包含大写字母和下划线', trigger: 'blur' }
  ],
  level: [
    { required: true, message: '请选择权限级别', trigger: 'change' }
  ],
  description: [
    { max: 200, message: '描述不能超过200个字符', trigger: 'blur' }
  ]
}

// 权限表单验证规则
const permissionFormRules: FormRules = {
  name: [
    { required: true, message: '请输入权限名称', trigger: 'blur' }
  ],
  code: [
    { required: true, message: '请输入权限代码', trigger: 'blur' },
    { pattern: /^[a-z:_]+$/, message: '代码只能包含小写字母、冒号和下划线', trigger: 'blur' }
  ]
}

// 模拟数据 - 角色列表
const mockRoles = ref<Role[]>([
  {
    id: '1',
    name: '超级管理员',
    code: 'SUPER_ADMIN',
    description: '系统超级管理员，具有所有权限',
    level: 4,
    color: '#f56c6c',
    status: 1,
    userCount: 2,
    permissionCount: 156,
    createdAt: '2024-01-15',
    updatedAt: '2024-01-15',
    permissions: [],
    checkedPermissions: [],
    users: []
  },
  {
    id: '2',
    name: '系统管理员',
    code: 'SYSTEM_ADMIN',
    description: '系统管理员，负责系统维护和配置',
    level: 3,
    color: '#e6a23c',
    status: 1,
    userCount: 5,
    permissionCount: 98,
    createdAt: '2024-01-16',
    updatedAt: '2024-01-16',
    permissions: [],
    checkedPermissions: [],
    users: []
  },
  {
    id: '3',
    name: '商品管理员',
    code: 'PRODUCT_MANAGER',
    description: '负责商品信息管理、上下架和库存管理',
    level: 2,
    color: '#409eff',
    status: 1,
    userCount: 12,
    permissionCount: 45,
    createdAt: '2024-01-17',
    updatedAt: '2024-01-17',
    permissions: [],
    checkedPermissions: [],
    users: []
  },
  {
    id: '4',
    name: '订单管理员',
    code: 'ORDER_MANAGER',
    description: '负责订单处理、物流跟踪和售后服务',
    level: 2,
    color: '#67c23a',
    status: 1,
    userCount: 18,
    permissionCount: 38,
    createdAt: '2024-01-18',
    updatedAt: '2024-01-18',
    permissions: [],
    checkedPermissions: [],
    users: []
  },
  {
    id: '5',
    name: '财务管理员',
    code: 'FINANCE_MANAGER',
    description: '负责财务管理、收入统计和对账管理',
    level: 2,
    color: '#909399',
    status: 1,
    userCount: 8,
    permissionCount: 42,
    createdAt: '2024-01-19',
    updatedAt: '2024-01-19',
    permissions: [],
    checkedPermissions: [],
    users: []
  },
  {
    id: '6',
    name: '客服专员',
    code: 'CUSTOMER_SERVICE',
    description: '客服专员，负责用户咨询和问题处理',
    level: 1,
    color: '#9c27b0',
    status: 1,
    userCount: 25,
    permissionCount: 22,
    createdAt: '2024-01-20',
    updatedAt: '2024-01-20',
    permissions: [],
    checkedPermissions: [],
    users: []
  },
  {
    id: '7',
    name: '普通用户',
    code: 'NORMAL_USER',
    description: '普通用户，基本浏览和操作权限',
    level: 1,
    color: '#607d8b',
    status: 1,
    userCount: 1156,
    permissionCount: 15,
    createdAt: '2024-01-21',
    updatedAt: '2024-01-21',
    permissions: [],
    checkedPermissions: [],
    users: []
  }
])

// 模拟数据 - 权限树
const permissionTree = ref<Permission[]>([
  {
    id: '1',
    name: '系统管理',
    code: 'system',
    description: '系统管理模块',
    parentId: null,
    type: 'menu',
    level: 1,
    children: [
      {
        id: '1-1',
        name: '用户管理',
        code: 'system:user',
        description: '用户信息管理',
        parentId: '1',
        type: 'menu',
        level: 2,
        children: [
          {
            id: '1-1-1',
            name: '用户查询',
            code: 'system:user:query',
            description: '查询用户列表',
            parentId: '1-1',
            type: 'api',
            level: 3
          },
          {
            id: '1-1-2',
            name: '用户新增',
            code: 'system:user:add',
            description: '新增用户',
            parentId: '1-1',
            type: 'button',
            level: 3
          },
          {
            id: '1-1-3',
            name: '用户编辑',
            code: 'system:user:edit',
            description: '编辑用户信息',
            parentId: '1-1',
            type: 'button',
            level: 3
          },
          {
            id: '1-1-4',
            name: '用户删除',
            code: 'system:user:delete',
            description: '删除用户',
            parentId: '1-1',
            type: 'button',
            level: 3
          }
        ]
      },
      {
        id: '1-2',
        name: '角色管理',
        code: 'system:role',
        description: '角色权限管理',
        parentId: '1',
        type: 'menu',
        level: 2,
        children: [
          {
            id: '1-2-1',
            name: '角色查询',
            code: 'system:role:query',
            description: '查询角色列表',
            parentId: '1-2',
            type: 'api',
            level: 3
          },
          {
            id: '1-2-2',
            name: '角色新增',
            code: 'system:role:add',
            description: '新增角色',
            parentId: '1-2',
            type: 'button',
            level: 3
          },
          {
            id: '1-2-3',
            name: '角色编辑',
            code: 'system:role:edit',
            description: '编辑角色信息',
            parentId: '1-2',
            type: 'button',
            level: 3
          },
          {
            id: '1-2-4',
            name: '权限分配',
            code: 'system:role:permission',
            description: '分配角色权限',
            parentId: '1-2',
            type: 'button',
            level: 3
          }
        ]
      }
    ]
  },
  {
    id: '2',
    name: '商品管理',
    code: 'product',
    description: '商品管理模块',
    parentId: null,
    type: 'menu',
    level: 1,
    children: [
      {
        id: '2-1',
        name: '商品列表',
        code: 'product:list',
        description: '商品列表管理',
        parentId: '2',
        type: 'menu',
        level: 2,
        children: [
          {
            id: '2-1-1',
            name: '商品查询',
            code: 'product:list:query',
            description: '查询商品列表',
            parentId: '2-1',
            type: 'api',
            level: 3
          },
          {
            id: '2-1-2',
            name: '商品上架',
            code: 'product:list:publish',
            description: '商品上架操作',
            parentId: '2-1',
            type: 'button',
            level: 3
          },
          {
            id: '2-1-3',
            name: '商品下架',
            code: 'product:list:unpublish',
            description: '商品下架操作',
            parentId: '2-1',
            type: 'button',
            level: 3
          }
        ]
      }
    ]
  },
  {
    id: '3',
    name: '订单管理',
    code: 'order',
    description: '订单管理模块',
    parentId: null,
    type: 'menu',
    level: 1,
    children: [
      {
        id: '3-1',
        name: '订单列表',
        code: 'order:list',
        description: '订单列表查询',
        parentId: '3',
        type: 'menu',
        level: 2
      },
      {
        id: '3-2',
        name: '订单统计',
        code: 'order:statistics',
        description: '订单数据统计',
        parentId: '3',
        type: 'menu',
        level: 2
      }
    ]
  }
])

// 模拟数据 - 用户列表
const allUsers = ref<User[]>([
  {
    id: '1',
    key: '1',
    label: '管理员 (admin@example.com)',
    name: '管理员',
    avatar: '/avatars/admin.jpg',
    email: 'admin@example.com',
    status: 1
  },
  {
    id: '2',
    key: '2',
    label: '张三 (zhangsan@example.com)',
    name: '张三',
    avatar: '/avatars/zhangsan.jpg',
    email: 'zhangsan@example.com',
    status: 1
  },
  {
    id: '3',
    key: '3',
    label: '李四 (lisi@example.com)',
    name: '李四',
    avatar: '/avatars/lisi.jpg',
    email: 'lisi@example.com',
    status: 1
  },
  {
    id: '4',
    key: '4',
    label: '王五 (wangwu@example.com)',
    name: '王五',
    avatar: '/avatars/wangwu.jpg',
    email: 'wangwu@example.com',
    status: 1
  }
])

// 计算属性 - 过滤后的角色列表
const filteredRoles = computed(() => {
  if (!searchQuery.value) {
    return mockRoles.value
  }
  const query = searchQuery.value.toLowerCase()
  return mockRoles.value.filter(role =>
    role.name.toLowerCase().includes(query) ||
    role.code.toLowerCase().includes(query) ||
    role.description.toLowerCase().includes(query)
  )
})

// 方法 - 日期格式化
const formatDate = (dateStr: string): string => {
  return new Date(dateStr).toLocaleDateString('zh-CN')
}

// 方法 - 获取角色级别类型
const getRoleLevelType = (level: number): string => {
  const types: Record<number, string> = {
    1: 'info',
    2: 'success',
    3: 'warning',
    4: 'danger'
  }
  return types[level] || 'info'
}

// 方法 - 获取角色级别文本
const getRoleLevelText = (level: number): string => {
  const texts: Record<number, string> = {
    1: '普通用户',
    2: '高级用户',
    3: '管理员',
    4: '超级管理员'
  }
  return texts[level] || '普通用户'
}

// 方法 - 搜索处理
const handleSearch = () => {
  currentPage.value = 1
  // 实际项目中这里可以调用 API 获取搜索结果
}

// 方法 - 分页处理
const handleSizeChange = (size: number) => {
  pageSize.value = size
  currentPage.value = 1
  // 实际项目中这里可以调用 API 获取数据
}

const handleCurrentChange = (page: number) => {
  currentPage.value = page
  // 实际项目中这里可以调用 API 获取数据
}

// 方法 - 选择变化处理
const handleSelectionChange = (selection: Role[]) => {
  selectedRoles.value = selection
}

// 方法 - 状态切换
const handleStatusChange = async (role: Role) => {
  try {
    // 模拟 API 调用
    await new Promise(resolve => setTimeout(resolve, 500))
    ElMessage.success(`角色 ${role.name} 状态已${role.status ? '启用' : '禁用'}`)
  } catch (error) {
    // 操作失败，恢复状态
    role.status = role.status ? 0 : 1
    ElMessage.error('状态更新失败')
  }
}

// 方法 - 查看角色详情
const viewRoleDetail = (role: Role) => {
  currentRole.value = {
    ...role,
    permissions: permissionTree.value,
    checkedPermissions: ['1-1-1', '1-1-2', '2-1-1'], // 模拟已勾选权限
    users: allUsers.value.slice(0, 3) // 模拟绑定用户
  }
  showRoleDetailDialog.value = true
}

// 方法 - 编辑角色
const editRole = (role: Role) => {
  editingRole.value = role
  Object.assign(roleForm, {
    id: role.id,
    name: role.name,
    code: role.code,
    description: role.description,
    level: role.level,
    color: role.color,
    status: role.status
  })
  showCreateRoleDialog.value = true
}

// 方法 - 管理角色用户
const manageRoleUsers = (role: Role) => {
  currentRole.value = role
  // 模拟获取已分配用户 ID
  assignedUserIds.value = allUsers.value.slice(0, 2).map(user => user.key)
  showUserAssignDialog.value = true
}

// 方法 - 删除角色
const deleteRole = async (role: Role) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除角色 "${role.name}" 吗？删除后将无法恢复。`,
      '删除确认',
      {
        confirmButtonText: '确定删除',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    // 模拟删除操作
    mockRoles.value = mockRoles.value.filter(r => r.id !== role.id)
    roleMetrics.totalRoles--

    ElMessage.success('角色删除成功')
  } catch {
    ElMessage.info('已取消删除操作')
  }
}

// 方法 - 保存角色
const saveRole = async () => {
  if (!roleFormRef.value) return

  try {
    await roleFormRef.value.validate()
    saving.value = true

    // 模拟 API 调用
    await new Promise(resolve => setTimeout(resolve, 1000))

    if (editingRole.value) {
      // 编辑模式
      const index = mockRoles.value.findIndex(r => r.id === editingRole.value!.id)
      if (index !== -1) {
        mockRoles.value[index] = {
          ...mockRoles.value[index],
          ...roleForm,
          updatedAt: new Date().toISOString().split('T')[0]
        }
      }
      ElMessage.success('角色修改成功')
    } else {
      // 新增模式
      const newRole: Role = {
        id: Date.now().toString(),
        ...roleForm,
        userCount: 0,
        permissionCount: 0,
        createdAt: new Date().toISOString().split('T')[0],
        updatedAt: new Date().toISOString().split('T')[0],
        permissions: [],
        checkedPermissions: [],
        users: []
      }
      mockRoles.value.unshift(newRole)
      roleMetrics.totalRoles++
      roleMetrics.newRoles++
      ElMessage.success('角色创建成功')
    }

    showCreateRoleDialog.value = false
    resetRoleForm()
  } catch (error) {
    console.error('保存失败:', error)
  } finally {
    saving.value = false
  }
}

// 方法 - 重置角色表单
const resetRoleForm = () => {
  editingRole.value = null
  Object.assign(roleForm, {
    name: '',
    code: '',
    description: '',
    level: 1,
    color: '#409EFF',
    status: 1
  })
  roleFormRef.value?.resetFields()
}

// 方法 - 保存用户分配
const saveUserAssignment = async () => {
  try {
    saving.value = true

    // 模拟 API 调用
    await new Promise(resolve => setTimeout(resolve, 800))

    if (currentRole.value) {
      const roleIndex = mockRoles.value.findIndex(r => r.id === currentRole.value!.id)
      if (roleIndex !== -1) {
        mockRoles.value[roleIndex].userCount = assignedUserIds.value.length
      }
    }

    ElMessage.success('用户角色分配成功')
    showUserAssignDialog.value = false
  } catch (error) {
    ElMessage.error('用户角色分配失败')
  } finally {
    saving.value = false
  }
}

// 方法 - 从角色移除用户
const removeUserFromRole = async (userId: string) => {
  try {
    await ElMessageBox.confirm('确定要移除该用户吗？', '移除确认')
    // 模拟移除操作
    if (currentRole.value && currentRole.value.users) {
      currentRole.value.users = currentRole.value.users.filter(user => user.id !== userId)
    }
    ElMessage.success('用户移除成功')
  } catch {
    ElMessage.info('已取消移除操作')
  }
}

// 方法 - 添加权限节点
const addPermissionNode = () => {
  editingPermission.value = null
  Object.assign(permissionForm, {
    name: '',
    code: '',
    description: '',
    parentId: null,
    type: 'menu'
  })
  showPermissionEditDialog.value = true
}

// 方法 - 编辑权限节点
const editPermissionNode = (permission: Permission) => {
  editingPermission.value = permission
  Object.assign(permissionForm, {
    id: permission.id,
    name: permission.name,
    code: permission.code,
    description: permission.description,
    parentId: permission.parentId,
    type: permission.type
  })
  showPermissionEditDialog.value = true
}

// 方法 - 添加子权限
const addChildPermission = (parent: Permission) => {
  editingPermission.value = null
  Object.assign(permissionForm, {
    name: '',
    code: '',
    description: '',
    parentId: parent.id,
    type: 'menu'
  })
  showPermissionEditDialog.value = true
}

// 方法 - 删除权限节点
const deletePermissionNode = async (permission: Permission) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除权限节点 "${permission.name}" 吗？删除后将无法恢复。`,
      '删除确认',
      {
        confirmButtonText: '确定删除',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    // TODO: 实际删除权限节点的逻辑
    ElMessage.success('权限节点删除成功')
  } catch {
    ElMessage.info('已取消删除操作')
  }
}

// 方法 - 保存权限节点
const savePermissionNode = async () => {
  if (!permissionFormRef.value) return

  try {
    await permissionFormRef.value.validate()
    saving.value = true

    // 模拟 API 调用
    await new Promise(resolve => setTimeout(resolve, 500))

    if (editingPermission.value) {
      ElMessage.success('权限节点修改成功')
    } else {
      ElMessage.success('权限节点创建成功')
    }

    showPermissionEditDialog.value = false
  } catch (error) {
    ElMessage.error('保存失败')
  } finally {
    saving.value = false
  }
}

// 方法 - 展开所有权限
const expandAllPermissions = () => {
  // TODO: 实现展开所有树节点
  ElMessage.info('已展开所有权限节点')
}

// 方法 - 折叠所有权限
const collapseAllPermissions = () => {
  // TODO: 实现折叠所有树节点
  ElMessage.info('已折叠所有权限节点')
}

// 方法 - 导出数据
const exportRoleData = () => {
  try {
    const csvContent = generateRoleCSV()
    downloadCSV(csvContent, '角色权限管理数据.csv')
    ElNotification({
      title: '导出成功',
      message: '角色数据已成功导出为CSV文件',
      type: 'success',
      duration: 3000
    })
  } catch (error) {
    ElMessage.error('导出数据失败')
  }
}

// 方法 - 生成CSV数据
const generateRoleCSV = (): string => {
  const headers = [
    '角色ID',
    '角色名称',
    '角色代码',
    '描述',
    '权限级别',
    '状态',
    '用户数量',
    '权限数量',
    '创建时间',
    '更新时间'
  ]

  const rows = filteredRoles.value.map(role => [
    role.id,
    role.name,
    role.code,
    role.description,
    getRoleLevelText(role.level),
    role.status ? '启用' : '禁用',
    role.userCount,
    role.permissionCount,
    role.createdAt,
    role.updatedAt
  ])

  const csvData = [headers, ...rows]
  return '\uFEFF' + csvData.map(row =>
    row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')
  ).join('\n')
}

// 方法 - 下载CSV文件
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
  URL.revokeObjectURL(url)
}

// 组件挂载
onMounted(() => {
  totalRoles.value = mockRoles.value.length

  // 模拟加载状态
  tableLoading.value = true
  setTimeout(() => {
    tableLoading.value = false
  }, 800)

  // 初始化权限统计
  const totalPermissions = countPermissions(permissionTree.value)
  roleMetrics.totalPermissions = totalPermissions
  roleMetrics.activePermissions = Math.floor(totalPermissions * 0.91)
})

// 辅助方法 - 统计权限数量
const countPermissions = (permissions: Permission[]): number => {
  let count = 0
  for (const permission of permissions) {
    count++
    if (permission.children) {
      count += countPermissions(permission.children)
    }
  }
  return count
}
</script>

<style scoped>
.role-management {
  padding: 24px;
  background: #f5f6fa;
  min-height: calc(100vh - 60px);
}

.page-header {
  margin-bottom: 32px;
  padding: 0 4px;
}

.page-header h1 {
  font-size: 32px;
  font-weight: 700;
  color: #1a1a1a;
  margin-bottom: 12px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.page-description {
  color: #64748b;
  font-size: 16px;
  line-height: 1.6;
  margin: 0;
}

/* 指标卡片样式 */
.metrics-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 24px;
  margin-bottom: 32px;
}

.metric-card {
  background: white;
  border-radius: 16px;
  padding: 28px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  border: 1px solid #e2e8f0;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

.metric-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
}

.metric-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.12);
}

.metric-card {
  display: flex;
  align-items: center;
  gap: 20px;
}

.metric-icon {
  width: 64px;
  height: 64px;
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.role-icon {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.permission-icon {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  color: white;
}

.user-icon {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
  color: white;
}

.admin-icon {
  background: linear-gradient(135deg, #fa709a 0%, #fee140 100%);
  color: white;
}

.metric-content {
  flex: 1;
}

.metric-content h3 {
  font-size: 14px;
  color: #64748b;
  margin-bottom: 8px;
  font-weight: 500;
}

.metric-value {
  font-size: 32px;
  font-weight: 700;
  color: #1e293b;
  margin-bottom: 6px;
  line-height: 1;
}

.metric-trend {
  font-size: 13px;
  font-weight: 500;
  padding: 4px 8px;
  border-radius: 8px;
  display: inline-block;
}

.metric-trend.positive {
  color: #059669;
  background: #ecfdf5;
}

.metric-trend.neutral {
  color: #0ea5e9;
  background: #e0f2fe;
}

.metric-trend.warning {
  color: #d97706;
  background: #fef3c7;
}

/* 工具栏样式 */
.toolbar {
  background: white;
  border-radius: 12px;
  padding: 20px 24px;
  margin-bottom: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  border: 1px solid #e2e8f0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
}

.search-section {
  flex: 1;
  min-width: 300px;
}

.action-section {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

/* 表格容器样式 */
.role-list-container {
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  border: 1px solid #e2e8f0;
}

/* 角色名称单元格样式 */
.role-name-cell {
  display: flex;
  align-items: center;
  gap: 8px;
}

.role-color {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  flex-shrink: 0;
}

/* 用户徽章样式 */
.user-badge {
  display: inline-flex;
  align-items: center;
}

/* 分页器样式 */
.pagination-wrapper {
  margin-top: 24px;
  display: flex;
  justify-content: center;
}

/* 对话框样式 */
.role-detail-dialog .role-detail-content {
  padding: 8px;
}

.role-basic-info {
  margin-bottom: 32px;
}

.role-basic-info h3 {
  font-size: 18px;
  font-weight: 600;
  color: #1e293b;
  margin-bottom: 16px;
  padding-bottom: 8px;
  border-bottom: 2px solid #e2e8f0;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  margin-bottom: 16px;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.info-item.full-width {
  grid-column: 1 / -1;
}

.info-item label {
  font-size: 14px;
  font-weight: 500;
  color: #64748b;
}

.info-item span {
  font-size: 15px;
  color: #1e293b;
}

.role-permissions {
  margin-bottom: 32px;
}

.role-permissions h3 {
  font-size: 18px;
  font-weight: 600;
  color: #1e293b;
  margin-bottom: 16px;
  padding-bottom: 8px;
  border-bottom: 2px solid #e2e8f0;
}

.role-users h3 {
  font-size: 18px;
  font-weight: 600;
  color: #1e293b;
  margin-bottom: 16px;
  padding-bottom: 8px;
  border-bottom: 2px solid #e2e8f0;
}

.user-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.user-tag {
  display: flex;
  align-items: center;
  margin-bottom: 8px;
}

/* 用户分配对话框样式 */
.user-assign-content {
  padding: 8px;
}

.assign-section h3 {
  font-size: 18px;
  font-weight: 600;
  color: #1e293b;
  margin-bottom: 16px;
}

.user-option {
  display: flex;
  align-items: center;
}

/* 权限管理对话框样式 */
.permission-management-content {
  padding: 8px;
}

.permission-toolbar {
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 1px solid #e2e8f0;
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.permission-tree {
  max-height: 400px;
  overflow-y: auto;
}

.permission-node {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  padding: 4px 8px;
  border-radius: 6px;
}

.permission-node:hover {
  background: #f8fafc;
}

.permission-name {
  font-weight: 500;
  color: #1e293b;
}

.permission-code {
  font-size: 12px;
  color: #64748b;
  margin-left: 8px;
}

.permission-actions {
  display: flex;
  gap: 4px;
  opacity: 0;
  transition: opacity 0.2s;
}

.permission-node:hover .permission-actions {
  opacity: 1;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .role-management {
    padding: 16px;
  }

  .page-header h1 {
    font-size: 24px;
  }

  .metrics-grid {
    grid-template-columns: 1fr;
    gap: 16px;
  }

  .metric-card {
    padding: 20px;
  }

  .toolbar {
    flex-direction: column;
    align-items: stretch;
  }

  .search-section {
    min-width: auto;
  }

  .action-section {
    justify-content: center;
  }

  .info-grid {
    grid-template-columns: 1fr;
  }
}

/* 动画效果 */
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

.metric-card {
  animation: fadeInUp 0.5s ease-out;
}

.metric-card:nth-child(1) { animation-delay: 0.1s; }
.metric-card:nth-child(2) { animation-delay: 0.2s; }
.metric-card:nth-child(3) { animation-delay: 0.3s; }
.metric-card:nth-child(4) { animation-delay: 0.4s; }

/* 滚动条样式 */
.permission-tree::-webkit-scrollbar {
  width: 6px;
}

.permission-tree::-webkit-scrollbar-track {
  background: #f1f5f9;
  border-radius: 3px;
}

.permission-tree::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 3px;
}

.permission-tree::-webkit-scrollbar-thumb:hover {
  background: #94a3b8;
}
</style>