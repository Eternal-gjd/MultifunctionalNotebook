# server/ - API 和数据层

## 概览

Nitro Server API，Mongoose 数据模型，认证中间件。

## 结构

```
server/
├── api/               # REST API 端点
│   ├── auth/          # 认证 (NextAuth catch-all + 注册)
│   ├── notes/         # 笔记 CRUD
│   ├── todos/         # 待办 CRUD + batch
│   ├── bookmarks/     # 书签 CRUD + fetch-meta + import
│   ├── snippets/      # 片段 CRUD
│   ├── passwords/     # 密码保险箱 (setup/unlock/reset)
│   ├── finance/       # 交易/分类/账户/统计
│   ├── teams/         # 团队管理
│   └── admin/         # 管理后台
├── models/            # Mongoose schema
├── utils/             # auth.ts, auditLog.ts
└── plugins/           # mongodb.ts (连接)
```

## API 命名约定

| 模式 | 示例 | HTTP |
|------|------|------|
| `index.get.ts` | 列表 | GET |
| `index.post.ts` | 创建 | POST |
| `[id].put.ts` | 更新 | PUT |
| `[id].delete.ts` | 删除 | DELETE |
| `action.post.ts` | 自定义操作 | POST |
| `[...].ts` | catch-all | * |

## Handler 标准模板

```typescript
import { requireAuth } from '~/server/utils/auth'
import { Note } from '~/server/models'

export default defineEventHandler(async (event) => {
  // 1. 认证
  const user = await requireAuth(event)
  
  // 2. 参数
  const id = getRouterParam(event, 'id')
  const query = getQuery(event)
  const body = await readBody(event)
  
  // 3. 查询 (带用户隔离)
  const item = await Note.findOne({ _id: id, userId: user.id })
  
  // 4. 错误
  if (!item) {
    throw createError({ statusCode: 404, message: '笔记不存在' })
  }
  
  // 5. 返回 (id 转字符串)
  return { id: item._id.toString(), title: item.title }
})
```

## 数据模型

| 模型 | 关键字段 |
|------|----------|
| `User` | email, role, masterPasswordHash |
| `Note` | userId, title, content, category, isFavorite |
| `Todo` | userId, title, status, priority, dueDate |
| `Bookmark` | userId, url, title, visitCount |
| `Snippet` | userId, content, copyCount |
| `Transaction` | userId, type, amount, isTemplate |
| `Category` | userId, type(income/expense), name |
| `Account` | userId, name, balance |
| `Team` | members[], inviteCode, modulePermissions |
| `Password` | userId, encrypted data |

**通用字段**: `timestamps: true`, `userId` 索引

## 认证

```typescript
import { requireAuth, requireAdmin } from '~/server/utils/auth'

// 普通用户
const user = await requireAuth(event)  // { id, email, name, role }

// 管理员
const admin = await requireAdmin(event)
```

## 团队模式

支持 teamMode 的模块: notes, todos, bookmarks, snippets, finance

```typescript
// API 端查询参数
const { teamMode } = getQuery(event)

// 团队成员 ID 列表
const memberIds = team.members.map(m => m.userId)
const filter = teamMode 
  ? { userId: { $in: memberIds } }
  : { userId: user.id }
```

## 禁止

| 禁止 | 正确做法 |
|------|----------|
| 聚合用字符串 ID | `new mongoose.Types.ObjectId(user.id)` |
| 密码模块 teamMode | 永远只返回当前用户 |
| 返回 `_id` | 转换为 `id: _id.toString()` |
| 空 catch | 抛出 `createError()` |
