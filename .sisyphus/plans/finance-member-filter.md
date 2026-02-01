# 财务记录页面 - 团队成员过滤功能

## TL;DR

> **Quick Summary**: 在财务记录页面团队模式下添加成员过滤侧边栏，用户可切换查看特定成员或全部成员的财务数据，侧边栏默认隐藏，通过左侧边缘按钮展开。
> 
> **Deliverables**:
> - 成员过滤侧边栏组件 (`components/finance/MemberSidebar.vue`)
> - 修改后的 finance/index.vue（支持推挤式布局和成员筛选状态）
> - 更新的 API 端点（支持 `filterByUserId` 参数）
> - 左边缘固定的侧边栏切换按钮
> 
> **Estimated Effort**: Medium
> **Parallel Execution**: YES - 2 waves
> **Critical Path**: Task 1 (API) → Task 3 (页面集成)

---

## Context

### Original Request
在财务记录页面 (`app/pages/finance/index.vue`) 的团队模式下，添加个人维度过滤功能：
- 可以切换查看某个团队成员的数据
- 左侧列表快速切换成员
- 可隐藏侧边栏，默认隐藏

### Interview Summary
**Key Discussions**:
- "全部成员"选项: 需要，作为列表第一项，选中后显示团队汇总
- 切换按钮位置: 页面左边缘固定（类似抽屉把手）
- 侧边栏样式: 推挤式 - 侧边栏滑出时，主内容区域向右收缩
- 仅团队模式可见: 是，只在 teamMode = true 时显示

**Research Findings**:
- `finance/index.vue` (697行): 使用 `inject('teamMode')`，有月份选择器等 header 控件
- `useTeam.ts`: 提供 `team.members` 包含 userId, userName, userEmail
- `transactions/index.get.ts`: teamMode 下返回 ownerId 和 ownerName
- `stats.get.ts`: 支持 teamMode，聚合所有成员数据

### Metis Review
**Identified Gaps** (addressed):
- 安全验证: API 必须验证 filterByUserId 属于当前用户团队成员，已添加到 AC
- 移动端 UX: push 样式在移动端可能导致布局问题，已添加 md: 断点处理
- 边界情况: 团队模式关闭时重置状态，已添加 watch 逻辑
- 空状态处理: 筛选后无数据时显示提示信息
- 长名字截断: 使用 CSS truncate 处理

---

## Work Objectives

### Core Objective
在团队模式下的财务页面添加成员筛选能力，允许用户查看特定成员或所有成员的财务数据。

### Concrete Deliverables
- `app/components/finance/MemberSidebar.vue` - 成员列表侧边栏组件
- `app/pages/finance/index.vue` - 修改：添加状态管理、推挤式布局、切换按钮
- `app/server/api/finance/transactions/index.get.ts` - 添加 filterByUserId 支持
- `app/server/api/finance/stats.get.ts` - 添加 filterByUserId 支持

### Definition of Done
- [ ] 团队模式下，页面左边缘显示侧边栏切换按钮
- [ ] 点击按钮，侧边栏从左侧滑出，主内容向右推挤
- [ ] 侧边栏显示"全部成员"+ 团队成员列表
- [ ] 点击成员，统计卡片和交易列表只显示该成员数据
- [ ] 点击"全部成员"恢复团队汇总视图
- [ ] 个人模式下，侧边栏按钮完全隐藏
- [ ] API 正确验证 filterByUserId 属于当前用户团队

### Must Have
- 安全验证: API 层验证 filterByUserId 是团队成员
- 状态重置: teamMode 关闭时自动关闭侧边栏并重置筛选
- 推挤式动画: transition-all duration-300
- 成员头像: 圆形首字母头像

### Must NOT Have (Guardrails)
- ❌ 成员管理功能 (邀请/移除成员等) - 仅用于筛选
- ❌ 多选成员 - 保持单选或全部
- ❌ 成员对比图表 - 不是对比仪表盘
- ❌ 筛选状态持久化到 URL - 保持简单
- ❌ 覆盖式侧边栏 - 用户明确要求推挤式
- ❌ 在密码模块添加类似功能 - 项目约定禁止

---

## Verification Strategy (MANDATORY)

### Test Decision
- **Infrastructure exists**: YES (vitest)
- **User wants tests**: TDD
- **Framework**: vitest (npm run test)

### If TDD Enabled

每个 TODO 遵循 RED-GREEN-REFACTOR 模式:
1. **RED**: 先写失败测试
2. **GREEN**: 实现最小代码使测试通过
3. **REFACTOR**: 重构保持测试通过

