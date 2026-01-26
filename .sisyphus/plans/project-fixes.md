# 多功能记事平台 - 问题修复工作计划

## 项目概述

基于全面审查发现的问题，本计划将系统性修复所有安全漏洞、功能缺失和架构问题，目标将项目完成度从75%提升至95%+。

### 修复范围
- **安全问题**: 3项（P0优先级）
- **功能缺失**: 12+项（P1-P2优先级）
- **架构改进**: 5项（P3优先级）
- **测试覆盖**: 目标80%+（P1优先级）

### 技术约束
- 保持现有技术栈不变 (Nuxt 3 + MongoDB + TailwindCSS)
- 所有修改需向后兼容
- 遵循项目现有代码规范

---

## Phase 1: 安全问题修复 (P0 - 立即)

### 1.1 修复恢复码生成的安全漏洞

**问题**: `Math.random()` 不是密码学安全的随机数生成器

**What to do**:
- 创建服务端安全随机数生成工具函数
- 使用 Node.js `crypto.randomBytes` 替代 `Math.random()`
- 更新 `setup.post.ts` 和 `reset.post.ts` 中的恢复码生成逻辑

**Must NOT do**:
- 不修改恢复码格式（保持16字符，XXXX-XXXX-XXXX-XXXX）
- 不改变字符集（保持排除易混淆字符）

**Parallelizable**: NO (基础依赖)

**References**:
- `app/server/api/passwords/setup.post.ts:49-54` - 当前不安全的实现
- `app/server/api/passwords/reset.post.ts:66-70` - 同样的不安全实现
- Node.js crypto 文档

**Acceptance Criteria**:
- [ ] 创建 `server/utils/crypto.ts` 包含 `generateSecureCode(length: number)` 函数
- [ ] 使用 `crypto.randomBytes` 实现
- [ ] `setup.post.ts` 和 `reset.post.ts` 使用新函数
- [ ] 单元测试验证随机性分布

**Commit**: YES
- Message: `fix(security): use crypto.randomBytes for recovery code generation`
- Files: `server/utils/crypto.ts`, `server/api/passwords/setup.post.ts`, `server/api/passwords/reset.post.ts`

---

### 1.2 添加Admin页面中间件保护

**问题**: Admin页面虽然API受保护，但UI本身无中间件检查

**What to do**:
- 创建 `middleware/admin.ts` 中间件
- 在 Admin 页面使用 `definePageMeta({ middleware: 'admin' })`

**Must NOT do**:
- 不影响现有的 requireAdmin API 保护

**Parallelizable**: YES (与1.3并行)

**References**:
- `app/server/utils/auth.ts:33-44` - requireAdmin 逻辑参考
- `app/pages/admin/index.vue` - 需要添加中间件的页面
- Nuxt 3 middleware 文档

**Acceptance Criteria**:
- [ ] `middleware/admin.ts` 创建并检查 `session.user.role === 'admin'`
- [ ] Admin 页面 `definePageMeta` 包含 middleware
- [ ] 非管理员访问 `/admin` 自动重定向到 `/dashboard`
- [ ] 手动测试验证

**Commit**: YES
- Message: `fix(security): add admin middleware to protect admin pages`
- Files: `middleware/admin.ts`, `pages/admin/index.vue`

---

### 1.3 Web Crypto API 兼容性检测UI

**问题**: 有检测函数但无UI降级处理

**What to do**:
- 在密码保险箱页面 `onMounted` 中检查 `isCryptoAvailable()`
- 不支持时显示警告提示并禁用功能

**Must NOT do**:
- 不改变加密逻辑本身

**Parallelizable**: YES (与1.2并行)

**References**:
- `app/utils/crypto.ts` - isCryptoAvailable 函数
- `app/pages/passwords/index.vue` - 需要添加检测的页面

**Acceptance Criteria**:
- [ ] 页面加载时检查浏览器兼容性
- [ ] 不支持时显示红色警告横幅
- [ ] 所有加密操作按钮禁用
- [ ] 兼容浏览器正常工作

**Commit**: YES
- Message: `fix(security): add Web Crypto API compatibility warning`
- Files: `pages/passwords/index.vue`

---

## Phase 2: 开发工具链 (P1)

