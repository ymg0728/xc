<template>
  <div class="user-detail">
    <div class="page-header">
      <h1>用户详情</h1>
      <p>查看和编辑用户详细信息</p>
    </div>

    <el-card v-loading="loading">
      <el-descriptions v-if="userInfo" :column="2" border>
        <el-descriptions-item label="用户ID">{{ userInfo.id }}</el-descriptions-item>
        <el-descriptions-item label="用户名">{{ userInfo.username }}</el-descriptions-item>
        <el-descriptions-item label="手机号">{{ userInfo.phone }}</el-descriptions-item>
        <el-descriptions-item label="邮箱">{{ userInfo.email }}</el-descriptions-item>
        <el-descriptions-item label="注册时间">{{ userInfo.createTime }}</el-descriptions-item>
        <el-descriptions-item label="最后登录">{{ userInfo.lastLogin }}</el-descriptions-item>
        <el-descriptions-item label="用户状态">
          <el-tag :type="userInfo.status === 'active' ? 'success' : 'danger'">
            {{ userInfo.status === 'active' ? '正常' : '禁用' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="会员等级">
          <el-tag type="warning">{{ userInfo.memberLevel }}</el-tag>
        </el-descriptions-item>
      </el-descriptions>

      <div class="action-buttons">
        <el-button type="primary" @click="editUser">编辑用户</el-button>
        <el-button type="warning" @click="resetPassword">重置密码</el-button>
        <el-button :type="userInfo?.status === 'active' ? 'danger' : 'success'" @click="toggleStatus">
          {{ userInfo?.status === 'active' ? '禁用用户' : '启用用户' }}
        </el-button>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'

const route = useRoute()
const loading = ref(false)
const userInfo = ref(null)

const loadUserDetail = async () => {
  loading.value = true
  try {
    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 500))
    userInfo.value = {
      id: route.params.id,
      username: '张三',
      phone: '13800138001',
      email: 'zhangsan@example.com',
      createTime: '2023-09-01 10:30:00',
      lastLogin: '2023-09-27 15:20:00',
      status: 'active',
      memberLevel: '黄金会员'
    }
  } finally {
    loading.value = false
  }
}

const editUser = () => {
  ElMessage.info('编辑用户功能开发中...')
}

const resetPassword = () => {
  ElMessage.info('重置密码功能开发中...')
}

const toggleStatus = () => {
  ElMessage.info('状态切换功能开发中...')
}

onMounted(() => {
  loadUserDetail()
})
</script>

<style scoped>
.user-detail {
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

.action-buttons {
  margin-top: 20px;
  text-align: center;
}

.action-buttons .el-button {
  margin: 0 10px;
}
</style>