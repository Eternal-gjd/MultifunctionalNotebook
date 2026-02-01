<template>
  <div class="relative w-full">
    <!-- Full screen background override -->
    <div
      class="fixed inset-0 bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 -z-20"
    ></div>

    <!-- Decorative elements -->
    <div
      class="fixed top-[-10%] left-[-10%] w-96 h-96 bg-purple-400/30 rounded-full blur-3xl -z-10 animate-pulse"
    ></div>
    <div
      class="fixed bottom-[-10%] right-[-10%] w-96 h-96 bg-pink-400/30 rounded-full blur-3xl -z-10 animate-pulse delay-1000"
    ></div>

    <div
      class="card w-full backdrop-blur-xl bg-white/10 dark:bg-black/20 border border-white/20 shadow-2xl rounded-2xl overflow-hidden transition-all duration-300 hover:shadow-primary/20"
    >
      <!-- Theme Toggle -->
      <ClientOnly>
        <button
          class="absolute top-4 right-4 p-2 rounded-full text-white/70 hover:bg-white/10 transition-colors backdrop-blur-sm"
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

      <div class="card-header space-y-2 text-center pb-6 pt-8">
        <div class="flex justify-center mb-6">
          <div
            class="w-16 h-16 rounded-2xl bg-gradient-to-tr from-primary to-purple-600 flex items-center justify-center text-white shadow-lg shadow-primary/30 transform transition-transform hover:scale-110 duration-300"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="32"
              height="32"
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
        </div>
        <h1 class="text-3xl font-bold tracking-tight text-white drop-shadow-sm">欢迎回来</h1>
        <p class="text-white/70">请输入您的账号密码登录</p>
      </div>

      <div class="card-content px-8 pb-8">
        <form class="space-y-5" @submit.prevent="handleLogin">
          <div class="space-y-2 group">
            <label class="block text-sm font-medium text-white/90 ml-1" for="email">邮箱地址</label>
            <div class="relative">
              <input
                id="email"
                v-model="form.email"
                type="email"
                placeholder="name@example.com"
                class="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/10 text-white placeholder:text-white/40 focus:bg-white/20 focus:border-white/30 focus:ring-2 focus:ring-white/20 transition-all duration-200 outline-none backdrop-blur-sm"
                required
              />
            </div>
          </div>
          <div class="space-y-2 group">
            <div class="flex items-center justify-between ml-1">
              <label class="block text-sm font-medium text-white/90" for="password">密码</label>
              <a
                href="#"
                class="text-xs text-white/80 hover:text-white hover:underline"
                @click.prevent
                >忘记密码?</a
              >
            </div>
            <div class="relative">
              <input
                id="password"
                v-model="form.password"
                type="password"
                placeholder="••••••••"
                class="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/10 text-white placeholder:text-white/40 focus:bg-white/20 focus:border-white/30 focus:ring-2 focus:ring-white/20 transition-all duration-200 outline-none backdrop-blur-sm"
                required
              />
            </div>
          </div>

          <div
            v-if="error"
            class="p-4 text-sm text-red-100 bg-red-500/20 border border-red-500/30 rounded-xl animate-fade-in backdrop-blur-sm"
          >
            {{ error }}
          </div>

          <button
            type="submit"
            class="w-full py-3.5 rounded-xl bg-gradient-to-r from-primary to-purple-600 text-white font-semibold shadow-lg shadow-primary/25 hover:shadow-primary/40 hover:scale-[1.02] active:scale-[0.98] transition-all duration-300 flex items-center justify-center space-x-2 mt-4"
            :disabled="loading"
          >
            <span v-if="loading" class="animate-spin">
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
                <path d="M21 12a9 9 0 1 1-6.219-8.56"></path>
              </svg>
            </span>
            <span>{{ loading ? '登录中...' : '立即登录' }}</span>
          </button>
        </form>

        <div class="mt-8 text-center text-sm">
          <span class="text-white/60">还没有账号? </span>
          <NuxtLink
            to="/auth/register"
            class="font-semibold text-white hover:text-white/90 hover:underline underline-offset-4 transition-colors"
          >
            立即注册
          </NuxtLink>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useDark, useToggle } from '@vueuse/core'

definePageMeta({
  layout: 'auth',
  auth: {
    unauthenticatedOnly: true,
    navigateAuthenticatedTo: '/dashboard'
  }
})

const { signIn } = useAuth()
const loading = ref(false)
const error = ref('')
const isDark = useDark()
const toggleDark = useToggle(isDark)

const form = reactive({
  email: '',
  password: ''
})

const handleLogin = async () => {
  error.value = ''
  if (!form.email || !form.password) {
    error.value = '请填写所有字段'
    return
  }

  loading.value = true
  try {
    const result = await signIn('credentials', {
      email: form.email,
      password: form.password,
      redirect: false
    })

    // Check if result.error is set.
    // result type is Promise<SignInResponse | undefined>.
    // SignInResponse = { error: string | null, status: number, ok: boolean, url: string | null }

    if (result?.error) {
      console.error('Login error:', result.error)
      error.value = '登录失败，请检查邮箱和密码'
    } else {
      await navigateTo('/dashboard')
    }
  } catch (e) {
    error.value = '发生错误，请稍后重试'
    console.error(e)
  } finally {
    loading.value = false
  }
}
</script>
