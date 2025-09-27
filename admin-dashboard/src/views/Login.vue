<template>
  <div class="login-container">
    <div class="login-background">
      <div class="background-overlay"></div>
      <div class="floating-shapes">
        <div class="shape shape-1"></div>
        <div class="shape shape-2"></div>
        <div class="shape shape-3"></div>
        <div class="shape shape-4"></div>
        <div class="shape shape-5"></div>
      </div>
    </div>

    <div class="login-content">
      <div class="login-card">
        <!-- 登录头部 -->
        <div class="login-header">
          <div class="logo">
            <div class="logo-icon">🚀</div>
            <div class="logo-text">
              <h1>微信小程序管理后台</h1>
              <p>WeChat Mini Program Admin Dashboard</p>
            </div>
          </div>
        </div>

        <!-- 登录表单 -->
        <div class="login-form-container">
          <div class="form-header">
            <h2>管理员登录</h2>
            <p>请输入您的管理员账号信息</p>
          </div>

          <el-form
            ref="loginFormRef"
            :model="loginForm"
            :rules="loginRules"
            class="login-form"
            @submit.prevent="handleLogin"
          >
            <el-form-item prop="username">
              <el-input
                v-model="loginForm.username"
                placeholder="请输入用户名或邮箱"
                size="large"
                clearable
                :prefix-icon="User"
              />
            </el-form-item>

            <el-form-item prop="password">
              <el-input
                v-model="loginForm.password"
                type="password"
                placeholder="请输入密码"
                size="large"
                show-password
                clearable
                :prefix-icon="Lock"
                @keyup.enter="handleLogin"
              />
            </el-form-item>

            <el-form-item prop="captcha" v-if="showCaptcha">
              <div class="captcha-container">
                <el-input
                  v-model="loginForm.captcha"
                  placeholder="请输入验证码"
                  size="large"
                  clearable
                  :prefix-icon="Key"
                  style="flex: 1; margin-right: 12px;"
                />
                <div class="captcha-image" @click="refreshCaptcha">
                  <img v-if="captchaUrl" :src="captchaUrl" alt="验证码" />
                  <div v-else class="captcha-placeholder">点击获取验证码</div>
                </div>
              </div>
            </el-form-item>

            <div class="login-options">
              <el-checkbox v-model="loginForm.rememberMe">
                记住我
              </el-checkbox>
              <el-link type="primary" @click="showForgotDialog = true">
                忘记密码？
              </el-link>
            </div>

            <el-button
              type="primary"
              size="large"
              class="login-button"
              :loading="logging"
              @click="handleLogin"
            >
              {{ logging ? '登录中...' : '登录' }}
            </el-button>
          </el-form>

          <!-- 快速登录 -->
          <div class="quick-login" v-if="isDev">
            <el-divider content-position="center">快速登录 (开发模式)</el-divider>
            <div class="quick-login-buttons">
              <el-button size="small" @click="quickLogin('admin')">
                管理员
              </el-button>
              <el-button size="small" @click="quickLogin('operator')">
                运营人员
              </el-button>
              <el-button size="small" @click="quickLogin('service')">
                客服人员
              </el-button>
            </div>
          </div>
        </div>

        <!-- 登录底部 -->
        <div class="login-footer">
          <div class="security-info">
            <el-icon><Shield /></el-icon>
            <span>安全登录 · 数据加密传输</span>
          </div>
          <div class="version-info">
            版本 v1.0.0 | © 2024 微信小程序管理后台
          </div>
        </div>
      </div>

      <!-- 系统状态 -->
      <div class="system-status">
        <div class="status-item">
          <div class="status-icon online">🟢</div>
          <span>系统状态正常</span>
        </div>
        <div class="status-item">
          <div class="status-icon">📊</div>
          <span>在线用户: {{ onlineUsers }}</span>
        </div>
        <div class="status-item">
          <div class="status-icon">⏰</div>
          <span>服务器时间: {{ serverTime }}</span>
        </div>
      </div>
    </div>

    <!-- 忘记密码对话框 -->
    <el-dialog
      v-model="showForgotDialog"
      title="重置密码"
      width="400px"
      center
    >
      <el-form
        ref="forgotFormRef"
        :model="forgotForm"
        :rules="forgotRules"
        label-width="80px"
      >
        <el-form-item label="邮箱" prop="email">
          <el-input
            v-model="forgotForm.email"
            placeholder="请输入注册邮箱"
            :prefix-icon="Message"
          />
        </el-form-item>

        <el-form-item label="验证码" prop="code">
          <div class="verification-container">
            <el-input
              v-model="forgotForm.code"
              placeholder="请输入验证码"
              style="flex: 1; margin-right: 12px;"
            />
            <el-button
              :disabled="codeCooldown > 0"
              @click="sendVerificationCode"
              :loading="sendingCode"
            >
              {{ codeCooldown > 0 ? `${codeCooldown}s` : '发送验证码' }}
            </el-button>
          </div>
        </el-form-item>

        <el-form-item label="新密码" prop="newPassword">
          <el-input
            v-model="forgotForm.newPassword"
            type="password"
            placeholder="请输入新密码"
            show-password
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="showForgotDialog = false">取消</el-button>
        <el-button type="primary" @click="resetPassword" :loading="resetting">
          重置密码
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { User, Lock, Key, Shield, Message } from '@element-plus/icons-vue'
import api from '@/utils/api'

