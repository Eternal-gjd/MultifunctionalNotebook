<template>
  <div class="space-y-8 animate-fade-in">
    <!-- Welcome Section -->
    <div class="flex flex-col md:flex-row md:items-end justify-between gap-4">
      <div>
        <h2 class="text-3xl font-bold tracking-tight">你好, {{ user?.name || '朋友' }} 👋</h2>
        <p class="text-muted-foreground mt-2">这里是您的个人数字中心概览。</p>
      </div>
      <div class="flex gap-2">
        <NuxtLink to="/notes" class="btn-primary">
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
            class="mr-2"
          >
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
          新建笔记
        </NuxtLink>
      </div>
    </div>

    <!-- Stats Grid -->
    <div class="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <!-- Finance Card -->
      <div class="card p-6 hover:shadow-lg transition-shadow duration-300">
        <div class="flex items-center justify-between space-y-0 pb-2">
          <p class="text-sm font-medium text-muted-foreground">本月结余</p>
          <div class="p-2 rounded-full bg-amber-500">
            <svg
              class="w-4 h-4 text-white"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <line x1="12" y1="1" x2="12" y2="23"></line>
              <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
            </svg>
          </div>
        </div>
        <template v-if="loading">
          <div class="h-8 w-24 bg-muted animate-pulse rounded"></div>
          <div class="h-4 w-32 bg-muted animate-pulse rounded mt-1"></div>
        </template>
        <template v-else>
          <div class="text-2xl font-bold">
            {{ formatCurrency(financeStats?.monthly?.balance ?? 0) }}
          </div>
          <p class="text-xs text-muted-foreground mt-1">
            收入 {{ formatCurrency(financeStats?.monthly?.income ?? 0) }} / 支出
            {{ formatCurrency(financeStats?.monthly?.expense ?? 0) }}
          </p>
        </template>
      </div>

      <!-- Notes Card -->
      <div class="card p-6 hover:shadow-lg transition-shadow duration-300">
        <div class="flex items-center justify-between space-y-0 pb-2">
          <p class="text-sm font-medium text-muted-foreground">活跃笔记</p>
          <div class="p-2 rounded-full bg-blue-500">
            <svg
              class="w-4 h-4 text-white"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
              <polyline points="14 2 14 8 20 8"></polyline>
            </svg>
          </div>
        </div>
        <template v-if="loading">
          <div class="h-8 w-12 bg-muted animate-pulse rounded"></div>
          <div class="h-4 w-20 bg-muted animate-pulse rounded mt-1"></div>
        </template>
        <template v-else>
          <div class="text-2xl font-bold">{{ notesCount }}</div>
          <p class="text-xs text-muted-foreground mt-1">条笔记</p>
        </template>
      </div>

      <!-- Todos Card -->
      <div class="card p-6 hover:shadow-lg transition-shadow duration-300">
        <div class="flex items-center justify-between space-y-0 pb-2">
          <p class="text-sm font-medium text-muted-foreground">待办事项</p>
          <div class="p-2 rounded-full bg-emerald-500">
            <svg
              class="w-4 h-4 text-white"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
              <polyline points="22 4 12 14.01 9 11.01"></polyline>
            </svg>
          </div>
        </div>
        <template v-if="loading">
          <div class="h-8 w-12 bg-muted animate-pulse rounded"></div>
          <div class="h-4 w-24 bg-muted animate-pulse rounded mt-1"></div>
        </template>
        <template v-else>
          <div class="text-2xl font-bold">{{ pendingTodosCount }}</div>
          <p class="text-xs text-muted-foreground mt-1">待处理 / {{ totalTodosCount }} 总计</p>
        </template>
      </div>

      <!-- Passwords Card -->
      <div class="card p-6 hover:shadow-lg transition-shadow duration-300">
        <div class="flex items-center justify-between space-y-0 pb-2">
          <p class="text-sm font-medium text-muted-foreground">密码保险箱</p>
          <div class="p-2 rounded-full bg-primary">
            <svg
              class="w-4 h-4 text-white"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
              <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
            </svg>
          </div>
        </div>
        <template v-if="loading">
          <div class="h-8 w-16 bg-muted animate-pulse rounded"></div>
          <div class="h-4 w-24 bg-muted animate-pulse rounded mt-1"></div>
        </template>
        <template v-else>
          <div class="text-2xl font-bold">
            {{ passwordStatus?.isUnlocked ? '已解锁' : '已锁定' }}
          </div>
          <p class="text-xs text-muted-foreground mt-1">
            {{ passwordStatus?.hasMasterPassword ? '主密码已设置' : '未设置主密码' }}
          </p>
        </template>
      </div>
    </div>

    <!-- Error Message -->
    <div
      v-if="error"
      class="p-4 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm"
    >
      <p>{{ error }}</p>
    </div>

    <!-- Recent Activity / Sections -->
    <div class="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
      <div class="col-span-4 card">
        <div class="card-header">
          <h3 class="card-title text-lg">最近活动</h3>
        </div>
        <div class="card-content">
          <template v-if="loading">
            <div class="space-y-8">
              <div v-for="i in 3" :key="i" class="flex items-center">
                <div class="h-9 w-9 rounded-full bg-muted animate-pulse"></div>
                <div class="ml-4 space-y-2 flex-1">
                  <div class="h-4 w-32 bg-muted animate-pulse rounded"></div>
                  <div class="h-3 w-20 bg-muted animate-pulse rounded"></div>
                </div>
                <div class="h-4 w-16 bg-muted animate-pulse rounded"></div>
              </div>
            </div>
          </template>
          <template v-else-if="recentTransactions.length === 0">
            <div class="text-center py-8 text-muted-foreground">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="48"
                height="48"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.5"
                stroke-linecap="round"
                stroke-linejoin="round"
                class="mx-auto mb-4 opacity-50"
              >
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                <polyline points="14 2 14 8 20 8"></polyline>
                <line x1="16" y1="13" x2="8" y2="13"></line>
                <line x1="16" y1="17" x2="8" y2="17"></line>
              </svg>
              <p>暂无财务记录</p>
              <NuxtLink
                to="/finance"
                class="text-primary hover:underline text-sm mt-2 inline-block"
              >
                添加第一笔交易
              </NuxtLink>
            </div>
          </template>
          <template v-else>
            <div class="space-y-8">
              <div v-for="tx in recentTransactions" :key="tx.id" class="flex items-center">
                <div
                  :class="[
                    'h-9 w-9 rounded-full flex items-center justify-center border',
                    tx.type === 'income'
                      ? 'bg-emerald-500/10 border-emerald-500/20'
                      : 'bg-red-500/10 border-red-500/20'
                  ]"
                >
                  <div
                    :class="[
                      'h-2.5 w-2.5 rounded-full',
                      tx.type === 'income' ? 'bg-emerald-500' : 'bg-red-500'
                    ]"
                  ></div>
                </div>
                <div class="ml-4 space-y-1">
                  <p class="text-sm font-medium leading-none">
                    {{ tx.description || tx.category || (tx.type === 'income' ? '收入' : '支出') }}
                  </p>
                  <p class="text-xs text-muted-foreground">{{ formatRelativeTime(tx.date) }}</p>
                </div>
                <div
                  :class="[
                    'ml-auto font-medium text-sm',
                    tx.type === 'income' ? 'text-emerald-600' : 'text-red-600'
                  ]"
                >
                  {{ tx.type === 'income' ? '+' : '-' }} {{ formatCurrency(tx.amount) }}
                </div>
              </div>
            </div>
          </template>
        </div>
      </div>

      <div class="col-span-3 card">
        <div class="card-header">
          <h3 class="card-title text-lg">快速访问</h3>
        </div>
        <div class="card-content">
          <div class="grid grid-cols-2 gap-4">
            <NuxtLink
              to="/passwords"
              class="flex flex-col items-center justify-center p-4 rounded-lg bg-muted/50 hover:bg-muted transition-colors border border-transparent hover:border-border"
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
                class="mb-2 text-primary"
              >
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
              </svg>
              <span class="text-sm font-medium">密码</span>
            </NuxtLink>
            <NuxtLink
              to="/todos"
              class="flex flex-col items-center justify-center p-4 rounded-lg bg-muted/50 hover:bg-muted transition-colors border border-transparent hover:border-border"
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
                class="mb-2 text-emerald-500"
              >
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                <polyline points="22 4 12 14.01 9 11.01"></polyline>
              </svg>
              <span class="text-sm font-medium">待办</span>
            </NuxtLink>
            <NuxtLink
              to="/notes"
              class="flex flex-col items-center justify-center p-4 rounded-lg bg-muted/50 hover:bg-muted transition-colors border border-transparent hover:border-border"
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
                class="mb-2 text-blue-500"
              >
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                <polyline points="14 2 14 8 20 8"></polyline>
                <line x1="16" y1="13" x2="8" y2="13"></line>
                <line x1="16" y1="17" x2="8" y2="17"></line>
                <polyline points="10 9 9 9 8 9"></polyline>
              </svg>
              <span class="text-sm font-medium">笔记</span>
            </NuxtLink>
            <NuxtLink
              to="/finance"
              class="flex flex-col items-center justify-center p-4 rounded-lg bg-muted/50 hover:bg-muted transition-colors border border-transparent hover:border-border"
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
                class="mb-2 text-amber-500"
              >
                <line x1="12" y1="1" x2="12" y2="23"></line>
                <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
              </svg>
              <span class="text-sm font-medium">财务</span>
            </NuxtLink>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// Types for API responses
