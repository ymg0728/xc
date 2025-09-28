// API客户端 - 统一处理前台与后台API通信
const apiConfig = require('./apiConfig');

class ApiClient {
  constructor() {
    this.baseURL = apiConfig.baseURL;
    this.timeout = apiConfig.timeout;
    this.debug = apiConfig.debug;
  }

  // 统一请求方法
  request(options) {
    return new Promise((resolve, reject) => {
      const requestOptions = {
        url: `${this.baseURL}${options.url}`,
        method: options.method || 'GET',
        data: options.data || {},
        header: {
          ...apiConfig.defaultHeaders,
          // 添加认证token
          'Authorization': `Bearer ${wx.getStorageSync('token') || ''}`
        },
        timeout: this.timeout,
        success: (res) => {
          if (this.debug) {
            console.log('✅ API请求成功:', options.url, res);
          }

          // 处理API响应
          if (res.statusCode === 200) {
            resolve(res.data);
          } else {
            reject(new Error(`API错误: ${res.statusCode}`));
          }
        },
        fail: (error) => {
          if (this.debug) {
            console.error('❌ API请求失败:', options.url, error);
          }
          reject(error);
        }
      };

      wx.request(requestOptions);
    });
  }

  // GET请求
  get(url, params = {}) {
    const queryString = Object.keys(params).length > 0
      ? '?' + Object.keys(params).map(key => `${key}=${encodeURIComponent(params[key])}`).join('&')
      : '';

    return this.request({
      url: url + queryString,
      method: 'GET'
    });
  }

  // POST请求
  post(url, data = {}) {
    return this.request({
      url: url,
      method: 'POST',
      data: data
    });
  }

  // PUT请求
  put(url, data = {}) {
    return this.request({
      url: url,
      method: 'PUT',
      data: data
    });
  }

  // DELETE请求
  delete(url) {
    return this.request({
      url: url,
      method: 'DELETE'
    });
  }

  // 商品相关API
  products = {
    // 获取所有商品
    getAll: (params = {}) => this.get('/products', params),

    // 获取商品详情
    getById: (id) => this.get(`/products/${id}`),

    // 搜索商品
    search: (keyword, filters = {}) => this.get('/products/search', { keyword, ...filters }),

    // 获取分类商品
    getByCategory: (categoryId) => this.get(`/products/category/${categoryId}`),

    // 获取热门商品
    getHot: () => this.get('/products/hot'),

    // 获取推荐商品
    getRecommended: () => this.get('/products/recommended')
  };

  // 用户相关API
  users = {
    // 用户登录
    login: (loginData) => this.post('/auth/login', loginData),

    // 用户注册
    register: (userData) => this.post('/auth/register', userData),

    // 获取用户信息
    getProfile: () => this.get('/users/profile'),

    // 更新用户信息
    updateProfile: (userData) => this.put('/users/profile', userData)
  };

  // 订单相关API
  orders = {
    // 获取用户订单
    getAll: (params = {}) => this.get('/orders', params),

    // 获取订单详情
    getById: (id) => this.get(`/orders/${id}`),

    // 创建订单
    create: (orderData) => this.post('/orders', orderData),

    // 更新订单状态
    updateStatus: (id, status) => this.put(`/orders/${id}/status`, { status }),

    // 取消订单
    cancel: (id) => this.put(`/orders/${id}/cancel`)
  };

  // 购物车相关API
  cart = {
    // 获取购物车
    get: () => this.get('/cart'),

    // 添加商品到购物车
    add: (productData) => this.post('/cart/items', productData),

    // 更新购物车商品数量
    updateQuantity: (itemId, quantity) => this.put(`/cart/items/${itemId}`, { quantity }),

    // 删除购物车商品
    remove: (itemId) => this.delete(`/cart/items/${itemId}`),

    // 清空购物车
    clear: () => this.delete('/cart')
  };

  // 分类相关API
  categories = {
    // 获取所有分类
    getAll: () => this.get('/categories'),

    // 获取分类详情
    getById: (id) => this.get(`/categories/${id}`)
  };
}

// 创建全局API客户端实例
const apiClient = new ApiClient();

module.exports = apiClient;