const router = useRouter()

// 响应式数据
const logging = ref(false)
const showCaptcha = ref(false)
const captchaUrl = ref('')
const onlineUsers = ref(128)
const serverTime = ref('')
const showForgotDialog = ref(false)
const sendingCode = ref(false)
const resetting = ref(false)
const codeCooldown = ref(0)
const isDev = ref(process.env.NODE_ENV === 'development')

// 表单数据
const loginForm = reactive({
  username: '',
  password: '',
  captcha: '',
  rememberMe: false
})

const forgotForm = reactive({
  email: '',
  code: '',
  newPassword: ''
})

// 表单验证规则
const loginRules = {
  username: [
    { required: true, message: '请输入用户名或邮箱', trigger: 'blur' },
    { min: 3, max: 50, message: '用户名长度在 3 到 50 个字符', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 20, message: '密码长度在 6 到 20 个字符', trigger: 'blur' }
  ],
  captcha: [
    { required: true, message: '请输入验证码', trigger: 'blur' },
    { len: 4, message: '验证码为4位', trigger: 'blur' }
  ]
}

const forgotRules = {
  email: [
    { required: true, message: '请输入邮箱', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱格式', trigger: 'blur' }
  ],
  code: [
    { required: true, message: '请输入验证码', trigger: 'blur' },
    { len: 6, message: '验证码为6位', trigger: 'blur' }
  ],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, max: 20, message: '密码长度在 6 到 20 个字符', trigger: 'blur' }
  ]
}

// 引用
const loginFormRef = ref()
const forgotFormRef = ref()

// 定时器
let timeInterval = null
let cooldownInterval = null

// 方法
const updateServerTime = () => {
  const now = new Date()
  serverTime.value = now.toLocaleString()
}

const getCaptcha = async () => {
  try {
    const response = await api.get('/auth/captcha')
    if (response.success) {
      captchaUrl.value = response.data.captchaUrl
      showCaptcha.value = true
    }
  } catch (error) {
    console.error('获取验证码失败:', error)
  }
}

const refreshCaptcha = () => {
  getCaptcha()
  loginForm.captcha = ''
}

const handleLogin = async () => {
  if (!loginFormRef.value) return

  try {
    const valid = await loginFormRef.value.validate()
    if (!valid) return

    logging.value = true

    const loginData = {
      username: loginForm.username,
      password: loginForm.password,
      rememberMe: loginForm.rememberMe
    }

    if (showCaptcha.value) {
      loginData.captcha = loginForm.captcha
    }

    const response = await api.post('/auth/admin/login', loginData)

    if (response.success) {
      // 保存token
      localStorage.setItem('admin_token', response.data.token)
      localStorage.setItem('admin_user', JSON.stringify(response.data.user))

      if (loginForm.rememberMe) {
        localStorage.setItem('admin_remember', 'true')
      }

      ElMessage.success('登录成功！')

      // 跳转到首页
      router.push('/dashboard')
    } else {
      ElMessage.error(response.message || '登录失败')

      // 登录失败3次后显示验证码
      if (response.code === 'LOGIN_FAILED_TOO_MANY') {
        showCaptcha.value = true
        getCaptcha()
      }
    }
  } catch (error) {
    console.error('登录失败:', error)
    ElMessage.error('登录失败，请检查网络连接')

    // 网络错误也显示验证码
    if (!showCaptcha.value) {
      showCaptcha.value = true
      getCaptcha()
    }
  } finally {
    logging.value = false
  }
}

