# Frontend-Backend Integration Audit - Decisions

**Date**: 2026-01-25  
**Project**: 多功能记事平台 (Multi-function Notes Platform)

---

## DECISION SUMMARY

### API Documentation Strategy

**Decision**: Use **TypeScript-First Documentation** instead of generating OpenAPI/Swagger specs.

**Rationale**:
1. **Nuxt 3 full-stack architecture** makes separate API docs less valuable
   - Frontend and backend in same codebase
   - Types naturally shared via TypeScript
   - No external API consumers (not a public API)

2. **Current tooling provides sufficient documentation**:
   - Composables export typed interfaces (source of truth)
   - Tests document request/response shapes
   - `COMPOSABLES_SUMMARY.md` provides usage examples
   - Nuxt DevTools shows API routes

3. **Adding OpenAPI would be redundant**:
   - Would duplicate TypeScript interfaces
   - Requires maintenance overhead
   - Not aligned with Nuxt's philosophy

**What This Means**:
- ✅ Keep using TypeScript interfaces as API contract
- ✅ Maintain composables as documentation layer
- ✅ Continue comprehensive test coverage
- ❌ Don't introduce OpenAPI/Swagger generation
- ❌ Don't create Postman collections

---

## INTEGRATION PATTERNS TO MAINTAIN

### 1. Type Safety Pattern
**Decision**: Continue using shared TypeScript interfaces between frontend composables and backend models.

**Implementation**:
```typescript
// Backend Model (source of truth)
server/models/Note.ts:
  export interface INote extends Document { ... }

// Frontend Type (API response shape)
composables/useNotes.ts:
  export interface Note { ... }

// Transformation in API handler
server/api/notes/index.get.ts:
  notes.map(n => ({ id: n._id.toString(), ... }))
```

**Guidelines**:
- Backend models define database structure
- Frontend interfaces define API response shape
- API handlers perform transformation
- Never expose internal fields (e.g., `userId`, `_id` as ObjectId)

---

### 2. Authentication Pattern
**Decision**: Continue using `requireAuth()` middleware for all protected endpoints.

**Standard Implementation**:
```typescript
export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  // user.id is guaranteed - use for data isolation
})
```

**Exception**: Public endpoints (`/api/auth/*` routes)

**Benefits**:
- Consistent auth checking
- Automatic 401 responses
- Type-safe user object
- Session-based isolation

---

### 3. Error Handling Pattern
**Decision**: Maintain two-tier error handling (server + client).

**Server-side**:
```typescript
throw createError({
  statusCode: 404,
  statusMessage: 'Resource not found'
})
```

**Client-side** (composables):
```typescript
try {
  const data = await $fetch('/api/endpoint')
} catch (e: any) {
  error.value = e.message || '默认错误消息'
  throw e  // Re-throw for component handling
}
```

**Why**:
- Server provides structured errors
- Composables add user-friendly Chinese messages
- Components can catch for UI feedback

---

### 4. Composable Structure Pattern
**Decision**: All data-fetching composables follow this structure:

```typescript
export function useModule() {
  // State
  const data = ref<Type[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)
  
  // Functions
  const fetchData = async (params?) => { ... }
  const createItem = async (data) => { ... }
  const updateItem = async (id, data) => { ... }
  const deleteItem = async (id) => { ... }
  
  // Computed
  const derivedData = computed(() => { ... })
  
  return { data, loading, error, fetchData, ... }
}
```

**Non-negotiable elements**:
- Export TypeScript interfaces
- Reactive state (ref)
- Error handling (try/catch)
- Loading states
- Return all public API

---

### 5. API Endpoint Naming Convention
**Decision**: Follow RESTful + Nuxt file-based routing conventions.

**Pattern**:
```
GET    /api/<module>              → index.get.ts
POST   /api/<module>              → index.post.ts
GET    /api/<module>/:id          → [id].get.ts
PUT    /api/<module>/:id          → [id].put.ts
DELETE /api/<module>/:id          → [id].delete.ts
POST   /api/<module>/special      → special.post.ts
```

**Examples**:
- ✅ `/api/notes` → `server/api/notes/index.get.ts`
- ✅ `/api/notes/123` → `server/api/notes/[id].put.ts`
- ✅ `/api/finance/stats` → `server/api/finance/stats.get.ts`

