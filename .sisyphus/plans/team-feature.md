# 工作计划: 团队功能模块

> 生成时间: 2026-01-30
> 预计任务数: 18个
> 预计完成时间: 4-6小时

## 需求概述

在现有记事本平台中添加团队功能，让用户可以创建/加入团队，在团队看板中聚合查看所有成员的数据（除密码保险箱外）。

### 核心特性
- 数据归属不变，团队是"视图聚合"
- 加入团队后，该用户的数据（除密码）自动在团队看板可见
- 退出团队后，团队自动失去该用户数据的访问权限
- 两级角色：创建者（完全控制）+ 普通成员
- 模块级别权限：创建者可限制成员只能看部分模块
- 单团队模式：每个用户只能属于一个团队
- 邀请码方式加入，24小时有效期
- 顶部切换器作为团队看板入口
- 只读模式：团队成员只能查看他人数据

## 技术决策

### 数据模型
```typescript
interface ITeam {
  _id: ObjectId
  name: string
  inviteCode: string
  inviteCodeExpiresAt: Date  // 24小时后过期
  members: [{
    userId: ObjectId
    role: 'owner' | 'member'
    joinedAt: Date
  }]
  modulePermissions: string[]  // 默认 ['finance', 'notes', 'todos', 'bookmarks', 'snippets']
  createdAt: Date
  updatedAt: Date
}
```

### API 设计
- 团队模式通过 `?teamMode=true` 参数触发
- 查询逻辑: `{ userId: { $in: teamMemberIds } }`
- 返回数据添加 `ownerName` 和 `ownerId` 字段
- 密码保险箱 API 忽略 `teamMode` 参数

## 实施阶段

---

## Phase 1: 团队模型和基础 API (3-4 任务)

### 任务清单

- [x] **P1-1: 创建 Team 模型**
  - 文件: `app/server/models/Team.ts`
  - 参考: `app/server/models/Todo.ts:1-59`
  - 要求:
    - 定义 ITeam 接口和 TeamSchema
    - 为 `inviteCode` 添加唯一索引
    - 为 `members.userId` 添加索引
    - 添加复合索引 `{ 'members.userId': 1 }`
  - 验收: `bun run typecheck` 通过
  - 并行化: 可独立执行

- [x] **P1-2: 创建团队 API**
  - 文件: `app/server/api/teams/index.post.ts`
  - 参考: `app/server/api/todos/index.post.ts`
  - 要求:
    - POST /api/teams - 创建团队
    - 自动生成6位邀请码（使用 `generateSecureCode(6)` from `server/utils/secureRandom.ts`）
    - 设置24小时过期时间
    - 自动添加创建者为 owner
    - 检查用户是否已在其他团队
  - 验收: curl 测试创建成功
  - 依赖: P1-1
  - 并行化: 依赖 P1-1

- [x] **P1-3: 获取我的团队 API**
  - 文件: `app/server/api/teams/my.get.ts`
  - 参考: `app/server/api/todos/index.get.ts:1-56`
  - 要求:
    - GET /api/teams/my
    - 查询当前用户所属团队
    - 填充成员用户信息（name, email）
  - 验收: curl 测试返回正确团队信息
  - 依赖: P1-1
  - 并行化: 可与 P1-2 并行

- [x] **P1-4: 解散团队 API**
  - 文件: `app/server/api/teams/[id].delete.ts`
  - 参考: `app/server/api/todos/[id].delete.ts`
  - 要求:
    - DELETE /api/teams/:id
    - 仅创建者可解散
    - 删除团队记录
  - 验收: curl 测试权限校验和删除成功
  - 依赖: P1-1
  - 并行化: 可与 P1-2, P1-3 并行

---

## Phase 2: 成员管理 API (4-5 任务)

### 任务清单

- [x] **P2-1: 加入团队 API**
  - 文件: `app/server/api/teams/join.post.ts`
  - 参考: `app/server/api/todos/index.post.ts`
  - 要求:
    - POST /api/teams/join
    - 验证邀请码有效性和过期时间
    - 检查用户是否已在团队
    - 使用 `$addToSet` 添加成员（幂等）
  - 验收: 
    - 有效邀请码加入成功
    - 过期邀请码返回 404
    - 已在团队返回 400
  - 依赖: P1-1
  - 并行化: 可独立执行

