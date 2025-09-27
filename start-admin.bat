@echo off
chcp 65001 >nul
echo.
echo ====================================================
echo 🚀 微信小程序电商管理后台启动脚本
echo ====================================================
echo.

echo 📋 启动步骤:
echo 1️⃣ 启动后端API服务器 (端口: 3000)
echo 2️⃣ 启动前端管理后台 (端口: 5173)
echo.

echo ⏰ 正在启动后端API服务器...
start "后端API服务器" cmd /k "cd /d E:\xiangmu\zhengshi && npm run dev"

echo ⏰ 等待3秒后启动前端服务器...
timeout /t 3 /nobreak >nul

echo ⏰ 正在启动前端管理后台...
start "前端管理后台" cmd /k "cd /d E:\xiangmu\zhengshi\admin-dashboard && npm run dev"

echo.
echo ✅ 启动完成！
echo.
echo 📱 访问地址:
echo 🖥️ 管理后台: http://localhost:5173
echo 🔧 API服务器: http://localhost:3000
echo 📚 API文档: http://localhost:3000/api/docs
echo.
echo 🔐 默认登录信息:
echo 用户名: admin
echo 密码: admin123
echo.
echo ⚠️ 注意: 请保持两个命令行窗口运行状态
echo.
pause