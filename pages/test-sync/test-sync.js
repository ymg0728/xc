// pages/test-sync/test-sync.js - 测试数据同步页面
const dataSyncTester = require('../../utils/testDataSync');

Page({
  data: {
    testResults: [],
    testing: false,
    testComplete: false,
    successCount: 0,
    totalCount: 0
  },

  onLoad() {
    wx.setNavigationBarTitle({ title: '数据同步测试' });
    console.log('数据同步测试页面加载');
  },

  // 运行所有测试
  async runTests() {
    if (this.data.testing) return;

    this.setData({
      testing: true,
      testComplete: false,
      testResults: []
    });

    try {
      console.log('🧪 开始执行数据同步测试...');

      // 运行所有测试
      const results = await dataSyncTester.runAllTests();

      const successCount = results.filter(r => r.status === 'success').length;
      const totalCount = results.length;

      this.setData({
        testResults: results,
        successCount,
        totalCount,
        testing: false,
        testComplete: true
      });

      // 显示测试完成提示
      if (successCount === totalCount) {
        wx.showToast({
          title: '所有测试通过！',
          icon: 'success',
          duration: 2000
        });
      } else {
        wx.showToast({
          title: `${successCount}/${totalCount} 测试通过`,
          icon: 'none',
          duration: 2000
        });
      }

    } catch (error) {
      console.error('测试执行失败:', error);
      this.setData({ testing: false });
      wx.showToast({
        title: '测试执行失败',
        icon: 'none'
      });
    }
  },

  // 查看测试详情
  viewTestDetail(e) {
    const index = e.currentTarget.dataset.index;
    const test = this.data.testResults[index];

    wx.showModal({
      title: test.name,
      content: `状态: ${test.status}\n${test.error || JSON.stringify(test.result, null, 2)}`,
      showCancel: false
    });
  },

  // 清理测试数据
  cleanupTestData() {
    dataSyncTester.cleanupTestData();
    wx.showToast({
      title: '测试数据已清理',
      icon: 'success'
    });
  },

  // 返回首页
  goHome() {
    wx.switchTab({
      url: '/pages/index/index'
    });
  }
});