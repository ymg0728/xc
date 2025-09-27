<template>
  <div style="padding: 20px; background: #fff; min-height: 100vh;">
    <h1 style="color: green; font-size: 24px;">🎉 DEBUG PAGE - 如果能看到这个，说明Vue应用工作正常</h1>
    <p>当前路由: {{ $route.path }}</p>
    <p>当前时间: {{ currentTime }}</p>
    <button @click="testClick" style="padding: 10px 20px; background: #409eff; color: white; border: none; border-radius: 4px; cursor: pointer;">
      测试按钮
    </button>
    <p v-if="clicked" style="color: green; margin-top: 10px;">✅ 按钮点击测试成功！</p>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const currentTime = ref('')
const clicked = ref(false)

const testClick = () => {
  clicked.value = true
  console.log('DEBUG: 按钮被点击了!')
}

onMounted(() => {
  currentTime.value = new Date().toLocaleString()
  console.log('DEBUG: 调试页面已加载')
})
</script>