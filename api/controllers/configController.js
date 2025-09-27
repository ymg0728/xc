// 📝 系统配置管理控制器
const SystemConfig = require('../models/SystemConfig');
const Category = require('../models/Category');
const logger = require('../utils/logger');
const { cache, CacheKeys, CacheExpiry } = require('../utils/redis');

class ConfigController {
  // 🎨 获取前台UI文字配置
  async getUITexts(req, res) {
    try {
      // 先从缓存获取
      const cacheKey = 'system:ui_texts';
      let uiTexts = await cache.get(cacheKey);

      if (!uiTexts) {
        // 从数据库获取UI文字配置
        uiTexts = await SystemConfig.getGroupConfigs('ui_text');

        // 如果数据库中没有配置，返回默认配置
        if (Object.keys(uiTexts).length === 0) {
          uiTexts = await this.getDefaultUITexts();
        }

        // 缓存配置
        await cache.set(cacheKey, uiTexts, CacheExpiry.SYSTEM_CONFIG);
      }

      res.success(uiTexts, '获取UI文字配置成功');

    } catch (error) {
      logger.error('获取UI文字配置失败:', error);
      res.error('获取UI文字配置失败');
    }
  }

  // ✏️ 更新前台UI文字配置
  async updateUITexts(req, res) {
    try {
      const userId = req.user?.id;
      const updates = req.body;

      if (!updates || Object.keys(updates).length === 0) {
        return res.error('没有要更新的配置');
      }

      // 更新配置到数据库
      await SystemConfig.setConfigs(updates, userId);

      // 清除缓存
      await cache.del('system:ui_texts');

      // 记录操作日志
      logger.info(`用户 ${userId} 更新了UI文字配置:`, updates);

      res.success(null, 'UI文字配置更新成功');

    } catch (error) {
      logger.error('更新UI文字配置失败:', error);
      res.error('更新UI文字配置失败');
    }
  }

  // 📋 获取所有系统配置（按分组）
  async getAllConfigs(req, res) {
    try {
      const { group } = req.query;

      let query = { enabled: true };
      if (group) {
        query.group = group;
      }

      const configs = await SystemConfig.find(query)
        .sort({ group: 1, sort: 1, title: 1 })
        .lean();

      // 按分组整理配置
      const groupedConfigs = {};
      configs.forEach(config => {
        if (!groupedConfigs[config.group]) {
          groupedConfigs[config.group] = [];
        }
        groupedConfigs[config.group].push(config);
      });

      res.success(groupedConfigs, '获取系统配置成功');

    } catch (error) {
      logger.error('获取系统配置失败:', error);
      res.error('获取系统配置失败');
    }
  }

  // ➕ 添加配置项
  async addConfig(req, res) {
    try {
      const userId = req.user?.id;
      const configData = req.body;

      // 验证必填字段
      const requiredFields = ['key', 'value', 'type', 'group', 'title'];
      for (const field of requiredFields) {
        if (!configData[field]) {
          return res.error(`${field}不能为空`);
        }
      }

      // 检查key是否已存在
      const existingConfig = await SystemConfig.findOne({ key: configData.key });
      if (existingConfig) {
        return res.error('配置键名已存在');
      }

      // 创建配置
      const newConfig = new SystemConfig({
        ...configData,
        createdBy: userId,
        updatedBy: userId
      });

      const savedConfig = await newConfig.save();

      // 清除相关缓存
      await this.clearConfigCache(configData.group);

      res.success(savedConfig, '配置添加成功');

    } catch (error) {
      logger.error('添加配置失败:', error);
      res.error('添加配置失败');
    }
  }

  // ✏️ 更新配置项
  async updateConfig(req, res) {
    try {
      const userId = req.user?.id;
      const configId = req.params.id;
      const updateData = req.body;

      // 查找配置
      const config = await SystemConfig.findById(configId);
      if (!config) {
        return res.error('配置不存在', 404);
      }

      // 不允许修改key
      delete updateData.key;

      // 更新配置
      const updatedConfig = await SystemConfig.findByIdAndUpdate(
        configId,
        {
          ...updateData,
          updatedBy: userId,
          updatedAt: new Date()
        },
        { new: true, runValidators: true }
      );

      // 清除相关缓存
      await this.clearConfigCache(config.group);

      res.success(updatedConfig, '配置更新成功');

    } catch (error) {
      logger.error('更新配置失败:', error);
      res.error('更新配置失败');
    }
  }

