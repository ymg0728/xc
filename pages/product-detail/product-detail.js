// pages/product-detail/product-detail.js
const app = getApp();

Page({
  data: {
    product: {},
    productName: '',
    selectedColor: null,
    selectedSize: null,
    selectedVariant: null,
    quantity: 1,
    maxQuantity: 1,
    currentPrice: 0,
    memberPrice: 0,
    totalPrice: 0,
    memberTotalPrice: 0,
    totalStock: 0,
    canAddToCart: false,
    canBuyNow: false,
    specificationsList: [],
    specificationsArray: [],
    memberConfig: {},

    // 视频播放状态
    videoPaused: true,
    currentVideoTime: 0,
    videoDuration: 0,
    videoProgress: 0,

    // 商品媒体轮播（视频+图片）- 将在onLoad中动态设置
    productMedia: [
      {
        type: 'video',
        url: 'https://media.w3.org/2010/05/sintel/trailer_hd.mp4',
        poster: 'https://picsum.photos/600/600?random=10',
        duration: '1:30',
        title: '产品介绍视频'
      },
      {
        type: 'image',
        url: 'https://picsum.photos/600/600?random=11',
        title: '产品外观图'
      },
      {
        type: 'image',
        url: 'https://picsum.photos/600/600?random=12',
        title: '产品细节图'
      },
      {
        type: 'video',
        url: 'https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_1mb.mp4',
        poster: 'https://picsum.photos/600/600?random=13',
        duration: '1:45',
        title: '使用演示视频'
      },
      {
        type: 'image',
        url: 'https://picsum.photos/600/600?random=14',
        title: '包装展示图'
      }
    ],
    productImages: [], // 保留用于图片预览
    currentMediaIndex: 0,
    currentMediaType: '视频',

    // 详情图片展示(图文详情) - 丰富的产品展示
    productDetailImages: [
      {
        url: 'https://picsum.photos/800/600?random=20',
        desc: '🎨 突破性设计理念 - 每一个细节都体现匠心工艺'
      },
      {
        url: 'https://picsum.photos/800/600?random=21',
        desc: '⚡ 领先科技加持 - 强劲性能，畅快体验'
      },
      {
        url: 'https://picsum.photos/800/600?random=22',
        desc: '📸 专业摄影系统 - 记录生活每一个精彩瞬间'
      },
      {
        url: 'https://picsum.photos/800/600?random=23',
        desc: '🚀 卓越性能表现 - 流畅运行，高效办公'
      },
      {
        url: 'https://picsum.photos/800/600?random=24',
        desc: '🔋 超长续航能力 - 持久陪伴，随时在线'
      },
      {
        url: 'https://picsum.photos/800/600?random=25',
        desc: '💎 精选优质材料 - 触感舒适，品质卓越'
      },
      {
        url: 'https://picsum.photos/800/600?random=26',
        desc: '✨ 智能功能集成 - 便捷操作，智慧生活'
      },
      {
        url: 'https://picsum.photos/800/600?random=27',
        desc: '🌟 完美生活体验 - 工作娱乐，样样精通'
      }
    ],

    // 用户评价数据
    mockReviews: [
      {
        id: 1,
        username: '用户***123',
        avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face',
        rating: 5,
        date: '2024-03-15',
        content: '商品质量很好，物流很快，包装精美，完全符合预期，五星好评！',
        images: ['https://images.unsplash.com/photo-1556228720-195a672e8a03?w=300&h=300&fit=crop&crop=center', 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=300&h=300&fit=crop&crop=center']
      },
      {
        id: 2,
        username: '买家***456',
        avatar: 'https://picsum.photos/100/100?random=avatar1',
        rating: 4,
        date: '2024-03-12',
        content: '整体还不错，性价比很高，就是物流稍微慢了一点。',
        images: ['https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=300&h=300&fit=crop&crop=center']
      },
      {
        id: 3,
        username: '顾客***789',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face',
        rating: 5,
        date: '2024-03-10',
        content: '非常满意的一次购物，产品和描述完全一致，值得推荐给朋友们！'
      }
    ],

    // 收藏和分享相关
    isFavorited: false,
    showShareModal: false,

    // 首次购买相关
    isFirstTimePurchase: false,
    firstTimeDiscount: 20
  },

  // 轮播图切换事件
  // 媒体轮播变化处理
  onMediaChange(e) {
    const currentIndex = e.detail.current;
    const currentMedia = this.data.productMedia[currentIndex];
    const mediaType = currentMedia.type === 'video' ? '视频' : '图片';

    this.setData({
      currentMediaIndex: currentIndex,
      currentMediaType: mediaType
    });

    // 如果切换到视频，停止当前播放的视频
    if (currentMedia.type === 'video') {
      this.stopAllVideos();
    }
  },

  // 预览商品图片（仅图片类型）
  previewImage(e) {
    const index = e.currentTarget.dataset.index || 0;
    const mediaItem = this.data.productMedia[index];

    // 只有图片类型才允许预览
    if (mediaItem && mediaItem.type === 'image') {
      // 收集所有图片url用于预览
      const imageUrls = this.data.productMedia
        .filter(item => item.type === 'image')
        .map(item => item.url);

      if (imageUrls.length > 0) {
        wx.previewImage({
          current: mediaItem.url,
          urls: imageUrls
        });
      }
    } else {
      wx.showToast({
        title: '视频无法预览',
        icon: 'none'
      });
    }
  },

  // 视频播放开始
  onVideoPlay(e) {
    const index = e.currentTarget.dataset.index;
    const currentMedia = this.data.productMedia[index];
    console.log('📹 视频开始播放:', currentMedia.title, index);

    // 停止其他视频播放
    this.stopAllVideos(index);

    // 更新播放状态
    this.setData({
      videoPaused: false
    });

    // 增加播放次数统计
    this.incrementVideoPlayCount(index);

    wx.showToast({
      title: `播放: ${currentMedia.title}`,
      icon: 'none',
      duration: 1500
    });
  },

  // 视频暂停
  onVideoPause(e) {
    const index = e.currentTarget.dataset.index;
    console.log('⏸️ 视频暂停播放:', index);

    this.setData({
      videoPaused: true
    });
  },

  // 视频播放结束
  onVideoEnded(e) {
    const index = e.currentTarget.dataset.index;
    const currentMedia = this.data.productMedia[index];
    console.log('✅ 视频播放结束:', currentMedia.title, index);

    this.setData({
      videoPaused: true,
      currentVideoTime: 0,
      videoProgress: 0
    });

    wx.showToast({
      title: '视频播放完成',
      icon: 'success',
      duration: 1000
    });
  },

  // 视频播放错误
  onVideoError(e) {
    const index = e.currentTarget.dataset.index;
    const currentMedia = this.data.productMedia[index];
    console.error('❌ 视频播放错误:', currentMedia.title, e.detail);

    wx.showModal({
      title: '视频播放失败',
      content: `无法播放视频: ${currentMedia.title}\n请检查网络连接或稍后重试`,
      showCancel: false,
      confirmText: '知道了'
    });
  },

  // 视频时间更新
  onVideoTimeUpdate(e) {
    const index = e.currentTarget.dataset.index;
    const currentTime = e.detail.currentTime;
    const duration = e.detail.duration;

    if (index === this.data.currentMediaIndex) {
      const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

      this.setData({
        currentVideoTime: currentTime,
        videoProgress: progress
      });
    }
  },

  // 视频元数据加载完成
  onVideoLoaded(e) {
    const index = e.currentTarget.dataset.index;
    const duration = e.detail.duration;
    const currentMedia = this.data.productMedia[index];

    console.log(`📊 视频加载完成: ${currentMedia.title}, 实际时长: ${this.formatDuration(duration)}`);

    // 验证视频时长是否超过5分钟
    if (duration > 300) {
      console.warn(`⚠️ 视频时长超过5分钟: ${currentMedia.title} (${this.formatDuration(duration)})`);

      wx.showModal({
        title: '视频时长提醒',
        content: `当前视频时长为 ${this.formatDuration(duration)}，超过建议的5分钟限制。是否继续播放？`,
        cancelText: '跳过',
        confirmText: '继续播放',
        success: (res) => {
          if (!res.confirm) {
            // 用户选择跳过，自动切换到下一个媒体
            this.switchToNextMedia();
          }
        }
      });
    }

    if (index === this.data.currentMediaIndex) {
      this.setData({
        videoDuration: duration
      });
    }
  },

  // 增加视频播放次数
  incrementVideoPlayCount(index) {
    const productMedia = this.data.productMedia;
    if (productMedia[index] && productMedia[index].type === 'video') {
      productMedia[index].playCount = (productMedia[index].playCount || 0) + 1;
      this.setData({
        productMedia: productMedia
      });
    }
  },

  // 格式化时长显示
  formatDuration(seconds) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  },

  // 切换到下一个媒体
  switchToNextMedia() {
    const currentIndex = this.data.currentMediaIndex;
    const nextIndex = (currentIndex + 1) % this.data.productMedia.length;

    // 模拟轮播切换
    const swiper = this.selectComponent('.image-swiper');
    if (swiper) {
      swiper.bindchange({
        detail: { current: nextIndex }
      });
    }
  },

  // 停止所有视频播放
  stopAllVideos(excludeIndex = -1) {
    this.data.productMedia.forEach((media, index) => {
      if (media.type === 'video' && index !== excludeIndex) {
        const videoContext = wx.createVideoContext(`product-video-${index}`);
        if (videoContext) {
          videoContext.pause();
        }
      }
    });
  },

  // 初始化商品媒体数据（确保视频在主图之前）
  initializeProductMedia(product) {
    const mediaList = [];

    // 🎯 优先添加产品视频（确保视频在主图之前显示）
    const productVideos = this.getProductVideos(product);
    if (productVideos.length > 0) {
      // 验证视频时长不超过5分钟
      const validVideos = productVideos.filter(video => {
        const duration = this.parseDurationToSeconds(video.duration);
        if (duration > 300) { // 5分钟 = 300秒
          console.warn(`视频时长超过5分钟，已过滤: ${video.title} (${video.duration})`);
          return false;
        }
        return true;
      });

      mediaList.push(...validVideos);
      console.log(`✅ 已添加 ${validVideos.length} 个有效视频（≤5分钟）`);
    }

    // 📸 然后添加商品主图和详情图
    if (product.images && product.images.length > 0) {
      product.images.forEach((imageUrl, index) => {
        mediaList.push({
          type: 'image',
          url: imageUrl,
          title: `产品图片 ${index + 1}`,
          description: index === 0 ? '主图' : `细节图 ${index}`
        });
      });
    } else {
      // 使用默认图片
      this.data.productMedia.filter(item => item.type === 'image').forEach(item => {
        mediaList.push(item);
      });
    }

    // 📊 打印媒体组成统计
    const videoCount = mediaList.filter(item => item.type === 'video').length;
    const imageCount = mediaList.filter(item => item.type === 'image').length;
    console.log(`📊 媒体轮播组成: ${videoCount}个视频 + ${imageCount}张图片 = 总计${mediaList.length}项`);

    return mediaList;
  },

  // 解析视频时长为秒数
  parseDurationToSeconds(duration) {
    if (!duration) return 0;

    const parts = duration.split(':');
    if (parts.length === 2) {
      // 格式: "MM:SS"
      return parseInt(parts[0]) * 60 + parseInt(parts[1]);
    } else if (parts.length === 3) {
      // 格式: "HH:MM:SS"
      return parseInt(parts[0]) * 3600 + parseInt(parts[1]) * 60 + parseInt(parts[2]);
    }

    return 0;
  },

  // 根据商品获取对应的视频内容（优化版，符合淘宝商品详情特点）
  getProductVideos(product) {
    const videos = [];

    // 📱 根据商品名称或类型添加相关视频（确保时长≤5分钟）
    if (product.name) {
      // iPhone系列产品视频
      if (product.name.includes('iPhone')) {
        // 产品介绍视频（主视频，排在第一位）
        videos.push({
          type: 'video',
          url: 'https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_1mb.mp4',
          poster: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=600&h=600&fit=crop',
          duration: '2:30',
          title: 'iPhone 15 Pro 产品亮点介绍',
          description: '钛金属设计、A17 Pro芯片、专业摄影系统全面展示'
        });

        // 功能演示视频
        videos.push({
          type: 'video',
          url: 'https://media.w3.org/2010/05/sintel/trailer.mp4',
          poster: 'https://images.unsplash.com/photo-1565849904461-04a58ad377e0?w=600&h=600&fit=crop',
          duration: '3:15',
          title: '专业摄影功能演示',
          description: '4K视频拍摄、夜景模式、人像摄影实拍效果'
        });

        // 使用场景视频
        videos.push({
          type: 'video',
          url: 'https://media.w3.org/2010/05/bunny/movie.mp4',
          poster: 'https://images.unsplash.com/photo-1603791440384-56cd371ee9a7?w=600&h=600&fit=crop',
          duration: '2:45',
          title: '日常使用场景展示',
          description: '办公、娱乐、创作全场景应用演示'
        });
      }
      // 华为系列产品视频
      else if (product.name.includes('华为') || product.name.includes('Mate')) {
        videos.push({
          type: 'video',
          url: 'https://media.w3.org/2010/05/bunny/trailer.mp4',
          poster: 'https://images.unsplash.com/photo-1580910051074-3eb694886505?w=600&h=600&fit=crop',
          duration: '3:20',
          title: '华为Mate60 Pro 卫星通话技术',
          description: '突破想象的卫星通话功能演示'
        });

        videos.push({
          type: 'video',
          url: 'https://media.w3.org/2010/05/video/movie_300.mp4',
          poster: 'https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?w=600&h=600&fit=crop',
          duration: '2:55',
          title: '麒麟9000S芯片性能展示',
          description: '强劲性能、AI摄影、5G体验全面解析'
        });
      }
      // 小米系列产品视频
      else if (product.name.includes('小米') || product.name.includes('Xiaomi')) {
        videos.push({
          type: 'video',
          url: 'https://media.w3.org/2010/05/bunny/movie.mp4',
          poster: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&h=600&fit=crop',
          duration: '2:40',
          title: '小米14 Ultra 专业影像系统',
          description: '徕卡专业镜头、1英寸传感器实拍展示'
        });
      }
      // 防护服类商品视频
      else if (product.name.includes('防护服') || product.name.includes('隔离衣') || product.name.includes('防护')) {
        // 防护服产品视频 - 使用你提供的真实防护服视频
        videos.push({
          type: 'video',
          url: '/videos/protective-clothing/product-intro.mp4',
          poster: '/images/protective-clothing/main01.jpg',
          duration: '2:30',
          title: '防护服产品介绍视频',
          description: '医用级别防护服，SMS无纺布材质，专业防护展示'
        });
      }
      // 其他服装类商品视频
      else if (product.name.includes('衣') || product.name.includes('服') || product.name.includes('装')) {
        videos.push({
          type: 'video',
          url: 'https://media.w3.org/2010/05/sintel/trailer.mp4',
          poster: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=600&h=600&fit=crop',
          duration: '1:50',
          title: '服装面料质感展示',
          description: '面料材质、剪裁工艺、穿着效果全方位展示'
        });

        videos.push({
          type: 'video',
          url: 'https://media.w3.org/2010/05/bunny/trailer.mp4',
          poster: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=600&h=600&fit=crop',
          duration: '2:20',
          title: '穿搭效果演示',
          description: '多种场合穿搭搭配建议和效果展示'
        });
      }
      // 默认产品视频
      else {
        videos.push({
          type: 'video',
          url: 'https://media.w3.org/2010/05/video/movie_300.mp4',
          poster: 'https://picsum.photos/600/600?random=1',
          duration: '2:15',
          title: '产品功能介绍视频',
          description: '产品特色功能和使用方法详细介绍'
        });

        videos.push({
          type: 'video',
          url: 'https://media.w3.org/2010/05/sintel/trailer.mp4',
          poster: 'https://picsum.photos/600/600?random=2',
          duration: '3:30',
          title: '品质工艺展示',
          description: '制作工艺、品质检测、使用体验全面展示'
        });
      }
    }

    // 📊 确保所有视频时长都在5分钟以内
    return videos.filter(video => {
      const durationSeconds = this.parseDurationToSeconds(video.duration);
      const isValid = durationSeconds <= 300; // 5分钟 = 300秒

      if (!isValid) {
        console.warn(`⚠️ 视频时长超过5分钟，已过滤: ${video.title} (${video.duration})`);
      }

      return isValid;
    });
  },

  // 预览详情图片
  previewDetailImage(e) {
    const index = e.currentTarget.dataset.index || 0;
    const urls = this.data.productDetailImages.map(item => item.url);
    wx.previewImage({
      current: urls[index],
      urls: urls
    });
  },

  // 预览评论图片
  previewReviewImage(e) {
    const images = e.currentTarget.dataset.images;
    const index = e.currentTarget.dataset.index || 0;
    if (images && images.length > 0) {
      wx.previewImage({
        current: images[index],
        urls: images
      });
    }
  },

  // 客服咨询
  openServiceChat() {
    wx.showModal({
      title: '客服咨询',
      content: '客服电话：400-888-8888\n在线时间：9:00-21:00',
      showCancel: false,
      confirmText: '我知道了'
    });
  },

  onLoad(options) {
    const productId = options.id;
    const buyNow = options.buyNow === 'true';

    console.log('商品详情页加载，商品ID:', productId);

    // 从本地存储获取商品信息
    const product = wx.getStorageSync('currentProduct');

    console.log('获取到的商品信息:', product);

    if (!product) {
      console.error('商品信息不存在');
      wx.showModal({
        title: '提示',
        content: '商品信息获取失败，请重新选择商品',
        confirmText: '返回',
        showCancel: false,
        success: () => {
          wx.navigateBack();
        }
      });
      return;
    }

    // 验证商品数据完整性
    if (!product.name || !product.price) {
      console.error('商品数据不完整:', product);
      wx.showModal({
        title: '提示',
        content: '商品数据不完整，请重新选择商品',
        confirmText: '返回',
        showCancel: false,
        success: () => {
          wx.navigateBack();
        }
      });
      return;
    }

    // 获取会员配置
    const memberConfig = app.getMemberConfig();

    // 设置页面标题
    wx.setNavigationBarTitle({
      title: product.name || '商品详情'
    });

    // 初始化商品规格列表
    const specificationsList = this.formatSpecifications(product.specifications || {});

    console.log('商品详情页设置数据:', {
      productImages: product.images,
      productImage: product.image,
      productName: product.name
    });

    // 根据商品类型生成丰富的详情图文内容
    const enhancedDetailImages = this.generateProductDetailImages(product);
    const enhancedReviews = this.generateProductReviews(product);

    // 清除旧的媒体数据，强制使用新的产品数据
    console.log('🔄 清除旧媒体数据，使用最新产品数据');
    console.log('📦 产品图片数组:', product.images);

    // 初始化媒体轮播数据（支持视频和图片混合）
    const productMediaList = this.initializeProductMedia(product);
    const imageOnlyList = productMediaList.filter(item => item.type === 'image').map(item => item.url);

    console.log('🎬 生成的媒体列表:', productMediaList);
    console.log('📸 图片URL列表:', imageOnlyList);

    this.setData({
      product,
      memberConfig,
      specificationsList,
      productMedia: productMediaList, // 新的媒体轮播数据
      productImages: imageOnlyList, // 仅图片数据，用于预览
      productDetailImages: enhancedDetailImages,
      mockReviews: enhancedReviews,
      selectedColor: product.colors?.[0] || null,
      selectedSize: product.sizes?.[0] || null,
      selectedVariant: product.variants?.[0] || null,
      buyNowMode: buyNow,
      currentMediaIndex: 0,
      currentMediaType: productMediaList.length > 0 ? (productMediaList[0].type === 'video' ? '视频' : '图片') : '图片'
    }, () => {
      console.log('详情页数据设置完成，当前product:', this.data.product);
      console.log('媒体轮播数据:', this.data.productMedia);
      this.calculatePrices();
      this.updateAvailability();

      // 初始化新功能
      this.checkFirstTimePurchase();
      this.checkFavoriteStatus();
    });
  },

  // 格式化商品规格信息
  formatSpecifications(specs) {
    const specsList = [];
    const specMap = {
      brand: '品牌',
      model: '型号',
      material: '材质',
      screenSize: '屏幕尺寸',
      processor: '处理器',
      camera: '摄像头',
      battery: '电池容量',
      weight: '重量',
      filling: '填充物',
      waterproof: '防水性能',
      season: '适用季节',
      style: '风格',
      occasion: '适用场合',
      care: '保养方式',
      type: '产品类型',
      skinType: '适用肌肤',
      mainIngredient: '主要成分',
      function: '主要功效',
      origin: '产地',
      size: '尺寸',
      feature: '特色功能'
    };

    for (const [key, value] of Object.entries(specs)) {
      if (value && specMap[key]) {
        specsList.push({
          key: specMap[key],
          value: value
        });
      }
    }

    return specsList;
  },

  // 选择颜色
  selectColor(e) {
    const color = e.currentTarget.dataset.color;

    if (color.stock <= 0) {
      wx.showToast({
        title: '该颜色暂无库存',
        icon: 'none'
      });
      return;
    }

    this.setData({
      selectedColor: color
    }, () => {
      this.calculatePrices();
      this.updateAvailability();
    });
  },

  // 选择尺码/规格
  selectSize(e) {
    const size = e.currentTarget.dataset.size;

    if (size.stock <= 0) {
      wx.showToast({
        title: '该规格暂无库存',
        icon: 'none'
      });
      return;
    }

    this.setData({
      selectedSize: size
    }, () => {
      this.calculatePrices();
      this.updateAvailability();
    });
  },

  // 选择产品变体
  selectVariant(e) {
    const variant = e.currentTarget.dataset.variant;

    this.setData({
      selectedVariant: variant
    }, () => {
      this.calculatePrices();
      this.updateAvailability();
    });
  },

  // 减少数量
  decreaseQuantity() {
    if (this.data.quantity <= 1) return;

    this.setData({
      quantity: this.data.quantity - 1
    }, () => {
      this.calculatePrices();
    });
  },

  // 增加数量
  increaseQuantity() {
    if (this.data.quantity >= this.data.maxQuantity) return;

    this.setData({
      quantity: this.data.quantity + 1
    }, () => {
      this.calculatePrices();
    });
  },

  // 数量输入
  onQuantityInput(e) {
    let quantity = parseInt(e.detail.value) || 1;
    quantity = Math.max(1, Math.min(quantity, this.data.maxQuantity));

    this.setData({
      quantity
    }, () => {
      this.calculatePrices();
    });
  },

  // 计算价格
  calculatePrices() {
    const { product, selectedSize, selectedVariant, quantity, memberConfig } = this.data;

    // 基础价格 - 优先使用变体价格
    let basePrice = selectedVariant ? selectedVariant.price : product.price;

    // 规格加价（仅在未选择变体时生效）
    if (!selectedVariant && selectedSize && selectedSize.priceAdd) {
      basePrice += selectedSize.priceAdd;
    }

    // 会员价格
    const memberPrice = Math.floor(basePrice * memberConfig.discount);

    // 总价
    const totalPrice = basePrice * quantity;
    const memberTotalPrice = memberPrice * quantity;

    // 计算总库存
    const totalStock = this.calculateTotalStock();

    this.setData({
      currentPrice: basePrice,
      memberPrice,
      totalPrice,
      memberTotalPrice,
      totalStock
    });
  },

  // 计算可用库存
  calculateTotalStock() {
    const { product, selectedColor, selectedSize } = this.data;

    // 如果选择了具体颜色和尺码，返回该组合的最小库存
    if (selectedColor && selectedSize) {
      return Math.min(selectedColor.stock, selectedSize.stock);
    }

    // 如果只选择了颜色
    if (selectedColor) {
      return selectedColor.stock;
    }

    // 如果只选择了尺码
    if (selectedSize) {
      return selectedSize.stock;
    }

    // 返回商品总库存
    return product.stock || 0;
  },

  // 更新可用性状态
  updateAvailability() {
    const totalStock = this.calculateTotalStock();
    const maxQuantity = Math.min(totalStock, 99); // 限制最大购买数量

    const canAddToCart = totalStock > 0;
    const canBuyNow = totalStock > 0 && this.data.quantity <= totalStock;

    this.setData({
      maxQuantity,
      canAddToCart,
      canBuyNow,
      quantity: Math.min(this.data.quantity, maxQuantity)
    });
  },

  // 加入购物车
  addToCart() {
    if (!this.data.canAddToCart) return;

    const { product, selectedColor, selectedSize, selectedVariant, quantity, currentPrice, memberPrice } = this.data;

    // 构建购物车商品项
    const cartItem = {
      id: `${product.id}_${selectedColor?.name || 'default'}_${selectedSize?.name || 'default'}_${selectedVariant?.name || 'default'}`,
      productId: product.id,
      name: product.name,
      image: product.image,
      price: currentPrice,
      memberPrice,
      quantity,
      selectedColor,
      selectedSize,
      selectedVariant,
      specifications: product.specifications,
      addTime: Date.now()
    };

    // 获取现有购物车
    const cart = wx.getStorageSync('cartItems') || [];

    // 检查是否已存在相同商品+规格
    const existingIndex = cart.findIndex(item => item.id === cartItem.id);

    if (existingIndex > -1) {
      // 更新数量
      cart[existingIndex].quantity += quantity;
      wx.showToast({
        title: `商品数量+${quantity}`,
        icon: 'success'
      });
    } else {
      // 添加新商品
      cart.push(cartItem);
      wx.showToast({
        title: '已加入购物车',
        icon: 'success'
      });
    }

    // 保存购物车
    wx.setStorageSync('cartItems', cart);
  },

  // 立即购买 - 使用智能登录引导
  async buyNow() {
    if (!this.data.canBuyNow) return;

    console.log('🛒 开始购买商品');

    // 引入认证管理器
    const authManager = require('../../utils/authManager');

    // 使用认证管理器检查登录状态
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
            wx.reLaunch({
              url: '/pages/index/index'
            });
          }
        }
      });
      return;
    }

    // 构建订单商品
    const { product, selectedColor, selectedSize, selectedVariant, quantity, currentPrice, memberPrice, totalPrice, memberTotalPrice } = this.data;

    const orderProduct = {
      productId: product.id,
      name: product.name,
      image: product.image,
      spec: selectedVariant ? selectedVariant.name : `${selectedColor?.name || '默认颜色'} ${selectedSize?.name || '默认规格'}`,
      price: currentPrice,
      memberPrice,
      quantity,
      selectedColor,
      selectedSize,
      selectedVariant
    };

    // 创建订单
    const order = this.createOrder(orderProduct);

    wx.showModal({
      title: '确认订单',
      content: `商品: ${product.name}\n规格: ${orderProduct.spec}\n数量: ${quantity}件\n总价: ¥${order.totalAmount}`,
      confirmText: '立即支付',
      success: (res) => {
        if (res.confirm) {
          this.processPayment(order);
        }
      }
    });
  },

  // 创建订单
  createOrder(orderProduct) {
    const memberConfig = this.data.memberConfig;
    const productAmount = this.data.totalPrice;
    const memberAmount = this.data.memberTotalPrice;
    const discountAmount = productAmount - memberAmount;
    const shippingFee = productAmount >= 99 ? 0 : 10; // 满99免运费
    const totalAmount = memberAmount + shippingFee;

    return {
      id: Date.now(),
      orderNumber: `WX${Date.now()}`,
      status: 'pending_payment',
      statusText: '待付款',
      createTime: this.formatTime(Date.now()),
      products: [orderProduct],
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
              setTimeout(() => {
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
                    } else {
                      wx.navigateBack();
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

  // 图片加载成功
  onImageLoad(e) {
    const { src } = e.currentTarget.dataset;
    console.log('图片加载成功:', src);
  },

  // 图片加载失败
  onImageError(e) {
    const { src, index, type } = e.currentTarget.dataset;
    console.error('图片加载失败:', src, '类型:', type, '索引:', index);

    // 默认占位图片
    const defaultImage = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAwIiBoZWlnaHQ9IjYwMCIgdmlld0JveD0iMCAwIDYwMCA2MDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHJlY3Qgd2lkdGg9IjYwMCIgaGVpZ2h0PSI2MDAiIGZpbGw9IiNGNUY1RjUiLz48Y2lyY2xlIGN4PSIzMDAiIGN5PSIyMDAiIHI9IjUwIiBmaWxsPSIjRDlEOUQ5Ii8+PHJlY3QgeD0iMjAwIiB5PSIzNTAiIHdpZHRoPSIyMDAiIGhlaWdodD0iMTAwIiBmaWxsPSIjRDlEOUQ5IiByeD0iMTAiLz48dGV4dCB4PSIzMDAiIHk9IjUwMCIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZmlsbD0iIzk5OTk5OSIgZm9udC1zaXplPSIyNCI+5Zu+54mH5Yqg6L295aSx6LSlPC90ZXh0Pjwvc3ZnPg==';

    if (type === 'product-images' && index !== undefined) {
      // 商品轮播图错误处理
      const productImages = this.data.productImages;
      if (productImages[index]) {
        productImages[index] = defaultImage;
        this.setData({ productImages });
        console.log('已替换商品轮播图:', index);
      }
    } else if (type === 'detail-images' && index !== undefined) {
      // 详情图片错误处理
      const productDetailImages = this.data.productDetailImages;
      if (productDetailImages[index]) {
        productDetailImages[index].url = defaultImage;
        this.setData({ productDetailImages });
        console.log('已替换详情图片:', index);
      }
    } else {
      console.log('其他图片加载失败，已忽略');
    }
  },

  // 收藏功能
  toggleFavorite() {
    const isFavorited = !this.data.isFavorited;
    this.setData({ isFavorited });

    // 获取当前收藏列表
    const favorites = wx.getStorageSync('userFavorites') || [];
    const productId = this.data.product.id;

    if (isFavorited) {
      // 添加到收藏
      const favoriteItem = {
        id: productId,
        name: this.data.product.name,
        price: this.data.product.price,
        image: this.data.product.image,
        addTime: Date.now()
      };
      favorites.unshift(favoriteItem);
      wx.showToast({
        title: '已添加到收藏',
        icon: 'success'
      });
    } else {
      // 从收藏中移除
      const index = favorites.findIndex(item => item.id === productId);
      if (index > -1) {
        favorites.splice(index, 1);
      }
      wx.showToast({
        title: '已取消收藏',
        icon: 'none'
      });
    }

    // 保存收藏列表
    wx.setStorageSync('userFavorites', favorites);
  },

  // 显示分享弹窗
  showShareModal() {
    this.setData({ showShareModal: true });
  },

  // 隐藏分享弹窗
  hideShareModal() {
    this.setData({ showShareModal: false });
  },

  // 分享给微信好友
  shareToFriend() {
    wx.showShareMenu({
      withShareTicket: true,
      success: () => {
        wx.showToast({
          title: '分享成功',
          icon: 'success'
        });
        this.hideShareModal();
      },
      fail: () => {
        wx.showToast({
          title: '分享失败',
          icon: 'none'
        });
      }
    });
  },

  // 分享到朋友圈
  shareToMoments() {
    // 小程序无法直接分享到朋友圈，提示用户操作
    wx.showModal({
      title: '分享到朋友圈',
      content: '请点击右上角菜单，选择"分享到朋友圈"',
      showCancel: false,
      confirmText: '我知道了',
      success: () => {
        this.hideShareModal();
      }
    });
  },

  // 复制商品链接
  copyProductLink() {
    const productLink = `pages/product-detail/product-detail?id=${this.data.product.id}`;

    wx.setClipboardData({
      data: productLink,
      success: () => {
        wx.showToast({
          title: '链接已复制',
          icon: 'success'
        });
        this.hideShareModal();
      },
      fail: () => {
        wx.showToast({
          title: '复制失败',
          icon: 'none'
        });
      }
    });
  },

  // 检查是否首次购买
  checkFirstTimePurchase() {
    const userOrders = wx.getStorageSync('userOrders') || [];
    const userInfo = wx.getStorageSync('userInfo');

    // 如果用户已登录且没有订单记录，则视为首次购买
    const isFirstTimePurchase = userInfo && userOrders.length === 0;

    this.setData({
      isFirstTimePurchase,
      firstTimeDiscount: 20 // 首次购买优惠20元
    });

    console.log('首次购买检测:', {
      hasUser: !!userInfo,
      orderCount: userOrders.length,
      isFirstTime: isFirstTimePurchase
    });

    return isFirstTimePurchase;
  },

  // 检查商品是否已收藏
  checkFavoriteStatus() {
    const favorites = wx.getStorageSync('userFavorites') || [];
    const productId = this.data.product.id;
    const isFavorited = favorites.some(item => item.id === productId);

    this.setData({ isFavorited });

    console.log('收藏状态检查:', {
      productId,
      isFavorited,
      totalFavorites: favorites.length
    });
  },

  // 分享给好友时的回调
  onShareAppMessage() {
    return {
      title: `${this.data.product.name} - 仅售¥${this.data.currentPrice}`,
      path: `/pages/product-detail/product-detail?id=${this.data.product.id}`,
      imageUrl: this.data.product.image
    };
  },

  // 根据商品生成详情图片内容
  generateProductDetailImages(product) {
    const productName = product.name || '';
    const productId = product.id || 1;
    let detailImages = [];

    // 根据具体商品ID生成独特的详情展示图
    if (productId === 1 || productName.includes('iPhone 15 Pro')) {
      // iPhone 15 Pro 专属详情图
      detailImages = [
        {
          url: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800&h=600&fit=crop&crop=center',
          desc: `🎨 iPhone 15 Pro 钛金属设计 - 航空级钛金属机身，轻盈坚固`
        },
        {
          url: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=800&h=600&fit=crop&crop=center',
          desc: `📱 超视网膜XDR显示屏 - 6.1英寸ProMotion技术，120Hz刷新率`
        },
        {
          url: 'https://images.unsplash.com/photo-1574944985070-8f3ebc6b79d2?w=800&h=600&fit=crop&crop=center',
          desc: `📸 专业级摄影系统 - 48MP主摄+三摄系统，专业摄影体验`
        },
        {
          url: 'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=800&h=600&fit=crop&crop=center',
          desc: `⚡ A17 Pro芯片 - 3纳米制程工艺，强劲性能表现`
        },
        {
          url: 'https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?w=800&h=600&fit=crop&crop=center',
          desc: `🔋 全天候续航 - 智能电源管理，视频播放长达23小时`
        }
      ];
    } else if (productId === 2 || productName.includes('华为Mate60')) {
      // 华为Mate60 Pro 专属详情图
      detailImages = [
        {
          url: 'https://images.unsplash.com/photo-1588099768550-da7d0d52e50e?w=800&h=600&fit=crop&crop=center',
          desc: `🛰️ 卫星通话技术 - 突破想象，随时随地保持联系`
        },
        {
          url: 'https://images.unsplash.com/photo-1566479179817-61928db35f1d?w=800&h=600&fit=crop&crop=center',
          desc: `📱 6.82英寸曲面屏 - 昆仑玻璃，触感丝滑`
        },
        {
          url: 'https://images.unsplash.com/photo-1555774698-0b77e0d5fac6?w=800&h=600&fit=crop&crop=center',
          desc: `🔥 麒麟9000s芯片 - 5G技术，强劲性能`
        },
        {
          url: 'https://images.unsplash.com/photo-1580910051074-3eb694886505?w=800&h=600&fit=crop&crop=center',
          desc: `📸 超感知摄影 - 50MP超感知摄像头，夜景拍摄专家`
        },
        {
          url: 'https://images.unsplash.com/photo-1587829138995-bb9323b8b87a?w=800&h=600&fit=crop&crop=center',
          desc: `⚡ 超级快充 - 88W有线+50W无线，快速回血`
        }
      ];
    } else if (productId === 3 || productName.includes('防护服') || productName.includes('隔离衣')) {
      // 防护服专属详情图 - 使用真实淘宝详情图
      detailImages = [
        {
          url: '/images/protective-clothing/detail01.jpg',
          desc: `🏥 医用级别防护 - 符合医疗标准，专业防护级别`
        },
        {
          url: '/images/protective-clothing/detail02.jpg',
          desc: `🧪 SMS无纺布材质 - 45g/m²加厚设计，透气防护两不误`
        },
        {
          url: '/images/protective-clothing/detail03.jpg',
          desc: `🔄 反穿式设计 - 人性化穿脱方式，降低污染风险`
        },
        {
          url: '/images/protective-clothing/detail04.jpg',
          desc: `📏 120*140cm规格 - 中长款设计，全面覆盖防护`
        },
        {
          url: '/images/protective-clothing/detail05.jpg',
          desc: `🏥 适用场景广泛 - 医院、实验室、牙科诊所专用`
        },
        {
          url: 'https://images.unsplash.com/photo-1565814329452-e1efa11c5b89?w=800&h=600&fit=crop&crop=center',
          desc: `📦 多规格包装 - 单件/10件装可选，透明纸塑包装`
        }
      ];
    } else if (productId === 4 || productName.includes('Uniqlo')) {
      // Uniqlo羽绒服专属详情图
      detailImages = [
        {
          url: 'https://images.unsplash.com/photo-1544966503-7cc5ac882d5f?w=800&h=600&fit=crop&crop=center',
          desc: `🪶 90%白鸭绒填充 - 650蓬松度，轻盈保暖`
        },
        {
          url: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=800&h=600&fit=crop&crop=center',
          desc: `🧥 时尚剪裁设计 - 修身版型，展现优雅身姿`
        },
        {
          url: 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=800&h=600&fit=crop&crop=center',
          desc: `💧 防水涂层面料 - 抗泼水处理，雨雪无忧`
        },
        {
          url: 'https://images.unsplash.com/photo-1588396630904-d13a7b3da7b8?w=800&h=600&fit=crop&crop=center',
          desc: `🎒 便携收纳 - 可压缩设计，随身携带`
        },
        {
          url: 'https://images.unsplash.com/photo-1566479179817-61928db35f1d?w=800&h=600&fit=crop&crop=center',
          desc: `🌈 多色可选 - 5种经典配色，总有一款适合你`
        }
      ];
    } else if (productId === 4 || productName.includes('SK-II')) {
      // SK-II神仙水专属详情图
      detailImages = [
        {
          url: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=800&h=600&fit=crop&crop=center',
          desc: `✨ Pitera™核心成分 - 90%天然生物活性成分，肌肤焕活`
        },
        {
          url: 'https://images.unsplash.com/photo-1570194065650-d99fb4bedf0a?w=800&h=600&fit=crop&crop=center',
          desc: `💧 深层补水 - 持续8小时补水，肌肤水润透亮`
        },
        {
          url: 'https://images.unsplash.com/photo-1588396630904-d13a7b3da7b8?w=800&h=600&fit=crop&crop=center',
          desc: `🌸 温和配方 - 适合所有肌肤类型，敏感肌也能安心使用`
        },
        {
          url: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800&h=600&fit=crop&crop=center',
          desc: `🔬 日本制造工艺 - 严格品控，每一滴都是精华`
        },
        {
          url: 'https://images.unsplash.com/photo-1596755389378-c31d21fd1273?w=800&h=600&fit=crop&crop=center',
          desc: `👑 明星推荐 - 众多明星御用，美容界传奇产品`
        }
      ];
    } else if (productId === 5 || productName.includes('无印良品')) {
      // 无印良品收纳盒专属详情图
      detailImages = [
        {
          url: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&h=600&fit=crop&crop=center',
          desc: `🌳 天然橡胶木材质 - 环保材质，触感温润`
        },
        {
          url: 'https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?w=800&h=600&fit=crop&crop=center',
          desc: `📐 简约北欧设计 - 极简美学，提升空间品质`
        },
        {
          url: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=800&h=600&fit=crop&crop=center',
          desc: `📦 多功能收纳 - 灵活分隔，整理生活井井有条`
        },
        {
          url: 'https://images.unsplash.com/photo-1583947215259-38e31be8751f?w=800&h=600&fit=crop&crop=center',
          desc: `📏 多规格可选 - 小中大三种规格，满足不同需求`
        },
        {
          url: 'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=800&h=600&fit=crop&crop=center',
          desc: `♻️ 可持续理念 - 环保制造，为地球减负`
        }
      ];
    } else if (productId === 6 || productName.includes('ZARA')) {
      // ZARA修身西装专属详情图
      detailImages = [
        {
          url: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=800&h=600&fit=crop&crop=center',
          desc: `👔 商务正装设计 - 经典剪裁，彰显专业魅力`
        },
        {
          url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&h=600&fit=crop&crop=center',
          desc: `🧵 羊毛混纺面料 - 质感上乘，穿着舒适`
        },
        {
          url: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800&h=600&fit=crop&crop=center',
          desc: `✂️ 修身版型 - 量身定制般的合身效果`
        },
        {
          url: 'https://images.unsplash.com/photo-1556760544-74068565f05c?w=800&h=600&fit=crop&crop=center',
          desc: `🎩 精工细节 - 手工锁边，彰显品质工艺`
        },
        {
          url: 'https://images.unsplash.com/photo-1600091166971-7f9faad6c1e2?w=800&h=600&fit=crop&crop=center',
          desc: `🌟 四季通用 - 经典款式，商务休闲皆宜`
        }
      ];
    } else {
      // 通用产品详情 - 根据产品ID使用不同的图片组合
      const imageOffset = (productId % 10) * 5; // 根据ID选择不同的图片组合
      detailImages = [
        {
          url: `https://images.unsplash.com/photo-155622872${imageOffset}?w=800&h=600&fit=crop&crop=center`,
          desc: `🌟 ${productName} - 品质卓越，值得信赖`
        },
        {
          url: `https://images.unsplash.com/photo-158602349${imageOffset + 1}?w=800&h=600&fit=crop&crop=center`,
          desc: `✨ 产品特色 - 独特优势，超越期待`
        },
        {
          url: `https://images.unsplash.com/photo-156047235${imageOffset + 2}?w=800&h=600&fit=crop&crop=center`,
          desc: `💎 品质保证 - 严格把控，精益求精`
        },
        {
          url: `https://images.unsplash.com/photo-158394721${imageOffset + 3}?w=800&h=600&fit=crop&crop=center`,
          desc: `🔧 使用场景 - 多样应用，便捷实用`
        },
        {
          url: `https://images.unsplash.com/photo-155674204${imageOffset + 4}?w=800&h=600&fit=crop&crop=center`,
          desc: `🤝 贴心服务 - 全程保障，无忧购买`
        }
      ];
    }

    return detailImages;
  },

  // 根据商品生成评论内容
  generateProductReviews(product) {
    const productName = product.name || '';
    const baseReviews = [
      {
        id: 1,
        username: '数码***达人',
        avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face',
        rating: 5,
        date: '2024-03-15',
        content: `${productName}质量真的很棒！包装很精美，物流也很快，完全符合我的预期。`,
        images: ['https://images.unsplash.com/photo-1556228720-195a672e8a03?w=300&h=300&fit=crop&crop=center']
      },
      {
        id: 2,
        username: '品质***生活',
        avatar: 'https://picsum.photos/100/100?random=avatar1',
        rating: 5,
        date: '2024-03-12',
        content: `非常满意的一次购买，性价比很高，推荐给大家！`,
        images: []
      },
      {
        id: 3,
        username: '时尚***买手',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face',
        rating: 4,
        date: '2024-03-10',
        content: `整体还不错，颜值很高，功能也很实用，值得入手。`,
        images: ['https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=300&h=300&fit=crop&crop=center']
      }
    ];

    // 根据商品特性调整评论内容
    if (productName.includes('iPhone') || productName.includes('华为') || productName.includes('小米')) {
      baseReviews[0].content = `${productName}拍照效果太棒了！系统也很流畅，续航能力也不错，五星推荐！`;
      baseReviews[1].content = '手感很好，屏幕显示效果很棒，性能强劲，日常使用完全够用。';
      baseReviews[2].content = '外观设计很漂亮，功能齐全，就是价格有点高，但物有所值。';
    } else if (productName.includes('羽绒') || productName.includes('服装')) {
      baseReviews[0].content = `${productName}面料很舒服，保暖效果很好，版型也很不错！`;
      baseReviews[1].content = '质量很好，做工精细，穿着很舒适，值得购买。';
      baseReviews[2].content = '款式很时尚，颜色也很正，尺码很标准，满意。';
    }

    return baseReviews;
  }
});