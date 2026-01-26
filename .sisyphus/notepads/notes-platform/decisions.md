# Architectural Decisions - Markdown & Tags

- **Component Structure**: Separated `MarkdownToolbar` into `components/notes/` to keep `index.vue` clean and allow potential reuse.
- **Tag Filtering**: Implemented client-side filtering via `computed` properties (`uniqueTags`, `filteredNotes`). This avoids backend changes while allowing immediate filtering of loaded notes.
- **Export Strategy**: 
  - **Single Note**: Direct Blob download.
  - **Bulk Export**: Iterative triggered downloads with delay instead of client-side zipping, to minimize dependencies (no JSZip) as a first iteration.
- **Layout**: Converted Editor view to `flex-col` with `flex-1` textarea to properly stack the new toolbar while maintaining responsive height.

## Testing Infrastructure Decisions
- **Vitest path aliases**: Use decoded filesystem paths via `fileURLToPath(...)` for `~`/`@` aliases to ensure cross-platform correctness.
- **Runtime-only module stubs**: Add a test-only `#auth` stub (`app/tests/utils/authStub.ts`) and alias it in `app/vitest.config.ts` so that unit tests can mock `getServerSession` without relying on Nuxt runtime wiring.
- **Coverage scope**: Restrict coverage collection to `utils`, `server/utils`, key `server/api/*` modules, and `composables` to keep the metric aligned with the tested surfaces.

## [2026-01-25] Implemented Multi-currency Support
- **Decision**: Added currency selector and icon picker to AccountManager, enabling multi-currency support (CNY, USD, EUR, JPY, HKD).
- **Rationale**: Explicit user request to add currency dropdown overrides the initial "MUST NOT implement multi-currency" constraint in the plan.
- **Impact**: Account schema now includes `currency` and `icon` fields. Frontend displays dynamic currency symbols.
