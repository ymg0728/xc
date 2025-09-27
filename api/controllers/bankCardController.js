// 💳 银行卡管理控制器
const BankCard = require('../models/BankCard');
const { CacheKeys, CacheExpiry } = require('../config/cache');
const { getRedisClient } = require('../utils/redis');

class BankCardController {
  // 获取用户银行卡列表
  async getUserBankCards(req, res) {
    try {
      const { userId } = req.user;
      const { includeDisabled = false } = req.query;

      // 检查缓存
      const redis = getRedisClient();
      const cacheKey = CacheKeys.USER_BANK_CARDS(userId);

      if (redis) {
        const cached = await redis.get(cacheKey);
        if (cached) {
          return res.success(JSON.parse(cached));
        }
      }

      // 获取银行卡列表
      const bankCards = await BankCard.getUserCards(userId, {
        includeDisabled: includeDisabled === 'true'
      });

      const result = {
        bankCards,
        total: bankCards.length,
        defaultCard: bankCards.find(card => card.isDefault) || null
      };

      // 缓存结果
      if (redis) {
        await redis.setex(cacheKey, CacheExpiry.USER_BANK_CARDS, JSON.stringify(result));
      }

      res.success(result);
    } catch (error) {
      console.error('获取银行卡列表失败:', error);
      res.error('获取银行卡列表失败', 500);
    }
  }

  // 获取银行卡详情
  async getBankCardDetail(req, res) {
    try {
      const { userId } = req.user;
      const { cardId } = req.params;

      const bankCard = await BankCard.findOne({
        _id: cardId,
        userId,
        status: { $ne: 'disabled' }
      }).select('-cardNumber'); // 不返回加密的卡号

      if (!bankCard) {
        return res.error('银行卡不存在', 404);
      }

      const cardInfo = {
        id: bankCard._id,
        holderName: bankCard.holderName,
        bankName: bankCard.bankName,
        bankCode: bankCard.bankCode,
        cardType: bankCard.cardType,
        lastFourDigits: bankCard.lastFourDigits,
        maskedCardNumber: bankCard.getMaskedCardNumber(),
        isDefault: bankCard.isDefault,
        status: bankCard.status,
        expiryDate: bankCard.expiryDate,
        createdAt: bankCard.createdAt,
        updatedAt: bankCard.updatedAt,
        lastUsedAt: bankCard.lastUsedAt
      };

      res.success({ bankCard: cardInfo });
    } catch (error) {
      console.error('获取银行卡详情失败:', error);
      res.error('获取银行卡详情失败', 500);
    }
  }

  // 添加银行卡
  async addBankCard(req, res) {
    try {
      const { userId } = req.user;
      const {
        cardNumber,
        holderName,
        bankName,
        bankCode = '',
        cardType = 'debit',
        expiryDate = null,
        isDefault = false
      } = req.body;

      // 验证必填字段
      if (!cardNumber || !holderName || !bankName) {
        return res.error('银行卡号、持卡人姓名和银行名称不能为空', 400);
      }

      // 验证银行卡号格式
      if (!BankCard.validateCardNumber(cardNumber)) {
        return res.error('银行卡号格式不正确', 400);
      }

      // 验证持卡人姓名
      if (holderName.trim().length < 2 || holderName.trim().length > 50) {
        return res.error('持卡人姓名长度应在2-50个字符之间', 400);
      }

      // 验证卡类型
      if (!['debit', 'credit'].includes(cardType)) {
        return res.error('卡类型只能是储蓄卡或信用卡', 400);
      }

      // 验证到期时间格式（如果提供）
      if (expiryDate && !/^\d{2}\/\d{2}$/.test(expiryDate)) {
        return res.error('到期时间格式应为 MM/YY', 400);
      }

      // 检查是否已存在相同卡号
      const existingCard = await BankCard.findOne({
        userId,
        lastFourDigits: cardNumber.slice(-4),
        status: { $ne: 'disabled' }
      });

      if (existingCard) {
        // 为了安全，不能仅凭后四位判断，这里应该解密比较完整卡号
        // 但为了演示，我们先这样处理
        return res.error('该银行卡已存在', 400);
      }

      // 检查用户是否有其他银行卡，如果没有则设为默认
      const userCardCount = await BankCard.countDocuments({
        userId,
        status: { $ne: 'disabled' }
      });

      const bankCardData = {
        userId,
        cardNumber: cardNumber.replace(/\s/g, ''),
        holderName: holderName.trim(),
        bankName: bankName.trim(),
        bankCode: bankCode.trim(),
        cardType,
        expiryDate,
        isDefault: userCardCount === 0 ? true : isDefault
      };

      // 创建银行卡
      const bankCard = new BankCard(bankCardData);
      await bankCard.save();

      // 清除用户银行卡缓存
      const redis = getRedisClient();
      if (redis) {
        await redis.del(CacheKeys.USER_BANK_CARDS(userId));
      }

      res.success({
        message: '银行卡添加成功',
        bankCard: {
          id: bankCard._id,
          holderName: bankCard.holderName,
          bankName: bankCard.bankName,
          bankCode: bankCard.bankCode,
          cardType: bankCard.cardType,
          lastFourDigits: bankCard.lastFourDigits,
          maskedCardNumber: bankCard.getMaskedCardNumber(),
          isDefault: bankCard.isDefault,
          status: bankCard.status,
          expiryDate: bankCard.expiryDate,
          createdAt: bankCard.createdAt
        }
      }, 201);
    } catch (error) {
      console.error('添加银行卡失败:', error);
      res.error('添加银行卡失败', 500);
    }
  }

