// 📦 产品控制器 - 基于前台ProductDataManager和产品详情页需求
const Product = require('../models/Product');
const { AppError, catchAsync } = require('../middleware/errorHandler');
const { cache, CacheKeys, CacheExpiry } = require('../utils/redis');
const logger = require('../utils/logger');

class ProductController {
  /**
   * 📋 获取产品列表 - 对应前台首页 loadProducts()
   * 前台调用: GET /api/products?page=1&pageSize=6&category=medical
   * 前台需求: 分页、分类筛选、会员价格显示
   */
  getProducts = catchAsync(async (req, res) => {
    const {
      page = 1,
      pageSize = 20,
      category,
      keyword,
      sort = '-createdAt',
      isFeatured,
      isHot
    } = req.query;

    // 构建查询条件
    const query = {
      status: 'active',
      isActive: true
    };

    // 分类筛选 (对应前台categories)
    if (category) {
      query.category = category;
    }

    // 关键词搜索
    if (keyword) {
      query.$or = [
        { name: { $regex: keyword, $options: 'i' } },
        { description: { $regex: keyword, $options: 'i' } },
        { tags: { $in: [new RegExp(keyword, 'i')] } }
      ];
    }

    // 推荐商品筛选
    if (isFeatured === 'true') {
      query.isFeatured = true;
    }

    // 热门商品筛选 (基于销量)
    if (isHot === 'true') {
      query.sales = { $gte: 100 }; // 销量大于100为热门
    }

    // 缓存键 (基于查询参数)
    const cacheKey = `products:${JSON.stringify({ page, pageSize, category, keyword, sort, isFeatured, isHot })}`;

    // 先从缓存获取
    let result = await cache.get(cacheKey);

    if (!result) {
      // 从数据库查询
      const products = await Product.find(query)
        .select('name price memberPrice originalPrice category tags images video stock sales views averageRating isFeatured')
        .sort(sort)
        .skip((page - 1) * pageSize)
        .limit(parseInt(pageSize))
        .lean();

      // 获取总数
      const total = await Product.countDocuments(query);

      // 处理产品数据，添加前台需要的字段
      const processedProducts = products.map(product => ({
        id: product._id,
        name: product.name,
        description: product.description || '',
        price: product.price,
        memberPrice: product.memberPrice || product.price * 0.95,
        originalPrice: product.originalPrice || product.price,
        category: product.category,
        tags: product.tags || [],

        // 图片处理 (对应前台images数组)
        image: product.images && product.images.length > 0
          ? product.images.find(img => img.isPrimary)?.url || product.images[0].url
          : '',
        images: product.images?.map(img => img.url) || [],

        // 视频信息 (对应前台video对象)
        hasVideo: !!(product.videos && product.videos.length > 0),
        video: product.videos && product.videos.length > 0 ? {
          url: product.videos[0].url,
          poster: product.videos[0].poster,
          title: product.videos[0].title,
          duration: product.videos[0].duration
        } : null,

        // 状态信息
        stock: product.stock,
        sales: product.sales,
        views: product.views,
        averageRating: product.averageRating,
        isFeatured: product.isFeatured,
        isHot: product.sales >= 100, // 基于销量判断热门
        isNew: new Date(product.createdAt) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7天内为新品

        // 前台显示用的额外字段
        discountPercentage: product.originalPrice && product.price < product.originalPrice
          ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
          : 0,
        isInStock: product.stock > 0
      }));

      result = {
        products: processedProducts,
        pagination: {
          current: parseInt(page),
          pageSize: parseInt(pageSize),
          total: Math.ceil(total / pageSize),
          totalItems: total,
          hasMore: page * pageSize < total
        }
      };

      // 缓存结果
      await cache.set(cacheKey, result, CacheExpiry.PRODUCT_LIST);
    }

    res.success(result, '获取产品列表成功');
  });

