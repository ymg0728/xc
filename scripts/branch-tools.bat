@echo off
chcp 65001 >nul
setlocal enabledelayedexpansion

echo Testing branch tools...

REM 🌿 Git分支管理工具脚本 (Windows版本)
REM 提供快捷的分支操作命令

if "%1"=="" goto :show_help
if "%1"=="help" goto :show_help
if "%1"=="-h" goto :show_help
if "%1"=="--help" goto :show_help

if "%1"=="feature" goto :create_feature
if "%1"=="hotfix" goto :create_hotfix
if "%1"=="release" goto :create_release
if "%1"=="cleanup" goto :cleanup_branches
if "%1"=="status" goto :show_status
if "%1"=="sync" goto :sync_branches

echo ❌ 未知命令: %1
echo.
goto :show_help

:show_help
echo.
echo 🌿 Git分支管理工具
echo ==================
echo.
echo 🟢 可用命令:
echo   branch-tools.bat feature ^<名称^>    - 创建功能分支
echo   branch-tools.bat hotfix ^<名称^>     - 创建热修复分支
echo   branch-tools.bat release ^<版本^>    - 创建发布分支
echo   branch-tools.bat cleanup           - 清理已合并分支
echo   branch-tools.bat status            - 显示分支状态
echo   branch-tools.bat sync              - 同步所有分支
echo.
echo 💡 示例:
echo   branch-tools.bat feature shopping-cart
echo   branch-tools.bat hotfix payment-bug
echo   branch-tools.bat release v1.2.0
echo.
goto :end

:create_feature
if "%2"=="" (
    echo ❌ 错误: 请提供功能名称
    echo 用法: branch-tools.bat feature ^<名称^>
    goto :end
)

set branch_name=feature/%2

echo.
echo 🚀 创建功能分支: %branch_name%
echo.

REM 切换到develop分支并更新
git checkout develop
git pull origin develop

REM 创建并切换到功能分支
git checkout -b %branch_name%

echo.
echo ✅ 功能分支 '%branch_name%' 创建成功
echo 💡 开发完成后执行:
echo    git push -u origin %branch_name%
echo    然后在GitHub创建PR到develop分支
echo.
goto :end

:create_hotfix
if "%2"=="" (
    echo ❌ 错误: 请提供修复名称
    echo 用法: branch-tools.bat hotfix ^<名称^>
    goto :end
)

set branch_name=hotfix/%2

echo.
echo 🚨 创建热修复分支: %branch_name%
echo.

REM 切换到main分支并更新
git checkout main
git pull origin main

REM 创建并切换到热修复分支
git checkout -b %branch_name%

echo.
echo ✅ 热修复分支 '%branch_name%' 创建成功
echo 💡 修复完成后执行:
echo    git push -u origin %branch_name%
echo    然后在GitHub创建PR到main和develop分支
echo.
goto :end

:create_release
if "%2"=="" (
    echo ❌ 错误: 请提供版本号
    echo 用法: branch-tools.bat release ^<版本^>
    goto :end
)

set branch_name=release/%2

echo.
echo 📦 创建发布分支: %branch_name%
echo.

REM 切换到develop分支并更新
git checkout develop
git pull origin develop

REM 创建并切换到发布分支
git checkout -b %branch_name%

echo.
echo ✅ 发布分支 '%branch_name%' 创建成功
echo 💡 发布准备完成后:
echo    1. 合并到main分支并打标签
echo    2. 合并回develop分支
echo    3. 删除发布分支
echo.
goto :end

:cleanup_branches
echo.
echo 🧹 清理已合并的分支...
echo.

REM 切换到develop分支
git checkout develop

echo 📋 检查已合并的分支...
git branch --merged develop

echo.
echo ⚠️ 确认删除已合并的功能分支? (y/N)
set /p confirm=
if /i "%confirm%"=="y" (
    echo 正在清理本地分支...
    for /f "tokens=*" %%i in ('git branch --merged develop ^| findstr /v /c:"develop" ^| findstr /v /c:"main" ^| findstr /v /c:"*"') do (
        git branch -d %%i
    )

    echo 正在清理远程分支引用...
    git remote prune origin

    echo ✅ 分支清理完成
) else (
    echo 取消清理操作
)
echo.
goto :end

:show_status
echo.
echo 📊 Git分支状态
echo =================
echo.

REM 当前分支
for /f "tokens=*" %%i in ('git branch --show-current') do set current_branch=%%i
echo 🔸 当前分支: !current_branch!
echo.

echo 📋 所有分支:
git branch -a
echo.

echo 📈 分支同步状态:
git status -s -b
echo.

echo 📝 最近提交 (前5个):
git log --oneline -5
echo.
goto :end

:sync_branches
echo.
echo 🔄 同步所有分支...
echo.

REM 获取远程更新
git fetch --all --prune

echo 🔄 同步main分支
git checkout main
git pull origin main

echo 🔄 同步develop分支
git checkout develop
git pull origin develop

echo.
echo ✅ 所有分支同步完成
echo.
goto :end

:end
pause