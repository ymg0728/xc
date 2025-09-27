// 💰 余额管理控制器
const User = require('../models/User');
const BalanceRecord = require('../models/BalanceRecord');
const Recharge = require('../models/Recharge');
const Withdrawal = require('../models/Withdrawal');
const { CacheKeys, CacheExpiry } = require('../config/cache');
const { getRedisClient } = require('../utils/redis');

class BalanceController {
  // 获取用户余额信息
  async getBalance(req, res) {
    try {
      const { userId } = req.user;

      // 检查缓存
      const redis = getRedisClient();
      const cacheKey = CacheKeys.USER_BALANCE(userId);

      if (redis) {
        const cached = await redis.get(cacheKey);
        if (cached) {
          return res.success(JSON.parse(cached));
        }
      }

      // 获取用户余额信息
      const user = await User.findById(userId).select('balance frozenBalance');
      if (!user) {
        return res.error('用户不存在', 404);
      }

      // 获取今日提现次数和免费额度
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      const todayWithdrawals = await Withdrawal.countDocuments({
        userId,
        appliedAt: { $gte: today, $lt: tomorrow },
        status: { $in: ['success', 'processing'] }
      });

      const balanceInfo = {
        // 可用余额
        balance: parseFloat((user.balance || 0).toFixed(2)),
        // 冻结余额
        frozenBalance: parseFloat((user.frozenBalance || 0).toFixed(2)),
        // 总余额
        totalBalance: parseFloat(((user.balance || 0) + (user.frozenBalance || 0)).toFixed(2)),
        // 可提现金额
        withdrawableBalance: parseFloat((user.balance || 0).toFixed(2)),
        // 今日提现次数
        todayWithdrawCount: todayWithdrawals,
        // 免费提现次数
        freeWithdrawCount: Math.max(0, 3 - todayWithdrawals),
        // 提现手续费
        withdrawFee: todayWithdrawals >= 3 ? 2 : 0
      };

      // 缓存结果
      if (redis) {
        await redis.setex(cacheKey, CacheExpiry.SHORT, JSON.stringify(balanceInfo));
      }

      res.success(balanceInfo);
    } catch (error) {
      console.error('获取余额信息失败:', error);
      res.error('获取余额信息失败', 500);
    }
  }

  // 获取充值套餐
  async getRechargePackages(req, res) {
    try {
      // 检查缓存
      const redis = getRedisClient();
      const cacheKey = CacheKeys.RECHARGE_PACKAGES();

      if (redis) {
        const cached = await redis.get(cacheKey);
        if (cached) {
          return res.success(JSON.parse(cached));
        }
      }

      // 获取充值套餐
      const packages = Recharge.getRechargePackages();

      // 缓存结果
      if (redis) {
        await redis.setex(cacheKey, CacheExpiry.VERY_LONG, JSON.stringify(packages));
      }

      res.success({
        packages,
        total: packages.length
      });
    } catch (error) {
      console.error('获取充值套餐失败:', error);
      res.error('获取充值套餐失败', 500);
    }
  }

  // 创建充值订单
  async createRecharge(req, res) {
    try {
      const { userId } = req.user;
      const {
        amount,
        paymentMethod = 'wechat',
        packageId = null,
        clientInfo = {}
      } = req.body;

      // 验证充值金额
      if (!amount || amount < 0.01) {
        return res.error('充值金额不能少于0.01元', 400);
      }

      if (amount > 50000) {
        return res.error('单次充值金额不能超过50000元', 400);
      }

      // 验证支付方式
      const validPaymentMethods = ['wechat', 'alipay', 'bank_card'];
      if (!validPaymentMethods.includes(paymentMethod)) {
        return res.error('不支持的支付方式', 400);
      }

      // 获取充值套餐信息
      let rechargePackage = null;
      let actualAmount = amount;
      let bonusAmount = 0;

      if (packageId) {
        const packages = Recharge.getRechargePackages();
        rechargePackage = packages.find(pkg => pkg.id === packageId);

        if (rechargePackage) {
          actualAmount = rechargePackage.amount + rechargePackage.bonusAmount;
          bonusAmount = rechargePackage.bonusAmount;
        }
      }

      // 创建充值记录
      const rechargeData = {
        userId,
        amount: parseFloat(amount),
        actualAmount: parseFloat(actualAmount),
        bonusAmount: parseFloat(bonusAmount),
        paymentMethod,
        rechargePackage: rechargePackage ? {
          packageId: rechargePackage.id,
          packageName: rechargePackage.name,
          packageDescription: rechargePackage.description,
          promotionType: rechargePackage.promotionType,
          promotionValue: rechargePackage.promotionValue
        } : undefined,
        clientInfo: {
          ...clientInfo,
          ip: req.ip,
          userAgent: req.get('User-Agent'),
          source: 'miniprogram'
        }
      };

      const recharge = await Recharge.createRecharge(rechargeData);

      // 清除用户余额缓存
      const redis = getRedisClient();
      if (redis) {
        await redis.del(CacheKeys.USER_BALANCE(userId));
      }

      res.success({
        message: '充值订单创建成功',
        recharge: {
          id: recharge._id,
          rechargeNumber: recharge.rechargeNumber,
          amount: recharge.amount,
          actualAmount: recharge.actualAmount,
          bonusAmount: recharge.bonusAmount,
          paymentMethod: recharge.paymentMethod,
          status: recharge.status,
          expiresAt: recharge.expiresAt,
          createdAt: recharge.createdAt
        }
      }, 201);
    } catch (error) {
      console.error('创建充值订单失败:', error);
      res.error('创建充值订单失败', 500);
    }
  }

