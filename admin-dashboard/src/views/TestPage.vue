<template>
  <div style="padding: 20px; text-align: center;">
    <h1>🎉 测试页面</h1>
    <p>如果你能看到这个页面，说明路由工作正常</p>
    <p>当前时间: {{ new Date().toLocaleString() }}</p>
    <div style="margin-top: 20px;">
      <button @click="testClick" style="padding: 10px 20px; font-size: 16px;">
        点击测试 JavaScript
      </button>
    </div>
    <div v-if="clicked" style="margin-top: 10px; color: green;">
      ✅ JavaScript 工作正常！
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const clicked = ref(false)

const testClick = () => {
  clicked.value = true
  console.log('测试按钮被点击了！')
}

console.log('🚀 TestPage.vue 组件已加载')
</script>