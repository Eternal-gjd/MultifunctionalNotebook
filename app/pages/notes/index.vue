<template>
  <div class="h-full flex flex-col -m-4 sm:-m-6 lg:-m-8">
    <!-- Header -->
    <div
      class="flex items-center justify-between px-6 py-4 border-b border-border bg-card/80 backdrop-blur-md sticky top-0 z-10"
    >
      <div>
        <h1
          class="text-2xl font-bold tracking-tight bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent"
        >
          笔记
        </h1>
        <p class="text-muted-foreground text-sm mt-0.5">记录您的想法与灵感</p>
      </div>
      <div class="flex gap-2">
        <button
          class="btn-secondary hover:bg-muted/80 transition-all duration-300"
          @click="exportNotes"
        >
          <svg
            class="w-4 h-4 mr-2"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
            <polyline points="7 10 12 15 17 10"></polyline>
            <line x1="12" y1="15" x2="12" y2="3"></line>
          </svg>
          导出 JSON
        </button>
        <button
          class="btn-secondary hover:bg-muted/80 transition-all duration-300"
          @click="exportBulkMarkdown"
        >
          <svg
            class="w-4 h-4 mr-2"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
            <polyline points="14 2 14 8 20 8"></polyline>
            <line x1="16" y1="13" x2="8" y2="13"></line>
            <line x1="16" y1="17" x2="8" y2="17"></line>
          </svg>
          导出 MD
        </button>
        <button
          class="btn-primary bg-gradient-to-r from-primary to-purple-600 hover:shadow-lg hover:shadow-primary/20 hover:-translate-y-0.5 transition-all duration-300 border-none"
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
          新建笔记
        </button>
      </div>
    </div>

    <!-- Main content - Split view -->
    <div class="flex-1 flex overflow-hidden">
      <!-- Left sidebar - Notes list -->
      <div class="w-80 border-r border-border flex flex-col bg-muted/10 backdrop-blur-sm">
        <!-- Filters -->
        <div class="p-4 space-y-3 border-b border-border/50">
          <div class="relative group">
            <input
              v-model="searchQuery"
              type="text"
              class="input w-full pl-10 text-sm bg-background/50 focus:bg-background transition-colors border-border/50 focus:border-primary"
              placeholder="搜索笔记..."
            />
            <svg
              class="w-4 h-4 absolute left-3 top-2.5 text-muted-foreground group-focus-within:text-primary transition-colors"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <circle cx="11" cy="11" r="8"></circle>
              <path d="m21 21-4.35-4.35"></path>
            </svg>
          </div>
          <div class="flex gap-2">
            <select
              v-model="selectedCategory"
              class="input flex-1 text-sm min-w-0 bg-background/50 focus:bg-background border-border/50"
            >
              <option v-for="cat in categories" :key="cat" :value="cat">{{ cat }}</option>
            </select>
            <select
              v-model="selectedTag"
              class="input flex-1 text-sm min-w-0 bg-background/50 focus:bg-background border-border/50"
            >
              <option v-for="tag in uniqueTags" :key="tag" :value="tag">{{ tag }}</option>
            </select>
            <button
              class="p-2 rounded-lg transition-all duration-300"
              :class="
                showFavorites
                  ? 'bg-amber-100 text-amber-600 dark:bg-amber-900/30 shadow-inner'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground'
              "
              @click="toggleFavorite"
              title="只看收藏"
            >
              <svg
                class="w-5 h-5"
                viewBox="0 0 24 24"
                :fill="showFavorites ? 'currentColor' : 'none'"
                stroke="currentColor"
                stroke-width="2"
              >
                <polygon
                  points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"
                ></polygon>
              </svg>
            </button>
          </div>
        </div>

        <!-- Notes list -->
        <div class="flex-1 overflow-y-auto scrollbar-thin">
          <div v-if="loading" class="flex justify-center py-12">
            <div
              class="animate-spin rounded-full h-8 w-8 border-2 border-primary border-t-transparent"
            ></div>
          </div>
          <div v-else-if="notes.length === 0" class="text-center py-12 px-4 animate-fade-in">
            <div
              class="w-16 h-16 bg-muted/50 rounded-2xl flex items-center justify-center mx-auto mb-4"
            >
              <svg
                class="w-8 h-8 text-muted-foreground/50"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
              >
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                <polyline points="14 2 14 8 20 8"></polyline>
              </svg>
            </div>
            <p class="text-muted-foreground text-sm font-medium">暂无笔记</p>
            <p class="text-xs text-muted-foreground/70 mt-1">开始创建您的第一篇笔记吧</p>
          </div>
          <div v-else class="divide-y divide-border/50">
            <div
              v-for="note in filteredNotes"
              :key="note.id"
              class="p-4 cursor-pointer transition-all duration-200 group relative hover:z-10"
              :class="
                selectedNote?.id === note.id
                  ? 'bg-primary/5 border-l-4 border-l-primary shadow-sm'
                  : 'hover:bg-card hover:shadow-md border-l-4 border-l-transparent'
              "
              @click="selectNote(note)"
            >
              <div class="flex items-start justify-between gap-2">
                <h3
                  class="font-medium text-sm truncate flex-1 transition-colors"
                  :class="selectedNote?.id === note.id ? 'text-primary' : 'text-foreground'"
                >
                  {{ note.title }}
                </h3>
                <button
                  class="transition-all duration-300 hover:scale-110"
                  :class="note.isFavorite ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'"
                  @click.stop="toggleNoteFavorite(note)"
                >
                  <svg
                    class="w-4 h-4"
                    :class="
                      note.isFavorite
                        ? 'text-amber-500 fill-amber-500'
                        : 'text-muted-foreground hover:text-amber-500'
                    "
                    viewBox="0 0 24 24"
                    :fill="note.isFavorite ? 'currentColor' : 'none'"
                    stroke="currentColor"
                    stroke-width="2"
                  >
                    <polygon
                      points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"
                    ></polygon>
                  </svg>
                </button>
              </div>
              <p class="text-xs text-muted-foreground mt-1 line-clamp-2 leading-relaxed">
                {{ note.content ? note.content.substring(0, 100) : '空笔记' }}
              </p>
              <div class="flex items-center gap-2 mt-3 flex-wrap">
                <span
                  class="text-[10px] px-1.5 py-0.5 bg-muted/80 rounded border border-border/50"
                  >{{ note.category }}</span
                >
                <span
                  v-for="tag in note.tags?.slice(0, 3)"
                  :key="tag"
                  class="text-[10px] px-1.5 py-0.5 bg-primary/10 text-primary rounded-full"
                >
                  #{{ tag }}
                </span>
                <span v-if="(note.tags?.length || 0) > 3" class="text-[10px] text-muted-foreground"
                  >+{{ note.tags.length - 3 }}</span
                >
                <span class="text-[10px] text-muted-foreground ml-auto font-mono">{{
                  formatDate(note.updatedAt)
                }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Right side - Editor/Preview -->
      <div class="flex-1 flex flex-col bg-background">
        <template v-if="selectedNote">
          <!-- Editor toolbar -->
          <div class="flex items-center justify-between px-6 py-3 border-b border-border">
            <div class="flex items-center gap-3">
              <button
                class="px-3 py-1.5 text-sm font-medium rounded-lg transition-colors"
                :class="
                  viewMode === 'edit'
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-muted'
                "
                @click="viewMode = 'edit'"
              >
                编辑
              </button>
              <button
                class="px-3 py-1.5 text-sm font-medium rounded-lg transition-colors"
                :class="
                  viewMode === 'preview'
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-muted'
                "
                @click="viewMode = 'preview'"
              >
                预览
              </button>
              <button
                class="px-3 py-1.5 text-sm font-medium rounded-lg transition-colors"
                :class="
                  viewMode === 'split'
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-muted'
                "
                @click="viewMode = 'split'"
              >
                分屏
              </button>
            </div>
            <div class="flex items-center gap-2">
              <button class="btn-ghost btn-sm" title="导出 Markdown" @click="exportSingleMarkdown">
                <svg
                  class="w-4 h-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                >
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                  <polyline points="7 10 12 15 17 10"></polyline>
                  <line x1="12" y1="15" x2="12" y2="3"></line>
                </svg>
              </button>
              <span v-if="saving" class="text-xs text-muted-foreground">保存中...</span>
              <span v-else-if="lastSaved" class="text-xs text-muted-foreground">已保存</span>
              <button class="btn-ghost btn-sm" @click="openEditModal(selectedNote)">
                <svg
                  class="w-4 h-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                >
                  <circle cx="12" cy="12" r="1"></circle>
                  <circle cx="19" cy="12" r="1"></circle>
                  <circle cx="5" cy="12" r="1"></circle>
                </svg>
              </button>
              <button class="btn-ghost btn-sm text-destructive" @click="deleteNote(selectedNote)">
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

          <!-- Title input -->
          <div class="px-6 py-4 border-b border-border">
            <input
              v-model="editTitle"
              type="text"
              class="w-full text-2xl font-bold bg-transparent border-0 outline-none placeholder:text-muted-foreground"
              placeholder="笔记标题"
              @input="debouncedSave"
            />
          </div>

          <!-- Editor content -->
          <div class="flex-1 flex overflow-hidden">
            <!-- Edit mode -->
            <div
              v-if="viewMode === 'edit' || viewMode === 'split'"
              class="flex-1 overflow-hidden flex flex-col"
              :class="viewMode === 'split' ? 'border-r border-border' : ''"
            >
              <MarkdownToolbar @action="handleToolbarAction" />
              <textarea
                ref="textareaRef"
                v-model="editContent"
                class="w-full flex-1 p-6 bg-transparent border-0 outline-none resize-none font-mono text-sm leading-relaxed placeholder:text-muted-foreground"
                placeholder="开始书写... 支持 Markdown 语法"
                @input="debouncedSave"
              ></textarea>
            </div>

            <!-- Preview mode -->
            <div
              v-if="viewMode === 'preview' || viewMode === 'split'"
              class="flex-1 overflow-y-auto p-6"
            >
              <div
                class="prose prose-sm dark:prose-invert max-w-none"
                v-html="renderedMarkdown"
              ></div>
            </div>
          </div>
        </template>

        <!-- No note selected -->
        <div v-else class="flex-1 flex items-center justify-center">
          <div class="text-center">
            <div
              class="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4"
            >
              <svg
                class="w-8 h-8 text-muted-foreground"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
              >
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                <polyline points="14 2 14 8 20 8"></polyline>
                <line x1="16" y1="13" x2="8" y2="13"></line>
                <line x1="16" y1="17" x2="8" y2="17"></line>
              </svg>
            </div>
            <h3 class="text-lg font-medium mb-2">选择或创建笔记</h3>
            <p class="text-muted-foreground text-sm mb-4">从左侧选择一个笔记开始编辑</p>
            <button class="btn-primary" @click="openAddModal">新建笔记</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Add/Edit Modal -->
    <Teleport to="body">
      <div v-if="showModal" class="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div class="absolute inset-0 bg-black/50 backdrop-blur-sm" @click="closeModal"></div>
        <div
          class="relative bg-card rounded-2xl shadow-2xl w-full max-w-md p-6 animate-fade-in border border-border"
        >
          <h2 class="text-xl font-bold mb-6">{{ editingItem ? '编辑笔记信息' : '新建笔记' }}</h2>

          <form class="space-y-4" @submit.prevent="saveNote">
            <div>
              <label class="block text-sm font-medium mb-2">标题 *</label>
              <input
                v-model="form.title"
                type="text"
                class="input w-full"
                placeholder="笔记标题"
                required
              />
            </div>
            <div>
              <label class="block text-sm font-medium mb-2">分类</label>
              <input
                v-model="form.category"
                type="text"
                class="input w-full"
                placeholder="例如：工作、学习"
              />
            </div>
            <div>
              <label class="block text-sm font-medium mb-2">标签</label>
              <input
                v-model="form.tagsInput"
                type="text"
                class="input w-full"
                placeholder="用逗号分隔多个标签"
              />
            </div>

            <div v-if="saveError" class="text-destructive text-sm">{{ saveError }}</div>

            <div class="flex gap-3 pt-2">
              <button type="button" class="btn-secondary flex-1" @click="closeModal">取消</button>
              <button type="submit" class="btn-primary flex-1" :disabled="saveLoading">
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
import MarkdownToolbar, { type ToolbarAction } from '~/components/notes/MarkdownToolbar.vue'

definePageMeta({
  layout: 'default'
})

const toast = useToast()
const { confirm } = useConfirm()

// 获取团队模式状态
const teamMode = inject<Ref<boolean>>('teamMode', ref(false))

interface NoteItem {
  id: string
  title: string
  content: string
  category: string
  tags: string[]
  isFavorite: boolean
  createdAt: string
  updatedAt: string
}

const loading = ref(true)
const notes = ref<NoteItem[]>([])
const categories = ref<string[]>(['全部'])
const selectedCategory = ref('全部')
const searchQuery = ref('')
const showFavorites = ref(false)
const selectedTag = ref('全部')
const textareaRef = ref<HTMLTextAreaElement | null>(null)

// Computed for filtering
const uniqueTags = computed(() => {
  const tags = new Set<string>()
  if (notes.value) {
    notes.value.forEach((note) => {
      note.tags?.forEach((tag) => tags.add(tag))
    })
  }
  return ['全部', ...Array.from(tags)]
})

const filteredNotes = computed(() => {
  let result = notes.value
  if (selectedTag.value !== '全部') {
    result = result.filter((note) => note.tags?.includes(selectedTag.value))
  }
  return result
})

const selectedNote = ref<NoteItem | null>(null)
const editTitle = ref('')
const editContent = ref('')
const viewMode = ref<'edit' | 'preview' | 'split'>('split')
const saving = ref(false)
const lastSaved = ref(false)

// Modal
const showModal = ref(false)
const editingItem = ref<NoteItem | null>(null)
const form = reactive({
  title: '',
  category: '',
  tagsInput: ''
})
const saveLoading = ref(false)
const saveError = ref('')

// Toolbar Handler
function handleToolbarAction(action: ToolbarAction) {
  const textarea = textareaRef.value
  if (!textarea) return

  const start = textarea.selectionStart
  const end = textarea.selectionEnd
  const text = editContent.value
  const selectedText = text.substring(start, end)

  let newText = ''
  let newCursorPos = 0

  if (action.blockPrefix) {
    const beforeSelection = text.substring(0, start)
    const lastNewLine = beforeSelection.lastIndexOf('\n')
    const lineStart = lastNewLine === -1 ? 0 : lastNewLine + 1
    const currentLinePrefix = text.substring(lineStart, lineStart + action.blockPrefix.length)

    if (currentLinePrefix === action.blockPrefix) {
      newText = text.substring(0, lineStart) + text.substring(lineStart + action.blockPrefix.length)
      newCursorPos = start - action.blockPrefix.length
    } else {
      newText = text.substring(0, lineStart) + action.blockPrefix + text.substring(lineStart)
      newCursorPos = start + action.blockPrefix.length
    }
  } else if (action.prefix && action.suffix) {
    newText =
      text.substring(0, start) + action.prefix + selectedText + action.suffix + text.substring(end)
    newCursorPos =
      start === end
        ? start + action.prefix.length
        : end + action.prefix.length + action.suffix.length
  } else if (action.prefix) {
    newText = text.substring(0, start) + action.prefix + text.substring(end)
    newCursorPos = start + action.prefix.length
  } else {
    return
  }

  editContent.value = newText
  debouncedSave()

  nextTick(() => {
    textarea.focus()
    textarea.setSelectionRange(newCursorPos, newCursorPos)
  })
}

function downloadFile(filename: string, content: string, type: string) {
  const blob = new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

function exportSingleMarkdown() {
  if (!selectedNote.value) return
  const { title, content, tags, category, createdAt, updatedAt } = selectedNote.value
  const frontmatter = [
    '---',
    `title: ${title}`,
    `date: ${createdAt}`,
    `updated: ${updatedAt}`,
    `category: ${category}`,
    `tags: [${tags?.join(', ') || ''}]`,
    '---',
    '',
    content || ''
  ].join('\n')

  downloadFile(`${title || 'Untitled'}.md`, frontmatter, 'text/markdown')
}

function exportBulkMarkdown() {
  if (notes.value.length === 0) {
    toast.info('没有可导出的笔记')
    return
  }

  // Create a simple zip-like structure or just download multiple files?
  // Since we can't easily zip without library, we'll iterate and download with delay
  // Or just warn user.
  // For now, let's just trigger downloads for all (might be blocked by browser)
  // Better: Create a JSON export as fallback or primary.
  // The task says "Optionally package as .zip".
  // I'll stick to single export for MD for now, and Bulk for JSON.
  // But wait, "Bulk Export... create individual .md files".
  // I will implement a loop with small delay.

  let delay = 0
  notes.value.forEach((note) => {
    setTimeout(() => {
      const { title, content, tags, category, createdAt, updatedAt } = note
      const frontmatter = [
        '---',
        `title: ${title}`,
        `date: ${createdAt}`,
        `updated: ${updatedAt}`,
        `category: ${category}`,
        `tags: [${tags?.join(', ') || ''}]`,
        '---',
        '',
        content || ''
      ].join('\n')
      downloadFile(`${title || 'Untitled'}.md`, frontmatter, 'text/markdown')
    }, delay)
    delay += 200
  })
}

// Simple markdown to HTML converter
function parseMarkdown(text: string): string {
  if (!text) return '<p class="text-muted-foreground">暂无内容</p>'

  const html = text
    // Escape HTML
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    // Headers
    .replace(/^### (.+)$/gm, '<h3 class="text-lg font-semibold mt-6 mb-2">$1</h3>')
    .replace(/^## (.+)$/gm, '<h2 class="text-xl font-semibold mt-6 mb-3">$1</h2>')
    .replace(/^# (.+)$/gm, '<h1 class="text-2xl font-bold mt-6 mb-4">$1</h1>')
    // Bold and italic
    .replace(/\*\*\*(.+?)\*\*\*/g, '<strong><em>$1</em></strong>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    // Inline code
    .replace(
      /`([^`]+)`/g,
      '<code class="px-1.5 py-0.5 bg-muted rounded text-sm font-mono">$1</code>'
    )
    // Code blocks
    .replace(
      /```(\w+)?\n([\s\S]+?)```/g,
      '<pre class="bg-muted p-4 rounded-lg overflow-x-auto my-4"><code class="text-sm font-mono">$2</code></pre>'
    )
    // Links
    .replace(
      /\[([^\]]+)\]\(([^)]+)\)/g,
      '<a href="$2" class="text-primary hover:underline" target="_blank">$1</a>'
    )
    // Blockquotes
    .replace(
      /^> (.+)$/gm,
      '<blockquote class="border-l-4 border-primary/30 pl-4 my-4 text-muted-foreground italic">$1</blockquote>'
    )
    // Unordered lists
    .replace(/^- (.+)$/gm, '<li class="ml-4">$1</li>')
    .replace(/(<li.*<\/li>\n?)+/g, '<ul class="list-disc my-4">$&</ul>')
    // Ordered lists
    .replace(/^\d+\. (.+)$/gm, '<li class="ml-4">$1</li>')
    // Horizontal rule
    .replace(/^---$/gm, '<hr class="my-6 border-border" />')
    // Line breaks
    .replace(/\n\n/g, '</p><p class="my-3">')
    .replace(/\n/g, '<br />')

  return `<p class="my-3">${html}</p>`
}

const renderedMarkdown = computed(() => parseMarkdown(editContent.value))

// Fetch notes
async function fetchNotes() {
  loading.value = true
  try {
    const url: string = '/api/notes'
    const data = (await ($fetch as any)(url, {
      query: {
        category: selectedCategory.value,
        search: searchQuery.value || undefined,
        favorite: showFavorites.value || undefined,
        teamMode: teamMode.value ? 'true' : undefined
      }
    })) as { notes: NoteItem[]; categories: string[] }
    notes.value = data.notes
    categories.value = data.categories

    // Keep selection if still exists
    if (selectedNote.value) {
      const updated = notes.value.find((n) => n.id === selectedNote.value!.id)
      if (updated) {
        selectedNote.value = updated
      } else {
        selectedNote.value = null
      }
    }
  } catch (error) {
    console.error('获取笔记失败:', error)
  } finally {
    loading.value = false
  }
}

// 监听团队模式变化
watch(teamMode, () => {
  fetchNotes()
})

function selectNote(note: NoteItem) {
  selectedNote.value = note
  editTitle.value = note.title
  editContent.value = note.content
  lastSaved.value = false
}

function formatDate(date: string) {
  const d = new Date(date)
  const now = new Date()
  const diff = now.getTime() - d.getTime()
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))

  if (days === 0) return '今天'
  if (days === 1) return '昨天'
  if (days < 7) return `${days}天前`
  return d.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' })
}

// Auto-save with debounce
let saveTimeout: ReturnType<typeof setTimeout> | null = null
function debouncedSave() {
  if (saveTimeout) clearTimeout(saveTimeout)
  lastSaved.value = false
  saveTimeout = setTimeout(async () => {
    if (!selectedNote.value) return
    saving.value = true
    try {
      await $fetch(`/api/notes/${selectedNote.value.id}`, {
        method: 'PUT',
        body: {
          title: editTitle.value,
          content: editContent.value
        }
      })
      lastSaved.value = true
      // Update local state
      const note = notes.value.find((n) => n.id === selectedNote.value!.id)
      if (note) {
        note.title = editTitle.value
        note.content = editContent.value
      }
    } catch (error) {
      console.error('保存失败:', error)
    } finally {
      saving.value = false
    }
  }, 800)
}

async function toggleNoteFavorite(note: NoteItem) {
  try {
    await $fetch(`/api/notes/${note.id}`, {
      method: 'PUT',
      body: { isFavorite: !note.isFavorite }
    })
    note.isFavorite = !note.isFavorite
  } catch (error) {
    console.error('操作失败:', error)
  }
}

function toggleFavorite() {
  showFavorites.value = !showFavorites.value
  fetchNotes()
}

function openAddModal() {
  editingItem.value = null
  Object.assign(form, { title: '', category: '', tagsInput: '' })
  saveError.value = ''
  showModal.value = true
}

function openEditModal(note: NoteItem) {
  editingItem.value = note
  Object.assign(form, {
    title: note.title,
    category: note.category || '',
    tagsInput: note.tags?.join(', ') || ''
  })
  saveError.value = ''
  showModal.value = true
}

function closeModal() {
  showModal.value = false
  editingItem.value = null
}

async function saveNote() {
  if (!form.title) {
    saveError.value = '请输入标题'
    return
  }

  saveLoading.value = true
  saveError.value = ''

  try {
    const tags = form.tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean)

    if (editingItem.value) {
      await $fetch(`/api/notes/${editingItem.value.id}`, {
        method: 'PUT',
        body: {
          title: form.title,
          category: form.category || '默认',
          tags
        }
      })
    } else {
      const newNote = await $fetch('/api/notes', {
        method: 'POST',
        body: {
          title: form.title,
          content: '',
          category: form.category || '默认',
          tags
        }
      })
      // Select new note
      selectNote(newNote as NoteItem)
    }

    closeModal()
    await fetchNotes()
  } catch (error: unknown) {
    saveError.value = (error as { data?: { message?: string } })?.data?.message || '保存失败'
  } finally {
    saveLoading.value = false
  }
}

async function deleteNote(note: NoteItem) {
  const ok = await confirm({
    title: '确定删除此笔记?',
    message: note.title,
    confirmText: '删除',
    cancelText: '取消',
    variant: 'danger'
  })
  if (!ok) return

  try {
    await $fetch(`/api/notes/${note.id}`, { method: 'DELETE' })
    if (selectedNote.value?.id === note.id) {
      selectedNote.value = null
    }
    await fetchNotes()
  } catch (error) {
    console.error('删除失败:', error)
    toast.error('删除失败')
  }
}

function exportNotes() {
  if (notes.value.length === 0) {
    toast.info('没有可导出的笔记')
    return
  }

  const exportData = notes.value.map((note) => ({
    title: note.title,
    content: note.content,
    category: note.category,
    tags: note.tags,
    isFavorite: note.isFavorite,
    createdAt: note.createdAt,
    updatedAt: note.updatedAt
  }))

  const content = JSON.stringify(exportData, null, 2)
  const blob = new Blob([content], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `notes_export_${new Date().toISOString().split('T')[0]}.json`
  a.click()
  URL.revokeObjectURL(url)
}

// Watchers
watch([selectedCategory, searchQuery], () => {
  fetchNotes()
})

onMounted(() => {
  fetchNotes()
})
</script>

<style>
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
