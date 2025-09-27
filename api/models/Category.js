// 🏷️ 商品分类模型 - 支持动态管理的分类系统
const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema({
  // 分类名称
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 50
  },

  // 分类键名（用于前台识别）
  key: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true,
    match: /^[a-z0-9_-]+$/
  },

  // 分类图标
  icon: {
    type: String,
    default: '📦'
  },

  // 分类图片
  image: {
    type: String
  },

  // 分类描述
  description: {
    type: String,
    maxlength: 200
  },

  // 父分类ID（支持多级分类）
  parentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    default: null
  },

  // 分类级别
  level: {
    type: Number,
    default: 1,
    min: 1,
    max: 3
  },

  // 分类路径（便于查询）
  path: {
    type: String,
    default: ''
  },

  // 排序权重
  sort: {
    type: Number,
    default: 0,
    min: 0
  },

  // 是否启用
  enabled: {
    type: Boolean,
    default: true
  },

  // 是否在首页显示
  showInHome: {
    type: Boolean,
    default: false
  },

  // 是否在导航显示
  showInNav: {
    type: Boolean,
    default: true
  },

  // 分类颜色
  color: {
    type: String,
    default: '#666666'
  },

  // 背景颜色
  backgroundColor: {
    type: String,
    default: '#f5f5f5'
  },

  // SEO关键词
  keywords: {
    type: [String],
    default: []
  },

  // 分类属性模板（商品发布时的属性选项）
  attributes: [{
    name: {
      type: String,
      required: true
    },
    type: {
      type: String,
      enum: ['text', 'number', 'select', 'multiselect', 'boolean'],
      default: 'text'
    },
    options: [String], // 当type为select或multiselect时的选项
    required: {
      type: Boolean,
      default: false
    },
    sort: {
      type: Number,
      default: 0
    }
  }],

  // 商品数量统计
  productCount: {
    type: Number,
    default: 0
  },

  // 创建时间
  createdAt: {
    type: Date,
    default: Date.now
  },

  // 更新时间
  updatedAt: {
    type: Date,
    default: Date.now
  },

  // 创建者
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },

  // 更新者
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
});

// 索引
categorySchema.index({ key: 1 }, { unique: true });
categorySchema.index({ parentId: 1, sort: 1 });
categorySchema.index({ enabled: 1, sort: 1 });
categorySchema.index({ level: 1, sort: 1 });
categorySchema.index({ showInHome: 1, sort: 1 });

// 中间件：保存前设置更新时间和路径
categorySchema.pre('save', async function(next) {
  this.updatedAt = new Date();

  // 设置分类路径
  if (this.parentId) {
    const parent = await this.constructor.findById(this.parentId);
    if (parent) {
      this.level = parent.level + 1;
      this.path = parent.path ? `${parent.path}/${parent.key}` : parent.key;
    }
  } else {
    this.level = 1;
    this.path = '';
  }

  next();
});

// 静态方法：获取分类树
categorySchema.statics.getCategoryTree = async function(options = {}) {
  try {
    const {
      enabled = true,
      showInNav = null,
      showInHome = null,
      maxLevel = 3
    } = options;

    // 构建查询条件
    const query = { level: { $lte: maxLevel } };
    if (enabled !== null) query.enabled = enabled;
    if (showInNav !== null) query.showInNav = showInNav;
    if (showInHome !== null) query.showInHome = showInHome;

    // 获取所有分类
    const categories = await this.find(query)
      .sort({ level: 1, sort: 1, name: 1 })
      .lean();

    // 构建树形结构
    const categoryMap = new Map();
    const result = [];

    // 先创建所有分类的映射
    categories.forEach(category => {
      categoryMap.set(category._id.toString(), {
        ...category,
        children: []
      });
    });

    // 构建父子关系
    categories.forEach(category => {
      const categoryNode = categoryMap.get(category._id.toString());

      if (category.parentId) {
        const parent = categoryMap.get(category.parentId.toString());
        if (parent) {
          parent.children.push(categoryNode);
        } else {
          result.push(categoryNode);
        }
      } else {
        result.push(categoryNode);
      }
    });

    return result;
  } catch (error) {
    throw error;
  }
};

// 静态方法：获取扁平分类列表
categorySchema.statics.getFlatCategories = async function(options = {}) {
  try {
    const {
      enabled = true,
      withProductCount = false
    } = options;

    const query = {};
    if (enabled !== null) query.enabled = enabled;

    const categories = await this.find(query)
      .sort({ level: 1, sort: 1, name: 1 })
      .lean();

    // 如果需要商品数量，这里可以关联查询
    if (withProductCount) {
      // 统计每个分类的商品数量
      // const Product = require('./Product');
      // for (let category of categories) {
      //   category.productCount = await Product.countDocuments({
      //     category: category._id,
      //     isDeleted: false
      //   });
      // }
    }

    return categories;
  } catch (error) {
    throw error;
  }
};

// 静态方法：获取子分类
categorySchema.statics.getChildren = async function(parentId, options = {}) {
  try {
    const { enabled = true } = options;

    const query = { parentId };
    if (enabled !== null) query.enabled = enabled;

    return await this.find(query)
      .sort({ sort: 1, name: 1 })
      .lean();
  } catch (error) {
    throw error;
  }
};

// 实例方法：获取所有祖先分类
categorySchema.methods.getAncestors = async function() {
  try {
    const ancestors = [];
    let current = this;

    while (current.parentId) {
      const parent = await this.constructor.findById(current.parentId);
      if (parent) {
        ancestors.unshift(parent);
        current = parent;
      } else {
        break;
      }
    }

    return ancestors;
  } catch (error) {
    throw error;
  }
};

// 实例方法：获取所有后代分类
categorySchema.methods.getDescendants = async function() {
  try {
    const descendants = [];
    const queue = [this._id];

    while (queue.length > 0) {
      const currentId = queue.shift();
      const children = await this.constructor.find({ parentId: currentId });

      children.forEach(child => {
        descendants.push(child);
        queue.push(child._id);
      });
    }

    return descendants;
  } catch (error) {
    throw error;
  }
};

// 实例方法：检查是否可以删除
categorySchema.methods.canDelete = async function() {
  try {
    // 检查是否有子分类
    const childCount = await this.constructor.countDocuments({ parentId: this._id });
    if (childCount > 0) {
      return { canDelete: false, reason: '该分类下还有子分类' };
    }

    // 检查是否有商品
    if (this.productCount > 0) {
      return { canDelete: false, reason: '该分类下还有商品' };
    }

    return { canDelete: true };
  } catch (error) {
    return { canDelete: false, reason: '检查失败' };
  }
};

module.exports = mongoose.model('Category', categorySchema);