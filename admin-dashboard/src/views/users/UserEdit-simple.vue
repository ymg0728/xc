<template>
  <div class="user-edit">
    <div class="page-header">
      <div class="header-left">
        <button class="btn-back" @click="goBack">← 返回用户详情</button>
        <h1>{{ isEdit ? '编辑用户' : '新增用户' }}</h1>
        <div class="user-id" v-if="isEdit">用户ID: {{ userId }}</div>
      </div>
      <div class="header-actions">
        <button class="btn btn-secondary" @click="goBack">取消</button>
        <button class="btn btn-primary" @click="saveUser" :disabled="!isFormValid">
          {{ isEdit ? '保存修改' : '创建用户' }}
        </button>
      </div>
    </div>

    <div class="edit-content">
      <div class="form-section">
        <h3>基本信息</h3>
        <div class="form-grid">
          <div class="form-group">
            <label>用户名 *</label>
            <input
              type="text"
              v-model="userForm.username"
              placeholder="请输入用户名"
              :class="{ error: errors.username }"
            >
            <span class="error-text" v-if="errors.username">{{ errors.username }}</span>
          </div>

          <div class="form-group">
            <label>真实姓名</label>
            <input
              type="text"
              v-model="userForm.realName"
              placeholder="请输入真实姓名"
            >
          </div>

          <div class="form-group">
            <label>手机号 *</label>
            <input
              type="tel"
              v-model="userForm.phone"
              placeholder="请输入手机号"
              :class="{ error: errors.phone }"
            >
            <span class="error-text" v-if="errors.phone">{{ errors.phone }}</span>
          </div>

          <div class="form-group">
            <label>邮箱</label>
            <input
              type="email"
              v-model="userForm.email"
              placeholder="请输入邮箱"
              :class="{ error: errors.email }"
            >
            <span class="error-text" v-if="errors.email">{{ errors.email }}</span>
          </div>

          <div class="form-group">
            <label>性别</label>
            <select v-model="userForm.gender">
              <option value="">请选择</option>
              <option value="male">男</option>
              <option value="female">女</option>
            </select>
          </div>

          <div class="form-group">
            <label>生日</label>
            <input
              type="date"
              v-model="userForm.birthday"
            >
          </div>
        </div>
      </div>

      <div class="form-section">
        <h3>账户设置</h3>
        <div class="form-grid">
          <div class="form-group">
            <label>用户状态</label>
            <select v-model="userForm.status">
              <option value="active">正常</option>
              <option value="inactive">禁用</option>
              <option value="suspended">冻结</option>
            </select>
          </div>

          <div class="form-group">
            <label>用户等级</label>
            <select v-model="userForm.level">
              <option value="bronze">青铜会员</option>
              <option value="silver">白银会员</option>
              <option value="gold">黄金会员</option>
              <option value="platinum">铂金会员</option>
              <option value="diamond">钻石会员</option>
            </select>
          </div>

          <div class="form-group" v-if="!isEdit">
            <label>初始密码</label>
            <input
              type="password"
              v-model="userForm.password"
              placeholder="请输入初始密码"
              :class="{ error: errors.password }"
            >
            <span class="error-text" v-if="errors.password">{{ errors.password }}</span>
          </div>

          <div class="form-group">
            <label>推荐人</label>
            <input
              type="text"
              v-model="userForm.referrer"
              placeholder="推荐人用户名或ID"
            >
          </div>
        </div>
      </div>

      <div class="form-section">
        <h3>个人资料</h3>
        <div class="form-grid">
          <div class="form-group avatar-group">
            <label>头像</label>
            <div class="avatar-upload">
              <div class="avatar-preview">
                <img :src="userForm.avatar || defaultAvatar" alt="头像预览">
              </div>
              <div class="upload-actions">
                <button type="button" class="btn btn-small" @click="uploadAvatar">上传头像</button>
                <button type="button" class="btn btn-small btn-secondary" @click="removeAvatar" v-if="userForm.avatar">删除</button>
              </div>
            </div>
          </div>

          <div class="form-group full-width">
            <label>个人简介</label>
            <textarea
              v-model="userForm.bio"
              placeholder="请输入个人简介"
              rows="3"
            ></textarea>
          </div>
        </div>
      </div>

      <div class="form-section">
        <h3>地址信息</h3>
        <div class="address-list">
          <div class="address-item" v-for="(address, index) in userForm.addresses" :key="index">
            <div class="address-header">
              <h4>地址 {{ index + 1 }}</h4>
              <button type="button" class="btn-remove" @click="removeAddress(index)">删除</button>
            </div>
            <div class="form-grid">
              <div class="form-group">
                <label>收货人</label>
                <input
                  type="text"
                  v-model="address.name"
                  placeholder="收货人姓名"
                >
              </div>
              <div class="form-group">
                <label>联系电话</label>
                <input
                  type="tel"
                  v-model="address.phone"
                  placeholder="联系电话"
                >
              </div>
              <div class="form-group">
                <label>省市区</label>
                <input
                  type="text"
                  v-model="address.region"
                  placeholder="省市区"
                >
              </div>
              <div class="form-group full-width">
                <label>详细地址</label>
                <input
                  type="text"
                  v-model="address.detail"
                  placeholder="详细地址"
                >
              </div>
              <div class="form-group">
                <label>
                  <input
                    type="checkbox"
                    v-model="address.isDefault"
                    @change="setDefaultAddress(index)"
                  >
                  设为默认地址
                </label>
              </div>
            </div>
          </div>
          <button type="button" class="btn btn-dashed" @click="addAddress">+ 添加地址</button>
        </div>
      </div>

      <div class="form-section">
        <h3>备注信息</h3>
        <div class="form-group">
          <label>管理员备注</label>
          <textarea
            v-model="userForm.adminNote"
            placeholder="管理员可以在此添加关于该用户的备注信息"
            rows="4"
          ></textarea>
        </div>
      </div>
    </div>

    <!-- 上传头像模态框 -->
    <div class="modal" v-if="showAvatarModal" @click="closeAvatarModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>上传头像</h3>
          <button class="btn-close" @click="closeAvatarModal">×</button>
        </div>
        <div class="modal-body">
          <div class="upload-area" @drop="handleDrop" @dragover.prevent>
            <input type="file" ref="fileInput" @change="handleFileSelect" accept="image/*" style="display: none;">
            <div class="upload-placeholder">
              <div class="upload-icon">📁</div>
              <div>点击或拖拽上传图片</div>
              <button type="button" class="btn btn-primary" @click="$refs.fileInput.click()">选择文件</button>
            </div>
          </div>
          <div class="image-preview" v-if="previewImage">
            <img :src="previewImage" alt="预览">
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" @click="closeAvatarModal">取消</button>
          <button class="btn btn-primary" @click="confirmAvatar" :disabled="!previewImage">确认上传</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()