  // 🗑️ 删除配置项
  async deleteConfig(req, res) {
    try {
      const configId = req.params.id;

      // 查找配置
      const config = await SystemConfig.findById(configId);
      if (!config) {
        return res.error('配置不存在', 404);
      }

      // 删除配置
      await SystemConfig.findByIdAndDelete(configId);

      // 清除相关缓存
      await this.clearConfigCache(config.group);

      res.success(null, '配置删除成功');

    } catch (error) {
      logger.error('删除配置失败:', error);
      res.error('删除配置失败');
    }
  }

  // 🏷️ 获取商品分类（动态管理）
  async getCategories(req, res) {
    try {
      const { format = 'tree', enabled } = req.query;

      let categories;

      if (format === 'tree') {
        // 获取树形结构分类
        categories = await Category.getCategoryTree({
          enabled: enabled !== undefined ? enabled === 'true' : true
        });
      } else {
        // 获取扁平分类列表
        categories = await Category.getFlatCategories({
          enabled: enabled !== undefined ? enabled === 'true' : true,
          withProductCount: true
        });
      }

      res.success(categories, '获取商品分类成功');

    } catch (error) {
      logger.error('获取商品分类失败:', error);
      res.error('获取商品分类失败');
    }
  }

  // ➕ 添加商品分类
  async addCategory(req, res) {
    try {
      const userId = req.user?.id;
      const categoryData = req.body;

      // 验证必填字段
      const requiredFields = ['name', 'key'];
      for (const field of requiredFields) {
        if (!categoryData[field]) {
          return res.error(`${field}不能为空`);
        }
      }

      // 验证key格式
      if (!/^[a-z0-9_-]+$/.test(categoryData.key)) {
        return res.error('分类key只能包含小写字母、数字、下划线和连字符');
      }

      // 检查key是否已存在
      const existingCategory = await Category.findOne({ key: categoryData.key });
      if (existingCategory) {
        return res.error('分类key已存在');
      }

      // 如果有父分类，验证父分类是否存在
      if (categoryData.parentId) {
        const parentCategory = await Category.findById(categoryData.parentId);
        if (!parentCategory) {
          return res.error('父分类不存在');
        }
        if (parentCategory.level >= 3) {
          return res.error('最多支持3级分类');
        }
      }

      // 创建分类
      const newCategory = new Category({
        ...categoryData,
        createdBy: userId,
        updatedBy: userId
      });

      const savedCategory = await newCategory.save();

      // 清除分类缓存
      await this.clearCategoryCache();

      res.success(savedCategory, '分类添加成功');

    } catch (error) {
      logger.error('添加分类失败:', error);
      res.error('添加分类失败');
    }
  }

  // ✏️ 更新商品分类
  async updateCategory(req, res) {
    try {
      const userId = req.user?.id;
      const categoryId = req.params.id;
      const updateData = req.body;

      // 查找分类
      const category = await Category.findById(categoryId);
      if (!category) {
        return res.error('分类不存在', 404);
      }

      // 不允许修改key（避免前台引用错误）
      delete updateData.key;

      // 如果要修改父分类，验证
      if (updateData.parentId) {
        const parentCategory = await Category.findById(updateData.parentId);
        if (!parentCategory) {
          return res.error('父分类不存在');
        }
        if (parentCategory.level >= 3) {
          return res.error('最多支持3级分类');
        }
        // 不能设置自己为父分类
        if (updateData.parentId === categoryId) {
          return res.error('不能设置自己为父分类');
        }
      }

      // 更新分类
      const updatedCategory = await Category.findByIdAndUpdate(
        categoryId,
        {
          ...updateData,
          updatedBy: userId
        },
        { new: true, runValidators: true }
      );

      // 清除分类缓存
      await this.clearCategoryCache();

      res.success(updatedCategory, '分类更新成功');

    } catch (error) {
      logger.error('更新分类失败:', error);
      res.error('更新分类失败');
    }
  }

