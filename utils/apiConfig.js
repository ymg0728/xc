// API配置文件 - 连接前后台数据
const apiConfig = {
  // 开发环境API地址
  baseURL: 'http://localhost:3001/api',

  // 生产环境API地址（根据实际部署调整）
  // baseURL: 'https://your-domain.com/api',

  // 请求超时时间
  timeout: 10000,

  // 默认请求头
  defaultHeaders: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  },

  // API版本
  version: 'v1',

  // 是否启用调试模式
  debug: true
};

module.exports = apiConfig;