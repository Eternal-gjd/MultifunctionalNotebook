# Finance 模板编辑功能扩展

## Context

### Original Request
用户需要在 Finance 模块的模板管理中，支持编辑模板的完整交易字段（金额、日期、分类、账户等），而不仅仅是模板名称和文件夹。

### Interview Summary
**Key Discussions**:
1. **可编辑字段**: 金额、分类、账户、备注/描述、标签、交易类型（收入/支出）、日期
2. **UI 布局**: 点击编辑后弹出独立小弹窗（避免内联展开导致布局混乱）
3. **分类联动**: 切换交易类型时自动清空分类
4. **测试策略**: 手动验证

**Research Findings**:
- 当前 TemplatesModal.vue 只支持编辑 `templateName` 和 `templateFolder`（第143-168行）
- TransactionModal.vue 有完整表单实现可参考（第82-336行）
- API `PUT /api/finance/transactions/:id` 已支持所有字段更新，无需后端修改
- 分类/账户 API 已存在: `/api/finance/categories`, `/api/finance/accounts`

### Metis Review
**Identified Gaps** (addressed):
1. **UI 复杂度**: 内联展开可能导致布局问题 → 改用独立弹窗
2. **分类切换行为**: 未定义 → 自动清空分类
3. **日期字段语义**: 未明确 → 作为模板默认日期，可编辑
4. **数据加载策略**: 未定义 → 弹窗打开时加载分类/账户数据

---

## Work Objectives

### Core Objective
扩展 TemplatesModal 组件，增加独立的模板编辑弹窗，支持编辑所有交易相关字段。

### Concrete Deliverables
- 修改 `app/components/finance/TemplatesModal.vue`
- 新增内嵌编辑弹窗 UI（在同一文件内）
- 支持编辑: type, amount, category, account, description, tags, date, templateName, templateFolder

### Definition of Done
- [ ] 点击模板的"编辑"按钮后，弹出编辑弹窗
- [ ] 弹窗包含所有可编辑字段
- [ ] 切换交易类型时，分类自动清空
- [ ] 保存后模板数据正确更新
- [ ] UI 风格与 TransactionModal 一致

### Must Have
- 完整表单：类型切换、金额输入、分类下拉、账户下拉、日期选择、备注输入、标签管理
- 分类根据交易类型筛选
- 保存时调用 API 更新所有字段
- 成功/失败的 toast 提示

### Must NOT Have (Guardrails)
- ❌ 不要添加"批量编辑"功能
- ❌ 不要添加"复制模板"功能
- ❌ 不要修改 TransactionModal.vue
- ❌ 不要添加任何新的 API 端点
- ❌ 不要重构现有的文件夹管理逻辑
- ❌ 不要添加标签自动补全/建议功能
- ❌ 不要创建新的组件文件（所有代码在 TemplatesModal.vue 内）
- ❌ 不要过度验证（只做必要验证：金额>0，分类必选）

---

## Verification Strategy (MANDATORY)

### Test Decision
- **Infrastructure exists**: YES (vitest)
- **User wants tests**: 手动验证
- **Framework**: N/A for this task

### Manual QA Procedures

每个 TODO 完成后，使用浏览器手动验证：

**验证环境准备**:
```bash
# 启动开发服务器
cd app && npm run dev
# 确保有测试数据：至少创建一个模板
```

**验证流程**:
1. 访问 http://localhost:3001/finance
2. 点击"模板"按钮，打开 TemplatesModal
3. 点击任意模板的"编辑"按钮
4. 验证编辑弹窗显示所有字段
5. 修改各字段并保存
6. 验证数据正确更新

---

## Task Flow

```
Task 0 (准备) → Task 1 (数据结构) → Task 2 (弹窗 UI) → Task 3 (表单组件) → Task 4 (保存逻辑) → Task 5 (验证)
```

## Parallelization

| Task | Depends On | Reason |
|------|------------|--------|
| 1 | 0 | 需要先了解现有结构 |
| 2 | 1 | 需要扩展后的数据结构 |
| 3 | 2 | 需要弹窗容器 |
| 4 | 3 | 需要表单完成 |
| 5 | 4 | 需要完整功能 |

---

## TODOs

