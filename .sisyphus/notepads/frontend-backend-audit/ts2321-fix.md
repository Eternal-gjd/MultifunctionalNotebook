## TS2321 FIX: Nuxt $fetch Type Recursion (2026-01-25)

**File**: `app/pages/notes/index.vue` (line 635)

**Error**:
```
error TS2321: Excessive stack depth comparing types
```

**Root Cause**:
- Direct `$fetch('/api/notes', ...)` call with string literal route
- Nuxt's type system recursively checks all API routes against literal string
- With 40+ API endpoints, TypeScript hits recursion limit

**Fix Applied**:
```typescript
// Before (causes TS2321):
const data = (await $fetch('/api/notes', { query: {...} })) as { notes: NoteItem[] }

// After (fixes recursion):
const url: string = '/api/notes'
const data = (await ($fetch as any)(url, { query: {...} })) as { notes: NoteItem[] }
```

**Why This Works**:
1. `const url: string` widens type from literal to generic string
2. `($fetch as any)` bypasses Nuxt route-type checking
3. Manual cast provides type safety at assignment

**Pattern For All Pages**:
```typescript
// Safe pattern for $fetch calls with literal URLs
const url: string = '/api/your-endpoint'
const result = (await ($fetch as any)(url, { ...options })) as ExpectedType
```

**Verification**:
```bash
cd app && npx vue-tsc -p tsconfig.json --noEmit
# Before: TS2321 on notes/index.vue:635
# After: No TS2321 for notes/index.vue (passes)
```

**Key Insight**:
- Nuxt auto-typed $fetch breaks with many routes
- Type widening + any cast is pragmatic escape hatch
- Runtime behavior unchanged
