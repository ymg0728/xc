// 📁 文件上传控制器
const path = require('path');
const fs = require('fs').promises;
const crypto = require('crypto');
const multer = require('multer');
const sharp = require('sharp');
const FileUpload = require('../models/FileUpload');
const { CacheKeys, CacheExpiry } = require('../config/cache');
const { getRedisClient } = require('../utils/redis');

class UploadController {
  constructor() {
    this.setupMulter();
  }

  // 配置Multer
  setupMulter() {
    // 文件存储配置
    const storage = multer.diskStorage({
      destination: async (req, file, cb) => {
        const category = req.body.category || 'other';
        const uploadDir = path.join(__dirname, '../../uploads', category);

        try {
          await fs.mkdir(uploadDir, { recursive: true });
          cb(null, uploadDir);
        } catch (error) {
          cb(error);
        }
      },
      filename: (req, file, cb) => {
        const category = req.body.category || 'other';
        const fileName = FileUpload.generateFileName(file.originalname, category);
        cb(null, fileName);
      }
    });

    // 文件过滤器
    const fileFilter = (req, file, cb) => {
      const allowedTypes = {
        'avatar': ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'],
        'review': ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'],
        'product': ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'],
        'banner': ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'],
        'document': ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
        'other': ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'application/pdf']
      };

      const category = req.body.category || 'other';
      const allowed = allowedTypes[category] || allowedTypes['other'];

      if (allowed.includes(file.mimetype)) {
        cb(null, true);
      } else {
        cb(new Error(`不支持的文件类型: ${file.mimetype}，允许的类型: ${allowed.join(', ')}`));
      }
    };

