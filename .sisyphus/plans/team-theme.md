# 团队模式主题切换

## TL;DR

> **快速摘要**: 实现团队模式下的专业紫色主题风格，包括 CSS 变量系统、硬编码颜色统一、背景微调和平滑切换动画。
> 
> **交付物**:
> - 团队模式 CSS 变量定义（`.team-mode` 和 `.team-mode.dark`）
> - 主布局的 class 动态切换逻辑
> - 所有硬编码蓝色统一为 CSS 变量
> - 背景色微调（团队模式带淡紫色调）
> - 平滑过渡动画（0.3s transition）
> 
> **预估工作量**: Medium
> **并行执行**: YES - 2 waves
> **关键路径**: Task 1 → Task 3 → Task 5

---

## Context

### 原始需求
切换到团队模式时，整个系统的主题风格要换一种，使用完全不同的配色方案，整个页面都要有明显区分，并且页面要优美、显得很专业。

### 访谈摘要
**关键讨论**:
- 配色风格: 用户选择专业紫色（优雅紫/靛蓝色调）
- 硬编码处理: 用户选择同时修复所有硬编码蓝色（24处，10个文件）
- 视觉区分: 背景也需要微调（团队模式带淡紫色调）
- 动画效果: 需要简单颜色过渡（CSS transition，约0.3s）

**技术发现**:
- 当前使用 CSS 变量定义主题（`:root` 和 `.dark`）
- `teamMode` 通过 Vue provide/inject 传递
- 存储在 localStorage 持久化
- 发现 24 处硬编码蓝色，分布在 10 个文件中

### Metis 审查
**已识别风险**:
- CSS 优先级冲突：`.team-mode` 需与 `.dark` 正确组合
- SSR 首次渲染可能出现主题闪烁（与暗色模式处理方式保持一致即可）

**已纳入的护栏**:
- 不修改现有 `:root` 或 `.dark` 的变量值
- 不引入新的 npm 依赖
- 不重构现有主题系统架构

---

## Work Objectives

### 核心目标
实现团队模式切换时的全局专业紫色主题，包括主色调、背景色微调和平滑过渡动画，让用户能清晰区分个人模式和团队模式。

### 具体交付物
- `app/assets/css/tailwind.css` 中新增 `.team-mode` 和 `.team-mode.dark` CSS 变量
- `app/layouts/default.vue` 中添加 teamMode class 切换逻辑
- 10 个文件中的 24 处硬编码蓝色改为 CSS 变量引用
- 全局 transition 动画样式

### 完成定义
- [x] 切换到团队模式后，整个页面主色调变为紫色
- [x] 团队模式下背景带有微淡紫色调
- [x] 切换时有平滑过渡动画
- [x] 支持四种组合：个人亮色、个人暗色、团队亮色、团队暗色
- [x] 刷新页面后状态保持

### 必须有
- 专业紫色主色调（primary 变为紫色系）
- 背景微调（团队模式背景带淡紫色）
- 平滑过渡动画（0.3s CSS transition）
- 四种主题组合支持

### 禁止做（护栏）
- 不得修改现有 `:root` 或 `.dark` 的 CSS 变量值
- 不得引入新的 npm 依赖
- 不得重构现有主题系统架构
- 不得修改组件的业务逻辑
- 不得添加自定义主题功能（只实现团队/个人两种模式）

---

## Verification Strategy

### 测试决策
- **测试基础设施**: 项目有测试框架（vitest）
- **验证方式**: Playwright 浏览器自动化 + Shell 命令验证
- **测试策略**: 自动化验收测试

### 自动化验证流程

**CSS 变量验证**:
```bash
# 验证 .team-mode CSS 规则存在
grep -c '.team-mode' app/assets/css/tailwind.css
# Assert: 输出 >= 2（至少有 .team-mode 和 .team-mode.dark）

# 验证团队模式主色调为紫色系
grep '.team-mode' app/assets/css/tailwind.css | grep -c 'primary'
# Assert: 输出 >= 1
```

**Class 切换逻辑验证**:
```bash
# 验证 default.vue 中有 team-mode class 切换
grep -c 'team-mode' app/layouts/default.vue
# Assert: 输出 >= 1
```

