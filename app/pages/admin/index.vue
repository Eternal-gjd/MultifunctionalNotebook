<template>
  <div class="max-w-6xl mx-auto">
    <div class="mb-6">
      <h1 class="text-2xl font-bold">管理后台</h1>
      <p class="text-gray-500 dark:text-gray-400 mt-1">系统管理和统计</p>
    </div>

    <!-- 加载中 -->
    <div v-if="loading" class="flex justify-center py-12">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
    </div>

    <div v-else>
      <!-- 标签导航 -->
      <div class="border-b border-gray-200 dark:border-gray-700 mb-6">
        <nav class="-mb-px flex gap-4">
          <button
            v-for="tab in tabs"
            :key="tab.id"
            class="py-3 px-1 border-b-2 font-medium text-sm transition-colors"
            :class="
              activeTab === tab.id
                ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
            "
            @click="activeTab = tab.id"
          >
            {{ tab.name }}
          </button>
        </nav>
      </div>

      <!-- 统计面板 -->
      <div v-if="activeTab === 'stats'">
        <!-- 统计卡片 -->
        <div class="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
          <div class="card p-6">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-sm text-gray-500 dark:text-gray-400">总用户数</p>
                <p class="text-3xl font-bold mt-1">{{ stats?.users.total || 0 }}</p>
              </div>
              <div
                class="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center"
              >
                <svg
                  class="w-6 h-6 text-blue-600"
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
            </div>
            <div class="mt-4 flex items-center text-sm">
              <span class="text-green-500">+{{ stats?.users.recentWeek || 0 }}</span>
              <span class="text-gray-500 dark:text-gray-400 ml-1">本周新增</span>
            </div>
          </div>

          <div class="card p-6">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-sm text-gray-500 dark:text-gray-400">活跃用户</p>
                <p class="text-3xl font-bold mt-1">{{ stats?.users.active || 0 }}</p>
              </div>
              <div
                class="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center"
              >
                <svg
                  class="w-6 h-6 text-green-600"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                >
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                  <polyline points="22 4 12 14.01 9 11.01"></polyline>
                </svg>
              </div>
            </div>
            <div class="mt-4 flex items-center text-sm">
              <span class="text-red-500">{{ stats?.users.inactive || 0 }}</span>
              <span class="text-gray-500 dark:text-gray-400 ml-1">已禁用</span>
            </div>
          </div>

          <div class="card p-6">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-sm text-gray-500 dark:text-gray-400">待办完成率</p>
                <p class="text-3xl font-bold mt-1">{{ stats?.todos.completionRate || 0 }}%</p>
              </div>
              <div
                class="w-12 h-12 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg flex items-center justify-center"
              >
                <svg
                  class="w-6 h-6 text-yellow-600"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                >
                  <path d="M9 11l3 3L22 4"></path>
                  <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path>
                </svg>
              </div>
            </div>
            <div class="mt-4 flex items-center text-sm">
              <span>{{ stats?.todos.completed || 0 }}/{{ stats?.todos.total || 0 }}</span>
              <span class="text-gray-500 dark:text-gray-400 ml-1">已完成</span>
            </div>
          </div>

          <div class="card p-6">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-sm text-gray-500 dark:text-gray-400">总数据量</p>
                <p class="text-3xl font-bold mt-1">{{ totalRecords }}</p>
              </div>
              <div
                class="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center"
              >
                <svg
                  class="w-6 h-6 text-purple-600"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                >
                  <path
                    d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"
                  ></path>
                </svg>
              </div>
            </div>
          </div>
        </div>

        <!-- 模块统计 -->
        <div class="card">
          <div class="p-6 border-b border-gray-200 dark:border-gray-700">
            <h2 class="text-lg font-semibold">模块数据统计</h2>
          </div>
          <div class="p-6">
            <div class="grid gap-4 md:grid-cols-3 lg:grid-cols-6">
              <div
                v-for="module in stats?.modules"
                :key="module.name"
                class="text-center p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg"
              >
                <p class="text-2xl font-bold">{{ module.count }}</p>
                <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">{{ module.name }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 用户管理面板 -->
      <div v-if="activeTab === 'users'" class="card">
        <div
          class="p-6 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between"
        >
          <h2 class="text-lg font-semibold">用户管理</h2>
          <button class="btn-ghost btn-sm" @click="fetchUsers">
            <svg
              class="w-4 h-4 mr-1"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <polyline points="23 4 23 10 17 10"></polyline>
              <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"></path>
            </svg>
            刷新
          </button>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full">
            <thead>
              <tr class="border-b border-gray-200 dark:border-gray-700">
                <th class="text-left p-4 font-medium text-gray-500 dark:text-gray-400">用户</th>
                <th class="text-left p-4 font-medium text-gray-500 dark:text-gray-400">邮箱</th>
                <th class="text-left p-4 font-medium text-gray-500 dark:text-gray-400">角色</th>
                <th class="text-left p-4 font-medium text-gray-500 dark:text-gray-400">状态</th>
                <th class="text-left p-4 font-medium text-gray-500 dark:text-gray-400">注册时间</th>
                <th class="text-left p-4 font-medium text-gray-500 dark:text-gray-400">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="user in users"
                :key="user.id"
                class="border-b border-gray-100 dark:border-gray-800"
              >
                <td class="p-4">
                  <div class="flex items-center gap-3">
                    <div
                      class="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center text-sm font-medium"
                    >
                      {{ user.name.charAt(0).toUpperCase() }}
                    </div>
                    <span>{{ user.name }}</span>
                  </div>
                </td>
                <td class="p-4 text-gray-500 dark:text-gray-400">{{ user.email }}</td>
                <td class="p-4">
                  <span
                    class="px-2 py-1 text-xs rounded-full"
                    :class="
                      user.role === 'admin'
                        ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400'
                        : 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400'
                    "
                  >
                    {{ user.role === 'admin' ? '管理员' : '用户' }}
                  </span>
                </td>
                <td class="p-4">
                  <span
                    class="px-2 py-1 text-xs rounded-full"
                    :class="
                      user.isActive
                        ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                        : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                    "
                  >
                    {{ user.isActive ? '活跃' : '禁用' }}
                  </span>
                </td>
                <td class="p-4 text-gray-500 dark:text-gray-400 text-sm">
                  {{ formatDate(user.createdAt) }}
                </td>
                <td class="p-4">
                  <button
                    v-if="user.id !== currentUserId"
                    class="btn-ghost btn-sm text-sm"
                    :class="
                      user.isActive
                        ? 'text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20'
                        : 'text-green-500 hover:bg-green-50 dark:hover:bg-green-900/20'
                    "
                    @click="toggleUserStatus(user)"
                  >
                    {{ user.isActive ? '禁用' : '启用' }}
                  </button>
                  <span v-else class="text-gray-400 text-sm">当前用户</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- 分页 -->
        <div
          v-if="pagination.totalPages > 1"
          class="p-4 border-t border-gray-200 dark:border-gray-700 flex items-center justify-between"
        >
          <p class="text-sm text-gray-500">
            共 {{ pagination.total }} 条，第 {{ pagination.page }}/{{ pagination.totalPages }} 页
          </p>
          <div class="flex gap-2">
            <button
              :disabled="pagination.page <= 1"
              class="btn-outline btn-sm"
              @click="goToPage(pagination.page - 1)"
            >
              上一页
            </button>
            <button
              :disabled="pagination.page >= pagination.totalPages"
              class="btn-outline btn-sm"
              @click="goToPage(pagination.page + 1)"
            >
              下一页
            </button>
          </div>
        </div>
      </div>

      <!-- 设置面板 -->
      <div v-if="activeTab === 'settings'" class="card">
        <div
          class="p-6 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between"
        >
          <h2 class="text-lg font-semibold">系统设置</h2>
          <button :disabled="backupLoading" class="btn-outline btn-sm" @click="downloadBackup">
            <svg
              class="w-4 h-4 mr-1"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
              <polyline points="7 10 12 15 17 10"></polyline>
              <line x1="12" y1="15" x2="12" y2="3"></line>
            </svg>
            {{ backupLoading ? '导出中...' : '导出备份' }}
          </button>
        </div>
        <div class="p-6">
          <div class="space-y-6 max-w-lg">
            <!-- 站点名称 -->
            <div>
              <label class="block text-sm font-medium mb-2">站点名称</label>
              <input
                v-model="configForm.siteName"
                type="text"
                class="input w-full"
                placeholder="我的记事本"
              />
            </div>

            <!-- 开放注册 -->
            <div class="flex items-center justify-between">
              <div>
                <label class="block text-sm font-medium">开放注册</label>
                <p class="text-sm text-gray-500 dark:text-gray-400">允许新用户注册账号</p>
              </div>
              <button
                class="relative inline-flex h-6 w-11 items-center rounded-full transition-colors"
                :class="
                  configForm.registrationEnabled ? 'bg-blue-600' : 'bg-gray-300 dark:bg-gray-600'
                "
                @click="configForm.registrationEnabled = !configForm.registrationEnabled"
              >
                <span
                  class="inline-block h-4 w-4 transform rounded-full bg-white transition-transform"
                  :class="configForm.registrationEnabled ? 'translate-x-6' : 'translate-x-1'"
                ></span>
              </button>
            </div>

            <!-- 维护模式 -->
            <div class="flex items-center justify-between">
              <div>
                <label class="block text-sm font-medium">维护模式</label>
                <p class="text-sm text-gray-500 dark:text-gray-400">启用后普通用户无法访问系统</p>
              </div>
              <button
                class="relative inline-flex h-6 w-11 items-center rounded-full transition-colors"
                :class="configForm.maintenanceMode ? 'bg-red-600' : 'bg-gray-300 dark:bg-gray-600'"
                @click="configForm.maintenanceMode = !configForm.maintenanceMode"
              >
                <span
                  class="inline-block h-4 w-4 transform rounded-full bg-white transition-transform"
                  :class="configForm.maintenanceMode ? 'translate-x-6' : 'translate-x-1'"
                ></span>
              </button>
            </div>

            <!-- 保存按钮 -->
            <div class="pt-4 border-t border-gray-200 dark:border-gray-700">
              <button :disabled="configSaving" class="btn-primary" @click="saveConfig">
                {{ configSaving ? '保存中...' : '保存设置' }}
              </button>
              <p v-if="configLastUpdated" class="text-sm text-gray-500 dark:text-gray-400 mt-2">
                上次更新: {{ formatDateTime(configLastUpdated) }}
              </p>
            </div>
          </div>
        </div>
      </div>

      <!-- 日志面板 -->
      <div v-if="activeTab === 'logs'" class="card">
        <div
          class="p-6 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between"
        >
          <h2 class="text-lg font-semibold">审计日志</h2>
          <div class="flex items-center gap-3">
            <select v-model="logsFilter" class="input py-1 text-sm" @change="fetchLogs">
              <option value="">全部操作</option>
              <option value="user.update">用户更新</option>
              <option value="config.update">配置更新</option>
              <option value="system.backup">系统备份</option>
            </select>
            <button class="btn-ghost btn-sm" @click="fetchLogs">
              <svg
                class="w-4 h-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
              >
                <polyline points="23 4 23 10 17 10"></polyline>
                <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"></path>
              </svg>
            </button>
          </div>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full">
            <thead>
              <tr class="border-b border-gray-200 dark:border-gray-700">
                <th class="text-left p-4 font-medium text-gray-500 dark:text-gray-400">时间</th>
                <th class="text-left p-4 font-medium text-gray-500 dark:text-gray-400">用户</th>
                <th class="text-left p-4 font-medium text-gray-500 dark:text-gray-400">操作</th>
                <th class="text-left p-4 font-medium text-gray-500 dark:text-gray-400">目标</th>
                <th class="text-left p-4 font-medium text-gray-500 dark:text-gray-400">详情</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="log in logs"
                :key="log.id"
                class="border-b border-gray-100 dark:border-gray-800"
              >
                <td class="p-4 text-sm text-gray-500 dark:text-gray-400">
                  {{ formatDateTime(log.createdAt) }}
                </td>
                <td class="p-4">{{ log.userEmail }}</td>
                <td class="p-4">
                  <span
                    class="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
                  >
                    {{ log.action }}
                  </span>
                </td>
                <td class="p-4">
                  <span class="text-gray-600 dark:text-gray-300">{{ log.target }}</span>
                  <span v-if="log.targetId" class="text-gray-400 text-sm ml-1"
                    >({{ log.targetId.slice(0, 8) }}...)</span
                  >
                </td>
                <td class="p-4 text-sm text-gray-500 dark:text-gray-400 max-w-xs truncate">
                  {{ log.details ? JSON.stringify(log.details).slice(0, 50) : '-' }}
                </td>
              </tr>
              <tr v-if="logs.length === 0">
                <td colspan="5" class="p-8 text-center text-gray-500 dark:text-gray-400">
                  暂无日志记录
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- 日志分页 -->
        <div
          v-if="logsPagination.totalPages > 1"
          class="p-4 border-t border-gray-200 dark:border-gray-700 flex items-center justify-between"
        >
          <p class="text-sm text-gray-500">
            共 {{ logsPagination.total }} 条，第 {{ logsPagination.page }}/{{
              logsPagination.totalPages
            }}
            页
          </p>
          <div class="flex gap-2">
            <button
              :disabled="logsPagination.page <= 1"
              class="btn-outline btn-sm"
              @click="goToLogsPage(logsPagination.page - 1)"
            >
              上一页
            </button>
            <button
              :disabled="logsPagination.page >= logsPagination.totalPages"
              class="btn-outline btn-sm"
              @click="goToLogsPage(logsPagination.page + 1)"
            >
              下一页
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  layout: 'default',
  middleware: 'admin'
})