### 2.1 安装配置 ESLint + Prettier

**What to do**:
- 安装 `@nuxt/eslint`, `eslint`, `prettier`, `eslint-config-prettier`
- 创建 `.eslintrc.cjs` 和 `.prettierrc` 配置文件
- 添加 npm scripts: `lint`, `lint:fix`, `format`

**Must NOT do**:
- 不在此任务中修复所有现有 lint 错误（单独任务）

**Parallelizable**: NO (后续任务依赖)

**References**:
- Nuxt ESLint 官方文档
- 项目 `package.json`

**Acceptance Criteria**:
- [ ] `npm run lint` 可执行
- [ ] `npm run format` 可执行
- [ ] ESLint 配置适合 Vue 3 + TypeScript
- [ ] Prettier 配置合理（2空格，单引号等）

**Commit**: YES
- Message: `chore: setup ESLint and Prettier`
- Files: `package.json`, `.eslintrc.cjs`, `.prettierrc`, `.eslintignore`

---

## Phase 3: 全局UI组件 (P1)

### 3.1 创建全局 Toast 通知系统

**What to do**:
- 创建 `components/ui/Toast.vue` 组件
- 创建 `composables/useToast.ts` 管理状态
- 在 `app.vue` 或 `layouts/default.vue` 中挂载 Toast 容器
- 支持 success/error/warning/info 类型

**Must NOT do**:
- 不引入第三方 Toast 库（保持轻量）

**Parallelizable**: NO (后续模块依赖)

**References**:
- `app/layouts/default.vue` - 布局文件
- TailwindCSS 动画类

**Acceptance Criteria**:
- [ ] `useToast()` composable 可在任意组件使用
- [ ] 支持 `toast.success('消息')`, `toast.error('消息')` 等方法
- [ ] Toast 自动3秒后消失
- [ ] 支持多个 Toast 堆叠显示
- [ ] 手动验证各类型显示正确

**Commit**: YES
- Message: `feat(ui): add global toast notification system`
- Files: `components/ui/Toast.vue`, `composables/useToast.ts`, `layouts/default.vue`

---

### 3.2 创建通用UI组件库

**What to do**:
- 创建 `components/ui/Button.vue` - 通用按钮
- 创建 `components/ui/Input.vue` - 通用输入框
- 创建 `components/ui/Modal.vue` - 通用模态框
- 创建 `components/ui/Card.vue` - 通用卡片
- 创建 `components/ui/Badge.vue` - 标签徽章

**Must NOT do**:
- 不在此任务重构现有组件（单独任务）

**Parallelizable**: YES (与其他Phase 3任务并行)

**References**:
- 现有模块中重复的 UI 模式
- TailwindCSS 组件模式

**Acceptance Criteria**:
- [ ] 5个基础组件创建完成
- [ ] 支持常用 props（variant, size, disabled 等）
- [ ] 类型定义完整
- [ ] 每个组件有基础使用示例注释

**Commit**: YES
- Message: `feat(ui): add base UI component library`
- Files: `components/ui/*.vue`

---

### 3.3 创建布局 Footer 组件

**What to do**:
- 创建 `components/layout/Footer.vue`
- 在 `layouts/default.vue` 中引入

**Parallelizable**: YES

**References**:
- `app/layouts/default.vue`

**Acceptance Criteria**:
- [ ] Footer 显示版权信息和版本号
- [ ] 响应式布局
- [ ] 与整体设计风格一致

**Commit**: YES
- Message: `feat(ui): add footer component`
- Files: `components/layout/Footer.vue`, `layouts/default.vue`

---

## Phase 4: 财务模块补全 (P1)

### 4.1 分类管理界面

**What to do**:
- 创建 `components/finance/CategoryManager.vue`
- 支持分类的增删改
- 分类有名称、类型(income/expense)、颜色
- 在财务页面添加入口按钮

**Must NOT do**:
- 不改变现有 Category 模型

**Parallelizable**: YES (与4.2、4.3并行)

**References**:
- `app/server/models/Category.ts` - 分类模型
- `app/pages/finance/index.vue` - 财务主页面
- `app/components/finance/TransactionModal.vue` - 现有分类选择逻辑

