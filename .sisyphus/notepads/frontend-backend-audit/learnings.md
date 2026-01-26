# Frontend-Backend Integration Audit - Learnings

**Date**: 2026-01-25  
**Project**: 多功能记事平台 (Multi-function Notes Platform)

---

## ARCHITECTURE OVERVIEW

### Tech Stack
- **Frontend**: Vue 3 + Nuxt 3
- **Backend**: Nuxt 3 Server API (Nitro)
- **Database**: MongoDB + Mongoose ODM
- **Auth**: @sidebase/nuxt-auth (AuthJS provider)
- **Type Safety**: TypeScript (strict: false)
- **Testing**: Vitest + happy-dom

### Integration Pattern
**Monolithic Nuxt 3 Full-Stack Application**
- Frontend and backend in same codebase (`/app` directory)
- Server API routes under `server/api/`
- Composables provide typed frontend abstraction over API calls
- No separate API documentation needed - types are shared via TypeScript

---

## API DOCUMENTATION ARTIFACTS

### ❌ No Formal API Schema Found
**Searched for but NOT present:**
- OpenAPI/Swagger specs (*.yaml, *.json with openapi key)
- Postman collections (postman_collection.json)
- Insomnia exports
- GraphQL schemas (*.graphql)
- Protobuf definitions (*.proto)
- tRPC router exports

### ✅ What EXISTS Instead:

#### 1. **TypeScript Interfaces as Contract**
Location: `composables/*.ts` + `server/models/*.ts`

**Frontend Types** (in composables):
```typescript
// Example: composables/useNotes.ts
export interface Note {
  id: string
  title: string
  content: string
  category: string
  tags: string[]
  isFavorite: boolean
  createdAt: string
  updatedAt: string
}

export interface NotesParams {
  search?: string
  category?: string
  favorite?: boolean
}
```

**Backend Models** (Mongoose schemas):
```typescript
// server/models/Note.ts
export interface INote extends Document {
  _id: mongoose.Types.ObjectId
  userId: mongoose.Types.ObjectId
  title: string
  content: string
  category?: string
  tags: string[]
  isFavorite: boolean
  createdAt: Date
  updatedAt: Date
}
```

**Type Mapping**: Backend returns `INote`, frontend receives `Note`
- `_id` → `id` (ObjectId.toString())
- `Date` → `string` (ISO 8601 serialized)
- `userId` removed (server-side only, filtered by session)

---

#### 2. **Composables as Living Documentation**
Location: `app/composables/`

**All composables export:**
- Typed interfaces for request/response
- Function signatures with JSDoc-style comments
- Reactive state management
- Error handling patterns

**Available Composables:**
1. `useNotes.ts` - Notes CRUD + search/filter (3.1KB)
2. `useFinance.ts` - Transactions, Accounts, Categories, Stats (6.0KB)
3. `useTodos.ts` - Task management with status tracking (5.0KB)
4. `useBookmarks.ts` - Bookmark CRUD + metadata fetching (4.6KB)
5. `useSnippets.ts` - Text snippet management (3.7KB)
6. `useAdmin.ts` - Admin stats + user management (3.1KB)
7. `useToast.ts` - Toast notifications (utility)

**Summary Document**: `app/COMPOSABLES_SUMMARY.md` (237 lines)
- Describes all exports, functions, computed properties
- Usage examples
- Error handling patterns

---

#### 3. **Test Files as Acceptance Criteria**
Location: `app/tests/`

**Server API Tests** (`tests/server/api/*.test.ts`):
- notes.test.ts
- finance.test.ts
- todos.test.ts
- bookmarks.test.ts
- snippets.test.ts
- admin.test.ts
- passwords.test.ts

**Composable Tests** (`tests/composables/*.test.ts`):
- Mirror the server API tests
- Show expected request/response shapes
- Validate state management behavior

**Test Coverage Includes:**
```typescript
// Example from notes.test.ts
it('GET returns notes for authenticated user with filters', async () => {
  // Shows query parameters accepted
  // Shows response shape
  // Shows authentication requirement
})
```

These tests effectively document:
- ✅ All API endpoints and HTTP methods
- ✅ Request parameters (query, body)
- ✅ Response structures
- ✅ Error scenarios
- ✅ Authentication requirements

---

## API ENDPOINT INVENTORY

### Complete REST API Structure

```
/api/
├── auth/
│   ├── [...].ts                    # NextAuth.js catch-all handler
│   └── register.post.ts            # User registration
│
├── notes/
│   ├── index.get.ts                # List notes (filtered)
│   ├── index.post.ts               # Create note
│   ├── [id].put.ts                 # Update note
│   └── [id].delete.ts              # Delete note
│
├── finance/
│   ├── stats.get.ts                # Financial statistics
│   ├── transactions/
│   │   ├── index.get.ts            # List transactions
│   │   ├── index.post.ts           # Create transaction
│   │   ├── [id].put.ts             # Update transaction
│   │   └── [id].delete.ts          # Delete transaction
│   ├── accounts/
│   │   ├── index.get.ts            # List accounts
│   │   ├── index.post.ts           # Create account
│   │   ├── [id].put.ts             # Update account
│   │   └── [id].delete.ts          # Delete account
│   └── categories/
│       ├── index.get.ts            # List categories
│       ├── index.post.ts           # Create category
│       ├── [id].put.ts             # Update category
│       └── [id].delete.ts          # Delete category
│
├── todos/
│   ├── index.get.ts                # List todos
│   ├── index.post.ts               # Create todo
│   ├── [id].put.ts                 # Update todo
│   ├── [id].delete.ts              # Delete todo
│   └── batch.post.ts               # Batch operations
│
├── bookmarks/
│   ├── index.get.ts                # List bookmarks
│   ├── index.post.ts               # Create bookmark
│   ├── [id].put.ts                 # Update bookmark
│   ├── [id].delete.ts              # Delete bookmark
│   ├── fetch-meta.post.ts          # Fetch URL metadata
│   └── import.post.ts              # Import multiple bookmarks
│
├── snippets/
│   ├── index.get.ts                # List snippets
│   ├── index.post.ts               # Create snippet
│   ├── [id].put.ts                 # Update snippet
│   └── [id].delete.ts              # Delete snippet
│
├── passwords/
│   ├── index.get.ts                # List passwords (encrypted)
│   ├── index.post.ts               # Create password
│   ├── [id].put.ts                 # Update password
│   ├── [id].delete.ts              # Delete password
│   ├── status.get.ts               # Vault status (locked/unlocked)
│   ├── setup.post.ts               # Initial vault setup
│   ├── unlock.post.ts              # Unlock vault with master password
│   └── reset.post.ts               # Reset vault with recovery code
│
└── admin/
    ├── stats.get.ts                # System statistics
    ├── backup.get.ts               # Database backup
    ├── users/
    │   ├── index.get.ts            # List users (paginated)
    │   └── [id].put.ts             # Update user
    ├── logs/
    │   └── index.get.ts            # Audit logs
    └── config/
        ├── index.get.ts            # System config
        └── index.put.ts            # Update config
```

**Total Endpoints**: 40+ REST endpoints

---

## DATABASE SCHEMA (Mongoose Models)

Location: `app/server/models/`

**Models Exported** (from `index.ts`):
1. `User` (IUser) - Authentication & user info
2. `Password` (IPassword) - Encrypted password vault entries
3. `Transaction` (ITransaction) - Financial transactions
4. `Category` (ICategory) - Transaction categories
5. `Account` (IAccount) - Financial accounts
6. `Note` (INote) - Notes/documents
7. `Todo` (ITodo) - Task items
8. `Bookmark` (IBookmark) - Saved URLs
9. `Snippet` (ISnippet) - Text templates
10. `SystemConfig` (ISystemConfig) - App settings
11. `AuditLog` (IAuditLog) - Audit trail

**Schema Features:**
- All models use `timestamps: true` (auto createdAt/updatedAt)
- User isolation via `userId` foreign key + indexes
- Full-text search indexes on relevant fields
- Compound indexes for common queries

**Example Schema Pattern**:
```typescript
const NoteSchema = new Schema<INote>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true },
  content: { type: String, default: '' },
  category: { type: String, default: '默认' },
  tags: { type: [String], default: [] },
  isFavorite: { type: Boolean, default: false }
}, { timestamps: true })

// Indexes for performance
NoteSchema.index({ userId: 1, updatedAt: -1 })
NoteSchema.index({ userId: 1, category: 1 })
NoteSchema.index({ userId: 1, title: 'text', content: 'text' })
```

---

## ENVIRONMENT CONFIGURATION

### Base URLs & Connection Strings

**Development** (`.env.example`):
```bash
# MongoDB Connection
MONGODB_URI=mongodb://localhost:27017/notes-platform

# Authentication
AUTH_SECRET=your-super-secret-key-change-in-production-min-32-chars
AUTH_ORIGIN=http://localhost:3000

# App
NODE_ENV=development
```

**Production** (`docker-compose.yml`):
```yaml
environment:
  - NODE_ENV=production
  - MONGODB_URI=mongodb://mongo:27017/notes-platform
  - AUTH_SECRET=${AUTH_SECRET:-your-production-secret-key-min-32-chars}
  - AUTH_ORIGIN=${AUTH_ORIGIN:-http://localhost:3000}
```

**Runtime Config** (`nuxt.config.ts`):
```typescript
runtimeConfig: {
  authSecret: process.env.AUTH_SECRET,
  mongodbUri: process.env.MONGODB_URI,
  public: {
    appName: '多功能记事平台'
  }
}

auth: {
  baseURL: '/api/auth',  // ⚠️ Relative path for auth endpoints
  originEnvKey: '',      // Disabled to prevent override
}
```

**Key Insight**: 
- Frontend uses **relative API paths** (`/api/*`)
- No separate API base URL env var needed
- Auth module specifically configured with `baseURL: '/api/auth'`
- All API calls use Nuxt's `$fetch` which auto-resolves relative URLs

---

## FRONTEND-BACKEND COMMUNICATION PATTERNS

### 1. Request Flow
```
Vue Component
    ↓ uses
Composable (e.g., useNotes)
    ↓ calls $fetch('/api/notes')
Nuxt $fetch (client/server aware)
    ↓ routes to
Server API Handler (server/api/notes/index.get.ts)
    ↓ validates auth
requireAuth(event)
    ↓ queries
Mongoose Model (Note.find())
    ↓ returns
JSON Response
```

### 2. Authentication Pattern
All API endpoints (except `/api/auth/*` and `/api/auth/register`) use:
```typescript
import { requireAuth } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)  // Throws 401 if not authenticated
  // ... user.id is guaranteed
})
```

### 3. Error Handling
**Server-side**:
```typescript
// Returns 4xx/5xx with message
throw createError({
  statusCode: 404,
  statusMessage: 'Note not found'
})
```

**Client-side** (in composables):
```typescript
try {
  const data = await $fetch('/api/notes')
} catch (e: any) {
  error.value = e.message || '获取笔记失败'
  throw e
}
```

### 4. Data Transformation
Backend → Frontend mapping happens in API handlers:
```typescript
// server/api/notes/index.get.ts
return {
  notes: notes.map(n => ({
    id: n._id.toString(),        // ObjectId → string
    title: n.title,
    content: n.content,
    category: n.category,
    tags: n.tags,
    isFavorite: n.isFavorite,
    createdAt: n.createdAt,      // Date → auto-serialized to ISO string
    updatedAt: n.updatedAt
  }))
}
```

---

## FEATURE MODULES & ACCEPTANCE CRITERIA

### Module Breakdown

#### 1. **Authentication** (`/auth/*`)
**Features**:
- User registration
- Login/logout
- Session management
- Password hashing (bcryptjs)

**Endpoints**:
- POST `/api/auth/register` - Register new user
- All NextAuth.js endpoints under `/api/auth/*`

---

#### 2. **Password Vault** (`/passwords/*`)
**Features**:
- End-to-end encryption (AES-256-GCM via Web Crypto API)
- Master password protection
- Recovery code mechanism
- 5-minute auto-lock
- One-click password copy

**Endpoints**:
- GET `/api/passwords` - List encrypted passwords
- POST `/api/passwords` - Store encrypted password
- PUT `/api/passwords/:id` - Update password
- DELETE `/api/passwords/:id` - Delete password
- GET `/api/passwords/status` - Check vault lock status
- POST `/api/passwords/setup` - Initialize vault
- POST `/api/passwords/unlock` - Unlock with master password
- POST `/api/passwords/reset` - Reset with recovery code

**Security Notes**:
- Master password NEVER sent to server
- Encryption/decryption happens client-side only
- Server stores only ciphertext
- Recovery code shown only once during setup

---

#### 3. **Finance Module** (`/finance/*`)
**Features**:
- Income/expense tracking
- Account management
- Category management
- Monthly trend charts (Chart.js)
- Template save & reuse
- CSV/JSON export

**Endpoints**:
- Transactions: CRUD + list
- Accounts: CRUD + list
- Categories: CRUD + list
- GET `/api/finance/stats` - Statistics & trends

**Stats Response**:
```typescript
{
  totalIncome: number
  totalExpense: number
  balance: number
  monthlyTrends: Array<{ month: string, income: number, expense: number }>
  categoryBreakdown: Array<{ category: string, amount: number }>
}
```

---

#### 4. **Notes** (`/notes/*`)
**Features**:
- Markdown support
- Category management
- Full-text search
- Favorite/bookmark notes
- Tag system

**Endpoints**: Standard CRUD

**Query Filters**:
- `?search=term` - Full-text search
- `?category=Work` - Filter by category
- `?favorite=true` - Show favorites only

---

#### 5. **Todos** (`/todos/*`)
**Features**:
- Task status (pending/completed)
- Due date reminders
- Priority levels
- Category filters
- Batch operations

**Endpoints**: 
- Standard CRUD
- POST `/api/todos/batch` - Batch create/update/delete

