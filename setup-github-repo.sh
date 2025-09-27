#!/bin/bash

# GitHub仓库自动设置脚本
# 使用GitHub API设置仓库描述和主题标签

# 仓库信息
REPO_OWNER="ymg0728"
REPO_NAME="-siren"
REPO_FULL_NAME="$REPO_OWNER/$REPO_NAME"

# 仓库描述
DESCRIPTION="🛍️ 功能完整的微信小程序电商系统 - 集成商品管理、会员体系、订单处理、支付系统等核心电商功能，现代化UI设计，高质量代码实现"

# 主题标签
TOPICS='["wechat-miniprogram","e-commerce","javascript","wxss","wxml","shopping-cart","member-system","payment-system","mobile-app","frontend","retail","online-store","chinese","ui-design","responsive"]'

# 网站URL
HOMEPAGE="https://github.com/$REPO_FULL_NAME"

echo "🚀 开始设置GitHub仓库信息..."
echo "📁 仓库: $REPO_FULL_NAME"
echo "📝 描述: $DESCRIPTION"
echo "🏷️ 标签: $TOPICS"
echo "🌐 网站: $HOMEPAGE"
echo ""

# 注意：需要GitHub Personal Access Token
if [ -z "$GITHUB_TOKEN" ]; then
    echo "❌ 错误: 需要设置GITHUB_TOKEN环境变量"
    echo ""
    echo "📝 获取GitHub Token步骤:"
    echo "1. 访问: https://github.com/settings/tokens"
    echo "2. 点击 'Generate new token (classic)'"
    echo "3. 选择权限: repo (完整仓库访问权限)"
    echo "4. 复制生成的token"
    echo "5. 在命令行中运行:"
    echo "   export GITHUB_TOKEN=your_token_here"
    echo "   然后重新运行此脚本"
    echo ""
    exit 1
fi

# 设置仓库描述和网站
echo "📝 设置仓库描述和网站..."
curl -X PATCH \
  -H "Authorization: token $GITHUB_TOKEN" \
  -H "Accept: application/vnd.github.v3+json" \
  https://api.github.com/repos/$REPO_FULL_NAME \
  -d "{
    \"description\": \"$DESCRIPTION\",
    \"homepage\": \"$HOMEPAGE\"
  }"

echo ""
echo "🏷️ 设置仓库主题标签..."
curl -X PUT \
  -H "Authorization: token $GITHUB_TOKEN" \
  -H "Accept: application/vnd.github.mercy-preview+json" \
  https://api.github.com/repos/$REPO_FULL_NAME/topics \
  -d "{\"names\": $TOPICS}"

echo ""
echo "✅ GitHub仓库信息设置完成！"
echo "🌐 访问查看: https://github.com/$REPO_FULL_NAME"