**Avoid**:
- ❌ Non-RESTful verbs in URLs (e.g., `/api/notes/create`)
- ❌ Mixed casing (use kebab-case)

---

### 6. Database Query Pattern
**Decision**: Always filter by `userId` for user data isolation.

**Standard Pattern**:
```typescript
const user = await requireAuth(event)
const filter: Record<string, unknown> = { userId: user.id }

// Add query filters
if (category) filter.category = category

const results = await Model.find(filter).sort({ updatedAt: -1 }).lean()
```

**Why**:
- Prevents data leakage between users
- Consistent security model
- Leverages indexed queries

**Index Requirements**:
```typescript
// All user-data models must have:
Schema.index({ userId: 1, updatedAt: -1 })
Schema.index({ userId: 1, <filter_field>: 1 })
```

---

### 7. Testing Pattern
**Decision**: Maintain parallel test structure for API + composables.

**Structure**:
```
tests/
├── server/api/
│   ├── notes.test.ts        # Tests API handlers
│   ├── finance.test.ts
│   └── ...
├── composables/
│   ├── useNotes.test.ts     # Tests composables
│   ├── useFinance.test.ts
│   └── ...
└── server/utils/
    └── auth.test.ts         # Tests utilities
```

**Coverage Requirements**:
- ✅ All CRUD operations
- ✅ Query parameter filtering
- ✅ Authentication checks
- ✅ Error scenarios
- ✅ Data transformation (ObjectId → string)

**Tools**:
- Vitest (test runner)
- happy-dom (DOM simulation)
- Mock helpers in `tests/utils/testHelpers.ts`

---

## REJECTED ALTERNATIVES

### 1. Separate Frontend/Backend Repositories
**Decision**: Rejected

**Reasons**:
- Nuxt 3 is designed as full-stack framework
- Splitting would lose type safety
- Increases deployment complexity
- Requires API versioning/contracts
- Not aligned with project goals

**When to Reconsider**:
- If building native mobile apps
- If exposing public API to third parties
- If scaling to separate teams (FE/BE)

---

### 2. GraphQL Instead of REST
**Decision**: Rejected

**Reasons**:
- Current REST API is simple and sufficient
- GraphQL adds complexity for minimal benefit
- No over-fetching issues (controlled endpoints)
- TypeScript provides type safety without GraphQL
- Team familiar with REST patterns

**When to Reconsider**:
- Complex, deeply nested data relationships
- Many different client apps with varying needs
- Need for real-time subscriptions

---

### 3. tRPC for Type Safety
**Decision**: Rejected (for now)

**Reasons**:
- Current TypeScript setup provides sufficient safety
- tRPC requires significant refactoring
- No external API consumers (main tRPC benefit)
- Composables already provide typed abstraction

**When to Reconsider**:
- If building multiple client apps
- If type drift becomes a problem
- If auto-completion in API calls is priority

---

### 4. Auto-generate OpenAPI from Types
**Decision**: Rejected

**Reasons**:
- No third-party API consumers
- Maintenance overhead not justified
- TypeScript interfaces are already documentation
- Test files provide better "living documentation"

**When to Reconsider**:
- Opening API to external developers
- Need for auto-generated client SDKs
- Compliance requirements for API specs

---

### 5. Database Migrations Framework
**Decision**: Rejected (for now)

**Current State**:
- Using Mongoose auto-schema creation
- No migration files
- Schema changes applied on startup

**Risks Accepted**:
- Manual schema changes in production
- Potential data loss on breaking changes
- No rollback mechanism

**When to Reconsider**:
- If production data becomes critical
- If schema changes become frequent
- If team grows and coordination needed

**Mitigation**:
- Use admin backup endpoint before schema changes
- Test migrations locally first
- Document schema changes in commit messages

---

## ENVIRONMENT & DEPLOYMENT DECISIONS

### 1. Development Environment
**Decision**: Single-command dev setup with local MongoDB.

**Setup**:
```bash
cd app
npm install
npm run dev  # Starts on http://localhost:3000
```

**MongoDB Options**:
1. Local install: `mongod --dbpath /data`
2. Docker: `docker run -d -p 27017:27017 mongo:7`

**Benefits**:
- Fast onboarding
- Hot-reload for full stack
- No separate server process needed

---

### 2. Production Deployment
**Decision**: Docker Compose with multi-container setup.

