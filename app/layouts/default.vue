<template>
  <div class="flex h-screen bg-background text-foreground overflow-hidden relative">
    <!-- 炫酷水波纹背景 - 全局背景 -->
    <div class="absolute inset-0 z-0 pointer-events-none overflow-hidden" aria-hidden="true">
      <!-- 个人模式 - 蓝色水波纹 -->
      <div v-if="!teamMode" class="water-bg personal">
        <div class="water-wave water-wave-1 motion-reduce:animate-none"></div>
        <div class="water-wave water-wave-2 motion-reduce:animate-none"></div>
        <div class="water-wave water-wave-3 motion-reduce:animate-none"></div>
        <div class="water-shimmer motion-reduce:animate-none"></div>
      </div>
      <!-- 团队模式 - 紫色水波纹 -->
      <div v-else class="water-bg team">
        <div class="water-wave water-wave-1 motion-reduce:animate-none"></div>
        <div class="water-wave water-wave-2 motion-reduce:animate-none"></div>
        <div class="water-wave water-wave-3 motion-reduce:animate-none"></div>
        <div class="water-shimmer motion-reduce:animate-none"></div>
      </div>
    </div>

    <!-- Sidebar -->
    <aside
      class="fixed inset-y-0 left-0 z-50 w-64 glass border-r border-white/20 dark:border-white/10 transform transition-transform duration-300 ease-in-out md:translate-x-0 md:static md:flex-shrink-0 will-change-transform flex flex-col"
      :class="{ '-translate-x-full': !sidebarOpen }"
    >
      <!-- Sidebar Content -->
      <div class="h-20 flex items-center px-6 border-b border-white/10">
        <div
          class="w-10 h-10 rounded-xl bg-gradient-primary flex items-center justify-center text-white mr-3 shadow-lg shadow-indigo-500/30 transform hover:scale-105 transition-transform duration-300"
        >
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
            aria-hidden="true"
          >
            <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path>
            <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>
          </svg>
        </div>
        <h1
          class="text-2xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-300"
        >
          记事本
        </h1>
      </div>

      <nav
        class="flex-1 overflow-y-auto py-6 px-4 space-y-2 scrollbar-thin scrollbar-thumb-gray-200 dark:scrollbar-thumb-gray-800"
      >
        <template v-for="item in navItems" :key="item.path">
          <NuxtLink
            v-if="!item.admin || (user as { role?: string })?.role === 'admin'"
            :to="item.path"
            class="flex items-center px-4 py-3 text-sm font-medium rounded-xl group transition-all duration-300 relative overflow-hidden"
            active-class="bg-gradient-primary text-white shadow-lg shadow-indigo-500/20"
            :class="[
              $route.path.startsWith(item.path)
                ? ''
                : 'text-muted-foreground hover:bg-white/50 dark:hover:bg-white/5 hover:text-foreground hover:translate-x-1'
            ]"
          >
            <!-- Icons -->
            <svg
              class="w-5 h-5 mr-3 shrink-0 transition-transform duration-300 group-hover:scale-110"
              :class="
                $route.path.startsWith(item.path)
                  ? 'text-white'
                  : 'text-gray-400 group-hover:text-primary'
              "
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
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

      <div class="p-4 bg-transparent">
        <div
          class="glass-card p-4 border border-white/20 dark:border-white/10 shadow-lg backdrop-blur-md transform transition-all duration-300 hover:-translate-y-1"
        >
          <div class="flex items-center gap-3">
            <div
              class="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white font-bold shadow-md ring-2 ring-white/20"
            >
              {{ userInitials }}
            </div>
            <div class="flex-1 min-w-0">
              <p class="text-sm font-bold truncate text-gray-800 dark:text-gray-100">
                {{ user?.name || 'User' }}
              </p>
              <p class="text-xs text-muted-foreground truncate">{{ user?.email }}</p>
            </div>
          </div>
        </div>
      </div>
    </aside>

    <!-- Overlay for mobile -->
    <div
      v-if="sidebarOpen"
      class="fixed inset-0 z-40 bg-background/80 backdrop-blur-sm md:hidden animate-fade"
      @click="sidebarOpen = false"
    ></div>

    <!-- Main Content -->
    <div class="flex-1 flex flex-col min-w-0 overflow-hidden bg-transparent relative z-10">
      <!-- Header -->
      <header
        class="h-16 flex items-center justify-between px-4 sm:px-6 glass border-b border-white/20 dark:border-white/10 z-30 relative"
      >
        <button
          class="md:hidden p-2 -ml-2 text-muted-foreground hover:text-foreground"
          @click="sidebarOpen = !sidebarOpen"
          aria-label="Open sidebar"
        >
          <span class="sr-only">Open sidebar</span>
          <svg
            aria-hidden="true"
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
              aria-label="切换主题"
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
                aria-hidden="true"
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
                aria-hidden="true"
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
              aria-hidden="true"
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
      <main class="flex-1 overflow-y-auto flex flex-col p-0 relative z-10">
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

watchEffect(() => {
  if (import.meta.client) document.documentElement.classList.toggle('team-mode', teamMode.value)
})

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

<style scoped>
/* ============================================
   炫酷水波纹背景效果
   ============================================ */

/* 水波纹背景容器 */
.water-bg {
  position: absolute;
  inset: 0;
  overflow: hidden;
}

/* 水波纹层 */
.water-wave {
  position: absolute;
  width: 200%;
  height: 200%;
  top: -50%;
  left: -50%;
  opacity: 0;
  border-radius: 40%;
  animation: water-flow 12s ease-in-out infinite;
}

