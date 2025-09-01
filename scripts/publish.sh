#!/bin/bash

# YApi MCP Server 发布脚本

echo "🚀 开始发布 YApi MCP Server..."

# 检查是否在正确的分支
if [[ $(git branch --show-current) != "main" ]]; then
    echo "❌ 请在 main 分支上发布"
    exit 1
fi

# 检查是否有未提交的更改
if [[ -n $(git status --porcelain) ]]; then
    echo "❌ 有未提交的更改，请先提交"
    exit 1
fi

# 运行测试
echo "🧪 运行测试..."
npm test
if [ $? -ne 0 ]; then
    echo "❌ 测试失败"
    exit 1
fi

# 构建项目
echo "🔨 构建项目..."
npm run build
if [ $? -ne 0 ]; then
    echo "❌ 构建失败"
    exit 1
fi

# 运行代码检查
echo "🔍 运行代码检查..."
npm run lint
if [ $? -ne 0 ]; then
    echo "❌ 代码检查失败"
    exit 1
fi

# 获取当前版本
CURRENT_VERSION=$(node -p "require('./package.json').version")
echo "📦 当前版本: $CURRENT_VERSION"

# 询问新版本
read -p "请输入新版本号 (例如: 1.0.1): " NEW_VERSION

if [[ -z "$NEW_VERSION" ]]; then
    echo "❌ 版本号不能为空"
    exit 1
fi

# 更新版本号
npm version $NEW_VERSION --no-git-tag-version

# 提交更改
git add .
git commit -m "chore: bump version to $NEW_VERSION"

# 创建标签
git tag v$NEW_VERSION

# 推送到远程仓库
git push origin main
git push origin v$NEW_VERSION

# 发布到 npm
echo "📤 发布到 npm..."
npm publish

if [ $? -eq 0 ]; then
    echo "✅ 发布成功！"
    echo "📦 版本: $NEW_VERSION"
    echo "🔗 npm: https://www.npmjs.com/package/yapi-mcp-server"
else
    echo "❌ 发布失败"
    exit 1
fi 