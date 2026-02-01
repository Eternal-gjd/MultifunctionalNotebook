# 多功能记事平台 - 项目知识库

**Generated:** 2026-01-31
**Commit:** 20d9273
**Branch:** main

## 概览

Nuxt 3 全栈记事平台：财务记录、密码保险箱、笔记、待办、书签、文本片段。MongoDB + TailwindCSS + @sidebase/nuxt-auth。

## 结构

```
记事本_web/
├── app/                  # Nuxt 3 应用主目录 (所有操作在此)
│   ├── components/       # Vue 组件 (ui/, finance/, layout/)
│   ├── composables/      # 状态管理 (9个 use*.ts)
│   ├── pages/            # 页面路由
│   ├── server/           # API + 数据模型
│   └── tests/            # Vitest 测试
├── .sisyphus/            # 项目文档/计划 (非代码)
└── [无根目录 package.json]
```

## 快速定位

| 任务 | 位置 | 备注 |
|------|------|------|
| 添加新页面 | `app/pages/` | 文件路由，支持 `[id].vue` 动态路由 |
| 添加 API | `app/server/api/` | `index.get.ts`, `[id].put.ts` 命名 |
| 添加数据模型 | `app/server/models/` | Mongoose schema，导出到 index.ts |
| 添加组件 | `app/components/` | 自动导入，`<UiButton>` 格式 |
| 添加状态逻辑 | `app/composables/` | `useXxx.ts` 格式，返回 `{ items, loading, error, fetchXxx, ... }` |
| 添加测试 | `app/tests/` | 镜像源码结构，`*.test.ts` |
| 查看已知问题 | `.sisyphus/notepads/project-fixes/problems.md` | |

## 命令

```bash
cd app
npm run dev          # 开发服务器 (dotenv 加载 .env)
npm run build        # 生产构建
npm run test         # Vitest 监视模式
npm run test:run     # 单次测试
npm run lint:fix     # ESLint 修复
```

## 代码风格

| 规则 | 值 |
|------|-----|
| 分号 | 无 |
| 引号 | 单引号 |
| 行宽 | 100 |
| 语言 | 中文注释、中文错误消息 |
| TypeScript | 宽松模式 (strict: false) |
| 组件名 | 允许单词 (不强制多词) |

## 禁止操作

| 禁止 | 原因 |
|------|------|
| `auth.baseURL` 设为完整 origin | 导致 /session 递归错误 |
| MongoDB 聚合用字符串 ID | 必须 `new mongoose.Types.ObjectId()` |
| 密码模块 teamMode | 安全设计，永远只返回当前用户 |
| `nitro.preset: 'static'` + 认证 | 会导致 API 404 |
| 预渲染根页面 | AUTH_NO_ORIGIN 警告 |
| Bun vitest: `vi.hoisted()`, `vi.setSystemTime()` | 不支持 |

## 约束保持

- `auth.baseURL: '/api/auth'` + `originEnvKey: ''` — 不要改
- 所有 API 使用 `requireAuth(event)` + `userId` 过滤
- 使用 `useToast()` / `useConfirm()` 而非原生 `alert()`
- 禁止操作 Git 除非明确许可

## 环境变量

| 变量 | 说明 |
|------|------|
| `MONGODB_URI` | MongoDB 连接 (默认 localhost:27017) |
| `AUTH_SECRET` | 认证密钥 (至少32字符) |
| `AUTH_ORIGIN` | 应用域名 |

## 已知技术债务

1. TypeScript 宽松模式 (`strict: false`)
2. 部分页面使用原生 `alert()`/`confirm()`
3. Dashboard 数据需接入真实 API
4. Docker 构建时 AUTH_NO_ORIGIN 警告
