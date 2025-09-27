import axios from 'axios'
import { ElMessage, ElMessageBox } from 'element-plus'
import router from '@/router'

// 创建axios实例
const api = axios.create({
  baseURL: process.env.VUE_APP_API_BASE_URL || 'http://localhost:3000/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
})

// 请求拦截器
api.interceptors.request.use(
  (config) => {
    // 添加认证token
    const token = localStorage.getItem('admin_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }

    // 添加请求ID用于调试
    config.headers['X-Request-ID'] = generateRequestId()

    // 显示加载状态
    if (config.showLoading !== false) {
      // 可以在这里添加全局loading
    }

    console.log('发送请求:', {
      method: config.method.toUpperCase(),
      url: config.url,
      data: config.data,
      params: config.params
    })

    return config
  },
  (error) => {
    console.error('请求配置错误:', error)
    return Promise.reject(error)
  }
)

// 响应拦截器
api.interceptors.response.use(
  (response) => {
    // 隐藏加载状态
    if (response.config.showLoading !== false) {
      // 可以在这里隐藏全局loading
    }

    const { data } = response

    console.log('收到响应:', {
      url: response.config.url,
      status: response.status,
      data: data
    })

    // 检查业务状态码
    if (data.success === false) {
      // 处理业务错误
      handleBusinessError(data)
      return Promise.reject(new Error(data.message || '请求失败'))
    }

    return data
  },
  (error) => {
    // 隐藏加载状态
    if (error.config && error.config.showLoading !== false) {
      // 可以在这里隐藏全局loading
    }

    console.error('响应错误:', error)

    // 处理HTTP错误
    handleHttpError(error)

    return Promise.reject(error)
  }
)

// 处理业务错误
function handleBusinessError(data) {
  const { code, message } = data

  switch (code) {
    case 'TOKEN_EXPIRED':
    case 'TOKEN_INVALID':
      ElMessage.error('登录已过期，请重新登录')
      localStorage.removeItem('admin_token')
      localStorage.removeItem('admin_user')
      router.push('/login')
      break

    case 'PERMISSION_DENIED':
      ElMessage.error('权限不足，无法执行此操作')
      break

    case 'VALIDATION_ERROR':
      ElMessage.error(message || '数据验证失败')
      break

    case 'RESOURCE_NOT_FOUND':
      ElMessage.error('资源不存在')
      break

    case 'DUPLICATE_RESOURCE':
      ElMessage.error('资源已存在')
      break

    case 'RATE_LIMIT_EXCEEDED':
      ElMessage.warning('请求过于频繁，请稍后再试')
      break

    default:
      ElMessage.error(message || '操作失败')
  }
}

// 处理HTTP错误
function handleHttpError(error) {
  const { response, code, message } = error

  if (code === 'ECONNABORTED') {
    ElMessage.error('请求超时，请检查网络连接')
    return
  }

  if (!response) {
    ElMessage.error('网络连接失败，请检查网络设置')
    return
  }

  const { status, data } = response

  switch (status) {
    case 400:
      ElMessage.error(data?.message || '请求参数错误')
      break

    case 401:
      ElMessage.error('认证失败，请重新登录')
      localStorage.removeItem('admin_token')
      localStorage.removeItem('admin_user')
      router.push('/login')
      break

    case 403:
      ElMessage.error('权限不足，无法访问')
      break

    case 404:
      ElMessage.error('请求的资源不存在')
      break

    case 405:
      ElMessage.error('请求方法不允许')
      break

    case 408:
      ElMessage.error('请求超时')
      break

    case 409:
      ElMessage.error('资源冲突')
      break

    case 422:
      ElMessage.error(data?.message || '数据验证失败')
      break

    case 429:
      ElMessage.warning('请求过于频繁，请稍后再试')
      break

    case 500:
      ElMessage.error('服务器内部错误')
      break

    case 502:
      ElMessage.error('网关错误')
      break

    case 503:
      ElMessage.error('服务暂不可用')
      break

    case 504:
      ElMessage.error('网关超时')
      break

    default:
      ElMessage.error(`请求失败 (${status})`)
  }
}

// 生成请求ID
function generateRequestId() {
  return Math.random().toString(36).substr(2, 9) + Date.now().toString(36)
}

// 封装常用请求方法
const request = {
  // GET请求
  get(url, config = {}) {
    return api.get(url, config)
  },

  // POST请求
  post(url, data = {}, config = {}) {
    return api.post(url, data, config)
  },

  // PUT请求
  put(url, data = {}, config = {}) {
    return api.put(url, data, config)
  },

  // PATCH请求
  patch(url, data = {}, config = {}) {
    return api.patch(url, data, config)
  },

  // DELETE请求
  delete(url, config = {}) {
    return api.delete(url, config)
  },

  // 上传文件
  upload(url, formData, config = {}) {
    return api.post(url, formData, {
      ...config,
      headers: {
        'Content-Type': 'multipart/form-data',
        ...config.headers
      }
    })
  },

  // 下载文件
  download(url, config = {}) {
    return api.get(url, {
      ...config,
      responseType: 'blob'
    })
  }
}

// 批量请求
export const batchRequest = async (requests) => {
  try {
    const results = await Promise.allSettled(requests)

    const successful = []
    const failed = []

    results.forEach((result, index) => {
      if (result.status === 'fulfilled') {
        successful.push({
          index,
          data: result.value
        })
      } else {
        failed.push({
          index,
          error: result.reason
        })
      }
    })

    return {
      successful,
      failed,
      hasErrors: failed.length > 0
    }
  } catch (error) {
    console.error('批量请求失败:', error)
    throw error
  }
}

// 重试请求
export const retryRequest = async (requestFn, maxRetries = 3, delay = 1000) => {
  let lastError

  for (let i = 0; i <= maxRetries; i++) {
    try {
      const result = await requestFn()
      return result
    } catch (error) {
      lastError = error

      if (i < maxRetries) {
        console.warn(`请求失败，${delay}ms后重试 (${i + 1}/${maxRetries}):`, error.message)
        await new Promise(resolve => setTimeout(resolve, delay))
        delay *= 2 // 指数退避
      }
    }
  }

  throw lastError
}

// 缓存请求
const requestCache = new Map()

export const cachedRequest = async (key, requestFn, ttl = 5 * 60 * 1000) => {
  const cached = requestCache.get(key)

  if (cached && Date.now() - cached.timestamp < ttl) {
    return cached.data
  }

  try {
    const data = await requestFn()

    requestCache.set(key, {
      data,
      timestamp: Date.now()
    })

    return data
  } catch (error) {
    // 如果有缓存数据，在网络错误时返回缓存
    if (cached) {
      console.warn('使用缓存数据:', key)
      return cached.data
    }
    throw error
  }
}

// 清理缓存
export const clearCache = (key) => {
  if (key) {
    requestCache.delete(key)
  } else {
    requestCache.clear()
  }
}

// 取消请求
const cancelTokens = new Map()

export const cancelableRequest = (key, requestFn) => {
  // 取消之前的同名请求
  if (cancelTokens.has(key)) {
    cancelTokens.get(key).cancel('新请求取消了之前的请求')
  }

  // 创建新的取消令牌
  const cancelToken = axios.CancelToken.source()
  cancelTokens.set(key, cancelToken)

  // 执行请求
  const request = requestFn(cancelToken.token)

  // 请求完成后清理取消令牌
  request.finally(() => {
    cancelTokens.delete(key)
  })

  return request
}

// 导出API实例和请求方法
export default request
export { api }

// 导出特殊用途的请求方法
export const apiUtils = {
  // 健康检查
  healthCheck: () => request.get('/health'),

  // 获取系统信息
  getSystemInfo: () => request.get('/system/info'),

  // 上传图片
  uploadImage: (file, config = {}) => {
    const formData = new FormData()
    formData.append('image', file)
    return request.upload('/upload/image', formData, config)
  },

  // 上传视频
  uploadVideo: (file, config = {}) => {
    const formData = new FormData()
    formData.append('video', file)
    return request.upload('/upload/video', formData, config)
  },

  // 批量删除
  batchDelete: (ids, resource) => {
    return request.post(`/${resource}/batch-delete`, { ids })
  },

  // 导出数据
  exportData: (resource, params = {}) => {
    return request.download(`/${resource}/export`, { params })
  }
}

// 前台内容同步API
export const frontendSyncApi = {
  // 轮播图管理
  getBanners: () => request.get('/frontend-sync/banners'),
  updateBanners: (banners) => request.post('/frontend-sync/banners', { banners }),

  // 分类管理
  getCategories: () => request.get('/frontend-sync/categories'),
  updateCategories: (categories) => request.post('/frontend-sync/categories', { categories }),

  // 推荐商品管理
  getRecommendations: () => request.get('/frontend-sync/recommendations'),
  updateRecommendations: (recommendations) => request.post('/frontend-sync/recommendations', { recommendations }),

  // 首页配置管理
  getHomepageConfig: () => request.get('/frontend-sync/homepage-config'),
  updateHomepageConfig: (config) => request.post('/frontend-sync/homepage-config', { config }),

  // 同步状态
  getSyncStatus: () => request.get('/frontend-sync/sync-status'),
  forceSyncAll: () => request.post('/frontend-sync/force-sync')
}

// 数据统计分析API
export const analyticsApi = {
  // 数据概览
  getDataOverview: () => request.get('/analytics/overview'),
  getRealTimeData: () => request.get('/analytics/realtime'),

  // 销售分析
  getSalesAnalysis: (params = {}) => request.get('/analytics/sales', { params }),

  // 用户分析
  getUserAnalysis: (params = {}) => request.get('/analytics/users', { params }),
  getUserPathAnalysis: (params = {}) => request.get('/analytics/user-path', { params }),

  // 报告导出
  exportReport: (data) => request.post('/analytics/export', data)
}