const userId = route.params.id
const isEdit = computed(() => !!userId && userId !== 'new')

// 表单数据
const userForm = ref({
  username: '',
  realName: '',
  phone: '',
  email: '',
  gender: '',
  birthday: '',
  status: 'active',
  level: 'bronze',
  password: '',
  referrer: '',
  avatar: '',
  bio: '',
  addresses: [],
  adminNote: ''
})

// 表单验证错误
const errors = ref({})

// 头像相关
const defaultAvatar = '/images/default-avatar.png'
const showAvatarModal = ref(false)
const previewImage = ref('')

// 表单验证
const isFormValid = computed(() => {
  return userForm.value.username &&
         userForm.value.phone &&
         (!isEdit.value ? userForm.value.password : true) &&
         Object.keys(errors.value).length === 0
})

// 验证函数
const validateForm = () => {
  errors.value = {}

  if (!userForm.value.username) {
    errors.value.username = '用户名不能为空'
  }

  if (!userForm.value.phone) {
    errors.value.phone = '手机号不能为空'
  } else if (!/^1[3-9]\d{9}$/.test(userForm.value.phone)) {
    errors.value.phone = '手机号格式不正确'
  }

  if (userForm.value.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(userForm.value.email)) {
    errors.value.email = '邮箱格式不正确'
  }

  if (!isEdit.value && !userForm.value.password) {
    errors.value.password = '密码不能为空'
  } else if (!isEdit.value && userForm.value.password.length < 6) {
    errors.value.password = '密码至少6位'
  }
}

// 加载用户数据
const loadUserData = () => {
  if (isEdit.value) {
    // 模拟加载用户数据
    userForm.value = {
      username: 'testuser',
      realName: '张三',
      phone: '13888888888',
      email: 'test@example.com',
      gender: 'male',
      birthday: '1990-01-01',
      status: 'active',
      level: 'gold',
      referrer: '',
      avatar: '/images/avatar1.jpg',
      bio: '这是一个测试用户的个人简介...',
      addresses: [
        {
          name: '张三',
          phone: '13888888888',
          region: '北京市朝阳区',
          detail: '朝阳路123号',
          isDefault: true
        }
      ],
      adminNote: '该用户为测试用户'
    }
  }
}

// 保存用户
const saveUser = () => {
  validateForm()

  if (!isFormValid.value) {
    alert('请检查表单数据')
    return
  }

  console.log('保存用户:', userForm.value)
  alert(isEdit.value ? '用户信息已更新！' : '用户创建成功！')
  goBack()
}

// 返回
const goBack = () => {
  if (isEdit.value) {
    router.push(`/admin/users/detail/${userId}`)
  } else {
    router.push('/admin/users')
  }
}

// 地址相关
const addAddress = () => {
  userForm.value.addresses.push({
    name: '',
    phone: '',
    region: '',
    detail: '',
    isDefault: false
  })
}

const removeAddress = (index) => {
  userForm.value.addresses.splice(index, 1)
}

const setDefaultAddress = (index) => {
  userForm.value.addresses.forEach((addr, i) => {
    if (i !== index) addr.isDefault = false
  })
}

// 头像上传
const uploadAvatar = () => {
  showAvatarModal.value = true
  previewImage.value = ''
}

const removeAvatar = () => {
  userForm.value.avatar = ''
}

const closeAvatarModal = () => {
  showAvatarModal.value = false
  previewImage.value = ''
}

