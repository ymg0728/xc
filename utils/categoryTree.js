/**
 * 🌲 防护用品分类树形结构数据
 * 深度3级分类体系，专业防护用品
 */

// 完整的防护用品分类树形数据结构
const categoryTree = {
  // 🦺 防护服分类
  protective: {
    id: 'protective',
    name: '防护服',
    icon: '🦺',
    description: '专业防护服装，全面保护安全',
    image: 'https://picsum.photos/400/300?random=100',
    sort: 1,
    children: {
      // SMS防护服
      sms_protective: {
        id: 'sms_protective',
        name: 'SMS防护服',
        icon: '🦺',
        parentId: 'protective',
        image: 'https://picsum.photos/300/200?random=101',
        sort: 1,
        children: {
          sms_blue: {
            id: 'sms_blue',
            name: 'SMS蓝色防护服',
            parentId: 'sms_protective',
            sort: 1,
            specifications: ['45克', '50克', '60克'],
            colors: ['蓝色', '白色'],
            packaging: ['透明包装', '纸塑包装', '单件装'],
            applications: ['医院', '实验室', '牙科诊所', '工业防护']
          },
          sms_white: {
            id: 'sms_white',
            name: 'SMS白色防护服',
            parentId: 'sms_protective',
            sort: 2,
            specifications: ['45克', '50克', '60克'],
            colors: ['白色', '蓝色'],
            packaging: ['透明包装', '纸塑包装', '单件装'],
            applications: ['医院', '食品加工', '制药', '洁净室']
          }
        }
      },
      // PP防护服
      pp_protective: {
        id: 'pp_protective',
        name: 'PP防护服',
        icon: '🦺',
        parentId: 'protective',
        image: 'https://picsum.photos/300/200?random=102',
        sort: 2,
        children: {
          pp_standard: {
            id: 'pp_standard',
            name: 'PP标准防护服',
            parentId: 'pp_protective',
            sort: 1,
            specifications: ['35克', '40克', '45克'],
            colors: ['白色', '蓝色', '绿色'],
            features: ['轻便透气', '防液体渗透', '经济实用', '一次性使用'],
            applications: ['一般防护', '清洁作业', '轻工业', '实验室']
          },
          pp_reinforced: {
            id: 'pp_reinforced',
            name: 'PP加强型防护服',
            parentId: 'pp_protective',
            sort: 2,
            specifications: ['50克', '55克', '60克'],
            colors: ['白色', '蓝色'],
            features: ['加厚耐用', '抗撕裂', '更好防护', '舒适透气'],
            applications: ['重工业', '化工防护', '农业', '建筑']
          }
        }
      },
      // SF防护服
      sf_protective: {
        id: 'sf_protective',
        name: 'SF防护服',
        icon: '🦺',
        parentId: 'protective',
        image: 'https://picsum.photos/300/200?random=103',
        sort: 3,
        children: {
          sf_premium: {
            id: 'sf_premium',
            name: 'SF高级防护服',
            parentId: 'sf_protective',
            sort: 1,
            specifications: ['60克', '65克', '70克'],
            colors: ['白色', '蓝色', '灰色'],
            features: ['三层复合', '优异防护', '高强度', '专业级别'],
            applications: ['医疗手术', '高风险环境', '化学防护', '生物防护'],
            certifications: ['CE认证', 'FDA认证', 'ISO13485']
          },
          sf_industrial: {
            id: 'sf_industrial',
            name: 'SF工业防护服',
            parentId: 'sf_protective',
            sort: 2,
            specifications: ['55克', '60克', '65克'],
            colors: ['白色', '橙色', '黄色'],
            features: ['反光条设计', '高可见性', '工业标准', '耐磨损'],
            applications: ['建筑工地', '道路作业', '矿业', '重工业']
          }
        }
      }
    }
  },

  // 👔 工作服分类
  workwear: {
    id: 'workwear',
    name: '工作服',
    icon: '👔',
    description: '专业工作服装，提升工作效率',
    image: 'https://picsum.photos/400/300?random=200',
    sort: 2,
    children: {
      // PP工作服
      pp_workwear: {
        id: 'pp_workwear',
        name: 'PP工作服',
        icon: '👔',
        parentId: 'workwear',
        image: 'https://picsum.photos/300/200?random=201',
        sort: 1,
        children: {
          pp_basic: {
            id: 'pp_basic',
            name: 'PP基础工作服',
            parentId: 'pp_workwear',
            sort: 1,
            specifications: ['40克', '45克'],
            colors: ['白色', '蓝色', '灰色'],
            styles: ['连体式', '分体式', '马甲式'],
            applications: ['食品加工', '电子厂', '包装行业', '轻工业'],
            features: ['透气舒适', '防尘', '易清洁', '成本低']
          },
          pp_professional: {
            id: 'pp_professional',
            name: 'PP专业工作服',
            parentId: 'pp_workwear',
            sort: 2,
            specifications: ['50克', '55克'],
            colors: ['白色', '蓝色', '绿色', '红色'],
            styles: ['连体式', '分体式', '实验服式'],
            applications: ['制药', '化工', '实验室', '医疗机构'],
            features: ['防静电', '防化学溅射', '专业设计', '多口袋']
          }
        }
      },
      // SMS工作服
      sms_workwear: {
        id: 'sms_workwear',
        name: 'SMS工作服',
        icon: '👔',
        parentId: 'workwear',
        image: 'https://picsum.photos/300/200?random=202',
        sort: 2,
        children: {
          sms_lab: {
            id: 'sms_lab',
            name: 'SMS实验室工作服',
            parentId: 'sms_workwear',
            sort: 1,
            specifications: ['50克', '55克', '60克'],
            colors: ['白色', '浅蓝色'],
            styles: ['实验服式', '连体式'],
            applications: ['实验室', '研发中心', '检测机构', '科研院所'],
            features: ['三层防护', '透气性好', '防液体渗透', '专业外观']
          },
          sms_medical: {
            id: 'sms_medical',
            name: 'SMS医护工作服',
            parentId: 'sms_workwear',
            sort: 2,
            specifications: ['45克', '50克', '55克'],
            colors: ['白色', '蓝色', '绿色'],
            styles: ['护士服式', '医生服式', '手术服式'],
            applications: ['医院', '诊所', '护理中心', '康复机构'],
            features: ['医用级别', '舒适透气', '抗菌处理', '易清洗']
          }
        }
      },
      // 儿童工作服
      kids_workwear: {
        id: 'kids_workwear',
        name: '儿童工作服',
        icon: '👶',
        parentId: 'workwear',
        image: 'https://picsum.photos/300/200?random=203',
        sort: 3,
        children: {
          kids_art: {
            id: 'kids_art',
            name: '儿童美术工作服',
            parentId: 'kids_workwear',
            sort: 1,
            specifications: ['轻薄款', '标准款'],
            colors: ['彩色', '白色', '蓝色', '粉色'],
            sizes: ['XS(3-4岁)', 'S(5-6岁)', 'M(7-8岁)', 'L(9-10岁)', 'XL(11-12岁)'],
            applications: ['幼儿园', '小学', '美术培训', '手工课'],
            features: ['安全材质', '易清洗', '可爱设计', '防水防污']
          },
          kids_science: {
            id: 'kids_science',
            name: '儿童科学实验服',
            parentId: 'kids_workwear',
            sort: 2,
            specifications: ['标准款', '加厚款'],
            colors: ['白色', '浅蓝色'],
            sizes: ['XS(3-4岁)', 'S(5-6岁)', 'M(7-8岁)', 'L(9-10岁)', 'XL(11-12岁)'],
            applications: ['科学课', '实验室', '科技馆', '夏令营'],
            features: ['专业外观', '安全防护', '激发兴趣', '教育意义']
          }
        }
      }
    }
  },

  // 🥼 隔离衣分类
  isolation: {
    id: 'isolation',
    name: '隔离衣',
    icon: '🥼',
    description: '医用隔离衣，专业医疗防护',
    image: 'https://picsum.photos/400/300?random=300',
    sort: 3,
    children: {
      // PP隔离衣
      pp_isolation: {
        id: 'pp_isolation',
        name: 'PP隔离衣',
        icon: '🥼',
        parentId: 'isolation',
        image: 'https://picsum.photos/300/200?random=301',
        sort: 1,
        children: {
          pp_basic_isolation: {
            id: 'pp_basic_isolation',
            name: 'PP基础隔离衣',
            parentId: 'pp_isolation',
            sort: 1,
            specifications: ['35克', '40克', '45克'],
            colors: ['白色', '蓝色', '黄色'],
            styles: ['反穿式', '正穿式', '围裙式'],
            applications: ['门诊', '普通病房', '日常护理', '探视'],
            features: ['轻便舒适', '一次性使用', '经济实用', '基础防护']
          },
          pp_enhanced_isolation: {
            id: 'pp_enhanced_isolation',
            name: 'PP加强隔离衣',
            parentId: 'pp_isolation',
            sort: 2,
            specifications: ['45克', '50克', '55克'],
            colors: ['白色', '蓝色'],
            styles: ['反穿式', '长袖式'],
            applications: ['感染科', 'ICU', '急诊科', '传染病房'],
            features: ['加厚防护', '更好密封', '抗液体渗透', '专业级别']
          }
        }
      },
      // SMS隔离衣
      sms_isolation: {
        id: 'sms_isolation',
        name: 'SMS隔离衣',
        icon: '🥼',
        parentId: 'isolation',
        image: 'https://picsum.photos/300/200?random=302',
        sort: 2,
        children: {
          sms_medical_isolation: {
            id: 'sms_medical_isolation',
            name: 'SMS医用隔离衣',
            parentId: 'sms_isolation',
            sort: 1,
            specifications: ['45克', '50克', '55克', '60克'],
            colors: ['白色', '蓝色'],
            styles: ['反穿式', '包围式', '连体式'],
            applications: ['手术室', '重症监护', '传染病科', '感染控制'],
            features: ['三层防护', '液体阻隔', '透气舒适', '医用标准'],
            certifications: ['医疗器械注册证', 'ISO13485', 'CE认证']
          },
          sms_surgical_isolation: {
            id: 'sms_surgical_isolation',
            name: 'SMS手术隔离衣',
            parentId: 'sms_isolation',
            sort: 2,
            specifications: ['50克', '55克', '60克'],
            colors: ['蓝色', '绿色', '白色'],
            styles: ['手术衣式', '无菌包装'],
            applications: ['手术室', '无菌操作', '介入治疗', '器械消毒'],
            features: ['无菌级别', '液体阻隔', '透气性强', '舒适贴身']
          }
        }
      },
      // SF隔离衣
      sf_isolation: {
        id: 'sf_isolation',
        name: 'SF隔离衣',
        icon: '🥼',
        parentId: 'isolation',
        image: 'https://picsum.photos/300/200?random=303',
        sort: 3,
        children: {
          sf_premium_isolation: {
            id: 'sf_premium_isolation',
            name: 'SF高级隔离衣',
            parentId: 'sf_isolation',
            sort: 1,
            specifications: ['55克', '60克', '65克'],
            colors: ['白色', '蓝色'],
            styles: ['全包围式', '连帽式', '加长式'],
            applications: ['重症监护', '传染病房', '负压病房', '生物安全'],
            features: ['最高防护级别', '完全密封', '超强阻隔', '专业认证'],
            certifications: ['FDA认证', 'CE认证', 'ISO13485', '生物安全认证']
          },
          sf_chemical_isolation: {
            id: 'sf_chemical_isolation',
            name: 'SF化学防护隔离衣',
            parentId: 'sf_isolation',
            sort: 2,
            specifications: ['60克', '65克', '70克'],
            colors: ['黄色', '白色', '银色'],
            styles: ['全密封式', '正压式', '化学防护式'],
            applications: ['化学实验', '危险品处理', '环境监测', '应急处置'],
            features: ['化学防护', '耐腐蚀', '高强度', '安全可靠']
          }
        }
      }
    }
  },

  // 👢 鞋套分类
  covers: {
    id: 'covers',
    name: '鞋套',
    icon: '👢',
    description: '专业鞋套，保持清洁卫生',
    image: 'https://picsum.photos/400/300?random=400',
    sort: 4,
    children: {
      // 无纺布鞋套
      nonwoven_covers: {
        id: 'nonwoven_covers',
        name: '无纺布鞋套',
        icon: '👢',
        parentId: 'covers',
        image: 'https://picsum.photos/300/200?random=401',
        sort: 1,
        children: {
          nonwoven_basic: {
            id: 'nonwoven_basic',
            name: '无纺布基础鞋套',
            parentId: 'nonwoven_covers',
            sort: 1,
            specifications: ['30克', '35克', '40克'],
            colors: ['白色', '蓝色', '绿色'],
            closures: ['松紧带', '绑带式', '拉链式'],
            applications: ['医院', '实验室', '食品厂', '电子厂'],
            features: ['透气性好', '防尘', '一次性', '经济实用']
          },
          nonwoven_reinforced: {
            id: 'nonwoven_reinforced',
            name: '无纺布加强鞋套',
            parentId: 'nonwoven_covers',
            sort: 2,
            specifications: ['40克', '45克', '50克'],
            colors: ['白色', '蓝色'],
            closures: ['松紧带', '魔术贴', '绑带式'],
            applications: ['手术室', '洁净室', '制药厂', '高要求环境'],
            features: ['防液体', '加厚耐用', '防滑底', '专业级']
          }
        }
      },
      // 塑料鞋套
      plastic_covers: {
        id: 'plastic_covers',
        name: '塑料鞋套',
        icon: '👢',
        parentId: 'covers',
        image: 'https://picsum.photos/300/200?random=402',
        sort: 2,
        children: {
          plastic_disposable: {
            id: 'plastic_disposable',
            name: '一次性塑料鞋套',
            parentId: 'plastic_covers',
            sort: 1,
            specifications: ['薄款', '标准款', '加厚款'],
            colors: ['透明', '蓝色', '白色'],
            materials: ['PE', 'CPE', 'PVC'],
            applications: ['家庭', '办公室', '学校', '临时防护'],
            features: ['防水', '防油', '一次性', '成本低']
          },
          plastic_waterproof: {
            id: 'plastic_waterproof',
            name: '防水塑料鞋套',
            parentId: 'plastic_covers',
            sort: 2,
            specifications: ['标准款', '加厚款', '超厚款'],
            colors: ['透明', '蓝色', '黑色'],
            materials: ['PVC', 'TPU', '复合材料'],
            applications: ['雨天', '清洁作业', '水产业', '户外作业'],
            features: ['完全防水', '耐用', '防滑', '可重复使用']
          }
        }
      },
      // 条形帽
      strip_caps: {
        id: 'strip_caps',
        name: '条形帽',
        icon: '🧢',
        parentId: 'covers',
        image: 'https://picsum.photos/300/200?random=403',
        sort: 3,
        children: {
          strip_medical: {
            id: 'strip_medical',
            name: '医用条形帽',
            parentId: 'strip_caps',
            sort: 1,
            specifications: ['标准款', '加长款'],
            colors: ['白色', '蓝色', '绿色', '粉色'],
            materials: ['无纺布', 'SMS', '纯棉'],
            applications: ['医院', '诊所', '护理中心', '医疗机构'],
            features: ['透气舒适', '吸汗', '一次性', '医用标准']
          },
          strip_food: {
            id: 'strip_food',
            name: '食品用条形帽',
            parentId: 'strip_caps',
            sort: 2,
            specifications: ['标准款', '网式款'],
            colors: ['白色', '蓝色', '红色', '黑色'],
            materials: ['无纺布', '尼龙网', '棉布'],
            applications: ['食品厂', '餐饮业', '烘焙', '食品加工'],
            features: ['食品级', '防脱发', '透气', '可清洗']
          },
          strip_industrial: {
            id: 'strip_industrial',
            name: '工业条形帽',
            parentId: 'strip_caps',
            sort: 3,
            specifications: ['标准款', '加厚款'],
            colors: ['白色', '蓝色', '灰色', '黄色'],
            materials: ['无纺布', '涤纶', '棉织物'],
            applications: ['工厂', '车间', '实验室', '电子厂'],
            features: ['防尘', '防静电', '耐用', '经济实用']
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
    // 防护用品热门分类
    const popularCategoryIds = [
      'sms_blue', 'pp_standard', 'sms_medical_isolation', 'nonwoven_basic',
      'pp_basic', 'sf_premium', 'plastic_disposable', 'strip_medical',
      'pp_basic_isolation', 'sms_lab'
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