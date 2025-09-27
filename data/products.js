// 真实产品数据配置文件
// 这里存放你的所有真实产品信息

const REAL_PRODUCTS = {
  // 防护服产品 - 你的真实产品
  protectiveClothing: {
    id: 3,
    name: "加厚防护服一次性隔离衣反穿式无纺布中长款牙科工作实验服探视服",
    description: "反穿式设计 · SMS无纺布材质 · 医用级别防护",
    price: 15,
    memberPrice: 12,
    originalPrice: 20,
    category: 'medical',
    tags: ['医用防护', 'SMS材质', '一次性', '反穿式'],
    isHot: true,
    isNew: false,
    hasVideo: true,
    videoCount: 1,

    // 你的真实图片
    image: '/images/protective-clothing/main01.jpg',
    images: [
      '/images/protective-clothing/main01.jpg',  // 主图02 - 针织螺纹袖口
      '/images/protective-clothing/main02.jpg',  // 主图03 - 一次性防护隔离衣
      '/images/protective-clothing/main03.jpg',  // 主图04 - 系带设计
      '/images/protective-clothing/main04.jpg',  // 主图05 - 加厚无纺布
      '/images/protective-clothing/main05.jpg'   // 主图06 - 防护性好
    ],

    // 详情图片
    detailImages: [
      '/images/protective-clothing/detail01.jpg',
      '/images/protective-clothing/detail02.jpg',
      '/images/protective-clothing/detail03.jpg',
      '/images/protective-clothing/detail04.jpg',
      '/images/protective-clothing/detail05.jpg'
    ],

    // 你的真实视频
    video: {
      url: '/videos/protective-clothing/product-intro.mp4',
      poster: '/images/protective-clothing/main01.jpg',
      duration: '2:30',
      title: '防护服产品介绍视频',
      description: '医用级别防护服，SMS无纺布材质，专业防护展示'
    },

    stock: 9999,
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
      certification: 'CE认证',
      package: '独立包装',
      usage: '医院、实验室、探视等'
    },

    // 真实产品特色
    features: [
      {
        title: 'SMS无纺布材质',
        description: '三层结构，防渗透性强，透气舒适',
        icon: '🛡️'
      },
      {
        title: '反穿式设计',
        description: '开口在背部，穿脱方便，避免二次污染',
        icon: '🔄'
      },
      {
        title: '医用级别防护',
        description: 'CE认证，符合医用防护标准',
        icon: '⭐'
      },
      {
        title: '中长款设计',
        description: '覆盖范围更大，防护更全面',
        icon: '📏'
      }
    ],

    // 适用场景
    scenarios: [
      { name: '医院护理', icon: '🏥' },
      { name: '实验室工作', icon: '🧪' },
      { name: '患者探视', icon: '👨‍⚕️' },
      { name: '清洁作业', icon: '🧽' }
    ]
  }
};

// 虚拟产品数据 - 仅用于开发测试
const DEMO_PRODUCTS = [
  {
    id: 1,
    name: "iPhone 15 Pro 1TB 钛金属",
    description: "钛金属设计 · A17 Pro芯片 · 专业摄影系统",
    price: 9999,
    memberPrice: 9499,
    originalPrice: 10999,
    category: 'digital',
    tags: ['新品', '5G', '钛金属', 'A17 Pro'],
    isHot: true,
    isNew: true,
    hasVideo: true,
    videoCount: 3,
    image: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=400&h=400&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=400&h=400&fit=crop',
      'https://images.unsplash.com/photo-1603791440384-56cd371ee9a7?w=400&h=400&fit=crop',
      'https://images.unsplash.com/photo-1565849904461-04a58ad377e0?w=400&h=400&fit=crop'
    ],
    stock: 50,
    colors: [
      { name: '原色钛金属', code: '#E8E8E8', stock: 20 },
      { name: '蓝色钛金属', code: '#4A90E2', stock: 15 },
      { name: '白色钛金属', code: '#FFFFFF', stock: 15 }
    ],
    sizes: [
      { name: '128GB', stock: 25, priceAdd: 0 },
      { name: '256GB', stock: 15, priceAdd: 800 },
      { name: '512GB', stock: 10, priceAdd: 2200 }
    ]
  },
  {
    id: 2,
    name: "华为Mate 60 Pro 12GB+512GB",
    description: "卫星通话 · 麒麟9000S · 突破想象",
    price: 6999,
    memberPrice: 6699,
    originalPrice: 7999,
    category: 'digital',
    tags: ['卫星通话', '国产芯片', '摄影旗舰', '5G'],
    isHot: true,
    isNew: false,
    hasVideo: true,
    videoCount: 2,
    image: 'https://images.unsplash.com/photo-1580910051074-3eb694886505?w=400&h=400&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1580910051074-3eb694886505?w=400&h=400&fit=crop',
      'https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?w=400&h=400&fit=crop',
      'https://images.unsplash.com/photo-1556656793-08538906a9f8?w=400&h=400&fit=crop',
      'https://images.unsplash.com/photo-1534536281715-e28d76689b4d?w=400&h=400&fit=crop'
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
    ]
  }
];

// 数据管理类
class ProductDataManager {
  constructor() {
    this.isProduction = false; // 设置为true时使用真实数据
  }

  // 获取所有产品
  getAllProducts() {
    if (this.isProduction) {
      return [REAL_PRODUCTS.protectiveClothing];
    } else {
      return [...DEMO_PRODUCTS, REAL_PRODUCTS.protectiveClothing];
    }
  }

  // 获取产品详情
  getProductById(id) {
    const allProducts = this.getAllProducts();
    return allProducts.find(product => product.id === parseInt(id));
  }

  // 获取真实产品
  getRealProducts() {
    return Object.values(REAL_PRODUCTS);
  }

  // 切换到生产模式
  switchToProduction() {
    this.isProduction = true;
  }

  // 切换到开发模式
  switchToDevelopment() {
    this.isProduction = false;
  }
}

// 导出
module.exports = {
  ProductDataManager,
  REAL_PRODUCTS,
  DEMO_PRODUCTS
};