// 🧪 测试服务器 - 验证API基础功能
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();

// 基础中间件
app.use(cors());
app.use(express.json());

// 基础响应中间件
app.use((req, res, next) => {
  res.success = (data, message = '操作成功') => {
    res.json({
      success: true,
      message,
      data,
      timestamp: new Date().toISOString()
    });
  };

  res.error = (message = '操作失败', statusCode = 400) => {
    res.status(statusCode).json({
      success: false,
      message,
      timestamp: new Date().toISOString()
    });
  };

  next();
});

// 🎯 测试路由
app.get('/', (req, res) => {
  res.success({
    message: '🚀 正式电商后端API测试版',
    version: '1.0.0',
    status: 'running',
    environment: process.env.NODE_ENV || 'development'
  }, 'API服务正常运行');
});

// 📱 模拟微信登录
app.post('/api/auth/wx-login', (req, res) => {
  const { code, userInfo } = req.body;

  if (!code) {
    return res.error('缺少微信登录code', 400);
  }

  // 模拟返回数据
  const mockUser = {
    id: '670123456789abcdef',
    openid: 'mock_openid_12345',
    nickname: userInfo?.nickName || '测试用户',
    avatar: userInfo?.avatarUrl || 'https://picsum.photos/100/100',
    memberLevel: 'vip',
    memberLevelText: 'VIP会员',
    memberPoints: 100,
    totalSpent: 0,
    isMember: true
  };

  const mockToken = 'mock_jwt_token_' + Date.now();

  res.success({
    token: mockToken,
    user: mockUser,
    memberConfig: {
      levels: {
        vip: { name: 'VIP会员', color: '#FFD700', discount: 0.95 }
      }
    }
  }, '登录成功');
});

// 🏷️ 模拟产品分类 (需要放在 :id 路由之前)
app.get('/api/products/categories', (req, res) => {
  const mockCategories = [
    { key: 'protective', name: '防护服', icon: '🦺', count: 15 },
    { key: 'workwear', name: '工作服', icon: '👔', count: 12 },
    { key: 'isolation', name: '隔离衣', icon: '🥼', count: 18 },
    { key: 'covers', name: '鞋套', icon: '👢', count: 8 }
  ];

  res.success(mockCategories, '获取产品分类成功');
});

// 🔥 模拟热门产品 (需要放在 :id 路由之前)
app.get('/api/products/hot', (req, res) => {
  const mockHotProducts = [
    {
      id: 3,
      name: "加厚防护服一次性隔离衣",
      price: 15,
      memberPrice: 12,
      image: '/images/protective-clothing/main01.jpg',
      sales: 150,
      views: 1250
    }
  ];

  res.success(mockHotProducts, '获取热门产品成功');
});

// 📦 模拟产品列表
app.get('/api/products', (req, res) => {
  const { page = 1, pageSize = 6, category } = req.query;

  // 模拟产品数据 (对应前台REAL_PRODUCTS.protectiveClothing)
  const mockProducts = [
    {
      id: 3,
      name: "加厚防护服一次性隔离衣反穿式无纺布中长款牙科工作实验服探视服",
      description: "反穿式设计 · SMS无纺布材质 · 医用级别防护",
      price: 15,
      memberPrice: 12,
      originalPrice: 20,
      category: 'medical',
      tags: ['医用防护', 'SMS材质', '一次性', '反穿式'],
      image: '/images/protective-clothing/main01.jpg',
      images: [
        '/images/protective-clothing/main01.jpg',
        '/images/protective-clothing/main02.jpg',
        '/images/protective-clothing/main03.jpg'
      ],
      hasVideo: true,
      video: {
        url: '/videos/protective-clothing/product-intro.mp4',
        poster: '/images/protective-clothing/main01.jpg',
        title: '防护服产品介绍视频'
      },
      stock: 9999,
      sales: 150,
      views: 1250,
      isHot: true,
      isNew: false,
      isFeatured: true,
      isInStock: true,
      discountPercentage: 25
    }
  ];

  // 分页处理
  const startIndex = (page - 1) * pageSize;
  const endIndex = startIndex + parseInt(pageSize);
  const paginatedProducts = mockProducts.slice(startIndex, endIndex);

  res.success({
    products: paginatedProducts,
    pagination: {
      current: parseInt(page),
      pageSize: parseInt(pageSize),
      total: 1,
      totalItems: mockProducts.length,
      hasMore: false
    }
  }, '获取产品列表成功');
});