---

## Execution Strategy

### Parallel Execution Waves

```
Wave 1 (Start Immediately):
├── Task 1: API 层添加 filterByUserId 支持
└── Task 2: 创建 MemberSidebar 组件

Wave 2 (After Wave 1):
└── Task 3: finance/index.vue 集成

Critical Path: Task 1 → Task 3
Parallel Speedup: ~30% faster than sequential
```

### Dependency Matrix

| Task | Depends On | Blocks | Can Parallelize With |
|------|------------|--------|---------------------|
| 1 | None | 3 | 2 |
| 2 | None | 3 | 1 |
| 3 | 1, 2 | None | None (final) |

### Agent Dispatch Summary

| Wave | Tasks | Recommended Agents |
|------|-------|-------------------|
| 1 | 1, 2 | delegate_task(category="visual-engineering", run_in_background=true) |
| 2 | 3 | delegate_task(category="visual-engineering", run_in_background=false) |

---

## TODOs

### Task 1: API 层添加 filterByUserId 参数支持

- [ ] 1. API 层添加 filterByUserId 参数支持

  **What to do**:
  - 修改 `transactions/index.get.ts`:
    - 从 query 中提取 `filterByUserId` 参数
    - 当 teamMode=true 且 filterByUserId 存在时:
      - 验证 filterByUserId 属于团队成员 (安全检查)
      - 将 filter.userId 从 `{ $in: memberIds }` 改为 `filterByUserId`
    - 当 filterByUserId 不属于团队成员时返回 403
  - 修改 `stats.get.ts`:
    - 同样逻辑处理 `filterByUserId`
    - 修改 userMatch 变量以支持单用户筛选
  - 编写测试用例:
    - 测试 filterByUserId 正常过滤
    - 测试非团队成员 ID 返回 403
    - 测试无 filterByUserId 时保持原行为

  **Must NOT do**:
  - 不要修改非 teamMode 的逻辑
  - 不要改变返回数据结构
  - 不要添加多用户筛选支持

  **Recommended Agent Profile**:
  - **Category**: `quick`
    - Reason: API 修改逻辑清晰，改动范围小 (2个文件)
  - **Skills**: [`git-master`]
    - `git-master`: 完成后需要原子提交
  - **Skills Evaluated but Omitted**:
    - `playwright`: API 端点无需浏览器测试

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 1 (with Task 2)
  - **Blocks**: Task 3
  - **Blocked By**: None

  **References** (CRITICAL):

  **Pattern References**:
  - `app/server/api/finance/transactions/index.get.ts:28-50` - 现有 teamMode 处理逻辑，在此基础上添加 filterByUserId
  - `app/server/api/finance/stats.get.ts:16-29` - 现有 userMatch 构建逻辑，需要类似修改

  **API/Type References**:
  - `app/server/api/finance/transactions/index.get.ts:24-26` - filter 对象结构
  - `app/server/api/finance/stats.get.ts:16` - userMatch 变量类型

  **Test References**:
  - `app/tests/server/` - 服务端测试目录结构 (如果存在)

  **WHY Each Reference Matters**:
  - `transactions/index.get.ts:28-50`: 这是核心修改点，理解现有 memberIds 构建逻辑
  - `stats.get.ts:16-29`: 统计 API 需要相同的过滤逻辑

  **Acceptance Criteria**:

  **TDD 测试:**
  - [ ] 测试文件创建: `app/tests/server/api/finance/member-filter.test.ts`
  - [ ] 测试覆盖: filterByUserId 正确过滤交易
  - [ ] 测试覆盖: 非团队成员 ID 返回 403
  - [ ] 测试覆盖: 无 filterByUserId 时返回所有成员数据
  - [ ] `npm run test:run -- member-filter` → PASS

  **Automated Verification:**
  ```bash
  # 验证 API 类型检查通过
  cd app && npm run typecheck
  # 预期: 无 TypeScript 错误
  ```

  **Commit**: YES
  - Message: `feat(finance): add filterByUserId parameter to transactions and stats API`
  - Files: `app/server/api/finance/transactions/index.get.ts`, `app/server/api/finance/stats.get.ts`, `app/tests/server/api/finance/member-filter.test.ts`
  - Pre-commit: `npm run test:run`

---

### Task 2: 创建成员过滤侧边栏组件

