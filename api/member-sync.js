// 会员系统前后台数据同步API
const express = require('express');
const router = express.Router();

// 模拟数据库存储
let memberLevels = [
  {
    id: 1,
    level: 'bronze',
    name: '青铜会员',
    icon: '🥉',
    color: '#CD7F32',
    upgradeAmount: 0,
    discount: 9.9, // 后台使用"折"表示
    pointsMultiplier: 1.0,
    memberCount: 1248,
    monthlyGrowth: 156,
    avgSpending: 89.50,
    status: 'active',
    isDefault: true,
    description: '新用户默认等级，享受基础会员权益',
    privileges: ['生日特权', '积分奖励', '专属客服']
  },
  {
    id: 2,
    level: 'silver',
    name: '白银会员',
    icon: '🥈',
    color: '#C0C0C0',
    upgradeAmount: 1000,
    discount: 9.5,
    pointsMultiplier: 1.2,
    memberCount: 892,
    monthlyGrowth: 89,
    avgSpending: 234.80,
    status: 'active',
    isDefault: false,
    description: '消费满1000元即可升级，享受更多优惠特权',
    privileges: ['生日特权', '积分奖励', '专属客服', '免运费', '优先发货']
  },
  {
    id: 3,
    level: 'gold',
    name: '黄金会员',
    icon: '🥇',
    color: '#FFD700',
    upgradeAmount: 5000,
    discount: 9.0,
    pointsMultiplier: 1.5,
    memberCount: 456,
    monthlyGrowth: 45,
    avgSpending: 567.20,
    status: 'active',
    isDefault: false,
    description: '高级会员享受黄金特权，购物更划算',
    privileges: ['生日特权', '积分奖励', '专属客服', '免运费', '优先发货', '专属折扣', '节日礼品']
  },
  {
    id: 4,
    level: 'platinum',
    name: '铂金会员',
    icon: '💎',
    color: '#E5E4E2',
    upgradeAmount: 15000,
    discount: 8.5,
    pointsMultiplier: 2.0,
    memberCount: 123,
    monthlyGrowth: 12,
    avgSpending: 1234.50,
    status: 'active',
    isDefault: false,
    description: '顶级会员享受铂金尊贵特权，购物体验全面升级',
    privileges: ['生日特权', '积分奖励', '专属客服', '免运费', '优先发货', '专属折扣', '节日礼品', '尊享服务', '优先退换']
  }
];

// 折扣格式转换工具
const convertDiscountFormat = {
  // 后台"折"转前台乘法形式 (9.5折 -> 0.95)
  toMultiplier: (discount) => discount / 10,
  // 前台乘法形式转后台"折" (0.95 -> 9.5折)
  toDiscount: (multiplier) => multiplier * 10
};

// 🔄 获取所有会员等级 (给前台使用)
router.get('/levels', (req, res) => {
  try {
    console.log('📋 前台请求会员等级配置');

    // 转换为前台格式
    const frontendLevels = memberLevels.map(level => ({
      id: level.id,
      level: level.level,
      name: level.name,
      icon: level.icon,
      color: level.color,
      discount: convertDiscountFormat.toMultiplier(level.discount), // 转换为乘法形式
      pointsMultiplier: level.pointsMultiplier,
      privileges: level.privileges,
      requirements: {
        totalSpent: level.upgradeAmount,
        orderCount: 0,
        points: 0
      },
      description: level.description
    }));

    res.json({
      success: true,
      message: '会员等级配置获取成功',
      data: frontendLevels
    });
  } catch (error) {
    console.error('❌ 获取会员等级失败:', error);
    res.status(500).json({
      success: false,
      message: '获取会员等级失败',
      error: error.message
    });
  }
});

// 🔄 获取会员等级管理数据 (给后台使用)
router.get('/admin/levels', (req, res) => {
  try {
    console.log('📋 后台请求会员等级管理数据');

    res.json({
      success: true,
      message: '会员等级管理数据获取成功',
      data: memberLevels
    });
  } catch (error) {
    console.error('❌ 获取会员等级管理数据失败:', error);
    res.status(500).json({
      success: false,
      message: '获取会员等级管理数据失败',
      error: error.message
    });
  }
});

// 🔄 更新会员等级 (后台操作，同步到前台)
router.put('/admin/levels/:id', (req, res) => {
  try {
    const levelId = parseInt(req.params.id);
    const updateData = req.body;

    console.log(`📝 后台更新会员等级 ID: ${levelId}`, updateData);

    const levelIndex = memberLevels.findIndex(level => level.id === levelId);
    if (levelIndex === -1) {
      return res.status(404).json({
        success: false,
        message: '会员等级不存在'
      });
    }

    // 更新会员等级数据
    memberLevels[levelIndex] = {
      ...memberLevels[levelIndex],
      ...updateData,
      id: levelId // 确保ID不被修改
    };

    // 🔄 通过WebSocket通知前台同步更新
    const { notifyFrontendSync } = require('./websocket-server');
    notifyFrontendSync('member_level_updated', {
      id: levelId,
      level: memberLevels[levelIndex].level,
      name: memberLevels[levelIndex].name,
      discount: convertDiscountFormat.toMultiplier(memberLevels[levelIndex].discount),
      privileges: memberLevels[levelIndex].privileges,
      description: memberLevels[levelIndex].description
    });

    res.json({
      success: true,
      message: '会员等级更新成功，已同步到前台',
      data: memberLevels[levelIndex]
    });
  } catch (error) {
    console.error('❌ 更新会员等级失败:', error);
    res.status(500).json({
      success: false,
      message: '更新会员等级失败',
      error: error.message
    });
  }
});

