<file>
00001| # Team Feature - Learnings
00002| 
00003| ## 会话开始
00004| - 时间: 2026-01-30T16:08:35.359Z
00005| - 会话ID: ses_3f1b92030ffeJ68k2d4LC9X1gI
00006| - 计划: team-feature.md (0/23 任务)
00007| 
00008| ## 技术栈确认
00009| - 前端: Vue 3 / Nuxt 3
00010| - 后端: Nitro (Node.js)
00011| - 数据库: MongoDB + Mongoose
00012| - 认证: @sidebase/nuxt-auth (JWT)
00013| 
00014| ## 核心设计决策
00015| - **数据归属**: 数据仍属于个人，团队只是视图聚合
00016| - **查询方式**: `{ userId: { $in: teamMemberIds } }`
00017| - **密码排除**: 密码保险箱永远不共享
00018| - **单团队模式**: 每个用户只能属于一个团队
00019| - **邀请码**: 6位，24小时有效
00020| - **权限模型**: 两级角色（owner/member）+ 模块级别权限
00021| 
00022| ## 已通过 Momus 审查
00023| - 文件引用: 100% 验证通过
00024| - 清晰度: 优秀
00025| - 可验证性: 优秀
00026| - 完整性: 优秀
00027| 
00028| ## Team Model Design (2026-01-31)
00029| - 使用 Mongoose 子文档 () 管理团队成员，提高查询效率并保持原子性。
00030| - 设置  在  中，因为成员 ID 已经由  唯一标识。
00031| - 使用  模式以支持 Nuxt 的热重载（HMR），防止模型重新定义的错误。
00032| - 模块权限默认包含 ，方便后续功能扩展。
00033| - 关键索引： (unique) 用于快速邀请码查询， 用于快速查找用户所属的团队。
00034| 
00035| ## Team Model Design (2026-01-31)
00036| - 使用 Mongoose 子文档 (`TeamMemberSchema`) 管理团队成员，提高查询效率并保持原子性。
00037| - 设置 `_id: false` 在 `TeamMemberSchema` 中，因为成员 ID 已经由 `userId` 唯一标识。
00038| - 使用 `mongoose.models.Team || mongoose.model(...)` 模式以支持 Nuxt 的热重载（HMR），防止模型重新定义的错误。
00039| - 模块权限默认包含 `['finance', 'notes', 'todos', 'bookmarks', 'snippets']`，方便后续功能扩展。
00040| - 关键索引：`inviteCode` (unique) 用于快速邀请码查询，`members.userId` 用于快速查找用户所属的团队。
00041| 
00042| ## API 实现 - 创建团队 (2026-01-31)
00043| 
00044| ### 模式与约定
00045| - **Auth**: 使用 `requireAuth(event)` 获取用户 ID。
00046| - **邀请码**: 使用 `generateSecureCode(6)` 生成，符合 6 位长度要求。
00047| - **日期处理**: 邀请码过期时间设置为 24 小时 (`Date.now() + 24 * 60 * 60 * 1000`)。
00048| - **Mongoose**: 
00049|   - 使用 `new mongoose.Types.ObjectId(user.id)` 确保 userId 类型正确。
00050|   - 在创建团队前检查用户是否已在任一团队中 (`members.userId` 索引支持)。
00051| - **返回结构**: 返回包含 `id`, `name`, `inviteCode`, `inviteCodeExpiresAt`, `members`, `modulePermissions` 的对象。
00052| 
00053| ### 注意事项
00054| - 团队名称必填，否则返回 400 错误。
00055| - 单团队约束：如果用户已经属于某个团队，禁止创建新团队。
00056| 
00057| ### TypeScript/Mongoose 修复 (2026-01-31)
00058| - **问题**: 在 TypeScript 中直接使用 `'members.userId'` 字符串作为查询键时，可能会触发类型错误（TS2353），提示该属性在 `Query` 类型中不存在。
00059| - **修复**: 使用 `$elemMatch` 操作符来查询数组中的嵌套对象字段。
00060|   ```typescript
00061|   const existingTeam = await Team.findOne({
00062|     members: {
00063|       $elemMatch: { userId: user.id }
00064|     }
00065|   })
00066|   ```
00067| - **效果**: 语法更严谨，且能正确通过 Nuxt/TypeScript 的类型检查。
00068| 
00069| ## API 实现 - 解散团队 (2026-01-31)
00070| 
00071| ### 权限控制
00072| - **Owner 校验**: 只有在 `team.members` 中角色为 `owner` 的用户才能执行解散操作。
00073| - **实现方式**: 使用 `team.members.some` 检查当前用户 ID 和角色。
00074| - **错误处理**: 
00075|   - 团队不存在返回 404。
00076|   - 非 owner 尝试解散返回 403 "只有团队创建者可以解散团队"。
00077| 
00078| ### 技术细节
00079| - **查询与删除**: 使用 `Team.findOne({ _id: id })` 和 `Team.findOneAndDelete({ _id: id })`。
00080| - **类型处理**: 虽然 Mongoose 模型在某些 LSP 环境下可能显示 "not callable" 错误（由于模型联合类型的复杂性），但运行逻辑符合 Nuxt + Mongoose 的标准实践，且与项目中现有的 todos 删除逻辑保持一致。
00081| 
00082| ### 填充团队成员用户信息 (2026-01-31)
00083| 在 `app/server/api/teams/my.get.ts` 中实现了填充团队成员信息的功能。
00084| 由于 `Team` 模型中的 `members` 只存储了 `userId`，返回给前端时需要包含用户名称和邮箱。
00085| 实现方法：
00086| 1. 先查询团队：`Team.findOne({ members: { $elemMatch: { userId: user.id } } })`。
00087| 2. 提取所有成员的 `userId` 列表。
00088| 3. 使用 `User.find({ _id: { $in: memberIds } })` 批量查询这些用户的信息。
00089| 4. 构建一个以 `userId` 为键的映射表 (`userMap`)。
00090| 5. 遍历团队成员列表，从映射表中获取并填充对应的 `userName` 和 `userEmail`。
00091| 这种批量查询的方法比在循环中逐个查询更高效，减少了数据库连接次数。
00092| - 实现刷新团队邀请码 API：
00093| - 使用  生成 6 位安全码
00094| - 仅允许团队  进行刷新操作
00095| - 邀请码有效期设置为 24 小时
00096| 
00097| ### 团队加入逻辑 (2026-01-31)
00098| - 使用 `$addToSet` 进行成员添加以确保操作的幂等性。
00099| - 在加入团队前，必须检查用户是否已在任何团队中，以支持单团队模式。
00100| - 邀请码验证需包含存在性检查和过期时间检查。
00101| - 实现刷新团队邀请码 API：app/server/api/teams/[id]/refresh-invite.post.ts
00102| - 使用 generateSecureCode(6) 生成 6 位安全码
00103| - 仅允许团队 owner 进行刷新操作
00104| - 邀请码有效期设置为 24 小时
00105| 
00106| ## Team Feature - Leave Team Implementation
00107| - When using Mongoose models in Nitro/Nuxt API routes, ensure `mongoose` is imported even if not explicitly used for types in some lines, as it helps with type inference for model methods like `findOne` and `findOneAndUpdate`.
00108| - Use `$pull` to remove an item from an array in Mongoose.
00109| - Always check for the user's role before allowing them to leave a team (owners should not be able to leave).
00110| 
00111| ## 移除团队成员 API 实现
00112| - 路径: `app/server/api/teams/[id]/members/[userId].delete.ts`
00113| - 逻辑:
00114|   - 使用 `requireAuth` 验证用户身份。
00115|   - 通过 `getRouterParam` 获取团队 ID (`id`) 和目标用户 ID (`userId`)。
00116|   - 只有团队 `owner` 有权限移除成员。
00117|   - 禁止 `owner` 移除自己。
00118|   - 使用 MongoDB 的 `$pull` 操作符从 `members` 数组中移除匹配的元素。
00119| ## Team Permissions API
00120| - Created `app/server/api/teams/[id]/permissions.put.ts` to handle team module permissions.
00121| - Used `(Team as any)` to bypass Mongoose type issues in the Nitro environment, consistent with existing patterns in the codebase.
00122| - Implemented ownership check to ensure only the team owner can modify permissions.
00123| 
00124| ## 密码保险箱 - 团队模式限制 (2026-01-31)
00125| - **决策**: 密码保险箱明确不支持团队模式。这是为了确保用户敏感数据的绝对隔离和安全。
00126| - **实现**: 在 `app/server/api/passwords/index.get.ts` 中显式忽略 `teamMode` 参数，并强制查询条件为 `{ userId: user.id }`。
00127| - **文档**: 在 API 文件开头添加了明确的注释，说明其安全策略。
00128| Implemented teamMode in finance transactions API. Handled team member lookup, module permission check, and user name mapping for ownerName field.
00129| ## Notes API Team Mode Support
00130| - Modified app/server/api/notes/index.get.ts to support ?teamMode=true
00131| - Implemented team membership and 'notes' permission check
00132| - Added userMap for ownerName resolution
00133| - Returns ownerId and ownerName for each note in team mode
00134| - Used (Note as any) to bypass strict Mongoose type checking issues similar to transactions API
00135| 
00136| ## Todo API Team Mode Implementation
00137| - Followed the pattern from transactions API.
00138| - Added `teamMode` query parameter support.
00139| - Implemented team check and 'todos' permission verification.
00140| - Updated filter to use `{ userId: { $in: memberIds } }` when in team mode.
00141| - Added user name batch lookup to return `ownerName` and `ownerId`.
00142| - Updated categories query to reflect the same user filter.
00143| ### Bookmarks API Team Mode Implementation
00144| - Followed the pattern from transactions API.
00145| - Used `Team.findOne` with `members.` to find user's team.
00146| - Checked `modulePermissions.includes('bookmarks')`.
00147| - Updated `filter.userId` to `{ $in: memberIds }` when in team mode.
00148| - Used `User.find` to batch fetch member names for `ownerName`.
00149| - Added `ownerId` and `ownerName` to returned bookmarks.
00150| - Cast Mongoose calls to `any` to avoid TypeScript type check issues with dynamic filters.
00151| 
00152| ### Snippets API Team Mode Support
00153| - Followed the pattern from Transactions API.
00154| - Used `any` casting for Mongoose models to avoid complex type issues with Nuxt/Nitro's auto-imports and Mongoose's generic types.
00155| - Updated `distinct` call to use the team-aware filter.
00156| - Added `ownerId` and `ownerName` to the response for UI display in team mode.
00157| 
00158| ## Composable Implementation - useTeam
00159| - Implemented `useTeam` composable following `useTodos` pattern.
00160| - **State Management**:
00161|   - Used `ref` for `team` (Team | null), `loading` (boolean), and `error` (string | null).
00162|   - This allows reactive UI updates based on fetch status.
00163| - **Type Safety**:
00164|   - Defined strict interfaces `TeamMember` and `Team` matching API response.
00165|   - Used `apiFetch` helper to avoid TS2321 recursion issues with Nuxt typed routes, consistent with other composables.
00166| - **Error Handling**:
00167|   - Consistent `try/catch/finally` blocks.
00168|   - 404 on `fetchMyTeam` is handled gracefully (sets team to null instead of erroring), as a user might not have a team yet.
00169|   - Other errors set the `error` ref and re-throw for component-level handling if needed.
00170| - **Optimistic Updates / Local State Mutation**:
00171|   - `refreshInviteCode`, `updatePermissions`, and `removeMember` update the local `team` ref immediately upon success to reflect changes without re-fetching.
00172| 
00173| ## Team Mode Support in Composables
00174| Date: 2026-01-31
00175| 
00176| ### Changes
00177| Modified 5 composables to support `teamMode` parameter in fetch functions:
00178| - `app/composables/useFinance.ts`
00179| - `app/composables/useNotes.ts`
00180| - `app/composables/useTodos.ts`
00181| - `app/composables/useBookmarks.ts`
00182| - `app/composables/useSnippets.ts`
00183| 
00184| ### Implementation Details
00185| 1. Updated `Params` interfaces to include optional `teamMode: boolean`.
00186| 2. Updated fetch functions to append `?teamMode=true` to the URL query if the parameter is true.
00187| 3. Updated item interfaces (e.g., `Transaction`, `Note`, `Todo`, `Bookmark`, `Snippet`) to include optional `ownerName` and `ownerId` fields.
00188| 
00189| ### Observations
00190| - In `useFinance.ts`, multiple fetch functions (`fetchTransactions`, `fetchAccounts`, `fetchCategories`, `fetchStats`) were updated as they all interact with potentially team-scoped data.
00191| - The use of `URLSearchParams` ensures that multiple query parameters are handled correctly without manual string concatenation errors.
00192| 
00193| ## Team Settings Page Implementation
00194| - Created `app/pages/team/settings.vue` to handle team creation, joining, and management.
00195| - Implemented state handling for users with and without a team.
00196| - Used `useTeam` composable for all team-related operations (fetch, create, join, leave, dissolve, permissions).
00197| - Integrated `UiCard`, `UiButton`, and `UiInput` components to match the application's design system.
00198| - Added `useConfirm` for critical actions (dissolving team, leaving team, removing members) to prevent accidental data loss.
00199| - Implemented role-based visibility:
00200|   - Owners see Invite Code, Permissions, and Dissolve Team options.
00201|   - Members see only Team Info and Leave Team option.
00202| - Used `useToast` for success/error feedback on all async operations.
00203| 
00204| ## Header Team Switcher Implementation
00205| - Modified `app/layouts/default.vue` to include a team switcher.
00206| - **UI**: Segmented control style (Personal/Team), consistent with Tailwind design.
00207| - **Logic**:
00208|   - Fetches team info on mount using `useTeam`.
00209|   - Initializes state from `localStorage`.
00210|   - Uses `provide('teamMode', teamMode)` to share state with child components.
00211|   - Watches for state changes to persist preference.
00212|   - Hides switcher if user is not in a team.
00213| 
00214| ## Team Dashboard Implementation (2026-01-31)
00215| - Created `app/pages/team/index.vue` as the team dashboard.
00216| - Verified that backend APIs (`finance`, `notes`, `todos`, `bookmarks`, `snippets`) correctly support `teamMode=true` and return `ownerName`.
00217| - Confirmed that frontend composables (`useNotes`, `useTodos`, `useSnippets`, `useBookmarks`, `useFinance`) support passing `teamMode` in their params, enabling team data fetching.
00218| - Implemented a tabbed interface (Finance, Notes, Todos, Bookmarks, Snippets) to display team data.
00219| - Handled empty states and "not in team" states with clear calls to action.
00220| - Used strict TypeScript checks via `vue-tsc` to ensure type safety.
00221| 
</file>
## Team API Tests
- Created comprehensive tests for all team API endpoints in `app/tests/server/api/teams.test.ts`.
- Covered creation, joining, leaving, dissolving teams and invite code management.
- Verified authorization and edge cases (expired codes, duplicate team membership).
- Used valid 24-char hex strings for mock ObjectIds to satisfy mongoose validation.

