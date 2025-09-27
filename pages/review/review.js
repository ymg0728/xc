// pages/review/review.js
const app = getApp();

Page({
  data: {
    // 订单和商品信息
    orderId: '',
    productId: null,
    reviewProducts: [],

    // 评分文本
    ratingTexts: [
      '很差', '较差', '一般', '满意', '非常满意'
    ],

    // 评价标签
    reviewTags: [
      '质量很好', '物流快速', '包装精美', '性价比高', '客服专业',
      '外观漂亮', '功能实用', '做工精细', '值得购买', '超出预期'
    ],

    // 快速评价模板
    quickTemplates: [
      '商品质量不错，物流很快，满意！',
      '包装很好，没有破损，商品和描述一致。',
      '性价比很高，值得购买，会回购的。',
      '客服态度很好，解答很专业，购物体验愉快。',
      '超出预期，品质很棒，推荐给大家！'
    ],

    // 上传相关
    uploading: false,
    uploadProgress: 0,

    // 提交状态
    canSubmit: false,
    submitting: false
  },

  onLoad(options) {
    console.log('评价页面加载', options);

    const orderId = options.orderId;
    const productId = options.productId;

    if (!orderId) {
      wx.showToast({
        title: '订单信息错误',
        icon: 'none'
      });
      setTimeout(() => {
        wx.navigateBack();
      }, 1500);
      return;
    }

    this.setData({
      orderId: orderId,
      productId: productId
    });

    // 加载商品信息
    this.loadProductsForReview();
  },

  // 加载待评价商品
  async loadProductsForReview() {
    wx.showLoading({ title: '加载中...' });

    try {
      // 模拟获取订单商品信息
      const products = await this.fetchOrderProducts(this.data.orderId, this.data.productId);

      // 初始化评价数据
      const reviewProducts = products.map(product => ({
        ...product,
        qualityRating: 0,
        logisticsRating: 0,
        serviceRating: 0,
        selectedTags: [],
        comment: '',
        photos: [],
        isAnonymous: false
      }));

      this.setData({
        reviewProducts: reviewProducts
      });

      this.checkCanSubmit();
    } catch (error) {
      console.error('加载商品信息失败:', error);
      wx.showToast({
        title: '加载失败',
        icon: 'none'
      });
    } finally {
      wx.hideLoading();
    }
  },

  // 模拟获取订单商品
  fetchOrderProducts(orderId, productId) {
    return new Promise((resolve) => {
      setTimeout(() => {
        let products = [
          {
            productId: 1,
            name: '智能手表 Pro 运动版',
            image: 'https://picsum.photos/300/300?random=1',
            spec: '黑色 | 42mm | 运动表带',
            price: 899,
            quantity: 1
          },
          {
            productId: 2,
            name: '无线蓝牙耳机',
            image: 'https://picsum.photos/300/300?random=2',
            spec: '白色 | 标准版',
            price: 199,
            quantity: 2
          }
        ];

        // 如果指定了商品ID，只返回该商品
        if (productId) {
          products = products.filter(p => p.productId == productId);
        }

        resolve(products);
      }, 300);
    });
  },

  // 设置评分
  setRating(e) {
    const { productId, type, rating } = e.currentTarget.dataset;
    const products = this.data.reviewProducts.map(product => {
      if (product.productId == productId) {
        return {
          ...product,
          [`${type}Rating`]: parseInt(rating)
        };
      }
      return product;
    });

    this.setData({
      reviewProducts: products
    });

    this.checkCanSubmit();
  },

  // 切换标签
  toggleTag(e) {
    const { productId, tag } = e.currentTarget.dataset;
    const products = this.data.reviewProducts.map(product => {
      if (product.productId == productId) {
        let selectedTags = product.selectedTags || [];

        if (selectedTags.includes(tag)) {
          selectedTags = selectedTags.filter(t => t !== tag);
        } else {
          selectedTags = [...selectedTags, tag];
        }

        return {
          ...product,
          selectedTags
        };
      }
      return product;
    });

    this.setData({
      reviewProducts: products
    });
  },

  // 输入评价内容
  onCommentInput(e) {
    const { productId } = e.currentTarget.dataset;
    const { value } = e.detail;

    const products = this.data.reviewProducts.map(product => {
      if (product.productId == productId) {
        return {
          ...product,
          comment: value
        };
      }
      return product;
    });

    this.setData({
      reviewProducts: products
    });
  },

  // 添加照片
  addPhoto(e) {
    const { productId } = e.currentTarget.dataset;
    const product = this.data.reviewProducts.find(p => p.productId == productId);
    const currentPhotos = product.photos || [];

    if (currentPhotos.length >= 9) {
      wx.showToast({
        title: '最多上传9张图片',
        icon: 'none'
      });
      return;
    }

    wx.chooseMedia({
      count: 9 - currentPhotos.length,
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      maxDuration: 30,
      camera: 'back',
      success: (res) => {
        this.uploadPhotos(productId, res.tempFiles);
      }
    });
  },

  // 上传照片
  async uploadPhotos(productId, tempFiles) {
    this.setData({
      uploading: true,
      uploadProgress: 0
    });

    try {
      const uploadedUrls = [];

      for (let i = 0; i < tempFiles.length; i++) {
        const file = tempFiles[i];

        // 模拟上传过程
        const url = await this.uploadSinglePhoto(file.tempFilePath);
        uploadedUrls.push(url);

        // 更新进度
        const progress = Math.round(((i + 1) / tempFiles.length) * 100);
        this.setData({
          uploadProgress: progress
        });
      }

      // 更新商品照片
      const products = this.data.reviewProducts.map(product => {
        if (product.productId == productId) {
          return {
            ...product,
            photos: [...(product.photos || []), ...uploadedUrls]
          };
        }
        return product;
      });

      this.setData({
        reviewProducts: products
      });

      wx.showToast({
        title: '上传成功',
        icon: 'success'
      });

    } catch (error) {
      console.error('上传失败:', error);
      wx.showToast({
        title: '上传失败',
        icon: 'none'
      });
    } finally {
      this.setData({
        uploading: false
      });
    }
  },

  // 模拟单张图片上传
  uploadSinglePhoto(tempFilePath) {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        // 模拟上传成功，返回随机图片URL
        resolve(`https://picsum.photos/400/400?random=${Date.now()}`);
      }, 1000);
    });
  },

  // 删除照片
  deletePhoto(e) {
    const { productId, index } = e.currentTarget.dataset;

    wx.showModal({
      title: '删除图片',
      content: '确定要删除这张图片吗？',
      success: (res) => {
        if (res.confirm) {
          const products = this.data.reviewProducts.map(product => {
            if (product.productId == productId) {
              const photos = [...product.photos];
              photos.splice(index, 1);
              return {
                ...product,
                photos
              };
            }
            return product;
          });

          this.setData({
            reviewProducts: products
          });
        }
      }
    });
  },

  // 切换匿名状态
  toggleAnonymous(e) {
    const { productId } = e.currentTarget.dataset;
    const { value } = e.detail;

    const products = this.data.reviewProducts.map(product => {
      if (product.productId == productId) {
        return {
          ...product,
          isAnonymous: value.length > 0
        };
      }
      return product;
    });

    this.setData({
      reviewProducts: products
    });
  },

  // 应用快速模板
  applyTemplate(e) {
    const template = e.currentTarget.dataset.template;

    wx.showModal({
      title: '应用模板',
      content: '将为所有商品应用此评价模板',
      success: (res) => {
        if (res.confirm) {
          const products = this.data.reviewProducts.map(product => ({
            ...product,
            comment: template,
            qualityRating: product.qualityRating || 5,
            logisticsRating: product.logisticsRating || 5,
            serviceRating: product.serviceRating || 5
          }));

          this.setData({
            reviewProducts: products
          });

          this.checkCanSubmit();
        }
      }
    });
  },

  // 检查是否可以提交
  checkCanSubmit() {
    const canSubmit = this.data.reviewProducts.every(product =>
      product.qualityRating > 0
    );

    this.setData({
      canSubmit
    });
  },

  // 提交评价
  async submitReview() {
    if (!this.data.canSubmit || this.data.submitting) {
      return;
    }

    // 验证数据
    const invalidProducts = this.data.reviewProducts.filter(product =>
      product.qualityRating === 0
    );

    if (invalidProducts.length > 0) {
      wx.showToast({
        title: '请完成所有商品的质量评分',
        icon: 'none'
      });
      return;
    }

    this.setData({ submitting: true });
    wx.showLoading({ title: '提交中...' });

    try {
      // 构建提交数据
      const reviewData = {
        orderId: this.data.orderId,
        reviews: this.data.reviewProducts.map(product => ({
          productId: product.productId,
          qualityRating: product.qualityRating,
          logisticsRating: product.logisticsRating,
          serviceRating: product.serviceRating,
          selectedTags: product.selectedTags,
          comment: product.comment,
          photos: product.photos,
          isAnonymous: product.isAnonymous,
          createTime: Date.now()
        }))
      };

      // 模拟提交评价
      await this.submitReviewData(reviewData);

      wx.hideLoading();
      wx.showToast({
        title: '评价提交成功',
        icon: 'success'
      });

      // 返回订单页面
      setTimeout(() => {
        wx.navigateBack();
      }, 1500);

    } catch (error) {
      console.error('提交评价失败:', error);
      wx.hideLoading();
      wx.showToast({
        title: '提交失败，请重试',
        icon: 'none'
      });
    } finally {
      this.setData({ submitting: false });
    }
  },

  // 模拟提交评价数据
  submitReviewData(reviewData) {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        // 模拟网络延迟和可能的失败
        if (Math.random() > 0.1) { // 90% 成功率
          console.log('评价数据已提交:', reviewData);
          resolve({ success: true });
        } else {
          reject(new Error('网络错误'));
        }
      }, 2000);
    });
  }
});