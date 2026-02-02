# 多功能记事平台

一个功能完整的个人数据管理平台，包含财务记录、密码管理、笔记、待办事项、书签收藏和文本片段等功能。

## 功能特性

### 🔐 密码保险箱

- 端到端加密 (AES-256-GCM)
- 主密码保护
- 恢复码机制
- 5分钟自动锁定
- 一键复制密码

### 💰 财务记录

- 收入/支出管理
- 分类统计
- 月度趋势图表
- 模板保存与复用
- CSV/JSON 导出

### 📝 笔记管理

- Markdown 支持
- 分类管理
- 全文搜索
- 收藏功能

### ✅ 待办事项

- 任务状态管理
- 截止日期提醒
- 优先级设置
- 分类筛选

### 🔖 书签收藏

- URL 元数据自动抓取
- 分类管理
- 访问统计

### 📋 文本片段

- 常用文本模板
- 一键复制
- 使用频率排序

### 👨‍💼 管理后台

- 用户管理
- 系统统计
- 数据概览

## 技术栈

- **前端**: Vue 3 / Nuxt 3
- **UI**: TailwindCSS
- **数据库**: MongoDB + Mongoose
- **认证**: @sidebase/nuxt-auth
- **加密**: Web Crypto API (AES-256-GCM)
- **图表**: Chart.js + vue-chartjs
- **部署**: Docker

## 快速开始

### 开发环境

```bash
# 安装依赖
cd app
npm install

# 启动 MongoDB (需要本地安装)
mongod --dbpath /path/to/data

# 启动开发服务器
npm run dev
```

访问 http://localhost:3000

### Docker Compose 部署（推荐）

**1. 克隆项目**

```bash
git clone https://gitcode.com/SenLinLonWord/MultifunctionalNotebook.git
cd MultifunctionalNotebook/app
```

**2. 配置环境变量**

```bash
cp .env.example .env
```

编辑 `.env` 文件：

```bash
# 必须修改！生成一个至少32字符的随机密钥
AUTH_SECRET=你的随机密钥至少32个字符abcdefghijk

# 改成你的服务器域名或IP
AUTH_ORIGIN=https://你的域名.com
```

**3. 启动服务**

```bash
docker-compose up -d
```

服务会在 `http://服务器IP:3000` 启动，包含：

- **app** - Nuxt 应用 (端口 3000)
- **mongo** - MongoDB 数据库 (端口 27017)

### 反向代理 + HTTPS（生产推荐）

如果需要域名访问和 HTTPS，配合 Nginx：

```nginx
server {
    listen 80;
    server_name 你的域名.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name 你的域名.com;

    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### Docker 常用命令

| 操作     | 命令                          |
| -------- | ----------------------------- |
| 启动     | `docker-compose up -d`        |
| 停止     | `docker-compose down`         |
| 查看日志 | `docker-compose logs -f app`  |
| 重新构建 | `docker-compose up -d --build`|
| 查看状态 | `docker-compose ps`           |

### 数据备份与恢复

MongoDB 数据存储在 Docker volume：

- `mongo-data` - 数据库文件
- `mongo-config` - 配置文件

**备份：**

```bash
docker exec notes-mongodb mongodump --out=/data/backup
docker cp notes-mongodb:/data/backup ./backup
```

**恢复：**

```bash
docker cp ./backup notes-mongodb:/data/backup
docker exec notes-mongodb mongorestore /data/backup
```

## 环境变量

| 变量          | 必填 | 说明                   | 默认值                                   |
| ------------- | ---- | ---------------------- | ---------------------------------------- |
| `AUTH_SECRET` | ✅   | 认证密钥（至少32字符） | -                                        |
| `AUTH_ORIGIN` | ✅   | 应用访问地址（含协议） | http://localhost:3000                    |
| `MONGODB_URI` | ❌   | MongoDB 连接地址       | mongodb://localhost:27017/notes-platform |

> **注意**: Docker Compose 模式下 `MONGODB_URI` 会自动配置为容器内地址，无需手动设置。

## 项目结构

```
app/
├── assets/css/          # 样式文件
├── components/          # Vue 组件
├── composables/         # Composables
├── layouts/             # 布局组件
├── middleware/          # 中间件
├── pages/               # 页面
│   ├── auth/           # 认证页面
│   ├── dashboard/      # 仪表板
│   ├── passwords/      # 密码保险箱
│   ├── finance/        # 财务记录
│   ├── notes/          # 笔记
│   ├── todos/          # 待办事项
│   ├── bookmarks/      # 书签
│   ├── snippets/       # 文本片段
│   └── admin/          # 管理后台
├── server/
│   ├── api/            # API 端点
│   ├── models/         # 数据模型
│   ├── plugins/        # 服务端插件
│   └── utils/          # 工具函数
├── utils/               # 客户端工具
├── nuxt.config.ts       # Nuxt 配置
├── Dockerfile           # Docker 镜像
└── docker-compose.yml   # Docker Compose
```

## 安全说明

- 所有密码数据使用 AES-256-GCM 端到端加密
- 密钥从主密码派生，服务器无法解密
- 恢复码仅在设置时显示一次
- 5分钟无操作自动锁定密码保险箱
- 所有数据按用户隔离

## 开发

```bash
# 类型检查
npm run typecheck

# 构建
npm run build

# 预览构建
npm run preview
```

## 许可证

MIT
