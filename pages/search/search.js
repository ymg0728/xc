// pages/search/search.js
const app = getApp();

Page({
  data: {
    // 搜索关键词
    keyword: '',

    // 搜索结果
    searchResults: [],

    // 搜索历史
    searchHistory: [],

    // 热门搜索
    hotSearches: [
      'iPhone 15', 'Uniqlo', 'SK-II', '无印良品', 'ZARA',
      '数码产品', '服装', '美妆', '家居', '手机'
    ],

    // 搜索建议
    searchSuggestions: [],

    // 搜索状态
    isSearching: false,
    showSuggestions: false,

    // 分页参数
    page: 1,
    pageSize: 10,
    hasMore: true,
    loading: false,

    // 筛选条件
    sortType: 'default', // default, price_asc, price_desc, sales

    // 会员配置
    memberConfig: {},

    // 是否显示结果
    showResults: false,

    // 是否无结果
    noResults: false
  },

  onLoad(options) {
    console.log('搜索页面加载', options);
    wx.setNavigationBarTitle({ title: '搜索商品' });

    // 获取会员配置
    this.getMemberConfig();

    // 加载搜索历史
    this.loadSearchHistory();

    // 如果有传入的搜索词，直接搜索
    if (options.keyword) {
      this.setData({ keyword: options.keyword }, () => {
        this.performSearch();
      });
    }
  },

  onShow() {
    this.getMemberConfig();
  },

  // 获取会员配置
  getMemberConfig() {
    const memberConfig = app.getMemberConfig();
    this.setData({ memberConfig });
  },

  // 加载搜索历史
  loadSearchHistory() {
    try {
      const searchHistory = wx.getStorageSync('searchHistory') || [];
      this.setData({ searchHistory: searchHistory.slice(0, 10) }); // 最多显示10条
    } catch (error) {
      console.error('加载搜索历史失败:', error);
    }
  },

  // 输入框内容变化
  onInputChange(e) {
    const keyword = e.detail.value;
    this.setData({ keyword });

    // 如果输入为空，隐藏建议
    if (!keyword.trim()) {
      this.setData({
        showSuggestions: false,
        searchSuggestions: []
      });
      return;
    }

    // 防抖处理，延迟显示搜索建议
    clearTimeout(this.suggestionTimer);
    this.suggestionTimer = setTimeout(() => {
      this.getSearchSuggestions(keyword);
    }, 300);
  },

  // 获取搜索建议
  async getSearchSuggestions(keyword) {
    if (!keyword.trim()) return;

    try {
      // 模拟API调用获取搜索建议
      const suggestions = await this.fetchSearchSuggestions(keyword);

      this.setData({
        searchSuggestions: suggestions,
        showSuggestions: suggestions.length > 0
      });
    } catch (error) {
      console.error('获取搜索建议失败:', error);
    }
  },

  // 模拟获取搜索建议
  fetchSearchSuggestions(keyword) {
    return new Promise((resolve) => {
      setTimeout(() => {
        // 基于关键词生成建议
        const allProducts = this.getAllProducts();
        const suggestions = [];

        // 匹配商品名称
        allProducts.forEach(product => {
          if (product.name.toLowerCase().includes(keyword.toLowerCase()) &&
              suggestions.length < 8) {
            suggestions.push({
              type: 'product',
              text: product.name,
              icon: '📦'
            });
          }
        });

        // 添加品牌建议
        const brands = ['iPhone', 'Uniqlo', 'SK-II', 'ZARA', '无印良品'];
        brands.forEach(brand => {
          if (brand.toLowerCase().includes(keyword.toLowerCase()) &&
              suggestions.length < 8 &&
              !suggestions.some(s => s.text === brand)) {
            suggestions.push({
              type: 'brand',
              text: brand,
              icon: '🏷️'
            });
          }
        });

        resolve(suggestions);
      }, 200);
    });
  },

  // 执行搜索
  async performSearch() {
    const keyword = this.data.keyword.trim();

    if (!keyword) {
      wx.showToast({
        title: '请输入搜索内容',
        icon: 'none'
      });
      return;
    }

    // 隐藏搜索建议
    this.setData({
      showSuggestions: false,
      isSearching: true,
      showResults: true,
      page: 1,
      hasMore: true
    });

    // 保存搜索历史
    this.saveSearchHistory(keyword);

    try {
      // 执行搜索
      const results = await this.fetchSearchResults(keyword, 1, this.data.pageSize, this.data.sortType);

      // 计算会员价格
      const memberConfig = this.data.memberConfig;
      const resultsWithMemberPrice = results.map(product => ({
        ...product,
        memberPrice: Math.floor(product.price * memberConfig.discount)
      }));

      const noResults = results.length === 0;

      this.setData({
        searchResults: resultsWithMemberPrice,
        isSearching: false,
        noResults,
        hasMore: results.length === this.data.pageSize
      });

    } catch (error) {
      console.error('搜索失败:', error);
      this.setData({
        isSearching: false,
        noResults: true
      });

      wx.showToast({
        title: '搜索失败，请重试',
        icon: 'none'
      });
    }
  },

  // 模拟搜索API
  fetchSearchResults(keyword, page, pageSize, sortType) {
    return new Promise((resolve) => {
      setTimeout(() => {
        const allProducts = this.getAllProducts();

        // 搜索匹配
        let results = allProducts.filter(product =>
          product.name.toLowerCase().includes(keyword.toLowerCase()) ||
          product.description.toLowerCase().includes(keyword.toLowerCase()) ||
          (product.tags && product.tags.some(tag =>
            tag.toLowerCase().includes(keyword.toLowerCase())
          ))
        );

        // 排序
        switch (sortType) {
          case 'price_asc':
            results.sort((a, b) => a.price - b.price);
            break;
          case 'price_desc':
            results.sort((a, b) => b.price - a.price);
            break;
          case 'sales':
            results.sort((a, b) => (b.sales || 0) - (a.sales || 0));
            break;
          default:
            // 默认按相关度排序（简单的匹配度计算）
            results.sort((a, b) => {
              const aMatch = this.calculateRelevance(a, keyword);
              const bMatch = this.calculateRelevance(b, keyword);
              return bMatch - aMatch;
            });
        }

        // 分页
        const startIndex = (page - 1) * pageSize;
        const endIndex = startIndex + pageSize;
        const pageResults = results.slice(startIndex, endIndex);

        resolve(pageResults);
      }, 500);
    });
  },

  // 计算相关度
  calculateRelevance(product, keyword) {
    let score = 0;
    const lowerKeyword = keyword.toLowerCase();

    if (product.name.toLowerCase().includes(lowerKeyword)) {
      score += 10;
      if (product.name.toLowerCase().startsWith(lowerKeyword)) {
        score += 5;
      }
    }

    if (product.description.toLowerCase().includes(lowerKeyword)) {
      score += 5;
    }

    if (product.tags && product.tags.some(tag =>
        tag.toLowerCase().includes(lowerKeyword))) {
      score += 3;
    }

    return score;
  },

  // 保存搜索历史
  saveSearchHistory(keyword) {
    try {
      let history = wx.getStorageSync('searchHistory') || [];

      // 移除重复项
      history = history.filter(item => item !== keyword);

      // 添加到开头
      history.unshift(keyword);

      // 限制历史记录数量
      if (history.length > 20) {
        history = history.slice(0, 20);
      }

      wx.setStorageSync('searchHistory', history);
      this.setData({ searchHistory: history.slice(0, 10) });

    } catch (error) {
      console.error('保存搜索历史失败:', error);
    }
  },

  // 点击搜索建议
  onSuggestionTap(e) {
    const { text } = e.currentTarget.dataset;

    this.setData({
      keyword: text,
      showSuggestions: false
    }, () => {
      this.performSearch();
    });
  },

  // 点击热门搜索
  onHotSearchTap(e) {
    const { keyword } = e.currentTarget.dataset;

    this.setData({ keyword }, () => {
      this.performSearch();
    });
  },

  // 点击历史搜索
  onHistoryTap(e) {
    const { keyword } = e.currentTarget.dataset;

    this.setData({ keyword }, () => {
      this.performSearch();
    });
  },

  // 清除搜索历史
  clearHistory() {
    wx.showModal({
      title: '确认清除',
      content: '确定要清除所有搜索历史吗？',
      success: (res) => {
        if (res.confirm) {
          wx.removeStorageSync('searchHistory');
          this.setData({ searchHistory: [] });

          wx.showToast({
            title: '已清除',
            icon: 'success'
          });
        }
      }
    });
  },

  // 删除单条历史记录
  deleteHistoryItem(e) {
    const { index } = e.currentTarget.dataset;
    let history = [...this.data.searchHistory];

    history.splice(index, 1);

    wx.setStorageSync('searchHistory', history);
    this.setData({ searchHistory: history });
  },

  // 排序切换
  onSortChange(e) {
    const { type } = e.currentTarget.dataset;

    this.setData({ sortType: type }, () => {
      if (this.data.showResults) {
        this.performSearch();
      }
    });
  },

  // 跳转到商品详情
  goToProductDetail(e) {
    const { product } = e.currentTarget.dataset;

    // 保存商品信息
    wx.setStorageSync('currentProduct', product);

    wx.navigateTo({
      url: `/pages/product-detail/product-detail?id=${product.id}`
    });
  },

  // 获取所有商品数据
  getAllProducts() {
    // 从首页获取商品数据
    const indexPage = getCurrentPages().find(page =>
      page.route === 'pages/index/index'
    );

    if (indexPage && indexPage.data.products) {
      return indexPage.data.products;
    }

    // 默认商品数据
    return [
      {
        id: 1,
        name: 'iPhone 15 Pro',
        description: '钛金属设计，专业级摄影',
        price: 7999,
        sales: 2580,
        tags: ['5G', '钛金属', '专业摄影'],
        image: 'https://cdn.jsdelivr.net/gh/wangdahoo/vonic-documents@gh-pages/demo/assets/iphone.jpg'
      },
      {
        id: 2,
        name: '华为Mate60 Pro',
        description: '突破想象的卫星通话',
        price: 6999,
        sales: 1890,
        tags: ['卫星通话', '麒麟芯片'],
        image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400&h=400&fit=crop&crop=center'
      }
      // 可以添加更多商品...
    ];
  },

  // 加载更多搜索结果
  async loadMoreResults() {
    if (this.data.loading || !this.data.hasMore) return;

    this.setData({ loading: true });

    try {
      const nextPage = this.data.page + 1;
      const moreResults = await this.fetchSearchResults(
        this.data.keyword,
        nextPage,
        this.data.pageSize,
        this.data.sortType
      );

      const memberConfig = this.data.memberConfig;
      const resultsWithMemberPrice = moreResults.map(product => ({
        ...product,
        memberPrice: Math.floor(product.price * memberConfig.discount)
      }));

      this.setData({
        searchResults: [...this.data.searchResults, ...resultsWithMemberPrice],
        page: nextPage,
        hasMore: moreResults.length === this.data.pageSize,
        loading: false
      });

    } catch (error) {
      console.error('加载更多失败:', error);
      this.setData({ loading: false });

      wx.showToast({
        title: '加载失败',
        icon: 'none'
      });
    }
  },

  // 页面滚动到底部
  onReachBottom() {
    this.loadMoreResults();
  },

  // 清除搜索内容
  clearSearch() {
    this.setData({
      keyword: '',
      showSuggestions: false,
      showResults: false,
      searchResults: [],
      noResults: false
    });
  },

  // 返回上一页
  goBack() {
    wx.navigateBack();
  }
});