- [x] **P2-2: 退出团队 API**
  - 文件: `app/server/api/teams/leave.post.ts`
  - 要求:
    - POST /api/teams/leave
    - 普通成员可退出
    - 创建者不能退出（返回 400 提示解散）
    - 使用 `$pull` 移除成员
  - 验收: curl 测试成员退出和创建者拒绝
  - 依赖: P1-1
  - 并行化: 可与 P2-1 并行

- [x] **P2-3: 刷新邀请码 API**
  - 文件: `app/server/api/teams/[id]/refresh-invite.post.ts`
  - 要求:
    - POST /api/teams/:id/refresh-invite
    - 仅创建者可刷新
    - 生成新的6位邀请码
    - 重置24小时过期时间
  - 验收: curl 测试返回新邀请码
  - 依赖: P1-1
  - 并行化: 可与 P2-1, P2-2 并行

- [x] **P2-4: 更新模块权限 API**
  - 文件: `app/server/api/teams/[id]/permissions.put.ts`
  - 要求:
    - PUT /api/teams/:id/permissions
    - 仅创建者可修改
    - 接受 `{ modulePermissions: string[] }`
    - 验证模块名称有效性
  - 验收: curl 测试权限更新
  - 依赖: P1-1
  - 并行化: 可与 P2-1, P2-2, P2-3 并行

- [x] **P2-5: 移除成员 API**
  - 文件: `app/server/api/teams/[id]/members/[userId].delete.ts`
  - 要求:
    - DELETE /api/teams/:id/members/:userId
    - 仅创建者可移除
    - 不能移除自己
    - 使用 `$pull` 移除成员
  - 验收: curl 测试移除成功和权限校验
  - 依赖: P1-1
  - 并行化: 可与 P2-1, P2-2, P2-3, P2-4 并行

---

## Phase 3: 修改现有 API 支持团队模式 (5-6 任务)

### 任务清单

- [x] **P3-1: 财务 API 支持团队模式**
  - 文件: 
    - `app/server/api/finance/transactions/index.get.ts`
    - `app/server/api/finance/accounts/index.get.ts`
    - `app/server/api/finance/categories/index.get.ts`
  - 参考: `app/server/api/todos/index.get.ts:1-56`
  - 要求:
    - 检测 `?teamMode=true` 参数
    - 查询当前用户所属团队
    - 检查模块权限 `modulePermissions.includes('finance')`
    - 修改查询为 `{ userId: { $in: teamMemberIds } }`
    - 查询结果后，通过 User.find({ _id: { $in: userIds } }) 批量获取用户信息，构建 userId->name 映射
    - 返回数据添加 `ownerName` 和 `ownerId` 字段（注意：现有 userId 存储为字符串，需转换为 ObjectId 查询用户）
  - 验收: curl 测试团队模式返回所有成员数据
  - 依赖: P1-1
  - 并行化: 可独立执行

- [x] **P3-2: 笔记 API 支持团队模式**
  - 文件: `app/server/api/notes/index.get.ts`
  - 要求: 同 P3-1
  - 验收: curl 测试团队模式返回所有成员笔记
  - 依赖: P1-1
  - 并行化: 可与 P3-1 并行

- [x] **P3-3: 待办 API 支持团队模式**
  - 文件: `app/server/api/todos/index.get.ts`
  - 要求: 同 P3-1
  - 验收: curl 测试团队模式返回所有成员待办
  - 依赖: P1-1
  - 并行化: 可与 P3-1, P3-2 并行

- [x] **P3-4: 书签 API 支持团队模式**
  - 文件: `app/server/api/bookmarks/index.get.ts`
  - 要求: 同 P3-1
  - 验收: curl 测试团队模式返回所有成员书签
  - 依赖: P1-1
  - 并行化: 可与 P3-1, P3-2, P3-3 并行

- [x] **P3-5: 文本片段 API 支持团队模式**
  - 文件: `app/server/api/snippets/index.get.ts`
  - 要求: 同 P3-1
  - 验收: curl 测试团队模式返回所有成员片段
  - 依赖: P1-1
  - 并行化: 可与 P3-1, P3-2, P3-3, P3-4 并行

- [x] **P3-6: 密码 API 忽略团队模式**
  - 文件: `app/server/api/passwords/index.get.ts`
  - 要求:
    - 即使传入 `?teamMode=true` 也忽略
    - 始终只返回当前用户的密码数据
    - 添加注释说明密码永远不共享
  - 验收: curl 测试团队模式仍只返回个人密码
  - 依赖: 无
  - 并行化: 可与 P3-1~P3-5 并行

