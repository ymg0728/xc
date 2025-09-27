// 📁 文件上传记录模型
const mongoose = require('mongoose');
const path = require('path');

const fileUploadSchema = new mongoose.Schema({
  // 上传者用户ID
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },

  // 文件原始名称
  originalName: {
    type: String,
    required: true,
    maxlength: 255
  },

  // 文件存储名称（系统生成）
  fileName: {
    type: String,
    required: true,
    unique: true,
    index: true
  },

  // 文件类型
  mimeType: {
    type: String,
    required: true
  },

  // 文件大小（字节）
  fileSize: {
    type: Number,
    required: true,
    min: 0
  },

  // 文件分类
  category: {
    type: String,
    enum: [
      'avatar',        // 用户头像
      'product',       // 商品图片
      'review',        // 评价图片
      'banner',        // 轮播图
      'document',      // 文档
      'other'          // 其他
    ],
    default: 'other',
    index: true
  },

  // 文件存储路径
  filePath: {
    type: String,
    required: true
  },

  // 文件访问URL
  fileUrl: {
    type: String,
    required: true
  },

  // 文件状态
  status: {
    type: String,
    enum: ['uploading', 'success', 'failed', 'deleted'],
    default: 'success',
    index: true
  },

  // 文件哈希值（用于重复检测）
  fileHash: {
    type: String,
    index: true
  },

  // 图片信息（如果是图片文件）
  imageInfo: {
    // 图片宽度
    width: Number,
    // 图片高度
    height: Number,
    // 是否有缩略图
    hasThumbnail: {
      type: Boolean,
      default: false
    },
    // 缩略图URL
    thumbnailUrl: String
  },

  // 关联业务数据
  businessInfo: {
    // 业务类型
    businessType: {
      type: String,
      enum: ['user_profile', 'product_review', 'product_image', 'banner']
    },
    // 业务ID
    businessId: String,
    // 附加数据
    metadata: mongoose.Schema.Types.Mixed
  },

  // 上传信息
  uploadInfo: {
    // 上传IP
    uploadIp: String,
    // 用户代理
    userAgent: String,
    // 上传来源
    source: {
      type: String,
      enum: ['web', 'miniprogram', 'app', 'admin'],
      default: 'miniprogram'
    }
  },

  // 创建时间
  createdAt: {
    type: Date,
    default: Date.now,
    index: true
  },

  // 更新时间
  updatedAt: {
    type: Date,
    default: Date.now
  },

  // 过期时间（临时文件用）
  expiresAt: {
    type: Date,
    index: true
  },

  // 删除时间
  deletedAt: {
    type: Date,
    index: true
  }
});

// 复合索引
fileUploadSchema.index({ userId: 1, category: 1, createdAt: -1 });
fileUploadSchema.index({ status: 1, expiresAt: 1 });
fileUploadSchema.index({ fileHash: 1, status: 1 });

// 中间件：保存前处理
fileUploadSchema.pre('save', function(next) {
  this.updatedAt = new Date();

  // 根据文件类型生成访问URL
  if (this.isNew && !this.fileUrl) {
    this.fileUrl = `/uploads/${this.category}/${this.fileName}`;
  }

  next();
});

// 虚拟字段：文件扩展名
fileUploadSchema.virtual('fileExtension').get(function() {
  return path.extname(this.originalName).toLowerCase();
});

// 虚拟字段：是否为图片
fileUploadSchema.virtual('isImage').get(function() {
  const imageTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
  return imageTypes.includes(this.mimeType);
});

// 虚拟字段：文件大小显示
fileUploadSchema.virtual('fileSizeFormatted').get(function() {
  const sizes = ['B', 'KB', 'MB', 'GB'];
  if (this.fileSize === 0) return '0 B';
  const i = Math.floor(Math.log(this.fileSize) / Math.log(1024));
  return Math.round(this.fileSize / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
});

// 静态方法：生成唯一文件名
fileUploadSchema.statics.generateFileName = function(originalName, category = 'other') {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substr(2, 9);
  const ext = path.extname(originalName).toLowerCase();
  return `${category}_${timestamp}_${random}${ext}`;
};

// 静态方法：检查文件是否已存在（通过哈希）
fileUploadSchema.statics.findExistingFile = async function(fileHash, userId) {
  return await this.findOne({
    fileHash,
    userId,
    status: { $in: ['success', 'uploading'] }
  });
};

// 静态方法：获取用户文件列表
fileUploadSchema.statics.getUserFiles = async function(userId, options = {}) {
  const {
    category = null,
    status = 'success',
    page = 1,
    limit = 20,
    sortBy = 'createdAt',
    sortOrder = -1
  } = options;

  const query = { userId };
  if (category) query.category = category;
  if (status) query.status = status;

  const files = await this.find(query)
    .sort({ [sortBy]: sortOrder })
    .skip((page - 1) * limit)
    .limit(limit)
    .lean();

  const total = await this.countDocuments(query);

  return {
    files,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      pages: Math.ceil(total / limit)
    }
  };
};

// 静态方法：软删除文件
fileUploadSchema.statics.softDeleteFile = async function(fileId, userId) {
  const result = await this.updateOne(
    { _id: fileId, userId },
    {
      status: 'deleted',
      deletedAt: new Date(),
      updatedAt: new Date()
    }
  );

  return result.modifiedCount > 0;
};

// 静态方法：清理过期文件
fileUploadSchema.statics.cleanupExpiredFiles = async function() {
  const now = new Date();

  const expiredFiles = await this.find({
    expiresAt: { $lte: now },
    status: { $in: ['success', 'uploading'] }
  });

  // 更新过期文件状态
  await this.updateMany(
    {
      expiresAt: { $lte: now },
      status: { $in: ['success', 'uploading'] }
    },
    {
      status: 'deleted',
      deletedAt: now,
      updatedAt: now
    }
  );

  return expiredFiles;
};

// 静态方法：获取存储统计信息
fileUploadSchema.statics.getStorageStats = async function(userId = null) {
  const matchStage = { status: 'success' };
  if (userId) matchStage.userId = new mongoose.Types.ObjectId(userId);

  const stats = await this.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: {
          category: '$category',
          userId: userId ? '$userId' : null
        },
        count: { $sum: 1 },
        totalSize: { $sum: '$fileSize' },
        avgSize: { $avg: '$fileSize' }
      }
    },
    {
      $group: {
        _id: '$_id.category',
        count: { $sum: '$count' },
        totalSize: { $sum: '$totalSize' },
        avgSize: { $avg: '$avgSize' }
      }
    }
  ]);

  const totalStats = await this.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: null,
        totalFiles: { $sum: 1 },
        totalSize: { $sum: '$fileSize' },
        avgSize: { $avg: '$fileSize' }
      }
    }
  ]);

  return {
    byCategory: stats,
    total: totalStats[0] || { totalFiles: 0, totalSize: 0, avgSize: 0 }
  };
};

// 实例方法：生成缩略图URL
fileUploadSchema.methods.getThumbnailUrl = function(size = '200x200') {
  if (!this.isImage) return null;

  const ext = path.extname(this.fileName);
  const nameWithoutExt = path.basename(this.fileName, ext);
  return `/uploads/${this.category}/thumbnails/${nameWithoutExt}_${size}${ext}`;
};

// 实例方法：标记为已删除
fileUploadSchema.methods.markAsDeleted = async function() {
  this.status = 'deleted';
  this.deletedAt = new Date();
  this.updatedAt = new Date();
  return await this.save();
};

module.exports = mongoose.model('FileUpload', fileUploadSchema);