<template>
  <div
    class="card w-full shadow-xl dark:shadow-none bg-white/80 dark:bg-card/80 backdrop-blur-sm border-0 dark:border dark:border-border"
  >
    <div class="card-header space-y-1 text-center pb-2">
      <div class="flex justify-center mb-4">
        <div
          class="w-12 h-12 rounded-xl bg-primary flex items-center justify-center text-primary-foreground shadow-lg shadow-primary/30"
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
          >
            <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
            <circle cx="8.5" cy="7" r="4"></circle>
            <line x1="20" y1="8" x2="20" y2="14"></line>
            <line x1="23" y1="11" x2="17" y2="11"></line>
          </svg>
        </div>
      </div>
      <h1 class="card-title text-2xl tracking-tight">创建新账号</h1>
      <p class="card-description">开始您的记事本之旅</p>
    </div>

    <div class="card-content pt-4">
      <form class="space-y-4" @submit.prevent="handleRegister">
        <div class="space-y-2">
          <label class="label" for="name">用户名</label>
          <input
            id="name"
            v-model="form.name"
            type="text"
            placeholder="John Doe"
            class="input transition-all duration-200 focus:ring-2 focus:ring-primary/20"
            required
            minlength="2"
          />
        </div>
        <div class="space-y-2">
          <label class="label" for="email">邮箱地址</label>
          <input
            id="email"
            v-model="form.email"
            type="email"
            placeholder="name@example.com"
            class="input transition-all duration-200 focus:ring-2 focus:ring-primary/20"
            required
          />
        </div>
        <div class="space-y-2">
          <label class="label" for="password">密码</label>
          <input
            id="password"
            v-model="form.password"
            type="password"
            class="input transition-all duration-200 focus:ring-2 focus:ring-primary/20"
            required
            minlength="6"
          />
          <p class="text-xs text-muted-foreground">密码至少需要6个字符</p>
        </div>

        <div
          v-if="error"
          class="p-3 text-sm text-destructive bg-destructive/10 rounded-md animate-fade-in"
        >
          {{ error }}
        </div>

        <button
          type="submit"
          class="btn-primary w-full shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-all duration-300"
          :disabled="loading"
        >
          <span v-if="loading" class="mr-2 animate-spin">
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
              <path d="M21 12a9 9 0 1 1-6.219-8.56"></path>
            </svg>
          </span>
          {{ loading ? '注册中...' : '注册' }}
        </button>
      </form>

      <div class="mt-6 text-center text-sm">
        <span class="text-muted-foreground">已有账号? </span>
        <NuxtLink
          to="/auth/login"
          class="font-medium text-primary hover:underline underline-offset-4"
        >
          立即登录
        </NuxtLink>
      </div>
    </div>
  </div>

  <!-- Theme Toggle -->
  <ClientOnly>
    <button
      class="absolute top-4 right-4 p-2 rounded-full text-muted-foreground hover:bg-muted transition-colors"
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
  name: '',
  email: '',
  password: ''
})

const handleRegister = async () => {
  error.value = ''
  if (!form.name || !form.email || !form.password) {
    error.value = '请填写所有字段'
    return
  }

  if (form.password.length < 6) {
    error.value = '密码长度至少为6位'
    return
  }

  loading.value = true
  try {
    const { data: _data, error: fetchError } = await useFetch('/api/auth/register', {
      method: 'POST',
      body: form
    })

    if (fetchError.value) {
      error.value = fetchError.value.statusMessage || '注册失败，请稍后重试'
      if (fetchError.value.data && fetchError.value.data.message) {
        error.value = fetchError.value.data.message
      }
      return
    }

    // Auto login after register
    const result = await signIn('credentials', {
      email: form.email,
      password: form.password,
      redirect: false
    })

    if (result?.error) {
      await navigateTo('/auth/login')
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