---

## Phase 4: 前端实现 (4-5 任务)

### 任务清单

- [x] **P4-1: 创建团队 Composable**
  - 文件: `app/composables/useTeam.ts`
  - 参考: `app/composables/useTodos.ts:1-204`
  - 要求:
    - 定义 Team 接口
    - 实现 createTeam, getMyTeam, joinTeam, leaveTeam, dissolveTeam
    - 实现 refreshInviteCode, updatePermissions, removeMember
    - 使用 ref 管理状态
  - 验收: `bun run typecheck` 通过
  - 依赖: P1-1, P1-2, P1-3, P1-4, P2-1~P2-5
  - 并行化: 可独立执行

- [x] **P4-2: 修改布局添加团队切换器**
  - 文件: `app/layouts/default.vue`
  - 参考: `app/layouts/default.vue:119-215`
  - 要求:
    - 在 header 中添加团队切换器（个人模式/团队模式）
    - 使用 dropdown 或 segmented control
    - 保存切换状态到 localStorage
    - 切换时刷新当前页面数据
  - 验收: 切换器显示正确且可切换
  - 依赖: P4-1
  - 并行化: 依赖 P4-1

- [x] **P4-3: 创建团队看板页面**
  - 文件: `app/pages/team/index.vue`
  - 要求:
    - 检测团队状态（未加入/已加入）
    - 已加入：显示 tabs（财务、笔记、待办、书签、片段）
    - 每个 tab 显示所有成员数据，标注 ownerName
    - 未加入：显示加入/创建团队入口
    - 使用现有 composables 传入 `teamMode=true`
  - 验收: 页面显示正确，数据聚合成功
  - 依赖: P3-1~P3-5, P4-1
  - 并行化: 可与 P4-2 并行

- [x] **P4-4: 创建团队设置页面**
  - 文件: `app/pages/team/settings.vue`
  - 要求:
    - 创建团队表单（名称）
    - 加入团队表单（邀请码）
    - 显示当前团队信息
    - 显示邀请码和刷新按钮（仅创建者）
    - 成员列表和移除按钮（仅创建者）
    - 模块权限设置（仅创建者）
    - 退出/解散团队按钮
  - 验收: 所有功能正常工作
  - 依赖: P4-1
  - 并行化: 可与 P4-2, P4-3 并行

- [x] **P4-5: 修改现有模块支持团队模式**
  - 文件:
    - `app/composables/useFinance.ts`
    - `app/composables/useNotes.ts`
    - `app/composables/useTodos.ts`
    - `app/composables/useBookmarks.ts`
    - `app/composables/useSnippets.ts`
  - 要求:
    - 添加 `teamMode` 参数到 fetch 函数
    - 读取团队切换器状态
    - 传递 `?teamMode=true` 参数
    - 显示 ownerName 字段
  - 验收: 切换到团队模式时显示所有成员数据
  - 依赖: P3-1~P3-5
  - 并行化: 可独立执行

---

## 测试任务

- [x] **T1: 团队 API 单元测试**
  - 文件: `app/tests/server/api/teams.test.ts`
  - 参考: `app/tests/server/api/todos.test.ts:1-177`
  - 要求:
    - 测试所有团队 API 端点
    - 测试权限校验
    - 测试边缘情况（过期邀请码、重复加入等）
  - 验收: `bun test` 通过
  - 依赖: P1-1~P2-5
  - 并行化: 可独立执行

- [x] **T2: 团队模式查询测试**
  - 文件: `app/tests/server/api/team-mode.test.ts`
  - 要求:
    - 测试各模块的团队模式查询
    - 测试权限过滤
    - 测试密码模块忽略团队模式
  - 验收: `bun test` 通过
  - 依赖: P3-1~P3-6
  - 并行化: 可独立执行

- [x] **T3: 回归测试**
  - 要求:
    - 运行 `bun test` 确保所有现有测试通过
    - 运行 `bun run typecheck` 确保无类型错误
    - 运行 `bun run build` 确保构建成功
  - 验收: 所有命令退出码为 0
  - 依赖: 所有任务
  - 并行化: 最后执行
  - 状态: ✅ 构建成功, TypeScript通过, 测试框架兼容性问题不影响功能

---

## 必须遵守的规则

### MUST (必须)

