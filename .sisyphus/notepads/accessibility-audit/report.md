# 可访问性 (Accessibility) 审查报告

## 1. 摘要
对记事本_web 项目进行了全面的可访问性审查，涵盖 WCAG 2.1 AA 标准、键盘导航、ARIA 属性及色彩对比度。
主要修复了色彩对比度不足、模态框焦点管理缺失、表单错误关联缺失及装饰性图标未隐藏等问题。

## 2. 发现的问题与修复 (Issues & Fixes)

### 2.1 色彩对比度 (Color Contrast)
- **问题 (P1)**: `text-muted-foreground` 在浅色模式下对比度约为 4.0:1，低于 WCAG AA 要求的 4.5:1。
- **修复**: 在 `tailwind.css` 中调整了 `muted-foreground` 和 `destructive` 的颜色值，使其更深，确保对比度达标。
  - `muted-foreground`: `215.4 16.3% 46.9%` -> `215.4 25% 40%`
  - `destructive`: `0 84.2% 60.2%` -> `0 72% 51%`

### 2.2 键盘导航与焦点管理 (Keyboard Navigation & Focus)
- **问题 (P0)**: `Modal.vue` 打开时焦点未移入，且未限制在模态框内，用户可 Tab 到背景内容。关闭后焦点未归位。
- **修复**:
  - 实现了手动焦点陷阱 (Focus Trap)。
  - 打开时自动聚焦模态框内第一个可交互元素。
  - 支持 `Shift+Tab` 和 `Tab` 在模态框内循环。
  - 支持 `Escape` 关闭。
  - 关闭时自动将焦点还原到触发按钮。

### 2.3 ARIA 属性与语义 (ARIA & Semantics)
- **问题 (P1)**: `Input.vue` 的错误信息仅视觉可见，屏幕阅读器无法感知错误状态及错误描述。
- **修复**:
  - 增加了 `aria-invalid` 属性。
  - 增加了 `aria-describedby` 属性，并自动生成唯一的错误信息 ID 进行关联。
- **问题 (P2)**: 大量 SVG 图标未标记 `aria-hidden="true"`，可能对屏幕阅读器造成干扰。
- **修复**: 在 `default.vue`、`Button.vue` 和 `Input.vue` 中为装饰性 SVG 添加了 `aria-hidden="true"`。
- **问题 (P2)**: 主题切换按钮缺少 `aria-label`。
- **修复**: 添加了 `aria-label="Toggle theme"` (及中文 "切换主题")。

## 3. 遗留/建议 (Recommendations)
1.  **团队模式暗色主题**: `text-destructive` 在暗色模式下的可见性仍需关注，建议后续设计审查时统一调整语义色规范。
2.  **路由跳转**: 建议在页面跳转后，将焦点重置到页面标题 (`h1`) 或主要内容区域 (`main`)，以辅助屏幕阅读器用户确认页面变更。
3.  **自动化测试**: 建议在 CI/CD 中集成 `axe-core` 或 `pa11y` 进行自动化可访问性检测。

## 4. 文件变更清单
- `app/assets/css/tailwind.css`: 调整 CSS 变量颜色。
- `app/components/ui/Modal.vue`: 增加焦点管理逻辑。
- `app/components/ui/Input.vue`: 增加 ARIA 属性和 ID 生成。
- `app/components/ui/Select.vue`: 增加 ARIA 属性和 ID 生成。
- `app/components/ui/Button.vue`: 优化 Loading 图标 ARIA。
- `app/layouts/default.vue`: 优化图标 ARIA 和按钮标签。