interface FinanceStatsResponse {
  year: number
  month: number
  monthly: {
    income: number
    expense: number
    balance: number
  }
  categories: {
    income: Array<{ category: string; total: number; count: number }>
    expense: Array<{ category: string; total: number; count: number }>
  }
  trend: Array<{ month: number; income: number; expense: number }>
}

interface NotesResponse {
  notes: Array<{ id: string; title: string }>
}

interface Todo {
  id: string
  title: string
  status: 'pending' | 'completed'
}

interface TodosResponse {
  todos: Todo[]
}

interface PasswordStatusResponse {
  hasMasterPassword: boolean
  isUnlocked: boolean
  unlockedAt: string | null
}

interface Transaction {
  id: string
  type: 'income' | 'expense'
  amount: number
  category: string
  account: string
  description: string
  tags: string[]
  date: string
  isTemplate: boolean
  templateName?: string
  createdAt: string
  updatedAt: string
}

interface TransactionsResponse {
  transactions: Transaction[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
  stats: {
    income: number
    expense: number
    balance: number
  }
}

const { data } = useAuth()
const user = computed(() => data.value?.user)
const toast = useToast()

// State
const loading = ref(true)
const error = ref<string | null>(null)
const financeStats = ref<FinanceStatsResponse | null>(null)
const notesCount = ref(0)
const pendingTodosCount = ref(0)
const totalTodosCount = ref(0)
const passwordStatus = ref<PasswordStatusResponse | null>(null)
const recentTransactions = ref<Transaction[]>([])

// Currency formatter
const currencyFormatter = new Intl.NumberFormat('zh-CN', { style: 'currency', currency: 'CNY' })
const formatCurrency = (value: number) => currencyFormatter.format(value)

// Relative time formatter
const formatRelativeTime = (dateStr: string) => {
  const date = new Date(dateStr)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)

