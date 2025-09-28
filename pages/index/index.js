// pages/index/index.js
const app = getApp();
const authManager = require('../../utils/authManager');
const routeManager = require('../../utils/routeManager');
const apiClient = require('../../utils/apiClient');
const products = require('../../data/products');
const environment = require('../../config/environment');
const ProductDataManager = products.ProductDataManager;
const envManager = environment.envManager;

// 初始化产品数据管理器
const productManager = new ProductDataManager();

Page({
  data: {
    // 轮播图数据
    banners: [
      {
        image: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=800&h=400&fit=crop&crop=center',
        title: '会员专享优惠',
        subtitle: '注册即享5折起',
        link: '/pages/member-upgrade/member-upgrade',
        type: 'page'
      },
      {
        image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800&h=400&fit=crop&crop=center',
        title: '新品上市',
        subtitle: 'iPhone 15 Pro 现货发售',
        link: '/pages/product-detail/product-detail?id=1',
        type: 'product'
      },
      {
        image: 'https://images.unsplash.com/photo-1472851294608-062f824d29cc?w=800&h=400&fit=crop&crop=center',
        title: '限时特惠',
        subtitle: '全场商品8折起，会员更优惠',
        link: '/pages/category/category',
        type: 'category'
      }
    ],

    // 商品分类
    categories: [
      { key: 'protective', name: '防护服', icon: '🦺' },
      { key: 'workwear', name: '工作服', icon: '👔' },
      { key: 'isolation', name: '隔离衣', icon: '🥼' },
      { key: 'covers', name: '鞋套', icon: '👢' }
    ],

    // 产品列表
    products: [],

    // 会员配置
    memberConfig: {},

    // 分页参数
    page: 1,
    pageSize: 6,
    hasMore: true,
    loading: false,

    // 现代化登录弹窗
    showModernLogin: false
  },

  onLoad() {
    console.log('首页加载');
    // 获取会员配置
    this.getMemberConfig();
    // 加载产品数据
    this.loadProducts();
  },

  onShow() {
    // 每次显示时更新会员配置
    this.getMemberConfig();

    // 检查登录状态并决定是否显示登录弹窗
    this.checkAndShowLogin();
  },

  onPullDownRefresh() {
    // 重置数据
    this.setData({
      page: 1,
      products: [],
      hasMore: true
    });

    // 重新加载数据
    this.loadProducts().then(function() {
      wx.stopPullDownRefresh();
    });
  },

  // 获取会员配置
  getMemberConfig() {
    const memberConfig = app.getMemberConfig();
    this.setData({ memberConfig });
  },

  // 加载产品数据
  async loadProducts() {
    if (this.data.loading) return;

    this.setData({ loading: true });

    try {
      // 🚀 连接真实API - 优先使用后台数据
      let newProducts;
      try {
        // 尝试从API获取商品数据
        const apiParams = {
          page: this.data.page,
          limit: this.data.pageSize,
          status: 'active',
          featured: true // 获取首页推荐商品
        };

        const apiResponse = await apiClient.products.getAll(apiParams);

        if (apiResponse && apiResponse.data && apiResponse.data.length > 0) {
          // 转换API数据格式为前台需要的格式
          newProducts = apiResponse.data.map(product => ({
            id: product._id || product.id,
            name: product.name,
            description: product.description,
            price: product.price,
            originalPrice: product.originalPrice || product.price * 1.2,
            sales: product.sales || 0,
            tags: product.tags || [],
            isHot: product.isHot || false,
            isNew: product.isNew || false,
            hasVideo: product.hasVideo || false,
            videoCount: product.videoCount || 0,
            image: product.mainImage || product.image,
            images: product.images || [product.mainImage || product.image],
            stock: product.stock || 0,
            colors: product.colors || [],
            sizes: product.sizes || [],
            specifications: product.specifications || {},
            category: product.category,
            reviews: product.reviews || []
          }));

          console.log('✅ 成功从API获取商品数据:', newProducts.length, '个商品');
        } else {
          throw new Error('API返回数据为空');
        }
      } catch (apiError) {
        console.warn('⚠️ API请求失败，使用本地数据:', apiError.message);
        // API失败时回退到本地数据
        newProducts = await this.fetchProducts(this.data.page, this.data.pageSize);
      }

      // 计算会员价格
      const memberConfig = this.data.memberConfig;
      const productsWithMemberPrice = newProducts.map(function(product) {
        return Object.assign({}, product, {
          memberPrice: product.memberPrice || Math.floor(product.price * memberConfig.discount)
        });
      });

      const products = this.data.page === 1 ? productsWithMemberPrice : this.data.products.concat(productsWithMemberPrice);
      const hasMore = newProducts.length === this.data.pageSize;

      this.setData({
        products: products,
        hasMore: hasMore,
        loading: false
      });
    } catch (error) {
      console.error('加载产品失败:', error);
      wx.showToast({
        title: '加载失败',
        icon: 'none'
      });
      this.setData({ loading: false });
    }
  },

  // 模拟获取产品数据
  fetchProducts(page, pageSize) {
    return new Promise(function(resolve) {
      setTimeout(function() {
        // 完整的首页热门商品数据
        const allProducts = [
          {
            id: 1,
            name: 'iPhone 15 Pro',
            description: '钛金属设计 · A17 Pro芯片 · 专业影像系统',
            price: 7999,
            originalPrice: 8999,
            sales: 15680,
            tags: ['A17 Pro', '钛金属', '4K视频', '5倍变焦'],
            isHot: true,
            isNew: true,
            hasVideo: true,
            videoCount: 3,
            image: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=400&h=400&fit=crop&crop=center',
            images: [
              'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=600&h=600&fit=crop&crop=center',
              'https://images.unsplash.com/photo-1565849904461-04a58ad377e0?w=600&h=600&fit=crop&crop=center',
              'https://images.unsplash.com/photo-1603791440384-56cd371ee9a7?w=600&h=600&fit=crop&crop=center',
              'https://images.unsplash.com/photo-1580910051074-3eb694886505?w=600&h=600&fit=crop&crop=center',
              'https://images.unsplash.com/photo-1556656793-08538906a9f8?w=600&h=600&fit=crop&crop=center'
            ],
            stock: 128,
            colors: [
              { name: '原色钛金属', code: '#8C7853', stock: 45 },
              { name: '蓝色钛金属', code: '#4A90E2', stock: 38 },
              { name: '白色钛金属', code: '#F5F5DC', stock: 25 },
              { name: '黑色钛金属', code: '#2F2F2F', stock: 20 }
            ],
            sizes: [
              { name: '128GB', stock: 68, priceAdd: 0 },
              { name: '256GB', stock: 45, priceAdd: 800 },
              { name: '512GB', stock: 25, priceAdd: 2200 },
              { name: '1TB', stock: 18, priceAdd: 3600 }
            ],
            specifications: {
              brand: '苹果',
              model: 'iPhone 15 Pro',
              screenSize: '6.1英寸',
              processor: 'A17 Pro',
              camera: '48MP主摄',
              battery: '3274mAh',
              weight: '187g'
            }
          },
          {
            id: 2,
            name: '华为Mate60 Pro',
            description: '突破想象的卫星通话',
            price: 6999,
            originalPrice: 7999,
            sales: 1890,
            tags: ['卫星通话', '麒麟芯片', '超级快充'],
            isHot: true,
            image: 'https://picsum.photos/400/400?random=2',
            images: [
              'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400&h=400&fit=crop&crop=center',
              'https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?w=400&h=400&fit=crop&crop=center',
              'https://images.unsplash.com/photo-1574944985070-8f3ebc6b79d2?w=400&h=400&fit=crop&crop=center',
              'https://images.unsplash.com/photo-1556656793-08538906a9f8?w=400&h=400&fit=crop&crop=center',
              'https://images.unsplash.com/photo-1534536281715-e28d76689b4d?w=400&h=400&fit=crop&crop=center'
            ],
            stock: 95,
            colors: [
              { name: '雅川青', code: '#4A6741', stock: 35 },
              { name: '雅丹黑', code: '#1C1C1C', stock: 30 },
              { name: '白羽砂', code: '#F0F0F0', stock: 30 }
            ],
            sizes: [
              { name: '256GB', stock: 55, priceAdd: 0 },
              { name: '512GB', stock: 40, priceAdd: 1000 }
            ],
            specifications: {
              brand: '华为',
              model: 'Mate 60 Pro',
              screenSize: '6.82英寸',
              processor: '麒麟9000s',
              camera: '50MP主摄',
              battery: '5000mAh',
              weight: '225g'
            }
          },
          {
            id: 3,
            name: '加厚防护服一次性隔离衣反穿式无纺布中长款牙科工作实验服探视服',
            description: '反穿式设计 · SMS无纺布材质 · 医用级别防护',
            price: 15,
            memberPrice: 12,
            originalPrice: 24,
            sales: 8234,
            tags: ['医用防护', 'SMS材质', '一次性', '反穿式'],
            isHot: true,
            isNew: false,
            hasVideo: true,
            videoCount: 2,
            image: '/images/protective-clothing/main01.jpg',
            images: [
              '/images/protective-clothing/main01.jpg',  // 主图02 - 针织螺纹袖口
              '/images/protective-clothing/main02.jpg',  // 主图03 - 一次性防护隔离衣
              '/images/protective-clothing/main03.jpg',  // 主图04 - 系带设计
              '/images/protective-clothing/main04.jpg',  // 主图05 - 加厚无纺布
              '/images/protective-clothing/main05.jpg'   // 主图06 - 防护性好
            ],
            stock: 9999,
            colors: [
              { name: 'SMS蓝色45克', code: '#4A90E2', stock: 9999 },
              { name: 'SMS白色45克', code: '#FFFFFF', stock: 9999 }
            ],
            sizes: [
              { name: '120*140cm', stock: 9999, priceAdd: 0 }
            ],
            variants: [
              {
                name: 'SMS蓝色45克10件透明包装',
                price: 15,
                originalPrice: 24,
                stock: 9999,
                packaging: '透明包装',
                quantity: 10,
                unit: '件',
                specifications: {
                  material: 'SMS无纺布',
                  weight: '45克',
                  color: '蓝色',
                  packaging: '透明包装',
                  quantity: '10件装'
                }
              },
              {
                name: 'SMS蓝色45克10件纸塑包装',
                price: 24,
                originalPrice: 30,
                stock: 9999,
                packaging: '纸塑包装',
                quantity: 10,
                unit: '件',
                specifications: {
                  material: 'SMS无纺布',
                  weight: '45克',
                  color: '蓝色',
                  packaging: '纸塑包装',
                  quantity: '10件装'
                }
              },
              {
                name: 'SMS蓝色45克隔离衣单件',
                price: 2.2,
                originalPrice: 3.5,
                stock: 9999,
                packaging: '单件装',
                quantity: 1,
                unit: '件',
                specifications: {
                  material: 'SMS无纺布',
                  weight: '45克',
                  color: '蓝色',
                  packaging: '单件装',
                  quantity: '1件'
                }
              }
            ],
            specifications: {
              brand: '医护专用',
              material: 'SMS无纺布',
              weight: '45g/m²',
              size: '120*140cm',
              type: '反穿式',
              usage: '一次性使用',
              standard: '医用级别',
              application: '医院、实验室、牙科诊所'
            },
            features: [
              '🔄 反穿式设计，穿脱方便，降低污染风险',
              '🧪 SMS无纺布材质，透气防护两不误',
              '💪 45克加厚设计，耐用性强抗撕裂',
              '📏 中长款设计，覆盖面积大防护全面',
              '🏥 医用级别标准，安全可靠有保障',
              '🔒 一次性使用，卫生方便无交叉感染'
            ],
            detailDescription: '这款加厚防护服采用优质SMS无纺布材质，45g/m²的加厚设计确保了出色的防护性能。反穿式设计让医护人员能够轻松穿脱，同时降低污染风险。120*140cm的中长款规格提供全面防护覆盖，符合医用级别标准，是医院、实验室、牙科诊所等专业场所的理想选择。一次性使用设计避免交叉感染，为医护工作者提供安全可靠的防护保障。'
          },
          {
            id: 4,
            name: 'Uniqlo优衣库羽绒服',
            description: '轻暖便携，时尚百搭',
            price: 599,
            originalPrice: 799,
            sales: 3456,
            tags: ['轻薄', '保暖', '防风'],
            isHot: true,
            image: 'https://picsum.photos/400/400?random=3',
            images: [
              'https://images.unsplash.com/photo-1544966503-7cc5ac882d5e?w=400&h=400&fit=crop&crop=center',
              'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400&h=400&fit=crop&crop=center',
              'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=400&h=400&fit=crop&crop=center',
              'https://images.unsplash.com/photo-1588099768550-da7d0d52e50e?w=400&h=400&fit=crop&crop=center',
              'https://images.unsplash.com/photo-1566479179817-61928db35f1d?w=400&h=400&fit=crop&crop=center'
            ],
            stock: 245,
            colors: [
              { name: '黑色', code: '#000000', stock: 65 },
              { name: '深蓝色', code: '#003366', stock: 60 },
              { name: '灰色', code: '#808080', stock: 55 },
              { name: '白色', code: '#FFFFFF', stock: 35 },
              { name: '红色', code: '#DC143C', stock: 30 }
            ],
            sizes: [
              { name: 'XS', stock: 25, priceAdd: 0 },
              { name: 'S', stock: 55, priceAdd: 0 },
              { name: 'M', stock: 85, priceAdd: 0 },
              { name: 'L', stock: 50, priceAdd: 0 },
              { name: 'XL', stock: 30, priceAdd: 0 }
            ],
            specifications: {
              brand: 'Uniqlo',
              material: '90%白鸭绒',
              filling: '650蓬松度',
              waterproof: '防水涂层',
              weight: '约400g',
              season: '秋冬'
            }
          },
          {
            id: 4,
            name: 'SK-II神仙水',
            description: '肌肤焕活，水润透亮',
            price: 1299,
            originalPrice: 1580,
            sales: 2345,
            tags: ['焕活', '水润', '透亮'],
            image: 'https://picsum.photos/400/400?random=4',
            images: [
              'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=400&h=400&fit=crop&crop=center',
              'https://images.unsplash.com/photo-1570194065650-d99fb4bedf0a?w=400&h=400&fit=crop&crop=center',
              'https://images.unsplash.com/photo-1588396630904-d13a7b3da7b8?w=400&h=400&fit=crop&crop=center',
              'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=400&fit=crop&crop=center',
              'https://images.unsplash.com/photo-1596755389378-c31d21fd1273?w=400&h=400&fit=crop&crop=center'
            ],
            stock: 186,
            colors: [
              { name: '标准款', code: '#FFFFFF', stock: 186 }
            ],
            sizes: [
              { name: '160ml', stock: 96, priceAdd: 0 },
              { name: '230ml', stock: 90, priceAdd: 500 }
            ],
            specifications: {
              brand: 'SK-II',
              type: '精华水',
              skinType: '所有肌肤',
              mainIngredient: 'Pitera™',
              function: '肌肤调理',
              origin: '日本制造'
            }
          },
          {
            id: 5,
            name: '无印良品收纳盒',
            description: '简约设计，整理生活',
            price: 89,
            originalPrice: 129,
            sales: 8765,
            tags: ['收纳', '简约', '实用'],
            image: 'https://picsum.photos/400/400?random=5',
            images: [
              'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400&h=400&fit=crop&crop=center',
              'https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?w=400&h=400&fit=crop&crop=center',
              'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=400&h=400&fit=crop&crop=center',
              'https://images.unsplash.com/photo-1583947215259-38e31be8751f?w=400&h=400&fit=crop&crop=center',
              'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=400&h=400&fit=crop&crop=center'
            ],
            stock: 456,
            colors: [
              { name: '原木色', code: '#D2B48C', stock: 180 },
              { name: '白色', code: '#FFFFFF', stock: 156 },
              { name: '灰色', code: '#808080', stock: 120 }
            ],
            sizes: [
              { name: '小号', stock: 180, priceAdd: 0 },
              { name: '中号', stock: 156, priceAdd: 30 },
              { name: '大号', stock: 120, priceAdd: 60 }
            ],
            specifications: {
              brand: '无印良品',
              material: '橡胶木',
              style: '简约北欧',
              function: '多功能收纳',
              size: '多规格可选',
              feature: '环保材质'
            }
          },
          {
            id: 6,
            name: 'ZARA修身西装',
            description: '商务正装，彰显品味',
            price: 899,
            originalPrice: 1199,
            sales: 1234,
            tags: ['修身', '商务', '正装'],
            isHot: true,
            image: 'https://picsum.photos/400/400?random=6',
            images: [
              'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=400&h=400&fit=crop&crop=center',
              'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop&crop=center',
              'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400&h=400&fit=crop&crop=center',
              'https://images.unsplash.com/photo-1556760544-74068565f05c?w=400&h=400&fit=crop&crop=center',
              'https://images.unsplash.com/photo-1600091166971-7f9faad6c1e2?w=400&h=400&fit=crop&crop=center'
            ],
            stock: 128,
            colors: [
              { name: '深海蓝', code: '#191970', stock: 45 },
              { name: '炭灰色', code: '#36454F', stock: 40 },
              { name: '黑色', code: '#000000', stock: 43 }
            ],
            sizes: [
              { name: '46', stock: 20, priceAdd: 0 },
              { name: '48', stock: 35, priceAdd: 0 },
              { name: '50', stock: 40, priceAdd: 0 },
              { name: '52', stock: 33, priceAdd: 0 }
            ],
            specifications: {
              brand: 'ZARA',
              material: '羊毛混纺',
              style: '修身剪裁',
              occasion: '商务正式',
              care: '干洗',
              season: '四季通用'
            }
          }
        ];

        const startIndex = (page - 1) * pageSize;
        const endIndex = startIndex + pageSize;
        const pageProducts = allProducts.slice(startIndex, endIndex);

        resolve(pageProducts);
      }, 500);
    });
  },

  // 加载更多
  loadMore() {
    this.setData({
      page: this.data.page + 1
    });
    this.loadProducts();
  },

  // 点击会员卡片
  goToMember() {
    wx.navigateTo({
      url: '/pages/member-upgrade/member-upgrade'
    });
  },

  // 点击分类
  onCategoryTap(e) {
    const category = e.currentTarget.dataset.category;
    console.log('🔍 选择分类:', category, '类型:', typeof category);

    try {
      // 构建分类路径对象
      const categoryPath = {
        level1: category,
        level2: null,
        level3: null
      };

      // 编码分类参数
      const encodedCategory = encodeURIComponent(JSON.stringify(categoryPath));
      const url = `/pages/category/category?category=${encodedCategory}`;

      console.log('🚀 准备跳转到:', url);

      // 将分类信息存储到全局数据中
      const app = getApp();
      app.globalData.selectedCategory = categoryPath;

      console.log('📦 存储分类信息到全局:', categoryPath);

      // 跳转到分类页面(tabBar页面使用switchTab)
      routeManager.switchTab({
        url: '/pages/category/category',
        success: (res) => {
          console.log('✅ 跳转成功:', res);
        },
        fail: (err) => {
          console.error('❌ 跳转失败:', err);
          // 显示错误提示
          wx.showToast({
            title: '页面跳转失败',
            icon: 'none',
            duration: 2000
          });
        },
        complete: (res) => {
          console.log('🏁 跳转完成:', res);
        }
      });
    } catch (error) {
      console.error('❌ 分类跳转异常:', error);
      wx.showToast({
        title: '操作异常，请重试',
        icon: 'none',
        duration: 2000
      });
    }
  },

  // 图片加载错误处理
  onImageError(e) {
    const { src, index } = e.currentTarget.dataset;
    console.log('图片加载失败:', src);

    // 设置默认占位图片
    const defaultImage = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjQwMCIgdmlld0JveD0iMCAwIDQwMCA0MDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHJlY3Qgd2lkdGg9IjQwMCIgaGVpZ2h0PSI0MDAiIGZpbGw9IiNGNUY1RjUiLz48cGF0aCBkPSJNMjAwIDEwMEMxNzIuMzg2IDEwMCAxNTAgMTIyLjM4NiAxNTAgMTUwQzE1MCAxNzcuNjE0IDE3Mi4zODYgMjAwIDIwMCAyMDBDMjI3LjYxNCAyMDAgMjUwIDE3Ny42MTQgMjUwIDE1MEMyNTAgMTIyLjM4NiAyMjcuNjE0IDEwMCAyMDAgMTAwWiIgZmlsbD0iI0Q5RDlEOSIvPjxwYXRoIGQ9Ik0yNzUgMjUwSDE3NVYzMDBIMjc1VjI1MFoiIGZpbGw9IiNEOUQ5RDkiLz48L3N2Zz4=';

    if (index !== undefined) {
      // 商品列表图片错误处理
      const products = this.data.products;
      if (products[index]) {
        products[index].image = defaultImage;
        this.setData({ products });
      }
    } else {
      // 轮播图错误处理
      console.log('轮播图加载失败，使用默认图片');
    }
  },

  // 跳转到商品详情页面
  onProductTap(e) {
    const product = e.currentTarget.dataset.product;

    console.log('点击商品:', product);

    // 验证商品数据是否完整
    if (!product || !product.id) {
      wx.showToast({
        title: '商品数据错误',
        icon: 'none'
      });
      return;
    }

    // 存储商品信息到本地
    wx.setStorageSync('currentProduct', product);

    console.log('存储商品信息成功，跳转到详情页');

    // 跳转到商品详情页
    wx.navigateTo({
      url: `/pages/product-detail/product-detail?id=${product.id}`,
      success: () => {
        console.log('跳转成功');
      },
      fail: (err) => {
        console.error('跳转失败:', err);
        wx.showToast({
          title: '页面跳转失败',
          icon: 'none'
        });
      }
    });
  },

  // 立即购买 - 小程序启动时已自动登录
  async buyNow(product) {
    console.log('🛒 开始购买商品:', product.name);

    // 检查登录状态 - 理论上小程序启动时已自动登录
    const loginStatus = authManager.checkLoginStatus();

    if (!loginStatus.isLoggedIn) {
      console.log('❌ 用户未登录，登录状态异常');
      wx.showModal({
        title: '登录提示',
        content: '检测到登录状态异常，请重新启动小程序完成登录',
        confirmText: '重启小程序',
        cancelText: '取消',
        success: (res) => {
          if (res.confirm) {
            routeManager.reLaunch({
              url: '/pages/index/index'
            }).catch(error => {
              console.error('重启应用失败:', error);
            });
          }
        }
      });
      return;
    }

    // 创建订单
    const order = this.createOrder(product);

    wx.showModal({
      title: '确认订单',
      content: `商品: ${product.name}\n价格: ¥${order.totalAmount}\n\n确认购买？`,
      confirmText: '立即支付',
      success: (res) => {
        if (res.confirm) {
          this.processPayment(order);
        }
      }
    });
  },

  // 加入购物车
  addToCart(product) {
    console.log('🛒 添加商品到购物车:', product);

    // 获取现有购物车
    const cart = wx.getStorageSync('shoppingCart') || [];

    // 检查商品是否已存在
    const existingIndex = cart.findIndex(item => item.productId === product.id);

    if (existingIndex > -1) {
      // 商品已存在，增加数量
      cart[existingIndex].quantity += 1;
      cart[existingIndex].updateTime = Date.now(); // 更新时间

      wx.showToast({
        title: '商品数量+1',
        icon: 'success'
      });

      console.log('✅ 更新商品数量:', cart[existingIndex]);
    } else {
      // 🚀 新商品，添加完整商品信息到购物车
      const cartItem = {
        productId: product.id,           // 商品ID
        name: product.name,              // 商品名称
        description: product.description, // 商品描述
        price: product.price,            // 商品价格
        originalPrice: product.originalPrice, // 原价
        memberPrice: product.memberPrice, // 会员价
        image: product.image,            // 商品主图
        images: product.images || [product.image], // 商品图片列表
        stock: product.stock,            // 库存数量
        category: product.category,      // 商品分类
        specifications: product.specifications || {}, // 商品规格
        colors: product.colors || [],    // 颜色选项
        sizes: product.sizes || [],      // 尺寸选项
        tags: product.tags || [],        // 商品标签
        isHot: product.isHot || false,   // 是否热门
        isNew: product.isNew || false,   // 是否新品
        quantity: 1,                     // 购买数量
        selectedColor: null,             // 选中的颜色
        selectedSize: null,              // 选中的尺寸
        addTime: Date.now(),             // 添加时间
        updateTime: Date.now()           // 更新时间
      };

      cart.push(cartItem);

      wx.showToast({
        title: '已加入购物车',
        icon: 'success'
      });

      console.log('✅ 添加新商品到购物车:', cartItem);
    }

    // 保存购物车
    wx.setStorageSync('shoppingCart', cart);

    // 🚀 同步到后台API (如果需要)
    this.syncCartToApi(cart).catch(error => {
      console.warn('⚠️ 购物车同步到API失败:', error.message);
      // 不影响本地操作，继续执行
    });

    console.log('🛒 当前购物车:', cart);
  },

  // 同步购物车到API
  async syncCartToApi(cart) {
    try {
      // 将购物车数据同步到后台
      await apiClient.cart.clear(); // 先清空后台购物车

      for (const item of cart) {
        await apiClient.cart.add({
          productId: item.productId,
          quantity: item.quantity,
          selectedColor: item.selectedColor,
          selectedSize: item.selectedSize
        });
      }

      console.log('✅ 购物车已同步到API');
    } catch (error) {
      console.error('❌ 购物车同步失败:', error);
      throw error;
    }
  },

  // 创建订单
  createOrder(product) {
    const memberConfig = this.data.memberConfig;
    const productAmount = product.price;
    const discountAmount = Math.floor(productAmount * (1 - memberConfig.discount));
    const shippingFee = productAmount >= 99 ? 0 : 10; // 满99免运费
    const totalAmount = productAmount - discountAmount + shippingFee;

    return {
      id: Date.now(),
      orderNumber: `WX${Date.now()}`,
      status: 'pending_payment',
      statusText: '待付款',
      createTime: this.formatTime(Date.now()),
      products: [{
        productId: product.id,
        name: product.name,
        spec: '默认规格',
        price: product.price,
        quantity: 1
      }],
      productAmount,
      discountAmount,
      shippingFee,
      totalAmount
    };
  },

  // 处理支付
  processPayment(order) {
    wx.showLoading({ title: '创建订单中...' });

    setTimeout(() => {
      wx.hideLoading();

      // 保存订单到本地存储
      const orders = wx.getStorageSync('userOrders') || [];
      orders.unshift(order);
      wx.setStorageSync('userOrders', orders);

      // 调用微信支付
      wx.requestPayment({
        timeStamp: String(Date.now()),
        nonceStr: Math.random().toString(36).substring(2, 15),
        package: `prepay_id=${order.orderNumber}`,
        signType: 'MD5',
        paySign: 'mock_pay_sign',
        success: () => {
          // 支付成功
          order.status = 'pending_shipment';
          order.statusText = '待发货';

          const orders = wx.getStorageSync('userOrders') || [];
          const orderIndex = orders.findIndex(o => o.id === order.id);
          if (orderIndex > -1) {
            orders[orderIndex] = order;
            wx.setStorageSync('userOrders', orders);
          }

          // 更新用户统计数据（消费金额和积分）
          const points = Math.floor(order.totalAmount); // 1元=1积分
          app.updateUserStats(order.totalAmount, points);

          wx.showToast({
            title: '支付成功',
            icon: 'success',
            duration: 2000,
            success: () => {
              setTimeout(function() {
                wx.showModal({
                  title: '购买成功',
                  content: `您获得了 ${points} 积分！\n可在个人中心查看订单详情`,
                  confirmText: '查看订单',
                  cancelText: '继续购物',
                  success: (res) => {
                    if (res.confirm) {
                      wx.navigateTo({
                        url: '/pages/orders/orders'
                      });
                    }
                  }
                });
              }, 2000);
            }
          });
        },
        fail: () => {
          // 支付失败或取消
          wx.showToast({
            title: '支付取消',
            icon: 'none'
          });
        }
      });
    }, 1000);
  },

  // 格式化时间
  formatTime(timestamp) {
    const date = new Date(timestamp);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');

    return `${year}-${month}-${day} ${hours}:${minutes}`;
  },

  // 跳转到搜索页面
  goToSearch() {
    routeManager.navigateTo({
      url: '/pages/search/search'
    }).catch(error => {
      console.error('跳转搜索页面失败:', error);
    });
  },

  // 轮播图点击事件
  onBannerTap(e) {
    const banner = e.currentTarget.dataset.banner;
    console.log('点击轮播图:', banner);

    if (!banner || !banner.link) {
      return;
    }

    // 根据类型进行不同的跳转处理
    switch (banner.type) {
      case 'page':
        // 普通页面跳转
        wx.navigateTo({
          url: banner.link,
          fail: (err) => {
            console.error('页面跳转失败:', err);
            wx.showToast({
              title: '页面跳转失败',
              icon: 'none'
            });
          }
        });
        break;

      case 'product':
        // 商品详情跳转
        wx.navigateTo({
          url: banner.link,
          fail: (err) => {
            console.error('商品页面跳转失败:', err);
            wx.showToast({
              title: '商品页面跳转失败',
              icon: 'none'
            });
          }
        });
        break;

      case 'category':
        // 分类页面跳转 - 检查是否为tabBar页面
        if (banner.link === '/pages/category/category') {
          // tabBar页面使用switchTab跳转
          routeManager.switchTab({
            url: banner.link,
            fail: (err) => {
              console.error('分类页面跳转失败:', err);
              wx.showToast({
                title: '分类页面跳转失败',
                icon: 'none'
              });
            }
          });
        } else {
          // 非tabBar页面使用navigateTo
          routeManager.navigateTo({
            url: banner.link,
            fail: (err) => {
              console.error('分类页面跳转失败:', err);
              wx.showToast({
                title: '分类页面跳转失败',
                icon: 'none'
              });
            }
          });
        }
        break;

      default:
        wx.showToast({
          title: '暂不支持该类型跳转',
          icon: 'none'
        });
    }
  },

  // 🎨 显示现代化登录弹窗
  // 检查并显示登录弹窗
  checkAndShowLogin() {
    const authManager = require('../../utils/authManager');
    const app = getApp();

    // 如果全局标记要求显示登录弹窗
    if (app.globalData.showLoginModal && !this.data.showModernLogin) {
      this.setData({
        showModernLogin: true
      });
      return;
    }

    // 如果当前未登录且没有显示登录弹窗，则不主动显示
    // 只在用户执行需要登录的操作时才触发
    const loginStatus = authManager.checkLoginStatus();
    if (!loginStatus.isLoggedIn) {
      console.log('👤 用户未登录，但不主动显示登录弹窗');
    }
  },

  showModernLogin() {
    console.log('🎨 首页显示现代化登录弹窗');
    this.setData({
      showModernLogin: true
    });
  },

  // 🎉 处理登录成功
  onLoginSuccess(e) {
    console.log('🎉 首页处理登录成功事件', e.detail);

    const userInfo = e.detail;

    // 隐藏登录弹窗
    this.setData({
      showModernLogin: false
    });

    // 更新全局数据
    app.onLoginSuccess(userInfo);

    // 刷新页面数据
    this.refreshLoginStatus();

    // 显示欢迎提示
    wx.showToast({
      title: `欢迎 ${userInfo.nickName}`,
      icon: 'success',
      duration: 2000
    });
  },

  // 🔄 刷新登录状态
  refreshLoginStatus() {
    console.log('🔄 首页刷新登录状态');

    // 重新获取会员配置
    this.getMemberConfig();

    // 可以添加其他需要刷新的数据
    // 比如重新加载商品列表等
  },

  // 分享功能
  onShareAppMessage() {
    return {
      title: '发现好商品，会员更优惠！',
      path: '/pages/index/index'
    };
  }
});