<template>
  <div class="max-w-4xl mx-auto">
    <div class="mb-6">
      <h1 class="text-2xl font-bold">团队管理</h1>
      <p class="text-muted-foreground mt-1">创建或加入团队，与成员共享数据</p>
    </div>

    <!-- 加载中 -->
    <div v-if="loading" class="flex justify-center py-12">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
    </div>

    <!-- 无团队状态 -->
    <div v-else-if="!team" class="space-y-6">
      <!-- 创建团队卡片 -->
      <div class="card p-6">
        <div class="flex items-start gap-4">
          <div
            class="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0"
          >
            <svg
              class="w-6 h-6 text-primary"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
              <circle cx="9" cy="7" r="4"></circle>
              <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
              <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
            </svg>
          </div>
          <div class="flex-1">
            <h2 class="text-lg font-semibold mb-2">创建新团队</h2>
            <p class="text-muted-foreground text-sm mb-4">
              创建一个团队，邀请成员加入，共享财务、笔记、待办等数据（密码保险箱除外）
            </p>
            <form class="flex gap-3" @submit.prevent="handleCreateTeam">
              <input
                v-model="createForm.name"
                type="text"
                class="input flex-1"
                placeholder="输入团队名称"
                required
                minlength="2"
                maxlength="50"
              />
              <button type="submit" class="btn-primary" :disabled="createLoading">
                {{ createLoading ? '创建中...' : '创建团队' }}
              </button>
            </form>
            <p v-if="createError" class="text-destructive text-sm mt-2">{{ createError }}</p>
          </div>
        </div>
      </div>

      <!-- 分隔线 -->
      <div class="flex items-center gap-4">
        <div class="flex-1 h-px bg-border"></div>
        <span class="text-muted-foreground text-sm">或者</span>
        <div class="flex-1 h-px bg-border"></div>
      </div>

      <!-- 加入团队卡片 -->
      <div class="card p-6">
        <div class="flex items-start gap-4">
          <div
            class="w-12 h-12 rounded-lg bg-green-500/10 flex items-center justify-center flex-shrink-0"
          >
            <svg
              class="w-6 h-6 text-green-500"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
              <circle cx="8.5" cy="7" r="4"></circle>
              <line x1="20" y1="8" x2="20" y2="14"></line>
              <line x1="23" y1="11" x2="17" y2="11"></line>
            </svg>
          </div>
          <div class="flex-1">
            <h2 class="text-lg font-semibold mb-2">加入已有团队</h2>
            <p class="text-muted-foreground text-sm mb-4">
              输入团队邀请码加入，加入后你的数据将对团队成员可见
            </p>
            <form class="flex gap-3" @submit.prevent="handleJoinTeam">
              <input
                v-model="joinForm.inviteCode"
                type="text"
                class="input flex-1 uppercase"
                placeholder="输入6位邀请码"
                required
                minlength="6"
                maxlength="6"
              />
              <button
                type="submit"
                class="btn-primary bg-green-600 hover:bg-green-700"
                :disabled="joinLoading"
              >
                {{ joinLoading ? '加入中...' : '加入团队' }}
              </button>
            </form>
            <p v-if="joinError" class="text-destructive text-sm mt-2">{{ joinError }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- 已有团队状态 -->
    <div v-else class="space-y-6">
      <!-- 团队信息卡片 -->
      <div class="card p-6">
        <div class="flex items-start justify-between mb-6">
          <div class="flex items-center gap-4">
            <div class="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center">
              <svg
                class="w-7 h-7 text-primary"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
              >
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                <circle cx="9" cy="7" r="4"></circle>
                <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
              </svg>
            </div>
            <div>
              <h2 class="text-xl font-bold">{{ team.name }}</h2>
              <p class="text-muted-foreground text-sm">
                {{ team.members.length }} 位成员 · 创建于 {{ formatDate(team.createdAt) }}
              </p>
            </div>
          </div>
          <div class="flex items-center gap-2">
            <span
              class="px-2.5 py-1 text-xs font-medium rounded-full"
              :class="isOwner ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'"
            >
              {{ isOwner ? '创建者' : '成员' }}
            </span>
          </div>
        </div>

        <!-- 邀请码区域 -->
        <div class="bg-muted/50 rounded-lg p-4 mb-6">
          <div class="flex items-center justify-between mb-2">
            <span class="text-sm font-medium">邀请码</span>
            <span class="text-xs text-muted-foreground">
              {{ isInviteCodeExpired ? '已过期' : `${inviteCodeRemainingTime} 后过期` }}
            </span>
          </div>
          <div class="flex items-center gap-3">
            <code
              class="flex-1 px-4 py-2 bg-background rounded-md text-lg font-mono tracking-widest text-center border border-border"
            >
              {{ team.inviteCode }}
            </code>
            <button class="btn-outline px-3" title="复制邀请码" @click="copyInviteCode">
              <svg
                class="w-5 h-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
              >
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
              </svg>
            </button>
            <button
              v-if="isOwner"
              class="btn-outline px-3"
              title="刷新邀请码"
              :disabled="refreshLoading"
              @click="handleRefreshInviteCode"
            >
              <svg
                class="w-5 h-5"
                :class="{ 'animate-spin': refreshLoading }"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
              >
                <path d="M23 4v6h-6"></path>
                <path d="M1 20v-6h6"></path>
                <path
                  d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"
                ></path>
              </svg>
            </button>
          </div>
        </div>

        <!-- 模块权限管理 -->
        <div v-if="isOwner" class="mb-6">
          <div class="flex items-center justify-between mb-3">
            <h3 class="text-sm font-medium">模块权限管理</h3>
            <span class="text-xs text-muted-foreground">点击模块展开设置成员权限</span>
          </div>

          <!-- 模块列表 -->
          <div class="space-y-3">
            <div
              v-for="mod in allModules"
              :key="mod.id"
              class="border border-border rounded-lg overflow-hidden"
            >
              <!-- 模块标题栏 -->
              <div
                class="flex items-center justify-between p-3 bg-muted/30 cursor-pointer hover:bg-muted/50 transition-colors"
                @click="toggleModuleExpand(mod.id)"
              >
                <div class="flex items-center gap-3">
                  <div
                    class="w-2 h-2 rounded-full"
                    :class="isModuleEnabled(team, mod.id) ? 'bg-green-500' : 'bg-gray-300'"
                  ></div>
                  <span class="font-medium">{{ mod.name }}</span>
                  <span class="text-xs text-muted-foreground">
                    {{ getModulePermissionCount(mod.id) }} 位成员有权限
                  </span>
                </div>
                <div class="flex items-center gap-2">
                  <!-- 模块总开关 -->
                  <button
                    class="px-2 py-1 text-xs rounded border transition-colors"
                    :class="
                      isModuleEnabled(team, mod.id)
                        ? 'bg-primary/10 border-primary text-primary'
                        : 'bg-muted border-border text-muted-foreground'
                    "
                    @click.stop="toggleModuleEnabled(mod.id)"
                  >
                    {{ isModuleEnabled(team, mod.id) ? '已启用' : '已禁用' }}
                  </button>
                  <!-- 展开/收起图标 -->
                  <svg
                    class="w-5 h-5 text-muted-foreground transition-transform"
                    :class="expandedModules.includes(mod.id) ? 'rotate-180' : ''"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                  >
                    <polyline points="6 9 12 15 18 9"></polyline>
                  </svg>
                </div>
              </div>

              <!-- 成员权限列表 -->
              <div
                v-if="expandedModules.includes(mod.id)"
                class="border-t border-border"
              >
                <div class="p-3 space-y-2">
                  <div
                    v-for="member in team.members"
                    :key="member.userId"
                    class="flex items-center justify-between py-2 px-3 rounded-lg hover:bg-muted/30"
                  >
                    <div class="flex items-center gap-3">
                      <div
                        class="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-xs font-medium text-muted-foreground"
                      >
                        {{ getMemberInitials(member) }}
                      </div>
                      <div>
                        <p class="text-sm font-medium">{{ member.userName || member.userEmail || '未知用户' }}</p>
                        <p class="text-xs text-muted-foreground">{{ member.userEmail }}</p>
                      </div>
                    </div>
                    <label class="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        class="w-4 h-4 rounded border-border text-primary focus:ring-primary"
                        :checked="isMemberHasModulePermission(mod.id, member.userId)"
                        :disabled="!isModuleEnabled(team, mod.id) || member.role === 'owner'"
                        @change="toggleMemberModulePermission(mod.id, member.userId)"
                      />
                      <span class="text-sm text-muted-foreground">
                        {{ member.role === 'owner' ? '创建者(自动)' : '允许访问' }}
                      </span>
                    </label>
                  </div>
                </div>

                <!-- 快捷操作 -->
                <div class="px-3 pb-3 flex gap-2">
                  <button
                    class="text-xs px-2 py-1 rounded border border-border hover:bg-muted transition-colors"
                    :disabled="!isModuleEnabled(team, mod.id)"
                    @click="selectAllMembersForModule(mod.id)"
                  >
                    全选
                  </button>
                  <button
                    class="text-xs px-2 py-1 rounded border border-border hover:bg-muted transition-colors"
                    :disabled="!isModuleEnabled(team, mod.id)"
                    @click="deselectAllMembersForModule(mod.id)"
                  >
                    取消全选
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 成员列表 -->
        <div>
          <h3 class="text-sm font-medium mb-3">团队成员</h3>
          <div class="space-y-2">
            <div
              v-for="member in team.members"
              :key="member.userId"
              class="flex items-center justify-between p-3 bg-muted/30 rounded-lg"
            >
              <div class="flex items-center gap-3">
                <div
                  class="w-10 h-10 rounded-full bg-muted flex items-center justify-center text-muted-foreground font-medium"
                >
                  {{ getMemberInitials(member) }}
                </div>
                <div>
                  <p class="font-medium">{{ member.userName || member.userEmail || '未知用户' }}</p>
                  <p class="text-xs text-muted-foreground">{{ member.userEmail }}</p>
                </div>
              </div>
              <div class="flex items-center gap-2">
                <span
                  class="px-2 py-0.5 text-xs rounded-full"
                  :class="
                    member.role === 'owner'
                      ? 'bg-primary/10 text-primary'
                      : 'bg-muted text-muted-foreground'
                  "
                >
                  {{ member.role === 'owner' ? '创建者' : '成员' }}
                </span>
                <button
                  v-if="isOwner && member.role !== 'owner'"
                  class="p-1.5 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded transition-colors"
                  title="移除成员"
                  @click="handleRemoveMember(member.userId)"
                >
                  <svg
                    class="w-4 h-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                  >
                    <path d="M18 6L6 18M6 6l12 12"></path>
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 操作按钮 -->
      <div class="flex justify-end gap-3">
        <button
          v-if="!isOwner"
          class="btn-outline text-destructive border-destructive/30 hover:bg-destructive/10"
          @click="handleLeaveTeam"
        >
          退出团队
        </button>
        <button
          v-if="isOwner"
          class="btn-outline text-destructive border-destructive/30 hover:bg-destructive/10"
          @click="handleDissolveTeam"
        >
          解散团队
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const toast = useToast()
const confirm = useConfirm()
const { data: session } = useAuth()

const {
  team,
  loading,
  fetchMyTeam,
  createTeam,
  joinTeam,
  leaveTeam,
  dissolveTeam,
  refreshInviteCode,
  updatePermissions,
  removeMember,
  isModuleEnabled
} = useTeam()

// 创建团队表单
const createForm = reactive({ name: '' })
const createLoading = ref(false)
const createError = ref('')

// 加入团队表单
const joinForm = reactive({ inviteCode: '' })
const joinLoading = ref(false)
const joinError = ref('')

// 刷新邀请码
const refreshLoading = ref(false)

// 所有可共享模块
const allModules = [
  { id: 'finance', name: '财务记录' },
  { id: 'notes', name: '笔记' },
  { id: 'todos', name: '待办事项' },
  { id: 'bookmarks', name: '书签' },
  { id: 'snippets', name: '文本片段' }
]

// 展开的模块列表
const expandedModules = ref<string[]>([])

// 切换模块展开状态
function toggleModuleExpand(moduleId: string) {
  const index = expandedModules.value.indexOf(moduleId)
  if (index > -1) {
    expandedModules.value.splice(index, 1)
  } else {
    expandedModules.value.push(moduleId)
  }
}

// 获取模块有权限的成员数量
function getModulePermissionCount(moduleId: string): number {
  if (!team.value) return 0

  const perm = team.value.modulePermissions[moduleId]
  if (!perm || !perm.enabled) return 0

  // 创建者自动有权限，加上 members 列表中的成员
  const ownerIds = team.value.members
    .filter(m => m.role === 'owner')
    .map(m => m.userId)

  const memberSet = new Set([...ownerIds, ...(perm.members || [])])
  return memberSet.size
}

// 检查成员是否有某个模块的权限
function isMemberHasModulePermission(moduleId: string, memberId: string): boolean {
  if (!team.value) return false

  const member = team.value.members.find(m => m.userId === memberId)
  if (!member) return false

  // 创建者自动有权限
  if (member.role === 'owner') return true

  const perm = team.value.modulePermissions[moduleId]
  if (!perm || !perm.enabled) return false

  return perm.members?.includes(memberId) || false
}

// 切换模块启用状态
async function toggleModuleEnabled(moduleId: string) {
  if (!team.value || !isOwner.value) return

  const current = team.value.modulePermissions
  let newPermissions: Record<string, { enabled: boolean; members: string[] }>

  // 向后兼容：处理旧格式数组
  if (Array.isArray(current)) {
    newPermissions = {}
    for (const mod of allModules) {
      const isEnabled = current.includes(mod.id)
      newPermissions[mod.id] = {
        enabled: mod.id === moduleId ? !isEnabled : isEnabled,
        members: isEnabled ? team.value.members.map(m => m.userId) : []
      }
    }
  } else {
    // 新格式：对象
    newPermissions = { ...current }

    if (newPermissions[moduleId]) {
      newPermissions[moduleId] = {
        ...newPermissions[moduleId],
        enabled: !newPermissions[moduleId].enabled
      }
    } else {
      // 默认启用并给所有成员权限
      newPermissions[moduleId] = {
        enabled: true,
        members: team.value.members.filter(m => m.role !== 'owner').map(m => m.userId)
      }
    }
  }

  // 至少保留一个启用的模块
  const enabledCount = Object.values(newPermissions).filter(p => p.enabled).length
  if (enabledCount === 0) {
    toast.warning('至少需要共享一个模块')
    return
  }

  try {
    await updatePermissions(team.value.id, newPermissions)
    toast.success('模块状态已更新')
  } catch (e: any) {
    toast.error(e.data?.message || '更新失败')
  }
}

// 切换成员模块权限
async function toggleMemberModulePermission(moduleId: string, memberId: string) {
  if (!team.value || !isOwner.value) return

  const current = team.value.modulePermissions
  let newPermissions: Record<string, { enabled: boolean; members: string[] }>

  // 向后兼容：处理旧格式数组
  if (Array.isArray(current)) {
    newPermissions = {}
    for (const mod of allModules) {
      const isEnabled = current.includes(mod.id)
      newPermissions[mod.id] = {
        enabled: isEnabled,
        members: isEnabled ? team.value.members.filter(m => m.role !== 'owner').map(m => m.userId) : []
      }
    }
  } else {
    newPermissions = { ...current }
  }

  // 确保模块权限对象存在
  if (!newPermissions[moduleId]) {
    newPermissions[moduleId] = { enabled: true, members: [] }
  }

  const perm = newPermissions[moduleId]
  const hasPermission = perm.members?.includes(memberId)

  if (hasPermission) {
    // 移除权限
    perm.members = perm.members?.filter(id => id !== memberId) || []
  } else {
    // 添加权限
    perm.members = [...(perm.members || []), memberId]
  }

  try {
    await updatePermissions(team.value.id, newPermissions)
    toast.success('成员权限已更新')
  } catch (e: any) {
    toast.error(e.data?.message || '更新失败')
  }
}

// 为模块选择所有成员
async function selectAllMembersForModule(moduleId: string) {
  if (!team.value || !isOwner.value) return

  const current = team.value.modulePermissions
  let newPermissions: Record<string, { enabled: boolean; members: string[] }>

  // 向后兼容：处理旧格式数组
  if (Array.isArray(current)) {
    newPermissions = {}
    for (const mod of allModules) {
      const isEnabled = current.includes(mod.id)
      newPermissions[mod.id] = {
        enabled: isEnabled,
        members: isEnabled ? team.value.members.filter(m => m.role !== 'owner').map(m => m.userId) : []
      }
    }
  } else {
    newPermissions = { ...current }
  }

  // 确保模块权限对象存在且启用
  if (!newPermissions[moduleId]) {
    newPermissions[moduleId] = { enabled: true, members: [] }
  }
  newPermissions[moduleId].enabled = true

  // 给所有非创建者成员添加权限
  const nonOwnerMembers = team.value.members
    .filter(m => m.role !== 'owner')
    .map(m => m.userId)

  newPermissions[moduleId].members = nonOwnerMembers

  try {
    await updatePermissions(team.value.id, newPermissions)
    toast.success('已给所有成员添加权限')
  } catch (e: any) {
    toast.error(e.data?.message || '更新失败')
  }
}

// 为模块取消选择所有成员
async function deselectAllMembersForModule(moduleId: string) {
  if (!team.value || !isOwner.value) return

  const current = team.value.modulePermissions
  let newPermissions: Record<string, { enabled: boolean; members: string[] }>

  // 向后兼容：处理旧格式数组
  if (Array.isArray(current)) {
    newPermissions = {}
    for (const mod of allModules) {
      const isEnabled = current.includes(mod.id)
      newPermissions[mod.id] = {
        enabled: isEnabled,
        members: []
      }
    }
  } else {
    newPermissions = { ...current }
  }

  // 确保模块权限对象存在
  if (!newPermissions[moduleId]) {
    newPermissions[moduleId] = { enabled: true, members: [] }
  }

  // 清空成员列表（创建者除外，他们自动有权限）
  newPermissions[moduleId].members = []

  try {
    await updatePermissions(team.value.id, newPermissions)
    toast.success('已移除所有成员权限')
  } catch (e: any) {
    toast.error(e.data?.message || '更新失败')
  }
}

// 当前用户是否是创建者
const isOwner = computed(() => {
  if (!team.value || !session.value?.user) return false
  const userId = (session.value.user as any).id
  const ownerMember = team.value.members.find((m) => m.role === 'owner')
  return ownerMember?.userId === userId
})

// 邀请码是否过期
const isInviteCodeExpired = computed(() => {
  if (!team.value) return true
  return new Date(team.value.inviteCodeExpiresAt) < new Date()
})

// 邀请码剩余时间
const inviteCodeRemainingTime = computed(() => {
  if (!team.value) return ''
  const expiresAt = new Date(team.value.inviteCodeExpiresAt)
  const now = new Date()
  const diff = expiresAt.getTime() - now.getTime()

  if (diff <= 0) return '已过期'

  const hours = Math.floor(diff / (1000 * 60 * 60))
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))

  if (hours > 0) return `${hours}小时${minutes}分钟`
  return `${minutes}分钟`
})