const quickLogin = async (role) => {
  const accounts = {
    admin: { username: 'admin', password: 'admin123' },
    operator: { username: 'operator', password: 'operator123' },
    service: { username: 'service', password: 'service123' }
  }

  const account = accounts[role]
  if (account) {
    loginForm.username = account.username
    loginForm.password = account.password
    loginForm.rememberMe = true
    await handleLogin()
  }
}

const sendVerificationCode = async () => {
  if (!forgotForm.email) {
    ElMessage.warning('请先输入邮箱')
    return
  }

  sendingCode.value = true
  try {
    const response = await api.post('/auth/send-reset-code', {
      email: forgotForm.email
    })

    if (response.success) {
      ElMessage.success('验证码已发送到您的邮箱')
      startCooldown()
    } else {
      ElMessage.error(response.message || '发送失败')
    }
  } catch (error) {
    console.error('发送验证码失败:', error)
    ElMessage.error('发送失败，请重试')
  } finally {
    sendingCode.value = false
  }
}

const startCooldown = () => {
  codeCooldown.value = 60
  cooldownInterval = setInterval(() => {
    codeCooldown.value--
    if (codeCooldown.value <= 0) {
      clearInterval(cooldownInterval)
    }
  }, 1000)
}

const resetPassword = async () => {
  if (!forgotFormRef.value) return

  try {
    const valid = await forgotFormRef.value.validate()
    if (!valid) return

    resetting.value = true

    const response = await api.post('/auth/reset-password', {
      email: forgotForm.email,
      code: forgotForm.code,
      newPassword: forgotForm.newPassword
    })

    if (response.success) {
      ElMessage.success('密码重置成功，请使用新密码登录')
      showForgotDialog.value = false
      forgotForm.email = ''
      forgotForm.code = ''
      forgotForm.newPassword = ''
    } else {
      ElMessage.error(response.message || '重置失败')
    }
  } catch (error) {
    console.error('重置密码失败:', error)
    ElMessage.error('重置失败，请重试')
  } finally {
    resetting.value = false
  }
}

const loadSystemStatus = async () => {
  try {
    const response = await api.get('/system/status')
    if (response.success) {
      onlineUsers.value = response.data.onlineUsers || 0
    }
  } catch (error) {
    console.error('获取系统状态失败:', error)
  }
}

// 生命周期
onMounted(() => {
  // 检查是否已登录
  const token = localStorage.getItem('admin_token')
  if (token) {
    router.push('/dashboard')
    return
  }

  // 检查记住我
  const remember = localStorage.getItem('admin_remember')
  if (remember) {
    loginForm.rememberMe = true
  }

  // 更新服务器时间
  updateServerTime()
  timeInterval = setInterval(updateServerTime, 1000)

  // 加载系统状态
  loadSystemStatus()

  // 开发环境提示
  if (isDev.value) {
    ElMessage({
      message: '开发模式：可使用快速登录功能',
      type: 'info',
      duration: 3000
    })
  }
})

onUnmounted(() => {
  if (timeInterval) {
    clearInterval(timeInterval)
  }
  if (cooldownInterval) {
    clearInterval(cooldownInterval)
  }
})
</script>

<style scoped>
.login-container {
  min-height: 100vh;
  position: relative;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
}

.login-background {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.background-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.1);
}

.floating-shapes {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  overflow: hidden;
}

.shape {
  position: absolute;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.1);
  animation: float 6s ease-in-out infinite;
}