**Containers**:
1. `notes-platform` (Nuxt app)
2. `notes-mongodb` (MongoDB 7)

**Why Docker Compose**:
- Simple orchestration
- Reproducible environments
- Built-in networking
- Volume persistence
- Health checks

**Alternative Considered**: Docker Swarm / Kubernetes
- **Rejected**: Overkill for single-app deployment
- **When to Reconsider**: Multi-region, high-availability needs

---

### 3. Environment Variable Strategy
**Decision**: Use `.env` for development, env vars for production.

**Development**:
```bash
# .env file
AUTH_SECRET=dev-secret-key
MONGODB_URI=mongodb://localhost:27017/notes-platform
```

**Production** (docker-compose):
```bash
# Shell environment
export AUTH_SECRET="production-secret"
docker-compose up -d
```

**Config Access**:
```typescript
// nuxt.config.ts
runtimeConfig: {
  authSecret: process.env.AUTH_SECRET,
  mongodbUri: process.env.MONGODB_URI
}

// Server code
const config = useRuntimeConfig()
config.authSecret
```

**Benefits**:
- 12-factor app compliance
- Secrets not in codebase
- Different configs per environment

---

### 4. Database Backup Strategy
**Decision**: Provide admin endpoint for on-demand backup.

**Implementation**:
```
GET /api/admin/backup
→ Returns JSON dump of all user data
```

**Current Limitations**:
- Manual trigger (no automation)
- Single-file export
- No incremental backups

**When to Enhance**:
- Add scheduled backups (cron job)
- Implement incremental backups
- Add restore endpoint
- External backup storage (S3)

---

### 5. Logging Strategy
**Decision**: Use audit log model for critical actions.

**What's Logged**:
- User actions (via `AuditLog` model)
- API errors (console.error)
- Authentication events

**What's Not Logged**:
- Request/response bodies (privacy)
- Database queries (performance)
- Debug information (dev only)

**Access**:
```
GET /api/admin/logs
```

**When to Enhance**:
- Add structured logging (Winston/Pino)
- Implement log levels (debug/info/warn/error)
- External log aggregation (ELK, Datadog)
- Performance monitoring (APM)

---

## SECURITY DECISIONS

### 1. Password Vault Encryption
**Decision**: Client-side encryption with Web Crypto API.

**Implementation**:
- Algorithm: AES-256-GCM
- Key derivation: PBKDF2 from master password
- Server stores: Only ciphertext
- Master password: Never transmitted

**Why Client-Side**:
- Zero-knowledge architecture
- Server breach doesn't expose passwords
- User controls encryption key

**Tradeoff**:
- Cannot recover passwords if master password lost
- Requires recovery code mechanism

---

### 2. Authentication Method
**Decision**: Session-based auth via NextAuth.js (@sidebase/nuxt-auth).

**Why Sessions Over JWT**:
- Easier to revoke access
- Smaller cookie size
- Works with server-side rendering

**Session Storage**: In-memory (development), can be configured for Redis (production)

**Auth Flow**:
```
1. User submits credentials
2. NextAuth validates + creates session
3. Session cookie set (httpOnly, secure)
4. requireAuth() validates session on each request
```

---

### 3. Input Validation
**Decision**: Rely on Mongoose schema validation + TypeScript.

**Server-Side Validation**:
```typescript
// Mongoose schema
{
  email: {
    type: String,
    required: true,
    validate: {
      validator: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
      message: 'Invalid email format'
    }
  }
}
```

**Client-Side**:
- TypeScript type checking
- Form validation in Vue components

**Gap**:
- No centralized validation library (e.g., Zod, Yup)
- Validation logic duplicated

**When to Enhance**:
- Add Zod for schema validation
- Share validation schemas between FE/BE
- Implement automatic API validation

---

### 4. CORS & CSRF Protection
**Decision**: Not needed (same-origin architecture).

**Why**:
- Frontend and backend served from same domain
- No cross-origin requests
- Session cookies use SameSite=Lax

**When to Add CORS**:
- If exposing API to external domains
- If building separate mobile app
- If using CDN for frontend

---

## FUTURE RECOMMENDATIONS

### Short-Term (1-3 months)
1. **Add Validation Library** (Zod)
   - Shared schemas between FE/BE
   - Auto-generate TypeScript types
   - Runtime validation

