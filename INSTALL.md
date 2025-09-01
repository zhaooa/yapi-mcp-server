# 安装指南

## 快速开始

### 1. 安装包

```bash
npm install yapi-mcp-server
```

### 2. 配置环境变量

创建 `.env` 文件并配置以下变量：

```bash
# YApi 服务器配置
YAPI_BASE_URL=https://your-yapi-server.com

# 认证方式1: Token认证
YAPI_TOKEN=your_yapi_token_here

# 认证方式2: 用户名密码认证
YAPI_USERNAME=your_username_here
YAPI_PASSWORD=your_password_here
```

### 3. 在MCP客户端中配置

在你的MCP客户端配置文件中添加：

```json
{
  "mcpServers": {
    "yapi": {
      "command": "npx",
      "args": [
        "-y",
        "yapi-mcp-server"
      ],
      "env": {
        "YAPI_BASE_URL": "https://your-yapi-server.com",
        "YAPI_TOKEN": "your_yapi_token_here"
      }
    }
  }
}
```

## 开发环境设置

### 1. 克隆仓库

```bash
git clone https://github.com/yourusername/yapi-mcp-server.git
cd yapi-mcp-server
```

### 2. 安装依赖

```bash
npm install
```

### 3. 配置环境变量

```bash
cp env.example .env
# 编辑 .env 文件，设置你的YApi配置
```

### 4. 开发模式运行

```bash
npm run dev
```

### 5. 构建项目

```bash
npm run build
```

### 6. 运行测试

```bash
npm test
```

## 发布到npm

### 1. 登录npm

```bash
npm login
```

### 2. 发布

```bash
npm publish
```

或者使用发布脚本：

```bash
chmod +x scripts/publish.sh
./scripts/publish.sh
```

## 故障排除

### 常见问题

1. **模块找不到错误**
   - 确保已安装所有依赖：`npm install`
   - 检查TypeScript配置是否正确

2. **YApi连接失败**
   - 检查YAPI_BASE_URL是否正确
   - 确认网络连接正常
   - 验证Token或用户名密码是否正确

3. **权限错误**
   - 确保YApi Token有足够的权限
   - 检查项目ID和接口ID是否正确

### 获取帮助

- 查看 [README.md](./README.md) 获取详细文档
- 提交 [Issue](https://github.com/yourusername/yapi-mcp-server/issues) 报告问题
- 查看 [CHANGELOG.md](./CHANGELOG.md) 了解更新历史 