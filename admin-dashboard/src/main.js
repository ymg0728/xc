import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'

console.log('🚀 Main.js 开始加载...')

// 先在页面中显示加载状态
const appDiv = document.getElementById('app')
if (appDiv) {
  appDiv.innerHTML = `
    <div style="padding: 20px; background: #e3f2fd; border: 1px solid #2196f3; margin: 20px; border-radius: 8px;">
      <h1 style="color: #1976d2;">⏳ Vue应用正在启动...</h1>
      <p>正在加载微信小程序电商管理后台，请稍候...</p>
      <div id="loading-progress" style="margin: 20px 0;">
        <div style="background: #ddd; height: 4px; border-radius: 2px;">
          <div id="progress-bar" style="background: #2196f3; height: 4px; width: 0%; border-radius: 2px; transition: width 0.3s;"></div>
        </div>
      </div>
      <div id="loading-steps" style="font-size: 14px; color: #666;">
        <div>✅ HTML已加载</div>
        <div>✅ JavaScript开始执行</div>
        <div id="vue-step">⏳ Vue应用启动中...</div>
      </div>
    </div>
  `
}

// 更新进度条
const updateProgress = (percent, step) => {
  const progressBar = document.getElementById('progress-bar')
  const vueStep = document.getElementById('vue-step')
  if (progressBar) progressBar.style.width = percent + '%'
  if (vueStep) vueStep.textContent = step
}

try {
  updateProgress(25, '⏳ 创建Vue应用实例...')

  const app = createApp(App)
  console.log('✅ Vue 应用实例创建成功')

  updateProgress(50, '⏳ 注册Pinia状态管理...')
  app.use(createPinia())
  console.log('✅ Pinia 状态管理注册完成')

  updateProgress(75, '⏳ 注册Vue Router...')
  app.use(router)
  console.log('✅ Vue Router 注册完成')

  updateProgress(90, '⏳ 挂载Vue应用...')
  app.mount('#app')

  updateProgress(100, '✅ Vue应用挂载成功！')
  console.log('✅ Vue 应用挂载成功！')

  // 设置页面标题
  document.title = '🚀 微信小程序电商管理后台'

} catch (error) {
  console.error('❌ Vue 应用启动失败:', error)

  // 显示详细错误信息
  if (appDiv) {
    appDiv.innerHTML = `
      <div style="padding: 20px; color: #d32f2f; background: #ffebee; border: 1px solid #f44336; margin: 20px; border-radius: 8px;">
        <h1>❌ Vue应用启动失败</h1>
        <p><strong>错误信息:</strong> ${error.message}</p>
        <p><strong>错误位置:</strong> ${error.fileName || '未知'}:${error.lineNumber || '未知'}</p>
        <details style="margin: 16px 0;">
          <summary style="cursor: pointer; font-weight: bold;">查看详细错误堆栈</summary>
          <pre style="background: #f5f5f5; padding: 12px; margin: 8px 0; border-radius: 4px; overflow: auto; font-size: 12px;">${error.stack || '无堆栈信息'}</pre>
        </details>
        <div style="margin-top: 20px; padding: 16px; background: #fff3e0; border-left: 4px solid #ff9800;">
          <strong>解决建议:</strong>
          <ul style="margin: 8px 0; padding-left: 20px;">
            <li>刷新页面重试</li>
            <li>检查浏览器控制台是否有更多错误信息</li>
            <li>确保网络连接正常</li>
          </ul>
        </div>
      </div>
    `
  }
}