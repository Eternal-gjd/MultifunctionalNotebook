# 全局一致性审查报告

## 1. 摘要
项目目前处于从硬编码样式（Hardcoded Styles）向语义化设计系统（Semantic Design System）过渡的混合状态。虽然定义了完整的 CSS 变量系统（Shadcn/ui 风格），但大量组件和页面仍在使用硬编码的 Tailwind 颜色类（如 `gray-500`, `white`, `dark-800`）。这导致了以下主要问题：
- **暗色模式不一致**：部分区域使用 CSS 变量定义的深色背景，另一部分使用 `dark-800`，导致界面黑度不统一。
- **主题切换失效**：已实现的 `.team-mode`（紫色主题）无法影响硬编码了颜色值的组件。
- **维护困难**：修改主色调或圆角需要全局搜索替换，而非仅修改 CSS 变量。

## 2. 问题清单 (按优先级排序)

### 🚨 P0: 严重阻碍一致性 (系统级断裂)
1.  **颜色系统分裂**:
    -   **定义**: `tailwind.css` 定义了语义变量 (`--background`, `--card`, `--primary`)，但 `tailwind.config.ts` 定义了硬编码调色板 (`primary-500`, `dark-800`).
    -   **现象**:
        -   `bg-card` (基于 HSL 变量) vs `bg-white dark:bg-dark-800` (硬编码)。
        -   `text-muted-foreground` (语义) vs `text-gray-500` (硬编码)。
    -   **后果**: 无法统一调整主题；Team Mode 下的紫色主题对硬编码组件无效。

2.  **暗色模式背景冲突**:
    -   CSS 变量 `--background` 在暗色模式下为 `222.2 84% 4.9%` (深蓝黑, ~#020817)。
    -   `tailwind.config.ts` 定义的 `dark-900` 为 `#0f172a` (Slate 900)。
    -   **结果**: 页面背景和卡片背景在不同组件中深浅不一，视觉割裂严重。

3.  **核心表单未使用 UI 组件**:
    -   `Login.vue` 和 `TransactionModal.vue` 直接使用了原生 `<input>` 标签并复制了 Tailwind 类名 (`class="input ..."`)，而未使用封装好的 `<UiInput>` 组件。
    -   **后果**: 当需要修改 Input 的 Focus 样式或 Error 状态样式时，需要修改多处代码。

### 🔸 P1: 视觉与交互不一致 (体验级瑕疵)
4.  **间距系统混乱**:
    -   `Card.vue` 使用了非标准的 `p-5` (20px)，脱离了 Tailwind 的 4px 网格系统 (应为 `p-4` 或 `p-6`)。
    -   组件间距缺乏统一规律，部分使用 `space-y-4`，部分使用 margin。

5.  **组件复用率低**:
    -   `TransactionList.vue` 手写了卡片样式 (`rounded-lg bg-card border`)，而未使用封装好的 `Card` 组件。这导致当 `Card` 组件样式更新时，交易列表样式不会同步。

6.  **交互状态不统一**:
    -   按钮的 Hover 状态处理不一：
        -   `Button.vue`: `hover:opacity-90` (primary) 或 `hover:bg-gray-200` (secondary)。
        -   `TransactionList.vue`: `hover:border-primary/20 hover:shadow-sm`。

### 🔹 P2: 代码与文案规范 (维护级问题)
7.  **硬编码颜色值**:
    -   存在大量 `bg-gray-100`, `border-gray-200` 等硬编码，应替换为 `bg-muted`, `border-border`。
    -   `TransactionList` 中硬编码了 `text-emerald-600` 和 `text-red-600`，建议使用语义化的 `text-success` 和 `text-destructive` (需在 CSS 变量中补充)。

8.  **Button 组件样式冗余**:
    -   `tailwind.css` 中定义了 `.btn` 类，但 `Button.vue` 又在 computed 属性中重新拼接了一遍 Tailwind 类名。两套逻辑并存，容易造成混淆。

9.  **中英文案混杂**:
    -   UI 主要为中文，但 `ConfirmDialog.vue` 中 Cancel 按钮默认值为英文 'Cancel'。若调用方未传参，可能出现语言不一致。

10. **表单验证体验不统一**:
    -   `Login.vue` 使用顶部 Alert 显示错误。
    -   `TransactionModal.vue` 使用 Toast 显示错误。
    -   `Input.vue` 支持字段级错误提示（下方红字），但由于未被使用，导致项目中缺乏字段级验证反馈。

## 3. 改进方案与行动计划

### 第一阶段：基础设施统一 (P0)
1.  **统一颜色源**: 强制所有组件优先使用 CSS 变量 (Semantic Classes)。
    -   `bg-white` -> `bg-card` 或 `bg-background`
    -   `text-gray-xxx` -> `text-muted-foreground`
    -   `border-gray-xxx` -> `border-border`
2.  **修正 Tailwind 配置**: 确保 `tailwind.config.ts` 中的扩展颜色直接引用 CSS 变量，而非 Hex 值。
    ```ts
    // 示例修改
    colors: {
      border: "hsl(var(--border))",
      input: "hsl(var(--input))",
      primary: {
        DEFAULT: "hsl(var(--primary))",
        foreground: "hsl(var(--primary-foreground))",
      },
      // ...
    }
    ```
3.  **替换原生 Input**: 重构 Login 和 TransactionModal，使用 `<UiInput>` 组件。

### 第二阶段：组件标准化 (P1)
1.  **重构基础组件**:
    -   `Card.vue`: 移除 `p-5`，改用标准 padding；移除硬编码颜色，完全使用语义类。
    -   `Button.vue`: 清理重复定义，对齐设计系统的交互态。
2.  **推广组件使用**:
    -   重构 `TransactionList` 等业务组件，使用 `Card`、`Badge` 等基础组件，减少手写样式。

### 第三阶段：视觉微调 (P2)
1.  **补充语义 Token**:
    -   添加 `success`, `warning`, `info` 等状态色的语义变量，替代硬编码的 `emerald`, `amber`, `blue`。
2.  **统一间距**: 审查全局 padding/margin，统一至 4px 网格 (4, 6, 8, 12)。

## 4. 立即执行的建议
建议优先修复 **Card 组件** 和 **Button 组件**，并配置 `tailwind.config.ts` 以映射语义变量。这将立即解决大部分视觉不一致问题，并为 Team Mode 的完美运行打下基础。
