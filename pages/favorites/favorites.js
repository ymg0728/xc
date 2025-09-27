// pages/favorites/favorites.js
Page({
  data: {
    favorites: [],
    loading: false
  },

  onLoad() {
    console.log('收藏页面加载');
    wx.setNavigationBarTitle({ title: '我的收藏' });
    this.loadFavorites();
  },

  onShow() {
    this.loadFavorites();
  },

  onPullDownRefresh() {
    this.loadFavorites().then(() => {
      wx.stopPullDownRefresh();
    });
  },

  // 加载收藏列表
  async loadFavorites() {
    this.setData({ loading: true });

    try {
      const favorites = wx.getStorageSync('userFavorites') || [];

      // 格式化时间显示
      const formattedFavorites = favorites.map(item => ({
        ...item,
        addTimeText: this.formatTime(item.addTime)
      }));

      this.setData({
        favorites: formattedFavorites,
        loading: false
      });

      console.log('收藏列表加载完成:', formattedFavorites.length);

    } catch (error) {
      console.error('加载收藏失败:', error);
      wx.showToast({
        title: '加载失败',
        icon: 'none'
      });
      this.setData({ loading: false });
    }
  },

  // 移除收藏
  removeFavorite(e) {
    const id = e.currentTarget.dataset.id;
    console.log('移除收藏商品:', id);

    wx.showModal({
      title: '确认移除',
      content: '确定要从收藏中移除这件商品吗？',
      success: (res) => {
        if (res.confirm) {
          const favorites = this.data.favorites.filter(item => item.id !== id);

          // 同步到本地存储
          wx.setStorageSync('userFavorites', favorites);

          this.setData({ favorites });

          wx.showToast({
            title: '已移除收藏',
            icon: 'success'
          });
        }
      }
    });
  },

  // 查看商品详情
  viewProduct(e) {
    const product = e.currentTarget.dataset.product;
    console.log('查看收藏商品详情:', product);

    // 保存商品信息到本地存储
    wx.setStorageSync('currentProduct', product);

    // 跳转到商品详情页
    wx.navigateTo({
      url: `/pages/product-detail/product-detail?id=${product.id}`
    });
  },

  // 加入购物车
  addToCart(e) {
    const product = e.currentTarget.dataset.product;
    console.log('添加收藏商品到购物车:', product);

    // 获取当前购物车
    const cart = wx.getStorageSync('userCart') || [];

    // 检查商品是否已在购物车中
    const existingItem = cart.find(item => item.productId === product.id);

    if (existingItem) {
      existingItem.quantity += 1;
      wx.showToast({
        title: '已增加数量',
        icon: 'success'
      });
    } else {
      // 添加新商品到购物车
      const cartItem = {
        id: Date.now(),
        productId: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        quantity: 1,
        selectedColor: null,
        selectedSize: null,
        addTime: Date.now()
      };

      cart.unshift(cartItem);
      wx.showToast({
        title: '已加入购物车',
        icon: 'success'
      });
    }

    // 保存购物车
    wx.setStorageSync('userCart', cart);
  },

  // 去首页逛逛
  goShopping() {
    wx.switchTab({
      url: '/pages/index/index'
    });
  },

  // 格式化时间
  formatTime(timestamp) {
    if (!timestamp) return '';

    const now = Date.now();
    const diff = now - timestamp;

    const minute = 60 * 1000;
    const hour = 60 * minute;
    const day = 24 * hour;

    if (diff < minute) {
      return '刚刚';
    } else if (diff < hour) {
      return `${Math.floor(diff / minute)}分钟前`;
    } else if (diff < day) {
      return `${Math.floor(diff / hour)}小时前`;
    } else {
      const date = new Date(timestamp);
      const month = date.getMonth() + 1;
      const dateNum = date.getDate();
      return `${month}月${dateNum}日`;
    }
  }
});