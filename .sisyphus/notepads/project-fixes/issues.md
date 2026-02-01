## Fixed: SVG Syntax Error in Default Layout
- **Issue**: `layouts/default.vue` had a nested/duplicate unclosed `<svg>` tag causing build failure (`Element is missing end tag`).
- **Fix**: Removed the duplicate unclosed svg tag block (lines 184-196).

## Fixed: useConfirm API Mismatch
- **Issue**: `pages/teams/index.vue` was calling `confirm.show(...)` which does not exist on the `useConfirm` composable (it exposes `confirm(...)` directly).
- **Fix**: Updated usage to `confirm.confirm(...)` to match the API in `composables/useConfirm.ts`.