interface UserItem {
  id: string
  email: string
  name: string
  role: 'user' | 'admin'
  isActive: boolean
  createdAt: string
  updatedAt: string
}

interface Stats {
  users: {
    total: number
    active: number
    inactive: number
    recentWeek: number
  }
  todos: {
    total: number
    completed: number
    pending: number
    completionRate: number
  }
  modules: Array<{ name: string; count: number; icon: string }>
  totals: {
    transactions: number
    notes: number
    todos: number
    bookmarks: number
    snippets: number
    passwords: number
  }
}

interface LogItem {
  id: string
  userId: string
  userEmail: string
  action: string
  target: string
  targetId?: string
  details?: any
  ip?: string
  createdAt: string
}

const tabs = [
  { id: 'stats', name: '统计' },
  { id: 'users', name: '用户' },
  { id: 'settings', name: '设置' },
  { id: 'logs', name: '日志' }
]

const { data: authData } = useAuth()
const currentUserId = computed(() => (authData.value?.user as { id?: string })?.id)
const toast = useToast()
const { confirm } = useConfirm()

const activeTab = ref('stats')
const loading = ref(true)
const stats = ref<Stats | null>(null)
const users = ref<UserItem[]>([])
const pagination = ref({
  page: 1,
  limit: 20,
  total: 0,
  totalPages: 0
})