  // 处理充值成功回调
  async handleRechargeSuccess(req, res) {
    try {
      const { rechargeId, paymentInfo = {} } = req.body;

      if (!rechargeId) {
        return res.error('充值记录ID不能为空', 400);
      }

      // 处理充值成功
      const recharge = await Recharge.processRechargeSuccess(rechargeId, paymentInfo);

      // 清除用户余额缓存
      const redis = getRedisClient();
      if (redis) {
        await redis.del(CacheKeys.USER_BALANCE(recharge.userId));
      }

      res.success({
        message: '充值处理成功',
        recharge: {
          id: recharge._id,
          rechargeNumber: recharge.rechargeNumber,
          amount: recharge.amount,
          actualAmount: recharge.actualAmount,
          status: recharge.status,
          paidAt: recharge.paidAt,
          creditedAt: recharge.creditedAt
        }
      });
    } catch (error) {
      console.error('处理充值成功失败:', error);
      res.error(error.message || '处理充值成功失败', 400);
    }
  }

  // 申请提现
  async createWithdrawal(req, res) {
    try {
      const { userId } = req.user;
      const {
        amount,
        bankCardId,
        clientInfo = {}
      } = req.body;

      // 验证提现金额
      if (!amount || amount < 1) {
        return res.error('提现金额不能少于1元', 400);
      }

      // 获取用户信息和余额
      const user = await User.findById(userId).select('balance');
      if (!user) {
        return res.error('用户不存在', 404);
      }

      if (user.balance < amount) {
        return res.error('余额不足', 400);
      }

      // 验证银行卡
      if (!bankCardId) {
        return res.error('请选择收款银行卡', 400);
      }

      // 这里应该从银行卡模型获取银行卡信息，暂时使用模拟数据
      const BankCard = require('../models/BankCard');
      const bankCard = await BankCard.findOne({ _id: bankCardId, userId });

      if (!bankCard) {
        return res.error('银行卡不存在或不属于当前用户', 400);
      }

      // 创建提现申请
      const withdrawalData = {
        userId,
        amount: parseFloat(amount),
        bankCard: {
          cardId: bankCard._id,
          bankName: bankCard.bankName,
          bankCode: bankCard.bankCode,
          cardNumberLast4: bankCard.cardNumber.slice(-4),
          cardholderName: bankCard.cardholderName,
          cardType: bankCard.cardType
        },
        clientInfo: {
          ...clientInfo,
          ip: req.ip,
          userAgent: req.get('User-Agent'),
          source: 'miniprogram'
        }
      };

      const withdrawal = await Withdrawal.createWithdrawal(withdrawalData);

      // 清除用户余额缓存
      const redis = getRedisClient();
      if (redis) {
        await redis.del(CacheKeys.USER_BALANCE(userId));
      }

      res.success({
        message: '提现申请提交成功',
        withdrawal: {
          id: withdrawal._id,
          withdrawalNumber: withdrawal.withdrawalNumber,
          amount: withdrawal.amount,
          feeAmount: withdrawal.feeAmount,
          actualAmount: withdrawal.actualAmount,
          bankCard: withdrawal.bankCard,
          status: withdrawal.status,
          statusText: withdrawal.getStatusText(),
          appliedAt: withdrawal.appliedAt
        }
      }, 201);
    } catch (error) {
      console.error('申请提现失败:', error);
      res.error(error.message || '申请提现失败', 400);
    }
  }

