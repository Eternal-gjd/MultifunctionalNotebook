<template>
  <div class="max-w-6xl mx-auto px-4 py-8">
    <!-- Header -->
    <div class="mb-8 flex items-center justify-between">
      <div>
        <h1
          class="text-3xl font-bold bg-gradient-to-r from-violet-600 to-indigo-600 bg-clip-text text-transparent"
        >
          文本片段
        </h1>
        <p class="text-muted-foreground mt-1">常用文本快速复制与管理</p>
      </div>
      <button
        class="btn-primary bg-gradient-to-r from-violet-600 to-indigo-600 hover:shadow-lg hover:shadow-violet-500/20 hover:-translate-y-0.5 transition-all duration-300"
        @click="openAddModal"
      >
        <svg
          class="w-4 h-4 mr-2"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
        >
          <line x1="12" y1="5" x2="12" y2="19"></line>
          <line x1="5" y1="12" x2="19" y2="12"></line>
        </svg>
        新建片段
      </button>
    </div>

    <!-- Toolbar -->
    <div class="flex flex-col sm:flex-row gap-4 mb-8">
      <div class="flex-1 flex gap-3">
        <select
          v-model="selectedCategory"
          class="input w-48 bg-card hover:border-violet-500/50 transition-colors"
        >
          <option v-for="cat in categories" :key="cat" :value="cat">{{ cat }}</option>
        </select>
        <select
          v-model="sortBy"
          class="input w-40 bg-card hover:border-violet-500/50 transition-colors"
        >
          <option value="createdAt">最近创建</option>
          <option value="copyCount">最常使用</option>
        </select>
        <div class="relative flex-1 group">
          <input
            v-model="searchQuery"
            type="text"
            class="input w-full pl-10 bg-card focus:border-violet-500 transition-all duration-300"
            placeholder="搜索片段..."
          />
          <svg
            class="w-5 h-5 absolute left-3 top-2.5 text-muted-foreground group-focus-within:text-violet-500 transition-colors"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <circle cx="11" cy="11" r="8"></circle>
            <path d="m21 21-4.35-4.35"></path>
          </svg>
        </div>
      </div>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="flex justify-center py-12">
      <div
        class="animate-spin rounded-full h-8 w-8 border-2 border-violet-500 border-t-transparent"
      ></div>
    </div>

    <!-- Snippets grid -->
    <div
      v-else-if="filteredSnippets.length > 0"
      class="grid gap-6 md:grid-cols-2 lg:grid-cols-3 animate-fade-in"
    >
      <div
        v-for="snippet in filteredSnippets"
        :key="snippet.id"
        class="card group overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border-t-4 border-t-transparent hover:border-t-violet-500 bg-card flex flex-col"
      >
        <div class="p-5 flex-1 flex flex-col">
          <div class="flex items-start justify-between mb-4">
            <div class="flex-1 min-w-0">
              <h3 class="font-bold truncate text-lg group-hover:text-violet-600 transition-colors">
                {{ snippet.title }}
              </h3>
              <div class="flex items-center gap-2 mt-1.5">
                <span
                  class="text-xs px-2 py-0.5 bg-violet-50 text-violet-700 dark:bg-violet-900/30 dark:text-violet-300 rounded-full font-medium"
                  >{{ snippet.category }}</span
                >
                <span
                  v-if="snippet.copyCount > 0"
                  class="text-xs text-muted-foreground flex items-center gap-1 bg-muted px-1.5 py-0.5 rounded-full"
                >
                  <svg
                    class="w-3 h-3"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                  >
                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                  </svg>
                  {{ snippet.copyCount }}
                </span>
              </div>
            </div>
          </div>

          <!-- Content preview -->
          <div class="relative flex-1 min-h-[120px] mb-4 group/code">
            <div
              class="absolute inset-0 bg-muted/50 rounded-lg border border-border/50 group-hover/code:border-violet-500/30 transition-colors"
            ></div>
            <pre
              class="relative z-10 p-4 text-sm font-mono overflow-hidden h-full text-foreground/80 break-all whitespace-pre-wrap leading-relaxed"
            ><code>{{ snippet.content }}</code></pre>
            <div
              class="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-muted/50 via-muted/30 to-transparent pointer-events-none rounded-b-lg"
            ></div>

            <!-- Quick copy overlay -->
            <div
              class="absolute inset-0 flex items-center justify-center opacity-0 group-hover/code:opacity-100 transition-opacity bg-black/5 dark:bg-white/5 backdrop-blur-[1px] rounded-lg"
            >
              <button
                class="bg-background shadow-lg border border-border px-4 py-2 rounded-full font-medium text-sm flex items-center gap-2 hover:bg-violet-50 hover:text-violet-600 hover:border-violet-200 transition-all transform scale-90 group-hover/code:scale-100"
                @click.stop="copySnippet(snippet)"
              >
                <svg
                  class="w-4 h-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                >
                  <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                </svg>
                点击复制
              </button>
            </div>
          </div>

          <!-- Actions -->
          <div class="flex items-center justify-between pt-3 border-t border-border/50 mt-auto">
            <span class="text-xs text-muted-foreground font-mono">
              {{ formatDate(snippet.createdAt) }}
            </span>

            <div class="flex gap-1">
              <button
                class="btn-primary btn-sm bg-violet-600 hover:bg-violet-700 border-none transition-all duration-300"
                :class="copiedId === snippet.id ? 'bg-green-600 hover:bg-green-600 scale-105' : ''"
                @click="copySnippet(snippet)"
              >
                <svg
                  v-if="copiedId === snippet.id"
                  class="w-3.5 h-3.5 mr-1"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                >
                  <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
                <svg
                  v-else
                  class="w-3.5 h-3.5 mr-1"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                >
                  <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                </svg>
                {{ copiedId === snippet.id ? '已复制' : '复制' }}
              </button>
              <button
                class="p-2 rounded-lg text-muted-foreground hover:bg-violet-50 hover:text-violet-600 dark:hover:bg-violet-900/20 transition-colors"
                title="编辑"
                @click="openEditModal(snippet)"
              >
                <svg
                  class="w-4 h-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                >
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                </svg>
              </button>
              <button
                class="p-2 rounded-lg text-destructive hover:bg-destructive/10 transition-colors"
                title="删除"
                @click="deleteSnippet(snippet)"
              >
                <svg
                  class="w-4 h-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                >
                  <polyline points="3 6 5 6 21 6"></polyline>
                  <path
                    d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"
                  ></path>
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Empty state -->
    <div v-else class="text-center py-20 animate-fade-in">
      <div
        class="w-24 h-24 bg-muted/30 rounded-full flex items-center justify-center mx-auto mb-6 relative group"
      >
        <div class="absolute inset-0 bg-violet-500/10 rounded-full animate-ping opacity-20"></div>
        <svg
          class="w-12 h-12 text-muted-foreground/50 group-hover:text-violet-500 transition-colors duration-500"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
        >
          <polyline points="16 18 22 12 16 6"></polyline>
          <polyline points="8 6 2 12 8 18"></polyline>
        </svg>
      </div>
      <h3 class="text-xl font-bold mb-2">暂无文本片段</h3>
      <p class="text-muted-foreground mb-8 max-w-sm mx-auto">
        创建常用文本片段，例如代码块、回复模板等，一键快速复制。
      </p>
      <button
        class="btn-primary bg-gradient-to-r from-violet-600 to-indigo-600 shadow-lg hover:shadow-violet-500/25 hover:-translate-y-1 transition-all duration-300"
        @click="openAddModal"
      >
        <svg
          class="w-4 h-4 mr-2"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
        >
          <line x1="12" y1="5" x2="12" y2="19"></line>
          <line x1="5" y1="12" x2="19" y2="12"></line>
        </svg>
        新建片段
      </button>
    </div>

    <!-- Add/Edit Modal -->
    <Teleport to="body">
      <div v-if="showModal" class="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div class="absolute inset-0 bg-black/50 backdrop-blur-sm" @click="closeModal"></div>
        <div
          class="relative bg-card rounded-2xl shadow-2xl w-full max-w-lg p-6 animate-fade-in border border-border"
        >
          <h2 class="text-xl font-bold mb-6 flex items-center gap-2">
            <span class="w-1 h-6 bg-violet-600 rounded-full"></span>
            {{ editingItem ? '编辑片段' : '新建片段' }}
          </h2>

          <form class="space-y-4" @submit.prevent="saveSnippet">
            <div>
              <label class="block text-sm font-medium mb-2">标题 *</label>
              <input
                v-model="form.title"
                type="text"
                class="input w-full focus:border-violet-500 focus:ring-violet-500/20"
                placeholder="片段标题"
                required
              />
            </div>
            <div>
              <label class="block text-sm font-medium mb-2">内容 *</label>
              <textarea
                v-model="form.content"
                class="input w-full h-40 resize-none font-mono text-sm focus:border-violet-500 focus:ring-violet-500/20 leading-relaxed"
                placeholder="在这里输入要复制的文本内容..."
                required
              ></textarea>
            </div>
            <div>
              <label class="block text-sm font-medium mb-2">分类</label>
              <input
                v-model="form.category"
                type="text"
                class="input w-full focus:border-violet-500 focus:ring-violet-500/20"
                placeholder="例如：代码、模板"
              />
            </div>

            <div v-if="saveError" class="text-destructive text-sm">{{ saveError }}</div>

            <div class="flex gap-3 pt-2">
              <button type="button" class="btn-secondary flex-1" @click="closeModal">取消</button>
              <button
                type="submit"
                class="btn-primary flex-1 bg-gradient-to-r from-violet-600 to-indigo-600 border-none"
                :disabled="saveLoading"
              >
                {{ saveLoading ? '保存中...' : '保存' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { inject, watch, type Ref } from 'vue'

definePageMeta({
  layout: 'default'
})

// 获取团队模式状态
const teamMode = inject<Ref<boolean>>('teamMode', ref(false))

interface SnippetItem {
  id: string
  title: string
  content: string
  category: string
  copyCount: number
  lastCopiedAt?: string
  createdAt: string
  updatedAt: string
}

const toast = useToast()
const { confirm } = useConfirm()

const loading = ref(true)
const snippets = ref<SnippetItem[]>([])
const categories = ref<string[]>(['全部'])
const selectedCategory = ref('全部')
const sortBy = ref('createdAt')
const searchQuery = ref('')
const copiedId = ref<string | null>(null)

// Modal
const showModal = ref(false)
const editingItem = ref<SnippetItem | null>(null)
const form = reactive({
  title: '',
  content: '',
  category: ''
})
const saveLoading = ref(false)
const saveError = ref('')

const filteredSnippets = computed(() => {
  if (!searchQuery.value) return snippets.value
  const q = searchQuery.value.toLowerCase()
  return snippets.value.filter(
    (s) => s.title.toLowerCase().includes(q) || s.content.toLowerCase().includes(q)
  )
})

function formatDate(date: string) {
  const d = new Date(date)
  return d.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' })
}

async function fetchSnippets() {
  loading.value = true
  try {
    const data = (await ($fetch as any)('/api/snippets', {
      query: {
        category: selectedCategory.value,
        sortBy: sortBy.value,
        search: searchQuery.value || undefined,
        teamMode: teamMode.value ? 'true' : undefined
      }
    })) as { snippets: SnippetItem[]; categories: string[] }
    snippets.value = data.snippets
    categories.value = data.categories
  } catch (error) {
    console.error('获取片段失败:', error)
  } finally {
    loading.value = false
  }
}

// 监听团队模式变化
watch(teamMode, () => {
  fetchSnippets()
})

async function copySnippet(snippet: SnippetItem) {
  try {
    await navigator.clipboard.writeText(snippet.content)
    copiedId.value = snippet.id

    // Track copy
    await $fetch(`/api/snippets/${snippet.id}`, {
      method: 'PUT',
      body: { copied: true }
    })
    snippet.copyCount++

    // 使用全局 Toast 提示成功
    toast.success('已复制到剪贴板')

    setTimeout(() => {
      copiedId.value = null
    }, 2000)
  } catch (error) {
    console.error('复制失败:', error)
    toast.error('复制失败')
  }
}

function openAddModal() {
  editingItem.value = null
  Object.assign(form, { title: '', content: '', category: '' })
  saveError.value = ''
  showModal.value = true
}

function openEditModal(snippet: SnippetItem) {
  editingItem.value = snippet
  Object.assign(form, {
    title: snippet.title,
    content: snippet.content,
    category: snippet.category || ''
  })
  saveError.value = ''
  showModal.value = true
}

function closeModal() {
  showModal.value = false
  editingItem.value = null
}

async function saveSnippet() {
  if (!form.title || !form.content) {
    saveError.value = '请填写标题和内容'
    return
  }

  saveLoading.value = true
  saveError.value = ''

  try {
    if (editingItem.value) {
      await $fetch(`/api/snippets/${editingItem.value.id}`, {
        method: 'PUT',
        body: {
          title: form.title,
          content: form.content,
          category: form.category || '默认'
        }
      })
    } else {
      await $fetch('/api/snippets', {
        method: 'POST',
        body: {
          title: form.title,
          content: form.content,
          category: form.category || '默认'
        }
      })
    }

    closeModal()
    await fetchSnippets()
  } catch (error: unknown) {
    saveError.value = (error as { data?: { message?: string } })?.data?.message || '保存失败'
  } finally {
    saveLoading.value = false
  }
}

async function deleteSnippet(snippet: SnippetItem) {
  const ok = await confirm({
    title: '确定删除此片段?',
    message: snippet.title,
    confirmText: '删除',
    cancelText: '取消',
    variant: 'danger'
  })
  if (!ok) return

  try {
    await $fetch(`/api/snippets/${snippet.id}`, { method: 'DELETE' })
    await fetchSnippets()
  } catch (error) {
    console.error('删除失败:', error)
    toast.error('删除失败')
  }
}

watch([selectedCategory, sortBy, searchQuery], () => {
  fetchSnippets()
})

onMounted(() => {
  fetchSnippets()
})
</script>