// 配置相关
const configForm = ref({
  siteName: '',
  registrationEnabled: true,
  maintenanceMode: false
})
const configSaving = ref(false)
const configLastUpdated = ref<string | null>(null)

// 日志相关
const logs = ref<LogItem[]>([])
const logsFilter = ref('')
const logsPagination = ref({
  page: 1,
  limit: 50,
  total: 0,
  totalPages: 0
})

// 备份相关
const backupLoading = ref(false)

const totalRecords = computed(() => {
  if (!stats.value) return 0
  const t = stats.value.totals
  return t.transactions + t.notes + t.todos + t.bookmarks + t.snippets + t.passwords
})

async function fetchStats() {
  try {
    const data = await $fetch('/api/admin/stats')
    stats.value = data
  } catch (error) {
    console.error('获取统计失败:', error)
  }
}

async function fetchUsers() {
  try {
    const data = await $fetch('/api/admin/users', {
      query: { page: pagination.value.page, limit: pagination.value.limit }
    })
    users.value = data.users as UserItem[]
    pagination.value = data.pagination
  } catch (error) {
    console.error('获取用户失败:', error)
  }
}

async function fetchConfig() {
  try {
    const data =
      await $fetch<Array<{ key: string; value: any; updatedAt: string }>>('/api/admin/config')
    const configMap = new Map(data.map((c) => [c.key, c]))

    configForm.value.siteName = configMap.get('siteName')?.value || ''
    configForm.value.registrationEnabled = configMap.get('registrationEnabled')?.value !== false
    configForm.value.maintenanceMode = configMap.get('maintenanceMode')?.value === true

    // 找到最后更新时间
    const lastUpdate = data.reduce(
      (latest, c) => {
        return !latest || new Date(c.updatedAt) > new Date(latest) ? c.updatedAt : latest
      },
      null as string | null
    )
    configLastUpdated.value = lastUpdate
  } catch (error) {
    console.error('获取配置失败:', error)
  }
}

