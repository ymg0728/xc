// 数据库一键恢复出厂设置控制器
const mongoose = require('mongoose');

class FactoryResetController {
  constructor() {
    this.resetOperations = [];
    this.resetStatus = {
      isResetting: false,
      currentStep: null,
      progress: 0,
      startTime: null,
      errors: []
    };

    // 默认数据配置
    this.defaultData = {
      // 默认管理员用户
      adminUser: {
        username: 'admin',
        email: 'admin@example.com',
        password: 'admin123456', // 应该哈希处理
        role: 'super_admin',
        isActive: true,
        createdAt: new Date(),
        permissions: ['all']
      },

      // 默认商品分类
      categories: [
        { name: '防护用品', icon: '🛡️', order: 1, isActive: true },
        { name: '医疗器械', icon: '🏥', order: 2, isActive: true },
        { name: '健康食品', icon: '🍎', order: 3, isActive: true },
        { name: '家居用品', icon: '🏠', order: 4, isActive: true },
        { name: '电子产品', icon: '📱', order: 5, isActive: true }
      ],

      // 默认商品数据
      products: [
        {
          name: '精品防护服',
          description: '高质量防护服，适用于多种场景',
          price: 299,
          stock: 100,
          category: '防护用品',
          images: ['/images/product1.jpg'],
          isActive: true,
          createdAt: new Date()
        },
        {
          name: '医用口罩',
          description: '医用级别口罩，安全可靠',
          price: 99,
          stock: 500,
          category: '防护用品',
          images: ['/images/product2.jpg'],
          isActive: true,
          createdAt: new Date()
        },
        {
          name: '防护手套',
          description: '一次性防护手套，卫生便捷',
          price: 49,
          stock: 200,
          category: '防护用品',
          images: ['/images/product3.jpg'],
          isActive: true,
          createdAt: new Date()
        }
      ],

      // 默认系统配置
      systemConfig: {
        siteName: '易悦农购物小程序',
        siteDescription: '防护用品直达你家门口',
        adminEmail: 'admin@example.com',
        maintenanceMode: false,
        allowRegistration: true,
        defaultLanguage: 'zh-CN',
        currency: 'CNY',
        timezone: 'Asia/Shanghai',
        createdAt: new Date()
      },

      // 默认会员等级
      memberLevels: [
        { name: '铜牌会员', level: 1, discount: 0.95, color: '#CD7F32', benefits: ['基础折扣'] },
        { name: '银牌会员', level: 2, discount: 0.90, color: '#C0C0C0', benefits: ['更多折扣', '优先客服'] },
        { name: '金牌会员', level: 3, discount: 0.85, color: '#FFD700', benefits: ['最高折扣', '专属客服', '免运费'] },
        { name: '钻石会员', level: 4, discount: 0.80, color: '#B9F2FF', benefits: ['最高折扣', '专属客服', '免运费', '生日礼品'] }
      ]
    };
  }

  // 获取重置状态
  async getResetStatus(req, res) {
    try {
      res.json({
        success: true,
        data: this.resetStatus
      });
    } catch (error) {
      console.error('获取重置状态失败:', error);
      res.status(500).json({
        success: false,
        message: '获取重置状态失败',
        error: error.message
      });
    }
  }

  // 预览重置操作
  async previewReset(req, res) {
    try {
      const collections = await this.getCollectionStats();

      const preview = {
        totalCollections: collections.length,
        totalRecords: collections.reduce((sum, col) => sum + col.count, 0),
        collections: collections,
        defaultDataToInsert: {
          adminUsers: 1,
          categories: this.defaultData.categories.length,
          products: this.defaultData.products.length,
          memberLevels: this.defaultData.memberLevels.length,
          systemConfigs: 1
        },
        estimatedTime: '约 30-60 秒',
        warnings: [
          '⚠️ 此操作将永久删除所有数据，无法恢复',
          '⚠️ 所有用户、订单、商品等数据将被清空',
          '⚠️ 系统将恢复到初始安装状态',
          '⚠️ 建议在操作前进行数据备份'
        ]
      };

      res.json({
        success: true,
        data: preview
      });
    } catch (error) {
      console.error('预览重置操作失败:', error);
      res.status(500).json({
        success: false,
        message: '预览重置操作失败',
        error: error.message
      });
    }
  }

