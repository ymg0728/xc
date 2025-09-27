<template>
  <div class="login-container">
    <div class="login-box">
      <h2>🔐 微信小程序管理后台</h2>
      <p>请登录以继续访问系统</p>

      <form @submit.prevent="handleLogin">
        <div class="form-group">
          <label>用户名:</label>
          <input type="text" v-model="username" placeholder="输入用户名" />
        </div>

        <div class="form-group">
          <label>密码:</label>
          <input type="password" v-model="password" placeholder="输入密码" />
        </div>

        <button type="submit" class="login-btn">登录系统</button>
      </form>

      <div class="debug-info">
        <p><strong>调试信息:</strong></p>
        <p>• 当前页面: 登录页</p>
        <p>• 服务器: 正常运行</p>
        <p>• 前端路由: 工作正常</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const username = ref('admin')
const password = ref('admin123')

const handleLogin = () => {
  if (username.value && password.value) {
    localStorage.setItem('admin_token', 'test-token')
    router.push('/dashboard')
  } else {
    alert('请输入用户名和密码')
  }
}
</script>

<style scoped>
.login-container {
  height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.login-box {
  background: white;
  padding: 40px;
  border-radius: 10px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.3);
  width: 400px;
  max-width: 90vw;
}

h2 {
  text-align: center;
  margin-bottom: 30px;
  color: #333;
}

.form-group {
  margin-bottom: 20px;
}

label {
  display: block;
  margin-bottom: 5px;
  font-weight: bold;
  color: #555;
}

input {
  width: 100%;
  padding: 12px;
  border: 1px solid #ddd;
  border-radius: 5px;
  font-size: 16px;
}

.login-btn {
  width: 100%;
  padding: 12px;
  background: #667eea;
  color: white;
  border: none;
  border-radius: 5px;
  font-size: 16px;
  cursor: pointer;
  margin-top: 10px;
}

.login-btn:hover {
  background: #5a6fd8;
}

.debug-info {
  margin-top: 30px;
  padding: 15px;
  background: #f0f0f0;
  border-radius: 5px;
  font-size: 14px;
}

.debug-info p {
  margin: 5px 0;
}
</style>