  /**
   * 📱 获取产品详情 - 对应前台 product-detail 页面
   * 前台调用: GET /api/products/:id
   * 前台需求: 完整产品信息、规格选择、库存、价格计算
   */
  getProductDetail = catchAsync(async (req, res) => {
    const { id } = req.params;
    const userId = req.user?.userId; // 可选用户ID

    // 先从缓存获取
    let product = await cache.get(CacheKeys.PRODUCT_INFO(id));

    if (!product) {
      product = await Product.findById(id)
        .populate('relatedProducts', 'name price memberPrice images')
        .lean();

      if (!product) {
        throw new AppError('产品不存在', 404, 'PRODUCT_NOT_FOUND');
      }

      if (product.status !== 'active' || !product.isActive) {
        throw new AppError('产品已下架', 404, 'PRODUCT_INACTIVE');
      }

      // 缓存产品信息
      await cache.set(CacheKeys.PRODUCT_INFO(id), product, CacheExpiry.PRODUCT_INFO);
    }

    // 异步增加浏览次数 (不影响响应速度)
    setImmediate(async () => {
      try {
        await Product.findByIdAndUpdate(id, { $inc: { views: 1 } });
        // 清除缓存，下次获取新数据
        await cache.del(CacheKeys.PRODUCT_INFO(id));
      } catch (error) {
        logger.error('更新产品浏览次数失败:', error);
      }
    });

    // 处理产品数据，匹配前台数据结构
    const processedProduct = {
      id: product._id,
      name: product.name,
      description: product.description,
      price: product.price,
      memberPrice: product.memberPrice || product.price * 0.95,
      originalPrice: product.originalPrice || product.price,
      category: product.category,
      tags: product.tags || [],

      // 图片数据 (对应前台images数组)
      image: product.images && product.images.length > 0
        ? product.images.find(img => img.isPrimary)?.url || product.images[0].url
        : '',
      images: product.images?.map(img => ({
        type: 'image',
        url: img.url,
        title: img.alt || '产品图片'
      })) || [],

      // 详情图片 (对应前台detailImages)
      detailImages: product.detailImages?.map(img => img.url) || [],

      // 视频数据 (对应前台video对象和productMedia)
      hasVideo: !!(product.videos && product.videos.length > 0),
      video: product.videos && product.videos.length > 0 ? {
        url: product.videos[0].url,
        poster: product.videos[0].poster,
        title: product.videos[0].title || '产品介绍视频',
        duration: product.videos[0].duration || '0:00'
      } : null,

      // 规格选择 (对应前台 colors, sizes)
      colors: product.variants?.find(v => v.name === '颜色')?.options?.map(option => ({
        name: option,
        code: this.getColorCode(option),
        stock: 9999 // 简化处理，实际应从SKU获取
      })) || [
        { name: 'SMS蓝色45克', code: '#4A90E2', stock: product.stock },
        { name: 'SMS白色45克', code: '#FFFFFF', stock: product.stock }
      ],

      sizes: product.variants?.find(v => v.name === '尺寸')?.options?.map(option => ({
        name: option,
        stock: product.stock, // 简化处理
        priceAdd: this.getSizePriceAdd(option)
      })) || [
        { name: 'S码', stock: product.stock, priceAdd: 0 },
        { name: 'M码', stock: product.stock, priceAdd: 0 },
        { name: 'L码', stock: product.stock, priceAdd: 0 },
        { name: 'XL码', stock: product.stock, priceAdd: 2 },
        { name: 'XXL码', stock: product.stock, priceAdd: 5 }
      ],

      // 规格参数 (对应前台specifications)
      specifications: product.specifications || {},

      // 产品特色 (对应前台features)
      features: this.getProductFeatures(product),

      // 适用场景 (对应前台scenarios)
      scenarios: this.getProductScenarios(product),

      // 库存和销售信息
      stock: product.stock,
      totalStock: product.stock,
      sales: product.sales,
      views: product.views + 1, // 包含本次浏览
      averageRating: product.averageRating,
      reviews: product.reviews,

      // 状态信息
      isInStock: product.stock > 0,
      isLowStock: product.stock <= product.lowStockThreshold,
      canAddToCart: product.stock > 0,
      canBuyNow: product.stock > 0,
      isFeatured: product.isFeatured,
      isHot: product.sales >= 100,

      // 价格相关
      discountPercentage: product.originalPrice && product.price < product.originalPrice
        ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
        : 0,

      // 关联产品
      relatedProducts: product.relatedProducts?.map(related => ({
        id: related._id,
        name: related.name,
        price: related.price,
        memberPrice: related.memberPrice,
        image: related.images?.[0]?.url || ''
      })) || []
    };

    res.success(processedProduct, '获取产品详情成功');
  });

  /**
   * 🔥 获取热门产品 - 对应前台首页热门推荐
   * 前台调用: GET /api/products/hot?limit=6
   */
  getHotProducts = catchAsync(async (req, res) => {
    const { limit = 10 } = req.query;

    // 先从缓存获取
    let hotProducts = await cache.get(CacheKeys.HOT_PRODUCTS);

    if (!hotProducts) {
      hotProducts = await Product.find({
        status: 'active',
        isActive: true
      })
      .select('name price memberPrice images sales views')
      .sort({ sales: -1, views: -1 })
      .limit(parseInt(limit))
      .lean();

      // 处理数据格式
      hotProducts = hotProducts.map(product => ({
        id: product._id,
        name: product.name,
        price: product.price,
        memberPrice: product.memberPrice || product.price * 0.95,
        image: product.images?.[0]?.url || '',
        sales: product.sales,
        views: product.views
      }));

      // 缓存热门产品
      await cache.set(CacheKeys.HOT_PRODUCTS, hotProducts, CacheExpiry.HOT_PRODUCTS);
    }

    res.success(hotProducts, '获取热门产品成功');
  });