  if (diffMins < 1) return '刚刚'
  if (diffMins < 60) return `${diffMins}分钟前`
  if (diffHours < 24) return `${diffHours}小时前`
  if (diffDays < 7) return `${diffDays}天前`
  return date.toLocaleDateString('zh-CN')
}

// Fetch dashboard data on mount
onMounted(async () => {
  try {
    // Calculate current month date range
    const now = new Date()
    const startDate = new Date(now.getFullYear(), now.getMonth(), 1).toISOString()
    const endDate = new Date(
      now.getFullYear(),
      now.getMonth() + 1,
      0,
      23,
      59,
      59,
      999
    ).toISOString()

    // Fetch all data in parallel (cast $fetch as any to avoid Nuxt typed routes recursion)
    const fetchFn = $fetch as (url: string, opts?: Record<string, unknown>) => Promise<unknown>

    const [financeStatsRes, notesRes, todosRes, passwordStatusRes, transactionsRes] =
      await Promise.all([
        fetchFn('/api/finance/stats', { query: { startDate, endDate } }).catch(() => null),
        fetchFn('/api/notes').catch(() => null),
        fetchFn('/api/todos').catch(() => null),
        fetchFn('/api/passwords/status').catch(() => null),
        fetchFn('/api/finance/transactions', { query: { limit: 3 } }).catch(() => null)
      ])

    // Process finance stats
    if (financeStatsRes) {
      financeStats.value = financeStatsRes as FinanceStatsResponse
    }

    // Process notes count
    if (notesRes) {
      const notes = notesRes as NotesResponse
      notesCount.value = notes.notes?.length ?? 0
    }

    // Process todos count
    if (todosRes) {
      const todos = todosRes as TodosResponse
      totalTodosCount.value = todos.todos?.length ?? 0
      pendingTodosCount.value = todos.todos?.filter((t) => t.status === 'pending').length ?? 0
    }

    // Process password status
    if (passwordStatusRes) {
      passwordStatus.value = passwordStatusRes as PasswordStatusResponse
    }

    // Process recent transactions
    if (transactionsRes) {
      const txRes = transactionsRes as TransactionsResponse
      recentTransactions.value = txRes.transactions ?? []
    }
  } catch (e) {
    const err = e as Error
    error.value = err.message || '加载仪表盘数据失败'
    toast.error(error.value)
  } finally {
    loading.value = false
  }
})
</script>