/* 个人模式 - 清澈蓝色水波 */
.water-bg.personal .water-wave {
  background:
    radial-gradient(ellipse at 30% 20%, rgba(59, 130, 246, 0.15) 0%, transparent 50%),
    radial-gradient(ellipse at 70% 80%, rgba(37, 99, 235, 0.12) 0%, transparent 45%),
    linear-gradient(
      135deg,
      transparent 20%,
      rgba(59, 130, 246, 0.08) 35%,
      rgba(96, 165, 250, 0.12) 50%,
      rgba(59, 130, 246, 0.08) 65%,
      transparent 80%
    );
}

.water-bg.personal .water-wave-1 {
  animation-duration: 15s;
  animation-delay: 0s;
}

.water-bg.personal .water-wave-2 {
  animation-duration: 20s;
  animation-delay: -5s;
  animation-direction: reverse;
}

.water-bg.personal .water-wave-3 {
  animation-duration: 25s;
  animation-delay: -10s;
}

/* 团队模式 - 梦幻紫色水波 */
.water-bg.team .water-wave {
  background:
    radial-gradient(ellipse at 25% 25%, rgba(139, 92, 246, 0.2) 0%, transparent 50%),
    radial-gradient(ellipse at 75% 75%, rgba(124, 58, 237, 0.18) 0%, transparent 45%),
    radial-gradient(ellipse at 50% 50%, rgba(167, 139, 250, 0.1) 0%, transparent 60%),
    linear-gradient(
      135deg,
      transparent 15%,
      rgba(139, 92, 246, 0.12) 30%,
      rgba(124, 58, 237, 0.18) 50%,
      rgba(139, 92, 246, 0.12) 70%,
      transparent 85%
    );
}

.water-bg.team .water-wave-1 {
  animation-duration: 12s;
  animation-delay: 0s;
}

.water-bg.team .water-wave-2 {
  animation-duration: 18s;
  animation-delay: -4s;
  animation-direction: reverse;
}

.water-bg.team .water-wave-3 {
  animation-duration: 22s;
  animation-delay: -8s;
}

/* 水面微光效果 */
.water-shimmer {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    90deg,
    transparent 0%,
    rgba(255, 255, 255, 0.03) 25%,
    rgba(255, 255, 255, 0.06) 50%,
    rgba(255, 255, 255, 0.03) 75%,
    transparent 100%
  );
  animation: shimmer 8s ease-in-out infinite;
}

.water-bg.team .water-shimmer {
  background: linear-gradient(
    90deg,
    transparent 0%,
    rgba(167, 139, 250, 0.05) 25%,
    rgba(255, 255, 255, 0.08) 50%,
    rgba(167, 139, 250, 0.05) 75%,
    transparent 100%
  );
}

/* 水波流动动画 */
@keyframes water-flow {
  0% {
    transform: rotate(0deg) scale(1);
    opacity: 0.6;
  }
  25% {
    transform: rotate(90deg) scale(1.05);
    opacity: 0.8;
  }
  50% {
    transform: rotate(180deg) scale(1);
    opacity: 0.6;
  }
  75% {
    transform: rotate(270deg) scale(0.95);
    opacity: 0.8;
  }
  100% {
    transform: rotate(360deg) scale(1);
    opacity: 0.6;
  }
}

/* 微光闪烁动画 */
@keyframes shimmer {
  0%,
  100% {
    opacity: 0.3;
    transform: translateX(-100%);
  }
  50% {
    opacity: 0.6;
    transform: translateX(100%);
  }
}

/* ============================================
   暗色模式增强
   ============================================ */

/* 个人模式暗色 - 深邃蓝色 */
:global(.dark) .water-bg.personal .water-wave {
  background:
    radial-gradient(ellipse at 30% 20%, rgba(59, 130, 246, 0.25) 0%, transparent 50%),
    radial-gradient(ellipse at 70% 80%, rgba(37, 99, 235, 0.2) 0%, transparent 45%),
    linear-gradient(
      135deg,
      transparent 15%,
      rgba(59, 130, 246, 0.15) 30%,
      rgba(96, 165, 250, 0.2) 50%,
      rgba(59, 130, 246, 0.15) 70%,
      transparent 85%
    );
}

/* 团队模式暗色 - 神秘紫色 */
:global(.dark) .water-bg.team .water-wave {
  background:
    radial-gradient(ellipse at 25% 25%, rgba(139, 92, 246, 0.3) 0%, transparent 50%),
    radial-gradient(ellipse at 75% 75%, rgba(124, 58, 237, 0.28) 0%, transparent 45%),
    radial-gradient(ellipse at 50% 50%, rgba(167, 139, 250, 0.15) 0%, transparent 60%),
    linear-gradient(
      135deg,
      transparent 10%,
      rgba(139, 92, 246, 0.2) 25%,
      rgba(124, 58, 237, 0.28) 50%,
      rgba(139, 92, 246, 0.2) 75%,
      transparent 90%
    );
}

:global(.dark) .water-shimmer {
  background: linear-gradient(
    90deg,
    transparent 0%,
    rgba(255, 255, 255, 0.02) 25%,
    rgba(255, 255, 255, 0.05) 50%,
    rgba(255, 255, 255, 0.02) 75%,
    transparent 100%
  );
}

:global(.dark) .water-bg.team .water-shimmer {
  background: linear-gradient(
    90deg,
    transparent 0%,
    rgba(167, 139, 250, 0.08) 25%,
    rgba(255, 255, 255, 0.1) 50%,
    rgba(167, 139, 250, 0.08) 75%,
    transparent 100%
  );
}
</style>