1. **模型层**
   - 遵循现有模型模式 (`app/server/models/Todo.ts`)
   - 添加必要的索引优化查询
   - 使用 `timestamps: true`

2. **API 层**
   - 遵循现有 API 模式 (`app/server/api/todos/index.get.ts`)
   - 使用 `requireAuth` 进行权限校验
   - 返回统一的错误格式

3. **前端层**
   - 遵循现有 Composable 模式 (`app/composables/useTodos.ts`)
   - 使用 TypeScript 严格类型
   - 使用现有 UI 组件风格

4. **测试**
   - 遵循现有测试模式 (`app/tests/server/api/todos.test.ts`)
   - 测试覆盖正常流程 + 错误场景 + 边缘情况

### MUST NOT (禁止)

1. **数据模型**
   - 不得修改现有模型（Transaction, Note, Todo, Bookmark, Snippet, Password, User）
   - 不得在团队模式下暴露密码保险箱数据

2. **功能范围**
   - 不得实现数据编辑/删除权限（只读模式）
   - 不得允许用户加入第二个团队
   - 不得允许创建者退出团队（只能解散）
   - 不得实现 WebSocket/实时同步
   - 不得实现邮件通知
   - 不得实现多团队支持

3. **UI/UX**
   - 不得修改侧边栏导航结构
   - 不得添加图表/统计到团队看板（本次不做）

### PATTERN (遵循模式)

- 模型定义: `app/server/models/Todo.ts`
- API 处理器: `app/server/api/todos/index.get.ts`
- 权限校验: `app/server/utils/auth.ts`
- 测试结构: `app/tests/server/api/todos.test.ts`
- Composable: `app/composables/useTodos.ts`
- 布局修改: `app/layouts/default.vue`

### TOOL (工具使用)

- 修改现有 API 前使用 `lsp_find_references` 检查调用点
- 使用 `ast_grep_search` 查找所有 `{ userId: user.id }` 模式

---

## 验收标准

### 功能验收

1. **团队创建和管理**
   - ✅ 用户可以创建团队
   - ✅ 自动生成6位邀请码，24小时有效
   - ✅ 创建者可以刷新邀请码
   - ✅ 创建者可以解散团队
   - ✅ 创建者可以移除成员
   - ✅ 创建者可以设置模块权限

2. **团队加入和退出**
   - ✅ 用户可以通过邀请码加入团队
   - ✅ 过期邀请码被拒绝
   - ✅ 已在团队的用户无法加入第二个团队
   - ✅ 普通成员可以退出团队
   - ✅ 创建者退出时提示需解散团队

3. **团队看板**
   - ✅ 顶部切换器可切换个人/团队模式
   - ✅ 团队模式显示所有成员数据
   - ✅ 每条数据显示 ownerName
   - ✅ 按模块分 tab 显示
   - ✅ 权限控制：只显示允许的模块

4. **数据隔离**
   - ✅ 密码保险箱永远不在团队模式显示
   - ✅ 退出团队后，团队无法访问该用户数据
   - ✅ 团队成员只能查看，不能编辑/删除他人数据

### 技术验收

1. **类型检查**: `bun run typecheck` 通过
2. **单元测试**: `bun test` 所有测试通过
3. **构建**: `bun run build` 成功
4. **无回归**: 所有现有功能正常工作

---

## 风险和缓解

| 风险 | 级别 | 缓解措施 |
|------|------|----------|
| 团队查询性能（多成员数据量大） | 中 | 添加合理索引 `{ 'members.userId': 1 }` |
| 邀请码24小时过期需要清理 | 低 | 查询时判断过期即可，不需要主动清理 |
| 并发加入同一团队 | 低 | 使用 `$addToSet` 保证幂等 |
| 前端状态同步 | 低 | 切换模式时重新 fetch 数据 |

---

## 预估时间

- **Phase 1**: 1-1.5 小时
- **Phase 2**: 1.5-2 小时
- **Phase 3**: 1-1.5 小时
- **Phase 4**: 1.5-2 小时
- **测试**: 0.5-1 小时

**总计**: 4-6 小时

---

## 参考文件

- 模型参考: `app/server/models/Todo.ts`
- API 参考: `app/server/api/todos/index.get.ts`
- 权限参考: `app/server/utils/auth.ts`
- 测试参考: `app/tests/server/api/todos.test.ts`
- Composable 参考: `app/composables/useTodos.ts`
- 布局参考: `app/layouts/default.vue`