2. **Enhance Error Handling**
   - Standardize error response format
   - Add error codes
   - Better client-side error display

3. **Add API Rate Limiting**
   - Prevent abuse
   - Use Nuxt rate-limit module

### Medium-Term (3-6 months)
1. **Implement Pagination**
   - Large datasets (transactions, notes)
   - Cursor-based pagination
   - Infinite scroll support

2. **Add Database Migrations**
   - Use tool like `migrate-mongo`
   - Version control schema changes
   - Safe production deployments

3. **Performance Monitoring**
   - Add APM (e.g., Sentry, New Relic)
   - Track API response times
   - Monitor database query performance

### Long-Term (6-12 months)
1. **API Versioning** (if exposing publicly)
   - `/api/v1/`, `/api/v2/`
   - Deprecation strategy
   - Migration guides

2. **Real-time Features**
   - WebSocket support (for todos, collaborative notes)
   - Server-sent events for notifications
   - Optimistic UI updates

3. **Microservices** (if scaling)
   - Separate auth service
   - Dedicated file storage service
   - Message queue for async tasks

---

## ACCEPTANCE CRITERIA CHECKLIST

### For Future API Changes
When adding/modifying endpoints, ensure:

- [ ] **Mongoose Model** created/updated in `server/models/`
- [ ] **Indexes** added for userId + common query fields
- [ ] **API Handler** created in `server/api/<module>/`
- [ ] **Authentication** check with `requireAuth(event)`
- [ ] **Composable** created/updated in `composables/use<Module>.ts`
- [ ] **TypeScript Interfaces** exported from composable
- [ ] **Error Handling** with try/catch + user-friendly messages
- [ ] **Tests** written for:
  - [ ] API handler (server/api/*.test.ts)
  - [ ] Composable (composables/*.test.ts)
  - [ ] Authentication checks
  - [ ] Error scenarios
- [ ] **Documentation** updated:
  - [ ] COMPOSABLES_SUMMARY.md (if new composable)
  - [ ] README.md (if new feature)
  - [ ] This audit document (if pattern changes)

### For Deployment
- [ ] Environment variables documented in `.env.example`
- [ ] Docker Compose updated if new services needed
- [ ] Database indexes created (automatic on first run)
- [ ] Health checks configured
- [ ] Backup tested with `/api/admin/backup`

---

## CONCLUSION

**Core Decision**: Maintain TypeScript-first, full-stack Nuxt 3 architecture without introducing external API documentation tools.

**Why This Works**:
1. Single codebase = shared types
2. Composables = living documentation
3. Tests = contract enforcement
4. No external API consumers = no OpenAPI needed

**When to Revisit**:
- Exposing public API
- Building mobile apps
- Scaling to separate FE/BE teams
- Compliance requirements change

**Success Metrics**:
- TypeScript compile errors catch integration issues
- Tests prevent breaking changes
- Developer onboarding < 1 hour
- Zero API documentation drift (types are source of truth)

---

## Frontend Completeness Checklist Conventions (2026-01-25)

- Nuxt Auth config is fragile: keep `auth.baseURL: '/api/auth'` and `auth.originEnvKey: ''` in `app/nuxt.config.ts` so requests do not collapse to `/session`.
- Server errors currently use `throw createError({ statusCode, message })` across `app/server/api/**`. Client code should treat the canonical user-visible message as `error.data?.message` (fallback to `error.statusMessage` / `error.message`).
- Route protection is split across:
  - global app middleware from `@sidebase/nuxt-auth` configured in `app/nuxt.config.ts` (`globalAppMiddleware`)
  - explicit route middleware for admin in `app/middleware/admin.ts` + `definePageMeta({ middleware: 'admin' })` in `app/pages/admin/index.vue`.
- UI feedback should be consistent: prefer `useToast()` / `app/components/ui/ToastContainer.vue` over native `alert()`/`confirm()` dialogs; treat any remaining `alert(`/`confirm(` occurrences as integration debt that can block "frontend completeness".
- "Dashboard data is real" is a hard requirement: avoid static placeholder arrays (e.g., `const stats = [...]`, `v-for="i in 3"`) in `app/pages/dashboard/index.vue`; the dashboard should fetch from real endpoints such as `app/server/api/admin/stats.get.ts`, `app/server/api/finance/stats.get.ts`, and the module list endpoints.
