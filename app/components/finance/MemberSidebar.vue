<template>
  <aside
    class="fixed top-0 left-64 h-full w-56 bg-card border-r shadow-lg z-30 transform transition-transform duration-300"
    :class="{ '-translate-x-full': !isOpen }"
  >
    <!-- Header -->
    <div class="p-4 border-b">
      <div class="flex items-center justify-between">
        <h3 class="font-semibold text-sm text-muted-foreground">团队成员</h3>
        <button class="p-1 hover:bg-muted rounded-md transition-colors" @click="$emit('close')">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </div>
    </div>

    <!-- Member List -->
    <div class="p-2 space-y-1 overflow-y-auto max-h-[calc(100vh-80px)]">
      <!-- 加载中状态 -->
      <div v-if="loading" class="space-y-2 py-2">
        <div v-for="i in 3" :key="i" class="flex items-center gap-3 px-3 py-2 animate-pulse">
          <div class="h-8 w-8 rounded-full bg-muted"></div>
          <div class="flex-1 h-4 bg-muted rounded"></div>
        </div>
      </div>

      <template v-else>
        <!-- 全部成员选项 -->
        <button
          class="w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors text-left"
          :class="selectedId === null ? 'bg-primary/10 text-primary' : 'hover:bg-muted'"
          @click="$emit('select', null)"
        >
          <div class="h-8 w-8 rounded-full bg-muted flex items-center justify-center shrink-0">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
              <circle cx="9" cy="7" r="4"></circle>
              <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
              <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
            </svg>
          </div>
          <span class="text-sm font-medium">全部成员</span>
        </button>

        <!-- 空成员列表提示 -->
        <div v-if="members.length === 0" class="text-center py-4 text-muted-foreground text-sm">
          暂无其他成员
        </div>

        <!-- 各个成员 -->
        <button
          v-for="member in members"
          :key="member.userId"
          class="w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors text-left"
          :class="selectedId === member.userId ? 'bg-primary/10 text-primary' : 'hover:bg-muted'"
          @click="$emit('select', member.userId)"
        >
          <!-- 首字母头像 -->
          <div
            class="h-8 w-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 text-white flex items-center justify-center font-bold text-sm shrink-0"
          >
            {{ (member.userName || member.userEmail || 'U')[0].toUpperCase() }}
          </div>
          <!-- 名字 (截断) -->
          <div class="flex-1 min-w-0">
            <span class="text-sm font-medium truncate block">
              {{ member.userName || member.userEmail || '未命名用户' }}
            </span>
            <span v-if="member.role === 'owner'" class="text-xs text-muted-foreground">创建者</span>
          </div>
        </button>
      </template>
    </div>
  </aside>
</template>

<script setup lang="ts">
import type { TeamMember } from '~/composables/useTeam'

defineProps<{
  members: TeamMember[]
  selectedId: string | null
  isOpen: boolean
  loading?: boolean
}>()

defineEmits<{
  (e: 'select', memberId: string | null): void
  (e: 'close'): void
}>()
</script>