  // 🗑️ 删除商品分类
  async deleteCategory(req, res) {
    try {
      const categoryId = req.params.id;

      // 查找分类
      const category = await Category.findById(categoryId);
      if (!category) {
        return res.error('分类不存在', 404);
      }

      // 检查是否可以删除
      const deleteCheck = await category.canDelete();
      if (!deleteCheck.canDelete) {
        return res.error(deleteCheck.reason);
      }

      // 删除分类
      await Category.findByIdAndDelete(categoryId);

      // 清除分类缓存
      await this.clearCategoryCache();

      res.success(null, '分类删除成功');

    } catch (error) {
      logger.error('删除分类失败:', error);
      res.error('删除分类失败');
    }
  }

  // 🔄 批量更新分类排序
  async updateCategorySort(req, res) {
    try {
      const userId = req.user?.id;
      const { updates } = req.body; // [{ id: 'xxx', sort: 1 }]

      if (!updates || !Array.isArray(updates)) {
        return res.error('更新数据格式错误');
      }

      // 批量更新排序
      const operations = updates.map(item => ({
        updateOne: {
          filter: { _id: item.id },
          update: {
            sort: item.sort,
            updatedBy: userId,
            updatedAt: new Date()
          }
        }
      }));

      if (operations.length > 0) {
        await Category.bulkWrite(operations);
      }

      // 清除分类缓存
      await this.clearCategoryCache();

      res.success(null, '分类排序更新成功');

    } catch (error) {
      logger.error('更新分类排序失败:', error);
      res.error('更新分类排序失败');
    }
  }

  // 🎯 初始化默认系统配置
  async initializeDefaultConfigs(req, res) {
    try {
      const defaultConfigs = await this.getDefaultConfigs();

      // 检查哪些配置不存在
      const existingKeys = await SystemConfig.distinct('key');
      const newConfigs = defaultConfigs.filter(config => !existingKeys.includes(config.key));

      if (newConfigs.length === 0) {
        return res.success(null, '默认配置已存在，无需初始化');
      }

      // 批量插入新配置
      await SystemConfig.insertMany(newConfigs);

      // 清除所有配置缓存
      await this.clearAllConfigCache();

      res.success({
        initializedCount: newConfigs.length,
        configs: newConfigs.map(c => ({ key: c.key, title: c.title }))
      }, '默认配置初始化成功');

    } catch (error) {
      logger.error('初始化默认配置失败:', error);
      res.error('初始化默认配置失败');
    }
  }

  // 🎯 初始化默认分类
  async initializeDefaultCategories(req, res) {
    try {
      const defaultCategories = await this.getDefaultCategories();

      // 检查哪些分类不存在
      const existingKeys = await Category.distinct('key');
      const newCategories = defaultCategories.filter(cat => !existingKeys.includes(cat.key));

      if (newCategories.length === 0) {
        return res.success(null, '默认分类已存在，无需初始化');
      }

      // 批量插入新分类
      await Category.insertMany(newCategories);

      // 清除分类缓存
      await this.clearCategoryCache();

      res.success({
        initializedCount: newCategories.length,
        categories: newCategories.map(c => ({ key: c.key, name: c.name }))
      }, '默认分类初始化成功');

    } catch (error) {
      logger.error('初始化默认分类失败:', error);
      res.error('初始化默认分类失败');
    }
  }