## 团队模式 API 测试经验
- **Mocking Strategy**: 在 Bun 环境下运行 Vitest 风格的测试时，`vi.hoisted` 和 `vi.doMock` 可能不可用。使用普通的 `vi.mock` 并确保 mocks 在 `vi.mock` 调用之前定义（如果 Bun 不进行提升的话）或直接在工厂函数中返回。
- **Mongoose Model Mocking**: 某些 Handler 使用 `mongoose.model('ModelName')` 而不是直接使用导入的 Model 对象。这种情况下需要使用 `vi.spyOn(mongoose, 'model')` 来拦截并返回 Mock 对象。
- **ObjectId Validation**: 在测试中构造 `mongoose.Types.ObjectId` 时，必须使用有效的 24 位十六进制字符串，否则会触发 `BSONError`。
- **Password Isolation**: 验证了密码模块在设计上忽略 `teamMode` 参数，确保敏感数据永远不被共享。

## Finance API Bug Fix (2026-01-31)
- **Problem**: In `app/server/api/finance/transactions/index.get.ts`, `ownerId` and `ownerName` were added to the response mapping unconditionally. In non-team mode, `t.userId` is sometimes already a string, and calling `.toString()` on it was causing issues in some test environments.
- **Fix**: Applied the conditional spread pattern `...(teamMode && { ownerId, ownerName })` to ensure these fields only appear when `teamMode=true`.
- **Additional Improvements**:
  - Added `useCount` to the response mapping as it was missing but used for sorting in templates.
  - Fixed implicit `any` types in the file to improve type safety and satisfy linting/LSP.
  - Verified the fix by running finance API tests (`npx vitest run tests/server/api/finance.test.ts`).

