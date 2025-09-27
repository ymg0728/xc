#!/bin/bash

# 🌿 Git分支管理工具脚本
# 提供快捷的分支操作命令

set -e  # 遇到错误立即退出

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
PURPLE='\033[0;35m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# 显示帮助信息
show_help() {
    echo -e "${BLUE}🌿 Git分支管理工具${NC}"
    echo -e "${BLUE}==================${NC}"
    echo ""
    echo -e "${GREEN}可用命令:${NC}"
    echo -e "  ${CYAN}./branch-tools.sh feature <名称>${NC}    - 创建功能分支"
    echo -e "  ${CYAN}./branch-tools.sh hotfix <名称>${NC}     - 创建热修复分支"
    echo -e "  ${CYAN}./branch-tools.sh release <版本>${NC}    - 创建发布分支"
    echo -e "  ${CYAN}./branch-tools.sh cleanup${NC}          - 清理已合并分支"
    echo -e "  ${CYAN}./branch-tools.sh status${NC}           - 显示分支状态"
    echo -e "  ${CYAN}./branch-tools.sh sync${NC}             - 同步所有分支"
    echo ""
    echo -e "${YELLOW}示例:${NC}"
    echo -e "  ${PURPLE}./branch-tools.sh feature shopping-cart${NC}"
    echo -e "  ${PURPLE}./branch-tools.sh hotfix payment-bug${NC}"
    echo -e "  ${PURPLE}./branch-tools.sh release v1.2.0${NC}"
}

# 创建功能分支
create_feature() {
    local feature_name=$1
    if [ -z "$feature_name" ]; then
        echo -e "${RED}❌ 错误: 请提供功能名称${NC}"
        echo -e "${YELLOW}用法: ./branch-tools.sh feature <名称>${NC}"
        exit 1
    fi

    local branch_name="feature/$feature_name"

    echo -e "${BLUE}🚀 创建功能分支: $branch_name${NC}"

    # 切换到develop分支并更新
    git checkout develop
    git pull origin develop

    # 创建并切换到功能分支
    git checkout -b "$branch_name"

    echo -e "${GREEN}✅ 功能分支 '$branch_name' 创建成功${NC}"
    echo -e "${CYAN}💡 开发完成后执行:${NC}"
    echo -e "   git push -u origin $branch_name"
    echo -e "   然后在GitHub创建PR到develop分支"
}

# 创建热修复分支
create_hotfix() {
    local hotfix_name=$1
    if [ -z "$hotfix_name" ]; then
        echo -e "${RED}❌ 错误: 请提供修复名称${NC}"
        echo -e "${YELLOW}用法: ./branch-tools.sh hotfix <名称>${NC}"
        exit 1
    fi

    local branch_name="hotfix/$hotfix_name"

    echo -e "${RED}🚨 创建热修复分支: $branch_name${NC}"

    # 切换到main分支并更新
    git checkout main
    git pull origin main

    # 创建并切换到热修复分支
    git checkout -b "$branch_name"

    echo -e "${GREEN}✅ 热修复分支 '$branch_name' 创建成功${NC}"
    echo -e "${CYAN}💡 修复完成后执行:${NC}"
    echo -e "   git push -u origin $branch_name"
    echo -e "   然后在GitHub创建PR到main和develop分支"
}

# 创建发布分支
create_release() {
    local version=$1
    if [ -z "$version" ]; then
        echo -e "${RED}❌ 错误: 请提供版本号${NC}"
        echo -e "${YELLOW}用法: ./branch-tools.sh release <版本>${NC}"
        exit 1
    fi

    local branch_name="release/$version"

    echo -e "${PURPLE}📦 创建发布分支: $branch_name${NC}"

    # 切换到develop分支并更新
    git checkout develop
    git pull origin develop

    # 创建并切换到发布分支
    git checkout -b "$branch_name"

    echo -e "${GREEN}✅ 发布分支 '$branch_name' 创建成功${NC}"
    echo -e "${CYAN}💡 发布准备完成后:${NC}"
    echo -e "   1. 合并到main分支并打标签"
    echo -e "   2. 合并回develop分支"
    echo -e "   3. 删除发布分支"
}

# 清理已合并的分支
cleanup_branches() {
    echo -e "${YELLOW}🧹 清理已合并的分支...${NC}"

    # 切换到develop分支
    git checkout develop

    # 获取已合并到develop的分支
    merged_branches=$(git branch --merged develop | grep -v -E "(develop|main|\*)" | xargs -n 1)

    if [ -n "$merged_branches" ]; then
        echo -e "${GREEN}📋 发现已合并的分支:${NC}"
        echo "$merged_branches"

        echo -e "${YELLOW}⚠️  确认删除这些分支? (y/N)${NC}"
        read -r confirm

        if [[ $confirm =~ ^[Yy]$ ]]; then
            echo "$merged_branches" | xargs git branch -d
            echo -e "${GREEN}✅ 本地分支清理完成${NC}"

            # 清理远程分支引用
            git remote prune origin
            echo -e "${GREEN}✅ 远程分支引用清理完成${NC}"
        else
            echo -e "${CYAN}取消清理操作${NC}"
        fi
    else
        echo -e "${GREEN}✅ 没有发现需要清理的分支${NC}"
    fi
}

# 显示分支状态
show_status() {
    echo -e "${BLUE}📊 Git分支状态${NC}"
    echo -e "${BLUE}=================${NC}"
    echo ""

    # 当前分支
    current_branch=$(git branch --show-current)
    echo -e "${GREEN}🔸 当前分支: $current_branch${NC}"
    echo ""

    # 所有分支
    echo -e "${CYAN}📋 所有分支:${NC}"
    git branch -a --format="%(if)%(HEAD)%(then)* %(else)  %(end)%(refname:short) %(upstream:short)"
    echo ""

    # 分支状态
    echo -e "${PURPLE}📈 分支同步状态:${NC}"
    git for-each-ref --format="%(refname:short) %(upstream:track)" refs/heads
    echo ""

    # 最近提交
    echo -e "${YELLOW}📝 最近提交 (前5个):${NC}"
    git log --oneline -5
}

# 同步所有分支
sync_branches() {
    echo -e "${BLUE}🔄 同步所有分支...${NC}"

    # 获取远程更新
    git fetch --all --prune

    # 同步main分支
    echo -e "${GREEN}🔄 同步main分支${NC}"
    git checkout main
    git pull origin main

    # 同步develop分支
    echo -e "${GREEN}🔄 同步develop分支${NC}"
    git checkout develop
    git pull origin develop

    echo -e "${GREEN}✅ 所有分支同步完成${NC}"
}

# 主函数
main() {
    if [ $# -eq 0 ]; then
        show_help
        exit 0
    fi

    case "$1" in
        "feature")
            create_feature "$2"
            ;;
        "hotfix")
            create_hotfix "$2"
            ;;
        "release")
            create_release "$2"
            ;;
        "cleanup")
            cleanup_branches
            ;;
        "status")
            show_status
            ;;
        "sync")
            sync_branches
            ;;
        "help"|"-h"|"--help")
            show_help
            ;;
        *)
            echo -e "${RED}❌ 未知命令: $1${NC}"
            echo ""
            show_help
            exit 1
            ;;
    esac
}

# 执行主函数
main "$@"