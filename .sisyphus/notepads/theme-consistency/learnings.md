# Theme Consistency Learnings

## 2026-01-31 - 修复硬编码蓝色主题色

### 修改内容
成功将 10 个文件中的 24 处硬编码蓝色替换为 CSS 变量和语义化类名：

1. **assets/css/tailwind.css** (2处)
   - `.btn-primary`: `bg-blue-600 hover:bg-blue-700` → `bg-primary hover:bg-primary/90`
   - `.input focus:ring`: `focus:ring-blue-500` → `focus:ring-primary`

2. **layouts/auth.vue** (1处)
   - 背景装饰: `bg-blue-200 dark:bg-blue-900/20` → `bg-primary/20 dark:bg-primary/10`

3. **pages/todos/index.vue** (2处)
   - 统计卡片图标背景: `bg-blue-100 dark:bg-blue-900/30` → `bg-primary/10 dark:bg-primary/20`
   - 图标颜色: `text-blue-600` → `text-primary`

4. **pages/finance/index.vue** (2处)
   - 结余卡片图标背景: `bg-blue-100 text-blue-600` → `bg-primary/10 text-primary`
   - 结余金额正数颜色: `text-blue-600` → `text-primary`

5. **components/ui/Badge.vue** (1处)
   - info 变体: `bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300` → `bg-primary/10 text-primary dark:bg-primary/20 dark:text-primary`

6. **pages/team/index.vue** (1处)
   - 低优先级标签: `bg-blue-100 text-blue-700` → `bg-primary/10 text-primary`

7. **components/ui/ToastContainer.vue** (1处)
   - info toast 背景: `bg-blue-600 dark:bg-blue-700` → `bg-primary dark:bg-primary`

8. **pages/passwords/index.vue** (6处)
   - 加载动画边框、图标背景、文本颜色等全部改用 primary 变量

9. **pages/dashboard/index.vue** (2处)
   - 笔记卡片图标背景、图标颜色

10. **pages/admin/index.vue** (6处)
    - 加载动画、标签边框、统计卡片图标、开关按钮、操作日志标签等

### 验证结果
- ✅ 所有硬编码 `bg-blue-*`、`text-blue-*` 已清除（0 处残留）
- ✅ CSS 变量系统完整支持主题切换
- ✅ 主色调统一使用 `--primary` 变量

### 最佳实践
1. **优先使用语义化类名**: `bg-primary` 而非 `bg-blue-600`
2. **透明度使用斜杠语法**: `bg-primary/10` 表示 10% 透明度
3. **暗色模式单独处理**: `dark:bg-primary/20` 确保两种模式下都美观
4. **保持 red/green/yellow 不变**: destructive、success、warning 等状态色不要改为 primary

### 影响范围
- 普通模式和团队模式均受益于主题一致性
- 所有 UI 组件现在都遵循统一的主题系统
- 便于未来切换到紫色或其他品牌色