  // 🔧 私有方法：获取默认UI文字
  async getDefaultUITexts() {
    return {
      // 首页文字
      'home_title': '会员小程序',
      'home_search_placeholder': '搜索商品',
      'home_hot_products_title': '热门商品',
      'home_categories_title': '商品分类',

      // 分类页面
      'category_title': '商品分类',
      'category_all': '全部分类',

      // 购物车
      'cart_title': '购物车',
      'cart_empty_text': '购物车是空的',
      'cart_continue_shopping': '继续购物',
      'cart_checkout': '去结算',
      'cart_total': '合计',

      // 订单页面
      'orders_title': '我的订单',
      'orders_all': '全部',
      'orders_pending_payment': '待付款',
      'orders_pending_shipment': '待发货',
      'orders_shipped': '待收货',
      'orders_pending_review': '待评价',
      'orders_completed': '已完成',

      // 个人中心
      'profile_title': '个人中心',
      'profile_login': '点击登录',
      'profile_member_upgrade': '会员升级',
      'profile_balance': '我的余额',
      'profile_recharge': '充值',
      'profile_withdraw': '提现',

      // 通用按钮
      'btn_confirm': '确认',
      'btn_cancel': '取消',
      'btn_submit': '提交',
      'btn_save': '保存',
      'btn_delete': '删除',
      'btn_edit': '编辑',
      'btn_back': '返回',

      // 提示信息
      'msg_loading': '加载中...',
      'msg_success': '操作成功',
      'msg_error': '操作失败',
      'msg_network_error': '网络错误，请重试',
      'msg_login_required': '请先登录'
    };
  }

  // 🔧 私有方法：获取默认系统配置
  async getDefaultConfigs() {
    const defaultTexts = await this.getDefaultUITexts();

    const configs = [];

    // 转换UI文字为配置项
    Object.entries(defaultTexts).forEach(([key, value]) => {
      configs.push({
        key,
        value,
        type: 'text',
        group: 'ui_text',
        title: this.getConfigTitle(key),
        description: `前台${this.getConfigTitle(key)}文字`,
        enabled: true
      });
    });

    return configs;
  }

  // 🔧 私有方法：获取默认分类
  async getDefaultCategories() {
    return [
      {
        name: '医用防护',
        key: 'medical',
        icon: '🏥',
        color: '#007bff',
        backgroundColor: '#e3f2fd',
        description: '医用防护用品',
        sort: 1,
        enabled: true,
        showInHome: true,
        showInNav: true
      },
      {
        name: '数码产品',
        key: 'digital',
        icon: '📱',
        color: '#28a745',
        backgroundColor: '#e8f5e8',
        description: '数码电子产品',
        sort: 2,
        enabled: true,
        showInHome: true,
        showInNav: true
      },
      {
        name: '服装鞋帽',
        key: 'fashion',
        icon: '👔',
        color: '#dc3545',
        backgroundColor: '#fce4e4',
        description: '服装鞋帽用品',
        sort: 3,
        enabled: true,
        showInHome: true,
        showInNav: true
      },
      {
        name: '家居生活',
        key: 'home',
        icon: '🏠',
        color: '#ffc107',
        backgroundColor: '#fff8e1',
        description: '家居生活用品',
        sort: 4,
        enabled: true,
        showInHome: true,
        showInNav: true
      }
    ];
  }

  // 🔧 私有方法：获取配置标题
  getConfigTitle(key) {
    const titleMap = {
      'home_title': '首页标题',
      'home_search_placeholder': '搜索框提示',
      'home_hot_products_title': '热门商品标题',
      'cart_title': '购物车标题',
      'cart_empty_text': '购物车空状态文字',
      'orders_title': '订单页标题',
      'profile_title': '个人中心标题',
      'btn_confirm': '确认按钮',
      'btn_cancel': '取消按钮',
      'msg_loading': '加载提示',
      'msg_success': '成功提示',
      'msg_error': '错误提示'
    };

    return titleMap[key] || key;
  }

  // 🔧 私有方法：清除配置缓存
  async clearConfigCache(group = null) {
    try {
      if (group === 'ui_text') {
        await cache.del('system:ui_texts');
      }
      // 可以根据需要清除其他分组的缓存
    } catch (error) {
      logger.error('清除配置缓存失败:', error);
    }
  }

  // 🔧 私有方法：清除分类缓存
  async clearCategoryCache() {
    try {
      await cache.del('categories:tree');
      await cache.del('categories:flat');
    } catch (error) {
      logger.error('清除分类缓存失败:', error);
    }
  }

  // 🔧 私有方法：清除所有配置缓存
  async clearAllConfigCache() {
    try {
      await cache.del('system:ui_texts');
      await cache.del('categories:tree');
      await cache.del('categories:flat');
    } catch (error) {
      logger.error('清除所有配置缓存失败:', error);
    }
  }
}

module.exports = new ConfigController();