// 📱 用户管理控制器
const User = require('../models/User');
const Address = require('../models/Address');
const Favorite = require('../models/Favorite');
const BankCard = require('../models/BankCard');
const Coupon = require('../models/Coupon');
const UserCoupon = require('../models/UserCoupon');
const BalanceRecord = require('../models/BalanceRecord');
const logger = require('../utils/logger');
const { cache, CacheKeys, CacheExpiry } = require('../utils/redis');

class UserController {
  // 📋 获取用户信息
  async getProfile(req, res) {
    try {
      const userId = req.user.id;

      // 先从缓存获取
      const cacheKey = CacheKeys.USER_INFO(userId);
      let userInfo = await cache.get(cacheKey);

      if (!userInfo) {
        // 从数据库获取用户完整信息
        userInfo = await User.findById(userId)
          .select('-password -sessionKey')
          .lean();

        if (!userInfo) {
          return res.error('用户不存在', 404);
        }

        // 缓存用户信息
        await cache.set(cacheKey, userInfo, CacheExpiry.USER_INFO);
      }

      // 计算用户统计信息
      const stats = await this.calculateUserStats(userId);

      res.success({
        ...userInfo,
        stats
      }, '获取用户信息成功');

    } catch (error) {
      logger.error('获取用户信息失败:', error);
      res.error('获取用户信息失败');
    }
  }

  // ✏️ 更新用户信息
  async updateProfile(req, res) {
    try {
      const userId = req.user.id;
      const updateData = req.body;

      // 验证更新数据
      const allowedFields = ['nickname', 'phone', 'gender', 'birthday', 'bio'];
      const filteredData = {};

      allowedFields.forEach(field => {
        if (updateData.hasOwnProperty(field)) {
          filteredData[field] = updateData[field];
        }
      });

      if (Object.keys(filteredData).length === 0) {
        return res.error('没有可更新的字段');
      }

      // 更新用户信息
      const updatedUser = await User.findByIdAndUpdate(
        userId,
        {
          ...filteredData,
          updatedAt: new Date()
        },
        { new: true, runValidators: true }
      ).select('-password -sessionKey');

      if (!updatedUser) {
        return res.error('用户不存在', 404);
      }

      // 清除缓存
      const cacheKey = CacheKeys.USER_INFO(userId);
      await cache.del(cacheKey);

      res.success(updatedUser, '用户信息更新成功');

    } catch (error) {
      logger.error('更新用户信息失败:', error);
      res.error('更新用户信息失败');
    }
  }

  // 📷 上传头像
  async uploadAvatar(req, res) {
    try {
      const userId = req.user.id;
      const { avatarUrl } = req.body;

      if (!avatarUrl) {
        return res.error('头像URL不能为空');
      }

      // 更新用户头像
      const updatedUser = await User.findByIdAndUpdate(
        userId,
        {
          avatarUrl,
          updatedAt: new Date()
        },
        { new: true, runValidators: true }
      ).select('-password -sessionKey');

      if (!updatedUser) {
        return res.error('用户不存在', 404);
      }

      // 清除缓存
      const cacheKey = CacheKeys.USER_INFO(userId);
      await cache.del(cacheKey);

      res.success({
        avatarUrl: updatedUser.avatarUrl
      }, '头像更新成功');

    } catch (error) {
      logger.error('上传头像失败:', error);
      res.error('上传头像失败');
    }
  }

  // 📍 获取收货地址列表
  async getAddresses(req, res) {
    try {
      const userId = req.user.id;

      const addresses = await Address.find({ userId })
        .sort({ isDefault: -1, createdAt: -1 })
        .lean();

      res.success(addresses, '获取地址列表成功');

    } catch (error) {
      logger.error('获取地址列表失败:', error);
      res.error('获取地址列表失败');
    }
  }

  // ➕ 添加收货地址
  async addAddress(req, res) {
    try {
      const userId = req.user.id;
      const addressData = req.body;

      // 验证必填字段
      const requiredFields = ['receiverName', 'phone', 'province', 'city', 'district', 'detail'];
      for (const field of requiredFields) {
        if (!addressData[field]) {
          return res.error(`${field}不能为空`);
        }
      }

      // 如果设置为默认地址，先取消其他默认地址
      if (addressData.isDefault) {
        await Address.updateMany(
          { userId },
          { isDefault: false }
        );
      }

      // 创建新地址
      const newAddress = new Address({
        ...addressData,
        userId
      });

      const savedAddress = await newAddress.save();

      res.success(savedAddress, '添加地址成功');

    } catch (error) {
      logger.error('添加地址失败:', error);
      res.error('添加地址失败');
    }
  }

