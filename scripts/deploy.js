// 一键部署脚本
// 快速切换开发/生产环境

const fs = require('fs');
const path = require('path');

class DeployManager {
  constructor() {
    this.rootPath = path.join(__dirname, '..');
    this.configPath = path.join(this.rootPath, 'config', 'environment.js');
    this.productPath = path.join(this.rootPath, 'data', 'products.js');
  }

  // 切换到生产环境
  switchToProduction() {
    console.log('🚀 正在切换到生产环境...');

    // 1. 修改环境配置
    this.updateEnvironmentConfig('production');

    // 2. 启用真实数据模式
    this.updateProductDataMode(true);

    // 3. 生成部署报告
    this.generateDeployReport();

    console.log('✅ 已成功切换到生产环境');
    console.log('🔍 请检查 deploy-report.txt 确认配置');
  }

  // 切换到开发环境
  switchToDevelopment() {
    console.log('🔧 正在切换到开发环境...');

    // 1. 修改环境配置
    this.updateEnvironmentConfig('development');

    // 2. 启用混合数据模式
    this.updateProductDataMode(false);

    console.log('✅ 已成功切换到开发环境');
  }

  // 更新环境配置
  updateEnvironmentConfig(env) {
    let configContent = fs.readFileSync(this.configPath, 'utf8');

    // 替换默认环境设置
    configContent = configContent.replace(
      /this\.currentEnv = ['"].*?['"];/,
      `this.currentEnv = '${env}';`
    );

    fs.writeFileSync(this.configPath, configContent);
    console.log(`📝 环境配置已更新为: ${env}`);
  }

  // 更新产品数据模式
  updateProductDataMode(isProduction) {
    let productContent = fs.readFileSync(this.productPath, 'utf8');

    // 替换生产模式设置
    productContent = productContent.replace(
      /this\.isProduction = .*?;/,
      `this.isProduction = ${isProduction};`
    );

    fs.writeFileSync(this.productPath, productContent);
    console.log(`📦 产品数据模式已更新: ${isProduction ? '仅真实数据' : '混合数据'}`);
  }

  // 生成部署报告
  generateDeployReport() {
    const report = `
# 🚀 生产环境部署报告

## 📅 部署信息
- 部署时间: ${new Date().toLocaleString()}
- 环境模式: 生产环境
- 数据模式: 仅真实产品数据

## ✅ 已完成配置
- [x] 环境配置切换到生产模式
- [x] 产品数据切换到真实模式
- [x] 禁用虚拟测试数据

## ⚠️ 部署前检查清单
- [ ] 确认所有真实产品信息已添加
- [ ] 验证所有媒体文件路径正确
- [ ] 检查CDN配置（如使用）
- [ ] 测试所有功能正常工作
- [ ] 检查价格、库存等关键信息

## 📱 小程序发布步骤
1. 在微信开发者工具中点击"上传"
2. 填写版本号和更新说明
3. 在小程序后台提交审核
4. 审核通过后发布上线

## 🔄 如需回退到开发环境
运行命令: node scripts/deploy.js dev

---
生成时间: ${new Date().toISOString()}
`;

    const reportPath = path.join(this.rootPath, 'deploy-report.txt');
    fs.writeFileSync(reportPath, report);
    console.log('📊 部署报告已生成: deploy-report.txt');
  }

  // 检查文件存在性
  checkFileExists(filePath, description) {
    if (fs.existsSync(filePath)) {
      console.log(`✅ ${description}: 存在`);
      return true;
    } else {
      console.log(`❌ ${description}: 不存在`);
      return false;
    }
  }

  // 验证部署准备情况
  validateDeployment() {
    console.log('🔍 正在验证部署准备情况...');

    const checks = [
      {
        path: path.join(this.rootPath, 'images', 'protective-clothing'),
        desc: '防护服图片文件夹'
      },
      {
        path: path.join(this.rootPath, 'videos', 'protective-clothing'),
        desc: '防护服视频文件夹'
      },
      {
        path: this.configPath,
        desc: '环境配置文件'
      },
      {
        path: this.productPath,
        desc: '产品数据文件'
      }
    ];

    let allPassed = true;
    checks.forEach(check => {
      if (!this.checkFileExists(check.path, check.desc)) {
        allPassed = false;
      }
    });

    if (allPassed) {
      console.log('✅ 所有检查通过，可以部署');
    } else {
      console.log('❌ 部分检查失败，请先解决问题');
    }

    return allPassed;
  }
}

// 命令行执行
const args = process.argv.slice(2);
const command = args[0];

const deployManager = new DeployManager();

switch (command) {
  case 'prod':
  case 'production':
    if (deployManager.validateDeployment()) {
      deployManager.switchToProduction();
    }
    break;

  case 'dev':
  case 'development':
    deployManager.switchToDevelopment();
    break;

  case 'check':
    deployManager.validateDeployment();
    break;

  default:
    console.log(`
🚀 微信小程序部署管理工具

使用方法:
  node scripts/deploy.js prod     # 切换到生产环境
  node scripts/deploy.js dev      # 切换到开发环境
  node scripts/deploy.js check    # 检查部署准备情况

注意事项:
  - 生产环境将只显示真实产品数据
  - 开发环境包含测试数据便于调试
  - 部署前请确保所有真实数据已准备完毕
`);
}

module.exports = DeployManager;