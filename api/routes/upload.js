// 📁 文件上传路由
const express = require('express');
const router = express.Router();
const { auth, adminAuth } = require('../middleware/wechatAuth');

// 导入控制器
const uploadController = require('../controllers/uploadController');

// ===== 文件上传 =====

// 单文件上传
router.post('/single', auth, uploadController.uploadSingle);

// 多文件上传
router.post('/multiple', auth, uploadController.uploadMultiple);

// ===== 文件管理 =====

// 获取用户文件列表
router.get('/files', auth, uploadController.getUserFiles);

// 获取文件详情
router.get('/files/:fileId', auth, uploadController.getFileDetail);

// 删除文件
router.delete('/files/:fileId', auth, uploadController.deleteFile);

// 获取存储统计信息
router.get('/stats', auth, uploadController.getStorageStats);

// ===== 管理员功能 =====

// 清理过期文件
router.post('/cleanup', adminAuth, uploadController.cleanupExpiredFiles);

module.exports = router;