async function saveConfig() {
  configSaving.value = true
  try {
    const configs = [
      { key: 'siteName', value: configForm.value.siteName, description: '站点名称' },
      {
        key: 'registrationEnabled',
        value: configForm.value.registrationEnabled,
        description: '是否开放注册'
      },
      { key: 'maintenanceMode', value: configForm.value.maintenanceMode, description: '维护模式' }
    ]

    for (const config of configs) {
      await $fetch('/api/admin/config', {
        method: 'PUT',
        body: config
      })
    }

    configLastUpdated.value = new Date().toISOString()
    toast.success('保存成功')
  } catch (error) {
    console.error('保存配置失败:', error)
    toast.error('保存失败')
  } finally {
    configSaving.value = false
  }
}

async function fetchLogs() {
  try {
    const data = await $fetch('/api/admin/logs', {
      query: {
        page: logsPagination.value.page,
        limit: logsPagination.value.limit,
        action: logsFilter.value || undefined
      }
    })
    logs.value = data.logs as LogItem[]
    logsPagination.value = data.pagination
  } catch (error) {
    console.error('获取日志失败:', error)
  }
}

async function downloadBackup() {
  backupLoading.value = true
  try {
    const response = (await ($fetch as any)('/api/admin/backup', {
      responseType: 'blob'
    })) as Blob

    const url = URL.createObjectURL(response)
    const a = document.createElement('a')
    a.href = url
    a.download = `backup-${new Date().toISOString().split('T')[0]}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  } catch (error) {
    console.error('下载备份失败:', error)
    toast.error('下载备份失败')
  } finally {
    backupLoading.value = false
  }
}

async function toggleUserStatus(user: UserItem) {
  const action = user.isActive ? '禁用' : '启用'
  const confirmed = await confirm({
    title: `确定要${action}用户 "${user.name}" 吗？`,
    message: '此操作会立即生效。',
    confirmText: action,
    cancelText: '取消',
    variant: action === '禁用' ? 'warning' : 'info'
  })

  if (!confirmed) {
    return
  }

  try {
    await $fetch(`/api/admin/users/${user.id}`, {
      method: 'PUT',
      body: { isActive: !user.isActive }
    })
    await fetchUsers()
  } catch (error) {
    console.error('操作失败:', error)
    toast.error('操作失败')
  }
}

function goToPage(page: number) {
  if (page < 1 || page > pagination.value.totalPages) return
  pagination.value.page = page
  fetchUsers()
}

function goToLogsPage(page: number) {
  if (page < 1 || page > logsPagination.value.totalPages) return
  logsPagination.value.page = page
  fetchLogs()
}

function formatDate(date: string) {
  return new Date(date).toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  })
}

function formatDateTime(date: string) {
  return new Date(date).toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

onMounted(async () => {
  await Promise.all([fetchStats(), fetchUsers(), fetchConfig(), fetchLogs()])
  loading.value = false
})
</script>