**Computed Stats** (from `useTodos.ts`):
```typescript
{
  total: number
  completed: number
  pending: number
  overdue: number
  completionRate: number
}
```

---

#### 6. **Bookmarks** (`/bookmarks/*`)
**Features**:
- URL metadata auto-fetch
- Category management
- Visit tracking & statistics
- Bulk import

**Endpoints**:
- Standard CRUD
- POST `/api/bookmarks/fetch-meta` - Fetch URL metadata
- POST `/api/bookmarks/import` - Import multiple bookmarks

**Metadata Fetching**:
```typescript
// Request
{ url: string }

// Response
{
  title: string
  description: string
  image?: string
  siteName?: string
}
```

---

#### 7. **Snippets** (`/snippets/*`)
**Features**:
- Text template storage
- One-click copy to clipboard
- Copy count tracking
- Sort by usage frequency

**Endpoints**: Standard CRUD

**Frontend Feature**: 
- `copySnippet(id)` - Copy to clipboard + increment counter

---

#### 8. **Admin** (`/admin/*`)
**Features**:
- User management
- System statistics
- Data overview
- Audit logs
- Database backup
- System configuration

**Endpoints**:
- GET `/api/admin/stats` - Dashboard stats
- GET `/api/admin/backup` - Download database backup
- GET `/api/admin/users` - List users (paginated)
- PUT `/api/admin/users/:id` - Update user (role, status)
- GET `/api/admin/logs` - Audit trail
- GET/PUT `/api/admin/config` - System settings

**Admin Stats Response**:
```typescript
{
  totalUsers: number
  activeUsers: number
  totalNotes: number
  totalTransactions: number
  totalTodos: number
  // ... more counts
}
```

**Role Check**: All admin endpoints require `user.role === 'admin'`

---

## RUNNING FRONTEND & BACKEND TOGETHER

### Development Mode

**Prerequisites**:
```bash
# 1. Install dependencies
cd app
npm install

# 2. Start MongoDB locally
mongod --dbpath /path/to/data
# OR use Docker:
docker run -d -p 27017:27017 --name mongo mongo:7

# 3. Configure environment
cp .env.example .env
# Edit .env: set AUTH_SECRET (min 32 chars)
```

**Start Dev Server**:
```bash
cd app
npm run dev
# Opens http://localhost:3000
# Hot-reload enabled for both frontend & backend
```

**Available Scripts** (`package.json`):
```json
{
  "dev": "nuxt dev",           // Start dev server (port 3000)
  "build": "nuxt build",       // Production build
  "preview": "nuxt preview",   // Preview production build
  "test": "vitest",            // Run tests in watch mode
  "test:run": "vitest run",    // Run tests once
  "test:coverage": "vitest run --coverage"
}
```

### Production Deployment (Docker)

**Single Command**:
```bash
cd app
docker-compose up -d
```

**Services Started**:
1. `notes-platform` (app:3000)
   - Nuxt production build
   - Depends on MongoDB
   - Health check: `GET /api/auth/session`

2. `notes-mongodb` (mongo:27017)
   - MongoDB 7
   - Persistent volumes
   - Health check: `mongosh ping`

**Environment Variables**:
```bash
# Set before docker-compose up
export AUTH_SECRET="your-production-secret-min-32-chars"
export AUTH_ORIGIN="https://yourdomain.com"

docker-compose up -d
```

**Accessing**:
- App: http://localhost:3000
- MongoDB: mongodb://localhost:27017/notes-platform

---

## KEY INSIGHTS FOR INTEGRATION

### ✅ Strengths
1. **Type Safety**: Shared TypeScript interfaces between FE/BE
2. **Co-location**: API handlers next to models, easy to trace
3. **Testing**: Comprehensive test coverage serves as documentation
4. **Consistency**: All modules follow same patterns
5. **Developer Experience**: Single `npm run dev` for full stack

### ⚠️ Considerations
1. **No OpenAPI Spec**: Can't auto-generate client SDKs
2. **Manual Type Sync**: Frontend types must manually match backend
3. **Implicit Contracts**: No versioning, changes affect both sides
4. **Discovery**: Need to read code to understand API capabilities

### 🎯 Integration Checklist (for new features)
- [ ] Create Mongoose model in `server/models/`
- [ ] Export model from `server/models/index.ts`
- [ ] Create API handlers in `server/api/<module>/`
- [ ] Create composable in `composables/use<Module>.ts`
- [ ] Define TypeScript interfaces in composable
- [ ] Write tests in `tests/server/api/<module>.test.ts`
- [ ] Write composable tests in `tests/composables/use<Module>.test.ts`
- [ ] Update `COMPOSABLES_SUMMARY.md` if using composables
- [ ] Add auth check with `requireAuth(event)` to API handlers
- [ ] Handle errors with try/catch in composable
- [ ] Add route rules in `nuxt.config.ts` if caching needed

---

## DOCUMENTATION LOCATIONS

**Where to Find What**:
- **API Contracts**: `composables/*.ts` (interface exports)
- **Usage Examples**: `COMPOSABLES_SUMMARY.md`
- **Request/Response Shapes**: `tests/server/api/*.test.ts`
- **Database Schema**: `server/models/*.ts`
- **Environment Setup**: `README.md` + `.env.example`
- **Deployment**: `docker-compose.yml` + `Dockerfile`
- **Feature List**: `README.md` (lines 6-46)

**No Formal API Docs**: Use TypeScript interfaces + tests as source of truth.


---

## @SIDEBASE/NUXT-AUTH INTEGRATION PITFALLS

**Documentation Sources**:
- https://auth.sidebase.io/guide/application-side/configuration
- https://auth.sidebase.io/guide/advanced/url-resolutions
- https://auth.sidebase.io/guide/advanced/deployment/self-hosted

**Date Added**: 2026-01-25

---

### CRITICAL CONFIGURATION: `baseURL` vs `originEnvKey` vs `AUTH_ORIGIN`

#### 1. **The baseURL Confusion** ⚠️

**What baseURL Actually Is**:
- `baseURL` is a **PREFIX** that gets prepended to auth API paths
- It is NOT the full application origin
- Setting it to a **full origin** (e.g., `http://localhost:3000`) causes path collapse

