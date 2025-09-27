// 🔧 商品规格变体控制器
const ProductVariant = require('../models/ProductVariant');
const Product = require('../models/Product');
const { CacheKeys, CacheExpiry } = require('../config/cache');
const { getRedisClient } = require('../utils/redis');

class ProductVariantController {
  // 获取商品的所有变体
  async getProductVariants(req, res) {
    try {
      const { productId } = req.params;
      const { includeInactive = false, includeOutOfStock = true } = req.query;

      // 检查缓存
      const redis = getRedisClient();
      const cacheKey = CacheKeys.PRODUCT_DETAIL(productId);

      if (redis) {
        const cached = await redis.get(cacheKey);
        if (cached) {
          const productData = JSON.parse(cached);
          if (productData.variants) {
            return res.success({
              variants: productData.variants,
              specifications: productData.specifications
            });
          }
        }
      }

      // 从数据库获取
      const variants = await ProductVariant.getProductVariants(productId, {
        includeInactive: includeInactive === 'true',
        includeOutOfStock: includeOutOfStock === 'true'
      });

      const specifications = await ProductVariant.getProductSpecifications(productId);

      const result = { variants, specifications };

      // 缓存结果
      if (redis) {
        await redis.setex(cacheKey, CacheExpiry.PRODUCT_DETAIL, JSON.stringify({
          variants,
          specifications,
          updatedAt: new Date()
        }));
      }

      res.success(result);
    } catch (error) {
      console.error('获取商品变体失败:', error);
      res.error('获取商品变体失败', 500);
    }
  }

  // 根据规格查找变体
  async findVariantBySpecs(req, res) {
    try {
      const { productId } = req.params;
      const { specifications } = req.body;

      if (!Array.isArray(specifications) || specifications.length === 0) {
        return res.error('规格参数不正确', 400);
      }

      const variant = await ProductVariant.findBySpecifications(productId, specifications);

      if (!variant) {
        return res.error('未找到匹配的商品变体', 404);
      }

      // 检查库存可用性
      const isAvailable = variant.isAvailable(1);
      const discountInfo = variant.getDiscountInfo();

      res.success({
        variant: {
          ...variant.toObject(),
          isAvailable,
          discountInfo,
          specText: variant.getSpecificationText()
        }
      });
    } catch (error) {
      console.error('查找商品变体失败:', error);
      res.error('查找商品变体失败', 500);
    }
  }

  // 检查变体库存
  async checkVariantStock(req, res) {
    try {
      const { variantId } = req.params;
      const { quantity = 1 } = req.query;

      const variant = await ProductVariant.findById(variantId);
      if (!variant) {
        return res.error('商品变体不存在', 404);
      }

      const requestedQuantity = parseInt(quantity);
      const isAvailable = variant.isAvailable(requestedQuantity);

      res.success({
        available: isAvailable,
        stock: variant.stock,
        requested: requestedQuantity,
        status: variant.status,
        stockStatus: variant.stockStatus
      });
    } catch (error) {
      console.error('检查库存失败:', error);
      res.error('检查库存失败', 500);
    }
  }

  // 获取低库存变体列表
  async getLowStockVariants(req, res) {
    try {
      const { threshold = 10 } = req.query;

      const variants = await ProductVariant.getLowStockVariants(parseInt(threshold));

      res.success({
        variants,
        count: variants.length,
        threshold: parseInt(threshold)
      });
    } catch (error) {
      console.error('获取低库存变体失败:', error);
      res.error('获取低库存变体失败', 500);
    }
  }

  // 批量更新库存
  async batchUpdateStock(req, res) {
    try {
      const { updates } = req.body;

      if (!Array.isArray(updates) || updates.length === 0) {
        return res.error('更新数据不正确', 400);
      }

      // 验证更新数据格式
      for (const update of updates) {
        if (!update.sku || typeof update.stock !== 'number') {
          return res.error('更新数据格式不正确', 400);
        }
      }

      const results = await ProductVariant.batchUpdateStock(updates);

      // 清除相关缓存
      const redis = getRedisClient();
      if (redis) {
        // 获取所有受影响的商品ID并清除缓存
        const affectedSKUs = updates.map(u => u.sku);
        const variants = await ProductVariant.find({ sku: { $in: affectedSKUs } });
        const productIds = [...new Set(variants.map(v => v.productId.toString()))];

        for (const productId of productIds) {
          await redis.del(CacheKeys.PRODUCT_DETAIL(productId));
        }
      }

      res.success({
        results,
        totalUpdated: results.filter(r => r.success).length,
        totalFailed: results.filter(r => !r.success).length
      });
    } catch (error) {
      console.error('批量更新库存失败:', error);
      res.error('批量更新库存失败', 500);
    }
  }

