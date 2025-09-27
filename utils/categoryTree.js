/**
 * 🌲 电商分类树形结构数据
 * 深度3级分类体系，支持无限扩展
 */

// 完整的电商分类树形数据结构
const categoryTree = {
  // 📱 数码科技分类
  digital: {
    id: 'digital',
    name: '数码科技',
    icon: '📱',
    description: '科技改变生活，智能引领未来',
    image: 'https://picsum.photos/400/300?random=100',
    sort: 1,
    children: {
      // 手机通讯
      mobile: {
        id: 'mobile',
        name: '手机通讯',
        icon: '📱',
        parentId: 'digital',
        image: 'https://picsum.photos/300/200?random=101',
        sort: 1,
        children: {
          smartphone: {
            id: 'smartphone',
            name: '智能手机',
            parentId: 'mobile',
            sort: 1,
            brands: ['苹果', '华为', '小米', '三星', 'OPPO', 'vivo', '一加'],
            priceRanges: [
              { min: 0, max: 1000, label: '1000元以下' },
              { min: 1000, max: 2000, label: '1000-2000元' },
              { min: 2000, max: 3000, label: '2000-3000元' },
              { min: 3000, max: 5000, label: '3000-5000元' },
              { min: 5000, max: 8000, label: '5000-8000元' },
              { min: 8000, max: 99999, label: '8000元以上' }
            ],
            features: ['5G', '快充', '无线充电', '大屏', '长续航', '双卡', '防水']
          },
          accessories: {
            id: 'accessories',
            name: '手机配件',
            parentId: 'mobile',
            sort: 2,
            brands: ['原装', 'Anker', '绿联', '小米', '华为'],
            categories: ['手机壳', '钢化膜', '数据线', '充电器', '无线充电器', '支架']
          }
        }
      },
      // 电脑办公
      computer: {
        id: 'computer',
        name: '电脑办公',
        icon: '💻',
        parentId: 'digital',
        image: 'https://picsum.photos/300/200?random=102',
        sort: 2,
        children: {
          laptop: {
            id: 'laptop',
            name: '笔记本电脑',
            parentId: 'computer',
            sort: 1,
            brands: ['苹果', '联想', '戴尔', '华硕', '惠普', '华为', '小米'],
            priceRanges: [
              { min: 0, max: 3000, label: '3000元以下' },
              { min: 3000, max: 5000, label: '3000-5000元' },
              { min: 5000, max: 8000, label: '5000-8000元' },
              { min: 8000, max: 12000, label: '8000-12000元' },
              { min: 12000, max: 99999, label: '12000元以上' }
            ],
            features: ['轻薄本', '游戏本', '商务本', '2合1', 'MacBook', '触屏']
          },
          desktop: {
            id: 'desktop',
            name: '台式电脑',
            parentId: 'computer',
            sort: 2,
            brands: ['联想', '戴尔', '惠普', '华硕', '宏碁'],
            categories: ['整机', '主板', 'CPU', '内存', '硬盘', '显卡', '机箱', '电源']
          }
        }
      },
      // 智能穿戴
      wearable: {
        id: 'wearable',
        name: '智能穿戴',
        icon: '⌚',
        parentId: 'digital',
        image: 'https://picsum.photos/300/200?random=103',
        sort: 3,
        children: {
          smartwatch: {
            id: 'smartwatch',
            name: '智能手表',
            parentId: 'wearable',
            sort: 1,
            brands: ['Apple Watch', '华为', '小米', '三星', 'Garmin', 'Fitbit'],
            features: ['健康监测', '运动追踪', '通话', '支付', '定位', '音乐']
          },
          earphones: {
            id: 'earphones',
            name: '蓝牙耳机',
            parentId: 'wearable',
            sort: 2,
            brands: ['AirPods', '华为', '小米', '索尼', 'Bose', 'JBL'],
            features: ['降噪', '长续航', '防水', '运动', '游戏', '通话']
          }
        }
      }
    }
  },

  // 👔 时尚服装分类
  fashion: {
    id: 'fashion',
    name: '时尚服装',
    icon: '👔',
    description: '展现个人魅力，定义时尚风格',
    image: 'https://picsum.photos/400/300?random=200',
    sort: 2,
    children: {
      // 男装
      mens: {
        id: 'mens',
        name: '男装',
        icon: '👔',
        parentId: 'fashion',
        image: 'https://picsum.photos/300/200?random=201',
        sort: 1,
        children: {
          tops: {
            id: 'mens_tops',
            name: '上装',
            parentId: 'mens',
            sort: 1,
            categories: ['T恤', '衬衫', '卫衣', '毛衣', '夹克', '西装', '外套'],
            sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'],
            colors: ['黑色', '白色', '灰色', '蓝色', '红色', '绿色', '黄色', '紫色'],
            brands: ['Uniqlo', 'ZARA', 'H&M', 'Nike', 'Adidas', 'CK', 'Tommy']
          },
          bottoms: {
            id: 'mens_bottoms',
            name: '下装',
            parentId: 'mens',
            sort: 2,
            categories: ['牛仔裤', '休闲裤', '运动裤', '西装裤', '短裤', '内裤'],
            sizes: ['28', '29', '30', '31', '32', '33', '34', '35', '36', '38', '40'],
            materials: ['棉', '涤纶', '牛仔布', '羊毛', '麻', '混纺']
          }
        }
      },
      // 女装
      womens: {
        id: 'womens',
        name: '女装',
        icon: '👗',
        parentId: 'fashion',
        image: 'https://picsum.photos/300/200?random=202',
        sort: 2,
        children: {
          dresses: {
            id: 'dresses',
            name: '连衣裙',
            parentId: 'womens',
            sort: 1,
            categories: ['长裙', '短裙', '中长裙', '碎花裙', '职业裙', '晚礼服'],
            sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
            occasions: ['日常', '职场', '约会', '聚会', '旅行', '正式场合'],
            styles: ['甜美', '优雅', '性感', '休闲', '职业', '复古', '韩风']
          },
          tops_womens: {
            id: 'tops_womens',
            name: '上装',
            parentId: 'womens',
            sort: 2,
            categories: ['T恤', '衬衫', '针织衫', '卫衣', '背心', '吊带', '外套'],
            styles: ['基础款', '印花', '纯色', '条纹', '波点', '蕾丝', '雪纺']
          }
        }
      },
      // 运动装
      sports: {
        id: 'sports',
        name: '运动装',
        icon: '🏃',
        parentId: 'fashion',
        image: 'https://picsum.photos/300/200?random=203',
        sort: 3,
        children: {
          sportswear: {
            id: 'sportswear',
            name: '运动服装',
            parentId: 'sports',
            sort: 1,
            brands: ['Nike', 'Adidas', 'Puma', 'Under Armour', 'Lululemon', 'Reebok'],
            categories: ['运动T恤', '运动裤', '运动套装', '瑜伽服', '跑步服', '篮球服'],
            functions: ['速干', '透气', '弹性', '抗菌', '防紫外线', '保暖'],
            sports: ['跑步', '健身', '瑜伽', '篮球', '足球', '网球', '游泳']
          }
        }
      }
    }
  },

  // 🏠 家居生活分类
  home: {
    id: 'home',
    name: '家居生活',
    icon: '🏠',
    description: '打造温馨舒适的家',
    image: 'https://picsum.photos/400/300?random=300',
    sort: 3,
    children: {
      // 家具
      furniture: {
        id: 'furniture',
        name: '家具',
        icon: '🛋️',
        parentId: 'home',
        image: 'https://picsum.photos/300/200?random=301',
        sort: 1,
        children: {
          living_room: {
            id: 'living_room',
            name: '客厅家具',
            parentId: 'furniture',
            sort: 1,
            categories: ['沙发', '茶几', '电视柜', '餐桌', '餐椅', '书架', '收纳柜'],
            materials: ['实木', '板材', '金属', '玻璃', '布艺', '皮质', '藤编'],
            styles: ['现代简约', '北欧', '美式', '中式', '欧式', '日式', '工业风'],
            brands: ['宜家', '全友', '林氏木业', '曲美', '红苹果', '双虎']
          },
          bedroom: {
            id: 'bedroom',
            name: '卧室家具',
            parentId: 'furniture',
            sort: 2,
            categories: ['床', '床垫', '衣柜', '床头柜', '梳妆台', '床品'],
            sizes: ['1.2米', '1.35米', '1.5米', '1.8米', '2.0米'],
            functions: ['储物', '护脊', '静音', '环保', '抗菌']
          }
        }
      },
      // 家居用品
      household: {
        id: 'household',
        name: '家居用品',
        icon: '🧹',
        parentId: 'home',
        image: 'https://picsum.photos/300/200?random=302',
        sort: 2,
        children: {
          storage: {
            id: 'storage',
            name: '收纳整理',
            parentId: 'household',
            sort: 1,
            categories: ['收纳盒', '收纳袋', '衣架', '储物柜', '置物架'],
            materials: ['塑料', '无纺布', '藤编', '金属', '木质'],
            rooms: ['客厅', '卧室', '厨房', '卫生间', '阳台', '儿童房']
          },
          cleaning: {
            id: 'cleaning',
            name: '清洁用品',
            parentId: 'household',
            sort: 2,
            categories: ['拖把', '扫帚', '垃圾桶', '清洁剂', '洗衣液', '消毒液'],
            brands: ['3M', '妙洁', '威猛先生', '蓝月亮', '立白', '超能']
          }
        }
      },
      // 厨房用品
      kitchen: {
        id: 'kitchen',
        name: '厨房用品',
        icon: '🍳',
        parentId: 'home',
        image: 'https://picsum.photos/300/200?random=303',
        sort: 3,
        children: {
          cookware: {
            id: 'cookware',
            name: '锅具餐具',
            parentId: 'kitchen',
            sort: 1,
            categories: ['炒锅', '平底锅', '汤锅', '蒸锅', '餐具套装', '刀具'],
            materials: ['不锈钢', '铸铁', '陶瓷', '不粘涂层', '碳钢'],
            brands: ['苏泊尔', '美的', '九阳', '爱仕达', '双立人', '张小泉']
          },
          appliances: {
            id: 'appliances',
            name: '厨房电器',
            parentId: 'kitchen',
            sort: 2,
            categories: ['电饭煲', '微波炉', '烤箱', '榨汁机', '咖啡机', '豆浆机'],
            functions: ['智能控制', '预约功能', '多功能', '节能', '易清洁']
          }
        }
      }
    }
  },

  // 💄 美妆护肤分类
  beauty: {
    id: 'beauty',
    name: '美妆护肤',
    icon: '💄',
    description: '美丽每一天，自信每一刻',
    image: 'https://picsum.photos/400/300?random=400',
    sort: 4,
    children: {
      // 护肤
      skincare: {
        id: 'skincare',
        name: '护肤',
        icon: '🧴',
        parentId: 'beauty',
        image: 'https://picsum.photos/300/200?random=401',
        sort: 1,
        children: {
          facial: {
            id: 'facial',
            name: '面部护理',
            parentId: 'skincare',
            sort: 1,
            categories: ['洁面', '爽肤水', '精华', '面霜', '防晒', '面膜'],
            skinTypes: ['油性', '干性', '混合性', '敏感性', '中性'],
            concerns: ['保湿', '美白', '抗衰', '祛痘', '控油', '修复', '紧致'],
            brands: ['SK-II', '兰蔻', '雅诗兰黛', '海蓝之谜', '资生堂', '欧莱雅'],
            ageGroups: ['18-25岁', '26-35岁', '36-45岁', '45岁以上']
          },
          body: {
            id: 'body',
            name: '身体护理',
            parentId: 'skincare',
            sort: 2,
            categories: ['沐浴露', '身体乳', '护手霜', '唇膏', '防晒'],
            functions: ['保湿', '美白', '去角质', '紧致', '香氛']
          }
        }
      },
      // 彩妆
      makeup: {
        id: 'makeup',
        name: '彩妆',
        icon: '💄',
        parentId: 'beauty',
        image: 'https://picsum.photos/300/200?random=402',
        sort: 2,
        children: {
          base: {
            id: 'base',
            name: '底妆',
            parentId: 'makeup',
            sort: 1,
            categories: ['粉底液', '遮瑕', '散粉', '气垫', 'BB霜', 'CC霜'],
            shades: ['象牙白', '自然色', '小麦色', '健康色'],
            finishes: ['哑光', '自然', '光泽', '丝绒'],
            brands: ['MAC', 'YSL', 'Dior', 'Chanel', '阿玛尼', 'Tom Ford']
          },
          color: {
            id: 'color',
            name: '彩妆',
            parentId: 'makeup',
            sort: 2,
            categories: ['口红', '眼影', '腮红', '眉笔', '睫毛膏', '眼线'],
            occasions: ['日常', '职场', '约会', '派对', '婚礼', '舞台']
          }
        }
      },
      // 个护健康
      personal_care: {
        id: 'personal_care',
        name: '个护健康',
        icon: '🦷',
        parentId: 'beauty',
        image: 'https://picsum.photos/300/200?random=403',
        sort: 3,
        children: {
          oral_care: {
            id: 'oral_care',
            name: '口腔护理',
            parentId: 'personal_care',
            sort: 1,
            categories: ['牙刷', '牙膏', '漱口水', '电动牙刷', '牙线'],
            brands: ['飞利浦', '欧乐B', '舒客', '云南白药', '佳洁士', '高露洁']
          },
          hair_care: {
            id: 'hair_care',
            name: '头发护理',
            parentId: 'personal_care',
            sort: 2,
            categories: ['洗发水', '护发素', '发膜', '造型产品', '染发', '育发'],
            hairTypes: ['油性', '干性', '受损', '细软', '粗硬', '卷发', '直发']
          }
        }
      }
    }
  }
};