// 格式化日期
function formatDate(dateStr: string) {
  const date = new Date(dateStr)
  return date.toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' })
}

// 获取成员头像文字
function getMemberInitials(member: any) {
  const name = member.userName || member.userEmail || 'U'
  return name.substring(0, 2).toUpperCase()
}

// 创建团队
async function handleCreateTeam() {
  if (!createForm.name.trim()) return

  createLoading.value = true
  createError.value = ''

  try {
    await createTeam(createForm.name.trim())
    toast.success('团队创建成功！')
    createForm.name = ''
  } catch (e: any) {
    createError.value = e.data?.message || e.message || '创建失败'
  } finally {
    createLoading.value = false
  }
}

// 加入团队
async function handleJoinTeam() {
  if (!joinForm.inviteCode.trim()) return

  joinLoading.value = true
  joinError.value = ''

  try {
    await joinTeam(joinForm.inviteCode.trim().toUpperCase())
    toast.success('成功加入团队！')
    joinForm.inviteCode = ''
  } catch (e: any) {
    joinError.value = e.data?.message || e.message || '加入失败'
  } finally {
    joinLoading.value = false
  }
}

// 复制邀请码
async function copyInviteCode() {
  if (!team.value) return

  try {
    await navigator.clipboard.writeText(team.value.inviteCode)
    toast.success('邀请码已复制')
  } catch {
    toast.error('复制失败')
  }
}