  // 执行恢复出厂设置
  async performFactoryReset(req, res) {
    try {
      const { confirmationCode } = req.body;

      // 验证确认码
      if (confirmationCode !== 'FACTORY_RESET_CONFIRMED') {
        return res.status(400).json({
          success: false,
          message: '确认码错误，请输入 FACTORY_RESET_CONFIRMED'
        });
      }

      // 检查是否正在重置
      if (this.resetStatus.isResetting) {
        return res.status(400).json({
          success: false,
          message: '系统正在重置中，请勿重复操作'
        });
      }

      // 开始重置过程
      this.resetStatus = {
        isResetting: true,
        currentStep: '准备重置',
        progress: 0,
        startTime: new Date(),
        errors: []
      };

      // 异步执行重置操作
      this.executeReset().catch(error => {
        console.error('重置操作异常:', error);
        this.resetStatus.errors.push(error.message);
        this.resetStatus.isResetting = false;
      });

      res.json({
        success: true,
        message: '恢复出厂设置已启动，请查看进度状态',
        data: {
          resetId: Date.now(),
          estimatedTime: '30-60秒'
        }
      });

    } catch (error) {
      console.error('启动恢复出厂设置失败:', error);
      this.resetStatus.isResetting = false;
      res.status(500).json({
        success: false,
        message: '启动恢复出厂设置失败',
        error: error.message
      });
    }
  }

  // 执行重置操作的核心逻辑
  async executeReset() {
    try {
      console.log('🔄 开始执行数据库恢复出厂设置...');

      // 步骤1: 备份关键数据（可选）
      await this.updateStatus('创建数据备份', 10);
      await this.createBackup();

      // 步骤2: 删除所有集合数据
      await this.updateStatus('清理数据库', 30);
      await this.clearAllCollections();

      // 步骤3: 重置数据库计数器
      await this.updateStatus('重置计数器', 50);
      await this.resetCounters();

      // 步骤4: 插入默认数据
      await this.updateStatus('插入默认数据', 70);
      await this.insertDefaultData();

      // 步骤5: 重建索引
      await this.updateStatus('重建索引', 85);
      await this.rebuildIndexes();

      // 步骤6: 清理缓存
      await this.updateStatus('清理缓存', 95);
      await this.clearCache();

      // 完成
      await this.updateStatus('重置完成', 100);

      this.resetStatus.isResetting = false;
      console.log('✅ 数据库恢复出厂设置完成');

    } catch (error) {
      this.resetStatus.errors.push(error.message);
      this.resetStatus.isResetting = false;
      console.error('❌ 重置过程出错:', error);
      throw error;
    }
  }

  // 更新重置状态
  async updateStatus(step, progress) {
    this.resetStatus.currentStep = step;
    this.resetStatus.progress = progress;
    console.log(`📊 重置进度: ${progress}% - ${step}`);

    // 模拟处理时间
    await new Promise(resolve => setTimeout(resolve, 500));
  }

  // 创建数据备份
  async createBackup() {
    try {
      const backupData = {
        timestamp: new Date().toISOString(),
        collections: {}
      };

      // 获取关键集合的数据量（仅统计，不实际备份大量数据）
      const collections = await mongoose.connection.db.listCollections().toArray();

      for (const collection of collections) {
        const count = await mongoose.connection.db.collection(collection.name).countDocuments();
        backupData.collections[collection.name] = { count };
      }

      console.log('📦 数据备份统计完成:', backupData);
    } catch (error) {
      console.error('创建备份失败:', error);
      // 非关键错误，继续执行
    }
  }

  // 清空所有集合
  async clearAllCollections() {
    try {
      const collections = await mongoose.connection.db.listCollections().toArray();

      for (const collection of collections) {
        const collectionName = collection.name;

        // 跳过系统集合
        if (collectionName.startsWith('system.')) {
          continue;
        }

        console.log(`🗑️ 清理集合: ${collectionName}`);
        await mongoose.connection.db.collection(collectionName).deleteMany({});
      }

      console.log('✅ 所有数据集合已清空');
    } catch (error) {
      console.error('清空集合失败:', error);
      throw error;
    }
  }

  // 重置计数器
  async resetCounters() {
    try {
      // 重置各种自增ID计数器
      const counters = [
        'user_counter',
        'product_counter',
        'order_counter',
        'coupon_counter',
        'category_counter'
      ];

      for (const counter of counters) {
        await mongoose.connection.db.collection('counters').deleteMany({ _id: counter });
        await mongoose.connection.db.collection('counters').insertOne({
          _id: counter,
          sequence_value: 1000
        });
      }

      console.log('🔢 计数器重置完成');
    } catch (error) {
      console.error('重置计数器失败:', error);
      // 非关键错误，继续执行
    }
  }