// 🔄 添加新会员等级
router.post('/admin/levels', (req, res) => {
  try {
    const newLevel = req.body;
    console.log('➕ 后台添加新会员等级', newLevel);

    // 生成新ID
    const newId = Math.max(...memberLevels.map(l => l.id)) + 1;
    const levelData = {
      id: newId,
      memberCount: 0,
      monthlyGrowth: 0,
      avgSpending: 0,
      status: 'active',
      isDefault: false,
      ...newLevel
    };

    memberLevels.push(levelData);

    // 通知前台同步
    const { notifyFrontendSync } = require('./websocket-server');
    notifyFrontendSync('member_level_added', {
      id: newId,
      level: levelData.level,
      name: levelData.name,
      discount: convertDiscountFormat.toMultiplier(levelData.discount),
      privileges: levelData.privileges,
      description: levelData.description
    });

    res.json({
      success: true,
      message: '会员等级添加成功，已同步到前台',
      data: levelData
    });
  } catch (error) {
    console.error('❌ 添加会员等级失败:', error);
    res.status(500).json({
      success: false,
      message: '添加会员等级失败',
      error: error.message
    });
  }
});

// 🔄 删除会员等级
router.delete('/admin/levels/:id', (req, res) => {
  try {
    const levelId = parseInt(req.params.id);
    console.log(`🗑️ 后台删除会员等级 ID: ${levelId}`);

    const levelIndex = memberLevels.findIndex(level => level.id === levelId);
    if (levelIndex === -1) {
      return res.status(404).json({
        success: false,
        message: '会员等级不存在'
      });
    }

    // 检查是否为默认等级
    if (memberLevels[levelIndex].isDefault) {
      return res.status(400).json({
        success: false,
        message: '无法删除默认会员等级'
      });
    }

    const deletedLevel = memberLevels.splice(levelIndex, 1)[0];

    // 通知前台同步
    const { notifyFrontendSync } = require('./websocket-server');
    notifyFrontendSync('member_level_deleted', {
      id: levelId,
      level: deletedLevel.level
    });

    res.json({
      success: true,
      message: '会员等级删除成功，已同步到前台',
      data: deletedLevel
    });
  } catch (error) {
    console.error('❌ 删除会员等级失败:', error);
    res.status(500).json({
      success: false,
      message: '删除会员等级失败',
      error: error.message
    });
  }
});

// 🔄 获取单个会员等级详情
router.get('/levels/:level', (req, res) => {
  try {
    const levelCode = req.params.level;
    console.log(`📋 前台请求会员等级详情: ${levelCode}`);

    const level = memberLevels.find(l => l.level === levelCode);
    if (!level) {
      return res.status(404).json({
        success: false,
        message: '会员等级不存在'
      });
    }

    // 转换为前台格式
    const frontendLevel = {
      id: level.id,
      level: level.level,
      name: level.name,
      icon: level.icon,
      color: level.color,
      discount: convertDiscountFormat.toMultiplier(level.discount),
      pointsMultiplier: level.pointsMultiplier,
      privileges: level.privileges,
      requirements: {
        totalSpent: level.upgradeAmount,
        orderCount: 0,
        points: 0
      },
      description: level.description
    };

    res.json({
      success: true,
      message: '会员等级详情获取成功',
      data: frontendLevel
    });
  } catch (error) {
    console.error('❌ 获取会员等级详情失败:', error);
    res.status(500).json({
      success: false,
      message: '获取会员等级详情失败',
      error: error.message
    });
  }
});

// 🔄 检查用户会员等级升级
router.post('/check-upgrade', (req, res) => {
  try {
    const { userId, totalSpent, orderCount, points } = req.body;
    console.log(`🔍 检查用户会员等级升级: ${userId}`, { totalSpent, orderCount, points });

    // 根据消费金额确定会员等级
    let targetLevel = 'bronze';
    for (let i = memberLevels.length - 1; i >= 0; i--) {
      if (totalSpent >= memberLevels[i].upgradeAmount) {
        targetLevel = memberLevels[i].level;
        break;
      }
    }

    const level = memberLevels.find(l => l.level === targetLevel);
    const frontendLevel = {
      id: level.id,
      level: level.level,
      name: level.name,
      icon: level.icon,
      color: level.color,
      discount: convertDiscountFormat.toMultiplier(level.discount),
      pointsMultiplier: level.pointsMultiplier,
      privileges: level.privileges,
      requirements: {
        totalSpent: level.upgradeAmount,
        orderCount: 0,
        points: 0
      },
      description: level.description
    };

    res.json({
      success: true,
      message: '会员等级检查完成',
      data: {
        currentLevel: targetLevel,
        levelInfo: frontendLevel,
        upgraded: false // 这里可以添加升级逻辑
      }
    });
  } catch (error) {
    console.error('❌ 检查会员等级升级失败:', error);
    res.status(500).json({
      success: false,
      message: '检查会员等级升级失败',
      error: error.message
    });
  }
});

module.exports = router;