**Acceptance Criteria**:
- [ ] 可创建新分类（名称、类型、颜色选择）
- [ ] 可编辑现有分类
- [ ] 可删除分类（检查是否有关联交易）
- [ ] 分类列表实时更新到交易Modal
- [ ] 手动验证CRUD流程

**Commit**: YES
- Message: `feat(finance): add category management UI`
- Files: `components/finance/CategoryManager.vue`, `pages/finance/index.vue`, `server/api/finance/categories/*`

---

### 4.2 账户管理界面

**What to do**:
- 创建 `components/finance/AccountManager.vue`
- 支持账户的增删改
- 在财务页面添加入口
- 替换 TransactionModal 中的硬编码账户列表

**Parallelizable**: YES (与4.1、4.3并行)

**References**:
- `app/server/models/Account.ts` - 账户模型
- `app/server/api/finance/accounts/*` - 现有API
- `app/components/finance/TransactionModal.vue` - 需要动态加载账户

**Acceptance Criteria**:
- [ ] 可创建新账户（名称、类型、初始余额）
- [ ] 可编辑现有账户
- [ ] 可删除账户
- [ ] TransactionModal 动态加载账户列表
- [ ] 手动验证

**Commit**: YES
- Message: `feat(finance): add account management UI`
- Files: `components/finance/AccountManager.vue`, `pages/finance/index.vue`, `components/finance/TransactionModal.vue`

---

### 4.3 交易标签输入

**What to do**:
- 在 TransactionModal 添加标签输入组件
- 支持多标签输入（逗号分隔或回车）
- 标签显示为徽章样式

**Parallelizable**: YES (与4.1、4.2并行)

**References**:
- `app/server/models/Transaction.ts` - tags 字段已存在
- `app/components/finance/TransactionModal.vue` - 需要添加标签输入

**Acceptance Criteria**:
- [ ] 可输入多个标签
- [ ] 标签以徽章形式显示
- [ ] 可点击删除单个标签
- [ ] 保存时标签正确存储
- [ ] 手动验证

**Commit**: YES
- Message: `feat(finance): add tags input to transaction modal`
- Files: `components/finance/TransactionModal.vue`

---

### 4.4 日期范围筛选

**What to do**:
- 添加自定义日期范围选择器
- 支持开始日期和结束日期
- 替换或增强现有的月份切换器

**Parallelizable**: NO (依赖4.1-4.3完成)

**References**:
- `app/pages/finance/index.vue` - 现有月份切换逻辑

**Acceptance Criteria**:
- [ ] 可选择任意开始/结束日期
- [ ] 筛选结果正确
- [ ] 图表数据相应更新
- [ ] 手动验证

**Commit**: YES
- Message: `feat(finance): add date range picker`
- Files: `pages/finance/index.vue`

---

## Phase 5: 笔记模块补全 (P1)

### 5.1 Markdown 工具栏

**What to do**:
- 创建 `components/notes/MarkdownToolbar.vue`
- 支持常用格式：粗体、斜体、标题、列表、链接、代码
- 点击按钮插入对应语法到光标位置

**Parallelizable**: YES (与5.2、5.3并行)

**References**:
- `app/pages/notes/index.vue` - 编辑器textarea

**Acceptance Criteria**:
- [ ] 工具栏包含6+常用按钮
- [ ] 点击按钮正确插入Markdown语法
- [ ] 支持选中文本包裹语法
- [ ] 手动验证

**Commit**: YES
- Message: `feat(notes): add markdown toolbar`
- Files: `components/notes/MarkdownToolbar.vue`, `pages/notes/index.vue`

---

### 5.2 标签展示和筛选

**What to do**:
- 在笔记列表中显示标签徽章
- 添加标签筛选下拉框
- 编辑Modal中显示已有标签

**Parallelizable**: YES (与5.1、5.3并行)

**References**:
- `app/pages/notes/index.vue` - 笔记列表和编辑逻辑
- `app/server/models/Note.ts` - tags 字段

**Acceptance Criteria**:
- [ ] 笔记列表显示标签徽章
- [ ] 可按标签筛选笔记
- [ ] 编辑时可查看/修改标签
- [ ] 手动验证

