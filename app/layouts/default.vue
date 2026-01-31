<template>
  <div class="flex h-screen bg-background text-foreground overflow-hidden">
    <!-- Sidebar -->
    <aside
      class="fixed inset-y-0 left-0 z-50 w-64 bg-card border-r border-border transform transition-transform duration-300 ease-in-out md:translate-x-0 md:static md:flex-shrink-0"
      :class="{ '-translate-x-full': !sidebarOpen }"
    >
      <!-- Sidebar Content -->
      <div class="flex flex-col h-full">
        <div class="h-16 flex items-center px-6 border-b border-border bg-card">
          <div
            class="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-primary-foreground mr-3 shadow-sm"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path>
              <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>
            </svg>
          </div>
          <h1 class="text-xl font-bold tracking-tight">记事本</h1>
        </div>

        <nav class="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          <template v-for="item in navItems" :key="item.path">
            <NuxtLink
              v-if="!item.admin || (user as { role?: string })?.role === 'admin'"
              :to="item.path"
              class="flex items-center px-3 py-2 text-sm font-medium rounded-md group transition-all duration-200"
              active-class="bg-primary/10 text-primary shadow-sm"
              :class="[
                $route.path.startsWith(item.path)
                  ? ''
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground'
              ]"
            >
              <!-- Icons -->
              <svg
                class="w-5 h-5 mr-3 shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path
                  v-if="item.icon === 'dashboard'"
                  d="M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z"
                ></path>
                <path
                  v-if="item.icon === 'lock'"
                  d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"
                ></path>
                <path
                  v-if="item.icon === 'dollar'"
                  d="M12 1v22M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"
                ></path>
                <path
                  v-if="item.icon === 'file'"
                  d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"
                ></path>
                <polyline v-if="item.icon === 'file'" points="14 2 14 8 20 8"></polyline>
                <path v-if="item.icon === 'check'" d="M9 11l3 3L22 4"></path>
                <path
                  v-if="item.icon === 'check'"
                  d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"
                ></path>
                <path
                  v-if="item.icon === 'bookmark'"
                  d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"
                ></path>
                <polyline v-if="item.icon === 'code'" points="16 18 22 12 16 6"></polyline>
                <polyline v-if="item.icon === 'code'" points="8 6 2 12 8 18"></polyline>
                <path
                  v-if="item.icon === 'users'"
                  d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"
                ></path>
                <circle v-if="item.icon === 'users'" cx="9" cy="7" r="4"></circle>
                <path v-if="item.icon === 'users'" d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                <path v-if="item.icon === 'users'" d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                <path
                  v-if="item.icon === 'shield'"
                  d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"
                ></path>
              </svg>
              {{ item.name }}
            </NuxtLink>
          </template>
        </nav>

        <div class="p-4 border-t border-border bg-card">
          <div class="flex items-center gap-3">
            <div
              class="w-10 h-10 rounded-full bg-muted flex items-center justify-center text-muted-foreground font-semibold"
            >
              {{ userInitials }}
            </div>
            <div class="flex-1 min-w-0">
              <p class="text-sm font-medium truncate">{{ user?.name || 'User' }}</p>
              <p class="text-xs text-muted-foreground truncate">{{ user?.email }}</p>
            </div>
          </div>
        </div>
      </div>
    </aside>

    <!-- Overlay for mobile -->
    <div
      v-if="sidebarOpen"
      class="fixed inset-0 z-40 bg-background/80 backdrop-blur-sm md:hidden animate-fade-in"
      @click="sidebarOpen = false"
    ></div>

    <!-- Main Content -->
    <div class="flex-1 flex flex-col min-w-0 overflow-hidden bg-background">
      <!-- Header -->
      <header
        class="h-16 flex items-center justify-between px-4 sm:px-6 border-b border-border bg-card/80 backdrop-blur sticky top-0 z-30"
      >
        <button
          class="md:hidden p-2 -ml-2 text-muted-foreground hover:text-foreground"
          @click="sidebarOpen = !sidebarOpen"
        >
          <span class="sr-only">Open sidebar</span>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <line x1="3" y1="12" x2="21" y2="12"></line>
            <line x1="3" y1="6" x2="21" y2="6"></line>
            <line x1="3" y1="18" x2="21" y2="18"></line>
          </svg>
        </button>

        <div class="flex-1"></div>

        <div class="flex items-center space-x-3">
          <!-- Theme Toggle -->
          <ClientOnly>
            <button
              class="p-2 rounded-full text-muted-foreground hover:bg-muted transition-colors"
              title="切换主题"
              @click="toggleDark()"
            >
              <svg
                v-if="isDark"
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <circle cx="12" cy="12" r="5"></circle>
                <line x1="12" y1="1" x2="12" y2="3"></line>
                <line x1="12" y1="21" x2="12" y2="23"></line>
                <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
                <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
                <line x1="1" y1="12" x2="3" y2="12"></line>
                <line x1="21" y1="12" x2="23" y2="12"></line>
                <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
                <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
              </svg>
              <svg
                v-else
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
              </svg>
            </button>
          </ClientOnly>

          <!-- Team Switcher -->
          <div
            v-if="team"
            class="flex items-center bg-muted/50 rounded-lg p-1 border border-border"
          >
            <button
              class="px-2.5 py-1 text-xs font-medium rounded-md transition-all duration-200"
              :class="
                !teamMode
                  ? 'bg-background text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              "
              @click="teamMode = false"
            >
              个人
            </button>
            <button
              class="px-2.5 py-1 text-xs font-medium rounded-md transition-all duration-200"
              :class="
                teamMode
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              "
              @click="teamMode = true"
            >
              团队
            </button>
          </div>

          <div class="h-6 w-px bg-border"></div>

          <button
            class="flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors"
            @click="handleLogout"
          >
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
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
              <polyline points="16 17 21 12 16 7"></polyline>
              <line x1="21" y1="12" x2="9" y2="12"></line>
            </svg>
            <span>退出</span>
          </button>
        </div>
      </header>

      <!-- Page Content -->
      <main class="flex-1 overflow-y-auto flex flex-col p-0 relative">
        <div class="flex-1 p-4 sm:p-6 lg:p-8">
          <slot />
        </div>
        <LayoutFooter />
      </main>
    </div>
    <UiToastContainer />
    <UiConfirmDialog />
  </div>