**Playwright 视觉验证**:
1. 登录系统
2. 验证默认状态主色调为蓝色
3. 点击"团队"按钮切换到团队模式
4. 验证主色调变为紫色
5. 验证背景色有微调
6. 点击暗色模式按钮
7. 验证团队模式暗色主题正确显示
8. 刷新页面，验证团队模式状态保持

---

## Execution Strategy

### 并行执行波次

```
Wave 1 (立即开始):
├── Task 1: 定义团队模式 CSS 变量（无依赖）
└── Task 2: 统一颜色变量定义（无依赖）

Wave 2 (Wave 1 完成后):
├── Task 3: 实现 teamMode class 切换逻辑（依赖: 1）
└── Task 4: 修复硬编码蓝色（依赖: 2）

Wave 3 (Wave 2 完成后):
└── Task 5: 端到端验证与调优（依赖: 3, 4）

关键路径: Task 1 → Task 3 → Task 5
并行加速: 约 40% 快于顺序执行
```

### 依赖矩阵

| Task | 依赖 | 阻塞 | 可并行 |
|------|------|------|--------|
| 1 | 无 | 3 | 2 |
| 2 | 无 | 4 | 1 |
| 3 | 1 | 5 | 4 |
| 4 | 2 | 5 | 3 |
| 5 | 3, 4 | 无 | 无 (最终) |

### Agent 调度摘要

| Wave | Tasks | 推荐 Agent |
|------|-------|-----------|
| 1 | 1, 2 | delegate_task(category="visual-engineering", load_skills=["frontend-ui-ux"], run_in_background=true) |
| 2 | 3, 4 | 在 Wave 1 完成后并行调度 |
| 3 | 5 | 最终集成验证任务 |

---

## TODOs

