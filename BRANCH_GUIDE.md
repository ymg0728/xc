# 🌿 分支管理快速指南

## 🎯 新的分支结构

我们已经成功实施了新的Git分支管理策略：

```
main (生产分支) ← 当前位置
└── develop (开发分支) ← 新创建 ✨
    ├── feature/* (功能分支)
    ├── hotfix/* (热修复分支)
    └── release/* (发布分支)
```

## 🚀 立即可用的工具

### 📱 Windows用户 (推荐)
```bash
# 进入项目目录
cd E:\xiangmu\zhengshi

# 使用分支工具
scripts\branch-tools.bat feature shopping-cart
scripts\branch-tools.bat status
```

### 🐧 Linux/Mac用户
```bash
# 给脚本执行权限
chmod +x scripts/branch-tools.sh

# 使用分支工具
./scripts/branch-tools.sh feature shopping-cart
./scripts/branch-tools.sh status
```

## 📖 常用操作指南

### 🆕 开始新功能开发
```bash
# 方法1: 使用工具脚本 (推荐)
scripts\branch-tools.bat feature shopping-cart

# 方法2: 手动操作
git checkout develop
git pull origin develop
git checkout -b feature/shopping-cart
```

### 🐛 紧急问题修复
```bash
# 方法1: 使用工具脚本 (推荐)
scripts\branch-tools.bat hotfix payment-bug

# 方法2: 手动操作
git checkout main
git pull origin main
git checkout -b hotfix/payment-bug
```

### 📦 准备发布版本
```bash
# 方法1: 使用工具脚本 (推荐)
scripts\branch-tools.bat release v1.2.0

# 方法2: 手动操作
git checkout develop
git pull origin develop
git checkout -b release/v1.2.0
```

### 🧹 清理无用分支
```bash
# 使用工具脚本
scripts\branch-tools.bat cleanup

# 手动清理
git checkout develop
git branch --merged develop | findstr /v "develop main *" | xargs git branch -d
```

### 📊 查看分支状态
```bash
# 使用工具脚本
scripts\branch-tools.bat status

# 手动查看
git branch -a
git status
```

### 🔄 同步所有分支
```bash
# 使用工具脚本
scripts\branch-tools.bat sync

# 手动同步
git fetch --all --prune
git checkout main && git pull origin main
git checkout develop && git pull origin develop
```

## 🔄 工作流程示例

### 🎯 完整功能开发流程

**1. 创建功能分支**
```bash
scripts\branch-tools.bat feature shopping-cart
```

**2. 开发功能**
```bash
# 编写代码...
git add .
git commit -m "feat(cart): 添加商品到购物车功能"
```

**3. 推送分支**
```bash
git push -u origin feature/shopping-cart
```

**4. 创建Pull Request**
- 访问: https://github.com/ymg0728/-siren/compare
- 选择: `feature/shopping-cart` → `develop`
- 填写PR描述并创建

**5. 合并后清理**
```bash
git checkout develop
git pull origin develop
git branch -d feature/shopping-cart
```

## 📋 分支命名规范

### ✅ 推荐命名
```bash
feature/shopping-cart          # 购物车功能
feature/user-authentication    # 用户认证
feature/payment-integration    # 支付集成

hotfix/login-bug              # 登录错误修复
hotfix/payment-timeout        # 支付超时修复

release/v1.2.0                # 版本发布
release/v2.0.0-beta           # 测试版发布
```

### ❌ 避免的命名
```bash
feature/fix                   # 过于简单
feature/update               # 不明确
hotfix/bug                   # 没有描述
my-feature                   # 缺少类型前缀
```

## 🎯 当前状态

### ✅ 已完成
- [x] 创建 `develop` 分支
- [x] 推送到远程仓库
- [x] 创建分支管理脚本
- [x] 编写操作指南
- [x] 设置分支策略文档

### 📋 下一步建议

**立即行动**:
1. 在GitHub设置分支保护规则
2. 开始使用 `develop` 分支进行日常开发
3. 为现有问题创建对应的功能分支

**GitHub分支保护设置**:
1. 访问: https://github.com/ymg0728/-siren/settings/branches
2. 为 `main` 分支添加保护规则
3. 为 `develop` 分支添加保护规则

## 🆘 常见问题

### Q: 如何切换回旧的分支模式？
```bash
git checkout main  # 切换回主分支继续单分支开发
```

### Q: 工具脚本执行失败怎么办？
```bash
# 检查权限
chmod +x scripts/branch-tools.sh

# 手动执行Git命令
git checkout develop
git pull origin develop
git checkout -b feature/your-feature
```

### Q: 如何删除远程分支？
```bash
git push origin --delete feature/old-feature
```

---

**🎉 现在您可以使用更专业的Git分支管理策略了！**

**💡 建议**: 从下次功能开发开始，使用新的分支策略，体验更规范的开发流程。