  /**
   * 🏷️ 获取产品分类 - 对应前台 categories
   * 前台调用: GET /api/products/categories
   */
  getCategories = catchAsync(async (req, res) => {
    // 先从缓存获取
    let categories = await cache.get(CacheKeys.PRODUCT_CATEGORIES);

    if (!categories) {
      // 从产品表聚合获取所有分类
      const categoryData = await Product.aggregate([
        { $match: { status: 'active', isActive: true } },
        {
          $group: {
            _id: '$category',
            count: { $sum: 1 },
            name: { $first: '$category' }
          }
        }
      ]);

      // 处理分类数据，匹配前台格式
      categories = categoryData.map(cat => ({
        key: cat._id,
        name: this.getCategoryDisplayName(cat._id),
        icon: this.getCategoryIcon(cat._id),
        count: cat.count
      }));

      // 添加默认分类 (如果数据库中没有)
      if (categories.length === 0) {
        categories = [
          { key: 'medical', name: '医用防护', icon: '🏥', count: 0 },
          { key: 'digital', name: '数码', icon: '📱', count: 0 },
          { key: 'fashion', name: '服装', icon: '👔', count: 0 },
          { key: 'home', name: '家居', icon: '🏠', count: 0 }
        ];
      }

      // 缓存分类数据
      await cache.set(CacheKeys.PRODUCT_CATEGORIES, categories, CacheExpiry.PRODUCT_LIST);
    }

    res.success(categories, '获取产品分类成功');
  });

  /**
   * 🔍 产品搜索 - 对应前台搜索页面
   * 前台调用: GET /api/products/search?q=防护服&page=1
   */
  searchProducts = catchAsync(async (req, res) => {
    const { q: keyword, page = 1, pageSize = 20, category, priceMin, priceMax } = req.query;

    if (!keyword) {
      throw new AppError('搜索关键词不能为空', 400, 'EMPTY_KEYWORD');
    }

    // 构建搜索查询
    const query = {
      $text: { $search: keyword },
      status: 'active',
      isActive: true
    };

    // 分类筛选
    if (category) {
      query.category = category;
    }

    // 价格范围筛选
    if (priceMin || priceMax) {
      query.price = {};
      if (priceMin) query.price.$gte = parseFloat(priceMin);
      if (priceMax) query.price.$lte = parseFloat(priceMax);
    }

    const products = await Product.find(query)
      .select('name price memberPrice images category sales views averageRating')
      .sort({ score: { $meta: 'textScore' }, sales: -1 })
      .skip((page - 1) * pageSize)
      .limit(parseInt(pageSize))
      .lean();

    const total = await Product.countDocuments(query);

    // 处理搜索结果
    const processedProducts = products.map(product => ({
      id: product._id,
      name: product.name,
      price: product.price,
      memberPrice: product.memberPrice || product.price * 0.95,
      image: product.images?.[0]?.url || '',
      category: product.category,
      sales: product.sales,
      views: product.views,
      averageRating: product.averageRating
    }));

    res.success({
      products: processedProducts,
      pagination: {
        current: parseInt(page),
        pageSize: parseInt(pageSize),
        total: Math.ceil(total / pageSize),
        totalItems: total
      },
      keyword
    }, '搜索完成');
  });

  // 辅助方法
  getColorCode = (colorName) => {
    const colorMap = {
      'SMS蓝色45克': '#4A90E2',
      'SMS白色45克': '#FFFFFF',
      '蓝色': '#4A90E2',
      '白色': '#FFFFFF',
      '红色': '#FF0000',
      '绿色': '#00FF00',
      '黑色': '#000000'
    };
    return colorMap[colorName] || '#999999';
  };

  getSizePriceAdd = (sizeName) => {
    const sizeMap = {
      'S码': 0, 'M码': 0, 'L码': 0,
      'XL码': 2, 'XXL码': 5, 'XXXL码': 8
    };
    return sizeMap[sizeName] || 0;
  };

  getProductFeatures = (product) => {
    // 基于product.category返回对应的特色功能
    if (product.category === 'medical') {
      return [
        { title: 'SMS无纺布材质', description: '三层结构，防渗透性强，透气舒适', icon: '🛡️' },
        { title: '反穿式设计', description: '开口在背部，穿脱方便，避免二次污染', icon: '🔄' },
        { title: '医用级别防护', description: 'CE认证，符合医用防护标准', icon: '⭐' },
        { title: '中长款设计', description: '覆盖范围更大，防护更全面', icon: '📏' }
      ];
    }
    return [];
  };

  getProductScenarios = (product) => {
    if (product.category === 'medical') {
      return [
        { name: '医院护理', icon: '🏥' },
        { name: '实验室工作', icon: '🧪' },
        { name: '患者探视', icon: '👨‍⚕️' },
        { name: '清洁作业', icon: '🧽' }
      ];
    }
    return [];
  };

  getCategoryDisplayName = (categoryKey) => {
    const nameMap = {
      'medical': '医用防护',
      'digital': '数码产品',
      'fashion': '时尚服饰',
      'home': '家居用品'
    };
    return nameMap[categoryKey] || categoryKey;
  };

  getCategoryIcon = (categoryKey) => {
    const iconMap = {
      'medical': '🏥',
      'digital': '📱',
      'fashion': '👔',
      'home': '🏠'
    };
    return iconMap[categoryKey] || '📦';
  };
}

module.exports = new ProductController();