**Commit**: YES
- Message: `feat(notes): add tag display and filtering`
- Files: `pages/notes/index.vue`

---

### 5.3 Markdown 导出

**What to do**:
- 添加单篇笔记导出为 .md 文件
- 添加批量导出为 .zip 包含多个 .md 文件

**Parallelizable**: YES (与5.1、5.2并行)

**References**:
- `app/pages/notes/index.vue` - 现有JSON导出逻辑

**Acceptance Criteria**:
- [ ] 单篇笔记可导出为 .md
- [ ] 文件名使用笔记标题
- [ ] 批量导出生成 .zip
- [ ] 手动验证下载功能

**Commit**: YES
- Message: `feat(notes): add markdown export`
- Files: `pages/notes/index.vue`

---

## Phase 6: 待办模块补全 (P1)

### 6.1 任务提醒通知

**What to do**:
- 页面加载时检查今日/逾期任务
- 使用全局 Toast 显示提醒
- 可选：浏览器 Notification API

**Parallelizable**: YES (与6.2、6.3并行)

**References**:
- `app/pages/todos/index.vue` - 待办主页面
- `composables/useToast.ts` - Toast系统(Phase 3.1)

**Acceptance Criteria**:
- [ ] 页面加载时显示今日任务数量提醒
- [ ] 有逾期任务时显示警告
- [ ] 使用 Toast 组件
- [ ] 手动验证

**Commit**: YES
- Message: `feat(todos): add task reminder notifications`
- Files: `pages/todos/index.vue`

---

### 6.2 任务排序控制

**What to do**:
- 添加排序下拉框（按日期、优先级、状态）
- 前端排序或API参数传递

**Parallelizable**: YES (与6.1、6.3并行)

**References**:
- `app/pages/todos/index.vue`
- `app/server/api/todos/index.get.ts`

**Acceptance Criteria**:
- [ ] UI排序下拉框
- [ ] 支持3+种排序方式
- [ ] 排序结果正确
- [ ] 手动验证

**Commit**: YES
- Message: `feat(todos): add task sorting controls`
- Files: `pages/todos/index.vue`, `server/api/todos/index.get.ts`

---

### 6.3 批量操作

**What to do**:
- 添加多选复选框
- 添加批量操作工具栏（批量完成、批量删除）
- 选中状态管理

**Parallelizable**: YES (与6.1、6.2并行)

**References**:
- `app/pages/todos/index.vue`

**Acceptance Criteria**:
- [ ] 可多选任务
- [ ] 批量标记完成
- [ ] 批量删除（带确认）
- [ ] 手动验证

**Commit**: YES
- Message: `feat(todos): add batch operations`
- Files: `pages/todos/index.vue`, `server/api/todos/batch.post.ts`

---

### 6.4 任务统计展示

**What to do**:
- 在页面顶部显示统计卡片
- 完成率、总任务数、逾期数

**Parallelizable**: NO (依赖6.1-6.3)

**References**:
- `app/server/api/admin/stats.get.ts` - 统计逻辑参考

**Acceptance Criteria**:
- [ ] 显示完成率百分比
- [ ] 显示总/完成/待办/逾期数量
- [ ] 数据实时更新
- [ ] 手动验证

**Commit**: YES
- Message: `feat(todos): add task statistics display`
- Files: `pages/todos/index.vue`

---

## Phase 7: 书签模块补全 (P1)

### 7.1 书签导入/导出

**What to do**:
- 导出为 JSON 格式
- 导入 JSON 格式（带验证）
- 可选：支持 HTML 书签格式

**Parallelizable**: YES

**References**:
- `app/pages/bookmarks/index.vue`
- 其他模块的导出实现

**Acceptance Criteria**:
- [ ] 可导出所有书签为 JSON
- [ ] 可导入 JSON 文件
- [ ] 导入时验证数据格式
- [ ] 显示导入结果（成功/失败数）
- [ ] 手动验证

**Commit**: YES
- Message: `feat(bookmarks): add import/export functionality`
- Files: `pages/bookmarks/index.vue`, `server/api/bookmarks/import.post.ts`

---

## Phase 8: 文本片段补全 (P2)

### 8.1 集成全局 Toast

**What to do**:
- 替换本地复制反馈为全局 Toast
- 统一用户体验

