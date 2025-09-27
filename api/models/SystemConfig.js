// 📝 系统配置模型 - 管理前台展示文字和系统配置
const mongoose = require('mongoose');

const systemConfigSchema = new mongoose.Schema({
  // 配置键名（唯一标识）
  key: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },

  // 配置值
  value: {
    type: mongoose.Schema.Types.Mixed,
    required: true
  },

  // 配置类型
  type: {
    type: String,
    enum: ['text', 'number', 'boolean', 'json', 'image', 'rich_text'],
    default: 'text'
  },

  // 配置分组
  group: {
    type: String,
    required: true,
    enum: [
      'ui_text',        // 界面文字
      'system',         // 系统设置
      'payment',        // 支付配置
      'notification',   // 通知设置
      'member',         // 会员配置
      'promotion',      // 促销活动
      'contact',        // 联系方式
      'policy'          // 政策条款
    ]
  },

  // 配置标题
  title: {
    type: String,
    required: true
  },

  // 配置描述
  description: {
    type: String
  },

  // 是否启用
  enabled: {
    type: Boolean,
    default: true
  },

  // 排序权重
  sort: {
    type: Number,
    default: 0
  },

  // 是否需要重启应用生效
  requireRestart: {
    type: Boolean,
    default: false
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

  // 最后更新者
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
});

// 索引
systemConfigSchema.index({ group: 1, sort: 1 });
systemConfigSchema.index({ key: 1 }, { unique: true });

// 中间件：更新时自动设置更新时间
systemConfigSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

// 静态方法：根据键获取配置值
systemConfigSchema.statics.getValue = async function(key, defaultValue = null) {
  try {
    const config = await this.findOne({ key, enabled: true });
    return config ? config.value : defaultValue;
  } catch (error) {
    return defaultValue;
  }
};

// 静态方法：根据分组获取配置
systemConfigSchema.statics.getGroupConfigs = async function(group) {
  try {
    const configs = await this.find({ group, enabled: true })
      .sort({ sort: 1, title: 1 })
      .lean();

    // 转换为键值对格式
    const result = {};
    configs.forEach(config => {
      result[config.key] = config.value;
    });

    return result;
  } catch (error) {
    return {};
  }
};

// 静态方法：批量设置配置
systemConfigSchema.statics.setConfigs = async function(configs, updatedBy = null) {
  try {
    const operations = [];

    for (const [key, value] of Object.entries(configs)) {
      operations.push({
        updateOne: {
          filter: { key },
          update: {
            value,
            updatedAt: new Date(),
            updatedBy
          },
          upsert: false
        }
      });
    }

    if (operations.length > 0) {
      await this.bulkWrite(operations);
    }

    return true;
  } catch (error) {
    throw error;
  }
};

module.exports = mongoose.model('SystemConfig', systemConfigSchema);