// 🌲 现代化分类导航页面
const app = getApp();
const categoryUtils = require('../../utils/categoryTree.js');

Page({
  data: {
    // 🌲 分类树数据
    categoryTree: [],
    currentCategory: {
      level1: null,
      level2: null,
      level3: null
    },
    breadcrumbs: [],

    // 当前分类的子分类和三级分类
    currentSubCategories: [],
    currentThirdCategories: [],
    currentCategoryName: '',
    currentCategoryDisplayName: '',

    // 每个分类只显示2个商品的概览数据
    categoryProductSummary: [],
    displayProducts: [], // 当前显示的商品（限制数量）

    // 🔍 搜索功能
    searchKeyword: '',

    // 模态框状态
    showSortModal: false,

    // 🏷️ 筛选选项
    filterOptions: [
      { key: 'all', name: '全部' },
      { key: 'hot', name: '热销' },
      { key: 'new', name: '新品' },
      { key: 'discount', name: '特价' },
      { key: 'member', name: '会员专享' }
    ],
    currentFilter: 'all',

    // 📊 排序选项
    sortOptions: [
      { key: 'default', name: '综合排序' },
      { key: 'sales', name: '销量优先' },
      { key: 'price_low', name: '价格从低到高' },
      { key: 'price_high', name: '价格从高到低' },
      { key: 'rating', name: '评分优先' },
      { key: 'new', name: '新品优先' }
    ],
    currentSort: { key: 'default', name: '综合排序' },

    // 🛍️ 商品数据
    allProducts: [],
    filteredProducts: [],
    totalProductCount: 0,

    // 📱 视图模式
    viewMode: 'grid', // grid 或 list

    // 🔄 分页和加载
    page: 1,
    pageSize: 20,
    hasMore: true,
    loading: false,

    // 🎛️ 高级筛选
    showAdvancedFilter: false,
    advancedFilters: {
      brands: [],
      priceRanges: []
    },
    selectedFilters: {
      brands: [],
      priceRange: null
    },
    activeFilters: [],
    priceRanges: [
      { label: '100以下', min: 0, max: 100 },
      { label: '100-500', min: 100, max: 500 },
      { label: '500-1000', min: 500, max: 1000 },
      { label: '1000-3000', min: 1000, max: 3000 },
      { label: '3000以上', min: 3000, max: 999999 }
    ],

    // 🔔 提示信息
    showToast: false,
    toastMessage: ''
  },

  onLoad(options) {
    console.log('🌲 分类页面加载', options);

    this.initializePage(options);
  },

  onShow() {
    console.log('🌲 分类页面显示');

    // 检查全局数据中是否有分类选择信息
    const app = getApp();
    if (app.globalData.selectedCategory) {
      console.log('📦 从全局数据获取分类:', app.globalData.selectedCategory);

      // 使用全局数据初始化页面
      this.initializePageWithCategory(app.globalData.selectedCategory);

      // 清除全局数据，避免重复使用
      app.globalData.selectedCategory = null;
    }
  },

  // 🚀 使用分类信息初始化页面
  async initializePageWithCategory(selectedCategory) {
    try {
      // 加载分类树数据
      const categoryTree = categoryUtils.CategoryUtils.getCategoryTree();

      // 构建分类路径和面包屑
      let breadcrumbs = [{ id: 'root', name: '全部分类' }];

      if (selectedCategory.level1) {
        const level1 = categoryUtils.CategoryUtils.findCategoryById(selectedCategory.level1);
        if (level1) breadcrumbs.push(level1);
      }
      if (selectedCategory.level2) {
        const level2 = categoryUtils.CategoryUtils.findCategoryById(selectedCategory.level2);
        if (level2) breadcrumbs.push(level2);
      }
      if (selectedCategory.level3) {
        const level3 = categoryUtils.CategoryUtils.findCategoryById(selectedCategory.level3);
        if (level3) breadcrumbs.push(level3);
      }

      // 更新子分类和三级分类数据
      this.updateSubCategories(selectedCategory, categoryTree);

      this.setData({
        categoryTree: categoryTree,
        currentCategory: selectedCategory,
        breadcrumbs: breadcrumbs
      });

      // 设置页面标题
      const lastBreadcrumb = breadcrumbs[breadcrumbs.length - 1];
      if (lastBreadcrumb && lastBreadcrumb.id !== 'root') {
        wx.setNavigationBarTitle({
          title: lastBreadcrumb.name
        });
      } else {
        wx.setNavigationBarTitle({
          title: '商品分类'
        });
      }

      // 重新加载商品数据
      await this.loadProducts();

    } catch (error) {
      console.error('🚨 使用分类信息初始化失败:', error);
      this.showToastMessage('页面初始化失败，请重试');
    }
  },

  // 🔄 更新子分类数据 - 横向展示
  updateSubCategories(selectedCategory, categoryTree) {
    let currentSubCategories = [];
    let currentThirdCategories = [];
    let currentCategoryName = '';

    // 如果选中了一级分类，显示其子分类
    if (selectedCategory.level1) {
      const level1Category = categoryTree.find(cat => cat.id === selectedCategory.level1);
      if (level1Category && level1Category.children) {
        currentSubCategories = Object.values(level1Category.children);
        currentCategoryName = level1Category.name;
      }

      // 如果选中了二级分类，显示其子分类作为三级分类
      if (selectedCategory.level2 && level1Category && level1Category.children) {
        const level2Category = level1Category.children[selectedCategory.level2];
        if (level2Category && level2Category.children) {
          currentThirdCategories = Object.values(level2Category.children);
        }
      }
    }

    this.setData({
      currentSubCategories: currentSubCategories,
      currentThirdCategories: currentThirdCategories,
      currentCategoryName: currentCategoryName
    });
  },

  // 🎯 生成每个分类的商品概览（每个分类只显示2个商品）
  generateCategoryProductSummary() {
    const categoryTree = this.data.categoryTree;
    const allProducts = this.data.allProducts;

    const summary = categoryTree.map(category => {
      // 获取该分类下的所有商品
      const categoryProducts = allProducts.filter(product =>
        product.category === category.id ||
        product.categories?.includes(category.id)
      );

      // 只取前2个作为精选商品
      const featuredProducts = categoryProducts.slice(0, 2);

      return {
        categoryId: category.id,
        name: category.name,
        icon: category.icon,
        totalProducts: categoryProducts.length,
        featuredProducts: featuredProducts
      };
    }).filter(item => item.totalProducts > 0); // 只显示有商品的分类

    this.setData({
      categoryProductSummary: summary
    });
  },

  // 📦 限制显示的商品数量（默认只显示前几个）
  updateDisplayProducts() {
    const maxDisplay = 4; // 默认只显示4个商品
    const filteredProducts = this.data.filteredProducts;

    const displayProducts = filteredProducts.slice(0, maxDisplay);

    // 更新显示名称
    let displayName = '全部商品';
    if (this.data.currentCategory.level3) {
      const level3 = categoryUtils.CategoryUtils.findCategoryById(this.data.currentCategory.level3);
      displayName = level3?.name || '商品';
    } else if (this.data.currentCategory.level2) {
      const level2 = categoryUtils.CategoryUtils.findCategoryById(this.data.currentCategory.level2);
      displayName = level2?.name || '商品';
    } else if (this.data.currentCategory.level1) {
      const level1 = categoryUtils.CategoryUtils.findCategoryById(this.data.currentCategory.level1);
      displayName = level1?.name || '商品';
    }

    this.setData({
      displayProducts: displayProducts,
      currentCategoryDisplayName: displayName
    });
  },

  // 🚀 页面初始化
  async initializePage(options) {
    try {
      // 加载分类树数据
      const categoryTree = categoryUtils.CategoryUtils.getCategoryTree();

      // 解析URL参数
      const categoryPath = this.parseCategoryFromOptions(options);

      this.setData({
        categoryTree: categoryTree,
        currentCategory: categoryPath.currentCategory,
        breadcrumbs: categoryPath.breadcrumbs
      });

      // 设置页面标题
      const lastBreadcrumb = categoryPath.breadcrumbs[categoryPath.breadcrumbs.length - 1];
      if (lastBreadcrumb && lastBreadcrumb.id !== 'root') {
        wx.setNavigationBarTitle({
          title: lastBreadcrumb.name
        });
      } else {
        wx.setNavigationBarTitle({
          title: '商品分类'
        });
      }

      // 加载商品数据
      await this.loadProducts();

    } catch (error) {
      console.error('🚨 页面初始化失败:', error);
      this.showToastMessage('页面加载失败，请重试');
    }
  },

  // 🔍 解析分类参数
  parseCategoryFromOptions(options) {
    let currentCategory = { level1: null, level2: null, level3: null };
    let breadcrumbs = [{ id: 'root', name: '全部分类' }];

    // 从URL参数中解析分类路径
    if (options.category) {
      try {
        const categoryData = JSON.parse(decodeURIComponent(options.category));
        currentCategory = categoryData;

        // 构建面包屑导航
        if (categoryData.level1) {
          const level1 = categoryUtils.CategoryUtils.findCategoryById(categoryData.level1);
          if (level1) breadcrumbs.push(level1);
        }
        if (categoryData.level2) {
          const level2 = categoryUtils.CategoryUtils.findCategoryById(categoryData.level2);
          if (level2) breadcrumbs.push(level2);
        }
        if (categoryData.level3) {
          const level3 = categoryUtils.CategoryUtils.findCategoryById(categoryData.level3);
          if (level3) breadcrumbs.push(level3);
        }
      } catch (e) {
        console.warn('🔍 分类参数解析失败:', e);
      }
    }

    return { currentCategory, breadcrumbs };
  },

  // 📂 分类点击处理
  onCategoryTap(e) {
    const category = e.currentTarget.dataset.category;
    const level = parseInt(e.currentTarget.dataset.level);

    console.log('📂 分类点击:', category, '层级:', level);

    let newCurrentCategory = { ...this.data.currentCategory };
    let newBreadcrumbs = [...this.data.breadcrumbs];

    // 根据层级设置当前分类
    if (level === 1) {
      newCurrentCategory = {
        level1: category.id,
        level2: null,
        level3: null
      };
      newBreadcrumbs = [
        { id: 'root', name: '全部分类' },
        category
      ];
    } else if (level === 2) {
      newCurrentCategory.level2 = category.id;
      newCurrentCategory.level3 = null;
      newBreadcrumbs = newBreadcrumbs.slice(0, 2);
      newBreadcrumbs.push(category);
    } else if (level === 3) {
      newCurrentCategory.level3 = category.id;
      newBreadcrumbs = newBreadcrumbs.slice(0, 3);
      newBreadcrumbs.push(category);
    }

    this.setData({
      currentCategory: newCurrentCategory,
      breadcrumbs: newBreadcrumbs
    });

    // 更新页面标题
    wx.setNavigationBarTitle({
      title: category.name || '商品分类'
    });

    // 重新加载商品数据
    this.resetAndLoadProducts();
  },

  // 🍞 面包屑导航点击
  onBreadcrumbTap(e) {
    const category = e.currentTarget.dataset.category;

    if (category.id === 'root') {
      // 返回根分类
      this.setData({
        currentCategory: { level1: null, level2: null, level3: null },
        breadcrumbs: [{ id: 'root', name: '全部分类' }]
      });
    } else {
      // 跳转到对应分类
      this.navigateToCategory(category);
    }

    this.resetAndLoadProducts();
  },

  // 🔍 搜索功能
  onSearchInput(e) {
    const keyword = e.detail.value;
    this.setData({ searchKeyword: keyword });

    // 实时搜索（防抖优化）
    if (this.searchTimeout) {
      clearTimeout(this.searchTimeout);
    }

    // 如果关键词为空，立即过滤
    if (!keyword.trim()) {
      this.filterAndSortProducts();
      return;
    }

    // 关键词长度小于2个字符时延长防抖时间
    const debounceTime = keyword.trim().length < 2 ? 800 : 300;

    this.searchTimeout = setTimeout(() => {
      this.filterAndSortProducts();
    }, debounceTime);
  },

  onSearchConfirm(e) {
    const keyword = e.detail.value;
    this.setData({ searchKeyword: keyword });
    this.filterAndSortProducts();
  },

  onSearchFocus() {
    console.log('🔍 搜索框获得焦点');
  },

  clearSearch() {
    this.setData({ searchKeyword: '' });
    this.filterAndSortProducts();
  },

  // 🏷️ 筛选选项处理
  onFilterChange(e) {
    const filter = e.currentTarget.dataset.filter;
    this.setData({ currentFilter: filter });
    this.filterAndSortProducts();
  },

  // 📊 排序选项处理
  showSortOptions() {
    const itemList = this.data.sortOptions.map(option => option.name);

    wx.showActionSheet({
      itemList: itemList,
      success: (res) => {
        const selectedSort = this.data.sortOptions[res.tapIndex];
        this.setData({ currentSort: selectedSort });
        this.filterAndSortProducts();
      }
    });
  },

  // 📱 视图模式切换
  switchViewMode(e) {
    const mode = e.currentTarget.dataset.mode;
    this.setData({ viewMode: mode });
  },

  // 🎛️ 高级筛选弹窗
  showAdvancedFilter() {
    this.setData({ showAdvancedFilter: true });
  },

  hideAdvancedFilter() {
    this.setData({ showAdvancedFilter: false });
  },

  // 🏷️ 高级筛选选项切换
  toggleAdvancedFilter(e) {
    const type = e.currentTarget.dataset.type;
    const value = e.currentTarget.dataset.value;

    let selectedFilters = { ...this.data.selectedFilters };

    if (type === 'brands') {
      if (!selectedFilters.brands) selectedFilters.brands = [];

      const index = selectedFilters.brands.indexOf(value);
      if (index > -1) {
        selectedFilters.brands.splice(index, 1);
      } else {
        selectedFilters.brands.push(value);
      }
    }

    this.setData({ selectedFilters });
  },

  // 💰 价格区间选择
  selectPriceRange(e) {
    const range = e.currentTarget.dataset.range;

    let selectedFilters = { ...this.data.selectedFilters };
    selectedFilters.priceRange = selectedFilters.priceRange?.label === range.label ? null : range;

    this.setData({ selectedFilters });
  },

  // ✅ 应用高级筛选
  applyAdvancedFilters() {
    this.updateActiveFilters();
    this.setData({ showAdvancedFilter: false });
    this.filterAndSortProducts();
  },

  // 🔄 重置高级筛选
  resetAdvancedFilters() {
    this.setData({
      selectedFilters: { brands: [], priceRange: null },
      activeFilters: []
    });
    this.filterAndSortProducts();
  },

  // 🏷️ 更新活动筛选标签
  updateActiveFilters() {
    let activeFilters = [];

    const { brands, priceRange } = this.data.selectedFilters;

    // 品牌筛选
    if (brands && brands.length > 0) {
      brands.forEach(brand => {
        activeFilters.push({
          type: 'brand',
          key: brand,
          name: brand
        });
      });
    }

    // 价格区间筛选
    if (priceRange) {
      activeFilters.push({
        type: 'price',
        key: priceRange.label,
        name: `价格: ${priceRange.label}`
      });
    }

    this.setData({ activeFilters });
  },

  // ❌ 移除单个筛选条件
  removeFilter(e) {
    const filter = e.currentTarget.dataset.filter;

    let selectedFilters = { ...this.data.selectedFilters };

    if (filter.type === 'brand') {
      selectedFilters.brands = selectedFilters.brands.filter(brand => brand !== filter.key);
    } else if (filter.type === 'price') {
      selectedFilters.priceRange = null;
    }

    this.setData({ selectedFilters });
    this.updateActiveFilters();
    this.filterAndSortProducts();
  },

  // 🗑️ 清除所有筛选条件
  clearAllFilters() {
    this.setData({
      selectedFilters: { brands: [], priceRange: null },
      activeFilters: [],
      currentFilter: 'all',
      searchKeyword: ''
    });
    this.filterAndSortProducts();
  },

  // 🛍️ 商品数据加载
  async loadProducts() {
    if (this.data.loading) return;

    this.setData({ loading: true });

    try {
      const newProducts = await this.fetchCategoryProducts();

      // 计算会员价格
      const memberConfig = app.getMemberConfig();
      const productsWithMemberPrice = newProducts.map(product => ({
        ...product,
        memberPrice: Math.floor(product.price * memberConfig.discount),
        rating: product.rating || (4.0 + Math.random() * 1.0), // 模拟评分
        isFavorited: false // 初始化收藏状态
      }));

      const allProducts = this.data.page === 1 ?
        productsWithMemberPrice :
        [...this.data.allProducts, ...productsWithMemberPrice];

      const hasMore = newProducts.length === this.data.pageSize;

      this.setData({
        allProducts,
        hasMore,
        loading: false
      });

      this.filterAndSortProducts();

    } catch (error) {
      console.error('🚨 加载商品失败:', error);
      this.setData({ loading: false });
      this.showToastMessage('加载失败，请重试');
    }
  },

  // 🔄 重置并重新加载商品
  resetAndLoadProducts() {
    this.setData({
      page: 1,
      allProducts: [],
      filteredProducts: [],
      hasMore: true,
      totalProductCount: 0
    });
    return this.loadProducts();
  },

  // 📦 获取分类商品数据
  async fetchCategoryProducts() {
    return new Promise((resolve, reject) => {
      // 模拟网络延迟，实际项目中这里是API调用
      const delay = Math.random() * 200 + 100; // 100-300ms随机延迟

      setTimeout(() => {
        try {
          const { currentCategory, page, pageSize } = this.data;
          let products = [];

          // 缓存机制 - 检查是否已缓存
          const cacheKey = `${currentCategory.level1}_${currentCategory.level2}_${currentCategory.level3}`;
          if (this.productCache && this.productCache[cacheKey]) {
            products = this.productCache[cacheKey];
          } else {
            // 根据当前分类获取商品
            if (currentCategory.level3) {
              products = this.getProductsByCategory(currentCategory.level3);
            } else if (currentCategory.level2) {
              products = this.getProductsByCategory(currentCategory.level2);
            } else if (currentCategory.level1) {
              products = this.getProductsByCategory(currentCategory.level1);
            } else {
              products = this.getAllProducts();
            }

            // 缓存结果
            if (!this.productCache) this.productCache = {};
            this.productCache[cacheKey] = products;
          }

          const startIndex = (page - 1) * pageSize;
          const endIndex = startIndex + pageSize;
          const pageProducts = products.slice(startIndex, endIndex);

          resolve(pageProducts);
        } catch (error) {
          console.error('获取商品数据失败:', error);
          reject(error);
        }
      }, delay);
    });
  },

  // 🏷️ 根据分类ID获取商品
  getProductsByCategory(categoryId) {
    // 这里实现根据分类ID获取商品的逻辑
    // 目前使用模拟数据
    return this.generateMockProducts(categoryId);
  },

  // 📦 获取所有商品
  getAllProducts() {
    const allProducts = [];
    ['digital', 'fashion', 'home', 'beauty'].forEach(category => {
      allProducts.push(...this.generateCategoryProducts(category));
    });
    return allProducts;
  },

  // 🎲 生成模拟商品数据
  generateMockProducts(categoryId) {
    // 根据分类ID生成对应的商品数据
    const categoryMap = {
      'digital': 'digital',
      'smartphone': 'digital',
      'computer': 'digital',
      'camera': 'digital',
      'fashion': 'fashion',
      'clothing': 'fashion',
      'shoes': 'fashion',
      'bags': 'fashion',
      'home': 'home',
      'furniture': 'home',
      'decoration': 'home',
      'kitchen': 'home',
      'beauty': 'beauty',
      'skincare': 'beauty',
      'makeup': 'beauty',
      'fragrance': 'beauty'
    };

    const mappedCategory = categoryMap[categoryId] || 'digital';
    return this.generateCategoryProducts(mappedCategory);
  },

  // 生成分类商品数据（复用原有逻辑）
  generateCategoryProducts(category) {
    const categoryProducts = {
      digital: [
        {
          id: 101,
          name: 'iPhone 15 Pro',
          description: '钛金属设计，专业级摄影',
          price: 7999,
          originalPrice: 8999,
          sales: 2580,
          tags: ['5G', '钛金属', '专业摄影'],
          isHot: true,
          isNew: true,
          discount: 89,
          image: `https://picsum.photos/300/300?random=101`,
          rating: 4.8
        },
        {
          id: 102,
          name: '华为Mate60 Pro',
          description: '突破想象的卫星通话',
          price: 6999,
          originalPrice: 7999,
          sales: 1890,
          tags: ['卫星通话', '麒麟芯片', '超级快充'],
          isHot: true,
          image: `https://picsum.photos/300/300?random=102`,
          rating: 4.7
        },
        {
          id: 103,
          name: '小米14 Ultra',
          description: '徕卡光学镜头，专业摄影',
          price: 5999,
          originalPrice: 6499,
          sales: 1456,
          tags: ['徕卡镜头', '骁龙8Gen3', '无线充电'],
          isNew: true,
          image: `https://picsum.photos/300/300?random=103`,
          rating: 4.6
        },
        {
          id: 104,
          name: 'iPad Pro 12.9',
          description: 'M2芯片，极致性能',
          price: 8999,
          originalPrice: 9999,
          sales: 896,
          tags: ['M2芯片', '12.9寸', '专业创作'],
          image: `https://picsum.photos/300/300?random=104`,
          rating: 4.9
        },
        {
          id: 105,
          name: 'MacBook Air M2',
          description: '轻薄本的完美之选',
          price: 8999,
          originalPrice: 9999,
          sales: 1234,
          tags: ['M2芯片', '轻薄', '长续航'],
          isHot: true,
          image: `https://picsum.photos/300/300?random=105`,
          rating: 4.8
        }
      ],
      fashion: [
        {
          id: 201,
          name: 'Uniqlo优衣库羽绒服',
          description: '轻暖便携，时尚百搭',
          price: 599,
          originalPrice: 799,
          sales: 3456,
          tags: ['轻薄', '保暖', '防风'],
          isHot: true,
          discount: 75,
          image: `https://picsum.photos/300/300?random=201`,
          rating: 4.5
        },
        {
          id: 202,
          name: 'ZARA修身西装',
          description: '商务正装，彰显品味',
          price: 899,
          originalPrice: 1199,
          sales: 1234,
          tags: ['修身', '商务', '正装'],
          image: `https://picsum.photos/300/300?random=202`,
          rating: 4.4
        },
        {
          id: 203,
          name: 'Nike Air Max运动鞋',
          description: '舒适缓震，运动首选',
          price: 799,
          originalPrice: 999,
          sales: 2187,
          tags: ['缓震', '运动', '时尚'],
          isNew: true,
          image: `https://picsum.photos/300/300?random=203`,
          rating: 4.6
        }
      ],
      home: [
        {
          id: 301,
          name: '无印良品收纳盒',
          description: '简约设计，整理生活',
          price: 89,
          originalPrice: 129,
          sales: 8765,
          tags: ['收纳', '简约', '实用'],
          isHot: true,
          image: `https://picsum.photos/300/300?random=301`,
          rating: 4.7
        },
        {
          id: 302,
          name: 'IKEA北欧沙发',
          description: '舒适耐用，简约美观',
          price: 2999,
          originalPrice: 3999,
          sales: 567,
          tags: ['北欧', '简约', '舒适'],
          image: `https://picsum.photos/300/300?random=302`,
          rating: 4.3
        }
      ],
      beauty: [
        {
          id: 401,
          name: 'SK-II神仙水',
          description: '肌肤焕活，水润透亮',
          price: 1299,
          originalPrice: 1580,
          sales: 2345,
          tags: ['焕活', '水润', '透亮'],
          isHot: true,
          image: `https://picsum.photos/300/300?random=401`,
          rating: 4.8
        },
        {
          id: 402,
          name: 'YSL口红',
          description: '奢华色彩，持久不脱色',
          price: 345,
          originalPrice: 380,
          sales: 4321,
          tags: ['奢华', '持久', '显色'],
          isNew: true,
          image: `https://picsum.photos/300/300?random=402`,
          rating: 4.7
        }
      ]
    };

    return categoryProducts[category] || categoryProducts.digital;
  },

  // 🔍 商品筛选和排序（性能优化版）
  filterAndSortProducts() {
    this.performanceMonitor.start('商品筛选和排序');

    const { allProducts, searchKeyword, currentFilter, selectedFilters, currentSort } = this.data;
    let products = [...allProducts];

    // 搜索关键词筛选（优化性能）
    if (searchKeyword) {
      const keyword = searchKeyword.toLowerCase();
      const searchRegex = new RegExp(keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');

      products = products.filter(product => {
        // 使用正则表达式提高搜索效率
        return searchRegex.test(product.name) ||
               searchRegex.test(product.description) ||
               product.tags.some(tag => searchRegex.test(tag));
      });
    }

    // 基础筛选（优化性能）
    if (currentFilter !== 'all') {
      products = products.filter(product => {
        switch (currentFilter) {
          case 'hot': return product.isHot;
          case 'new': return product.isNew;
          case 'discount': return product.discount && product.discount < 100;
          case 'member': return product.memberPrice && product.memberPrice < product.price;
          default: return true;
        }
      });
    }

    // 高级筛选 - 品牌（优化性能）
    if (selectedFilters.brands && selectedFilters.brands.length > 0) {
      const brandSet = new Set(selectedFilters.brands.map(b => b.toLowerCase()));
      products = products.filter(product => {
        const productText = (product.name + ' ' + product.description).toLowerCase();
        return selectedFilters.brands.some(brand =>
          productText.includes(brand.toLowerCase())
        );
      });
    }

    // 高级筛选 - 价格区间
    if (selectedFilters.priceRange) {
      const { min, max } = selectedFilters.priceRange;
      products = products.filter(product =>
        product.price >= min && product.price <= max
      );
    }

    // 排序（优化性能）
    const sortFunctions = {
      'sales': (a, b) => b.sales - a.sales,
      'price_low': (a, b) => a.price - b.price,
      'price_high': (a, b) => b.price - a.price,
      'rating': (a, b) => b.rating - a.rating,
      'new': (a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0),
      'default': (a, b) => {
        const scoreA = (a.sales / 1000) * 0.3 + a.rating * 0.5 + (a.isHot ? 1 : 0) * 0.2;
        const scoreB = (b.sales / 1000) * 0.3 + b.rating * 0.5 + (b.isHot ? 1 : 0) * 0.2;
        return scoreB - scoreA;
      }
    };

    const sortFunction = sortFunctions[currentSort.key] || sortFunctions['default'];
    products.sort(sortFunction);

    // 使用 requestAnimationFrame 优化渲染性能
    wx.nextTick(() => {
      this.setData({
        filteredProducts: products,
        totalProductCount: products.length
      });

      // 更新显示的商品数量
      this.updateDisplayProducts();

      // 如果没有选中具体分类，生成概览数据
      if (!this.data.currentCategory.level1) {
        this.generateCategoryProductSummary();
      }

      this.performanceMonitor.end('商品筛选和排序');
    });
  },

  // 🛍️ 商品操作
  onProductTap(e) {
    const product = e.currentTarget.dataset.product;

    if (!product || !product.id) {
      this.showToastMessage('商品信息错误');
      return;
    }

    wx.setStorageSync('currentProduct', product);

    wx.navigateTo({
      url: `/pages/product-detail/product-detail?id=${product.id}`,
      fail: (err) => {
        console.error('跳转商品详情失败:', err);
        this.showToastMessage('页面跳转失败');
      }
    });
  },

  addToCart(e) {
    e.stopPropagation(); // 阻止事件冒泡

    const product = e.currentTarget.dataset.product;
    if (!product) return;

    const cart = wx.getStorageSync('shoppingCart') || [];
    const existingIndex = cart.findIndex(item => item.id === product.id);

    if (existingIndex > -1) {
      cart[existingIndex].quantity += 1;
      this.showToastMessage('商品数量+1');
    } else {
      cart.push({
        ...product,
        quantity: 1,
        addTime: Date.now()
      });
      this.showToastMessage('已加入购物车');
    }

    wx.setStorageSync('shoppingCart', cart);
  },

  toggleFavorite(e) {
    e.stopPropagation(); // 阻止事件冒泡

    const product = e.currentTarget.dataset.product;
    const index = e.currentTarget.dataset.index;

    // 更新商品收藏状态
    const updatedProducts = [...this.data.filteredProducts];
    updatedProducts[index].isFavorited = !updatedProducts[index].isFavorited;

    this.setData({ filteredProducts: updatedProducts });

    const message = updatedProducts[index].isFavorited ? '已收藏' : '已取消收藏';
    this.showToastMessage(message);
  },

  // 🖼️ 图片加载错误处理
  onImageError(e) {
    const { src, index } = e.currentTarget.dataset;
    console.log('图片加载失败:', src);

    // 设置默认图片
    const updatedProducts = [...this.data.filteredProducts];
    if (updatedProducts[index]) {
      updatedProducts[index].image = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjMwMCIgdmlld0JveD0iMCAwIDMwMCAzMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIzMDAiIGhlaWdodD0iMzAwIiBmaWxsPSIjRjVGNUY1Ii8+CjxwYXRoIGQ9Ik0xNTAgMTAwQzE2MS4wNDYgMTAwIDE3MCA5MC45NDU3IDE3MCA4MEM1NzAgNjkuMDU0MyAxNjEuMDQ2IDYwIDE1MCA2MEM0MzguOTU0IDYwIDEzMCA2OS4wNTQzIDEzMCA4MEM5MCA5MC45NDU3IDEzOC45NTQgMTAwIDE1MCAxMDBaIiBmaWxsPSIjQ0NDIi8+CjxwYXRoIGQ9Ik05MCAxNDBIMjEwVjI0MEg5MFYxNDBaIiBmaWxsPSIjQ0NDIi8+CjwvZGc+';
      this.setData({ filteredProducts: updatedProducts });
    }
  },

  // 🔄 下拉刷新
  onPullDownRefresh() {
    console.log('🔄 下拉刷新');
    this.resetAndLoadProducts();
    setTimeout(() => {
      wx.stopPullDownRefresh();
    }, 1000);
  },

  // 📄 上拉加载更多
  onReachBottom() {
    console.log('📄 上拉加载更多');
    if (this.data.hasMore && !this.data.loading) {
      this.setData({ page: this.data.page + 1 });
      this.loadProducts();
    }
  },

  // 🎯 跳转到推荐商品
  goToRecommended() {
    wx.switchTab({
      url: '/pages/index/index'
    });
  },

  // 🔔 显示提示消息
  showToastMessage(message) {
    // 防止重复显示相同消息
    if (this.lastToastMessage === message && this.data.showToast) {
      return;
    }

    this.lastToastMessage = message;

    this.setData({
      showToast: true,
      toastMessage: message
    });

    // 清除之前的定时器
    if (this.toastTimer) {
      clearTimeout(this.toastTimer);
    }

    this.toastTimer = setTimeout(() => {
      this.setData({ showToast: false });
      this.lastToastMessage = null;
    }, 2000);
  },

  // 🧹 页面卸载清理
  onUnload() {
    // 清理定时器
    if (this.searchTimeout) {
      clearTimeout(this.searchTimeout);
      this.searchTimeout = null;
    }

    if (this.toastTimer) {
      clearTimeout(this.toastTimer);
      this.toastTimer = null;
    }

    // 清理缓存（可选，根据需求决定）
    this.productCache = null;
    this.lastToastMessage = null;
  },

  // 📱 页面显示时刷新数据
  onShow() {
    console.log('🌲 分类页面显示');

    // 检查全局数据中是否有分类选择信息
    const app = getApp();
    if (app.globalData.selectedCategory) {
      console.log('📦 从全局数据获取分类:', app.globalData.selectedCategory);

      // 使用全局数据初始化页面
      this.initializePageWithCategory(app.globalData.selectedCategory);

      // 清除全局数据，避免重复使用
      app.globalData.selectedCategory = null;
    }

    // 检查是否需要刷新购物车数据
    this.checkCartUpdates();
  },

  // 🛒 检查购物车更新
  checkCartUpdates() {
    const currentCart = wx.getStorageSync('shoppingCart') || [];
    const cartCount = currentCart.length;

    // 可以在这里更新UI显示购物车数量等
    console.log('当前购物车商品数量:', cartCount);
  },

  // 🔍 清空搜索
  clearSearch() {
    this.setData({
      searchKeyword: ''
    });
    this.filterAndSortProducts();
  },

  // 📋 面包屑导航点击
  onBreadcrumbTap(e) {
    const breadcrumb = e.currentTarget.dataset.breadcrumb;
    const index = e.currentTarget.dataset.index;

    if (breadcrumb.id === 'root') {
      // 回到根分类
      this.setData({
        currentCategory: { level1: null, level2: null, level3: null },
        breadcrumbs: [{ id: 'root', name: '全部分类' }],
        currentSubCategories: [],
        currentThirdCategories: [],
        currentCategoryName: ''
      });
    } else {
      // 回到指定层级
      let newCategory = { level1: null, level2: null, level3: null };

      if (index >= 1) newCategory.level1 = breadcrumb.id;
      if (index >= 2) newCategory.level2 = breadcrumb.id;
      if (index >= 3) newCategory.level3 = breadcrumb.id;

      this.setData({
        currentCategory: newCategory
      });

      // 更新子分类
      this.updateSubCategories(newCategory, this.data.categoryTree);
    }

    this.loadProducts();
  },

  // 📊 显示排序选项
  showSortOptions() {
    this.setData({ showSortModal: true });
  },

  // 关闭排序模态框
  closeSortModal() {
    this.setData({ showSortModal: false });
  },

  // 选择排序方式
  selectSort(e) {
    const sort = e.currentTarget.dataset.sort;
    this.setData({
      currentSort: sort,
      showSortModal: false
    });
    this.filterAndSortProducts();
  },

  // 📦 加载更多商品
  loadMoreProducts() {
    // 显示所有商品
    this.setData({
      displayProducts: this.data.filteredProducts
    });
  },

  // 🎯 查看分类所有商品
  viewAllInCategory(e) {
    const categoryId = e.currentTarget.dataset.category;

    // 设置选中的分类
    const newCategory = {
      level1: categoryId,
      level2: null,
      level3: null
    };

    this.setData({
      currentCategory: newCategory
    });

    // 更新子分类
    this.updateSubCategories(newCategory, this.data.categoryTree);

    // 重新加载商品
    this.loadProducts();
  },

  // 🔧 防止事件冒泡
  preventClose() {
    // 防止点击模态框内容时关闭
  },

  // 🎯 节流函数工具
  throttle(func, delay) {
    let lastCall = 0;
    return function(...args) {
      const now = Date.now();
      if (now - lastCall >= delay) {
        lastCall = now;
        return func.apply(this, args);
      }
    };
  },

  // 🔄 防抖函数工具
  debounce(func, delay) {
    let timeoutId;
    return function(...args) {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => func.apply(this, args), delay);
    };
  },

  // 📊 性能监控
  performanceMonitor: {
    startTime: 0,
    endTime: 0,

    start(operation) {
      this.startTime = Date.now();
      console.log(`⏱️ 开始执行: ${operation}`);
    },

    end(operation) {
      this.endTime = Date.now();
      const duration = this.endTime - this.startTime;
      console.log(`✅ ${operation} 执行完成，耗时: ${duration}ms`);

      // 如果操作耗时过长，记录性能警告
      if (duration > 1000) {
        console.warn(`⚠️ 性能警告: ${operation} 执行时间过长 (${duration}ms)`);
      }
    }
  }
});