**Parallelizable**: YES

**References**:
- `app/pages/snippets/index.vue`
- `composables/useToast.ts`

**Acceptance Criteria**:
- [ ] 复制成功使用 Toast 提示
- [ ] 移除本地按钮状态变化
- [ ] 手动验证

**Commit**: YES
- Message: `refactor(snippets): use global toast for copy feedback`
- Files: `pages/snippets/index.vue`

---

## Phase 9: 管理后台补全 (P1)

### 9.1 系统配置模块

**What to do**:
- 创建 `server/models/SystemConfig.ts` 模型
- 创建配置 CRUD API
- 创建配置管理 UI Tab
- 支持配置项：站点名称、注册开关、维护模式等

**Parallelizable**: YES (与9.2、9.3并行)

**References**:
- `app/pages/admin/index.vue`
- `app/server/models/*.ts` - 模型参考

**Acceptance Criteria**:
- [ ] SystemConfig 模型创建
- [ ] GET/PUT API 实现
- [ ] 管理页面新增"设置"Tab
- [ ] 可编辑和保存配置
- [ ] 手动验证

**Commit**: YES
- Message: `feat(admin): add system configuration management`
- Files: `server/models/SystemConfig.ts`, `server/api/admin/config/*`, `pages/admin/index.vue`

---

### 9.2 操作日志系统

**What to do**:
- 创建 `server/models/AuditLog.ts` 模型
- 关键操作时记录日志（用户管理、配置变更等）
- 创建日志查看 API 和 UI

**Parallelizable**: YES (与9.1、9.3并行)

**References**:
- 现有 Admin API
- 日志应包含：操作者、操作类型、目标、时间、详情

**Acceptance Criteria**:
- [ ] AuditLog 模型创建
- [ ] 用户禁用/启用操作记录日志
- [ ] 配置变更记录日志
- [ ] 日志列表 API 和 UI
- [ ] 支持分页和筛选
- [ ] 手动验证

**Commit**: YES
- Message: `feat(admin): add audit logging system`
- Files: `server/models/AuditLog.ts`, `server/api/admin/logs/*`, `pages/admin/index.vue`

---

### 9.3 数据库备份导出

**What to do**:
- 创建备份导出 API（导出为 JSON）
- 支持选择导出模块
- 管理 UI 添加备份按钮

**Parallelizable**: YES (与9.1、9.2并行)

**References**:
- 各模块的数据模型
- 需要导出：用户(脱敏)、交易、笔记、待办、书签、片段

**Acceptance Criteria**:
- [ ] 备份 API 实现
- [ ] 可选择要导出的模块
- [ ] 生成带时间戳的 JSON 文件
- [ ] 敏感数据脱敏（密码hash等）
- [ ] 手动验证

**Commit**: YES
- Message: `feat(admin): add database backup export`
- Files: `server/api/admin/backup.get.ts`, `pages/admin/index.vue`

---

## Phase 10: Composables 架构 (P2)

### 10.1 创建模块 Composables

**What to do**:
- 创建 `composables/useNotes.ts`
- 创建 `composables/useFinance.ts`
- 创建 `composables/useTodos.ts`
- 创建 `composables/useBookmarks.ts`
- 创建 `composables/useSnippets.ts`
- 提取各页面中的数据获取和状态管理逻辑

**Must NOT do**:
- 不破坏现有功能
- 逐步迁移，不一次性重构

**Parallelizable**: 各 composable 可并行

**References**:
- 各模块 `pages/*/index.vue` 中的逻辑

**Acceptance Criteria**:
- [ ] 5个 composables 创建
- [ ] 包含 CRUD 操作封装
- [ ] 包含状态管理
- [ ] 页面使用 composables 简化代码
- [ ] 功能不变，手动验证

**Commit**: YES (每个composable单独commit)
- Message: `refactor: extract [module] logic to composable`

---

## Phase 11: 测试覆盖 (P1)

### 11.1 测试基础设施完善

**What to do**:
- 确保 vitest 配置正确
- 添加测试辅助工具
- 配置覆盖率报告

**Parallelizable**: NO (测试基础)

**References**:
- `app/vitest.config.ts`
- `app/package.json`

