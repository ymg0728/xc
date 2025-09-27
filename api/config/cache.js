// 🔄 缓存配置
module.exports = {
  // 缓存键名配置
  CacheKeys: {
    // 用户相关缓存
    USER_INFO: (userId) => `user:info:${userId}`,
    USER_PROFILE: (userId) => `user:profile:${userId}`,
    USER_ADDRESSES: (userId) => `user:addresses:${userId}`,
    USER_FAVORITES: (userId) => `user:favorites:${userId}`,
    USER_BANK_CARDS: (userId) => `user:bank_cards:${userId}`,
    USER_COUPONS: (userId) => `user:coupons:${userId}`,
    USER_BALANCE: (userId) => `user:balance:${userId}`,

    // 购物车相关缓存
    USER_CART: (userId) => `cart:${userId}`,
    CART_CALCULATION: (userId, params) => `cart:calculation:${userId}:${JSON.stringify(params)}`,

    // 订单相关缓存
    USER_ORDERS: (userId, params = {}) => `orders:${userId}:${JSON.stringify(params)}`,
    ORDER_DETAIL: (orderId) => `order:detail:${orderId}`,
    USER_ORDER_STATS: (userId, timeRange) => `order:stats:${userId}:${timeRange}`,

    // 商品相关缓存
    PRODUCT_LIST: (params = {}) => `products:list:${JSON.stringify(params)}`,
    PRODUCT_DETAIL: (productId) => `product:detail:${productId}`,
    PRODUCT_HOT: () => `products:hot`,
    PRODUCT_CATEGORIES: () => `products:categories`,

    // 系统配置缓存
    SYSTEM_CONFIGS: () => `system:configs`,
    UI_TEXTS: () => `system:ui_texts`,
    CATEGORIES: () => `system:categories`,

    // 支付相关缓存
    PAYMENT_STATUS: (paymentId) => `payment:status:${paymentId}`,
    RECHARGE_PACKAGES: () => `recharge:packages`,

    // 会话相关缓存
    USER_SESSION: (userId) => `session:${userId}`,
    WX_SESSION: (sessionKey) => `wx:session:${sessionKey}`,

    // 优惠券相关缓存
    USER_COUPONS: (userId) => `coupons:user:${userId}`,
    AVAILABLE_COUPONS: (userId, filters) => `coupons:available:${userId || 'guest'}:${JSON.stringify(filters)}`,
    COUPON_STATS: (userId) => `coupons:stats:${userId}`,

    // 余额相关缓存
    BALANCE_TRANSACTIONS: (userId, params) => `balance:transactions:${userId}:${JSON.stringify(params)}`,
    RECHARGE_RECORDS: (userId, params) => `recharge:records:${userId}:${JSON.stringify(params)}`,
    WITHDRAWAL_RECORDS: (userId, params) => `withdrawal:records:${userId}:${JSON.stringify(params)}`,
    BALANCE_STATS: (userId, timeRange) => `balance:stats:${userId}:${timeRange}`
  },

  // 缓存过期时间配置（秒）
  CacheExpiry: {
    // 短期缓存（5分钟）
    SHORT: 5 * 60,

    // 中期缓存（30分钟）
    MEDIUM: 30 * 60,

    // 长期缓存（2小时）
    LONG: 2 * 60 * 60,

    // 超长期缓存（1天）
    VERY_LONG: 24 * 60 * 60,

    // 具体业务缓存时间
    USER_INFO: 30 * 60,           // 用户信息 - 30分钟
    USER_PROFILE: 60 * 60,        // 用户资料 - 1小时
    USER_ADDRESSES: 60 * 60,      // 用户地址 - 1小时
    USER_FAVORITES: 30 * 60,      // 用户收藏 - 30分钟
    USER_CART: 10 * 60,           // 购物车 - 10分钟
    CART_CALCULATION: 5 * 60,     // 购物车计算 - 5分钟

    ORDER_LIST: 15 * 60,          // 订单列表 - 15分钟
    ORDER_DETAIL: 30 * 60,        // 订单详情 - 30分钟
    ORDER_STATS: 60 * 60,         // 订单统计 - 1小时

    PRODUCT_LIST: 15 * 60,        // 商品列表 - 15分钟
    PRODUCT_DETAIL: 30 * 60,      // 商品详情 - 30分钟
    PRODUCT_HOT: 60 * 60,         // 热门商品 - 1小时

    SYSTEM_CONFIG: 60 * 60,       // 系统配置 - 1小时
    UI_TEXTS: 2 * 60 * 60,        // UI文本 - 2小时
    CATEGORIES: 2 * 60 * 60,      // 分类列表 - 2小时

    PAYMENT_STATUS: 2 * 60,       // 支付状态 - 2分钟
    RECHARGE_PACKAGES: 24 * 60 * 60, // 充值套餐 - 1天

    USER_SESSION: 7 * 24 * 60 * 60,  // 用户会话 - 7天
    WX_SESSION: 7 * 24 * 60 * 60,    // 微信会话 - 7天

    USER_COUPONS: 15 * 60,           // 用户优惠券 - 15分钟
    AVAILABLE_COUPONS: 10 * 60,      // 可领取优惠券 - 10分钟
    COUPON_STATS: 30 * 60,           // 优惠券统计 - 30分钟

    USER_BALANCE: 5 * 60,            // 用户余额 - 5分钟
    BALANCE_TRANSACTIONS: 10 * 60,   // 余额交易记录 - 10分钟
    RECHARGE_RECORDS: 15 * 60,       // 充值记录 - 15分钟
    WITHDRAWAL_RECORDS: 15 * 60,     // 提现记录 - 15分钟
    BALANCE_STATS: 30 * 60,          // 余额统计 - 30分钟

    USER_BANK_CARDS: 60 * 60,        // 用户银行卡 - 1小时
    SUPPORTED_BANKS: 24 * 60 * 60,   // 支持银行列表 - 1天

    // 评价相关缓存
    PRODUCT_REVIEWS: 15 * 60,        // 商品评价列表 - 15分钟
    USER_REVIEWS: 10 * 60,           // 用户评价列表 - 10分钟
    PRODUCT_RATING_STATS: 30 * 60,   // 商品评分统计 - 30分钟
    REVIEW_DETAIL: 20 * 60           // 评价详情 - 20分钟
  },

  // 缓存标签配置（用于批量清理）
  CacheTags: {
    USER: 'user',
    PRODUCT: 'product',
    ORDER: 'order',
    CART: 'cart',
    PAYMENT: 'payment',
    SYSTEM: 'system',
    BALANCE: 'balance',
    COUPON: 'coupon',
    REVIEW: 'review'
  }
};