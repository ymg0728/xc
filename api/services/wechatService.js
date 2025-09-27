// 📱 微信服务
const axios = require('axios');
const crypto = require('crypto');
const logger = require('../utils/logger');
const { cache, CacheKeys, CacheExpiry } = require('../utils/redis');
const { AppError } = require('../middleware/errorHandler');

class WeChatService {
  constructor() {
    this.appid = process.env.WX_APPID;
    this.secret = process.env.WX_SECRET;
    this.baseURL = 'https://api.weixin.qq.com';
  }

  /**
   * 微信小程序登录 - 获取session_key和openid
   * @param {string} code - 微信登录code
   * @returns {Object} 包含openid, session_key, unionid等信息
   */
  async code2Session(code) {
    try {
      const response = await axios.get(`${this.baseURL}/sns/jscode2session`, {
        params: {
          appid: this.appid,
          secret: this.secret,
          js_code: code,
          grant_type: 'authorization_code'
        },
        timeout: 10000
      });

      const data = response.data;

      // 检查是否有错误
      if (data.errcode) {
        const errorMessages = {
          40013: '无效的appid',
          40014: '无效的secret',
          40029: '无效的code',
          45011: 'API调用过于频繁',
          40226: '高风险等级用户，小程序登录拦截'
        };

        const errorMessage = errorMessages[data.errcode] || `微信登录失败: ${data.errmsg}`;
        throw new AppError(errorMessage, 400, 'WX_LOGIN_ERROR');
      }

      // 缓存session_key (用于后续解密用户信息)
      if (data.session_key && data.openid) {
        const cacheKey = `wx_session:${data.openid}`;
        await cache.set(cacheKey, data.session_key, CacheExpiry.USER_TOKEN);
      }

      logger.info(`用户微信登录成功: ${data.openid}`);

      return {
        openid: data.openid,
        sessionKey: data.session_key,
        unionid: data.unionid || null
      };

    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }

      logger.error('微信登录失败:', error);

      if (error.code === 'ECONNABORTED') {
        throw new AppError('微信服务连接超时，请重试', 500, 'WX_TIMEOUT');
      }

      throw new AppError('微信登录服务暂时不可用', 500, 'WX_SERVICE_ERROR');
    }
  }

  /**
   * 获取微信访问token (用于调用其他微信API)
   * @returns {string} access_token
   */
  async getAccessToken() {
    try {
      // 先从缓存获取
      const cacheKey = 'wx_access_token';
      let accessToken = await cache.get(cacheKey);

      if (accessToken) {
        return accessToken;
      }

      // 从微信服务器获取
      const response = await axios.get(`${this.baseURL}/cgi-bin/token`, {
        params: {
          grant_type: 'client_credential',
          appid: this.appid,
          secret: this.secret
        },
        timeout: 10000
      });

      const data = response.data;

      if (data.errcode) {
        throw new AppError(`获取访问token失败: ${data.errmsg}`, 500, 'WX_ACCESS_TOKEN_ERROR');
      }

      // 缓存access_token (微信token有效期为2小时)
      await cache.set(cacheKey, data.access_token, 7000); // 提前5分钟过期

      return data.access_token;

    } catch (error) {
      logger.error('获取微信访问token失败:', error);
      throw new AppError('获取微信访问授权失败', 500, 'WX_ACCESS_TOKEN_ERROR');
    }
  }

  /**
   * 解密微信用户敏感数据
   * @param {string} openid - 用户openid
   * @param {string} encryptedData - 加密数据
   * @param {string} iv - 初始向量
   * @returns {Object} 解密后的用户信息
   */
  async decryptData(openid, encryptedData, iv) {
    try {
      // 从缓存获取session_key
      const cacheKey = `wx_session:${openid}`;
      const sessionKey = await cache.get(cacheKey);

      if (!sessionKey) {
        throw new AppError('用户会话已过期，请重新登录', 401, 'WX_SESSION_EXPIRED');
      }

      // Base64解码
      const sessionKeyBuffer = Buffer.from(sessionKey, 'base64');
      const encryptedDataBuffer = Buffer.from(encryptedData, 'base64');
      const ivBuffer = Buffer.from(iv, 'base64');

      // AES解密
      const decipher = crypto.createDecipheriv('aes-128-cbc', sessionKeyBuffer, ivBuffer);
      decipher.setAutoPadding(true);

      let decrypted = decipher.update(encryptedDataBuffer, null, 'utf8');
      decrypted += decipher.final('utf8');

      const decryptedData = JSON.parse(decrypted);

      // 验证数据完整性
      if (decryptedData.watermark.appid !== this.appid) {
        throw new AppError('数据签名验证失败', 400, 'WX_DATA_INVALID');
      }

      return decryptedData;

    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }

      logger.error('解密微信数据失败:', error);
      throw new AppError('用户数据解密失败', 400, 'WX_DECRYPT_ERROR');
    }
  }

  /**
   * 获取用户手机号
   * @param {string} code - 手机号获取code
   * @returns {Object} 手机号信息
   */
  async getPhoneNumber(code) {
    try {
      const accessToken = await this.getAccessToken();

      const response = await axios.post(
        `${this.baseURL}/wxa/business/getuserphonenumber?access_token=${accessToken}`,
        { code },
        {
          headers: { 'Content-Type': 'application/json' },
          timeout: 10000
        }
      );

      const data = response.data;

      if (data.errcode !== 0) {
        const errorMessages = {
          40001: '微信接口调用凭证无效',
          40003: '传入的openid无效',
          47001: '微信接口调用数据格式错误',
          '-1': '系统繁忙，请稍后重试'
        };

        const errorMessage = errorMessages[data.errcode] || `获取手机号失败: ${data.errmsg}`;
        throw new AppError(errorMessage, 400, 'WX_PHONE_ERROR');
      }

      return {
        phoneNumber: data.phone_info.phoneNumber,
        purePhoneNumber: data.phone_info.purePhoneNumber,
        countryCode: data.phone_info.countryCode
      };

    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }

      logger.error('获取微信手机号失败:', error);
      throw new AppError('获取手机号失败', 500, 'WX_PHONE_SERVICE_ERROR');
    }
  }

  /**
   * 发送小程序订阅消息
   * @param {string} openid - 用户openid
   * @param {string} templateId - 模板ID
   * @param {Object} data - 消息数据
   * @param {string} page - 跳转页面
   * @returns {boolean} 发送结果
   */
  async sendSubscribeMessage(openid, templateId, data, page = '') {
    try {
      const accessToken = await this.getAccessToken();

      const messageData = {
        touser: openid,
        template_id: templateId,
        page: page,
        data: data,
        miniprogram_state: process.env.NODE_ENV === 'production' ? 'formal' : 'trial'
      };

      const response = await axios.post(
        `${this.baseURL}/cgi-bin/message/subscribe/send?access_token=${accessToken}`,
        messageData,
        {
          headers: { 'Content-Type': 'application/json' },
          timeout: 10000
        }
      );

      const result = response.data;

      if (result.errcode !== 0) {
        logger.warn(`发送订阅消息失败: ${result.errmsg}`, {
          openid,
          templateId,
          errcode: result.errcode
        });
        return false;
      }

      logger.info(`发送订阅消息成功: ${openid}`);
      return true;

    } catch (error) {
      logger.error('发送订阅消息失败:', error);
      return false;
    }
  }

  /**
   * 生成小程序码
   * @param {string} scene - 场景值
   * @param {string} page - 页面路径
   * @param {number} width - 二维码宽度
   * @returns {Buffer} 二维码图片数据
   */
  async generateWXACode(scene, page = '', width = 430) {
    try {
      const accessToken = await this.getAccessToken();

      const response = await axios.post(
        `${this.baseURL}/wxa/getwxacodeunlimit?access_token=${accessToken}`,
        {
          scene: scene,
          page: page,
          width: width,
          auto_color: false,
          line_color: { r: 0, g: 0, b: 0 },
          is_hyaline: false
        },
        {
          headers: { 'Content-Type': 'application/json' },
          responseType: 'arraybuffer',
          timeout: 15000
        }
      );

      // 检查是否返回了错误信息
      const contentType = response.headers['content-type'];
      if (contentType && contentType.includes('application/json')) {
        const errorData = JSON.parse(response.data.toString());
        throw new AppError(`生成小程序码失败: ${errorData.errmsg}`, 400, 'WX_QRCODE_ERROR');
      }

      return Buffer.from(response.data);

    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }

      logger.error('生成小程序码失败:', error);
      throw new AppError('生成小程序码失败', 500, 'WX_QRCODE_SERVICE_ERROR');
    }
  }

  /**
   * 检查内容安全 (文本)
   * @param {string} content - 待检查的文本内容
   * @returns {boolean} 内容是否安全
   */
  async checkTextSecurity(content) {
    try {
      const accessToken = await this.getAccessToken();

      const response = await axios.post(
        `${this.baseURL}/wxa/msg_sec_check?access_token=${accessToken}`,
        { content },
        {
          headers: { 'Content-Type': 'application/json' },
          timeout: 10000
        }
      );

      const data = response.data;

      // errcode = 0: 内容正常
      // errcode = 87014: 内容含有违法违规内容
      return data.errcode === 0;

    } catch (error) {
      logger.error('文本安全检查失败:', error);
      // 检查失败时，为了安全起见，返回false
      return false;
    }
  }

  /**
   * 验证小程序签名
   * @param {string} signature - 签名
   * @param {string} timestamp - 时间戳
   * @param {string} nonce - 随机数
   * @returns {boolean} 签名是否有效
   */
  verifySignature(signature, timestamp, nonce) {
    try {
      const token = process.env.WX_TOKEN || '';
      const tmpArr = [token, timestamp, nonce].sort();
      const tmpStr = tmpArr.join('');
      const hash = crypto.createHash('sha1').update(tmpStr).digest('hex');

      return hash === signature;
    } catch (error) {
      logger.error('验证微信签名失败:', error);
      return false;
    }
  }

  /**
   * 清除用户会话缓存
   * @param {string} openid - 用户openid
   */
  async clearUserSession(openid) {
    try {
      const cacheKey = `wx_session:${openid}`;
      await cache.del(cacheKey);
    } catch (error) {
      logger.error('清除用户会话缓存失败:', error);
    }
  }
}

// 导出单例
module.exports = new WeChatService();