**Acceptance Criteria**:
- [ ] `npm run test` 正常运行
- [ ] `npm run test:coverage` 生成报告
- [ ] 覆盖率报告输出到 `coverage/` 目录

**Commit**: YES
- Message: `chore: enhance test infrastructure`

---

### 11.2 服务端工具函数测试

**What to do**:
- 测试 `server/utils/auth.ts`
- 测试服务端加密工具（如果添加了新的）

**Parallelizable**: YES (与其他测试并行)

**References**:
- `app/server/utils/*.ts`
- `app/tests/crypto.test.ts` - 测试模式参考

**Acceptance Criteria**:
- [ ] auth.ts 测试覆盖 requireAuth 和 requireAdmin
- [ ] 新增 crypto 工具测试
- [ ] 覆盖率100%

**Commit**: YES
- Message: `test: add server utils tests`

---

### 11.3 API 集成测试

**What to do**:
- 为每个模块创建 API 测试文件
- 测试 CRUD 操作
- 测试权限验证
- 测试错误处理

**Parallelizable**: 各模块测试可并行

**References**:
- `app/server/api/**/*.ts`
- Nuxt 测试文档

**Acceptance Criteria**:
- [ ] 每个模块 API 测试文件
- [ ] 测试正常流程和边界情况
- [ ] 测试未授权访问
- [ ] 覆盖率60%+

**Commit**: YES (每个模块单独commit)
- Message: `test: add [module] API integration tests`

---

### 11.4 E2E 测试关键流程

**What to do**:
- 安装 Playwright
- 测试用户注册/登录流程
- 测试密码保险箱核心流程
- 测试财务记录核心流程

**Parallelizable**: NO (依赖其他测试完成)

**References**:
- Playwright + Nuxt 集成文档

**Acceptance Criteria**:
- [ ] Playwright 安装配置
- [ ] 3个关键流程 E2E 测试
- [ ] CI 可运行

**Commit**: YES
- Message: `test: add E2E tests for critical flows`

---

## Phase 12: 性能优化 (P2)

### 12.1 图片优化

**What to do**:
- 安装 `@nuxt/image`
- 配置图片优化
- 更新使用图片的组件

**Parallelizable**: YES

**References**:
- Nuxt Image 文档
- `app/nuxt.config.ts`

**Acceptance Criteria**:
- [ ] @nuxt/image 安装配置
- [ ] 书签模块图片使用优化组件
- [ ] 构建时无错误

**Commit**: YES
- Message: `perf: add image optimization with @nuxt/image`

---

### 12.2 缓存策略

**What to do**:
- 配置 Nitro routeRules 缓存
- 静态资源缓存
- API 响应适当缓存

**Parallelizable**: YES

**References**:
- `app/nuxt.config.ts`
- Nitro 缓存文档

**Acceptance Criteria**:
- [ ] 静态资源 CDN 缓存头
- [ ] 适当的 API 缓存规则
- [ ] 不影响实时数据

**Commit**: YES
- Message: `perf: add caching strategy`

---

## 验收标准汇总

### 安全问题 (必须全部通过)
- [ ] 恢复码使用 crypto.randomBytes 生成
- [ ] Admin 页面有中间件保护
- [ ] Web Crypto 不可用时有明确提示

### 功能完整性
- [ ] 财务模块分类/账户管理可用
- [ ] 笔记模块Markdown工具栏可用
- [ ] 待办模块提醒/排序/批量操作可用
- [ ] 书签模块导入导出可用
- [ ] 管理后台配置/日志/备份可用

### 测试覆盖
- [ ] 整体覆盖率 80%+
- [ ] 加密模块 100%
- [ ] E2E 测试关键流程

### 代码质量
- [ ] ESLint 无错误
- [ ] TypeScript 无类型错误
- [ ] Composables 提取完成

---

## 执行顺序建议

1. **Week 1**: Phase 1 (安全) + Phase 2 (工具链) + Phase 3 (UI组件)
2. **Week 2**: Phase 4-7 (功能补全)
3. **Week 3**: Phase 8-10 (片段+后台+Composables)
4. **Week 4**: Phase 11-12 (测试+性能)

**预计工期**: 3-4周
**优先级**: P0 > P1 > P2
