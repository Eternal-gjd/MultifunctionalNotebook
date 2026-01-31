# 财务记录快捷选模版功能

## Context

### Original Request
在财务记录新增页面 (http://localhost:3001/finance) 添加快捷选模版功能，让用户点一下直接把模版套用到表单中。

### Interview Summary
**Key Discussions**:
- 入口位置: TransactionModal 表单左侧，用卡片形式展示常用模版
- 套用行为: 填充表单供用户确认，可修改后再保存
- 模版范围: 按使用频率排序，显示前 8 个最常用模版
- 响应式: 桌面端左右双栏，移动端隐藏模版面板
- 无模版时: 显示引导提示
- 卡片信息: 完整信息（名称 + 金额 + 分类 + 类型）
- 测试策略: TDD 测试驱动开发

**Research Findings**:
- 现有 `TemplatesModal.vue` 已实现完整模版管理功能
- Transaction 模型缺少 `useCount` 字段，需要新增
- `handleUseTemplate()` 方法已存在，可复用其逻辑
- 测试基础设施: Vitest + @vue/test-utils + happy-dom

### Metis Review
**Identified Gaps** (addressed):
- useCount 增量时机: 用户点击模版时增加（非保存时）
- 模版面板触发: 新建交易时自动显示，编辑时隐藏
- 空状态定义: 用户没有任何模版时显示引导
- Modal 宽度: 需要扩展到 `max-w-3xl` 以容纳双栏布局
- 响应式断点: 使用 `md:` (768px)
- 边界情况: 模版引用的分类/账户被删除时的处理

---

## Work Objectives

### Core Objective
在 TransactionModal 中添加左侧快捷模版选择面板，让用户能够一键套用常用模版，提升记账效率。

### Concrete Deliverables
- `app/server/models/Transaction.ts` - 添加 `useCount` 字段
- `app/server/api/finance/transactions/[id]/use-count.put.ts` - useCount 增量 API
- `app/components/finance/QuickTemplateCard.vue` - 模版卡片组件
- `app/components/finance/TransactionModal.vue` - 改造为双栏布局
- `tests/server/api/finance-use-count.test.ts` - API 测试
- `tests/components/QuickTemplateCard.test.ts` - 组件测试

### Definition of Done
- [x] 桌面端 (≥768px): Modal 显示左侧模版面板 + 右侧表单
- [x] 移动端 (<768px): Modal 只显示表单（与原有行为一致）
- [x] 点击模版卡片后，表单自动填充模版数据
- [x] 模版按 useCount 降序排序，最多显示 8 个
- [x] 无模版时显示空状态引导
- [x] 所有测试通过: `npm run test:run` (128/128 passed)

### Must Have
- useCount 字段追踪模版使用频率
- 响应式双栏布局（桌面左右，移动单栏）
- 模版卡片显示完整信息
- 空状态引导提示
- 编辑模式下隐藏模版面板

### Must NOT Have (Guardrails)
- 不修改 TemplatesModal.vue（完整模版管理保持独立）
- 不在快捷面板中添加模版 CRUD 操作
- 不添加模版搜索/筛选功能（直接显示 top 8）
- 不添加模版文件夹分组（平铺显示）
- 不添加键盘快捷键导航
- 不使用复杂动画（简单 fade 即可）

---

## Verification Strategy (MANDATORY)

### Test Decision
- **Infrastructure exists**: YES
- **User wants tests**: TDD
- **Framework**: Vitest
- **Test command**: `npm run test:run`

### TDD Workflow
每个 TODO 遵循 RED-GREEN-REFACTOR：
1. **RED**: 先写失败的测试
2. **GREEN**: 实现最小代码使测试通过
3. **REFACTOR**: 重构保持测试绿色

---

## Task Flow

```
Task 0 (Schema) → Task 1 (API) → Task 2 (Card Component) → Task 3 (Modal Integration)
                       ↘ Task 4 (Tests - parallel with 2,3)
```

## Parallelization

| Task | Depends On | Reason |
|------|------------|--------|
| 0 | - | Schema change is foundation |
| 1 | 0 | API needs useCount field |
| 2 | 0 | Card needs Template type with useCount |
| 3 | 0, 2 | Modal needs Card component |
| 4 | 0, 1 | Tests need API ready |

---

## TODOs

- [x] 0. 添加 useCount 字段到 Transaction Schema

  **What to do**:
  - 在 `app/server/models/Transaction.ts` 添加 `useCount: { type: Number, default: 0 }` 字段
  - 确保字段在 TypeScript 类型中正确定义

  **Must NOT do**:
  - 不运行数据库迁移脚本（Mongoose 会自动处理新字段）
  - 不修改其他字段

  **Parallelizable**: NO (foundation task)

  **References**:
  - `app/server/models/Transaction.ts` - 现有 Transaction 模型定义，在 schema 中添加新字段
  - `app/server/models/User.ts` - 参考其他模型的字段定义模式

  **Acceptance Criteria**:

  **RED Phase**:
  - [ ] 创建测试文件 `tests/server/models/Transaction.test.ts`
  - [ ] 写测试: 新建 Transaction 时 useCount 默认为 0
  - [ ] `npm run test:run tests/server/models/Transaction.test.ts` → FAIL

  **GREEN Phase**:
  - [ ] 在 Transaction schema 添加 `useCount` 字段
  - [ ] `npm run test:run tests/server/models/Transaction.test.ts` → PASS

  **Commit**: YES
  - Message: `feat(finance): add useCount field to Transaction model`
  - Files: `app/server/models/Transaction.ts`, `tests/server/models/Transaction.test.ts`

---

- [x] 1. 创建 useCount 增量 API

  **What to do**:
  - 创建 `app/server/api/finance/transactions/[id]/use-count.put.ts`
  - 实现：查找模版，useCount + 1，返回更新后的值
  - 验证模版存在且属于当前用户

  **Must NOT do**:
  - 不允许对非模版的 transaction 增加 useCount
  - 不创建新的认证逻辑（复用现有 `getServerSession` 模式）

  **Parallelizable**: NO (depends on Task 0)

  **References**:
  - `app/server/api/finance/transactions/[id].put.ts` - 现有更新 API 模式，复用认证和错误处理
  - `app/server/api/finance/transactions/index.post.ts:20-40` - 认证模式示例
  - `app/server/utils/auth.ts` - 认证工具函数

  **Acceptance Criteria**:

  **RED Phase**:
  - [ ] 创建测试文件 `tests/server/api/finance-use-count.test.ts`
  - [ ] 写测试: PUT /api/finance/transactions/:id/use-count 返回 { success: true, useCount: N }
  - [ ] 写测试: 非模版的 transaction 返回 400 错误
  - [ ] 写测试: 不存在的 ID 返回 404 错误
  - [ ] `npm run test:run tests/server/api/finance-use-count.test.ts` → FAIL

  **GREEN Phase**:
  - [ ] 创建 `app/server/api/finance/transactions/[id]/use-count.put.ts`
  - [ ] 实现增量逻辑
  - [ ] `npm run test:run tests/server/api/finance-use-count.test.ts` → PASS

  **Manual Verification**:
  - [ ] 使用 curl 测试 API:
    ```bash
    # 先创建一个模版
    curl -X POST http://localhost:3001/api/finance/transactions \
      -H "Content-Type: application/json" \
      -H "Cookie: [your-auth-cookie]" \
      -d '{"type":"expense","amount":100,"category":"餐饮","isTemplate":true,"templateName":"午餐"}'
    
    # 获取模版 ID 后测试 useCount
    curl -X PUT http://localhost:3001/api/finance/transactions/[template-id]/use-count \
      -H "Cookie: [your-auth-cookie]"
    # 期望返回: {"success":true,"useCount":1}
    ```

  **Commit**: YES
  - Message: `feat(finance): add useCount increment API for templates`
  - Files: `app/server/api/finance/transactions/[id]/use-count.put.ts`, `tests/server/api/finance-use-count.test.ts`

---

- [x] 2. 修改模版查询支持按 useCount 排序

  **What to do**:
  - 修改 `app/server/api/finance/transactions/index.get.ts`
  - 当 `isTemplate=true` 时，支持 `sortBy=useCount` 参数
  - 支持 `limit` 参数限制返回数量

  **Must NOT do**:
  - 不改变非模版查询的默认行为
  - 不修改返回数据结构

  **Parallelizable**: YES (can work with Task 3)

  **References**:
  - `app/server/api/finance/transactions/index.get.ts` - 现有查询 API，添加排序和限制参数
  - `app/components/finance/TemplatesModal.vue:333-336` - 现有模版获取调用方式

  **Acceptance Criteria**:

  **RED Phase**:
  - [ ] 在 `tests/server/api/finance.test.ts` 添加测试
  - [ ] 写测试: `?isTemplate=true&sortBy=useCount&limit=8` 返回按 useCount 降序的前 8 个模版
  - [ ] `npm run test:run tests/server/api/finance.test.ts` → 新测试 FAIL

  **GREEN Phase**:
  - [ ] 修改 `index.get.ts` 添加排序和限制逻辑
  - [ ] `npm run test:run tests/server/api/finance.test.ts` → PASS

  **Commit**: YES
  - Message: `feat(finance): support sorting templates by useCount`
  - Files: `app/server/api/finance/transactions/index.get.ts`, `tests/server/api/finance.test.ts`

---

- [x] 3. 创建 QuickTemplateCard 组件

  **What to do**:
  - 创建 `app/components/finance/QuickTemplateCard.vue`
  - 显示: 模版名称、金额、分类、类型（收入/支出）
  - 点击时 emit `select` 事件
  - 支持长模版名称截断

  **Must NOT do**:
  - 不添加编辑/删除按钮（这是快捷选择，不是管理）
  - 不添加 hover 预览功能

  **Parallelizable**: YES (with Task 2)

  **References**:
  - `app/components/finance/TemplatesModal.vue:170-209` - 现有模版卡片样式，复用视觉设计
  - `app/components/ui/` - 项目 UI 组件库模式

  **Acceptance Criteria**:

  **RED Phase**:
  - [ ] 创建测试文件 `tests/components/QuickTemplateCard.test.ts`
  - [ ] 写测试: 渲染模版名称、金额、分类
  - [ ] 写测试: 收入类型显示绿色标识，支出显示红色
  - [ ] 写测试: 点击卡片 emit `select` 事件
  - [ ] 写测试: 长名称显示截断 + 省略号
  - [ ] `npm run test:run tests/components/QuickTemplateCard.test.ts` → FAIL

  **GREEN Phase**:
  - [ ] 创建组件文件
  - [ ] 实现卡片 UI 和交互
  - [ ] `npm run test:run tests/components/QuickTemplateCard.test.ts` → PASS

  **Commit**: YES
  - Message: `feat(finance): add QuickTemplateCard component`
  - Files: `app/components/finance/QuickTemplateCard.vue`, `tests/components/QuickTemplateCard.test.ts`

---

- [x] 4. 改造 TransactionModal 为双栏布局

  **What to do**:
  - 修改 `app/components/finance/TransactionModal.vue`
  - 桌面端 (md:): 左侧模版面板 (~200px) + 右侧表单
  - 移动端: 隐藏左侧面板，保持原有单栏
  - 扩展 Modal 宽度到 `max-w-3xl`
  - 加载模版列表（按 useCount 排序，限 8 个）
  - 点击模版时填充表单并调用 useCount API
  - 编辑模式时隐藏模版面板

  **Must NOT do**:
  - 不修改表单字段和验证逻辑
  - 不改变 save/close emit 行为
  - 不在编辑现有交易时显示模版面板

  **Parallelizable**: NO (depends on Task 2, 3)

  **References**:
  - `app/components/finance/TransactionModal.vue` - 现有 Modal 结构
  - `app/pages/finance/index.vue:539-548` - `handleUseTemplate()` 逻辑，复用数据填充方式
  - `app/components/finance/TemplatesModal.vue:330-342` - 模版加载模式

  **Acceptance Criteria**:

  **RED Phase**:
  - [ ] 创建测试文件 `tests/components/TransactionModal.test.ts`
  - [ ] 写测试: 新建模式下显示模版面板（viewport >= 768px）
  - [ ] 写测试: 编辑模式下隐藏模版面板
  - [ ] 写测试: 移动端隐藏模版面板
  - [ ] 写测试: 点击模版后表单填充正确数据
  - [ ] 写测试: 无模版时显示空状态
  - [ ] `npm run test:run tests/components/TransactionModal.test.ts` → FAIL

  **GREEN Phase**:
  - [ ] 修改 Modal 布局为 flex 双栏
  - [ ] 添加模版面板组件
  - [ ] 实现模版加载和选择逻辑
  - [ ] 添加空状态 UI
  - [ ] `npm run test:run tests/components/TransactionModal.test.ts` → PASS

  **Manual Verification (Playwright)**:
  - [ ] 浏览器验证:
    - 打开 http://localhost:3001/finance
    - 点击「记一笔」按钮
    - 桌面端: 左侧显示模版面板，右侧显示表单
    - 点击一个模版卡片，表单自动填充
    - 调整浏览器宽度 < 768px，模版面板应消失

  **Commit**: YES
  - Message: `feat(finance): add quick template selection to TransactionModal`
  - Files: `app/components/finance/TransactionModal.vue`, `tests/components/TransactionModal.test.ts`

---

- [x] 5. 添加空状态引导 UI

  **What to do**:
  - 在模版面板无模版时显示引导文案
  - 引导用户：在记账时勾选「设为模板」创建模版
  - 使用与 TemplatesModal 一致的空状态设计

  **Must NOT do**:
  - 不添加「创建模版」按钮（引导到现有流程）

  **Parallelizable**: YES (part of Task 4, can be done together)

  **References**:
  - `app/components/finance/TemplatesModal.vue:47-61` - 现有空状态 UI 设计，复用样式和文案

  **Acceptance Criteria**:
  - [ ] 无模版时显示图标 + 引导文案
  - [ ] 文案: "暂无常用模板" + "在记账时勾选「设为模板」即可创建"
  - [ ] 样式与 TemplatesModal 空状态一致

  **Commit**: NO (groups with Task 4)

---

## Commit Strategy

| After Task | Message | Files | Verification |
|------------|---------|-------|--------------|
| 0 | `feat(finance): add useCount field to Transaction model` | Transaction.ts, test | `npm run test:run` |
| 1 | `feat(finance): add useCount increment API for templates` | use-count.put.ts, test | `npm run test:run` |
| 2 | `feat(finance): support sorting templates by useCount` | index.get.ts, test | `npm run test:run` |
| 3 | `feat(finance): add QuickTemplateCard component` | QuickTemplateCard.vue, test | `npm run test:run` |
| 4+5 | `feat(finance): add quick template selection to TransactionModal` | TransactionModal.vue, test | `npm run test:run` |

---

## Success Criteria

### Verification Commands
```bash
# 所有测试通过
npm run test:run

# 类型检查通过
npm run typecheck

# 开发服务器启动成功
npm run dev
# 访问 http://localhost:3001/finance 验证功能
```

### Final Checklist
- [x] 所有 "Must Have" 功能已实现
- [x] 所有 "Must NOT Have" 限制已遵守
- [x] 所有测试通过 (128/128)
- [x] 桌面端双栏布局正常
- [x] 移动端保持单栏布局
- [x] 模版按使用频率排序
- [x] 空状态引导正确显示
