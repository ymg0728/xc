// 💳 银行卡管理路由
const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/wechatAuth');

// 导入控制器
const bankCardController = require('../controllers/bankCardController');

// ===== 银行卡管理 =====

// 获取用户银行卡列表
router.get('/', auth, bankCardController.getUserBankCards);

// 获取银行卡详情
router.get('/:cardId', auth, bankCardController.getBankCardDetail);

// 添加银行卡
router.post('/', auth, bankCardController.addBankCard);

// 更新银行卡信息
router.put('/:cardId', auth, bankCardController.updateBankCard);

// 设置默认银行卡
router.put('/:cardId/default', auth, bankCardController.setDefaultBankCard);

// 删除银行卡
router.delete('/:cardId', auth, bankCardController.deleteBankCard);

// 更新银行卡最后使用时间
router.put('/:cardId/last-used', auth, bankCardController.updateLastUsedTime);

// ===== 辅助功能 =====

// 获取支持的银行列表
router.get('/meta/banks', bankCardController.getSupportedBanks);

// 验证银行卡号
router.post('/validate', bankCardController.validateBankCard);

module.exports = router;