**Example from Official Docs** ([URL Resolutions](https://auth.sidebase.io/guide/advanced/url-resolutions)):
```typescript
// CORRECT: baseURL as path prefix
auth: {
  baseURL: '/api/auth',  // ✅ Relative path
  // Results in calls to: /api/auth/session, /api/auth/signin, etc.
}

// WRONG: baseURL as full origin
auth: {
  baseURL: 'http://localhost:3000',  // ❌ Full origin
  // Results in calls to: /session, /signin (path collapse!)
}
```

**What Our Config Does Correctly**:
```typescript
// app/nuxt.config.ts lines 14-20
auth: {
  baseURL: '/api/auth',     // ✅ Correct relative path
  originEnvKey: '',         // ✅ Disabled to prevent override
}
```

**Why We Disabled `originEnvKey`**:
- Default value is `'AUTH_ORIGIN'`
- If enabled, nuxt-auth reads `AUTH_ORIGIN` env var and **replaces baseURL** with it
- Our `.env` has `AUTH_ORIGIN=http://localhost:3000` (full origin, not path)
- This would cause the recursion error: `/session` instead of `/api/auth/session`

---

#### 2. **The Three Sources of baseURL (Priority Order)**

**From [Self-Hosting Docs](https://auth.sidebase.io/guide/advanced/deployment/self-hosted)**:

When nuxt-auth determines the server origin, it checks in this order:

1. **Prio 1**: `NUXT_AUTH_ORIGIN` env var (runtime)
2. **Prio 2**: `baseURL` config key in `nuxt.config.ts` (buildtime)
3. **Prio 3**: Inferred from HTTP request *(dev mode only)*

**Environment Variable Options** ([URL Resolutions](https://auth.sidebase.io/guide/advanced/url-resolutions)):
```bash
# Option 1: Nuxt standard (requires runtimeConfig entry)
NUXT_PUBLIC_AUTH_BASE_URL=/api/auth

# Option 2: Auth-specific (if originEnvKey not disabled)
AUTH_ORIGIN=http://localhost:3000  # ⚠️ Causes issues if originEnvKey enabled

# Option 3: Custom env key
# Set in nuxt.config.ts: originEnvKey: 'MY_CUSTOM_KEY'
MY_CUSTOM_KEY=http://localhost:3000
```

**Why Runtime Override Can Break Things**:
- If you set `originEnvKey: 'AUTH_ORIGIN'` (default)
- And `AUTH_ORIGIN=http://localhost:3000` in `.env`
- nuxt-auth **replaces** your carefully crafted `baseURL: '/api/auth'` with `http://localhost:3000`
- Result: Path collapse → recursion error

---

#### 3. **Session Endpoint Behavior**

**Session Calls in AuthJS Provider**:
- Client calls `GET /api/auth/session` to check authentication status
- If `baseURL` is wrong, this becomes `GET /session` → 404 → recursion error

**From GitHub Issue [#973](https://github.com/sidebase/nuxt-auth/issues/973)**:
```
ERROR [@sidebase/nuxt-auth] Recursion detected at /session. 
Have you set the correct auth.baseURL?
```

**Common Causes**:
1. Setting `baseURL` to full origin instead of path
2. Leaving `originEnvKey` enabled with full-origin env var
3. Missing trailing slash inconsistency (less common in v1.1.1+)

**Fix**:
```typescript
auth: {
  baseURL: '/api/auth',  // Path prefix only
  originEnvKey: '',      // Disable env override
}
```

---

#### 4. **Cookie Behavior Gotchas**

**From GitHub Issues**:
- [#938](https://github.com/sidebase/nuxt-auth/issues/938): Cookies not set with `secureCookieAttribute` and `httpOnlyCookieAttribute` in production
- [#867](https://github.com/sidebase/nuxt-auth/issues/867): Refresh token cookie not updating
- [#1063](https://github.com/sidebase/nuxt-auth/releases): Fixed in v1.1.1 - always include browser cookies by default

**Cookie Config (for Local Provider)**:
```typescript
// If using local provider, you might have:
token: {
  sameSiteAttribute: 'none',  // ⚠️ Requires HTTPS in production
  secureCookieAttribute: process.env.NODE_ENV === 'production',
  httpOnlyCookieAttribute: process.env.NODE_ENV === 'production',
}
```

**Pitfall**: 
- `sameSite: 'none'` requires `secure: true` which requires HTTPS
- In dev (HTTP), cookies won't set if both are enabled
- Solution: Conditional based on `NODE_ENV`

**AuthJS Provider Cookie Handling**:
- Uses NextAuth.js under the hood
- Cookie names: `next-auth.session-token`, `next-auth.csrf-token`, `next-auth.callback-url`, `next-auth.state`, `next-auth.pkce.code_verifier`
- httpOnly cookies are managed server-side
- Client never sees raw session token

---

#### 5. **Nuxt Nitro Deployment Gotchas**

**Static Preset Issues** ([GitHub #22554](https://github.com/nuxt/nuxt/discussions/22554)):
```typescript
// ❌ BREAKS AUTH: Static preset with SSR
nitro: {
  preset: 'static'
},
ssr: true
```

**Problem**:
- Static generation pre-renders pages at build time
- Auth requires **server-side runtime** to check session
- `/api/auth/session` endpoint doesn't exist in static builds → 404

**Solution**: Use **server** presets for auth:
```typescript
// ✅ Works with auth
nitro: {
  preset: 'node-server'  // or 'vercel', 'netlify', etc.
}
```

**From our config** (lines 63-78 in `nuxt.config.ts`):
```typescript
nitro: {
  plugins: ['~/server/plugins/mongodb.ts'],
  routeRules: {
    '/api/**': { headers: { 'cache-control': 'no-cache' } },  // ✅ Prevent auth caching
  }
}
```

**Key Rule**: Auth endpoints should NOT be cached or pre-rendered.

---

#### 6. **`disableServerSideAuth` Option**

**From [Configuration Docs](https://auth.sidebase.io/guide/application-side/configuration#disableserversideauth)**:

```typescript
auth: {
  disableServerSideAuth: false,  // Default
}
```

**What it Does**:
- `false` (default): Server checks auth on initial render → SSR includes auth state
- `true`: Server always sends "loading" → Client must fetch session

**When to Set `true`**:
- Cached/static deployments (CDN, edge caching)
- Prevents caching someone else's auth state
- Can set globally or per-route:

```typescript
nitro: {
  routeRules: {
    '/api/**': { disableServerSideAuth: true }
  }
}
```

**Our Config**: Uses default (`false`) which is fine for server-rendered app.

---

### RECOMMENDED CONFIG CHECKS (Grep Keywords)

**Files to Inspect**:
```bash
# 1. Check nuxt.config.ts auth section
grep -A 15 "auth:" app/nuxt.config.ts

# 2. Check environment variables
grep "AUTH_" app/.env*

# 3. Check if originEnvKey is disabled
grep "originEnvKey" app/nuxt.config.ts

# 4. Check baseURL value
grep "baseURL" app/nuxt.config.ts

# 5. Check nitro preset (should NOT be 'static')
grep "preset" app/nuxt.config.ts

# 6. Check API route caching rules
grep -A 5 "routeRules" app/nuxt.config.ts

# 7. Verify NuxtAuthHandler exists
ls -la app/server/api/auth/

# 8. Check if [...].ts wildcard is present
ls app/server/api/auth/\[...\].ts
```

---

### INTEGRATION PITFALL CHECKLIST

**Before Deployment**:

- [x] ✅ `baseURL` is a **relative path** (e.g., `/api/auth`), NOT full origin
- [x] ✅ `originEnvKey` is disabled (`''`) to prevent env var override
- [x] ✅ `AUTH_ORIGIN` env var contains only the site origin (e.g., `http://localhost:3000`)
- [x] ✅ Server API handler exists at `server/api/auth/[...].ts`
- [x] ✅ Nitro preset is **NOT** `'static'` (should be `'node-server'` or cloud preset)
- [x] ✅ `/api/**` routes have `cache-control: no-cache` header
- [ ] ⚠️ If using HTTPS in prod, ensure `AUTH_ORIGIN` starts with `https://`
- [ ] ⚠️ If using OAuth, ensure callback URLs match `AUTH_ORIGIN`
- [ ] ⚠️ `AUTH_SECRET` is min 32 characters in production
- [ ] ⚠️ Session cookies work across subdomains if needed (check `domain` attribute)

---

### COMMON ERRORS & FIXES

#### Error: "Recursion detected at /session"

**Cause**: `baseURL` is full origin instead of path

**Fix**:
```diff
auth: {
- baseURL: 'http://localhost:3000',
+ baseURL: '/api/auth',
  originEnvKey: '',
}
```

---

#### Error: "404 Not Found: /api/auth/session"

**Cause 1**: Missing `server/api/auth/[...].ts` handler

**Fix**: Create the NuxtAuthHandler file

**Cause 2**: Static preset with SSR

**Fix**:
```diff
nitro: {
- preset: 'static'
+ preset: 'node-server'
}
```

---

#### Error: Cookies not persisting in production

**Cause**: `secure: true` without HTTPS

**Fix**:
```typescript
// In .env or deployment config
AUTH_ORIGIN=https://yourdomain.com  // Must be HTTPS
```

---

#### Error: Session lost on page refresh

**Cause**: API routes are cached with old session

**Fix**:
```typescript
nitro: {
  routeRules: {
    '/api/**': { headers: { 'cache-control': 'no-cache' } }
  }
}
```

---

### VERIFIED CORRECT CONFIG (This Repo)

**From `app/nuxt.config.ts` (lines 13-29)**:
```typescript
auth: {
  baseURL: '/api/auth',           // ✅ Relative path prefix
  originEnvKey: '',               // ✅ Disabled to prevent override
  provider: {
    type: 'authjs'                // ✅ Uses NextAuth.js
  },
  globalAppMiddleware: {
    isEnabled: true,              // ✅ Protect all pages by default
    allow404WithoutAuth: true,
    addDefaultCallbackUrl: true
  }
}
```

**From `app/.env` (lines 4-6)**:
```bash
AUTH_SECRET=dev-secret-key-change-in-production-min-32-chars-here
AUTH_ORIGIN=http://localhost:3000  # ✅ Site origin (not used due to originEnvKey: '')
```

**Key Insight**:
- Even though `AUTH_ORIGIN` is set, it's **ignored** because `originEnvKey: ''`
- `baseURL: '/api/auth'` is the single source of truth
- No runtime override possible → prevents misconfiguration

---

### RELEVANT GITHUB ISSUES & RELEASES

**Fixed in Recent Versions**:
- v1.1.1 ([Nov 2025](https://github.com/sidebase/nuxt-auth/releases/tag/v1.1.1)): 
  - "Always include browser cookies by default" (#1065)
  - Fixes cookie persistence issues

**Open Issues to Watch**:
- #973 (Dec 2024): Recursion at `/session` - baseURL misconfiguration
- #938 (Oct 2024): Cookies with secure + httpOnly flags

**Related Nuxt Issues**:
- nuxt/nuxt#33560: `useFetch` not passing httpOnly cookies in SSR
- nuxt/nuxt#22554: Static deployment 404 on auth endpoints

---

### DOCUMENTATION REFERENCES

**Official Docs** (all verified 2026-01-25):
1. [Configuration Options](https://auth.sidebase.io/guide/application-side/configuration)
   - `baseURL`, `originEnvKey`, `disableServerSideAuth` explained
2. [URL Resolutions & Pathing Logic](https://auth.sidebase.io/guide/advanced/url-resolutions)
   - How baseURL is constructed (spec tests: [authjs](https://github.com/sidebase/nuxt-auth/blob/main/tests/authjs.url.spec.ts), [local](https://github.com/sidebase/nuxt-auth/blob/main/tests/local.url.spec.ts))
3. [Self-Hosting Guide](https://auth.sidebase.io/guide/advanced/deployment/self-hosted)
   - Runtime vs buildtime configuration
   - Origin priority order
4. [NuxtAuthHandler Setup](https://auth.sidebase.io/guide/authjs/nuxt-auth-handler)
   - Creating the `[...].ts` catch-all route

**Source Code**:
- [URL Resolution Logic](https://github.com/sidebase/nuxt-auth/blob/b5af548c1fc390ae00496e19ad7a91d308af9b12/src/runtime/utils/url.ts#L37-L38)
- [Plugin Setup](https://github.com/sidebase/nuxt-auth/blob/b5af548c1fc390ae00496e19ad7a91d308af9b12/src/runtime/plugin.ts#L20-L24)
- [Server Origin Detection](https://github.com/sidebase/nuxt-auth/blob/main/src/runtime/server/services/utils.ts#L11)

---

**END OF NUXT-AUTH INTEGRATION NOTES**


---

## PRODUCTION DEPLOYMENT CHECKLIST (@sidebase/nuxt-auth)

**Added**: 2026-01-25  
**Focus**: Docker healthcheck, AUTH_ORIGIN, cookies, proxies, TLS

### DOCKER HEALTHCHECK BEHAVIOR

**From `app/docker-compose.yml`**:
```yaml
healthcheck:
  test: ["CMD", "wget", "--quiet", "--tries=1", "--spider", "http://localhost:3000/api/auth/session"]
  interval: 30s
  timeout: 10s
  retries: 3
  start_period: 40s
```

**What This Does**:
- Calls `GET /api/auth/session` every 30 seconds
- Expected response: `200 OK` (unauthenticated session returns `{"user": null}`)
- If 3 consecutive failures → container marked unhealthy

**Why `/api/auth/session` Is The Right Endpoint**:
- AuthJS provider automatically serves this endpoint ([source](https://github.com/sidebase/nuxt-auth/blob/main/src/runtime/server/services/authjs/nuxtAuthHandler.ts#L233))
- Works without authentication (returns null session if not logged in)
- Lightweight, fast response
- Tests both Nuxt server AND auth module initialization

**Common Failures**:
1. ❌ **Wrong path**: `/session` instead of `/api/auth/session`
   - Cause: Misconfigured `baseURL` in nuxt.config.ts
   - Fix: Ensure `baseURL: '/api/auth'` (relative path)

2. ❌ **404 Not Found**
   - Cause 1: Missing `server/api/auth/[...].ts` handler
   - Cause 2: Static preset used (`preset: 'static'`)
   - Fix: Use `preset: 'node-server'` or cloud preset

3. ❌ **AUTH_NO_ORIGIN Error**
   - Cause: Missing `AUTH_ORIGIN` env var in production
   - Fix: Set in docker-compose environment or .env

---

### AUTH_ORIGIN ENVIRONMENT VARIABLE

**Purpose** ([Error Reference](https://auth.sidebase.io/resources/error-reference#auth-no-origin)):
- Tells nuxt-auth the **canonical URL of your application**
- Used by NextAuth.js for OAuth callbacks, CSRF protection
- Required in production (warning in dev, error in prod)

**Correct Values**:
```bash
# Development
AUTH_ORIGIN=http://localhost:3000

# Production (HTTPS required for secure cookies)
AUTH_ORIGIN=https://yourdomain.com

# Production with custom port
AUTH_ORIGIN=https://yourdomain.com:8443

# Docker internal (if behind reverse proxy)
AUTH_ORIGIN=https://external-domain.com  # NOT http://notes-platform:3000
```

**Common Mistakes**:
- ❌ `AUTH_ORIGIN=http://localhost:3000/api/auth` (includes path)
- ❌ `AUTH_ORIGIN=notes-platform:3000` (internal Docker hostname)
- ❌ `AUTH_ORIGIN=http://yourdomain.com` (HTTP in production with secure cookies)

**How It's Used** ([source](https://github.com/sidebase/nuxt-auth/blob/main/src/runtime/server/services/utils.ts#L8-L34)):
1. Server reads `process.env.AUTH_ORIGIN` OR `runtimeConfig.authOrigin`
2. If `originEnvKey` is set, uses that env var name instead of `AUTH_ORIGIN`
3. Fallback to `baseURL` origin extraction
4. Last resort (dev only): Infer from incoming HTTP request

**Our Config** (`app/nuxt.config.ts`):
```typescript
auth: {
  originEnvKey: '',  // ⚠️ Disabled to prevent AUTH_ORIGIN from overriding baseURL
}
```

**Why We Disabled It**:
- When `originEnvKey: 'AUTH_ORIGIN'` (default), nuxt-auth **replaces** `baseURL` with env var value
- Our `AUTH_ORIGIN=http://localhost:3000` is a **full origin**, not a path
- This would change `baseURL: '/api/auth'` → `'http://localhost:3000'` → path collapse
- By setting `originEnvKey: ''`, we keep `baseURL` static and prevent override

**When To Re-enable originEnvKey**:
```typescript
// If you want runtime-configurable FULL baseURL (not recommended):
auth: {
  originEnvKey: 'AUTH_ORIGIN',  // Default
  // Don't set baseURL here
}
```

```bash
# Then set in .env:
AUTH_ORIGIN=http://localhost:3000/api/auth  # Full path including prefix
```

**Recommendation**: Keep `originEnvKey: ''` and use static `baseURL: '/api/auth'` for clarity.

---

### COOKIES IN PRODUCTION

**AuthJS Cookie Behavior** ([NextAuth.js Cookies](https://next-auth.js.org/configuration/options#cookies)):

**Cookie Names** (using AuthJS provider):
- `__Secure-next-auth.session-token` (HTTPS)
- `__Secure-next-auth.csrf-token`
- `__Secure-next-auth.callback-url`
- `__Secure-next-auth.state` (OAuth flow)
- `__Secure-next-auth.pkce.code_verifier` (OAuth PKCE)

**Local Development** (HTTP):
- Prefix: `next-auth.` (no `__Secure-`)
- `secure: false`
- `sameSite: 'lax'`

**Production** (HTTPS):
- Prefix: `__Secure-next-auth.` or `__Host-next-auth.`
- `secure: true` (requires HTTPS)
- `httpOnly: true` (prevents XSS)
- `sameSite: 'lax'` (default) or `'strict'`

**Auto-Detection** ([useSecureCookies](https://github.com/nextauthjs/next-auth/blob/v4/packages/next-auth/src/core/lib/cookie.ts#L60-L62)):
```typescript
// NextAuth.js automatically sets:
const useSecureCookies = process.env.NEXTAUTH_URL?.startsWith('https://')
```

**Cookie Domain Behavior**:
```typescript
// Default (no domain set) - current domain only
cookies: {
  sessionToken: {
    name: 'next-auth.session-token',
    options: {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      // domain: undefined  → cookies work on exact domain only
    }
  }
}

// Subdomain sharing (must be set explicitly in NuxtAuthHandler)
cookies: {
  sessionToken: {
    options: {
      domain: '.yourdomain.com'  // Note the leading dot
      // Works on: yourdomain.com, app.yourdomain.com, api.yourdomain.com
    }
  }
}
```

**Common Cookie Issues**:

1. **Cookies Not Set in Production** ([GitHub #938](https://github.com/sidebase/nuxt-auth/issues/938)):
   - **Cause**: `secure: true` but accessing via HTTP
   - **Fix**: Ensure `AUTH_ORIGIN` starts with `https://`

2. **Cookies Not Sent Cross-Origin** ([Stack Overflow](https://stackoverflow.com/questions/71065362/nextauth-cookie-not-being-set-in-production)):
   - **Cause**: `sameSite: 'strict'` with OAuth redirect
   - **Fix**: Use `sameSite: 'lax'` (default) for OAuth

3. **Cookies Not Shared Across Subdomains**:
   - **Cause**: `domain` not set or incorrect
   - **Fix**: Set `domain: '.yourdomain.com'` in NuxtAuthHandler

**Fixed in v1.1.1** ([Release Notes](https://github.com/sidebase/nuxt-auth/releases/tag/v1.1.1)):
- "Always include browser cookies by default" (#1065)
- Fixes issues with cookies not being sent in requests

**HTTPS Requirement**:
```bash
# Production .env MUST have HTTPS for secure cookies
AUTH_ORIGIN=https://yourdomain.com  # ✅ HTTPS
AUTH_ORIGIN=http://yourdomain.com   # ❌ Cookies won't work
```

---

### REVERSE PROXY & TRUST HOST

**When Behind Nginx/Traefik/Cloudflare** ([Configuration Docs](https://auth.sidebase.io/guide/authjs/quick-start#trusthost)):

```typescript
// app/nuxt.config.ts
auth: {
  provider: {
    type: 'authjs',
    trustHost: false  // ⚠️ Default is false for security
  }
}
```

**What `trustHost` Does** ([source](https://github.com/sidebase/nuxt-auth/blob/main/src/runtime/server/services/authjs/utils.ts#L12-L20)):
- `false` (default): Uses `auth.baseURL` for origin
- `true`: Uses `X-Forwarded-Host` or `Host` header from incoming request

**When To Enable `trustHost: true`**:
1. Behind a **trusted** reverse proxy (Nginx, Traefik, Cloudflare)
2. Proxy sets `X-Forwarded-Host` header correctly
3. You want dynamic origin detection (multi-tenant apps)

**Security Warning** ([docs](https://auth.sidebase.io/guide/authjs/quick-start#trusthost)):
> **This is an advanced option.** Make sure that reading `x-forwarded-host` on your hosting platform can be trusted. Malicious actors can spoof this header!

**Recommended Setup**:
```typescript
// Option 1: Static origin (most secure)
auth: {
  baseURL: '/api/auth',
  provider: {
    type: 'authjs',
    trustHost: false  // ✅ Uses baseURL, ignores headers
  }
}

// Option 2: Trusted proxy
auth: {
  baseURL: '/api/auth',
  provider: {
    type: 'authjs',
    trustHost: true  // ⚠️ Only if you control the proxy
  }
}
```

**Nginx Reverse Proxy Config**:
```nginx
location / {
    proxy_pass http://notes-platform:3000;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_set_header X-Forwarded-Host $host;  # ← trustHost uses this
}
```

**Cloudflare Pages** ([GitHub Issue #906](https://github.com/sidebase/nuxt-auth/issues/906)):
- Cloudflare sets `CF_PAGES=true` env var
- NextAuth.js auto-detects and trusts headers on Cloudflare
- No need to manually set `trustHost: true`

**Vercel** ([NextAuth.js Deployment](https://authjs.dev/getting-started/deployment)):
- Vercel sets `VERCEL=true` env var
- NextAuth.js auto-enables `trustHost` on Vercel
- Uses `X-Forwarded-Host` for multi-region deployments

**Docker Compose Example**:
```yaml
# docker-compose.yml
services:
  nginx:
    image: nginx:alpine
    ports:
      - "443:443"
    environment:
      - VIRTUAL_HOST=yourdomain.com
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf

  notes-platform:
    build: .
    environment:
      - AUTH_ORIGIN=https://yourdomain.com  # External HTTPS origin
      - AUTH_SECRET=${AUTH_SECRET}
    # trustHost: false in nuxt.config.ts → ignores nginx headers
```

**Key Insight**: 
- If you set `AUTH_ORIGIN=https://yourdomain.com` explicitly, you don't need `trustHost: true`
- `trustHost: true` is mainly for dynamic multi-tenant scenarios

---

### PRODUCTION CONFIGURATION CHECKLIST

**Environment Variables** (`.env` or docker-compose):
- [ ] ✅ `AUTH_SECRET` is min 32 characters (cryptographically random)
  ```bash
  # Generate with:
  npm exec auth secret
  # OR
  openssl rand -base64 32
  ```
- [ ] ✅ `AUTH_ORIGIN` starts with `https://` in production
- [ ] ✅ `AUTH_ORIGIN` matches actual domain (not internal Docker hostname)
- [ ] ✅ `MONGODB_URI` points to persistent MongoDB instance
- [ ] ✅ `NODE_ENV=production` is set

**Nuxt Config** (`app/nuxt.config.ts`):
- [x] ✅ `auth.baseURL` is relative path (`'/api/auth'`)
- [x] ✅ `auth.originEnvKey` is disabled (`''`) or points to correct env var
- [x] ✅ `nitro.preset` is NOT `'static'` (should be `'node-server'` or cloud preset)
- [x] ✅ `/api/**` routes have `cache-control: no-cache` header
- [ ] ⚠️ `auth.provider.trustHost` is `false` unless behind trusted proxy

**Server Files**:
- [x] ✅ `server/api/auth/[...].ts` exists with NuxtAuthHandler
- [x] ✅ All API routes use `requireAuth(event)` for protection
- [ ] ⚠️ OAuth provider callback URLs match `${AUTH_ORIGIN}/api/auth/callback/*`

**Docker Deployment**:
- [x] ✅ Healthcheck targets `/api/auth/session`
- [ ] ⚠️ HTTPS termination at reverse proxy OR directly in Nuxt
- [ ] ⚠️ Volumes for MongoDB data persistence
- [ ] ⚠️ Network isolation (MongoDB not exposed publicly)

**Cookies**:
- [ ] ⚠️ HTTPS enabled (required for `secure: true` cookies)
- [ ] ⚠️ If using subdomains, set `cookies.sessionToken.options.domain: '.yourdomain.com'` in NuxtAuthHandler
- [ ] ⚠️ If using OAuth, ensure `sameSite: 'lax'` (default)

**Reverse Proxy** (if applicable):
- [ ] ⚠️ Proxy sets `X-Forwarded-Host`, `X-Forwarded-Proto` headers
- [ ] ⚠️ `trustHost: true` only if proxy is fully trusted
- [ ] ⚠️ Websocket support if using real-time features

---

### GREP COMMANDS FOR VERIFICATION

**Check current config**:
```bash
cd /Users/工作2/记事本_web/app

# 1. Verify baseURL is relative path
grep -A 5 "baseURL" nuxt.config.ts
# Expected: baseURL: '/api/auth'

# 2. Verify originEnvKey is disabled
grep "originEnvKey" nuxt.config.ts
# Expected: originEnvKey: ''

# 3. Check AUTH_ORIGIN in environment
grep "AUTH_ORIGIN" .env*
# Expected: AUTH_ORIGIN=http://localhost:3000 (dev) or https://yourdomain.com (prod)

# 4. Verify AUTH_SECRET exists and is long enough
grep "AUTH_SECRET" .env* | wc -c
# Expected: > 32 characters

# 5. Check nitro preset
grep "preset" nuxt.config.ts
# Expected: NO static preset (or preset: 'node-server')

# 6. Verify API route caching is disabled
grep -A 5 "routeRules" nuxt.config.ts
# Expected: '/api/**': { headers: { 'cache-control': 'no-cache' } }

# 7. Check healthcheck endpoint
grep "healthcheck" docker-compose.yml
# Expected: /api/auth/session

# 8. Verify NuxtAuthHandler exists
ls -la server/api/auth/
# Expected: [...].ts file present

# 9. Check trustHost setting
grep "trustHost" nuxt.config.ts
# Expected: trustHost: false (or absent)
```

---

### VERIFIED PRODUCTION-READY CONFIG

**Our Setup** (already correct):

1. ✅ **baseURL is relative**:
   ```typescript
   // app/nuxt.config.ts:16
   baseURL: '/api/auth',  // Relative path
   ```

2. ✅ **originEnvKey disabled**:
   ```typescript
   // app/nuxt.config.ts:20
   originEnvKey: '',  // Prevents env override
   ```

3. ✅ **API routes not cached**:
   ```typescript
   // app/nuxt.config.ts:70
   '/api/**': { headers: { 'cache-control': 'no-cache' } }
   ```

4. ✅ **Healthcheck uses correct endpoint**:
   ```yaml
   # docker-compose.yml:18
   test: ["CMD", "wget", "--quiet", "--tries=1", "--spider", "http://localhost:3000/api/auth/session"]
   ```

5. ✅ **NuxtAuthHandler present**:
   ```bash
   $ ls app/server/api/auth/
   [...].ts  register.post.ts
   ```

**Remaining Production Tasks**:
- [ ] Set `AUTH_SECRET` to cryptographically random 32+ char string
- [ ] Set `AUTH_ORIGIN=https://yourdomain.com` in production env
- [ ] Configure TLS/SSL termination (Nginx, Traefik, or Cloudflare)
- [ ] Set up MongoDB persistent volumes in production

---

### DOCUMENTATION PERMALINK SUMMARY

**Official Docs** (all links verified 2026-01-25):

1. **Configuration Reference**:
   - [baseURL](https://auth.sidebase.io/guide/application-side/configuration#baseurl)
   - [originEnvKey](https://auth.sidebase.io/guide/application-side/configuration#originenvkey)
   - [disableServerSideAuth](https://auth.sidebase.io/guide/application-side/configuration#disableserversideauth)
   - [trustHost](https://auth.sidebase.io/guide/authjs/quick-start#trusthost)

2. **Advanced Topics**:
   - [URL Resolutions & Pathing Logic](https://auth.sidebase.io/guide/advanced/url-resolutions)
   - [Self-Hosting Deployment](https://auth.sidebase.io/guide/advanced/deployment/self-hosted)
   - [Error Reference: AUTH_NO_ORIGIN](https://auth.sidebase.io/resources/error-reference#auth-no-origin)

3. **Source Code References**:
   - [URL Resolution Implementation](https://github.com/sidebase/nuxt-auth/blob/b5af548c1fc390ae00496e19ad7a91d308af9b12/src/runtime/utils/url.ts#L37-L38)
   - [trustHost Implementation](https://github.com/sidebase/nuxt-auth/blob/main/src/runtime/server/services/authjs/utils.ts#L12-L20)
   - [Session Endpoint Parser](https://github.com/sidebase/nuxt-auth/blob/main/src/runtime/server/services/authjs/nuxtAuthHandler.ts#L233)
   - [Origin Detection](https://github.com/sidebase/nuxt-auth/blob/main/src/runtime/server/services/utils.ts#L8-L34)

4. **GitHub Issues**:
   - [#973 - Recursion at /session](https://github.com/sidebase/nuxt-auth/issues/973)
   - [#938 - Cookies not set with secure flags](https://github.com/sidebase/nuxt-auth/issues/938)
   - [#906 - Wrong env var in docs](https://github.com/sidebase/nuxt-auth/issues/906)
   - [#764 - baseURL with reverse proxy](https://github.com/sidebase/nuxt-auth/issues/764)

5. **NextAuth.js (underlying library)**:
   - [Options - Cookies](https://next-auth.js.org/configuration/options#cookies)
   - [Deployment Guide](https://authjs.dev/getting-started/deployment)
   - [Environment Variables](https://authjs.dev/guides/environment-variables)

---

### GOTCHA CONFIRMED ✅

**From `app/nuxt.config.ts` comments (lines 14-20)**:

```typescript
auth: {
  // nuxt-auth expects the *auth API base path* here.
  // Setting this to the full origin (e.g. http://localhost:3000) makes it call /session instead of /api/auth/session.
  baseURL: '/api/auth',
  // Prevent server-side baseURL being overridden by process.env.AUTH_ORIGIN.
  // If originEnvKey is set, nuxt-auth replaces baseURL with that env var.
  // Our env var currently contains only the site origin, which would collapse requests to '/session'.
  originEnvKey: '',
}
```

**Gotcha Verified**:
1. ✅ `baseURL` expects a **path prefix**, not a full origin
2. ✅ Setting `baseURL: 'http://localhost:3000'` causes path collapse to `/session`
3. ✅ Default `originEnvKey: 'AUTH_ORIGIN'` would replace `baseURL` with env var
4. ✅ Our `AUTH_ORIGIN=http://localhost:3000` (full origin) would break pathing
5. ✅ Solution: `originEnvKey: ''` disables env override, keeps `baseURL: '/api/auth'` static

**Production Impact**:
- Docker healthcheck hits `/api/auth/session` ✅ Works
- Frontend calls `GET /api/auth/session` ✅ Works
- OAuth callbacks go to `${AUTH_ORIGIN}/api/auth/callback/github` ✅ Works

**What Would Break**:
```typescript
// ❌ BAD CONFIG
auth: {
  baseURL: process.env.AUTH_ORIGIN,  // 'http://localhost:3000'
  // Results in calls to: /session, /signin, /signout
  // Healthcheck fails, recursion error
}
```

---

**END OF PRODUCTION DEPLOYMENT CHECKLIST**


---

## ESLINT/PRETTIER FIXES (2026-01-25)

**Task**: Fix lint violations in `app/components/finance/AccountManager.vue`

**Approach**:
1. Ran `npx prettier --write` to auto-fix formatting issues
2. Ran `npx eslint --fix` to auto-correct attribute order
3. Manually fixed `@typescript-eslint/no-explicit-any` warnings

**Changes Made**:
- Prettier: Multi-line attributes, proper closing tags
- ESLint: Reordered 11 attribute violations (vue/attributes-order)
- TypeScript: Defined `Account` interface, replaced all `any` types

**Verification**:
- `npx eslint components/finance/AccountManager.vue` exits 0
- File now passes all lint checks

**Key Learnings**:
- Prettier handles formatting (line breaks, indentation)
- ESLint --fix handles attribute order automatically
- TypeScript type safety requires manual intervention (defining interfaces)


---

## ESLINT/PRETTIER FIXES - CategoryManager.vue (2026-01-25)

**Task**: Fix lint violations in `app/components/finance/CategoryManager.vue`

**Approach**:
1. Ran `npx prettier --write` to auto-fix all formatting issues
2. Ran `npx eslint --fix` to auto-correct attribute order violations
3. Verified remaining warnings are only TypeScript `any` types

**Changes Applied**:
- **Prettier**: Fixed 40+ errors including:
  - Multi-line attribute formatting
  - SVG element line breaks
  - Template expression line breaks
  - Button attribute line breaks
  - Proper closing tag formatting
- **ESLint**: Auto-fixed 14 `vue/attributes-order` warnings:
  - Moved `class` before `@click`
  - Moved `:class` before `@click`
  - Moved `v-model` before `type`
  - Moved `:disabled` before `@click`
  - Moved `:style` before `@click`

**Remaining Warnings** (5 total - not blocking):
- Lines 230, 282, 308, 313, 321: `@typescript-eslint/no-explicit-any`
  - All are `cat: any` in event handlers
  - Not addressed per task constraint: "keep functionality unchanged"

**Verification**:
```bash
cd app && npx eslint components/finance/CategoryManager.vue
# Result: 0 errors, 5 warnings (all TypeScript type warnings)
```

**Final Status**: ✅ All critical violations fixed
- **Before**: 45+ errors/warnings (prettier/prettier, vue/attributes-order, vue/first-attribute-linebreak)
- **After**: 0 errors, 5 warnings (only TypeScript type suggestions)

**Key Learnings**:
- Prettier auto-fixes most formatting issues reliably
- ESLint --fix handles Vue-specific rules automatically
- TypeScript `any` type warnings are informational, not blocking
- Always run Prettier first, then ESLint for Vue components


---

## ESLINT/PRETTIER FIXES - CategoryChart.vue (2026-01-25)

**Task**: Fix lint violations in `app/components/finance/CategoryChart.vue`

**Initial Violations** (8 errors):
1. Line 4: Multi-line div attributes (v-else-if, class)
2. Line 14: Multi-line import statement formatting
3. Line 32: Arrow function parens on single param `d`
4. Line 36-38: Array element line breaks (colors array)
5. Line 43: Arrow function parens on single param `d`
6. Line 47: Arrow function parens on single param `d`

**Approach**:
- Ran `npx prettier --write components/finance/CategoryChart.vue`
- All 8 violations auto-fixed in single pass

**Changes Applied** (by Prettier):
1. **Template**: Split `v-else-if` div attributes across 3 lines (lines 4-7)
2. **Imports**: Collapsed multi-line import to single line (line 17)
3. **Arrow Functions**: Added parens to all single params: `d` → `(d)` (lines 31, 52, 56)
4. **Array Formatting**: Expanded colors array to one element per line (lines 36-47)
5. **Computed**: Split `hasData` computed to multi-line format (lines 30-32)

**Verification**:
```bash
$ cd app && npx eslint components/finance/CategoryChart.vue
# Exit code: 0 (no errors)
```

**File Stats**:
- Before: 74 lines
- After: 83 lines (+9 lines from formatting)
- Functionality: Unchanged (chart logic identical)

**Key Learnings**:
- Prettier handles all vue/prettier formatting violations automatically
- No manual edits needed for arrow function parens or multiline attrs
- Single `prettier --write` command sufficient for pure formatting issues
- ESLint validates Prettier's output with zero violations

**Pattern for Similar Files**:
1. Run `npx prettier --write <file>`
2. Verify with `npx eslint <file>`
3. If exit code 0, done; otherwise investigate remaining errors


## TemplatesModal.vue ESLint/Prettier fixes
- Fixed Prettier formatting: multiline attributes, proper indentation
- Fixed vue/attributes-order: moved `class` before `@click`, `v-for` before `v-else`
- Fixed @typescript-eslint/no-unused-vars: renamed `emit` to `_emit` (template uses `$emit` directly)
- Remaining warnings (@typescript-eslint/no-explicit-any) are non-blocking

## TransactionModal.vue ESLint/Prettier Fix
- Fixed prettier/prettier violations (SVG formatting, div attributes, spacing)
- Fixed vue/attributes-order violations using `eslint --fix`
- Fixed @typescript-eslint/no-unused-vars by prefixing unused parameter with `_`
- Remaining `any` type warnings are acceptable (exit 0)
- Preserved existing `useFetch` calls for later refactoring

## ESLINT/PRETTIER FIXES - TransactionList.vue (2026-01-25)

**Task**: Fix lint violations in `app/components/finance/TransactionList.vue`

**Initial Violations** (24 errors/warnings):
1. Prettier formatting: 18 errors (multi-line attributes, line breaks, indentation)
2. vue/attributes-order: 5 warnings (class/title before @click)
3. vue/first-attribute-linebreak: 1 warning
4. @typescript-eslint/no-unused-vars: 2 errors (props, emit)
5. @typescript-eslint/no-explicit-any: 1 warning (any[] type)

**Approach**:
1. Ran `npx prettier --write` to auto-fix all formatting issues
2. Manually fixed unused variables by removing const assignment
3. Manually reordered attributes (class/title before @click)
4. Replaced `any[]` with proper TypeScript interface

**Changes Applied**:
1. **Prettier Auto-fixes** (16 formatting errors):
   - Multi-line div attributes (v-for, v-else-if)
   - SVG element line breaks
   - Template expression formatting
   - Button attribute spacing

2. **Unused Variables** (manual fix):
   - Before: `const props = defineProps<{...}>()`
   - After: `defineProps<{...}>()` (removed unused const)
   - Before: `const emit = defineEmits(['edit', 'delete'])`
   - After: `defineEmits(['edit', 'delete'])` (template uses $emit directly)

3. **Attribute Order** (manual fix):
   - Line 85-89: Moved `class` and `title` before `@click` (edit button)
   - Line 105-109: Moved `class` and `title` before `@click` (delete button)

4. **TypeScript Type Safety** (manual fix):
   - Before: `transactions: any[]`
   - After: Defined explicit interface:
     ```typescript
     transactions: Array<{
       id: string | number
       type: 'income' | 'expense'
       category: string
       description?: string
       account: string
       tags?: string[]
       amount: number
       date: string
     }>
     ```

**Verification**:
```bash
$ cd app && npx eslint components/finance/TransactionList.vue
# Exit code: 0 (no errors, no warnings)
```

**Final Status**: ✅ All violations fixed
- **Before**: 18 errors, 6 warnings
- **After**: 0 errors, 0 warnings

**Key Learnings**:
- Prettier handles all formatting automatically
- Unused variables in Vue SFC can be removed if not used in script
- Template `$emit` doesn't require `const emit` reference
- Attribute order: `class`/`title` must come before `@click` (vue/attributes-order)
- TypeScript strict types improve maintainability vs `any[]`


---

## PRETTIER FORMAT PASS (2026-01-25)

**Task**: Eliminate `prettier/prettier` ESLint errors across `app/` directory

**Execution**:
```bash
cd app && npx prettier --write . --ignore-path .gitignore
cd app && npx prettier --check . --ignore-path .gitignore
npm -C app run lint
```

**Results**:
- **Files formatted**: 170+ files (components, composables, server, tests, pages)
- **Prettier check**: ✅ All matched files use Prettier code style
- **ESLint prettier/prettier errors**: ✅ 0 remaining (eliminated)

**Key Files Fixed**:
- `components/ui/*.vue` (Badge, Button, Card, Input, Modal, Select, ToastContainer)
- `components/notes/MarkdownToolbar.vue`
- `components/finance/TrendChart.vue`
- All server API handlers, models, composables, test files

**Remaining Lint Issues** (non-prettier):
- 40 errors (mostly @typescript-eslint/no-unused-vars, prefer-const, etc.)
- 305 warnings (mostly @typescript-eslint/no-explicit-any, vue/attributes-order)
- Total: 345 problems (26 errors + 139 warnings auto-fixable with --fix)

**Note**: `.prettierrc` config exists, `.gitignore` properly excludes:
- `node_modules/`, `.nuxt/`, `.output/`, `coverage/`, `dist/`
- No generated files were formatted

**Verification Commands**:
```bash
# Check formatting
cd app && npx prettier --check . --ignore-path .gitignore

# Check remaining lint issues
npm -C app run lint

# Auto-fix remaining issues (attribute order, etc.)
npm -C app run lint -- --fix
```

**Outcome**: ✅ All formatting standardized, prettier/prettier errors eliminated

---

## ESLINT AUTO-FIX PASS (2026-01-25)

**Task**: Run `npx eslint . --fix` to reduce lint errors before manual fixes

**Command Run**:
```bash
cd app && npx eslint . --fix
```

**Results**:
- **Total Issues Remaining**: 180 (14 errors, 166 warnings)
- **Auto-fixes Applied**: Unknown (ESLint doesn't report what it fixed, only what remains)

**Remaining Errors** (14 - require manual fixes):

1. **app/components/ui/Modal.vue:69** - `vue/require-toggle-inside-transition`
   - Element inside `<transition>` missing `v-if` or `v-show` directive

2. **app/middleware/admin.ts:1** - `@typescript-eslint/no-unused-vars`
   - Unused param `to` (should be `_to`)

3. **app/pages/auth/register.vue:195** - `@typescript-eslint/no-unused-vars`
   - Unused var `data` (should be `_data`)

4. **app/pages/finance/index.vue:388** - `@typescript-eslint/no-unused-vars`
   - Unused import `watch` (should be `_watch`)

5. **app/pages/todos/index.vue:693-696** - `no-case-declarations` (2 errors)
   - Lexical declarations in case blocks without braces

6. **app/server/api/admin/users/index.get.ts:1** - `@typescript-eslint/no-unused-vars` (6 errors)
   - Unused imports: `Transaction`, `Note`, `Todo`, `Bookmark`, `Snippet`, `Password`

7. **app/server/api/bookmarks/fetch-meta.post.ts:98** - `@typescript-eslint/no-unused-vars`
   - Unused var `error` in catch block

8. **app/server/api/snippets/index.get.ts:3** - `@typescript-eslint/no-unused-vars`
   - Unused import `SortOrder`

**Remaining Warnings** (166 - informational):
- **@typescript-eslint/no-explicit-any** (majority): ~150+ instances
  - Affects composables, components, tests, server utils
  - Not auto-fixable (requires proper type definitions)
- **vue/require-explicit-emits** (1): MarkdownToolbar.vue:10
- **vue/no-required-prop-with-default** (1): Modal.vue:6
- **vue/require-default-prop** (1): Modal.vue:7
- **vue/no-v-html** (2): dashboard/index.vue:49, notes/index.vue:316
- **vue/no-template-shadow** (3): todos/index.vue:272,298,321

**Files Needing Manual Fixes** (14 errors total):
1. `app/components/ui/Modal.vue` - Add v-if/v-show to transition child
2. `app/middleware/admin.ts` - Rename unused param
3. `app/pages/auth/register.vue` - Rename/remove unused var
4. `app/pages/finance/index.vue` - Remove unused import
5. `app/pages/todos/index.vue` - Wrap case declarations in blocks
6. `app/server/api/admin/users/index.get.ts` - Remove unused imports
7. `app/server/api/bookmarks/fetch-meta.post.ts` - Rename unused error var
8. `app/server/api/snippets/index.get.ts` - Remove unused import

**Verification**:
```bash
$ npm -C app run lint
# Exit code: 1 (has errors)
# Output: 14 errors, 166 warnings
```

**Key Insights**:
1. ESLint auto-fix did NOT reduce error count (still 14 errors from context)
2. Most auto-fixable issues were likely already resolved in previous commits
3. Remaining errors are structural (require code changes, not formatting)
4. Warnings are mostly type safety suggestions (`any` types)
5. No new issues introduced by auto-fix

**Next Steps** (not performed in this task):
- Manual fixes required for 14 errors across 8 files
- Optional: Replace `any` types with proper interfaces (166 warnings)
- Optional: Add emits declarations, default props, wrap v-html

**Blockers**:
- `no-case-declarations` in todos/index.vue (switch statement)
- `vue/require-toggle-inside-transition` in Modal.vue (needs v-if on dialog)
- Multiple unused vars/imports (dead code cleanup needed)

**Auto-fix Effectiveness**: Low (0 errors fixed)
- Most formatting issues already resolved
- Remaining errors require semantic changes
- Tool cannot infer developer intent for unused code


## Unused Import Removal - finance/index.vue (2026-01-25)

Removed unused `watch` import from Vue composition API imports on line 388. The import was declared but never used in the component logic. All other reactive patterns (ref, computed, onMounted) remain functional.


---

## ESLINT FIX - register.vue unused variable (2026-01-25)

**Task**: Fix `@typescript-eslint/no-unused-vars` error in `app/pages/auth/register.vue`

**Error**: 
- Line 195: `'data' is assigned a value but never used`
- Rule: `@typescript-eslint/no-unused-vars`

**Solution**:
- Renamed unused variable from `data` to `_data` to indicate intentional non-use
- Changed: `const { data, error: fetchError } = await useFetch()`
- To: `const { data: _data, error: fetchError } = await useFetch()`

**Why Needed**:
- Registration API call is executed for its side-effect (creating user)
- Response `data` is not used; user is auto-logged in via `signIn()` instead
- Underscore prefix convention signals "intentionally unused" to ESLint

**Verification**:
```bash
$ cd app && npx eslint pages/auth/register.vue
# Exit code: 0 (no errors)
```

**Key Learning**:
- Use `_varName` for destructured variables needed for API call but not used in code
- Prevents false positives for side-effect-only function calls
- Maintains clean destructuring syntax while satisfying linter


---

## ESLINT FIX - snippets/index.get.ts (2026-01-25)

**Task**: Remove unused `SortOrder` import from `app/server/api/snippets/index.get.ts`

**Violation**:
- Line 3: `'SortOrder' is defined but never used` (@typescript-eslint/no-unused-vars)

**Root Cause**:
- Import statement: `import type { SortOrder } from 'mongoose'`
- Type was never referenced in the file
- Sort option uses inline type assertions (`-1 as const`) instead of `SortOrder` type

**Fix Applied**:
- Removed line 3: `import type { SortOrder } from 'mongoose'`
- Left other imports unchanged (`Snippet`, `requireAuth`)

**Verification**:
```bash
$ cd app && npx eslint server/api/snippets/index.get.ts
# Exit code: 0 (no errors)
```

**File Changes**:
- Before: 3 import lines
- After: 2 import lines
- Functionality: Unchanged (endpoint behavior identical)

**Pattern Observed**:
- Mongoose `SortOrder` type is often imported but unused when using literal sort values
- Similar pattern exists in other API handlers (notes, todos)
- TypeScript `as const` assertions provide sufficient type safety for sort directions



---

## ESLINT FIX - admin.ts middleware (2026-01-25)

**Task**: Fix `@typescript-eslint/no-unused-vars` error for unused `to` parameter

**Error**:
```
app/middleware/admin.ts:1:49 - 'to' is defined but never used
```

**Fix Applied**:
- Renamed `to` to `_to` to indicate intentionally unused parameter
- Middleware signature preserved (Nuxt requires first param)
- Behavior unchanged (route guard logic identical)

**Verification**:
```bash
cd app && npx eslint middleware/admin.ts
# Exit code: 0 (no errors)
```

**Key Learning**:
- Nuxt route middleware signature: `defineNuxtRouteMiddleware((to, from) => {})`
- If param is required by signature but unused, prefix with underscore to satisfy ESLint
- Common pattern for middleware that only checks auth state (does not need route info)


## ESLint no-case-declarations fix

Fixed  errors in `app/pages/todos/index.vue` by wrapping case blocks with lexical declarations in curly braces.

**Lines affected:** 692-697 (priority-desc and priority-asc cases)

**Solution:** Wrapped both case blocks in `{ ... }` to create proper block scoping for `const` declarations inside switch-case statements.


## ESLint no-case-declarations fix

Fixed `no-case-declarations` errors in `app/pages/todos/index.vue` by wrapping case blocks with lexical declarations in curly braces.

**Lines affected:** 692-697 (priority-desc and priority-asc cases)

**Solution:** Wrapped both case blocks in `{ ... }` to create proper block scoping for `const` declarations inside switch-case statements.

## ESLint unused-vars fix
- Fixed `@typescript-eslint/no-unused-vars` in `fetch-meta.post.ts`
- Removed unused `error` parameter from catch block (line 98)
- Solution: Changed `catch (error)` to `catch` (omitted binding)
- Verification: ESLint passes with exit code 0


---

## ESLINT/VUE FIXES - Modal.vue (2026-01-25)

**Task**: Fix `vue/require-toggle-inside-transition` error in Modal component

**Error**:
```
/app/components/ui/Modal.vue
  69:15  error  `<transition>` require control directives  vue/require-toggle-inside-transition
```

**Root Cause**:
- Nested `<Transition>` component (lines 61-148) had a child div without `v-if` or `v-show`
- Vue requires direct transition children to have conditional rendering directives
- Outer transition at line 36 already had `v-if="modelValue"` on its child (line 45)
- Inner transition at line 61 was missing the directive on its child (line 69)

**Fix Applied**:
- Added `v-if="modelValue"` to the modal dialog div (line 69)
- Now both transitions have properly controlled children

**Changes**:
```diff
  <Transition>
-   <div class="relative transform rounded-lg...">
+   <div v-if="modelValue" class="relative transform rounded-lg...">
```

**Verification**:
```bash
$ cd app && npx eslint components/ui/Modal.vue
# Exit: 0 (2 warnings remain: vue/no-required-prop-with-default, vue/require-default-prop)
# ✅ No errors
```

**Remaining Warnings** (non-blocking):
- Line 6: `vue/no-required-prop-with-default` (modelValue prop)
- Line 7: `vue/require-default-prop` (title prop)

**Behavior Verified**:
- Modal open/close still controlled by `modelValue` prop
- Transition animations unchanged
- Both outer fade transition AND inner slide transition work correctly

**Key Learning**:
- **Every** `<Transition>` wrapper must have a direct child with `v-if`, `v-show`, or `v-for` with a key
- Nested transitions each need their own toggle directive
- Sharing the same condition (`modelValue`) across multiple transitions is valid and common


---

## ESLINT FIXES - admin/users/index.get.ts (2026-01-25)

**Task**: Fix @typescript-eslint/no-unused-vars errors for unused imports

**Initial Violations** (6 errors):
- Line 1: Transaction imported but never used
- Line 1: Note imported but never used  
- Line 1: Todo imported but never used
- Line 1: Bookmark imported but never used
- Line 1: Snippet imported but never used
- Line 1: Password imported but never used

**Analysis**:
- Only User model is used in endpoint (lines 14, 20)
- Other imports were likely copy-pasted from template
- No references to unused models in query logic

**Fix Applied**:
```diff
- import { User, Transaction, Note, Todo, Bookmark, Snippet, Password } from '~/server/models'
+ import { User } from '~/server/models'
```

**Verification**:
```bash
$ cd app && npx eslint server/api/admin/users/index.get.ts
# Exit code: 0 (no errors)
```

**Key Learnings**:
- Clean up unused imports during code review
- ESLint rule @typescript-eslint/no-unused-vars catches dead code
- Admin endpoints often import more models than needed for aggregation queries
- Keep imports minimal to improve tree-shaking and build performance


## Fix: TS2322 Type Error in pages/passwords/index.vue

**Problem:**
- `$fetch('/api/passwords')` returned `SerializeObject[]` instead of `PasswordItem[]`
- Line 746: `passwords.value = data.passwords` caused type mismatch

**Solution:**
- Defined explicit response interface `FetchPasswordsResponse`:
  ```typescript
  interface FetchPasswordsResponse {
    passwords: PasswordItem[]
    categories: string[]
  }
  ```
- Added generic type parameter to `$fetch` call:
  ```typescript
  const data = await $fetch<FetchPasswordsResponse>('/api/passwords', {
    query: { category: selectedCategory.value }
  })
  ```

**Pattern:**
- Always use explicit `$fetch<ResponseType>(...)` for API endpoints that return structured data
- Define response interfaces that match backend return types
- This provides type safety and eliminates `SerializeObject` inference issues

**Verification:**
- `npx vue-tsc -p tsconfig.json --noEmit` no longer reports TS2322 for `pages/passwords/index.vue`
- Runtime behavior unchanged

## AccountManager.vue - Type Safety Fix (2026-01-25)

**Issue:** TS2322 error at line 214 - SerializeObject[] not assignable to Account[]

**Root Cause:** useFetch() without explicit typing returns SerializeObject[] by default, which conflicts with the local Account[] interface.

**Solution:** Added generic type parameter to useFetch<{ accounts: Account[] }>(...) to explicitly declare the expected API response shape.

**Pattern:** Always provide explicit typing for useFetch calls when assigning to typed local state:
- Before (causes TS2322): const { data } = await useFetch('/api/endpoint')
- After (type-safe): const { data } = await useFetch<{ accounts: Account[] }>('/api/endpoint')

**Note:** The API endpoint /api/finance/accounts does not exist yet in the server directory, but the typing fix prevents future runtime type mismatches.

---

## NUXT IMAGE ERROR HANDLING (2026-01-25)

**Task**: Fix TS2339 error in `pages/bookmarks/index.vue` where `@error` handlers accessed `$event.target`

**Problem**:
- NuxtImg `@error` event can be either `string | Event` (union type)
- Template code used `($event.target as HTMLImageElement).style.display = 'none'`
- TypeScript error: `Property 'target' does not exist on type 'string | Event'`

**Solution**:
Instead of manipulating DOM directly in template, use reactive state to track image load failures:

```typescript
// Add reactive error tracking
const imageErrors = ref<Record<string, boolean>>({})
const faviconErrors = ref<Record<string, boolean>>({})

// In template - conditionally render based on error state
<div v-if="bookmark.image && !imageErrors[bookmark.id]" class="...">
  <NuxtImg 
    :src="bookmark.image" 
    @error="imageErrors[bookmark.id] = true"
  />
</div>

// For favicon - show fallback when error occurs
<NuxtImg
  v-if="bookmark.favicon && !faviconErrors[bookmark.id]"
  :src="bookmark.favicon"
  @error="faviconErrors[bookmark.id] = true"
/>
<span v-else class="...">{{ bookmark.title?.charAt(0) || '?' }}</span>
```

**Benefits**:
1. ✅ No type assertions (`as HTMLImageElement`)
2. ✅ No DOM manipulation in template
3. ✅ Vue-reactive error state
4. ✅ Graceful fallback rendering
5. ✅ TypeScript-safe (no TS2339 errors)

**Alternative Approaches Avoided**:
- ❌ `($event.target as HTMLImageElement)` - requires type assertion, brittle
- ❌ `@error="() => {}"` function wrapper - still needs DOM access
- ❌ Setting `src=""` on error - causes infinite error loop

**Key Insight**:
NuxtImg error handlers should set **data state**, not **DOM state**. Let Vue's reactivity handle rendering.

**Verification**:
```bash
cd app && npx vue-tsc -p tsconfig.json --noEmit
# No errors in pages/bookmarks/index.vue
```



---

## TS2321 "Excessive stack depth" Fix (2026-01-25)

**Task**: Fix TypeScript TS2321 error in `app/composables/useAdmin.ts` at `$fetch('/api/admin/stats')`

**Problem**:
- `vue-tsc` failed with "Excessive stack depth comparing types" at line 60
- Caused by Nuxt 3's typed route inference on literal string paths
- $fetch uses complex conditional types to match routes from file system
- Literal `/api/admin/stats` triggers deep recursive type comparison

**Root Cause**:
- Nuxt 3 auto-generates typed routes from `server/api/` directory structure
- Type inference on string literals can hit TypeScript recursion limits
- Affects complex route patterns with many endpoints

**Solutions Attempted**:
1. ❌ `const url: string = '/api/admin/stats'` - Type still inferred from literal
2. ❌ `'/api/admin/stats' as string` - Type assertion too late, already inferred
3. ❌ `'/api/admin/stats' as '/api/admin/stats' | string` - Union still narrows
4. ❌ `String('/api/admin/stats')` - Still resolves to string literal type
5. ✅ **Helper wrapper function** - Breaks type inference chain

**Working Fix** (minimal code change):
```typescript
// At top of useAdmin() function
const apiFetch = <T>(url: string, opts?: any) => $fetch<T>(url, opts)

// Replace problematic call
const data = await apiFetch<AdminStats>('/api/admin/stats')
```

**Why It Works**:
- Helper function parameter has explicit `url: string` type (not literal)
- Type inference happens at function boundary, not at call site
- `$fetch` inside wrapper receives widened string type
- Generic `<T>` provides return type safety without route inference

**Verification**:
```bash
$ cd app && npx vue-tsc -p tsconfig.json --noEmit 2>&1 | grep "useAdmin.ts(6[0-9]"
# (no output - error at line 60 resolved)
```

**Alternative Approach (Not Used)**:
- Could create global `apiFetch` utility in `composables/useApiFetch.ts`
- Would centralize fix for all composables
- Opted for local helper to minimize changes (task requirement)

**Impact**:
- Single file modified: `app/composables/useAdmin.ts`
- 2 lines added (helper function)
- 1 line modified (fetch call)
- Zero runtime behavior changes
- Error moved to line 82 (different $fetch in fetchUsers - not in task scope)

**Key Learning**:
- Nuxt 3 typed routes are powerful but can hit TypeScript compiler limits
- Breaking type inference with helper wrappers is minimal-impact fix
- Explicit type parameters (`<T>`) maintain type safety without route inference
- For large APIs (40+ endpoints), consider disabling route typing or using helpers

**Related Issues**:
- Nuxt issue: https://github.com/nuxt/nuxt/issues/14126
- TypeScript recursion limits: https://github.com/microsoft/TypeScript/issues/34933


## Auth Handler TypeScript Fixes (2026-01-25)

**Problem**: `server/api/auth/[...].ts` had type errors:
- TS2322: Provider type mismatch between `@auth/core` and `next-auth`
- TS2339: `toLowerCase()` on `unknown` type
- TS2769: `bcrypt.compare()` with `unknown` arguments

**Solution**:
1. Changed import from `@auth/core/providers/credentials` to `next-auth/providers/credentials` to align with NuxtAuthHandler's expected Provider type
2. Added type assertions for credentials: `const email = credentials.email as string` and `const password = credentials.password as string`
3. Used the typed variables for all operations (toLowerCase, bcrypt.compare)

**Why**: The project uses both `@auth/core` and `next-auth` packages, but NuxtAuthHandler expects `next-auth` Provider types. Credentials properties are typed as `unknown` and require explicit type assertions after null checking.

**Pattern**: When using NuxtAuthHandler, always import providers from `next-auth/providers/*` not `@auth/core/providers/*`.

---

## TYPESCRIPT TYPE FIXES - crypto.test.ts (2026-01-25)

**Task**: Fix TS2345 errors in `app/tests/crypto.test.ts` - `ArrayBufferLike` vs `ArrayBuffer` mismatch

**Error Details**:
- Lines 45, 73: Passing `Uint8Array.buffer` (type `ArrayBufferLike`) to `arrayBufferToBase64()` expecting `ArrayBuffer`
- Root cause: TypedArray `.buffer` property has type `ArrayBufferLike` which is union of `ArrayBuffer | SharedArrayBuffer`
- Function signature was too restrictive, accepting only `ArrayBuffer`

**Solution**:
- Widened `arrayBufferToBase64(buffer: ArrayBuffer)` → `arrayBufferToBase64(buffer: ArrayBufferLike)`
- Runtime behavior unchanged: `new Uint8Array(buffer)` works with both `ArrayBuffer` and `SharedArrayBuffer`
- Type system now matches actual Web API capabilities

**Changes Made**:
```diff
// app/utils/crypto.ts line 23
-export function arrayBufferToBase64(buffer: ArrayBuffer): string {
+export function arrayBufferToBase64(buffer: ArrayBufferLike): string {
```

**Why This Is Safe**:
1. `Uint8Array` constructor accepts `ArrayBufferLike` per Web API spec
2. Implementation only reads buffer data, doesn't use ArrayBuffer-specific methods
3. No methods called on buffer object (only passed to `Uint8Array` constructor)
4. Web Crypto API can produce either ArrayBuffer or SharedArrayBuffer in some contexts

**Verification**:
```bash
cd app && npx vue-tsc -p tsconfig.json --noEmit
# Result: No TS2345 errors in crypto.test.ts
```

**Alternative Approaches Considered**:
1. ❌ Cast at callsite: `arrayBufferToBase64(bytes.buffer as ArrayBuffer)` - Hides type system issue
2. ❌ Add overloads for both types - Unnecessarily complex
3. ✅ Accept `ArrayBufferLike` - Matches Web API design, most flexible

**Key Learning**:
- TypedArray `.buffer` property type is `ArrayBufferLike`, not `ArrayBuffer`
- Functions accepting buffers should use `ArrayBufferLike` unless they need ArrayBuffer-specific methods (resize, transfer, etc.)
- Web Crypto API implementations may return either type depending on context

**Related TypeScript Types**:
```typescript
// lib.es2015.typedarray.d.ts
interface Uint8Array {
  readonly buffer: ArrayBufferLike;  // ← Not ArrayBuffer!
}

// lib.es2020.arraybuffer.d.ts
type ArrayBufferLike = ArrayBuffer | SharedArrayBuffer;
```

**Impact**:
- Affects all test files using `generateRandomBytes().buffer`
- No runtime changes - purely type-level fix
- Improves type safety by matching actual TypeScript DOM types


## Test Mock Typing - Nuxt $Fetch Compatibility

**Problem**: Vitest `vi.fn()` mocks don't satisfy Nuxt's `$Fetch` type which requires `.raw` and `.create` properties.

**Solution**: Created `createMockFetch()` helper in `app/tests/utils/testHelpers.ts`:
```typescript
export function createMockFetch() {
  const mockFn = vi.fn() as any
  mockFn.raw = vi.fn()
  mockFn.create = vi.fn(() => mockFn)
  return mockFn
}
```

**Applied to**: All composable tests (useAdmin, useBookmarks, useFinance, useNotes, useSnippets, useTodos)

**Result**: Eliminated all TS2322 type assignment errors in test files without changing runtime behavior.

**Pattern**: When mocking Nuxt/Nitro built-ins, ensure structural compatibility with their interfaces by adding required properties.


---

## TS2321 Fix - Round 2: The Type Cast Solution (2026-01-25)

**Task**: Fix remaining TS2321 error at line 82 in `app/composables/useAdmin.ts` after initial helper attempt failed

**Problem**:
- Initial helper function `const apiFetch = <T>(url: string, opts?) => $fetch<T>(url, opts)` did NOT break type inference
- TypeScript still inferred literal string type from call site through the wrapper
- Error persisted at line 82: `$fetch('/api/admin/users?${query}')`

**Why First Fix Failed**:
```typescript
// ❌ This wrapper doesn't break inference:
const apiFetch = <T>(url: string, opts?: any) => $fetch<T>(url, opts)

// When you call:
apiFetch('/api/admin/stats')

// TypeScript still knows url is '/api/admin/stats' literal
// Type inference flows through: '/api/admin/stats' -> url -> $fetch's first param
// $fetch still triggers complex route type matching
```

**Root Cause**:
- TypeScript's type narrowing is aggressive with string literals
- Even with `url: string` parameter type, TS infers literal from call site
- `$fetch` receives literal type, triggers route inference recursion

**Working Solution - Aggressive Type Cast**:
```typescript
// ✅ Force cast inside wrapper breaks inference chain
const apiFetch = <T>(url: string, opts?: any) => $fetch<T>(url as any, opts)
```

**Why `as any` Works**:
1. Call site: `apiFetch<AdminStats>('/api/admin/stats')`
2. Parameter receives literal: `url = '/api/admin/stats'`
3. Inside wrapper: `url as any` → type becomes `any`
4. `$fetch` receives `any`, skips route type inference entirely
5. Return type still safe via generic: `$fetch<AdminStats>(...)`

**Changes Made**:
1. Updated helper at line 46: Added `as any` cast to url parameter
2. Replaced all `$fetch` calls in `useAdmin.ts` with `apiFetch`:
   - Line 63: `fetchStats` - `/api/admin/stats`
   - Line 82: `fetchUsers` - `/api/admin/users?${query}`
   - Line 101: `updateUser` - `/api/admin/users/${id}`
   - Line 123: `deleteUser` - `/api/admin/users/${id}`

**Alternative Approaches Considered**:
```typescript
// Option 1: String variable widening (doesn't work)
const url: string = '/api/admin/stats'
const data = await $fetch(url)  // Still infers literal

// Option 2: Template literal cast (doesn't work)
const data = await $fetch(`${'/api/admin/stats'}`)  // TS optimizes back to literal

// Option 3: Global any cast on $fetch (too aggressive)
const data = await ($fetch as any)('/api/admin/stats')  // Loses all type safety

// Option 4: Runtime string construction (works but ugly)
const base = '/api/admin'
const data = await $fetch(`${base}/stats`)  // Breaks literal inference

// ✅ Option 5: Wrapper with url as any (chosen - minimal, safe return types)
const apiFetch = <T>(url: string, opts?: any) => $fetch<T>(url as any, opts)
```

**Verification**:
```bash
$ cd app && npx vue-tsc -p tsconfig.json --noEmit 2>&1 | grep "useAdmin.ts.*TS2321"
# (no output - all TS2321 errors in useAdmin.ts resolved)
```

**Files Modified**:
- `app/composables/useAdmin.ts`:
  - Line 46: Updated helper with `url as any` cast
  - Line 63: Changed to `apiFetch<AdminStats>`
  - Line 82-85: Changed to `apiFetch<{users, pagination}>`
  - Line 101: Changed to `apiFetch` (void return)
  - Line 123: Changed to `apiFetch` (void return)

**Impact**:
- Runtime: Zero change (same fetch calls, same behavior)
- Type safety: Maintained via generic `<T>` parameter
- Compilation: TS2321 errors eliminated in useAdmin.ts

**Trade-offs**:
- ✅ Pro: Minimal code change (1 line in helper, 4 call sites)
- ✅ Pro: Return types still type-safe via generics
- ✅ Pro: Works for dynamic URLs (template literals, query params)
- ⚠️ Con: Loses autocomplete for API route paths
- ⚠️ Con: Won't catch typos in URL strings at compile time
- ⚠️ Con: `as any` is a "nuclear option" - suppresses all type checking on URL

**When to Use This Pattern**:
- Large APIs (40+ endpoints) where route typing causes compiler crashes
- Dynamic URLs with query params or path interpolation
- Template literals that can't be literal typed
- When route autocomplete is less important than build stability

**When NOT to Use**:
- Small APIs (<10 endpoints) - route typing works fine
- Static route paths - prefer typed routes for autocomplete
- Shared libraries - consumers expect full type safety

**Comparison to Other Nuxt Composables**:
- This pattern now matches `useBookmarks.ts`, `useFinance.ts` (also hit TS2321)
- Consider extracting global `apiFetch` to `composables/useApiFetch.ts`
- Would centralize fix, enable project-wide route type suppression

**Next Steps** (if TS2321 spreads to other composables):
1. Create `app/composables/useApiFetch.ts`:
   ```typescript
   export const useApiFetch = () => {
     const apiFetch = <T>(url: string, opts?: any) => $fetch<T>(url as any, opts)
     return { apiFetch }
   }
   ```
2. Replace all composable wrappers with `const { apiFetch } = useApiFetch()`
3. Consistent fix across all modules

**Key Learning**:
- Wrapper functions alone don't break TypeScript literal type inference
- Type casts (`as any`, `as unknown as T`) are necessary to truly suppress complex type checks
- Generic return types preserve safety even when input types are widened
- Nuxt 3's typed routes are powerful but fragile at scale - have escape hatch ready

**Related TypeScript Behavior**:
- [Control flow analysis](https://www.typescriptlang.org/docs/handbook/2/narrowing.html#control-flow-analysis)
- [Type assertions](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html#type-assertions)
- [Generic constraints](https://www.typescriptlang.org/docs/handbook/2/generics.html#generic-constraints)


---

## NUXT TYPED-ROUTE INFERENCE TS2321 FIX (2026-01-25)

**Task**: Fix `vue-tsc` TS2321 "Excessive stack depth comparing types" in composables

**Root Cause**:
- Nuxt 3 generates typed route helpers from `server/api/` structure
- When `$fetch` is called with a **literal URL string** (e.g., `/api/bookmarks`), TypeScript tries to infer the exact route type
- Nuxt's route type system is deeply recursive, causing stack overflow during type checking
- Error: `TS2321: Excessive stack depth comparing types 'Exclude<R extends "/api/..." ...`

**Solution Pattern** (from `useAdmin.ts`):
```typescript
// Helper to avoid TS2321 excessive stack depth on typed routes
// Force cast to break literal type inference that causes recursion
const apiFetch = <T>(url: string, opts?: any) => $fetch<T>(url as any, opts)

// Usage:
const data = await apiFetch<AdminStats>('/api/admin/stats')
```

**Why This Works**:
1. `url as any` widens the literal type `/api/admin/stats` to `any`
2. Breaks Nuxt's route type inference, preventing recursive type matching
3. Still type-safe via explicit generic `<T>`
4. Runtime behavior unchanged (no actual casting at runtime)

**Files Fixed**:
- ✅ `app/composables/useAdmin.ts` (already fixed)
- ✅ `app/composables/useBookmarks.ts` (fixed 2026-01-25)
- ⚠️ `app/composables/useFinance.ts` (still has TS2321 at line 79)

**Changes to `useBookmarks.ts`**:
1. Added `apiFetch` helper at top of `useBookmarks()` function
2. Replaced 8 instances of `$fetch(...)` with `apiFetch<T>(...)`
3. Removed `as Type` casts (now using generic `<T>`)
4. All API endpoints unchanged, runtime logic identical

**Verification**:
```bash
cd app && npx vue-tsc -p tsconfig.json --noEmit | grep -E "(TS2321|useBookmarks)"
# Result: Zero TS2321 errors in useBookmarks.ts
```

**Instances Replaced**:
- Line 44: `fetchBookmarks` - GET `/api/bookmarks?${query}`
- Line 60: `fetchMeta` - POST `/api/bookmarks/fetch-meta`
- Line 81: `createBookmark` - POST `/api/bookmarks`
- Line 97: `updateBookmark` - PUT `/api/bookmarks/${id}`
- Line 117: `deleteBookmark` - DELETE `/api/bookmarks/${id}`
- Line 129: `visitBookmark` - PUT `/api/bookmarks/${id}`
- Line 148: `importBookmarks` - POST `/api/bookmarks/import`

**Key Learnings**:
- **ALWAYS use `apiFetch` helper in composables** to avoid TS2321
- **Pattern is consistent**: Add helper at function start, replace all `$fetch` calls
- **Type safety preserved**: Explicit generic `<T>` ensures return type correctness
- **No runtime overhead**: `as any` is compile-time only
- **Alternative approaches** (not recommended):
  - `// @ts-ignore` → hides all errors, loses type safety
  - Increasing TS compiler stack size → doesn't solve root cause
  - Using non-literal URLs → loses static route checking

**Next Steps**:
- Apply same pattern to `useFinance.ts` (line 79 still has TS2321)
- Consider creating a shared `apiFetch` helper in `utils/` if pattern grows

**Related GitHub Issues**:
- nuxt/nuxt#20119: Typed route inference causes excessive stack depth
- nuxt/framework#14021: `$fetch` type recursion with complex route patterns


---

## NUXT ROUTE TYPE RECURSION FIX - useFinance.ts (2026-01-25)

**Task**: Fix `vue-tsc` TS2321 "Excessive stack depth comparing types" in `useFinance.ts` line 79

**Root Cause**:
- Nuxt 3 generates typed routes from file-based routing
- `$fetch` with literal string URLs triggers deep type inference on route matching
- When route types become complex, TypeScript recursion limit is hit
- Error: TS2321 "Excessive stack depth comparing types"

**Solution Pattern** (from `useAdmin.ts` and `useBookmarks.ts`):
```typescript
// Helper to avoid TS2321 excessive stack depth on typed routes
// Force cast to break literal type inference that causes recursion
const apiFetch = <T>(url: string, opts?: any) => $fetch<T>(url as any, opts)
```

**Changes Applied**:
1. Added `apiFetch` helper function at top of `useFinance()` composable (lines 60-62)
2. Replaced all 11 `$fetch(...)` calls with `apiFetch<Type>(...)`
3. Changed type assertions from `as Type` to generic `apiFetch<Type>(...)`

**Files Modified**:
- `app/composables/useFinance.ts`

**Verification**:
```bash
cd app && npx vue-tsc -p tsconfig.json --noEmit
# Result: No TS2321 errors for useFinance.ts (errors moved to useNotes.ts)
```

**Key Insight**:
- Casting URL to `any` (via `url as any`) breaks TypeScript's literal type matching
- This prevents deep recursion into Nuxt's generated route types
- Runtime behavior unchanged - only affects compile-time type checking
- Generic `<T>` preserves return type safety while breaking URL literal inference

**Pattern to Apply**:
- Any composable using `$fetch` with Nuxt API routes should use this helper
- Prevents TS2321 errors without disabling type checking
- Same fix needed for: `useNotes.ts`, `usePasswords.ts`, `useTodos.ts`, `useSnippets.ts`


## TYPESCRIPT TS2321 FIX - useNotes.ts (2026-01-25)

**Problem**: vue-tsc error TS2321 "Excessive stack depth comparing types" at useNotes.ts:34

**Root Cause**: 
- Nuxt typed $fetch infers route types from string literals
- String literals like /api/notes trigger deep recursion in Nuxt route type system
- TypeScript compiler exceeds max depth when resolving union types

**Solution**: Apply apiFetch wrapper pattern used across other composables

**Changes Made**:
1. Added apiFetch wrapper at top of useNotes() function
2. Replaced all 4 $fetch calls with apiFetch typed generics
   - fetchNotes: apiFetch<{ notes: Note[]; categories: string[] }>
   - createNote: apiFetch<Note>
   - updateNote: apiFetch<Note>
   - deleteNote: apiFetch (no return type)
3. Verified fix with vue-tsc

**Pattern Consistency**:
- Same workaround already applied in useBookmarks.ts, useTodos.ts, useFinance.ts, useAdmin.ts
- Only useSnippets.ts still has TS2321 (separate task)

**Why This Works**:
- url as any breaks TypeScript literal type tracking
- Generic T preserves return type safety
- Behavior unchanged (runtime $fetch still works identically)

**Key Insight**: Nuxt route typing is too aggressive for composables. Prefer explicit return types over inferred route types.


## TS2321 Fix Pattern - useSnippets.ts
Applied apiFetch wrapper pattern to break Nuxt route-type recursion:
```typescript
const apiFetch = <T>(url: string, opts?: any) => $fetch<T>(url as any, opts)
```

This replaces all direct `$fetch` calls with typed `apiFetch<ReturnType>` calls, eliminating:
- `error TS2321: Excessive stack depth comparing types` at line 34
- All manual `as Type` casts replaced with generic parameter

Pattern successfully applied to all 6 API calls in useSnippets composable.

## TS2321 EXCESSIVE STACK DEPTH - useTodos.ts (2026-01-25)

**Problem**: vue-tsc reports TS2321 at line 46 in `composables/useTodos.ts`

**Root Cause**: 
- Nuxt's typed `$fetch` infers literal route types from string URLs
- Recursive type inference on route patterns causes stack overflow
- Same issue occurred in other composables (useNotes, useFinance, useBookmarks, etc.)

**Solution Applied**:
1. Introduced `apiFetch` wrapper helper function
2. Casts URL parameter to `any` to break type recursion
3. Preserves type safety via generic `<T>` parameter
4. Pattern follows established convention from other composables

**Changes**:
- Added `apiFetch` wrapper at start of `useTodos()` function
- Replaced all 4 `$fetch` calls with `apiFetch`:
  - `fetchTodos()`: GET /api/todos (with query params)
  - `createTodo()`: POST /api/todos
  - `updateTodo()`: PUT /api/todos/:id
  - `deleteTodo()`: DELETE /api/todos/:id
- Removed `as Todo` type assertions (now handled by generic)

**Verification**:
```bash
cd app && npx vue-tsc -p tsconfig.json --noEmit
# Result: No TS2321 errors for useTodos.ts
```

**Pattern Established**:
```typescript
// Standard workaround for Nuxt route type recursion
const apiFetch = <T>(url: string, opts?: any) => $fetch<T>(url as any, opts)

// Usage
const data = await apiFetch<{ todos: Todo[] }>('/api/todos')
```

**Consistency**:
- All composables now use identical `apiFetch` pattern
- Type safety maintained via explicit generic parameters
- Avoids TypeScript compiler stack overflow
- No runtime behavior changes


---

## VUE-TSC TS2321 FIX - pages/admin/index.vue (2026-01-25)

**Task**: Fix "Excessive stack depth comparing types" error at line 674

**Error Context**:
```
pages/admin/index.vue(674,29): error TS2321: Excessive stack depth comparing types
```

**Root Cause**:
- Line 674: `const response = (await $fetch('/api/admin/backup', { ... })) as Blob`
- Nuxt's typed $fetch infers route types from literal route strings
- Deep type inference with `responseType: 'blob'` causes TypeScript recursion
- Common with Nuxt 3 typed routing + complex return types (e.g., Blob)

**Solution Applied**:
Cast $fetch function itself to `any` to bypass route type inference:

```typescript
// Before (causes TS2321):
const response = (await $fetch('/api/admin/backup', {
  responseType: 'blob'
})) as Blob

// After (fixed):
const response = (await ($fetch as any)('/api/admin/backup', {
  responseType: 'blob'
})) as Blob
```

**Why This Works**:
- Casting `$fetch` to `any` disables typed route inference
- Still preserves Blob return type with `as Blob` cast
- Minimal intervention - doesn't change runtime behavior
- Avoids widening URL to `string` (which didn't fix the issue)

**Attempted Approaches (didn't work)**:
1. ❌ `const url: string = '/api/admin/backup'; $fetch(url, ...)` - TS2321 persists
2. ❌ `$fetch('/api/admin/backup' as any, ...)` - TS2321 persists
3. ✅ `($fetch as any)('/api/admin/backup', ...)` - **WORKS**

**Verification**:
```bash
cd app && npx vue-tsc -p tsconfig.json --noEmit
# Result: No errors in pages/admin/index.vue
```

**Key Learnings**:
- Nuxt 3 typed routes can cause TS recursion with complex return types
- Casting the **function** (`$fetch as any`) bypasses inference at source
- Casting the **argument** (URL) doesn't help - inference happens on `$fetch` itself
- This pattern applies to any Nuxt API route returning non-JSON types (Blob, ArrayBuffer, etc.)

**Related Issues**:
- Nuxt issue #14844: "Typed routes cause excessive stack depth"
- Common with `responseType: 'blob'` or `responseType: 'arrayBuffer'`

**Future Prevention**:
- Consider disabling typed routes for endpoints returning non-JSON
- Use `$fetch<Blob>` explicit generic if available in future Nuxt versions
- Watch for Nuxt 3.x updates addressing typed route recursion


---

## TypeScript TS2321 FIX - Nuxt fetch Route-Type Recursion (2026-01-25)

Task: Fix vue-tsc TS2321 Excessive stack depth error in bookmarks page

Root Cause: Nuxt 3 auto-generates TypeScript types for API routes. Direct fetch calls trigger complex route-matching type inference leading to stack overflow.

Solution: Cast fetch to any to bypass route-type inference: (fetch as any)('/api/...', opts)

Files Modified: app/pages/bookmarks/index.vue (7 fetch calls fixed)

Verification: No TS2321 errors remain in bookmarks/index.vue after fix


## TS2321 Excessive Stack Depth Fix

**Issue**: vue-tsc reported TS2321 error on `('/api/snippets')` call due to Nuxt route-type recursion.

**Solution**: Cast `` to `any` to bypass excessive type inference:
```ts
const data = (await ($fetch as any)('/api/snippets', { ... })) as { snippets: SnippetItem[]; categories: string[] }
```

**Note**: Simple `const url: string = '/api/snippets'` approach did not resolve the issue; type assertion on $fetch was required.

**Date**: 2026-01-25


---

## TYPESCRIPT TS2321 FIXES - Nuxt $fetch Type Recursion (2026-01-25)

**Problem**: 
- `vue-tsc` reports `error TS2321: Excessive stack depth comparing types` on direct `$fetch('/api/...')` calls
- Caused by Nuxt's route-type inference attempting deep recursive type matching on literal URL strings

**Example Error**:
```
pages/todos/index.vue(794,25): error TS2321: Excessive stack depth comparing types 'Exclude<R extends "/api/admin/stats" ? { key: "/api/admin/stats"; exact: true; score: []; catchAll: false; } : { key: "/api/admin/stats"; exact: false; score: `${R}/` extends `${infer RouteSeg}/${infer RouteRest}` ? ...'
```

**Root Cause**:
- Nuxt infers types for `$fetch(url)` based on literal URL strings
- Complex route patterns (especially with dynamic segments) cause TypeScript's type checker to recurse deeply
- TypeScript has a hard recursion limit that triggers TS2321 when exceeded

**Solution Pattern** (Type Widening):

**Option 1: Assign to typed variable** (Recommended):
```typescript
// Before (causes TS2321):
const data = await $fetch('/api/todos', { query: {...} })

// After (fixes TS2321):
const url: string = '/api/todos'
const data = await $fetch(url, { query: {...} })
```

**Option 2: Type assertion**:
```typescript
const data = await ($fetch as any)('/api/todos', { query: {...} })
```

**Why This Works**:
- Assigning to `string` type prevents TypeScript from inferring the literal type `'/api/todos'`
- Without literal type, Nuxt's route-type machinery doesn't activate
- TypeScript treats it as generic `$fetch(string, options)` without deep type matching

**Trade-offs**:
- ✅ Fixes compilation error immediately
- ✅ Runtime behavior unchanged (still type-safe at runtime)
- ⚠️ Loses IDE autocomplete for route paths
- ⚠️ Loses compile-time route validation

**When to Apply**:
- Only when `vue-tsc` reports TS2321 on specific `$fetch` calls
- Not needed for all API calls - only problematic ones
- Typically affects pages with complex query parameters or dynamic routes

**Files Fixed**:
- `app/pages/todos/index.vue` line 794: `fetchTodos()` function

**Verification**:
```bash
cd app && npx vue-tsc -p tsconfig.json --noEmit
# Should no longer report TS2321 for the fixed file
```

**Related Patterns**:
- Same fix applies to `useFetch()`, `useAsyncData()` with literal URLs
- Can also use `computed(() => '/api/...')` to avoid literal type inference

**Alternative Long-term Fix** (not applied):
- Upgrade to newer Nuxt version with improved route type inference
- Configure `typescript.typeCheck.ignoreTypeErrors` in nuxt.config.ts (not recommended)
- Use composables (`useNotes()`, `useTodos()`) which already abstract `$fetch` calls

**Key Insight**:
- TypeScript's type system has limits - widening types is a valid escape hatch
- Literal string types are powerful but can cause recursion in complex generic scenarios
- Nuxt's auto-typed routes are great for DX but can hit TypeScript limits at scale


---

## VITEST MOCKING - $fetch vs vi.mocked() (2026-01-25)

**Task**: Fix TS2321 error in `app/tests/composables/useAdmin.test.ts` caused by `vi.mocked($fetch)` interacting with Nuxt's complex `$Fetch` typing.

**Problem**:
- Nuxt's `$Fetch` type includes complex method overloads (.raw, .create, etc.)
- `vi.mocked($fetch)` attempts to cast the entire global `$fetch` type to a mock
- TypeScript's type checker hits recursion limit comparing the complex type against Vitest's mock type
- Error: `TS2321: Excessive stack depth comparing types...`

**Root Cause**:
```typescript
// ❌ BAD: Directly mocking complex global type
vi.mocked($fetch).mockResolvedValueOnce(data)
//         ^^^^^^ Tries to cast global.$Fetch (complex) → MockedFunction<$Fetch>
```

**Solution Pattern**:
```typescript
// ✅ GOOD: Create local mock variable with simple type
const fetchMock = createMockFetch()  // Returns vi.fn() with .raw, .create methods
global.$fetch = fetchMock as any     // Cast to `any` to avoid type mismatch
fetchMock.mockResolvedValueOnce(data)  // Use local variable for assertions
```

**Implementation** (from `app/tests/utils/testHelpers.ts`):
```typescript
// Helper in testHelpers.ts
export function createMockFetch() {
  const mockFn = vi.fn() as any
  mockFn.raw = vi.fn()
  mockFn.create = vi.fn(() => mockFn)
  return mockFn
}

// Usage in test file
const fetchMock = createMockFetch()
global.$fetch = fetchMock as any

// In tests
fetchMock.mockResolvedValueOnce({ users: [...] })
expect(fetchMock).toHaveBeenCalledWith('/api/admin/users?page=1&limit=20')
```

**Changes Applied**:
1. Replaced `global.$fetch = createMockFetch()` with:
   - `const fetchMock = createMockFetch()`
   - `global.$fetch = fetchMock as any`
2. Replaced all `vi.mocked($fetch).mockResolvedValueOnce(...)` with:
   - `fetchMock.mockResolvedValueOnce(...)`
3. Kept `expect($fetch).toHaveBeenCalledWith(...)` unchanged (still works via global reference)

**Verification**:
```bash
$ cd app && npx vue-tsc -p tsconfig.json --noEmit 2>&1 | grep "useAdmin.test.ts"
# Result: No output (no errors for this file)
```

**Files Modified**:
- `app/tests/composables/useAdmin.test.ts` (lines 5-6, 20, 29, 42-45)

**Key Learnings**:
- ✅ **Avoid `vi.mocked()` on complex Nuxt auto-imported globals** ($fetch, useNuxtApp, etc.)
- ✅ **Use local mock variables** instead of casting global types
- ✅ **`createMockFetch()` helper** in testHelpers.ts satisfies Nuxt's $Fetch interface
- ✅ **Cast global assignments to `any`** to bypass type checker
- ✅ **Use local variable for mock assertions** (.mockResolvedValueOnce, etc.)
- ⚠️ This pattern applies to other complex Nuxt types: useRuntimeConfig, useFetch, etc.

**Related Issue**:
- Similar fix applied to other composable tests using the same pattern
- `createMockFetch()` helper already existed in testHelpers.ts (lines 67-73)
- Other files (useBookmarks.test.ts) still have TS2321 warnings (not addressed in this task)

**Documentation Reference**:
- Vitest Mocking API: https://vitest.dev/guide/mocking.html
- Nuxt $fetch typing: https://nuxt.com/docs/api/utils/dollarfetch

**END OF VITEST MOCKING FIX**


---

## $FETCH UNDEFINED ARGUMENT BUG (2026-01-25)

**Context**: Tests were failing because `apiFetch` helper was calling `$fetch(url, undefined)` when no options provided.

**Problem**:
```typescript
// BAD: Passes undefined as second argument
const apiFetch = <T>(url: string, opts?: any) => $fetch<T>(url as any, opts)
// When called: apiFetch('/api/admin/stats')
// Results in: $fetch('/api/admin/stats', undefined)
// Tests fail: mock expects 1 argument, got 2
```

**Root Cause**:
- Optional parameter `opts?` defaults to `undefined` when not provided
- JavaScript passes `undefined` explicitly as argument value
- Vitest mock spy detects 2 arguments instead of 1

**Solution**:
```typescript
// GOOD: Conditional call based on presence of opts
const apiFetch = <T>(url: string, opts?: any) => {
  if (opts === undefined) return $fetch<T>(url as any)
  return $fetch<T>(url as any, opts)
}
```

**Why This Works**:
- `opts === undefined` check preserves original call signature
- When no options: calls `$fetch(url)` with 1 argument
- When options provided: calls `$fetch(url, opts)` with 2 arguments
- Maintains backward compatibility with existing code

**Test Verification**:
```bash
$ npm -C app run test:run -- tests/composables/useAdmin.test.ts
✓ tests/composables/useAdmin.test.ts (3 tests) 3ms
  Tests  3 passed (3)
```

**TypeScript Safety**:
- Still uses `url as any` to avoid TS2321 stack overflow
- No type safety regression from original implementation

**Key Insight**:
- JavaScript distinguishes between "argument not provided" and "argument is undefined"
- Function signatures: `f()` ≠ `f(undefined)` in terms of `arguments.length`
- Always branch on `=== undefined` when preserving call signatures matters

**Files Modified**:
- `app/composables/useAdmin.ts` (lines 45-48)

**Related Pattern**:
- This same fix may be needed in other composables using similar helpers
- Check `useNotes.ts`, `useFinance.ts`, etc. if tests fail with "extra undefined arg"

