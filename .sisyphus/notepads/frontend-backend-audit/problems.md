## 2026-01-25: Implementation Plan Notes (Quality to "Perfect")

### Known Breakages / Gaps
- Lint fails due to Prettier formatting issues in `app/components/finance/AccountManager.vue`.
- `vue-tsc` currently fails on a known set of files (useAdmin route typing recursion, NuxtImg event typing, Passwords response typing, Auth provider typing mismatch, test $fetch mock typing, crypto ArrayBufferLike typing).
- UX uses native `alert()`/`confirm()` in multiple pages/components; needs unified toast-based notifications + an app-styled confirm dialog.
- Dashboard (`app/pages/dashboard/index.vue`) shows placeholder stats/activity and must fetch real backend endpoints (at least `/api/finance/stats`, and `/api/admin/stats` for admins).
- Production build/prerender logs `AUTH_NO_ORIGIN`; Docker build stage runs `npm run build` without origin env vars, and `/` is configured for prerender.

### Constraints To Preserve
- Keep `auth.baseURL: '/api/auth'` and `auth.originEnvKey: ''` in `app/nuxt.config.ts` (avoid `/session` recursion).
- Use the existing toast system (`app/composables/useToast.ts`, `app/components/ui/ToastContainer.vue`) instead of native dialogs.