- [x] 1. 定义团队模式 CSS 变量

  **What to do**:
  - 在 `tailwind.css` 中添加 `.team-mode` CSS 变量块（亮色模式）
  - 添加 `.team-mode.dark` CSS 变量块（暗色模式）
  - 定义专业紫色配色方案：
    - 亮色 primary: `hsl(262, 83%, 58%)` - 活力紫 (#7c3aed)
    - 暗色 primary: `hsl(263, 70%, 64%)` - 柔和紫
  - 定义背景微调色：
    - 亮色背景: 带微淡紫色调的白色 `hsl(270, 20%, 99%)`
    - 暗色背景: 带紫色调的深色 `hsl(270, 40%, 6%)`
  - 添加全局 transition 样式实现平滑切换

  **Must NOT do**:
  - 不修改现有 `:root` 或 `.dark` 的变量值
  - 不添加新的 CSS 文件

  **Recommended Agent Profile**:
  - **Category**: `visual-engineering`
    - Reason: 这是 UI/CSS 样式任务，需要前端视觉设计能力
  - **Skills**: [`frontend-ui-ux`]
    - `frontend-ui-ux`: 专业的配色设计和 CSS 变量系统实现

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 1 (with Task 2)
  - **Blocks**: Task 3
  - **Blocked By**: None (can start immediately)

  **References**:

  **Pattern References** (existing code to follow):
  - `app/assets/css/tailwind.css:28-48` - `.dark` CSS 变量定义模式，团队模式应遵循相同结构

  **API/Type References**:
  - N/A

  **Documentation References**:
  - CSS HSL 颜色格式参考

  **Why Each Reference Matters**:
  - `tailwind.css:28-48`: 这是暗色模式的实现模式，团队模式需要完全遵循相同的结构和变量命名，只是值不同

  **Acceptance Criteria**:

  **Automated Verification (Bash)**:
  ```bash
  # 验证 .team-mode 规则存在
  grep -c '\.team-mode {' app/assets/css/tailwind.css
  # Assert: 输出 = 1

  # 验证 .team-mode.dark 规则存在
  grep -c '\.team-mode\.dark' app/assets/css/tailwind.css
  # Assert: 输出 >= 1

  # 验证 primary 变量在 team-mode 中定义
  grep -A 20 '\.team-mode {' app/assets/css/tailwind.css | grep -c '\-\-primary'
  # Assert: 输出 >= 1

  # 验证 background 变量在 team-mode 中定义（背景微调）
  grep -A 20 '\.team-mode {' app/assets/css/tailwind.css | grep -c '\-\-background'
  # Assert: 输出 >= 1

  # 验证 transition 样式存在
  grep -c 'transition' app/assets/css/tailwind.css
  # Assert: 输出 >= 1
  ```

  **Evidence to Capture:**
  - [ ] Terminal output showing CSS rules exist

  **Commit**: YES
  - Message: `feat(theme): add team-mode CSS variables with purple color scheme`
  - Files: `app/assets/css/tailwind.css`
  - Pre-commit: N/A

---

- [x] 2. 统一颜色变量定义

  **What to do**:
  - 在 `tailwind.css` 的 `@layer utilities` 中添加新的颜色工具类（如果需要）
  - 确保所有需要的颜色类都能正确引用 CSS 变量
  - 添加 `bg-primary-light`、`text-primary` 等变体工具类（如需要）

  **Must NOT do**:
  - 不修改现有工具类的定义方式
  - 不删除任何现有类

  **Recommended Agent Profile**:
  - **Category**: `visual-engineering`
    - Reason: CSS 样式系统扩展
  - **Skills**: [`frontend-ui-ux`]
    - `frontend-ui-ux`: 理解 Tailwind CSS 变量系统

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 1 (with Task 1)
  - **Blocks**: Task 4
  - **Blocked By**: None (can start immediately)

  **References**:

  **Pattern References**:
  - `app/assets/css/tailwind.css:60-117` - 现有 utilities 层的定义模式

  **Why Each Reference Matters**:
  - 了解如何在项目中定义工具类，保持一致的风格

  **Acceptance Criteria**:

  **Automated Verification (Bash)**:
  ```bash
  # 验证 utilities 层仍然存在且结构完整
  grep -c '@layer utilities' app/assets/css/tailwind.css
  # Assert: 输出 >= 1
  ```

  **Evidence to Capture:**
  - [ ] Terminal output confirming utilities layer intact

  **Commit**: YES (groups with Task 1)
  - Message: `feat(theme): add team-mode CSS variables with purple color scheme`
  - Files: `app/assets/css/tailwind.css`
  - Pre-commit: N/A

---

- [x] 3. 实现 teamMode class 切换逻辑

  **What to do**:
  - 在 `default.vue` 中添加 `watchEffect` 监听 `teamMode`
  - 根据 `teamMode.value` 动态切换 `document.documentElement` 的 `.team-mode` class
  - 确保与暗色模式切换机制一致（不冲突）

  **实现参考**:
  ```typescript
  // 在 script setup 中添加
  watchEffect(() => {
    document.documentElement.classList.toggle('team-mode', teamMode.value)
  })
  ```

  **Must NOT do**:
  - 不修改暗色模式的切换逻辑
  - 不修改 teamMode 的 provide/inject 机制

  **Recommended Agent Profile**:
  - **Category**: `quick`
    - Reason: 这是一个简单的 Vue 逻辑添加，代码量小
  - **Skills**: [`frontend-ui-ux`]
    - `frontend-ui-ux`: 理解 Vue 响应式系统

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 2 (with Task 4)
  - **Blocks**: Task 5
  - **Blocked By**: Task 1

  **References**:

  **Pattern References**:
  - `app/layouts/default.vue:269-274` - useDark 的使用方式，团队模式应类似
  - `app/layouts/default.vue:286-317` - 现有 teamMode 状态管理逻辑

  **Why Each Reference Matters**:
  - `default.vue:269-274`: 了解暗色模式切换方式，团队模式应采用类似机制
  - `default.vue:286-317`: 理解现有 teamMode 状态管理，在此基础上添加 class 切换

  **Acceptance Criteria**:

  **Automated Verification (Bash)**:
  ```bash
  # 验证 team-mode class 切换逻辑存在
  grep -c 'team-mode' app/layouts/default.vue
  # Assert: 输出 >= 1

  # 验证 watchEffect 或 watch 监听 teamMode
  grep -E 'watch.*teamMode|watchEffect' app/layouts/default.vue | grep -c 'team-mode\|classList'
  # Assert: 输出 >= 1
  ```

  **Playwright 验证**:
  ```
  # Agent 通过 playwright skill 执行:
  1. Navigate to: http://localhost:3000/dashboard (需要登录)
  2. 验证 html 元素没有 team-mode class
  3. 点击团队模式切换按钮
  4. 验证 html 元素有 team-mode class
  5. Screenshot: .sisyphus/evidence/task-3-team-mode-class.png
  ```

  **Evidence to Capture:**
  - [ ] Terminal output showing grep results
  - [ ] Screenshot showing team-mode class applied

  **Commit**: YES
  - Message: `feat(theme): implement teamMode class toggle in layout`
  - Files: `app/layouts/default.vue`
  - Pre-commit: N/A

---

- [x] 4. 修复硬编码蓝色

  **What to do**:
  - 修改 10 个文件中的 24 处硬编码蓝色，改为使用 CSS 变量或语义化类名
  - 具体文件和行号：

  | 文件 | 行号 | 当前代码 | 改为 |
  |------|------|----------|------|
  | `assets/css/tailwind.css` | 126 | `bg-blue-600 hover:bg-blue-700` | `bg-primary hover:bg-primary/90` |
  | `assets/css/tailwind.css` | 158 | `focus:ring-blue-500` | `focus:ring-primary` |
  | `layouts/auth.vue` | 11 | `bg-blue-200 dark:bg-blue-900/20` | `bg-primary/20 dark:bg-primary/10` |
  | `pages/todos/index.vue` | 81 | `bg-blue-100 dark:bg-blue-900/30` | `bg-primary/10 dark:bg-primary/20` |
  | `pages/todos/index.vue` | 84 | `text-blue-600` | `text-primary` |
  | `pages/finance/index.vue` | 267 | `bg-blue-100 text-blue-600` | `bg-primary/10 text-primary` |
  | `pages/finance/index.vue` | 285 | `text-blue-600` | `text-primary` |
  | `components/ui/Badge.vue` | 32 | `bg-blue-100 text-blue-800...` | `bg-primary/10 text-primary...` |
  | `pages/team/index.vue` | 142 | `bg-blue-100 text-blue-700` | `bg-primary/10 text-primary` |
  | `components/ui/ToastContainer.vue` | 25 | `bg-blue-600 dark:bg-blue-700` | `bg-primary dark:bg-primary` |
  | `pages/passwords/index.vue` | 37, 45, 48, 200, 262, 264 | 多处蓝色 | 对应 primary 变量 |
  | `pages/dashboard/index.vue` | 71, 314 | 蓝色 | primary 变量 |
  | `pages/admin/index.vue` | 10, 23, 44, 47, 331, 423 | 多处蓝色 | 对应 primary 变量 |

  **Must NOT do**:
  - 不修改红色（destructive）相关的样式
  - 不修改灰色（muted）相关的样式
  - 不改变组件的业务逻辑

  **Recommended Agent Profile**:
  - **Category**: `unspecified-low`
    - Reason: 这是批量查找替换任务，工作量不大但需要细心
  - **Skills**: [`frontend-ui-ux`]
    - `frontend-ui-ux`: 理解 CSS 类名语义

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 2 (with Task 3)
  - **Blocks**: Task 5
  - **Blocked By**: Task 2

  **References**:

  **Pattern References**:
  - `app/assets/css/tailwind.css:73-77` - 现有 bg-primary、text-primary 工具类定义

  **Why Each Reference Matters**:
  - 了解项目中如何使用 primary 相关的工具类

  **Acceptance Criteria**:

  **Automated Verification (Bash)**:
  ```bash
  # 验证硬编码蓝色已大幅减少
  grep -r 'bg-blue-\|text-blue-' app/pages app/components app/layouts --include="*.vue" | wc -l
  # Assert: 输出 <= 5 (可能保留少数特殊情况)

  # 验证 tailwind.css 中的 btn-primary 已更新
  grep 'btn-primary' app/assets/css/tailwind.css | grep -c 'bg-primary'
  # Assert: 输出 >= 1
  ```

  **Evidence to Capture:**
  - [ ] Terminal output showing reduced blue hardcoding

  **Commit**: YES
  - Message: `refactor(theme): replace hardcoded blue colors with CSS variables`
  - Files: 10 files as listed above
  - Pre-commit: N/A

---

- [x] 5. 端到端验证与调优

  **What to do**:
  - 使用 Playwright 进行完整的端到端测试
  - 测试四种主题组合：
    1. 个人模式 + 亮色
    2. 个人模式 + 暗色
    3. 团队模式 + 亮色
    4. 团队模式 + 暗色
  - 验证过渡动画效果
  - 验证 localStorage 持久化
  - 根据视觉效果进行微调（如需要）

  **Must NOT do**:
  - 不添加新的功能
  - 不修改业务逻辑

  **Recommended Agent Profile**:
  - **Category**: `visual-engineering`
    - Reason: 需要视觉验证和可能的样式微调
  - **Skills**: [`frontend-ui-ux`, `playwright`]
    - `frontend-ui-ux`: 视觉效果评估
    - `playwright`: 浏览器自动化测试

  **Parallelization**:
  - **Can Run In Parallel**: NO
  - **Parallel Group**: Wave 3 (final)
  - **Blocks**: None (final task)
  - **Blocked By**: Task 3, Task 4

  **References**:

  **Pattern References**:
  - `app/layouts/default.vue:200-227` - 团队模式切换按钮位置

  **Why Each Reference Matters**:
  - 了解如何触发团队模式切换进行测试

  **Acceptance Criteria**:

  **Playwright 验证步骤**:
  ```
  # Agent 通过 playwright skill 执行完整测试流程:
  
  1. Navigate to: http://localhost:3000/auth/login
  2. 登录系统
  3. Navigate to: http://localhost:3000/dashboard
  
  # 测试 1: 个人模式 + 亮色
  4. 确保暗色模式关闭
  5. 确保团队模式关闭
  6. 验证主色调为蓝色（检查 computed style）
  7. Screenshot: .sisyphus/evidence/personal-light.png
  
  # 测试 2: 个人模式 + 暗色
  8. 点击暗色模式按钮
  9. 验证主色调仍为蓝色（暗色版）
  10. Screenshot: .sisyphus/evidence/personal-dark.png
  
  # 测试 3: 团队模式 + 暗色
  11. 点击团队模式按钮
  12. 验证主色调变为紫色
  13. 验证背景有微调
  14. 验证过渡动画（0.3s 内完成）
  15. Screenshot: .sisyphus/evidence/team-dark.png
  
  # 测试 4: 团队模式 + 亮色
  16. 点击亮色模式按钮
  17. 验证主色调仍为紫色（亮色版）
  18. 验证背景有淡紫色调
  19. Screenshot: .sisyphus/evidence/team-light.png
  
  # 测试 5: 持久化验证
  20. 刷新页面
  21. 验证仍处于团队模式
  22. 验证主色调仍为紫色
  ```

  **Evidence to Capture:**
  - [ ] Screenshots for all 4 theme combinations
  - [ ] Verification of transition animation
  - [ ] Verification of localStorage persistence

  **Commit**: NO (验证任务，无代码变更)

---

## Commit Strategy

| After Task | Message | Files | Verification |
|------------|---------|-------|--------------|
| 1 + 2 | `feat(theme): add team-mode CSS variables with purple color scheme` | `app/assets/css/tailwind.css` | grep 验证 |
| 3 | `feat(theme): implement teamMode class toggle in layout` | `app/layouts/default.vue` | grep 验证 |
| 4 | `refactor(theme): replace hardcoded blue colors with CSS variables` | 10 个 vue/css 文件 | grep 验证 |

---

## Success Criteria

### 验证命令
```bash
# CSS 变量验证
grep -c '\.team-mode' app/assets/css/tailwind.css
# Expected: >= 2

# Class 切换逻辑验证
grep -c 'team-mode' app/layouts/default.vue
# Expected: >= 1

# 硬编码蓝色大幅减少
grep -r 'bg-blue-\|text-blue-' app/pages app/components app/layouts --include="*.vue" | wc -l
# Expected: <= 5
```

### 最终检查清单
- [x] 所有 "Must Have" 已实现
- [x] 所有 "Must NOT Have" 已遵守
- [x] 四种主题组合均正常工作
- [x] 过渡动画平滑
- [x] 状态持久化正常
