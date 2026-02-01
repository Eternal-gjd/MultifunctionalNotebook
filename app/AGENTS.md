# app/ - Nuxt 3 应用

## 概览

Nuxt 3 全栈应用，Vue 3 + Nitro Server。所有开发操作在此目录。

## 结构

```
app/
├── components/        # Vue 组件
│   ├── ui/            # 基础 UI (Button, Modal, Card, Input...)
│   ├── finance/       # 财务组件 (8个)
│   ├── notes/         # 笔记组件
│   └── layout/        # 布局组件
├── composables/       # 状态逻辑 (9个 useXxx.ts)
├── pages/             # 文件路由
├── server/            # → 见 server/AGENTS.md
├── tests/             # Vitest 测试
├── assets/css/        # Tailwind 样式
├── layouts/           # 页面布局 (default, auth)
└── middleware/        # 路由中间件
```

## 快速定位

| 任务 | 文件 |
|------|------|
| 路由入口 | `app.vue` |
| Nuxt 配置 | `nuxt.config.ts` |
| 认证配置 | `nuxt.config.ts:12-28` |
| Tailwind 主题 | `tailwind.config.ts` |
| 测试配置 | `vitest.config.ts` |

## Composables API 模式

所有业务 composable 遵循统一结构：

```typescript
const { items, loading, error, fetchXxx, createXxx, updateXxx, deleteXxx } = useXxx()
```

| Composable | 用途 |
|------------|------|
| `useFinance` | 交易/账户/分类/统计 |
| `useTodos` | 待办事项 |
| `useNotes` | 笔记 |
| `useBookmarks` | 书签 |
| `useSnippets` | 文本片段 |
| `useTeam` | 团队管理 |
| `useAdmin` | 管理后台 |
| `useToast` | 通知提示 |
| `useConfirm` | 确认对话框 |

**teamMode 支持**: `fetchXxx({ teamMode: true })` 获取团队数据

## 组件约定

### UI 组件模式
```vue
<UiButton variant="primary" size="md">文本</UiButton>
<UiModal v-model="show">内容</UiModal>
<UiCard><template #header>标题</template>内容</UiCard>
```

### variant/size 值
- **variant**: `default | primary | secondary | destructive | outline | ghost`
- **size**: `sm | md | lg`

## 页面结构

| 路径 | 页面 |
|------|------|
| `/` | 首页 (已登录跳转 dashboard) |
| `/dashboard` | 仪表板 |
| `/auth/login`, `/auth/register` | 认证 |
| `/notes`, `/todos`, `/bookmarks`, `/snippets` | 功能模块 |
| `/finance` | 财务记录 |
| `/passwords` | 密码保险箱 |
| `/admin` | 管理后台 |
| `/team`, `/teams` | 团队管理 |

## 测试

```bash
npm run test           # 监视模式
npm run test:run       # 单次运行
npm run test:coverage  # 覆盖率
```

测试工具: `tests/utils/testHelpers.ts`
- `mockSession(user)` — 模拟登录
- `createMockEvent(body, params, query)` — 模拟请求
- `installNitroTestGlobals()` — 模拟 Nitro 自动导入

## 禁止

- `as any`, `@ts-ignore` — 类型安全
- 原生 `alert()` — 用 `useToast()` / `useConfirm()`
- Bun 下 `vi.hoisted()`, `vi.setSystemTime()` — 不支持