- [ ] 2. 创建 MemberSidebar.vue 组件

  **What to do**:
  - 创建 `app/components/finance/MemberSidebar.vue`:
    - Props: `members: TeamMember[]`, `selectedId: string | null`, `isOpen: boolean`
    - Emits: `select(memberId: string | null)`, `close()`
    - 列表第一项: "全部成员" (代表 null)
    - 成员项: 圆形首字母头像 + 名字 (截断长名字)
    - 选中状态高亮 (bg-primary/10)
    - 宽度: w-56 (224px)
    - 动画: transform transition-transform duration-300
  - 样式参考:
    - 头像: `team/settings.vue` 中的成员列表样式
    - 动画: 使用 TailwindCSS transform

  **Must NOT do**:
  - 不要添加成员管理按钮 (邀请/移除等)
  - 不要在组件内调用 API - 只接收 props
  - 不要处理 teamMode 逻辑 - 由父组件控制

  **Recommended Agent Profile**:
  - **Category**: `visual-engineering`
    - Reason: UI 组件开发，需要关注样式和交互
  - **Skills**: [`frontend-ui-ux`]
    - `frontend-ui-ux`: Vue 组件开发和 TailwindCSS 样式
  - **Skills Evaluated but Omitted**:
    - `playwright`: 组件开发阶段无需端到端测试

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 1 (with Task 1)
  - **Blocks**: Task 3
  - **Blocked By**: None

  **References** (CRITICAL):

  **Pattern References**:
  - `app/pages/team/settings.vue` - 成员列表 UI 模式（头像样式、名字显示）
    - 搜索 `v-for="member in team.members"` 找到成员渲染模式
  - `app/layouts/default.vue` - 侧边栏动画模式 (`-translate-x-full`, `transition-transform`)

  **Type References**:
  - `app/composables/useTeam.ts:3-9` - TeamMember 接口定义

  **Component Pattern References**:
  - `app/components/finance/FinanceCategoryManager.vue` - 类似的侧边面板组件结构

  **WHY Each Reference Matters**:
  - `team/settings.vue`: 复用相同的成员头像和名字显示样式保持一致性
  - `default.vue`: 侧边栏动画实现参考
  - `useTeam.ts`: 确保 Props 类型与 TeamMember 兼容

  **Acceptance Criteria**:

  **TDD 测试:**
  - [ ] 组件渲染测试: 正确显示成员列表
  - [ ] 事件测试: 点击成员触发 select 事件
  - [ ] 高亮测试: 选中成员显示高亮样式

  **Automated Verification (Playwright):**
  ```
  # Agent 通过 playwright skill 执行:
  1. Navigate to: http://localhost:3000/finance (登录后，团队模式)
  2. 验证侧边栏组件存在
  3. Screenshot: .sisyphus/evidence/task-2-sidebar-component.png
  ```

  **Commit**: YES
  - Message: `feat(finance): add MemberSidebar component for team member filtering`
  - Files: `app/components/finance/MemberSidebar.vue`
  - Pre-commit: `npm run typecheck`

---

### Task 3: finance/index.vue 集成成员过滤功能