// 刷新邀请码
async function handleRefreshInviteCode() {
  if (!team.value) return

  refreshLoading.value = true
  try {
    await refreshInviteCode(team.value.id)
    toast.success('邀请码已刷新')
  } catch (e: any) {
    toast.error(e.data?.message || '刷新失败')
  } finally {
    refreshLoading.value = false
  }
}

// 移除成员
async function handleRemoveMember(userId: string) {
  if (!team.value) return

  const confirmed = await confirm.confirm({
    title: '移除成员',
    message: '确定要移除该成员吗？移除后该成员的数据将不再对团队可见。',
    confirmText: '移除',
    cancelText: '取消'
  })

  if (!confirmed) return

  try {
    await removeMember(team.value.id, userId)
    toast.success('成员已移除')
  } catch (e: any) {
    toast.error(e.data?.message || '移除失败')
  }
}

// 退出团队
async function handleLeaveTeam() {
  const confirmed = await confirm.confirm({
    title: '退出团队',
    message: '确定要退出该团队吗？退出后你的数据将不再对团队成员可见。',
    confirmText: '退出',
    cancelText: '取消'
  })

  if (!confirmed) return

  try {
    await leaveTeam()
    toast.success('已退出团队')
  } catch (e: any) {
    toast.error(e.data?.message || '退出失败')
  }
}

// 解散团队
async function handleDissolveTeam() {
  if (!team.value) return

  const confirmed = await confirm.confirm({
    title: '解散团队',
    message: '确定要解散该团队吗？此操作不可撤销，所有成员将被移除。',
    confirmText: '解散',
    cancelText: '取消'
  })

  if (!confirmed) return

  try {
    await dissolveTeam(team.value.id)
    toast.success('团队已解散')
  } catch (e: any) {
    toast.error(e.data?.message || '解散失败')
  }
}

// 初始化
onMounted(() => {
  fetchMyTeam()
})
</script>
