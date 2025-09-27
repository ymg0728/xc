# 🌿 Git分支管理策略

## 📋 分支结构

我们采用 **Git Flow** 简化版本的分支管理策略：

```
main (生产分支)
├── develop (开发主分支)
├── feature/* (功能开发分支)
├── hotfix/* (紧急修复分支)
└── release/* (发布准备分支)
```

## 🎯 分支说明

### 🏠 main 分支
- **作用**: 生产就绪的稳定代码
- **保护**: 🔒 受保护分支，禁止直接推送
- **合并来源**: 仅接受来自 `release/*` 和 `hotfix/*` 的PR
- **标签**: 每次合并都创建版本标签 (v1.0.0, v1.1.0等)

### 🛠️ develop 分支
- **作用**: 开发主分支，集成最新功能
- **保护**: 🔒 受保护分支，禁止直接推送
- **合并来源**: 接受来自 `feature/*` 的PR
- **状态**: 保持可编译可运行状态

### ⚡ feature/* 分支
- **命名**: `feature/功能名称` (例: `feature/shopping-cart`)
- **来源**: 从 `develop` 创建
- **合并到**: `develop` 分支
- **生命周期**: 功能完成后删除

### 🚨 hotfix/* 分支
- **命名**: `hotfix/修复描述` (例: `hotfix/payment-bug`)
- **来源**: 从 `main` 创建
- **合并到**: `main` 和 `develop` 分支
- **紧急程度**: 生产环境紧急问题修复

### 📦 release/* 分支
- **命名**: `release/版本号` (例: `release/v1.2.0`)
- **来源**: 从 `develop` 创建
- **合并到**: `main` 和 `develop` 分支
- **作用**: 发布前的最终测试和小调整

## 🔄 工作流程

### 🆕 新功能开发
```bash
# 1. 从develop创建功能分支
git checkout develop
git pull origin develop
git checkout -b feature/shopping-cart

# 2. 开发功能
# ... 编码和提交 ...

# 3. 推送分支
git push -u origin feature/shopping-cart

# 4. 创建PR到develop分支
# 在GitHub上创建Pull Request
```

### 🐛 紧急修复
```bash
# 1. 从main创建hotfix分支
git checkout main
git pull origin main
git checkout -b hotfix/payment-bug

# 2. 修复问题
# ... 修复和提交 ...

# 3. 推送并创建PR
git push -u origin hotfix/payment-bug

# 4. 创建PR到main和develop
```

### 📋 发布流程
```bash
# 1. 从develop创建release分支
git checkout develop
git pull origin develop
git checkout -b release/v1.2.0

# 2. 最终测试和调整
# ... 修复和提交 ...

# 3. 合并到main并打标签
git checkout main
git merge --no-ff release/v1.2.0
git tag -a v1.2.0 -m "Release version 1.2.0"
git push origin main --tags

# 4. 合并回develop
git checkout develop
git merge --no-ff release/v1.2.0
git push origin develop

# 5. 删除release分支
git branch -d release/v1.2.0
git push origin --delete release/v1.2.0
```

## 📝 提交信息规范

采用 **Conventional Commits** 规范：

```
类型(范围): 描述

[可选的正文]

[可选的脚注]
```

### 🏷️ 提交类型
- `feat`: 新功能
- `fix`: 修复bug
- `docs`: 文档修改
- `style`: 代码格式修改
- `refactor`: 代码重构
- `test`: 测试代码
- `chore`: 构建工具或辅助工具修改

### 📖 示例
```bash
feat(shopping-cart): 添加商品到购物车功能
fix(payment): 修复支付回调处理错误
docs(readme): 更新安装说明
style(product): 统一商品页面样式格式
```

## 🛡️ 分支保护规则

### main分支保护
- ✅ 限制推送到匹配的分支
- ✅ 要求拉取请求审查
- ✅ 要求状态检查通过
- ✅ 要求分支为最新状态
- ✅ 限制管理员

### develop分支保护
- ✅ 限制推送到匹配的分支
- ✅ 要求拉取请求审查
- ✅ 要求状态检查通过

## 📊 分支状态监控

### 健康指标
- 🟢 **良好**: 所有分支都有最新提交且无冲突
- 🟡 **警告**: 有分支落后main/develop > 10个提交
- 🔴 **问题**: 有分支存在合并冲突

### 定期维护
- 🧹 **每周清理**: 删除已合并的功能分支
- 📊 **月度审查**: 检查分支策略执行情况
- 🚀 **季度优化**: 根据团队反馈优化流程

## ⚙️ 自动化配置

### GitHub Actions工作流
```yaml
# .github/workflows/branch-check.yml
name: Branch Protection
on:
  pull_request:
    branches: [ main, develop ]
jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - name: Check commit format
      - name: Run tests
      - name: Code quality check
```

---

**🎯 遵循这个分支策略，可以确保代码质量，减少冲突，提高开发效率！**