  // ✏️ 更新收货地址
  async updateAddress(req, res) {
    try {
      const userId = req.user.id;
      const addressId = req.params.id;
      const updateData = req.body;

      // 验证地址是否存在且属于当前用户
      const existingAddress = await Address.findOne({ _id: addressId, userId });
      if (!existingAddress) {
        return res.error('地址不存在', 404);
      }

      // 如果设置为默认地址，先取消其他默认地址
      if (updateData.isDefault) {
        await Address.updateMany(
          { userId, _id: { $ne: addressId } },
          { isDefault: false }
        );
      }

      // 更新地址
      const updatedAddress = await Address.findByIdAndUpdate(
        addressId,
        {
          ...updateData,
          updatedAt: new Date()
        },
        { new: true, runValidators: true }
      );

      res.success(updatedAddress, '地址更新成功');

    } catch (error) {
      logger.error('更新地址失败:', error);
      res.error('更新地址失败');
    }
  }

  // 🗑️ 删除收货地址
  async deleteAddress(req, res) {
    try {
      const userId = req.user.id;
      const addressId = req.params.id;

      // 验证地址是否存在且属于当前用户
      const address = await Address.findOne({ _id: addressId, userId });
      if (!address) {
        return res.error('地址不存在', 404);
      }

      // 删除地址
      await Address.findByIdAndDelete(addressId);

      res.success(null, '地址删除成功');

    } catch (error) {
      logger.error('删除地址失败:', error);
      res.error('删除地址失败');
    }
  }

  // 🏠 设置默认地址
  async setDefaultAddress(req, res) {
    try {
      const userId = req.user.id;
      const addressId = req.params.id;

      // 验证地址是否存在且属于当前用户
      const address = await Address.findOne({ _id: addressId, userId });
      if (!address) {
        return res.error('地址不存在', 404);
      }

      // 取消其他默认地址
      await Address.updateMany(
        { userId, _id: { $ne: addressId } },
        { isDefault: false }
      );

      // 设置为默认地址
      await Address.findByIdAndUpdate(addressId, { isDefault: true });

      res.success(null, '默认地址设置成功');

    } catch (error) {
      logger.error('设置默认地址失败:', error);
      res.error('设置默认地址失败');
    }
  }

  // ❤️ 获取收藏列表
  async getFavorites(req, res) {
    try {
      const userId = req.user.id;
      const { page = 1, pageSize = 10 } = req.query;

      const skip = (page - 1) * pageSize;
      const limit = parseInt(pageSize);

      // 获取收藏列表并关联商品信息
      const favorites = await Favorite.find({ userId })
        .populate('productId', 'name price memberPrice image stock isInStock')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean();

      const total = await Favorite.countDocuments({ userId });

      res.success({
        favorites,
        pagination: {
          current: parseInt(page),
          pageSize: limit,
          total: Math.ceil(total / limit),
          totalItems: total,
          hasMore: skip + favorites.length < total
        }
      }, '获取收藏列表成功');

    } catch (error) {
      logger.error('获取收藏列表失败:', error);
      res.error('获取收藏列表失败');
    }
  }

  // ➕ 添加收藏
  async addFavorite(req, res) {
    try {
      const userId = req.user.id;
      const { productId } = req.body;

      if (!productId) {
        return res.error('商品ID不能为空');
      }

      // 检查是否已收藏
      const existingFavorite = await Favorite.findOne({ userId, productId });
      if (existingFavorite) {
        return res.error('商品已在收藏列表中');
      }

      // 添加收藏
      const newFavorite = new Favorite({
        userId,
        productId
      });

      await newFavorite.save();

      res.success(null, '收藏成功');

    } catch (error) {
      logger.error('添加收藏失败:', error);
      res.error('添加收藏失败');
    }
  }

  // ➖ 取消收藏
  async removeFavorite(req, res) {
    try {
      const userId = req.user.id;
      const productId = req.params.productId;

      // 删除收藏记录
      const result = await Favorite.findOneAndDelete({ userId, productId });

      if (!result) {
        return res.error('收藏记录不存在', 404);
      }

      res.success(null, '取消收藏成功');

    } catch (error) {
      logger.error('取消收藏失败:', error);
      res.error('取消收藏失败');
    }
  }