- [x] 0. 理解现有代码结构

  **What to do**:
  - 阅读 `app/components/finance/TemplatesModal.vue` 完整代码
  - 阅读 `app/components/finance/TransactionModal.vue` 表单部分 (第82-336行)
  - 理解 editForm 和 editingId 的工作方式
  - 确认 API 调用模式

  **Must NOT do**:
  - 不修改任何代码

  **Parallelizable**: NO (first task)

  **References**:

  **Pattern References**:
  - `app/components/finance/TemplatesModal.vue:143-168` - 现有编辑表单结构
  - `app/components/finance/TemplatesModal.vue:443-477` - startEdit/saveTemplate 函数

  **API/Type References**:
  - `app/composables/useFinance.ts:3-16` - Transaction 接口定义

  **Acceptance Criteria**:
  - [ ] 理解现有 editForm 结构
  - [ ] 确认需要新增的字段
  - [ ] 明确弹窗显示/隐藏逻辑

  **Commit**: NO (research only)

---

- [x] 1. 扩展编辑数据结构和状态管理

  **What to do**:
  - 扩展 `editForm` ref，增加所有交易字段:
    ```typescript
    const editForm = ref({
      templateName: '',
      templateFolder: '',
      // 新增字段
      type: 'expense' as 'income' | 'expense',
      amount: 0,
      category: '',
      account: '默认账户',
      description: '',
      tags: [] as string[],
      date: ''
    })
    ```
  - 添加分类和账户列表状态:
    ```typescript
    const categories = ref<any[]>([])
    const accounts = ref<any[]>([])
    ```
  - 添加编辑弹窗显示状态:
    ```typescript
    const showEditModal = ref(false)
    const editingTemplate = ref<Template | null>(null)
    ```
  - 添加下拉菜单状态:
    ```typescript
    const showCategoryDropdown = ref(false)
    const showAccountDropdown = ref(false)
    const tagInput = ref('')
    ```

  **Must NOT do**:
  - 不修改现有的 editingId 逻辑（保留用于文件夹内编辑名称）
  - 不删除现有的简单编辑功能

  **Parallelizable**: NO (depends on 0)

  **References**:

  **Pattern References**:
  - `app/components/finance/TransactionModal.vue:492-503` - form ref 结构
  - `app/components/finance/TransactionModal.vue:373-377` - categories/accounts ref

  **Acceptance Criteria**:
  - [ ] editForm 包含所有必要字段
  - [ ] 新增状态变量正确声明
  - [ ] TypeScript 无报错

  **Commit**: YES
  - Message: `feat(finance): 扩展模板编辑数据结构`
  - Files: `app/components/finance/TemplatesModal.vue`
  - Pre-commit: N/A

---

- [x] 2. 实现编辑弹窗容器

  **What to do**:
  - 在 template 末尾添加编辑弹窗结构（在主弹窗外部）:
    ```vue
    <!-- Template Edit Modal -->
    <div
      v-if="showEditModal"
      class="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
      @click.self="closeEditModal"
    >
      <div class="bg-background rounded-xl shadow-xl w-full max-w-md overflow-hidden border max-h-[85vh] flex flex-col">
        <!-- Header -->
        <div class="px-6 py-4 border-b flex justify-between items-center bg-muted/30 shrink-0">
          <h3 class="font-semibold text-lg">编辑模板</h3>
          <button @click="closeEditModal">×</button>
        </div>
        <!-- Form content (Task 3) -->
        <div class="flex-1 overflow-y-auto p-6">
          <!-- 表单内容将在 Task 3 添加 -->
        </div>
      </div>
    </div>
    ```
  - 添加 `openEditModal(t)` 和 `closeEditModal()` 函数
  - 修改现有的编辑按钮，调用 `openEditModal` 而非 `startEdit`

  **Must NOT do**:
  - 不添加表单内容（在 Task 3 做）
  - 不修改现有模板列表的渲染逻辑

  **Parallelizable**: NO (depends on 1)

  **References**:

  **Pattern References**:
  - `app/components/finance/TransactionModal.vue:1-28` - 弹窗容器结构
  - `app/components/finance/TemplatesModal.vue:186-192` - 现有编辑按钮

  **Acceptance Criteria**:
  - [ ] 点击编辑按钮弹出空弹窗
  - [ ] 弹窗有正确的 z-index（高于 TemplatesModal）
  - [ ] 点击遮罩层或关闭按钮可关闭弹窗

  **Manual Verification**:
  - [ ] 浏览器访问 /finance，打开模板弹窗
  - [ ] 点击编辑按钮，验证弹窗显示
  - [ ] 点击遮罩层，验证弹窗关闭

  **Commit**: YES
  - Message: `feat(finance): 添加模板编辑弹窗容器`
  - Files: `app/components/finance/TemplatesModal.vue`
  - Pre-commit: N/A