</template>

<script setup lang="ts">
import { useDark, useToggle } from '@vueuse/core'

const sidebarOpen = ref(false)
const { data, signOut } = useAuth()
const isDark = useDark()
const toggleDark = useToggle(isDark)

const user = computed(() => data.value?.user)
const userInitials = computed(() => {
  const name = user.value?.name || user.value?.email || 'U'
  return name.substring(0, 2).toUpperCase()
})

const handleLogout = async () => {
  await signOut({ callbackUrl: '/auth/login' })
}

const { team, fetchMyTeam } = useTeam()
const teamMode = ref(false)

// Provide teamMode to child components
provide('teamMode', teamMode)

watchEffect(() => { if (process.client) document.documentElement.classList.toggle('team-mode', teamMode.value) })

onMounted(async () => {
  try {
    await fetchMyTeam()
    if (team.value) {
      const stored = localStorage.getItem('teamMode')
      if (stored === 'true') {
        teamMode.value = true
      }
    }
  } catch (e) {
    console.error('Failed to fetch team info', e)
  }
})

watch(teamMode, (newVal) => {
  if (team.value) {
    localStorage.setItem('teamMode', String(newVal))
  }
})

watch(team, (newTeam) => {
  if (!newTeam && teamMode.value) {
    teamMode.value = false
    localStorage.removeItem('teamMode')
  }
})

const navItems = [
  { name: '仪表板', path: '/dashboard', icon: 'dashboard' },
  { name: '密码保险箱', path: '/passwords', icon: 'lock' },
  { name: '财务记录', path: '/finance', icon: 'dollar' },
  { name: '笔记', path: '/notes', icon: 'file' },
  { name: '待办事项', path: '/todos', icon: 'check' },
  { name: '书签', path: '/bookmarks', icon: 'bookmark' },
  { name: '文本片段', path: '/snippets', icon: 'code' },
  { name: '团队', path: '/teams', icon: 'users' },
  { name: '管理后台', path: '/admin', icon: 'shield', admin: true }
]
</script>