.shape-1 {
  width: 80px;
  height: 80px;
  top: 10%;
  left: 10%;
  animation-delay: 0s;
}

.shape-2 {
  width: 120px;
  height: 120px;
  top: 20%;
  right: 10%;
  animation-delay: 2s;
}

.shape-3 {
  width: 60px;
  height: 60px;
  bottom: 20%;
  left: 20%;
  animation-delay: 4s;
}

.shape-4 {
  width: 100px;
  height: 100px;
  bottom: 10%;
  right: 20%;
  animation-delay: 1s;
}

.shape-5 {
  width: 40px;
  height: 40px;
  top: 50%;
  left: 5%;
  animation-delay: 3s;
}

@keyframes float {
  0%, 100% {
    transform: translateY(0px) rotate(0deg);
  }
  50% {
    transform: translateY(-20px) rotate(180deg);
  }
}

.login-content {
  position: relative;
  z-index: 10;
  width: 100%;
  max-width: 500px;
  padding: 20px;
}

.login-card {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-radius: 16px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
  padding: 40px;
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.login-header {
  text-align: center;
  margin-bottom: 40px;
}

.logo {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  margin-bottom: 20px;
}

.logo-icon {
  font-size: 48px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.logo-text h1 {
  margin: 0;
  font-size: 24px;
  color: #303133;
  font-weight: 600;
}

.logo-text p {
  margin: 4px 0 0 0;
  font-size: 14px;
  color: #909399;
}

.login-form-container {
  margin-bottom: 30px;
}

.form-header {
  text-align: center;
  margin-bottom: 30px;
}

.form-header h2 {
  margin: 0 0 8px 0;
  font-size: 20px;
  color: #303133;
  font-weight: 500;
}

.form-header p {
  margin: 0;
  font-size: 14px;
  color: #606266;
}

.login-form {
  width: 100%;
}

.captcha-container {
  display: flex;
  align-items: center;
}

.captcha-image {
  width: 120px;
  height: 40px;
  border: 1px solid #DCDFE6;
  border-radius: 4px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #F5F7FA;
  transition: border-color 0.3s;
}

.captcha-image:hover {
  border-color: #409EFF;
}

.captcha-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 3px;
}

.captcha-placeholder {
  font-size: 12px;
  color: #909399;
  text-align: center;
  line-height: 1.2;
}

.login-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.login-button {
  width: 100%;
  height: 48px;
  font-size: 16px;
  font-weight: 500;
}

.quick-login {
  margin-top: 24px;
}

.quick-login-buttons {
  display: flex;
  gap: 8px;
  justify-content: center;
}

.login-footer {
  text-align: center;
  border-top: 1px solid #EBEEF5;
  padding-top: 20px;
}

.security-info {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-bottom: 12px;
  color: #67C23A;
  font-size: 14px;
}

.version-info {
  font-size: 12px;
  color: #C0C4CC;
}

.system-status {
  margin-top: 20px;
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  justify-content: center;
}

.status-item {
  display: flex;
  align-items: center;
  gap: 6px;
  color: rgba(255, 255, 255, 0.8);
  font-size: 12px;
  background: rgba(255, 255, 255, 0.1);
  padding: 6px 12px;
  border-radius: 16px;
  backdrop-filter: blur(10px);
}

.status-icon {
  font-size: 14px;
}

.status-icon.online {
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
}

.verification-container {
  display: flex;
  align-items: center;
}

@media (max-width: 768px) {
  .login-content {
    max-width: 400px;
    padding: 10px;
  }

  .login-card {
    padding: 30px 20px;
  }

  .logo {
    flex-direction: column;
    gap: 12px;
  }

  .logo-icon {
    font-size: 40px;
  }

  .logo-text h1 {
    font-size: 20px;
  }

  .system-status {
    flex-direction: column;
    align-items: center;
  }

  .quick-login-buttons {
    flex-direction: column;
  }
}

@media (max-width: 480px) {
  .login-card {
    padding: 20px 16px;
  }

  .captcha-container {
    flex-direction: column;
    gap: 12px;
  }

  .captcha-image {
    width: 100%;
    height: 48px;
  }
}
</style>