const handleFileSelect = (event) => {
  const file = event.target.files[0]
  if (file) {
    const reader = new FileReader()
    reader.onload = (e) => {
      previewImage.value = e.target.result
    }
    reader.readAsDataURL(file)
  }
}

const handleDrop = (event) => {
  event.preventDefault()
  const file = event.dataTransfer.files[0]
  if (file && file.type.startsWith('image/')) {
    const reader = new FileReader()
    reader.onload = (e) => {
      previewImage.value = e.target.result
    }
    reader.readAsDataURL(file)
  }
}

const confirmAvatar = () => {
  userForm.value.avatar = previewImage.value
  closeAvatarModal()
}

onMounted(() => {
  loadUserData()
})
</script>

<style scoped>
.user-edit {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
  padding-bottom: 20px;
  border-bottom: 1px solid #e0e0e0;
}

.header-left h1 {
  margin: 5px 0;
  color: #333;
  font-size: 24px;
}

.user-id {
  color: #666;
  font-size: 14px;
}

.btn-back {
  background: none;
  border: none;
  color: #1976d2;
  cursor: pointer;
  margin-bottom: 10px;
  font-size: 14px;
}

.btn-back:hover {
  text-decoration: underline;
}

.header-actions {
  display: flex;
  gap: 10px;
}

.btn {
  padding: 8px 16px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.2s;
}

.btn-primary {
  background: #1976d2;
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background: #1565c0;
}

.btn-primary:disabled {
  background: #ccc;
  cursor: not-allowed;
}

.btn-secondary {
  background: #f5f5f5;
  color: #333;
  border: 1px solid #ddd;
}

.btn-secondary:hover {
  background: #e0e0e0;
}

.btn-small {
  padding: 4px 8px;
  font-size: 12px;
}

.btn-dashed {
  background: none;
  color: #1976d2;
  border: 2px dashed #1976d2;
  padding: 20px;
  width: 100%;
  margin-top: 15px;
}

.btn-dashed:hover {
  background: #f0f8ff;
}

.edit-content {
  display: flex;
  flex-direction: column;
  gap: 30px;
}

.form-section {
  background: white;
  padding: 25px;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
}

.form-section h3 {
  margin: 0 0 20px 0;
  color: #333;
  font-size: 18px;
  border-bottom: 2px solid #1976d2;
  padding-bottom: 8px;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
  align-items: start;
}

.form-group {
  display: flex;
  flex-direction: column;
}

.form-group.full-width {
  grid-column: 1 / -1;
}

.form-group label {
  margin-bottom: 5px;
  font-weight: 500;
  color: #333;
}

.form-group input,
.form-group select,
.form-group textarea {
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
  transition: border-color 0.2s;
}

.form-group input:focus,
.form-group select:focus,
.form-group textarea:focus {
  outline: none;
  border-color: #1976d2;
  box-shadow: 0 0 0 2px rgba(25, 118, 210, 0.1);
}

.form-group input.error {
  border-color: #f44336;
}

.error-text {
  color: #f44336;
  font-size: 12px;
  margin-top: 5px;
}

.avatar-group {
  grid-column: 1 / -1;
}

.avatar-upload {
  display: flex;
  align-items: center;
  gap: 15px;
}

.avatar-preview {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  overflow: hidden;
  border: 2px solid #ddd;
}

.avatar-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.upload-actions {
  display: flex;
  gap: 10px;
}

.address-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.address-item {
  padding: 20px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  background: #fafafa;
}

.address-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.address-header h4 {
  margin: 0;
  color: #333;
}

.btn-remove {
  background: #f44336;
  color: white;
  border: none;
  padding: 4px 8px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
}

.btn-remove:hover {
  background: #d32f2f;
}

/* 模态框样式 */
.modal {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0,0,0,0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.modal-content {
  background: white;
  border-radius: 8px;
  width: 90%;
  max-width: 500px;
  max-height: 80vh;
  overflow-y: auto;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  border-bottom: 1px solid #e0e0e0;
}

.modal-header h3 {
  margin: 0;
}

.btn-close {
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: #666;
}

.modal-body {
  padding: 20px;
}

.modal-footer {
  padding: 20px;
  border-top: 1px solid #e0e0e0;
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.upload-area {
  border: 2px dashed #ddd;
  border-radius: 8px;
  padding: 40px;
  text-align: center;
  margin-bottom: 20px;
}

.upload-area:hover {
  border-color: #1976d2;
  background: #f0f8ff;
}

.upload-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 15px;
}

.upload-icon {
  font-size: 48px;
}

.image-preview {
  text-align: center;
}

.image-preview img {
  max-width: 100%;
  max-height: 200px;
  border-radius: 8px;
  border: 1px solid #ddd;
}

@media (max-width: 768px) {
  .user-edit {
    padding: 15px;
  }

  .page-header {
    flex-direction: column;
    align-items: stretch;
    gap: 15px;
  }

  .header-actions {
    justify-content: center;
  }

  .form-grid {
    grid-template-columns: 1fr;
  }

  .avatar-upload {
    flex-direction: column;
    align-items: center;
    text-align: center;
  }
}
</style>