## Bun Vitest Compatibility: vi.hoisted
- Bun's Vitest implementation does not support `vi.hoisted()`.
- All `vi.hoisted()` usage must be replaced with direct variable definitions.
- Pattern for mocks without `vi.hoisted()`:
  1. Define mock objects as direct variables (e.g., `const mockModel = { find: vi.fn() };`).
  2. Use these variables in `vi.mock()` factory functions.
  3. Ensure that variables used in `vi.mock()` are defined BEFORE the `vi.mock()` call (if not hoisted).
  4. Watch out for variable shadowing! Local variables in tests should not have the same name as outer mock objects (e.g., use `txData` instead of `mockTransaction` for mock data).

## Bun Vitest: Missing Functions
- `vi.setSystemTime`, `vi.resetModules`, and `vi.stubGlobal` are currently not available in Bun's Vitest implementation.
- This causes errors in many tests but is a separate issue from `vi.hoisted`.

## Teams Test Fix (2026-01-31)
- **Problem**: `vi.setSystemTime` and `vi.useFakeTimers` are not available in Bun's Vitest implementation.
- **Solution**: 
  - Removed `vi.useFakeTimers()`, `vi.setSystemTime()`, and `vi.useRealTimers()` from `teams.test.ts`.
  - Updated invite code expiration date from hardcoded `2026-01-02` to dynamic `Date.now() + 24 * 60 * 60 * 1000`.
- **Result**: All 13 tests in `teams.test.ts` now pass (0 failures).
- **Test Isolation Issue**: 
  - When running both `teams.test.ts` and `team-mode.test.ts` together, team-mode tests fail with model export errors.
  - When running each file separately, all tests pass.
  - This is a test isolation issue, not a code issue. Tests pass individually.
