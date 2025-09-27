# 🤖 GitHub仓库信息自动设置

## 📋 自动化脚本说明

我已经为您创建了三个自动化脚本来设置GitHub仓库信息：

### 📁 脚本文件
- `setup-github-repo.sh` - Linux/Mac 脚本
- `setup-github-repo.bat` - Windows 批处理脚本
- `setup-github-repo.ps1` - Windows PowerShell 脚本

## 🔑 前置条件：获取GitHub Token

**必须先获取GitHub Personal Access Token**：

### 步骤1：访问GitHub设置
```
https://github.com/settings/tokens
```

### 步骤2：生成新Token
1. 点击 **"Generate new token (classic)"**
2. 给Token起个名字：`Repo Setup Script`
3. 选择过期时间：`30 days` 或 `No expiration`
4. 勾选权限：**`repo`** (完整仓库访问权限)
5. 点击 **"Generate token"**
6. **立即复制Token**（只显示一次）

### 步骤3：设置环境变量

**Windows命令行**：
```cmd
set GITHUB_TOKEN=your_token_here
```

**Windows PowerShell**：
```powershell
$env:GITHUB_TOKEN = "your_token_here"
```

**Linux/Mac**：
```bash
export GITHUB_TOKEN=your_token_here
```

## 🚀 运行脚本

### Windows用户（推荐PowerShell）
```powershell
# 进入项目目录
cd E:\xiangmu\zhengshi

# 设置Token
$env:GITHUB_TOKEN = "your_token_here"

# 运行脚本
.\setup-github-repo.ps1
```

### Windows用户（批处理版本）
```cmd
# 进入项目目录
cd E:\xiangmu\zhengshi

# 设置Token
set GITHUB_TOKEN=your_token_here

# 运行脚本
setup-github-repo.bat
```

### Linux/Mac用户
```bash
# 进入项目目录
cd /path/to/your/project

# 设置Token
export GITHUB_TOKEN=your_token_here

# 给脚本执行权限
chmod +x setup-github-repo.sh

# 运行脚本
./setup-github-repo.sh
```

## 📝 脚本将设置以下信息

### 🏷️ 仓库描述
```
🛍️ 功能完整的微信小程序电商系统 - 集成商品管理、会员体系、订单处理、支付系统等核心电商功能，现代化UI设计，高质量代码实现
```

### 🔖 主题标签
```
wechat-miniprogram
e-commerce
javascript
wxss
wxml
shopping-cart
member-system
payment-system
mobile-app
frontend
retail
online-store
chinese
ui-design
responsive
```

### 🌐 项目网站
```
https://github.com/ymg0728/-siren
```

## ✅ 成功后的效果

运行成功后，您的GitHub仓库将显示：

```
📁 ymg0728/-siren Private

🛍️ 功能完整的微信小程序电商系统 - 集成商品管理、会员体系、订单处理、支付系统等核心电商功能，现代化UI设计，高质量代码实现

🏷️ wechat-miniprogram e-commerce javascript mobile-app frontend retail online-store chinese ui-design responsive

📊 JavaScript 85% | WXSS 10% | WXML 5%
```

## 🔧 故障排除

### 常见错误

**1. Token错误**
```
❌ 401 Unauthorized
```
**解决方案**: 检查Token是否正确设置，是否有repo权限

**2. 仓库不存在**
```
❌ 404 Not Found
```
**解决方案**: 确认仓库名称和用户名是否正确

**3. 网络错误**
```
❌ Network Error
```
**解决方案**: 检查网络连接，稍后重试

### 验证设置
运行脚本后，访问以下链接验证：
```
https://github.com/ymg0728/-siren
```

## 🎯 一键执行示例

**Windows PowerShell（完整命令）**：
```powershell
# 设置Token（替换为您的实际Token）
$env:GITHUB_TOKEN = "ghp_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"

# 进入项目目录并运行脚本
cd E:\xiangmu\zhengshi; .\setup-github-repo.ps1
```

---

**🎉 运行成功后，您的GitHub仓库就会有完整的项目介绍了！**