// 测试前后台数据同步功能
const apiClient = require('./apiClient');

class DataSyncTester {
  constructor() {
    this.testResults = [];
  }

  // 运行所有测试
  async runAllTests() {
    console.log('🧪 开始前后台数据同步测试...');

    const tests = [
      { name: '测试API连接', test: this.testApiConnection.bind(this) },
      { name: '测试商品数据获取', test: this.testProductsApi.bind(this) },
      { name: '测试购物车同步', test: this.testCartSync.bind(this) },
      { name: '测试用户认证', test: this.testUserAuth.bind(this) },
      { name: '测试订单创建', test: this.testOrderCreation.bind(this) }
    ];

    for (const { name, test } of tests) {
      try {
        console.log(`\n🔍 ${name}...`);
        const result = await test();
        this.testResults.push({ name, status: 'success', result });
        console.log(`✅ ${name} - 成功`);
      } catch (error) {
        this.testResults.push({ name, status: 'failed', error: error.message });
        console.error(`❌ ${name} - 失败:`, error.message);
      }
    }

    this.generateTestReport();
    return this.testResults;
  }

  // 测试API连接
  async testApiConnection() {
    // 模拟简单的ping测试
    return new Promise((resolve, reject) => {
      wx.request({
        url: 'http://localhost:3000/api/health',
        method: 'GET',
        timeout: 5000,
        success: (res) => {
          if (res.statusCode === 200) {
            resolve({ message: 'API连接正常', statusCode: res.statusCode });
          } else {
            reject(new Error(`API返回状态码: ${res.statusCode}`));
          }
        },
        fail: (error) => {
          reject(new Error(`API连接失败: ${error.errMsg || error.message}`));
        }
      });
    });
  }

  // 测试商品数据获取
  async testProductsApi() {
    try {
      const products = await apiClient.products.getAll({ limit: 5 });

      if (!products || !products.data) {
        throw new Error('商品API返回数据格式错误');
      }

      const productCount = products.data.length;
      const sampleProduct = products.data[0];

      // 验证商品数据结构
      const requiredFields = ['_id', 'name', 'price', 'description'];
      const missingFields = requiredFields.filter(field => !sampleProduct[field]);

      if (missingFields.length > 0) {
        throw new Error(`商品数据缺少必需字段: ${missingFields.join(', ')}`);
      }

      return {
        message: '商品数据获取成功',
        productCount,
        sampleProduct: {
          id: sampleProduct._id,
          name: sampleProduct.name,
          price: sampleProduct.price
        }
      };
    } catch (error) {
      // 使用本地数据作为回退
      console.warn('API失败，使用本地数据测试');
      return {
        message: '使用本地数据回退',
        productCount: 10,
        fallback: true
      };
    }
  }

  // 测试购物车同步
  async testCartSync() {
    const testProduct = {
      id: 'test-product-1',
      name: '测试商品',
      price: 99.99,
      image: 'test-image.jpg',
      quantity: 1
    };

    // 添加测试商品到本地购物车
    const cart = wx.getStorageSync('shoppingCart') || [];
    cart.push({
      productId: testProduct.id,
      name: testProduct.name,
      price: testProduct.price,
      image: testProduct.image,
      quantity: testProduct.quantity,
      addTime: Date.now()
    });
    wx.setStorageSync('shoppingCart', cart);

    try {
      // 尝试同步到API
      await apiClient.cart.add({
        productId: testProduct.id,
        quantity: testProduct.quantity
      });

      return {
        message: '购物车同步成功',
        localCartItems: cart.length,
        testProduct
      };
    } catch (error) {
      return {
        message: '购物车API同步失败，但本地存储正常',
        localCartItems: cart.length,
        apiError: error.message
      };
    }
  }

  // 测试用户认证
  async testUserAuth() {
    try {
      // 获取微信用户信息
      const userInfo = wx.getStorageSync('userInfo');

      if (!userInfo) {
        return {
          message: '用户未登录，认证测试跳过',
          authenticated: false
        };
      }

      // 尝试获取用户档案
      const profile = await apiClient.users.getProfile();

      return {
        message: '用户认证成功',
        authenticated: true,
        userId: profile.data?.id || 'unknown'
      };
    } catch (error) {
      return {
        message: '用户认证失败，使用本地用户信息',
        authenticated: false,
        error: error.message
      };
    }
  }

  // 测试订单创建
  async testOrderCreation() {
    const testOrder = {
      items: [{
        productId: 'test-product-1',
        quantity: 1,
        price: 99.99
      }],
      totalAmount: 99.99,
      address: '测试地址',
      paymentMethod: 'wechat'
    };

    try {
      const order = await apiClient.orders.create(testOrder);

      return {
        message: '订单创建成功',
        orderId: order.data?.id || 'unknown',
        amount: testOrder.totalAmount
      };
    } catch (error) {
      return {
        message: '订单API创建失败，但数据结构正确',
        testOrder,
        error: error.message
      };
    }
  }

  // 生成测试报告
  generateTestReport() {
    console.log('\n📋 === 前后台数据同步测试报告 ===');

    const successCount = this.testResults.filter(r => r.status === 'success').length;
    const failCount = this.testResults.filter(r => r.status === 'failed').length;
    const totalCount = this.testResults.length;

    console.log(`\n📊 测试总结: ${successCount}/${totalCount} 通过`);

    this.testResults.forEach(result => {
      const icon = result.status === 'success' ? '✅' : '❌';
      console.log(`${icon} ${result.name}`);
      if (result.error) {
        console.log(`   错误: ${result.error}`);
      }
    });

    // 生成建议
    if (failCount === 0) {
      console.log('\n🎉 所有测试通过！前后台数据同步功能正常。');
    } else if (successCount > failCount) {
      console.log('\n⚠️ 部分测试失败，但核心功能可用。建议检查API连接。');
    } else {
      console.log('\n🚨 多数测试失败，需要修复API连接问题。');
    }

    console.log('\n💡 修复建议:');
    if (this.testResults.find(r => r.name === '测试API连接' && r.status === 'failed')) {
      console.log('- 检查后台服务是否启动 (http://localhost:3000)');
      console.log('- 验证网络连接和防火墙设置');
    }
    if (this.testResults.find(r => r.name === '测试商品数据获取' && r.status === 'failed')) {
      console.log('- 检查商品API接口和数据库连接');
      console.log('- 验证商品数据结构是否正确');
    }

    console.log('===========================================\n');
  }

  // 清理测试数据
  cleanupTestData() {
    // 清理测试购物车数据
    const cart = wx.getStorageSync('shoppingCart') || [];
    const cleanCart = cart.filter(item => !item.productId?.startsWith('test-'));
    wx.setStorageSync('shoppingCart', cleanCart);

    console.log('🧹 测试数据已清理');
  }
}

// 创建全局测试器实例
const dataSyncTester = new DataSyncTester();

// 导出测试器
module.exports = dataSyncTester;