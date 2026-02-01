<template>
  <div class="space-y-8 animate-fade-in">
    <!-- Header -->
    <div class="flex flex-col md:flex-row md:items-end justify-between gap-4">
      <div>
        <h2 class="text-3xl font-bold tracking-tight">团队看板</h2>
        <p class="text-muted-foreground mt-2">查看团队成员的共享数据。</p>
      </div>
      <div v-if="!teamLoading && !team" class="flex gap-2">
        <NuxtLink to="/settings/team" class="btn-primary">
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
            <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
            <circle cx="8.5" cy="7" r="4"></circle>
            <line x1="20" y1="8" x2="20" y2="14"></line>
            <line x1="23" y1="11" x2="17" y2="11"></line>
          </svg>
          加入或创建团队
        </NuxtLink>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="teamLoading" class="flex justify-center py-12">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
    </div>

    <!-- No Team State -->
    <div
      v-else-if="!team"
      class="flex flex-col items-center justify-center py-12 text-center card p-8"
    >
      <div class="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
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
          class="text-muted-foreground"
        >
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
          <circle cx="9" cy="7" r="4"></circle>
          <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
          <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
        </svg>
      </div>
      <h3 class="text-xl font-semibold mb-2">您还没有加入任何团队</h3>
      <p class="text-muted-foreground max-w-md mb-6">
        加入团队可以与成员共享财务记录、笔记、待办事项等数据，协同管理更高效。
      </p>
      <NuxtLink to="/settings/team" class="btn-primary"> 前往团队设置 </NuxtLink>
    </div>

    <!-- Team Content -->
    <div v-else class="space-y-6">
      <!-- Tabs -->
      <div class="border-b">
        <nav class="-mb-px flex space-x-8 overflow-x-auto" aria-label="Tabs">
          <button
            v-for="tab in tabs"
            :key="tab.id"
            @click="currentTab = tab.id"
            :class="[
              currentTab === tab.id
                ? 'border-primary text-primary'
                : 'border-transparent text-muted-foreground hover:border-gray-300 hover:text-gray-700',
              'group inline-flex items-center border-b-2 py-4 px-1 text-sm font-medium'
            ]"
          >
            <component
              :is="tab.icon"
              class="mr-2 h-5 w-5"
              :class="
                currentTab === tab.id ? 'text-primary' : 'text-gray-400 group-hover:text-gray-500'
              "
            />
            {{ tab.label }}
          </button>
        </nav>
      </div>

      <!-- Content Area -->
      <div class="card min-h-[400px]">
        <!-- Finance Tab -->
        <div v-if="currentTab === 'finance'">
          <div class="p-6 border-b">
            <h3 class="text-lg font-semibold">团队财务记录</h3>
          </div>
          <div class="divide-y">
            <div v-if="financeLoading" class="p-8 text-center text-muted-foreground">加载中...</div>
            <div
              v-else-if="transactions.length === 0"
              class="p-8 text-center text-muted-foreground"
            >
              暂无数据
            </div>
            <div
              v-else
              v-for="tx in transactions"
              :key="tx.id"
              class="p-4 flex items-center justify-between hover:bg-muted/50 transition-colors"
            >
              <div class="flex items-center gap-4">
                <div
                  :class="[
                    'w-10 h-10 rounded-full flex items-center justify-center',
                    tx.type === 'income'
                      ? 'bg-emerald-100 text-emerald-600'
                      : 'bg-red-100 text-red-600'
                  ]"
                >
                  <svg
                    v-if="tx.type === 'income'"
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
                    <path d="M12 19V5" />
                    <path d="m5 12 7-7 7 7" />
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
                    <path d="M12 5v14" />
                    <path d="m19 12-7 7-7-7" />
                  </svg>
                </div>
                <div>
                  <p class="font-medium text-sm md:text-base">
                    {{ tx.description || tx.category }}
                  </p>
                  <div class="flex flex-wrap items-center gap-2 text-xs text-muted-foreground mt-1">
                    <span class="bg-primary/10 text-primary px-1.5 py-0.5 rounded">{{
                      tx.ownerName
                    }}</span>
                    <span>{{ formatDate(tx.date) }}</span>
                    <span v-if="tx.category" class="bg-muted px-1.5 py-0.5 rounded">{{
                      tx.category
                    }}</span>
                  </div>
                </div>
              </div>
              <div
                :class="[
                  'font-medium whitespace-nowrap',
                  tx.type === 'income' ? 'text-emerald-600' : 'text-red-600'
                ]"
              >
                {{ tx.type === 'income' ? '+' : '-' }} {{ formatCurrency(tx.amount) }}
              </div>
            </div>
          </div>
        </div>

        <!-- Notes Tab -->
        <div v-if="currentTab === 'notes'">
          <div class="p-6 border-b">
            <h3 class="text-lg font-semibold">团队笔记</h3>
          </div>
          <div class="divide-y">
            <div v-if="notesLoading" class="p-8 text-center text-muted-foreground">加载中...</div>
            <div v-else-if="notes.length === 0" class="p-8 text-center text-muted-foreground">
              暂无数据
            </div>
            <div
              v-else
              v-for="note in notes"
              :key="note.id"
              class="p-6 hover:bg-muted/50 transition-colors"
            >
              <div class="flex justify-between items-start mb-2">
                <h4 class="text-base font-semibold text-primary">{{ note.title }}</h4>
                <span class="text-xs text-muted-foreground bg-muted px-2 py-1 rounded-full">{{
                  note.category
                }}</span>
              </div>
              <p class="text-sm text-muted-foreground line-clamp-2 mb-3">{{ note.content }}</p>
              <div class="flex items-center gap-3 text-xs text-muted-foreground">
                <span
                  class="bg-primary/10 text-primary px-2 py-0.5 rounded flex items-center gap-1"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="12"
                    height="12"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  >
                    <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                  {{ note.ownerName }}
                </span>
                <span>{{ formatTime(note.updatedAt) }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Todos Tab -->
        <div v-if="currentTab === 'todos'">
          <div class="p-6 border-b">
            <h3 class="text-lg font-semibold">团队待办</h3>
          </div>
          <div class="divide-y">
            <div v-if="todosLoading" class="p-8 text-center text-muted-foreground">加载中...</div>
            <div v-else-if="todos.length === 0" class="p-8 text-center text-muted-foreground">
              暂无数据
            </div>
            <div
              v-else
              v-for="todo in todos"
              :key="todo.id"
              class="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-muted/50 transition-colors"
            >
              <div class="flex items-start gap-3">
                <div
                  :class="[
                    'mt-1 w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0',
                    todo.status === 'completed'
                      ? 'bg-emerald-500 border-emerald-500'
                      : 'border-muted-foreground'
                  ]"
                >
                  <svg
                    v-if="todo.status === 'completed'"
                    xmlns="http://www.w3.org/2000/svg"
                    width="12"
                    height="12"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="3"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    class="text-white"
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </div>
                <div>
                  <p
                    :class="[
                      'font-medium',
                      todo.status === 'completed' ? 'line-through text-muted-foreground' : ''
                    ]"
                  >
                    {{ todo.title }}
                  </p>
                  <div class="flex flex-wrap items-center gap-2 text-xs text-muted-foreground mt-1">
                    <span class="bg-primary/10 text-primary px-1.5 py-0.5 rounded">{{
                      todo.ownerName
                    }}</span>
                    <span
                      v-if="todo.dueDate"
                      :class="isOverdue(todo) ? 'text-red-500 font-medium' : ''"
                    >
                      截止: {{ formatDate(todo.dueDate) }}
                    </span>
                    <span class="bg-muted px-1.5 py-0.5 rounded">{{ todo.category }}</span>
                  </div>
                </div>
              </div>
              <span
                :class="[
                  'text-xs px-2.5 py-1 rounded-full text-center self-start sm:self-center',
                  todo.priority === 'high'
                    ? 'bg-red-100 text-red-700'
                    : todo.priority === 'medium'
                      ? 'bg-amber-100 text-amber-700'
                      : 'bg-primary/10 text-primary'
                ]"
              >
                {{
                  todo.priority === 'high'
                    ? '高优先级'
                    : todo.priority === 'medium'
                      ? '中优先级'
                      : '低优先级'
                }}
              </span>
            </div>
          </div>
        </div>

        <!-- Bookmarks Tab -->
        <div v-if="currentTab === 'bookmarks'">
          <div class="p-6 border-b">
            <h3 class="text-lg font-semibold">团队书签</h3>
          </div>
          <div class="divide-y">
            <div v-if="bookmarksLoading" class="p-8 text-center text-muted-foreground">
              加载中...
            </div>
            <div v-else-if="bookmarks.length === 0" class="p-8 text-center text-muted-foreground">
              暂无数据
            </div>
            <div
              v-else
              v-for="bm in bookmarks"
              :key="bm.id"
              class="p-4 flex items-start gap-4 hover:bg-muted/50 transition-colors"
            >
              <div
                class="w-10 h-10 rounded bg-muted flex items-center justify-center flex-shrink-0 overflow-hidden border"
              >
                <img v-if="bm.favicon" :src="bm.favicon" class="w-6 h-6 object-contain" alt="" />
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
                  class="text-muted-foreground"
                >
                  <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z" />
                </svg>
              </div>
              <div class="flex-1 min-w-0">
                <a
                  :href="bm.url"
                  target="_blank"
                  class="font-medium hover:text-primary hover:underline truncate block text-base"
                  >{{ bm.title || bm.url }}</a
                >
                <p class="text-sm text-muted-foreground line-clamp-1 mt-0.5">
                  {{ bm.description }}
                </p>
                <div class="flex items-center gap-2 text-xs text-muted-foreground mt-2">
                  <span class="bg-primary/10 text-primary px-1.5 py-0.5 rounded">{{
                    bm.ownerName
                  }}</span>
                  <span>{{ bm.category }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Snippets Tab -->
        <div v-if="currentTab === 'snippets'">
          <div class="p-6 border-b">
            <h3 class="text-lg font-semibold">团队片段</h3>
          </div>
          <div class="divide-y">
            <div v-if="snippetsLoading" class="p-8 text-center text-muted-foreground">
              加载中...
            </div>
            <div v-else-if="snippets.length === 0" class="p-8 text-center text-muted-foreground">
              暂无数据
            </div>
            <div
              v-else
              v-for="snippet in snippets"
              :key="snippet.id"
              class="p-6 hover:bg-muted/50 transition-colors"
            >
              <div class="flex justify-between items-center mb-3">
                <h4 class="font-semibold text-base">{{ snippet.title }}</h4>
                <button
                  @click="copySnippetContent(snippet.content)"
                  class="text-xs bg-muted hover:bg-muted/80 text-foreground px-2 py-1 rounded flex items-center gap-1 transition-colors"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="12"
                    height="12"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  >
                    <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
                    <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
                  </svg>
                  复制
                </button>
              </div>
              <pre
                class="bg-muted/50 border p-3 rounded-md text-xs overflow-x-auto font-mono text-muted-foreground"
                >{{ snippet.content }}</pre
              >
              <div class="flex items-center gap-2 text-xs text-muted-foreground mt-3">
                <span class="bg-primary/10 text-primary px-1.5 py-0.5 rounded">{{
                  snippet.ownerName
                }}</span>
                <span>{{ snippet.category }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch, h } from 'vue'

// Icons as functional components
const FinanceIcon = () =>
  h(
    'svg',
    {
      xmlns: 'http://www.w3.org/2000/svg',
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth: '2',
      strokeLinecap: 'round',
      strokeLinejoin: 'round'
    },
    [
      h('line', { x1: '12', y1: '1', x2: '12', y2: '23' }),
      h('path', { d: 'M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6' })
    ]
  )
const NotesIcon = () =>
  h(
    'svg',
    {
      xmlns: 'http://www.w3.org/2000/svg',
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth: '2',
      strokeLinecap: 'round',
      strokeLinejoin: 'round'
    },
    [
      h('path', { d: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z' }),
      h('polyline', { points: '14 2 14 8 20 8' }),
      h('line', { x1: '16', y1: '13', x2: '8', y2: '13' }),
      h('line', { x1: '16', y1: '17', x2: '8', y2: '17' }),
      h('polyline', { points: '10 9 9 9 8 9' })
    ]
  )
const TodosIcon = () =>
  h(
    'svg',
    {
      xmlns: 'http://www.w3.org/2000/svg',
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth: '2',
      strokeLinecap: 'round',
      strokeLinejoin: 'round'
    },
    [
      h('path', { d: 'M22 11.08V12a10 10 0 1 1-5.93-9.14' }),
      h('polyline', { points: '22 4 12 14.01 9 11.01' })
    ]
  )
const BookmarksIcon = () =>
  h(
    'svg',
    {
      xmlns: 'http://www.w3.org/2000/svg',
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth: '2',
      strokeLinecap: 'round',
      strokeLinejoin: 'round'
    },
    [h('path', { d: 'm19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z' })]
  )
const SnippetsIcon = () =>
  h(
    'svg',
    {
      xmlns: 'http://www.w3.org/2000/svg',
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth: '2',
      strokeLinecap: 'round',
      strokeLinejoin: 'round'
    },
    [
      h('polyline', { points: '4 7 4 4 20 4 20 7' }),
      h('line', { x1: '9', y1: '20', x2: '15', y2: '20' }),
      h('line', { x1: '12', y1: '4', x2: '12', y2: '20' })
    ]
  )

const currentTab = ref('finance')

const tabs = [
  { id: 'finance', label: '财务', icon: FinanceIcon },
  { id: 'notes', label: '笔记', icon: NotesIcon },
  { id: 'todos', label: '待办', icon: TodosIcon },
  { id: 'bookmarks', label: '书签', icon: BookmarksIcon },
  { id: 'snippets', label: '片段', icon: SnippetsIcon }
]

// Composables
const { team, fetchMyTeam, loading: teamLoading } = useTeam()
const { transactions, fetchTransactions, loading: financeLoading } = useFinance()
const { notes, fetchNotes, loading: notesLoading } = useNotes()
const { todos, fetchTodos, loading: todosLoading } = useTodos()
const { bookmarks, fetchBookmarks, loading: bookmarksLoading } = useBookmarks()
const { snippets, fetchSnippets, loading: snippetsLoading } = useSnippets()

const toast = useToast()

const init = async () => {
  await fetchMyTeam()
  if (team.value) {
    await loadTabData(currentTab.value)
  }
}

const loadTabData = async (tab: string) => {
  try {
    if (tab === 'finance') await fetchTransactions({ teamMode: true, limit: 50 })
    if (tab === 'notes') await fetchNotes({ teamMode: true })
    if (tab === 'todos') await fetchTodos({ teamMode: true })
    if (tab === 'bookmarks') await fetchBookmarks({ teamMode: true })
    if (tab === 'snippets') await fetchSnippets({ teamMode: true })
  } catch (e) {
    // Error handled in composable
  }
}

watch(currentTab, (newTab) => {
  if (team.value) {
    loadTabData(newTab)
  }
})

onMounted(() => {
  init()
})

const formatCurrency = (val: number) => {
  return new Intl.NumberFormat('zh-CN', { style: 'currency', currency: 'CNY' }).format(val)
}

const formatDate = (dateStr: string) => {
  return new Date(dateStr).toLocaleDateString('zh-CN')
}

const formatTime = (dateStr: string) => {
  return new Date(dateStr).toLocaleString('zh-CN')
}

const isOverdue = (todo: any) => {
  if (todo.status === 'completed' || !todo.dueDate) return false
  return new Date(todo.dueDate) < new Date()
}

const copySnippetContent = async (content: string) => {
  try {
    await navigator.clipboard.writeText(content)
    toast.success('已复制到剪贴板')
  } catch (e) {
    toast.error('复制失败')
  }
}
</script>