  // 创建商品变体
  async createVariant(req, res) {
    try {
      const {
        productId,
        sku,
        name,
        specifications,
        images,
        price,
        originalPrice,
        memberPrice,
        costPrice,
        stock,
        weight,
        volume,
        barcode,
        isDefault = false
      } = req.body;

      // 验证商品是否存在
      const product = await Product.findById(productId);
      if (!product) {
        return res.error('商品不存在', 404);
      }

      // 检查SKU是否已存在
      const existingSKU = await ProductVariant.findOne({ sku });
      if (existingSKU) {
        return res.error('SKU已存在', 400);
      }

      // 创建变体
      const variant = new ProductVariant({
        productId,
        sku,
        name,
        specifications,
        images,
        price,
        originalPrice,
        memberPrice,
        costPrice,
        stock,
        weight,
        volume,
        barcode,
        isDefault
      });

      await variant.save();

      // 清除相关缓存
      const redis = getRedisClient();
      if (redis) {
        await redis.del(CacheKeys.PRODUCT_DETAIL(productId));
      }

      res.success({
        variant: variant.toObject(),
        message: '商品变体创建成功'
      }, 201);
    } catch (error) {
      console.error('创建商品变体失败:', error);
      if (error.code === 11000) {
        res.error('SKU已存在', 400);
      } else {
        res.error('创建商品变体失败', 500);
      }
    }
  }

  // 更新商品变体
  async updateVariant(req, res) {
    try {
      const { variantId } = req.params;
      const updateData = req.body;

      // 不允许更新某些关键字段
      delete updateData.productId;
      delete updateData.createdAt;

      const variant = await ProductVariant.findByIdAndUpdate(
        variantId,
        { ...updateData, updatedAt: new Date() },
        { new: true, runValidators: true }
      );

      if (!variant) {
        return res.error('商品变体不存在', 404);
      }

      // 清除相关缓存
      const redis = getRedisClient();
      if (redis) {
        await redis.del(CacheKeys.PRODUCT_DETAIL(variant.productId));
      }

      res.success({
        variant: variant.toObject(),
        message: '商品变体更新成功'
      });
    } catch (error) {
      console.error('更新商品变体失败:', error);
      res.error('更新商品变体失败', 500);
    }
  }

  // 删除商品变体
  async deleteVariant(req, res) {
    try {
      const { variantId } = req.params;

      const variant = await ProductVariant.findById(variantId);
      if (!variant) {
        return res.error('商品变体不存在', 404);
      }

      // 检查是否是默认变体
      if (variant.isDefault) {
        return res.error('不能删除默认变体', 400);
      }

      await ProductVariant.findByIdAndDelete(variantId);

      // 清除相关缓存
      const redis = getRedisClient();
      if (redis) {
        await redis.del(CacheKeys.PRODUCT_DETAIL(variant.productId));
      }

      res.success({
        message: '商品变体删除成功'
      });
    } catch (error) {
      console.error('删除商品变体失败:', error);
      res.error('删除商品变体失败', 500);
    }
  }

  // 设置默认变体
  async setDefaultVariant(req, res) {
    try {
      const { variantId } = req.params;

      const variant = await ProductVariant.findById(variantId);
      if (!variant) {
        return res.error('商品变体不存在', 404);
      }

      // 更新默认变体
      variant.isDefault = true;
      await variant.save();

      // 清除相关缓存
      const redis = getRedisClient();
      if (redis) {
        await redis.del(CacheKeys.PRODUCT_DETAIL(variant.productId));
      }

      res.success({
        message: '默认变体设置成功'
      });
    } catch (error) {
      console.error('设置默认变体失败:', error);
      res.error('设置默认变体失败', 500);
    }
  }
}

module.exports = new ProductVariantController();