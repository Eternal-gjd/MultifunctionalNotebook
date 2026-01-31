## Phase 5 & 6 任务分析

### Phase 5: 笔记模块补全 (P1)

#### ✅ Task 5.2: 标签展示和筛选 - 已实现
- **文件**: `app/pages/notes/index.vue`
- **标签显示**: lines 176-183 (v-for循环显示前3个标签,超过3个显示+N)
- **标签筛选**: lines 85-87 (selectedTag下拉框), line 447 (筛选逻辑)
- **编辑器标签**: line 381 (v-model="form.tagsInput"), lines 768-779 (保存时处理)
- **状态**: ✅ **代码库已实现**

#### ✅ Task 5.3: Markdown 导出 - 已实现
- **文件**: `app/pages/notes/index.vue`
- **UI按钮**: lines 26-40 (导出 MD 按钮)
- **批量导出函数**: lines 547-601 (`exportBulkMarkdown()`)
- **单篇导出**: lines 526-543 (`exportMarkdown()`)
- **功能**: ZIP打包、文件名使用标题、包含元数据
- **状态**: ✅ **代码库已实现**

#### ❌ Task 5.1: Markdown工具栏 - **需要创建**
- **引用位置**: `app/pages/notes/index.vue` line 299
- **import**: line 404 `import MarkdownToolbar, { type ToolbarAction } from '~/components/notes/MarkdownToolbar.vue'`
- **事件处理**: line 299 `@action="handleToolbarAction"`, lines 751-766 (handler函数)
- **缺失文件**: `app/components/notes/MarkdownToolbar.vue` 不存在
- **状态**: ❌ **需要创建**

**Phase 5 总结**: 3个任务中2个已完成，1个需要创建

---

### Phase 6: 待办模块补全 (P1)

需要检查 `app/pages/todos/index.vue` 的实现情况。

#### Task 6.1: 任务提醒通知
- 页面加载时检查今日/逾期任务
- 使用 Toast 显示提醒
- 需要验证是否已实现

#### Task 6.2: 任务排序控制
- 排序下拉框（日期、优先级、状态）
- 需要验证是否已实现

#### Task 6.3: 批量操作
- 多选复选框
- 批量完成/删除工具栏
- 需要验证是否已实现

#### Task 6.4: 任务统计展示
- 统计卡片（完成率、总数、逾期数）
- 依赖6.1-6.3完成

---

### 并行执行策略

**优先级1**: Phase 5.1 (MarkdownToolbar)
- 创建 `components/notes/MarkdownToolbar.vue`
- 实现6+常用Markdown格式按钮
- 支持选中文本包裹语法
- 插入语法到光标位置

**优先级2**: Phase 6 完整审查
- 检查todos/index.vue实现情况
- 确定哪些任务需要创建
- 并行执行可独立任务

**Delegation Plan**:
1. Task 5.1 → category="visual-engineering", skills=["frontend-ui-ux"]
2. Phase 6审查 → 读取todos/index.vue后决定delegation策略
