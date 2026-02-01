<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useTeam } from '~/composables/useTeam'
import { useToast } from '~/composables/useToast'
import { useConfirm } from '~/composables/useConfirm'

// Composables
const {
  team,
  loading,
  error,
  fetchMyTeam,
  createTeam,
  joinTeam,
  leaveTeam,
  dissolveTeam,
  refreshInviteCode,
  updatePermissions,
  removeMember
} = useTeam()
const { data: authData } = useAuth()
const toast = useToast()
const { confirm } = useConfirm()

// State
const createName = ref('')
const joinCode = ref('')
const isRefreshingCode = ref(false)
const isUpdatingPermissions = ref(false)

// Computed
const user = computed(() => authData.value?.user)
const myRole = computed(() => {
  if (!team.value || !user.value) return null
  // Assuming user object has id or _id. Adjust if needed based on auth provider.
  // In sidebase/nuxt-auth, it's usually id or _id. TeamMember uses userId.
  const uid = (user.value as any).id || (user.value as any)._id
  return team.value.members.find((m) => m.userId === uid)?.role
})
const isOwner = computed(() => myRole.value === 'owner')

// Module options
const availableModules = [
  { value: 'finance', label: '财务记录' },
  { value: 'notes', label: '笔记' },
  { value: 'todos', label: '待办事项' },
  { value: 'bookmarks', label: '书签' },
  { value: 'snippets', label: '文本片段' }
]

// Permissions state (local copy for editing)
const selectedModules = ref<string[]>([])

// Initialize
onMounted(async () => {
  await fetchMyTeam()
  if (team.value) {
    selectedModules.value = [...team.value.modulePermissions]
  }
})

// Actions
const handleCreateTeam = async () => {
  if (!createName.value.trim()) {
    toast.error('请输入团队名称')
    return
  }

  try {
    await createTeam(createName.value)
    toast.success('团队创建成功')
    createName.value = ''
    if (team.value) {
      selectedModules.value = [...team.value.modulePermissions]
    }
  } catch (e: any) {
    toast.error(e.message || '创建失败')
  }
}

const handleJoinTeam = async () => {
  if (!joinCode.value.trim()) {
    toast.error('请输入邀请码')
    return
  }

  try {
    await joinTeam(joinCode.value)
    toast.success('加入团队成功')
    joinCode.value = ''
    if (team.value) {
      selectedModules.value = [...team.value.modulePermissions]
    }
  } catch (e: any) {
    toast.error(e.message || '加入失败')
  }
}

const handleRefreshCode = async () => {
  if (!team.value) return

  isRefreshingCode.value = true
  try {
    await refreshInviteCode(team.value.id)
    toast.success('邀请码已刷新')
  } catch (e: any) {
    toast.error(e.message || '刷新失败')
  } finally {
    isRefreshingCode.value = false
  }
}

const copyInviteCode = () => {
  if (!team.value?.inviteCode) return
  navigator.clipboard.writeText(team.value.inviteCode)
  toast.success('邀请码已复制')
}

const handleUpdatePermissions = async () => {
  if (!team.value) return

  isUpdatingPermissions.value = true
  try {
    await updatePermissions(team.value.id, selectedModules.value)
    toast.success('权限设置已更新')
  } catch (e: any) {
    toast.error(e.message || '更新失败')
    // Revert on failure
    selectedModules.value = [...team.value.modulePermissions]
  } finally {
    isUpdatingPermissions.value = false
  }
}

const handleRemoveMember = async (memberId: string, memberName?: string) => {
  if (!team.value) return

  const confirmed = await confirm({
    title: '移除成员',
    message: `确定要移除成员 "${memberName || '未命名'}" 吗？`,
    variant: 'danger',
    confirmText: '移除'
  })

  if (!confirmed) return

  try {
    await removeMember(team.value.id, memberId)
    toast.success('成员已移除')
  } catch (e: any) {
    toast.error(e.message || '移除失败')
  }
}