---

- [x] 3. 实现完整编辑表单

  **What to do**:
  - 在弹窗内容区添加完整表单，复制 TransactionModal 的表单结构:
    1. **类型切换器** (收入/支出)
    2. **金额输入** (带 ¥ 前缀)
    3. **分类下拉** (根据 type 筛选)
    4. **账户下拉**
    5. **日期选择** (datetime-local)
    6. **备注输入** (textarea)
    7. **标签管理** (可添加/删除标签)
    8. **模板名称** (input)
    9. **模板文件夹** (select/input)
    10. **操作按钮** (取消/保存)
  - 添加分类/账户数据加载函数（参考 TransactionModal）
  - 添加 `availableCategories` computed（根据 editForm.type 筛选）
  - 添加分类切换联动：当 type 改变时清空 category
  - 添加标签管理函数：`addTag`, `removeTag`, `handleBackspace`

  **Must NOT do**:
  - 不添加表单验证以外的新功能
  - 不添加标签自动补全
  - 不修改现有的模板列表渲染

  **Parallelizable**: NO (depends on 2)

  **References**:

  **Pattern References**:
  - `app/components/finance/TransactionModal.vue:84-99` - 类型切换器
  - `app/components/finance/TransactionModal.vue:101-115` - 金额输入
  - `app/components/finance/TransactionModal.vue:119-175` - 分类下拉
  - `app/components/finance/TransactionModal.vue:176-228` - 账户下拉
  - `app/components/finance/TransactionModal.vue:231-240` - 日期选择
  - `app/components/finance/TransactionModal.vue:242-251` - 备注输入
  - `app/components/finance/TransactionModal.vue:253-297` - 标签管理
  - `app/components/finance/TransactionModal.vue:379-391` - fetchCategories/fetchAccounts
  - `app/components/finance/TransactionModal.vue:453-455` - availableCategories computed
  - `app/components/finance/TransactionModal.vue:474-490` - 标签管理函数

  **Acceptance Criteria**:
  - [ ] 表单包含所有 10 个部分
  - [ ] 分类下拉根据类型正确筛选
  - [ ] 切换类型时分类自动清空
  - [ ] 标签可以添加和删除
  - [ ] 表单数据正确绑定到 editForm

  **Manual Verification**:
  - [ ] 点击编辑，验证所有字段显示
  - [ ] 切换类型，验证分类清空
  - [ ] 添加/删除标签，验证工作正常

  **Commit**: YES
  - Message: `feat(finance): 实现模板编辑完整表单`
  - Files: `app/components/finance/TemplatesModal.vue`
  - Pre-commit: N/A

---