  // 取消提现
  async cancelWithdrawal(req, res) {
    try {
      const { userId } = req.user;
      const { withdrawalId } = req.params;
      const { reason = '用户取消' } = req.body;

      // 查找提现记录
      const withdrawal = await Withdrawal.findOne({ _id: withdrawalId, userId });
      if (!withdrawal) {
        return res.error('提现记录不存在', 404);
      }

      // 取消提现
      await withdrawal.cancel(reason);

      // 清除用户余额缓存
      const redis = getRedisClient();
      if (redis) {
        await redis.del(CacheKeys.USER_BALANCE(userId));
      }

      res.success({
        message: '提现申请已取消',
        withdrawal: {
          id: withdrawal._id,
          withdrawalNumber: withdrawal.withdrawalNumber,
          status: withdrawal.status,
          statusText: withdrawal.getStatusText(),
          failureReason: withdrawal.failureReason
        }
      });
    } catch (error) {
      console.error('取消提现失败:', error);
      res.error(error.message || '取消提现失败', 400);
    }
  }

  // 获取余额交易记录
  async getTransactionRecords(req, res) {
    try {
      const { userId } = req.user;
      const {
        type = null,
        status = null,
        startDate = null,
        endDate = null,
        page = 1,
        pageSize = 20
      } = req.query;

      // 检查缓存
      const redis = getRedisClient();
      const cacheKey = CacheKeys.USER_ORDERS(userId, { type, status, startDate, endDate, page, pageSize });

      if (redis) {
        const cached = await redis.get(cacheKey);
        if (cached) {
          return res.success(JSON.parse(cached));
        }
      }

      // 获取交易记录
      const result = await BalanceRecord.getUserRecords(userId, {
        type,
        status,
        startDate,
        endDate,
        page: parseInt(page),
        limit: parseInt(pageSize)
      });

      // 格式化返回数据
      const formattedRecords = result.records.map(record => ({
        id: record._id,
        type: record.type,
        typeText: record.getTypeText(),
        amount: record.amount,
        formattedAmount: record.getFormattedAmount(),
        balanceBefore: record.balanceBefore,
        balanceAfter: record.balanceAfter,
        description: record.description,
        status: record.status,
        paymentMethod: record.paymentMethod,
        transactionId: record.transactionId,
        orderId: record.orderId,
        rechargeId: record.rechargeId,
        withdrawalId: record.withdrawalId,
        createdAt: record.createdAt,
        processedAt: record.processedAt
      }));

      const response = {
        records: formattedRecords,
        pagination: result.pagination
      };

      // 缓存结果
      if (redis) {
        await redis.setex(cacheKey, CacheExpiry.SHORT, JSON.stringify(response));
      }

      res.success(response);
    } catch (error) {
      console.error('获取交易记录失败:', error);
      res.error('获取交易记录失败', 500);
    }
  }

  // 获取充值记录
  async getRechargeRecords(req, res) {
    try {
      const { userId } = req.user;
      const {
        status = null,
        paymentMethod = null,
        startDate = null,
        endDate = null,
        page = 1,
        pageSize = 20
      } = req.query;

      // 构建查询条件
      const query = { userId };
      if (status) query.status = status;
      if (paymentMethod) query.paymentMethod = paymentMethod;
      if (startDate || endDate) {
        query.createdAt = {};
        if (startDate) query.createdAt.$gte = new Date(startDate);
        if (endDate) query.createdAt.$lte = new Date(endDate);
      }

      // 查询充值记录
      const recharges = await Recharge.find(query)
        .sort({ createdAt: -1 })
        .skip((parseInt(page) - 1) * parseInt(pageSize))
        .limit(parseInt(pageSize))
        .lean();

      const total = await Recharge.countDocuments(query);

      // 格式化返回数据
      const formattedRecords = recharges.map(recharge => ({
        id: recharge._id,
        rechargeNumber: recharge.rechargeNumber,
        amount: recharge.amount,
        actualAmount: recharge.actualAmount,
        bonusAmount: recharge.bonusAmount,
        paymentMethod: recharge.paymentMethod,
        status: recharge.status,
        statusText: recharge.statusText,
        rechargePackage: recharge.rechargePackage,
        createdAt: recharge.createdAt,
        paidAt: recharge.paidAt,
        creditedAt: recharge.creditedAt,
        expiresAt: recharge.expiresAt
      }));

      res.success({
        records: formattedRecords,
        pagination: {
          page: parseInt(page),
          pageSize: parseInt(pageSize),
          total,
          totalPages: Math.ceil(total / parseInt(pageSize))
        }
      });
    } catch (error) {
      console.error('获取充值记录失败:', error);
      res.error('获取充值记录失败', 500);
    }
  }

