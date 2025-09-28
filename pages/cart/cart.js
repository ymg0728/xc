// pages/cart/cart.js
const app = getApp();
const apiClient = require('../../utils/apiClient');

Page({
  data: {
    // 购物车商品列表
    cartItems: [],

    // 全选状态
    selectAll: false,

    // 选中的商品
    selectedItems: [],

    // 购物车统计
    totalCount: 0,
    totalPrice: 0,
    totalOriginalPrice: 0,
    totalSavings: 0,

    // 会员配置
    memberConfig: {},

    // 编辑模式
    editMode: false,

    // 加载状态
    loading: true,

    // 空购物车状态
    isEmpty: false
  },

  onLoad() {
    console.log('购物车页面加载');
    wx.setNavigationBarTitle({ title: '购物车' });

    // 获取会员配置
    this.getMemberConfig();

    // 加载购物车数据
    this.loadCartData();
  },

  onShow() {
    // 每次显示时刷新购物车
    this.loadCartData();
    this.getMemberConfig();
  },

  onPullDownRefresh() {
    this.loadCartData().then(() => {
      wx.stopPullDownRefresh();
    });
  },

  // 获取会员配置
  getMemberConfig() {
    const memberConfig = app.getMemberConfig();
    this.setData({ memberConfig });
  },

  // 加载购物车数据
  async loadCartData() {
    this.setData({ loading: true });

    try {
      // 🚀 统一购物车数据源 - 从shoppingCart获取
      let cartItems = wx.getStorageSync('shoppingCart') || [];

      console.log('🛒 加载购物车数据:', cartItems);

      // 🚀 验证新购物车数据结构的有效性
      const validCartItems = cartItems.filter(item =>
        item && item.productId && item.name && item.price && item.quantity > 0
      );

      // 🚀 转换数据格式以兼容页面显示
      const processedItems = validCartItems.map(item => ({
        // 保持原有字段结构
        id: item.productId,          // 兼容旧的id字段
        productId: item.productId,   // 新的productId字段
        name: item.name,
        description: item.description,
        price: item.price,
        originalPrice: item.originalPrice,
        image: item.image,
        images: item.images,
        stock: item.stock,
        category: item.category,
        specifications: item.specifications,
        colors: item.colors,
        sizes: item.sizes,
        tags: item.tags,
        isHot: item.isHot,
        isNew: item.isNew,
        quantity: item.quantity,
        selectedColor: item.selectedColor,
        selectedSize: item.selectedSize,
        addTime: item.addTime,
        updateTime: item.updateTime,
        selected: item.selected !== false, // 默认选中状态
        // 添加显示用的额外信息
        displayName: item.name,
        displayImage: item.image,
        displayPrice: item.price
      }));

      console.log('✅ 处理后的购物车数据:', processedItems);

      // 计算会员价格
      const memberConfig = this.data.memberConfig;
      const itemsWithMemberPrice = processedItems.map(item => ({
        ...item,
        memberPrice: Math.floor(item.price * memberConfig.discount),
        selected: item.selected !== false // 默认选中
      }));

      const isEmpty = itemsWithMemberPrice.length === 0;

      this.setData({
        cartItems: itemsWithMemberPrice,
        isEmpty,
        loading: false
      }, () => {
        this.updateSelectAll();
        this.calculateTotals();
      });

    } catch (error) {
      console.error('加载购物车失败:', error);
      this.setData({
        loading: false,
        isEmpty: true
      });

      wx.showToast({
        title: '加载购物车失败',
        icon: 'none'
      });
    }
  },

  // 商品选择状态改变
  onItemSelect(e) {
    const { index } = e.currentTarget.dataset;
    const cartItems = [...this.data.cartItems];

    cartItems[index].selected = !cartItems[index].selected;

    this.setData({ cartItems }, () => {
      this.updateSelectAll();
      this.calculateTotals();
      this.saveCartToStorage();
    });
  },

  // 全选/取消全选
  onSelectAll() {
    const selectAll = !this.data.selectAll;
    const cartItems = this.data.cartItems.map(item => ({
      ...item,
      selected: selectAll
    }));

    this.setData({
      selectAll,
      cartItems
    }, () => {
      this.calculateTotals();
      this.saveCartToStorage();
    });
  },

  // 更新全选状态
  updateSelectAll() {
    const cartItems = this.data.cartItems;
    const selectedCount = cartItems.filter(item => item.selected).length;
    const selectAll = selectedCount > 0 && selectedCount === cartItems.length;

    this.setData({ selectAll });
  },

  // 修改商品数量
  onQuantityChange(e) {
    const { index, type } = e.currentTarget.dataset;
    const cartItems = [...this.data.cartItems];
    const item = cartItems[index];

    if (type === 'minus') {
      if (item.quantity > 1) {
        item.quantity--;
      } else {
        wx.showModal({
          title: '提示',
          content: '商品数量不能小于1，是否删除该商品？',
          success: (res) => {
            if (res.confirm) {
              this.removeItem(index);
            }
          }
        });
        return;
      }
    } else if (type === 'plus') {
      const maxQuantity = item.stock || 999;
      if (item.quantity < maxQuantity) {
        item.quantity++;
      } else {
        wx.showToast({
          title: `库存不足，最多${maxQuantity}件`,
          icon: 'none'
        });
        return;
      }
    }

    this.setData({ cartItems }, () => {
      this.calculateTotals();
      this.saveCartToStorage();
    });
  },

  // 删除商品
  removeItem(index) {
    const cartItems = [...this.data.cartItems];
    cartItems.splice(index, 1);

    const isEmpty = cartItems.length === 0;

    this.setData({
      cartItems,
      isEmpty
    }, () => {
      this.updateSelectAll();
      this.calculateTotals();
      this.saveCartToStorage();
    });

    wx.showToast({
      title: '已删除',
      icon: 'success'
    });
  },

  // 计算总价
  calculateTotals() {
    const { cartItems, memberConfig } = this.data;
    const selectedItems = cartItems.filter(item => item.selected);

    let totalCount = 0;
    let totalPrice = 0;
    let totalOriginalPrice = 0;

    selectedItems.forEach(item => {
      const quantity = item.quantity || 1;
      totalCount += quantity;

      const memberPrice = Math.floor(item.price * memberConfig.discount);
      totalPrice += memberPrice * quantity;
      totalOriginalPrice += item.price * quantity;
    });

    const totalSavings = totalOriginalPrice - totalPrice;

    this.setData({
      selectedItems,
      totalCount,
      totalPrice,
      totalOriginalPrice,
      totalSavings
    });
  },

  // 保存购物车到本地存储
  saveCartToStorage() {
    try {
      wx.setStorageSync('cartItems', this.data.cartItems);
    } catch (error) {
      console.error('保存购物车失败:', error);
    }
  },

  // 切换编辑模式
  toggleEditMode() {
    this.setData({
      editMode: !this.data.editMode
    });
  },

  // 删除选中商品
  deleteSelected() {
    const selectedItems = this.data.selectedItems;

    if (selectedItems.length === 0) {
      wx.showToast({
        title: '请选择要删除的商品',
        icon: 'none'
      });
      return;
    }

    wx.showModal({
      title: '确认删除',
      content: `确定删除${selectedItems.length}件商品吗？`,
      success: (res) => {
        if (res.confirm) {
          const cartItems = this.data.cartItems.filter(item => !item.selected);
          const isEmpty = cartItems.length === 0;

          this.setData({
            cartItems,
            isEmpty,
            editMode: false
          }, () => {
            this.updateSelectAll();
            this.calculateTotals();
            this.saveCartToStorage();
          });

          wx.showToast({
            title: '删除成功',
            icon: 'success'
          });
        }
      }
    });
  },

  // 去结算
  goToCheckout() {
    const selectedItems = this.data.selectedItems;

    if (selectedItems.length === 0) {
      wx.showToast({
        title: '请选择要结算的商品',
        icon: 'none'
      });
      return;
    }

    // 保存选中的商品到临时存储
    wx.setStorageSync('checkoutItems', selectedItems);

    // 跳转到结算页面
    wx.navigateTo({
      url: '/pages/checkout/checkout'
    });
  },

  // 继续购物
  continueShopping() {
    wx.switchTab({
      url: '/pages/index/index'
    });
  },

  // 跳转到商品详情
  goToProductDetail(e) {
    const { item } = e.currentTarget.dataset;

    // 保存商品信息
    wx.setStorageSync('currentProduct', item);

    wx.navigateTo({
      url: `/pages/product-detail/product-detail?id=${item.id}`
    });
  },

  // 清空购物车
  clearCart() {
    wx.showModal({
      title: '清空购物车',
      content: '确定要清空购物车吗？',
      success: (res) => {
        if (res.confirm) {
          this.setData({
            cartItems: [],
            isEmpty: true,
            selectAll: false,
            selectedItems: [],
            totalCount: 0,
            totalPrice: 0,
            totalOriginalPrice: 0,
            totalSavings: 0
          });

          wx.removeStorageSync('cartItems');

          wx.showToast({
            title: '购物车已清空',
            icon: 'success'
          });
        }
      }
    });
  }
});