# GitHub仓库信息设置脚本 (PowerShell版本)

# 仓库信息
$REPO_OWNER = "ymg0728"
$REPO_NAME = "-siren"
$REPO_FULL_NAME = "$REPO_OWNER/$REPO_NAME"

# 仓库描述
$DESCRIPTION = "🛍️ 功能完整的微信小程序电商系统 - 集成商品管理、会员体系、订单处理、支付系统等核心电商功能，现代化UI设计，高质量代码实现"

# 主题标签
$TOPICS = @("wechat-miniprogram","e-commerce","javascript","wxss","wxml","shopping-cart","member-system","payment-system","mobile-app","frontend","retail","online-store","chinese","ui-design","responsive")

# 网站URL
$HOMEPAGE = "https://github.com/$REPO_FULL_NAME"

Write-Host ""
Write-Host "🚀 GitHub仓库信息设置脚本" -ForegroundColor Green
Write-Host "================================" -ForegroundColor Green
Write-Host ""
Write-Host "📁 仓库: $REPO_FULL_NAME" -ForegroundColor Yellow
Write-Host "📝 描述: $DESCRIPTION" -ForegroundColor Yellow
Write-Host "🌐 网站: $HOMEPAGE" -ForegroundColor Yellow
Write-Host ""

# 检查GitHub Token
if (-not $env:GITHUB_TOKEN) {
    Write-Host "❌ 错误: 需要设置GITHUB_TOKEN环境变量" -ForegroundColor Red
    Write-Host ""
    Write-Host "📝 获取GitHub Token步骤:" -ForegroundColor Cyan
    Write-Host "1. 访问: https://github.com/settings/tokens" -ForegroundColor White
    Write-Host "2. 点击 'Generate new token (classic)'" -ForegroundColor White
    Write-Host "3. 选择权限: repo (完整仓库访问权限)" -ForegroundColor White
    Write-Host "4. 复制生成的token" -ForegroundColor White
    Write-Host "5. 在PowerShell中运行:" -ForegroundColor White
    Write-Host "   `$env:GITHUB_TOKEN = 'your_token_here'" -ForegroundColor Gray
    Write-Host "   然后重新运行此脚本" -ForegroundColor Gray
    Write-Host ""
    Read-Host "按Enter键退出"
    exit 1
}

# 设置请求头
$headers = @{
    "Authorization" = "token $env:GITHUB_TOKEN"
    "Accept" = "application/vnd.github.v3+json"
    "User-Agent" = "PowerShell-Script"
}

# 设置仓库描述和网站
Write-Host "📝 设置仓库描述和网站..." -ForegroundColor Green
$body = @{
    description = $DESCRIPTION
    homepage = $HOMEPAGE
} | ConvertTo-Json

try {
    $response = Invoke-RestMethod -Uri "https://api.github.com/repos/$REPO_FULL_NAME" -Method PATCH -Headers $headers -Body $body -ContentType "application/json"
    Write-Host "✅ 仓库描述设置成功" -ForegroundColor Green
}
catch {
    Write-Host "❌ 设置仓库描述失败: $($_.Exception.Message)" -ForegroundColor Red
}

# 设置主题标签
Write-Host "🏷️ 设置仓库主题标签..." -ForegroundColor Green
$topicsHeaders = $headers.Clone()
$topicsHeaders["Accept"] = "application/vnd.github.mercy-preview+json"

$topicsBody = @{
    names = $TOPICS
} | ConvertTo-Json

try {
    $response = Invoke-RestMethod -Uri "https://api.github.com/repos/$REPO_FULL_NAME/topics" -Method PUT -Headers $topicsHeaders -Body $topicsBody -ContentType "application/json"
    Write-Host "✅ 主题标签设置成功" -ForegroundColor Green
}
catch {
    Write-Host "❌ 设置主题标签失败: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host ""
Write-Host "✅ GitHub仓库信息设置完成！" -ForegroundColor Green
Write-Host "🌐 访问查看: https://github.com/$REPO_FULL_NAME" -ForegroundColor Cyan
Write-Host ""
Read-Host "按Enter键退出"