/**
 * 分类工具类
 */
class CategoryUtils {
  /**
   * 获取完整分类路径
   * @param {string} categoryId - 分类ID
   * @returns {Array} 分类路径数组
   */
  static getCategoryPath(categoryId) {
    const path = [];
    let currentCategory = this.findCategoryById(categoryId);

    while (currentCategory) {
      path.unshift(currentCategory);
      if (currentCategory.parentId) {
        currentCategory = this.findCategoryById(currentCategory.parentId);
      } else {
        break;
      }
    }

    return path;
  }

  /**
   * 根据ID查找分类
   * @param {string} categoryId - 分类ID
   * @returns {Object|null} 分类对象
   */
  static findCategoryById(categoryId) {
    function searchInTree(node) {
      if (node.id === categoryId) {
        return node;
      }

      if (node.children) {
        for (const childKey in node.children) {
          const result = searchInTree(node.children[childKey]);
          if (result) return result;
        }
      }

      return null;
    }

    for (const rootKey in categoryTree) {
      const result = searchInTree(categoryTree[rootKey]);
      if (result) return result;
    }

    return null;
  }

  /**
   * 获取分类的所有子分类
   * @param {string} categoryId - 父分类ID
   * @returns {Array} 子分类数组
   */
  static getSubCategories(categoryId) {
    const category = this.findCategoryById(categoryId);
    if (!category || !category.children) return [];

    return Object.values(category.children).sort((a, b) => (a.sort || 0) - (b.sort || 0));
  }