- [ ] 3. finance/index.vue 集成成员过滤功能

  **What to do**:
  - 添加状态管理:
    - `sidebarOpen = ref(false)` - 侧边栏开关状态
    - `selectedMemberId = ref<string | null>(null)` - 选中的成员 ID，null 表示全部
  - 获取团队成员列表:
    - 使用 `useTeam()` 获取 team.members
    - 仅在 teamMode 时 fetchMyTeam()
  - 修改 fetchData():
    - 在 API 调用中添加 `filterByUserId: selectedMemberId.value` 参数
    - 仅当 teamMode=true 且 selectedMemberId 不为 null 时传递
  - 添加推挤式布局:
    - 用 div 包裹主内容区域
    - 添加 `transition-all duration-300` 和条件 `ml-56` (侧边栏宽度)
  - 添加固定切换按钮:
    - 固定在页面左边缘 (`fixed left-0 top-1/2 -translate-y-1/2`)
    - 仅 teamMode 时显示
    - 图标: 用户图标或箭头
  - 添加 MemberSidebar 组件:
    - 传入 `team.members`, `selectedMemberId`, `sidebarOpen`
    - 监听 `@select` 事件更新 selectedMemberId 并重新获取数据
  - 添加 watch(teamMode):
    - teamMode 变为 false 时: 关闭侧边栏，重置 selectedMemberId

  **Must NOT do**:
  - 不要修改现有 header 布局
  - 不要改变现有 API 调用的其他参数
  - 不要添加 URL 持久化逻辑

  **Recommended Agent Profile**:
  - **Category**: `visual-engineering`
    - Reason: 涉及 UI 布局调整和状态管理
  - **Skills**: [`frontend-ui-ux`, `playwright`]
    - `frontend-ui-ux`: Vue 状态管理和布局调整
    - `playwright`: 端到端功能验证
  - **Skills Evaluated but Omitted**:
    - `git-master`: 此任务完成后由用户决定是否提交

  **Parallelization**:
  - **Can Run In Parallel**: NO
  - **Parallel Group**: Wave 2 (Sequential)
  - **Blocks**: None (final)
  - **Blocked By**: Task 1, Task 2

  **References** (CRITICAL):

  **Pattern References**:
  - `app/pages/finance/index.vue:405-412` - 现有 teamMode inject 和状态管理
  - `app/pages/finance/index.vue:517-559` - 现有 fetchData() 函数，需要添加 filterByUserId 参数
  - `app/pages/finance/index.vue:556-559` - 现有 watch(teamMode) 逻辑，需要扩展

  **Layout References**:
  - `app/layouts/default.vue` - 侧边栏固定定位和动画实现参考

  **Composable References**:
  - `app/composables/useTeam.ts:32-51` - fetchMyTeam() 使用方法

  **WHY Each Reference Matters**:
  - `finance/index.vue:517-559`: 这是核心修改点，在 API 调用中添加新参数
  - `finance/index.vue:556-559`: 扩展现有的 teamMode watcher
  - `useTeam.ts`: 确保正确使用 fetchMyTeam() 获取成员列表

  **Acceptance Criteria**:

  **Automated Verification (Playwright):**
  ```
  # Agent 通过 playwright skill 执行:
  
  ## 测试 1: 团队模式下侧边栏切换
  1. Navigate to: http://localhost:3000/finance (登录 + 加入团队)
  2. 开启团队模式 toggle
  3. Assert: 左边缘出现切换按钮
  4. Click: 切换按钮
  5. Assert: 侧边栏滑出，主内容向右推挤
  6. Assert: 侧边栏显示"全部成员"和团队成员列表
  7. Screenshot: .sisyphus/evidence/task-3-sidebar-open.png
  
  ## 测试 2: 成员筛选功能
  1. 点击某个成员
  2. Wait for: 页面数据刷新
  3. Assert: 统计卡片数据变化
  4. Assert: 交易列表只显示该成员数据
  5. Screenshot: .sisyphus/evidence/task-3-member-filtered.png
  
  ## 测试 3: 全部成员恢复
  1. 点击"全部成员"
  2. Wait for: 页面数据刷新
  3. Assert: 恢复显示团队汇总数据
  
  ## 测试 4: 个人模式隐藏
  1. 关闭团队模式 toggle
  2. Assert: 切换按钮消失
  3. Assert: 侧边栏关闭
  ```

  **Evidence to Capture:**
  - [ ] .sisyphus/evidence/task-3-sidebar-open.png - 侧边栏展开状态
  - [ ] .sisyphus/evidence/task-3-member-filtered.png - 成员筛选后的数据显示
  - [ ] .sisyphus/evidence/task-3-personal-mode.png - 个人模式下无按钮

  **Commit**: YES
  - Message: `feat(finance): integrate member filtering sidebar with push-style animation`
  - Files: `app/pages/finance/index.vue`
  - Pre-commit: `npm run test:run && npm run typecheck`

---

## Commit Strategy

| After Task | Message | Files | Verification |
|------------|---------|-------|--------------|
| 1 | `feat(finance): add filterByUserId parameter to transactions and stats API` | transactions/index.get.ts, stats.get.ts | npm run test:run |
| 2 | `feat(finance): add MemberSidebar component for team member filtering` | MemberSidebar.vue | npm run typecheck |
| 3 | `feat(finance): integrate member filtering sidebar with push-style animation` | finance/index.vue | npm run test:run && typecheck |

---

## Success Criteria

### Verification Commands
```bash
cd app
npm run typecheck  # Expected: 无错误
npm run test:run   # Expected: 所有测试通过
npm run dev        # Expected: 开发服务器启动成功
```

### Final Checklist
- [ ] 团队模式下左边缘显示切换按钮
- [ ] 点击按钮侧边栏推挤式滑出
- [ ] "全部成员"选项显示团队汇总
- [ ] 点击成员显示该成员数据
- [ ] 个人模式下按钮隐藏
- [ ] API 验证 filterByUserId 属于团队成员
- [ ] 无成员管理功能 (guardrail)
- [ ] 无多选功能 (guardrail)
- [ ] 无 URL 持久化 (guardrail)
