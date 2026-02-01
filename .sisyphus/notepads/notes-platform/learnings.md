
## Finance Module Enhancements (Phase 0.5)
- **Dynamic Data Sources**: Refactored `TransactionModal` to consume dynamic Categories and Accounts from APIs instead of hardcoded lists.
- **Filtering Logic**: Extended `stats` API to support custom `startDate` and `endDate` alongside the existing `year`/`month` logic, enabling flexible date range reporting.
- **UI Interaction**: Implemented custom dropdowns for Category/Account selection to support rich content (color badges) which standard `datalist` cannot provide.
- **Tags Implementation**: Added `tags` array support to Transaction model and UI, enabling multi-tagging and filtering.

## Test Coverage / Vitest Notes
- **Nuxt alias + non-ASCII paths**: Vite alias values should use `fileURLToPath(new URL('./', import.meta.url))` (not `.pathname`) to avoid percent-encoded paths breaking resolution under directories like `/Users/工作2/...`.
- **Nitro route modules in unit tests**: Server handlers rely on auto-imported globals (`defineEventHandler`, `readBody`, `getQuery`, `getRouterParam`, `createError`, `setResponseHeaders`). Provide lightweight stubs in `tests/utils/testHelpers.ts` and import handlers dynamically.
- **Coverage tooling**: Vitest v8 coverage requires `@vitest/coverage-v8` (otherwise `vitest run --coverage` errors).

## Chart.js Customization
- **Tooltip Customization**: To display extra data in Chart.js tooltips (like transaction count), extend the props to include the extra field, then use `options.plugins.tooltip.callbacks.label` to format the string. Access the original data object using `props.data[context.dataIndex]`.

## UI Design Patterns
- **Glassmorphism Auth Pages**:
  - Used `fixed inset-0` with `bg-gradient-to-br` to override layout background without modifying layout file.
  - Card style: `backdrop-blur-xl bg-white/10 border border-white/20 shadow-2xl`.
  - Inputs: `bg-white/10 border-white/10 focus:bg-white/20`.
  - Used `ClientOnly` for theme toggles to avoid hydration mismatch.