// 📱 模拟产品详情
app.get('/api/products/:id', (req, res) => {
  const { id } = req.params;

  // 模拟详细产品数据
  const mockProduct = {
    id: parseInt(id),
    name: "加厚防护服一次性隔离衣反穿式无纺布中长款牙科工作实验服探视服",
    description: "反穿式设计 · SMS无纺布材质 · 医用级别防护",
    price: 15,
    memberPrice: 12,
    originalPrice: 20,
    category: 'medical',
    tags: ['医用防护', 'SMS材质', '一次性', '反穿式'],

    image: '/images/protective-clothing/main01.jpg',
    images: [
      { type: 'image', url: '/images/protective-clothing/main01.jpg', title: '产品主图1' },
      { type: 'image', url: '/images/protective-clothing/main02.jpg', title: '产品主图2' },
      { type: 'image', url: '/images/protective-clothing/main03.jpg', title: '产品主图3' }
    ],

    detailImages: [
      '/images/protective-clothing/detail01.jpg',
      '/images/protective-clothing/detail02.jpg'
    ],

    hasVideo: true,
    video: {
      url: '/videos/protective-clothing/product-intro.mp4',
      poster: '/images/protective-clothing/main01.jpg',
      title: '防护服产品介绍视频',
      duration: '2:30'
    },

    colors: [
      { name: 'SMS蓝色45克', code: '#4A90E2', stock: 9999 },
      { name: 'SMS白色45克', code: '#FFFFFF', stock: 9999 }
    ],

    sizes: [
      { name: 'S码', stock: 9999, priceAdd: 0 },
      { name: 'M码', stock: 9999, priceAdd: 0 },
      { name: 'L码', stock: 9999, priceAdd: 0 },
      { name: 'XL码', stock: 9999, priceAdd: 2 },
      { name: 'XXL码', stock: 9999, priceAdd: 5 }
    ],

    specifications: {
      brand: '医用防护',
      material: 'SMS无纺布45克',
      style: '反穿式设计',
      grade: '医用级别',
      certification: 'CE认证'
    },

    features: [
      { title: 'SMS无纺布材质', description: '三层结构，防渗透性强，透气舒适', icon: '🛡️' },
      { title: '反穿式设计', description: '开口在背部，穿脱方便，避免二次污染', icon: '🔄' },
      { title: '医用级别防护', description: 'CE认证，符合医用防护标准', icon: '⭐' },
      { title: '中长款设计', description: '覆盖范围更大，防护更全面', icon: '📏' }
    ],

    scenarios: [
      { name: '医院护理', icon: '🏥' },
      { name: '实验室工作', icon: '🧪' },
      { name: '患者探视', icon: '👨‍⚕️' },
      { name: '清洁作业', icon: '🧽' }
    ],

    stock: 9999,
    totalStock: 9999,
    sales: 150,
    views: 1251,
    averageRating: 4.8,
    reviews: 45,
    isInStock: true,
    canAddToCart: true,
    canBuyNow: true,
    isFeatured: true,
    isHot: true,
    discountPercentage: 25
  };

  res.success(mockProduct, '获取产品详情成功');
});


// 🏆 模拟会员配置
app.get('/api/auth/member-config', (req, res) => {
  const mockMemberConfig = {
    levels: {
      normal: { name: '普通会员', color: '#999999', discount: 1.0 },
      vip: { name: 'VIP会员', color: '#FFD700', discount: 0.95 },
      premium: { name: '高级会员', color: '#FF6B35', discount: 0.90 },
      supreme: { name: '至尊会员', color: '#8A2BE2', discount: 0.85 }
    },
    upgradeRules: {
      vip: { minSpent: 1000, price: 99 },
      premium: { minSpent: 5000, price: 299 },
      supreme: { minSpent: 10000, price: 599 }
    }
  };

  res.success(mockMemberConfig, '获取会员配置成功');
});

// 🔄 引入会员同步API
const memberSyncRouter = require('./member-sync');
app.use('/api/member-sync', memberSyncRouter);

// 404处理
app.use('*', (req, res) => {
  res.error(`接口 ${req.originalUrl} 不存在`, 404);
});

// 启动服务器
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 测试服务器运行在 http://localhost:${PORT}`);
  console.log(`📚 API测试: http://localhost:${PORT}/api/products`);
  console.log(`🔐 登录测试: POST http://localhost:${PORT}/api/auth/wx-login`);
  console.log(`💓 健康检查: http://localhost:${PORT}/`);
});

module.exports = app;