const handleLeaveTeam = async () => {
  const confirmed = await confirm({
    title: '退出团队',
    message: '确定要退出当前团队吗？',
    variant: 'warning',
    confirmText: '退出'
  })

  if (!confirmed) return

  try {
    await leaveTeam()
    toast.success('已退出团队')
    createName.value = ''
    joinCode.value = ''
  } catch (e: any) {
    toast.error(e.message || '退出失败')
  }
}

const handleDissolveTeam = async () => {
  if (!team.value) return

  const confirmed = await confirm({
    title: '解散团队',
    message: '确定要解散团队吗？此操作不可恢复，所有成员将被移除。',
    variant: 'danger',
    confirmText: '解散团队'
  })

  if (!confirmed) return

  try {
    await dissolveTeam(team.value.id)
    toast.success('团队已解散')
    createName.value = ''
    joinCode.value = ''
  } catch (e: any) {
    toast.error(e.message || '解散失败')
  }
}

// Helpers
const formatDate = (dateStr: string) => {
  return new Date(dateStr).toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}
</script>

<template>
  <div class="max-w-4xl mx-auto py-6 space-y-6">
    <div class="flex items-center justify-between mb-6">
      <h1 class="text-2xl font-bold text-gray-900 dark:text-white">团队设置</h1>
    </div>

    <!-- Loading State -->
    <div v-if="loading && !team" class="flex justify-center py-12">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
    </div>

    <!-- No Team View -->
    <div v-else-if="!team" class="grid grid-cols-1 md:grid-cols-2 gap-6">
      <!-- Create Team -->
      <UiCard>
        <template #header>
          <h2 class="text-lg font-medium text-gray-900 dark:text-white">创建团队</h2>
        </template>
        <div class="space-y-4">
          <p class="text-sm text-gray-500 dark:text-gray-400">
            创建一个新团队，邀请他人加入并共享资源。
          </p>
          <UiInput v-model="createName" label="团队名称" placeholder="例如：我的家庭组" />
          <UiButton variant="default" class="w-full" :loading="loading" @click="handleCreateTeam">
            创建团队
          </UiButton>
        </div>
      </UiCard>

      <!-- Join Team -->
      <UiCard>
        <template #header>
          <h2 class="text-lg font-medium text-gray-900 dark:text-white">加入团队</h2>
        </template>
        <div class="space-y-4">
          <p class="text-sm text-gray-500 dark:text-gray-400">使用邀请码加入现有的团队。</p>
          <UiInput v-model="joinCode" label="邀请码" placeholder="输入邀请码" />
          <UiButton variant="secondary" class="w-full" :loading="loading" @click="handleJoinTeam">
            加入团队
          </UiButton>
        </div>
      </UiCard>
    </div>

    <!-- Team Details View -->
    <div v-else class="space-y-6">
      <!-- Team Info -->
      <UiCard>
        <div class="flex justify-between items-start">
          <div>
            <h2 class="text-xl font-bold text-gray-900 dark:text-white mb-1">
              {{ team.name }}
            </h2>
            <p class="text-sm text-gray-500">
              创建于 {{ formatDate(team.createdAt) }} · {{ team.members.length }} 位成员
            </p>
          </div>
          <div class="px-3 py-1 bg-primary-50 text-primary-700 rounded-full text-sm font-medium">
            {{ isOwner ? '创建者' : '成员' }}
          </div>
        </div>
      </UiCard>

      <!-- Invite Code (Owner Only) -->
      <UiCard v-if="isOwner">
        <template #header>
          <h3 class="text-lg font-medium text-gray-900 dark:text-white">邀请成员</h3>
        </template>
        <div class="space-y-4">
          <div class="flex items-end gap-4">
            <div class="flex-1">
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">
                团队邀请码
              </label>
              <div class="flex items-center gap-2">
                <code
                  class="block flex-1 p-3 bg-gray-50 dark:bg-dark-900 rounded-lg text-lg font-mono tracking-wider border border-gray-200 dark:border-dark-600"
                >
                  {{ team.inviteCode }}
                </code>
                <UiButton variant="secondary" @click="copyInviteCode"> 复制 </UiButton>
                <UiButton
                  variant="ghost"
                  :loading="isRefreshingCode"
                  title="刷新邀请码"
                  @click="handleRefreshCode"
                >
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                    />
                  </svg>
                </UiButton>
              </div>
            </div>
          </div>
          <p class="text-sm text-gray-500">
            邀请码有效期至：{{ formatDate(team.inviteCodeExpiresAt) }}
          </p>
        </div>
      </UiCard>

      <!-- Module Permissions (Owner Only) -->
      <UiCard v-if="isOwner">
        <template #header>
          <div class="flex items-center justify-between">
            <h3 class="text-lg font-medium text-gray-900 dark:text-white">模块权限</h3>
            <UiButton size="sm" :loading="isUpdatingPermissions" @click="handleUpdatePermissions">
              保存设置
            </UiButton>
          </div>
        </template>
        <div class="space-y-2">
          <p class="text-sm text-gray-500 mb-4">选择团队成员可以使用的功能模块。</p>
          <div class="grid grid-cols-2 md:grid-cols-3 gap-4">
            <label
              v-for="module in availableModules"
              :key="module.value"
              class="flex items-center space-x-3 cursor-pointer p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-dark-700 transition-colors border border-transparent hover:border-gray-200 dark:hover:border-dark-600"
            >
              <input
                v-model="selectedModules"
                type="checkbox"
                :value="module.value"
                class="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
              />
              <span class="text-gray-900 dark:text-gray-200">{{ module.label }}</span>
            </label>
          </div>
        </div>
      </UiCard>

      <!-- Members List -->
      <UiCard>
        <template #header>
          <h3 class="text-lg font-medium text-gray-900 dark:text-white">团队成员</h3>
        </template>
        <div class="divide-y divide-gray-100 dark:divide-dark-700 -mx-5">
          <div
            v-for="member in team.members"
            :key="member.userId"
            class="flex items-center justify-between px-5 py-3 hover:bg-gray-50 dark:hover:bg-dark-700/50 transition-colors"
          >
            <div class="flex items-center gap-3">
              <div
                class="h-8 w-8 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center font-bold text-sm"
              >
                {{ (member.userName || 'U')[0].toUpperCase() }}
              </div>
              <div>
                <p class="text-sm font-medium text-gray-900 dark:text-white">
                  {{ member.userName || member.userEmail || '未命名用户' }}
                </p>
                <p class="text-xs text-gray-500">加入时间：{{ formatDate(member.joinedAt) }}</p>
              </div>
            </div>
            <div class="flex items-center gap-3">
              <span
                class="text-xs px-2 py-1 rounded-full"
                :class="
                  member.role === 'owner'
                    ? 'bg-primary-100 text-primary-700'
                    : 'bg-gray-100 text-gray-700 dark:bg-dark-700 dark:text-gray-300'
                "
              >
                {{ member.role === 'owner' ? '创建者' : '成员' }}
              </span>

              <UiButton
                v-if="isOwner && member.role !== 'owner'"
                variant="ghost"
                size="sm"
                class="text-red-600 hover:text-red-700 hover:bg-red-50"
                title="移除成员"
                @click="handleRemoveMember(member.userId, member.userName)"
              >
                移除
              </UiButton>
            </div>
          </div>
        </div>
      </UiCard>

      <!-- Danger Zone -->
      <UiCard class="border-red-100 dark:border-red-900/30">
        <template #header>
          <h3 class="text-lg font-medium text-red-600">危险区域</h3>
        </template>

        <div class="space-y-4">
          <div v-if="!isOwner" class="flex items-center justify-between">
            <div>
              <p class="font-medium text-gray-900 dark:text-white">退出团队</p>
              <p class="text-sm text-gray-500">退出当前团队，您将失去访问团队资源的权限。</p>
            </div>
            <UiButton variant="destructive" @click="handleLeaveTeam"> 退出团队 </UiButton>
          </div>

          <div v-if="isOwner" class="flex items-center justify-between">
            <div>
              <p class="font-medium text-gray-900 dark:text-white">解散团队</p>
              <p class="text-sm text-gray-500">永久删除团队及其所有数据。此操作无法撤销。</p>
            </div>
            <UiButton variant="destructive" @click="handleDissolveTeam"> 解散团队 </UiButton>
          </div>
        </div>
      </UiCard>
    </div>
  </div>
</template>