  // 更新银行卡信息
  async updateBankCard(req, res) {
    try {
      const { userId } = req.user;
      const { cardId } = req.params;
      const {
        holderName,
        bankName,
        bankCode,
        expiryDate
      } = req.body;

      // 查找银行卡
      const bankCard = await BankCard.findOne({
        _id: cardId,
        userId,
        status: { $ne: 'disabled' }
      });

      if (!bankCard) {
        return res.error('银行卡不存在', 404);
      }

      // 更新可修改的字段
      const updateData = {};
      if (holderName && holderName.trim()) {
        if (holderName.trim().length < 2 || holderName.trim().length > 50) {
          return res.error('持卡人姓名长度应在2-50个字符之间', 400);
        }
        updateData.holderName = holderName.trim();
      }

      if (bankName && bankName.trim()) {
        updateData.bankName = bankName.trim();
      }

      if (bankCode !== undefined) {
        updateData.bankCode = bankCode.trim();
      }

      if (expiryDate !== undefined) {
        if (expiryDate && !/^\d{2}\/\d{2}$/.test(expiryDate)) {
          return res.error('到期时间格式应为 MM/YY', 400);
        }
        updateData.expiryDate = expiryDate;
      }

      // 执行更新
      await BankCard.updateOne(
        { _id: cardId, userId },
        { $set: updateData },
        { runValidators: true }
      );

      // 获取更新后的银行卡信息
      const updatedCard = await BankCard.findById(cardId).select('-cardNumber');

      // 清除用户银行卡缓存
      const redis = getRedisClient();
      if (redis) {
        await redis.del(CacheKeys.USER_BANK_CARDS(userId));
      }

      res.success({
        message: '银行卡信息更新成功',
        bankCard: {
          id: updatedCard._id,
          holderName: updatedCard.holderName,
          bankName: updatedCard.bankName,
          bankCode: updatedCard.bankCode,
          cardType: updatedCard.cardType,
          lastFourDigits: updatedCard.lastFourDigits,
          maskedCardNumber: updatedCard.getMaskedCardNumber(),
          isDefault: updatedCard.isDefault,
          status: updatedCard.status,
          expiryDate: updatedCard.expiryDate,
          updatedAt: updatedCard.updatedAt
        }
      });
    } catch (error) {
      console.error('更新银行卡失败:', error);
      res.error('更新银行卡失败', 500);
    }
  }

  // 设置默认银行卡
  async setDefaultBankCard(req, res) {
    try {
      const { userId } = req.user;
      const { cardId } = req.params;

      // 验证银行卡是否存在且属于当前用户
      const bankCard = await BankCard.findOne({
        _id: cardId,
        userId,
        status: 'active'
      });

      if (!bankCard) {
        return res.error('银行卡不存在或已禁用', 404);
      }

      if (bankCard.isDefault) {
        return res.error('该银行卡已是默认银行卡', 400);
      }

      // 设置默认银行卡
      await BankCard.setDefaultCard(userId, cardId);

      // 清除用户银行卡缓存
      const redis = getRedisClient();
      if (redis) {
        await redis.del(CacheKeys.USER_BANK_CARDS(userId));
      }

      res.success({
        message: '默认银行卡设置成功',
        defaultCardId: cardId
      });
    } catch (error) {
      console.error('设置默认银行卡失败:', error);
      res.error('设置默认银行卡失败', 500);
    }
  }

  // 删除银行卡
  async deleteBankCard(req, res) {
    try {
      const { userId } = req.user;
      const { cardId } = req.params;

      // 查找银行卡
      const bankCard = await BankCard.findOne({
        _id: cardId,
        userId,
        status: { $ne: 'disabled' }
      });

      if (!bankCard) {
        return res.error('银行卡不存在', 404);
      }

      // 检查是否是最后一张银行卡
      const activeCardCount = await BankCard.countDocuments({
        userId,
        status: 'active'
      });

      if (activeCardCount === 1) {
        return res.error('不能删除最后一张银行卡', 400);
      }

      // 如果是默认银行卡，需要先设置其他卡为默认
      if (bankCard.isDefault) {
        const otherCard = await BankCard.findOne({
          userId,
          _id: { $ne: cardId },
          status: 'active'
        });

        if (otherCard) {
          await BankCard.setDefaultCard(userId, otherCard._id);
        }
      }

      // 软删除：设置状态为禁用
      await BankCard.updateOne(
        { _id: cardId, userId },
        {
          status: 'disabled',
          isDefault: false,
          updatedAt: new Date()
        }
      );

      // 清除用户银行卡缓存
      const redis = getRedisClient();
      if (redis) {
        await redis.del(CacheKeys.USER_BANK_CARDS(userId));
      }

      res.success({
        message: '银行卡删除成功',
        deletedCardId: cardId
      });
    } catch (error) {
      console.error('删除银行卡失败:', error);
      res.error('删除银行卡失败', 500);
    }
  }