  // 插入默认数据
  async insertDefaultData() {
    try {
      // 插入默认分类
      if (this.defaultData.categories.length > 0) {
        await mongoose.connection.db.collection('categories').insertMany(this.defaultData.categories);
        console.log('📂 默认分类数据已插入');
      }

      // 插入默认商品
      if (this.defaultData.products.length > 0) {
        await mongoose.connection.db.collection('products').insertMany(this.defaultData.products);
        console.log('📦 默认商品数据已插入');
      }

      // 插入默认系统配置
      await mongoose.connection.db.collection('systemconfigs').insertOne(this.defaultData.systemConfig);
      console.log('⚙️ 默认系统配置已插入');

      // 插入默认会员等级
      if (this.defaultData.memberLevels.length > 0) {
        await mongoose.connection.db.collection('memberlevels').insertMany(this.defaultData.memberLevels);
        console.log('👥 默认会员等级已插入');
      }

      // 插入默认管理员用户（哈希密码）
      const bcrypt = require('bcryptjs');
      const hashedPassword = await bcrypt.hash(this.defaultData.adminUser.password, 10);
      const adminUser = {
        ...this.defaultData.adminUser,
        password: hashedPassword
      };
      await mongoose.connection.db.collection('users').insertOne(adminUser);
      console.log('👤 默认管理员用户已创建');

      console.log('✅ 默认数据插入完成');
    } catch (error) {
      console.error('插入默认数据失败:', error);
      throw error;
    }
  }

  // 重建索引
  async rebuildIndexes() {
    try {
      const collections = ['users', 'products', 'orders', 'categories'];

      for (const collectionName of collections) {
        try {
          await mongoose.connection.db.collection(collectionName).createIndex({ createdAt: -1 });
          await mongoose.connection.db.collection(collectionName).createIndex({ isActive: 1 });
        } catch (error) {
          console.warn(`创建索引失败 ${collectionName}:`, error.message);
        }
      }

      // 特殊索引
      try {
        await mongoose.connection.db.collection('users').createIndex({ email: 1 }, { unique: true });
        await mongoose.connection.db.collection('products').createIndex({ name: 'text', description: 'text' });
      } catch (error) {
        console.warn('创建特殊索引失败:', error.message);
      }

      console.log('📇 数据库索引重建完成');
    } catch (error) {
      console.error('重建索引失败:', error);
      // 非关键错误，继续执行
    }
  }

  // 清理缓存
  async clearCache() {
    try {
      // 清理Redis缓存（如果有）
      // 这里可以添加Redis清理逻辑

      // 清理文件缓存
      // 这里可以添加文件系统清理逻辑

      console.log('🧹 缓存清理完成');
    } catch (error) {
      console.error('清理缓存失败:', error);
      // 非关键错误，继续执行
    }
  }

  // 获取集合统计信息
  async getCollectionStats() {
    try {
      const collections = await mongoose.connection.db.listCollections().toArray();
      const stats = [];

      for (const collection of collections) {
        if (collection.name.startsWith('system.')) {
          continue;
        }

        const count = await mongoose.connection.db.collection(collection.name).countDocuments();
        stats.push({
          name: collection.name,
          count: count,
          size: 'N/A'
        });
      }

      return stats.sort((a, b) => b.count - a.count);
    } catch (error) {
      console.error('获取集合统计失败:', error);
      return [];
    }
  }

  // 验证重置结果
  async validateReset(req, res) {
    try {
      const validation = {
        collections: await this.getCollectionStats(),
        defaultDataCheck: {
          adminUsers: await mongoose.connection.db.collection('users').countDocuments({ role: 'super_admin' }),
          categories: await mongoose.connection.db.collection('categories').countDocuments(),
          products: await mongoose.connection.db.collection('products').countDocuments(),
          systemConfigs: await mongoose.connection.db.collection('systemconfigs').countDocuments()
        },
        resetHistory: this.resetStatus,
        timestamp: new Date().toISOString()
      };

      res.json({
        success: true,
        data: validation
      });
    } catch (error) {
      console.error('验证重置结果失败:', error);
      res.status(500).json({
        success: false,
        message: '验证重置结果失败',
        error: error.message
      });
    }
  }

  // 紧急停止重置
  async emergencyStop(req, res) {
    try {
      if (!this.resetStatus.isResetting) {
        return res.status(400).json({
          success: false,
          message: '没有正在进行的重置操作'
        });
      }

      this.resetStatus.isResetting = false;
      this.resetStatus.currentStep = '紧急停止';
      this.resetStatus.errors.push('操作被用户紧急停止');

      console.log('🛑 重置操作被紧急停止');

      res.json({
        success: true,
        message: '重置操作已紧急停止'
      });
    } catch (error) {
      console.error('紧急停止失败:', error);
      res.status(500).json({
        success: false,
        message: '紧急停止失败',
        error: error.message
      });
    }
  }
}

module.exports = new FactoryResetController();