- [x] 4. 实现保存逻辑

  **What to do**:
  - 修改 `openEditModal` 函数，初始化 editForm 所有字段:
    ```typescript
    function openEditModal(t: Template) {
      editingTemplate.value = t
      editForm.value = {
        templateName: t.templateName || t.category,
        templateFolder: t.templateFolder || '',
        type: t.type,
        amount: t.amount,
        category: t.category,
        account: t.account || '默认账户',
        description: t.description || '',
        tags: [...(t.tags || [])],
        date: t.date ? new Date(t.date).toISOString().slice(0, 16) : ''
      }
      showEditModal.value = true
      // 加载分类和账户数据
      fetchEditCategories()
      fetchEditAccounts()
    }
    ```
  - 实现 `saveEditModal` 函数:
    ```typescript
    async function saveEditModal() {
      if (!editingTemplate.value) return
      
      // 验证
      if (!editForm.value.category) {
        toast.error('请选择分类')
        return
      }
      if (editForm.value.amount <= 0) {
        toast.error('金额必须大于0')
        return
      }
      
      try {
        await $fetch(`/api/finance/transactions/${editingTemplate.value.id}`, {
          method: 'PUT',
          body: {
            type: editForm.value.type,
            amount: Number(editForm.value.amount),
            category: editForm.value.category,
            account: editForm.value.account,
            description: editForm.value.description,
            tags: editForm.value.tags,
            date: editForm.value.date ? new Date(editForm.value.date).toISOString() : undefined,
            templateName: editForm.value.templateName,
            templateFolder: editForm.value.templateFolder
          }
        })
        
        // 更新本地数据
        const t = templates.value.find(t => t.id === editingTemplate.value!.id)
        if (t) {
          Object.assign(t, editForm.value)
        }
        
        closeEditModal()
        toast.success('模板已更新')
      } catch (e) {
        toast.error('更新失败')
      }
    }
    ```
  - 绑定保存按钮到 `saveEditModal`

  **Must NOT do**:
  - 不添加额外的验证规则
  - 不修改 API 端点

  **Parallelizable**: NO (depends on 3)

  **References**:

  **Pattern References**:
  - `app/components/finance/TemplatesModal.vue:455-477` - 现有 saveTemplate 函数
  - `app/components/finance/TransactionModal.vue:549-564` - handleSubmit 验证逻辑

  **API/Type References**:
  - `app/server/api/finance/transactions/[id].put.ts` - PUT API 实现

  **Acceptance Criteria**:
  - [ ] 保存时正确调用 API
  - [ ] 验证金额和分类
  - [ ] 成功后显示 toast 并关闭弹窗
  - [ ] 本地数据同步更新

  **Manual Verification**:
  - [ ] 编辑金额并保存，验证更新成功
  - [ ] 编辑分类并保存，验证更新成功
  - [ ] 清空分类尝试保存，验证提示错误

  **Commit**: YES
  - Message: `feat(finance): 实现模板编辑保存逻辑`
  - Files: `app/components/finance/TemplatesModal.vue`
  - Pre-commit: N/A

---

- [x] 5. 最终验证和清理

  **What to do**:
  - 完整测试所有编辑功能
  - 测试边缘情况：
    - 编辑时分类不存在于列表中
    - 编辑时账户不存在于列表中
    - 输入负数金额
    - 输入超长标签
  - 确保代码整洁，无 console.log 调试代码
  - 确保 TypeScript 无报错

  **Must NOT do**:
  - 不添加新功能
  - 不重构其他代码

  **Parallelizable**: NO (final task)

  **References**:

  **Acceptance Criteria**:
  - [ ] 所有编辑字段功能正常
  - [ ] 类型切换时分类正确清空
  - [ ] 保存后数据正确更新
  - [ ] 无 TypeScript 错误
  - [ ] 无调试代码残留

  **Manual Verification**:
  - [ ] 创建新模板，编辑所有字段，验证保存成功
  - [ ] 切换类型，验证分类清空
  - [ ] 刷新页面，验证数据持久化

  **Commit**: YES
  - Message: `feat(finance): 完成模板编辑功能`
  - Files: `app/components/finance/TemplatesModal.vue`
  - Pre-commit: N/A

---

## Commit Strategy

| After Task | Message | Files | Verification |
|------------|---------|-------|--------------|
| 1 | `feat(finance): 扩展模板编辑数据结构` | TemplatesModal.vue | TypeScript 检查 |
| 2 | `feat(finance): 添加模板编辑弹窗容器` | TemplatesModal.vue | 手动验证弹窗 |
| 3 | `feat(finance): 实现模板编辑完整表单` | TemplatesModal.vue | 手动验证表单 |
| 4 | `feat(finance): 实现模板编辑保存逻辑` | TemplatesModal.vue | 手动验证保存 |
| 5 | `feat(finance): 完成模板编辑功能` | TemplatesModal.vue | 完整功能验证 |

---

## Success Criteria

### Verification Commands
```bash
# TypeScript 检查
cd app && npx nuxi typecheck

# 开发服务器运行（手动验证用）
cd app && npm run dev
```

### Final Checklist
- [ ] 所有 "Must Have" 功能已实现
- [ ] 所有 "Must NOT Have" 约束已遵守
- [ ] 编辑弹窗正常工作
- [ ] 分类/账户下拉正常
- [ ] 类型切换时分类清空
- [ ] 保存功能正常
- [ ] 无 TypeScript 错误