    // 配置Multer实例
    this.upload = multer({
      storage: storage,
      fileFilter: fileFilter,
      limits: {
        fileSize: 10 * 1024 * 1024, // 10MB
        files: 5 // 最多5个文件
      }
    });
  }

  // 单文件上传
  async uploadSingle(req, res) {
    try {
      const uploadSingle = this.upload.single('file');

      uploadSingle(req, res, async (err) => {
        if (err) {
          console.error('文件上传错误:', err);
          return res.error(err.message || '文件上传失败', 400);
        }

        if (!req.file) {
          return res.error('没有上传文件', 400);
        }

        try {
          const fileRecord = await this.processUploadedFile(req, req.file);
          res.success({
            message: '文件上传成功',
            file: fileRecord
          }, 201);
        } catch (error) {
          console.error('处理上传文件失败:', error);
          // 删除已上传的文件
          await this.deletePhysicalFile(req.file.path);
          res.error('文件处理失败', 500);
        }
      });
    } catch (error) {
      console.error('上传文件失败:', error);
      res.error('上传文件失败', 500);
    }
  }

  // 多文件上传
  async uploadMultiple(req, res) {
    try {
      const uploadMultiple = this.upload.array('files', 5);

      uploadMultiple(req, res, async (err) => {
        if (err) {
          console.error('多文件上传错误:', err);
          return res.error(err.message || '文件上传失败', 400);
        }

        if (!req.files || req.files.length === 0) {
          return res.error('没有上传文件', 400);
        }

        try {
          const fileRecords = [];

          for (const file of req.files) {
            try {
              const fileRecord = await this.processUploadedFile(req, file);
              fileRecords.push(fileRecord);
            } catch (error) {
              console.error('处理文件失败:', error);
              // 删除已上传的文件
              await this.deletePhysicalFile(file.path);
            }
          }

          res.success({
            message: `成功上传 ${fileRecords.length} 个文件`,
            files: fileRecords,
            total: fileRecords.length
          }, 201);
        } catch (error) {
          console.error('处理上传文件失败:', error);
          // 删除所有已上传的文件
          for (const file of req.files) {
            await this.deletePhysicalFile(file.path);
          }
          res.error('文件处理失败', 500);
        }
      });
    } catch (error) {
      console.error('上传多文件失败:', error);
      res.error('上传多文件失败', 500);
    }
  }

  // 处理已上传的文件
  async processUploadedFile(req, file) {
    const { userId } = req.user;
    const {
      category = 'other',
      businessType = null,
      businessId = null,
      generateThumbnail = 'true'
    } = req.body;

    // 计算文件哈希
    const fileHash = await this.calculateFileHash(file.path);

    // 检查是否已存在相同文件
    const existingFile = await FileUpload.findExistingFile(fileHash, userId);
    if (existingFile) {
      // 删除新上传的文件
      await this.deletePhysicalFile(file.path);

      return {
        id: existingFile._id,
        fileName: existingFile.fileName,
        originalName: existingFile.originalName,
        fileUrl: existingFile.fileUrl,
        mimeType: existingFile.mimeType,
        fileSize: existingFile.fileSize,
        category: existingFile.category,
        isExisting: true,
        message: '文件已存在，返回已有文件信息'
      };
    }

    // 获取图片信息
    let imageInfo = null;
    let thumbnailUrl = null;

    if (file.mimetype.startsWith('image/')) {
      try {
        const metadata = await sharp(file.path).metadata();
        imageInfo = {
          width: metadata.width,
          height: metadata.height,
          hasThumbnail: false
        };

        // 生成缩略图
        if (generateThumbnail === 'true') {
          thumbnailUrl = await this.generateThumbnail(file.path, category, file.filename);
          imageInfo.hasThumbnail = true;
          imageInfo.thumbnailUrl = thumbnailUrl;
        }
      } catch (error) {
        console.error('获取图片信息失败:', error);
      }
    }

    // 创建文件记录
    const fileRecord = new FileUpload({
      userId,
      originalName: file.originalname,
      fileName: file.filename,
      mimeType: file.mimetype,
      fileSize: file.size,
      category,
      filePath: file.path,
      fileUrl: `/uploads/${category}/${file.filename}`,
      fileHash,
      imageInfo,
      businessInfo: {
        businessType,
        businessId,
        metadata: req.body.metadata ? JSON.parse(req.body.metadata) : {}
      },
      uploadInfo: {
        uploadIp: req.ip,
        userAgent: req.get('User-Agent'),
        source: req.body.source || 'miniprogram'
      }
    });

    await fileRecord.save();

    // 清除用户文件缓存
    const redis = getRedisClient();
    if (redis) {
      const cachePattern = `user_files:${userId}:*`;
      const keys = await redis.keys(cachePattern);
      if (keys.length > 0) {
        await redis.del(...keys);
      }
    }

    return {
      id: fileRecord._id,
      fileName: fileRecord.fileName,
      originalName: fileRecord.originalName,
      fileUrl: fileRecord.fileUrl,
      thumbnailUrl: thumbnailUrl,
      mimeType: fileRecord.mimeType,
      fileSize: fileRecord.fileSize,
      fileSizeFormatted: fileRecord.fileSizeFormatted,
      category: fileRecord.category,
      imageInfo: fileRecord.imageInfo,
      createdAt: fileRecord.createdAt,
      isExisting: false
    };
  }

  // 生成缩略图
  async generateThumbnail(filePath, category, fileName) {
    try {
      const thumbnailDir = path.join(path.dirname(filePath), 'thumbnails');
      await fs.mkdir(thumbnailDir, { recursive: true });

      const ext = path.extname(fileName);
      const nameWithoutExt = path.basename(fileName, ext);
      const thumbnailFileName = `${nameWithoutExt}_200x200${ext}`;
      const thumbnailPath = path.join(thumbnailDir, thumbnailFileName);

      await sharp(filePath)
        .resize(200, 200, {
          fit: 'inside',
          withoutEnlargement: true
        })
        .jpeg({ quality: 80 })
        .toFile(thumbnailPath);

      return `/uploads/${category}/thumbnails/${thumbnailFileName}`;
    } catch (error) {
      console.error('生成缩略图失败:', error);
      return null;
    }
  }

  // 计算文件哈希
  async calculateFileHash(filePath) {
    try {
      const fileData = await fs.readFile(filePath);
      return crypto.createHash('md5').update(fileData).digest('hex');
    } catch (error) {
      console.error('计算文件哈希失败:', error);
      return Date.now().toString(); // 降级方案
    }
  }

  // 获取用户文件列表
  async getUserFiles(req, res) {
    try {
      const { userId } = req.user;
      const {
        category = null,
        page = 1,
        pageSize = 20,
        sortBy = 'createdAt',
        sortOrder = 'desc'
      } = req.query;

      // 检查缓存
      const redis = getRedisClient();
      const cacheKey = `user_files:${userId}:${category || 'all'}:${page}:${pageSize}:${sortBy}:${sortOrder}`;

      if (redis) {
        const cached = await redis.get(cacheKey);
        if (cached) {
          return res.success(JSON.parse(cached));
        }
      }

      // 获取文件列表
      const result = await FileUpload.getUserFiles(userId, {
        category,
        page: parseInt(page),
        limit: parseInt(pageSize),
        sortBy,
        sortOrder: sortOrder === 'desc' ? -1 : 1
      });

      // 格式化文件信息
      const formattedFiles = result.files.map(file => ({
        id: file._id,
        fileName: file.fileName,
        originalName: file.originalName,
        fileUrl: file.fileUrl,
        thumbnailUrl: file.imageInfo?.thumbnailUrl,
        mimeType: file.mimeType,
        fileSize: file.fileSize,
        fileSizeFormatted: this.formatFileSize(file.fileSize),
        category: file.category,
        imageInfo: file.imageInfo,
        businessInfo: file.businessInfo,
        status: file.status,
        createdAt: file.createdAt,
        isImage: file.mimeType.startsWith('image/')
      }));

      const response = {
        files: formattedFiles,
        pagination: result.pagination
      };

      // 缓存结果
      if (redis) {
        await redis.setex(cacheKey, CacheExpiry.MEDIUM, JSON.stringify(response));
      }

      res.success(response);
    } catch (error) {
      console.error('获取用户文件列表失败:', error);
      res.error('获取文件列表失败', 500);
    }
  }

  // 获取文件详情
  async getFileDetail(req, res) {
    try {
      const { userId } = req.user;
      const { fileId } = req.params;

      const file = await FileUpload.findOne({
        _id: fileId,
        userId,
        status: { $ne: 'deleted' }
      });

      if (!file) {
        return res.error('文件不存在', 404);
      }

      const fileInfo = {
        id: file._id,
        fileName: file.fileName,
        originalName: file.originalName,
        fileUrl: file.fileUrl,
        thumbnailUrl: file.imageInfo?.thumbnailUrl,
        mimeType: file.mimeType,
        fileSize: file.fileSize,
        fileSizeFormatted: file.fileSizeFormatted,
        category: file.category,
        imageInfo: file.imageInfo,
        businessInfo: file.businessInfo,
        status: file.status,
        createdAt: file.createdAt,
        updatedAt: file.updatedAt,
        isImage: file.isImage
      };

      res.success({ file: fileInfo });
    } catch (error) {
      console.error('获取文件详情失败:', error);
      res.error('获取文件详情失败', 500);
    }
  }

  // 删除文件
  async deleteFile(req, res) {
    try {
      const { userId } = req.user;
      const { fileId } = req.params;

      const file = await FileUpload.findOne({
        _id: fileId,
        userId,
        status: { $ne: 'deleted' }
      });

      if (!file) {
        return res.error('文件不存在', 404);
      }

      // 软删除文件记录
      await file.markAsDeleted();

      // 清除用户文件缓存
      const redis = getRedisClient();
      if (redis) {
        const cachePattern = `user_files:${userId}:*`;
        const keys = await redis.keys(cachePattern);
        if (keys.length > 0) {
          await redis.del(...keys);
        }
      }

      res.success({
        message: '文件删除成功',
        fileId: file._id
      });
    } catch (error) {
      console.error('删除文件失败:', error);
      res.error('删除文件失败', 500);
    }
  }

  // 获取存储统计信息
  async getStorageStats(req, res) {
    try {
      const { userId } = req.user;

      // 检查缓存
      const redis = getRedisClient();
      const cacheKey = `storage_stats:${userId}`;

      if (redis) {
        const cached = await redis.get(cacheKey);
        if (cached) {
          return res.success(JSON.parse(cached));
        }
      }

      // 获取统计信息
      const stats = await FileUpload.getStorageStats(userId);

      const response = {
        total: {
          files: stats.total.totalFiles,
          size: stats.total.totalSize,
          sizeFormatted: this.formatFileSize(stats.total.totalSize),
          avgSize: Math.round(stats.total.avgSize || 0),
          avgSizeFormatted: this.formatFileSize(stats.total.avgSize || 0)
        },
        byCategory: stats.byCategory.map(cat => ({
          category: cat._id,
          count: cat.count,
          size: cat.totalSize,
          sizeFormatted: this.formatFileSize(cat.totalSize),
          avgSize: Math.round(cat.avgSize),
          avgSizeFormatted: this.formatFileSize(cat.avgSize)
        }))
      };

      // 缓存结果
      if (redis) {
        await redis.setex(cacheKey, CacheExpiry.LONG, JSON.stringify(response));
      }

      res.success(response);
    } catch (error) {
      console.error('获取存储统计失败:', error);
      res.error('获取存储统计失败', 500);
    }
  }

  // 清理过期文件
  async cleanupExpiredFiles(req, res) {
    try {
      const expiredFiles = await FileUpload.cleanupExpiredFiles();

      // 删除物理文件
      for (const file of expiredFiles) {
        await this.deletePhysicalFile(file.filePath);

        // 删除缩略图
        if (file.imageInfo?.thumbnailUrl) {
          const thumbnailPath = path.join(__dirname, '../../', file.imageInfo.thumbnailUrl);
          await this.deletePhysicalFile(thumbnailPath);
        }
      }

      res.success({
        message: '过期文件清理完成',
        cleanedFiles: expiredFiles.length
      });
    } catch (error) {
      console.error('清理过期文件失败:', error);
      res.error('清理过期文件失败', 500);
    }
  }

  // 删除物理文件
  async deletePhysicalFile(filePath) {
    try {
      await fs.unlink(filePath);
    } catch (error) {
      console.error('删除物理文件失败:', error);
    }
  }

  // 格式化文件大小
  formatFileSize(bytes) {
    const sizes = ['B', 'KB', 'MB', 'GB'];
    if (bytes === 0) return '0 B';
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  }
}

module.exports = new UploadController();