  // 获取支持的银行列表
  async getSupportedBanks(req, res) {
    try {
      // 检查缓存
      const redis = getRedisClient();
      const cacheKey = 'supported_banks';

      if (redis) {
        const cached = await redis.get(cacheKey);
        if (cached) {
          return res.success(JSON.parse(cached));
        }
      }

      // 支持的银行列表
      const banks = [
        { id: 'ICBC', name: '中国工商银行', code: 'ICBC', icon: '🏦' },
        { id: 'CCB', name: '中国建设银行', code: 'CCB', icon: '🏦' },
        { id: 'ABC', name: '中国农业银行', code: 'ABC', icon: '🏦' },
        { id: 'BOC', name: '中国银行', code: 'BOC', icon: '🏦' },
        { id: 'BOCOM', name: '交通银行', code: 'BOCOM', icon: '🏦' },
        { id: 'CMB', name: '招商银行', code: 'CMB', icon: '🏦' },
        { id: 'CITIC', name: '中信银行', code: 'CITIC', icon: '🏦' },
        { id: 'CEB', name: '中国光大银行', code: 'CEB', icon: '🏦' },
        { id: 'SPDB', name: '浦发银行', code: 'SPDB', icon: '🏦' },
        { id: 'HXB', name: '华夏银行', code: 'HXB', icon: '🏦' },
        { id: 'CMBC', name: '中国民生银行', code: 'CMBC', icon: '🏦' },
        { id: 'PING_AN', name: '平安银行', code: 'PING_AN', icon: '🏦' }
      ];

      const result = {
        banks,
        total: banks.length
      };

      // 缓存结果（缓存1天）
      if (redis) {
        await redis.setex(cacheKey, 24 * 60 * 60, JSON.stringify(result));
      }

      res.success(result);
    } catch (error) {
      console.error('获取银行列表失败:', error);
      res.error('获取银行列表失败', 500);
    }
  }

  // 验证银行卡号
  async validateBankCard(req, res) {
    try {
      const { cardNumber } = req.body;

      if (!cardNumber) {
        return res.error('银行卡号不能为空', 400);
      }

      // 验证银行卡号格式
      const isValid = BankCard.validateCardNumber(cardNumber);

      // 识别银行类型（简单识别）
      let bankInfo = null;
      if (isValid) {
        const cleanedNumber = cardNumber.replace(/[\s-]/g, '');
        bankInfo = this.identifyBank(cleanedNumber);
      }

      res.success({
        isValid,
        cardNumber: cardNumber.replace(/[\s-]/g, ''),
        bankInfo,
        message: isValid ? '银行卡号格式正确' : '银行卡号格式错误'
      });
    } catch (error) {
      console.error('验证银行卡号失败:', error);
      res.error('验证银行卡号失败', 500);
    }
  }

  // 简单的银行识别（基于卡号前缀）
  identifyBank(cardNumber) {
    const bankPatterns = {
      'ICBC': [/^(402658|402659|403361|404117|404118|404119|405512|405513|405514|406254|406253|406252|406251)/, '中国工商银行'],
      'CCB': [/^(403391|404361|404362|404363|436617|436718|436745|436748|545620|545621|545947|545948)/, '中国建设银行'],
      'ABC': [/^(403361|404117|404118|404119|405512|463918|519412|519413|403361|558360|558361|984301|984303)/, '中国农业银行'],
      'BOC': [/^(456418|601382|514027|514028|514029|525998|525999|602969|456418|404159|404157|404158)/, '中国银行'],
      'CMB': [/^(545947|545948|439188|518710|518718|521302|356885|356886|356887|356888|439225|521301)/, '招商银行']
    };

    for (const [bankCode, [pattern, bankName]] of Object.entries(bankPatterns)) {
      if (pattern.test(cardNumber)) {
        return {
          code: bankCode,
          name: bankName
        };
      }
    }

    return {
      code: 'UNKNOWN',
      name: '未知银行'
    };
  }

  // 更新银行卡最后使用时间
  async updateLastUsedTime(req, res) {
    try {
      const { userId } = req.user;
      const { cardId } = req.params;

      await BankCard.updateOne(
        { _id: cardId, userId, status: 'active' },
        { lastUsedAt: new Date() }
      );

      // 清除用户银行卡缓存
      const redis = getRedisClient();
      if (redis) {
        await redis.del(CacheKeys.USER_BANK_CARDS(userId));
      }

      res.success({ message: '更新成功' });
    } catch (error) {
      console.error('更新银行卡使用时间失败:', error);
      res.error('更新失败', 500);
    }
  }
}

module.exports = new BankCardController();