  // 获取提现记录
  async getWithdrawalRecords(req, res) {
    try {
      const { userId } = req.user;
      const {
        status = null,
        startDate = null,
        endDate = null,
        page = 1,
        pageSize = 20
      } = req.query;

      // 构建查询条件
      const query = { userId };
      if (status) query.status = status;
      if (startDate || endDate) {
        query.appliedAt = {};
        if (startDate) query.appliedAt.$gte = new Date(startDate);
        if (endDate) query.appliedAt.$lte = new Date(endDate);
      }

      // 查询提现记录
      const withdrawals = await Withdrawal.find(query)
        .sort({ appliedAt: -1 })
        .skip((parseInt(page) - 1) * parseInt(pageSize))
        .limit(parseInt(pageSize))
        .lean();

      const total = await Withdrawal.countDocuments(query);

      // 格式化返回数据
      const formattedRecords = withdrawals.map(withdrawal => ({
        id: withdrawal._id,
        withdrawalNumber: withdrawal.withdrawalNumber,
        amount: withdrawal.amount,
        feeAmount: withdrawal.feeAmount,
        actualAmount: withdrawal.actualAmount,
        bankCard: withdrawal.bankCard,
        status: withdrawal.status,
        statusText: withdrawal.statusText,
        statusDescription: withdrawal.statusDescription,
        appliedAt: withdrawal.appliedAt,
        reviewedAt: withdrawal.reviewedAt,
        processedAt: withdrawal.processedAt,
        completedAt: withdrawal.completedAt,
        failureReason: withdrawal.failureReason
      }));

      res.success({
        records: formattedRecords,
        pagination: {
          page: parseInt(page),
          pageSize: parseInt(pageSize),
          total,
          totalPages: Math.ceil(total / parseInt(pageSize))
        }
      });
    } catch (error) {
      console.error('获取提现记录失败:', error);
      res.error('获取提现记录失败', 500);
    }
  }

  // 获取余额统计
  async getBalanceStats(req, res) {
    try {
      const { userId } = req.user;
      const { timeRange = 'month' } = req.query;

      // 检查缓存
      const redis = getRedisClient();
      const cacheKey = CacheKeys.USER_ORDER_STATS(userId, timeRange);

      if (redis) {
        const cached = await redis.get(cacheKey);
        if (cached) {
          return res.success(JSON.parse(cached));
        }
      }

      // 获取余额统计
      const balanceStats = await BalanceRecord.getUserBalanceStats(userId, { timeRange });

      // 获取充值统计
      const rechargeStats = await Recharge.getUserRechargeStats(userId, timeRange);

      // 获取提现统计
      const withdrawalStats = await Withdrawal.getUserWithdrawalStats(userId, timeRange);

      const stats = {
        // 余额变动统计
        balance: balanceStats,
        // 充值统计
        recharge: rechargeStats,
        // 提现统计
        withdrawal: withdrawalStats,
        // 汇总信息
        summary: {
          totalIncome: balanceStats.totalIncome,
          totalExpense: balanceStats.totalExpense,
          netIncome: balanceStats.totalIncome - balanceStats.totalExpense,
          rechargeCount: rechargeStats.successCount,
          rechargeAmount: rechargeStats.successAmount,
          withdrawalCount: withdrawalStats.successCount,
          withdrawalAmount: withdrawalStats.successAmount
        }
      };

      // 缓存结果
      if (redis) {
        await redis.setex(cacheKey, CacheExpiry.MEDIUM, JSON.stringify(stats));
      }

      res.success(stats);
    } catch (error) {
      console.error('获取余额统计失败:', error);
      res.error('获取余额统计失败', 500);
    }
  }

  // 管理员：处理提现申请
  async adminProcessWithdrawal(req, res) {
    try {
      const { withdrawalId } = req.params;
      const { action, reason = '', processInfo = {} } = req.body;

      if (!['approve', 'reject'].includes(action)) {
        return res.error('无效的操作类型', 400);
      }

      let result;
      if (action === 'approve') {
        result = await Withdrawal.processWithdrawalSuccess(withdrawalId, processInfo);
      } else {
        result = await Withdrawal.processWithdrawalFailure(withdrawalId, {
          reason: reason || '管理员拒绝',
          code: 'ADMIN_REJECTED'
        });
      }

      // 清除用户余额缓存
      const redis = getRedisClient();
      if (redis) {
        await redis.del(CacheKeys.USER_BALANCE(result.userId));
      }

      res.success({
        message: action === 'approve' ? '提现申请已批准' : '提现申请已拒绝',
        withdrawal: {
          id: result._id,
          withdrawalNumber: result.withdrawalNumber,
          status: result.status,
          statusText: result.getStatusText(),
          processedAt: result.processedAt,
          completedAt: result.completedAt,
          failureReason: result.failureReason
        }
      });
    } catch (error) {
      console.error('处理提现申请失败:', error);
      res.error(error.message || '处理提现申请失败', 500);
    }
  }
}

module.exports = new BalanceController();