  /**
   * 获取分类层级
   * @param {string} categoryId - 分类ID
   * @returns {number} 层级深度
   */
  static getCategoryLevel(categoryId) {
    const path = this.getCategoryPath(categoryId);
    return path.length;
  }

  /**
   * 获取同级分类
   * @param {string} categoryId - 分类ID
   * @returns {Array} 同级分类数组
   */
  static getSiblingCategories(categoryId) {
    const category = this.findCategoryById(categoryId);
    if (!category) return [];

    if (!category.parentId) {
      // 根分类
      return Object.values(categoryTree).sort((a, b) => (a.sort || 0) - (b.sort || 0));
    } else {
      // 子分类
      return this.getSubCategories(category.parentId);
    }
  }

  /**
   * 搜索分类
   * @param {string} keyword - 搜索关键词
   * @returns {Array} 匹配的分类数组
   */
  static searchCategories(keyword) {
    const results = [];

    function searchInTree(node) {
      if (node.name && node.name.includes(keyword)) {
        results.push(node);
      }

      if (node.children) {
        for (const childKey in node.children) {
          searchInTree(node.children[childKey]);
        }
      }
    }

    for (const rootKey in categoryTree) {
      searchInTree(categoryTree[rootKey]);
    }

    return results;
  }

  /**
   * 获取热门分类
   * @param {number} limit - 返回数量限制
   * @returns {Array} 热门分类数组
   */
  static getPopularCategories(limit = 10) {
    // 这里可以基于商品销量、用户访问量等数据来确定热门分类
    // 目前返回预设的热门分类
    const popularCategoryIds = [
      'smartphone', 'laptop', 'smartwatch', 'mens_tops', 'dresses',
      'sportswear', 'living_room', 'storage', 'facial', 'base'
    ];

    return popularCategoryIds
      .slice(0, limit)
      .map(id => this.findCategoryById(id))
      .filter(Boolean);
  }
}

// 添加获取分类树的便捷方法
CategoryUtils.getCategoryTree = function() {
  return Object.values(categoryTree).sort((a, b) => (a.sort || 0) - (b.sort || 0));
};

// CommonJS 导出
module.exports = {
  categoryTree,
  CategoryUtils
};