  // 💰 获取余额信息
  async getBalance(req, res) {
    try {
      const userId = req.user.id;

      const user = await User.findById(userId).select('balance frozenBalance');
      if (!user) {
        return res.error('用户不存在', 404);
      }

      // 计算总收入和总支出
      const incomeRecords = await BalanceRecord.aggregate([
        { $match: { userId: userId.toString(), type: 'income' } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]);

      const expenseRecords = await BalanceRecord.aggregate([
        { $match: { userId: userId.toString(), type: 'expense' } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]);

      const totalIncome = incomeRecords[0]?.total || 0;
      const totalExpense = expenseRecords[0]?.total || 0;

      res.success({
        balance: user.balance,
        frozenBalance: user.frozenBalance,
        totalIncome,
        totalExpense,
        availableBalance: user.balance - user.frozenBalance
      }, '获取余额信息成功');

    } catch (error) {
      logger.error('获取余额信息失败:', error);
      res.error('获取余额信息失败');
    }
  }

  // 📊 获取余额记录
  async getBalanceRecords(req, res) {
    try {
      const userId = req.user.id;
      const { page = 1, pageSize = 20, type } = req.query;

      const skip = (page - 1) * pageSize;
      const limit = parseInt(pageSize);

      // 构建查询条件
      const query = { userId: userId.toString() };
      if (type && ['income', 'expense'].includes(type)) {
        query.type = type;
      }

      const records = await BalanceRecord.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean();

      const total = await BalanceRecord.countDocuments(query);

      res.success({
        records,
        pagination: {
          current: parseInt(page),
          pageSize: limit,
          total: Math.ceil(total / limit),
          totalItems: total,
          hasMore: skip + records.length < total
        }
      }, '获取余额记录成功');

    } catch (error) {
      logger.error('获取余额记录失败:', error);
      res.error('获取余额记录失败');
    }
  }

  // 🏦 获取银行卡列表
  async getBankCards(req, res) {
    try {
      const userId = req.user.id;

      const bankCards = await BankCard.find({ userId, isDeleted: false })
        .sort({ isDefault: -1, createdAt: -1 })
        .lean();

      // 隐藏敏感信息
      const safeBankCards = bankCards.map(card => ({
        ...card,
        cardNumber: this.maskCardNumber(card.cardNumber)
      }));

      res.success(safeBankCards, '获取银行卡列表成功');

    } catch (error) {
      logger.error('获取银行卡列表失败:', error);
      res.error('获取银行卡列表失败');
    }
  }

  // ➕ 添加银行卡
  async addBankCard(req, res) {
    try {
      const userId = req.user.id;
      const cardData = req.body;

      // 验证必填字段
      const requiredFields = ['bankName', 'cardNumber', 'cardType', 'holderName'];
      for (const field of requiredFields) {
        if (!cardData[field]) {
          return res.error(`${field}不能为空`);
        }
      }

      // 验证卡号格式（简单验证）
      if (!/^\d{16,19}$/.test(cardData.cardNumber.replace(/\s/g, ''))) {
        return res.error('银行卡号格式不正确');
      }

      // 检查是否已存在相同卡号
      const existingCard = await BankCard.findOne({
        userId,
        cardNumber: cardData.cardNumber,
        isDeleted: false
      });

      if (existingCard) {
        return res.error('该银行卡已存在');
      }

      // 如果设置为默认卡，先取消其他默认卡
      if (cardData.isDefault) {
        await BankCard.updateMany(
          { userId },
          { isDefault: false }
        );
      }

      // 创建新银行卡
      const newBankCard = new BankCard({
        ...cardData,
        userId
      });

      const savedCard = await newBankCard.save();

      // 返回时隐藏敏感信息
      const safeCard = {
        ...savedCard.toObject(),
        cardNumber: this.maskCardNumber(savedCard.cardNumber)
      };

      res.success(safeCard, '添加银行卡成功');

    } catch (error) {
      logger.error('添加银行卡失败:', error);
      res.error('添加银行卡失败');
    }
  }

  // ✏️ 更新银行卡
  async updateBankCard(req, res) {
    try {
      const userId = req.user.id;
      const cardId = req.params.id;
      const updateData = req.body;

      // 验证银行卡是否存在且属于当前用户
      const existingCard = await BankCard.findOne({
        _id: cardId,
        userId,
        isDeleted: false
      });

      if (!existingCard) {
        return res.error('银行卡不存在', 404);
      }

      // 如果设置为默认卡，先取消其他默认卡
      if (updateData.isDefault) {
        await BankCard.updateMany(
          { userId, _id: { $ne: cardId } },
          { isDefault: false }
        );
      }

      // 允许更新的字段
      const allowedFields = ['bankName', 'cardType', 'holderName', 'isDefault'];
      const filteredData = {};

      allowedFields.forEach(field => {
        if (updateData.hasOwnProperty(field)) {
          filteredData[field] = updateData[field];
        }
      });

      // 更新银行卡
      const updatedCard = await BankCard.findByIdAndUpdate(
        cardId,
        {
          ...filteredData,
          updatedAt: new Date()
        },
        { new: true, runValidators: true }
      );

      // 返回时隐藏敏感信息
      const safeCard = {
        ...updatedCard.toObject(),
        cardNumber: this.maskCardNumber(updatedCard.cardNumber)
      };

      res.success(safeCard, '银行卡更新成功');

    } catch (error) {
      logger.error('更新银行卡失败:', error);
      res.error('更新银行卡失败');
    }
  }

  // 🗑️ 删除银行卡
  async deleteBankCard(req, res) {
    try {
      const userId = req.user.id;
      const cardId = req.params.id;

      // 验证银行卡是否存在且属于当前用户
      const card = await BankCard.findOne({
        _id: cardId,
        userId,
        isDeleted: false
      });

      if (!card) {
        return res.error('银行卡不存在', 404);
      }

      // 软删除银行卡
      await BankCard.findByIdAndUpdate(cardId, {
        isDeleted: true,
        deletedAt: new Date()
      });

      res.success(null, '银行卡删除成功');

    } catch (error) {
      logger.error('删除银行卡失败:', error);
      res.error('删除银行卡失败');
    }
  }

  // 🏠 设置默认银行卡
  async setDefaultBankCard(req, res) {
    try {
      const userId = req.user.id;
      const cardId = req.params.id;

      // 验证银行卡是否存在且属于当前用户
      const card = await BankCard.findOne({
        _id: cardId,
        userId,
        isDeleted: false
      });

      if (!card) {
        return res.error('银行卡不存在', 404);
      }

      // 取消其他默认银行卡
      await BankCard.updateMany(
        { userId, _id: { $ne: cardId } },
        { isDefault: false }
      );

      // 设置为默认银行卡
      await BankCard.findByIdAndUpdate(cardId, { isDefault: true });

      res.success(null, '默认银行卡设置成功');

    } catch (error) {
      logger.error('设置默认银行卡失败:', error);
      res.error('设置默认银行卡失败');
    }
  }

  // 🎫 获取用户优惠券
  async getCoupons(req, res) {
    try {
      const userId = req.user.id;
      const { status = 'available' } = req.query; // available, used, expired

      let query = { userId };
      const now = new Date();

      switch (status) {
        case 'available':
          query.isUsed = false;
          query.expiredAt = { $gt: now };
          break;
        case 'used':
          query.isUsed = true;
          break;
        case 'expired':
          query.isUsed = false;
          query.expiredAt = { $lte: now };
          break;
      }

      const userCoupons = await UserCoupon.find(query)
        .populate('couponId')
        .sort({ createdAt: -1 })
        .lean();

      res.success(userCoupons, '获取优惠券列表成功');

    } catch (error) {
      logger.error('获取优惠券列表失败:', error);
      res.error('获取优惠券列表失败');
    }
  }

  // 📊 获取用户统计信息
  async getUserStats(req, res) {
    try {
      const userId = req.user.id;
      const stats = await this.calculateUserStats(userId);

      res.success(stats, '获取用户统计成功');

    } catch (error) {
      logger.error('获取用户统计失败:', error);
      res.error('获取用户统计失败');
    }
  }

  // 🔧 辅助方法：计算用户统计信息
  async calculateUserStats(userId) {
    try {
      // 这里可以并行查询多个统计数据
      const [
        orderCount,
        favoriteCount,
        addressCount,
        bankCardCount,
        availableCoupons
      ] = await Promise.all([
        // 订单数量统计（需要订单模型）
        0, // Order.countDocuments({ userId })

        // 收藏数量
        Favorite.countDocuments({ userId }),

        // 地址数量
        Address.countDocuments({ userId }),

        // 银行卡数量
        BankCard.countDocuments({ userId, isDeleted: false }),

        // 可用优惠券数量
        UserCoupon.countDocuments({
          userId,
          isUsed: false,
          expiredAt: { $gt: new Date() }
        })
      ]);

      return {
        orderCount,
        favoriteCount,
        addressCount,
        bankCardCount,
        availableCoupons
      };
    } catch (error) {
      logger.error('计算用户统计信息失败:', error);
      return {
        orderCount: 0,
        favoriteCount: 0,
        addressCount: 0,
        bankCardCount: 0,
        availableCoupons: 0
      };
    }
  }

  // 🔧 辅助方法：隐藏银行卡号
  maskCardNumber(cardNumber) {
    if (!cardNumber || cardNumber.length < 8) return cardNumber;
    const start = cardNumber.substring(0, 4);
    const end = cardNumber.substring(cardNumber.length - 4);
    const middle = '*'.repeat(cardNumber.length - 8);
    return `${start}${middle}${end}`;
  }
}

module.exports = new UserController();