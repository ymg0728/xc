// 💳 用户银行卡模型
const mongoose = require('mongoose');
const crypto = require('crypto');

const bankCardSchema = new mongoose.Schema({
  // 用户ID
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },

  // 银行卡号（加密存储）
  cardNumber: {
    type: String,
    required: true,
    set: function(value) {
      // 加密银行卡号
      return this.encryptCardNumber(value);
    }
  },

  // 银行卡号后四位（明文存储，用于显示）
  lastFourDigits: {
    type: String,
    required: true,
    match: /^\d{4}$/
  },

  // 持卡人姓名
  holderName: {
    type: String,
    required: true,
    trim: true,
    maxlength: 50
  },

  // 银行名称
  bankName: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },

  // 银行代码
  bankCode: {
    type: String,
    trim: true,
    maxlength: 20
  },

  // 卡类型
  cardType: {
    type: String,
    enum: ['debit', 'credit'],
    required: true
  },

  // 是否为默认银行卡
  isDefault: {
    type: Boolean,
    default: false
  },

  // 卡片状态
  status: {
    type: String,
    enum: ['active', 'disabled', 'expired'],
    default: 'active'
  },

  // 到期时间（信用卡用）
  expiryDate: {
    type: String,
    match: /^\d{2}\/\d{2}$/  // MM/YY格式
  },

  // 绑定时间
  createdAt: {
    type: Date,
    default: Date.now
  },

  // 更新时间
  updatedAt: {
    type: Date,
    default: Date.now
  },

  // 最后使用时间
  lastUsedAt: {
    type: Date
  }
});

// 索引
bankCardSchema.index({ userId: 1, isDefault: -1 });
bankCardSchema.index({ userId: 1, status: 1 });

// 中间件：保存前更新时间
bankCardSchema.pre('save', function(next) {
  this.updatedAt = new Date();

  // 设置后四位数字
  if (this.isModified('cardNumber')) {
    const decrypted = this.decryptCardNumber(this.cardNumber);
    this.lastFourDigits = decrypted.slice(-4);
  }

  next();
});

// 中间件：保证只有一张默认银行卡
bankCardSchema.pre('save', async function(next) {
  if (this.isDefault && this.isModified('isDefault')) {
    // 将用户的其他银行卡设为非默认
    await this.constructor.updateMany(
      {
        userId: this.userId,
        _id: { $ne: this._id }
      },
      { isDefault: false }
    );
  }
  next();
});

// 实例方法：加密银行卡号
bankCardSchema.methods.encryptCardNumber = function(cardNumber) {
  const algorithm = 'aes-256-gcm';
  const secretKey = process.env.CARD_ENCRYPT_KEY || 'default-secret-key-32-characters';
  const iv = crypto.randomBytes(16);

  const cipher = crypto.createCipher(algorithm, secretKey);
  let encrypted = cipher.update(cardNumber, 'utf8', 'hex');
  encrypted += cipher.final('hex');

  return iv.toString('hex') + ':' + encrypted;
};

// 实例方法：解密银行卡号
bankCardSchema.methods.decryptCardNumber = function(encryptedCardNumber) {
  try {
    const algorithm = 'aes-256-gcm';
    const secretKey = process.env.CARD_ENCRYPT_KEY || 'default-secret-key-32-characters';

    const parts = encryptedCardNumber.split(':');
    const iv = Buffer.from(parts[0], 'hex');
    const encrypted = parts[1];

    const decipher = crypto.createDecipher(algorithm, secretKey);
    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');

    return decrypted;
  } catch (error) {
    throw new Error('银行卡号解密失败');
  }
};

// 实例方法：获取脱敏银行卡号
bankCardSchema.methods.getMaskedCardNumber = function() {
  return `**** **** **** ${this.lastFourDigits}`;
};

// 静态方法：获取用户的银行卡列表
bankCardSchema.statics.getUserCards = async function(userId, options = {}) {
  const { includeDisabled = false } = options;

  const query = { userId };
  if (!includeDisabled) {
    query.status = 'active';
  }

  const cards = await this.find(query)
    .sort({ isDefault: -1, createdAt: -1 })
    .lean();

  // 返回脱敏信息
  return cards.map(card => ({
    _id: card._id,
    holderName: card.holderName,
    bankName: card.bankName,
    cardType: card.cardType,
    lastFourDigits: card.lastFourDigits,
    maskedCardNumber: `**** **** **** ${card.lastFourDigits}`,
    isDefault: card.isDefault,
    status: card.status,
    expiryDate: card.expiryDate,
    createdAt: card.createdAt,
    lastUsedAt: card.lastUsedAt
  }));
};

// 静态方法：设置默认银行卡
bankCardSchema.statics.setDefaultCard = async function(userId, cardId) {
  const session = await mongoose.startSession();

  try {
    await session.withTransaction(async () => {
      // 取消其他卡的默认状态
      await this.updateMany(
        { userId, _id: { $ne: cardId } },
        { isDefault: false },
        { session }
      );

      // 设置新的默认卡
      await this.updateOne(
        { _id: cardId, userId },
        { isDefault: true },
        { session }
      );
    });
  } finally {
    await session.endSession();
  }
};

// 静态方法：验证银行卡号
bankCardSchema.statics.validateCardNumber = function(cardNumber) {
  // 移除空格和连字符
  const cleaned = cardNumber.replace(/[\s-]/g, '');

  // 检查是否只包含数字
  if (!/^\d+$/.test(cleaned)) {
    return false;
  }

  // 检查长度（13-19位）
  if (cleaned.length < 13 || cleaned.length > 19) {
    return false;
  }

  // Luhn算法验证
  let sum = 0;
  let isEven = false;

  for (let i = cleaned.length - 1; i >= 0; i--) {
    let digit = parseInt(cleaned[i]);

    if (isEven) {
      digit *= 2;
      if (digit > 9) {
        digit -= 9;
      }
    }

    sum += digit;
    isEven = !isEven;
  }

  return sum % 10 === 0;
};

// 虚拟字段：脱敏银行卡号
bankCardSchema.virtual('maskedCardNumber').get(function() {
  return this.getMaskedCardNumber();
});

module.exports = mongoose.model('BankCard', bankCardSchema);