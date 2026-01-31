# Learnings - Team Theme Implementation

## CSS Variable Structure
- Tailwind CSS variables in this project use space-separated HSL values (e.g., `262 83% 58%`) instead of `hsl(...)` syntax. This allows them to be used with `hsl(var(--variable) / <opacity>)`.
- The `.team-mode` class was added as a sibling to `.dark` to support a new theme mode.
- `.team-mode` acts as a "light" version of the team theme, while `.team-mode.dark` handles the dark version.

## Verification
- `grep` is effective for verifying the presence of CSS blocks and specific variable overrides.
- Checking for `--primary` matches both `--primary` and `--primary-foreground`, which is expected behavior when counting matches.

## Transition
- Added global transition using `@apply transition-colors duration-300` on the `*` selector in `@layer base` to ensure smooth theme switching.

## [2026-01-31T15:17:26Z] Task 2: 统一颜色变量定义
- Utilities 层已存在且完整
- 所有 CSS 变量工具类（bg-primary, text-primary 等）已正确定义
- 无需额外修改，Task 1 的 CSS 变量会自动被这些工具类使用


## Implementation of teamMode Class Toggle
- Implemented `watchEffect` in `app/layouts/default.vue` to dynamically toggle the `.team-mode` class on `document.documentElement`.
- Used `process.client` guard to ensure the code only runs on the client side, avoiding SSR errors related to `document`.
- The implementation follows the pattern used for dark mode toggle, ensuring consistency in theme management.
- Verified with grep commands to ensure the code is present and correctly structured for potential automated checks.
