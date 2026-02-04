<template>
  <div class="h-full flex flex-col -m-4 sm:-m-6 lg:-m-8">
    <!-- 侧边栏切换按钮 (团队模式下显示) -->
    <button
      v-if="teamMode && team"
      class="fixed top-1/2 -translate-y-1/2 z-40 bg-primary text-primary-foreground p-2 rounded-r-lg shadow-lg hover:bg-primary/90 transition-all duration-300"
      :style="{ left: memberSidebarOpen ? 'calc(16rem + 14rem)' : '16rem' }"
      @click="memberSidebarOpen = !memberSidebarOpen"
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
        class="transition-transform"
        :class="{ 'rotate-180': memberSidebarOpen }"
      >
        <polyline points="9 18 15 12 9 6"></polyline>
      </svg>
    </button>

    <!-- 成员过滤侧边栏 -->
    <FinanceMemberSidebar
      v-if="teamMode && team"
      :members="team.members"
      :selected-id="selectedMemberId"
      :is-open="memberSidebarOpen"
      :loading="teamLoading"
      @select="handleMemberSelect"
      @close="memberSidebarOpen = false"
    />

    <!-- Main Content -->
    <div
      class="flex-1 overflow-auto transition-all duration-300"
      :class="{ 'ml-56': teamMode && memberSidebarOpen }"
    >
      <!-- Header - 专业简洁设计 -->
      <div class="px-6 py-5 border-b border-border bg-card">
        <div class="max-w-6xl mx-auto">
          <!-- 第一行：标题 + 操作按钮 -->
          <div class="flex items-center justify-between mb-6">
            <div>
              <h1 class="text-2xl font-semibold text-foreground">书签收藏</h1>
              <p class="text-sm text-muted-foreground mt-0.5">收藏和管理您喜爱的网站</p>
            </div>
            <div class="flex items-center gap-2">
              <button
                class="inline-flex items-center gap-2 px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg transition-colors"
                :disabled="bookmarks.length === 0"
                @click="exportBookmarks"
              >
                <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                  <polyline points="7 10 12 15 17 10"/>
                  <line x1="12" y1="15" x2="12" y2="3"/>
                </svg>
                导出
              </button>
              <button
                class="inline-flex items-center gap-2 px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg transition-colors"
                @click="triggerImport"
              >
                <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                  <polyline points="17 8 12 3 7 8"/>
                  <line x1="12" y1="3" x2="12" y2="15"/>
                </svg>
                导入
              </button>
              <input
                ref="fileInput"
                type="file"
                accept=".json"
                class="hidden"
                @change="handleFileImport"
              />
            </div>
          </div>

          <!-- 第二行：添加书签输入框 -->
          <div class="flex gap-3 mb-5">
            <div class="relative flex-1 max-w-2xl">
              <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg class="h-5 w-5 text-muted-foreground" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/>
                  <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>
                </svg>
              </div>
              <input
                v-model="newUrl"
                type="url"
                class="block w-full pl-10 pr-3 py-2.5 bg-background border border-input rounded-lg text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 transition-all"
                placeholder="粘贴网址自动获取信息..."
                @keyup.enter="fetchAndAdd"
              />
            </div>
            <button
              class="inline-flex items-center gap-2 px-4 py-2.5 bg-pink-600 hover:bg-pink-700 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              :disabled="fetchingMeta || !newUrl"
              @click="fetchAndAdd"
            >
              <svg v-if="fetchingMeta" class="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10" stroke-dasharray="32" stroke-dashoffset="32"/>
              </svg>
              <svg v-else class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="12" y1="5" x2="12" y2="19"/>
                <line x1="5" y1="12" x2="19" y2="12"/>
              </svg>
              {{ fetchingMeta ? '获取中...' : '添加书签' }}
            </button>
          </div>

          <!-- 第三行：筛选和统计 -->
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-3">
              <select
                v-model="selectedCategory"
                class="h-9 px-3 text-sm bg-background border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 transition-all cursor-pointer"
              >
                <option v-for="cat in categories" :key="cat" :value="cat">{{ cat }}</option>
              </select>
              <div class="relative">
                <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg class="h-4 w-4 text-muted-foreground" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="11" cy="11" r="8"/>
                    <path d="m21 21-4.35-4.35"/>
                  </svg>
                </div>
                <input
                  v-model="searchQuery"
                  type="text"
                  class="block w-64 pl-9 pr-3 py-2 bg-background border border-input rounded-lg text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 transition-all"
                  placeholder="搜索书签..."
                />
              </div>
            </div>
            <div class="text-sm text-muted-foreground">
              共 <span class="font-medium text-foreground">{{ filteredBookmarks.length }}</span> 个书签
            </div>
          </div>
        </div>
      </div>

      <!-- 查询结果区域 - 书签列表 -->
      <div class="p-6">

        <!-- Loading -->
        <div v-if="loading" class="flex justify-center py-16">
          <div
            class="animate-spin rounded-full h-10 w-10 border-2 border-pink-500 border-t-transparent"
          ></div>
        </div>

      <!-- Bookmarks grid -->
      <div
        v-else-if="filteredBookmarks.length > 0"
        class="max-w-6xl mx-auto grid gap-5 md:grid-cols-2 lg:grid-cols-3 animate-fade-in"
      >
        <div
          v-for="bookmark in filteredBookmarks"
          :key="bookmark.id"
          class="group bg-card rounded-xl border border-border/50 overflow-hidden hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300"
        >
          <!-- Image preview -->
          <div
            v-if="bookmark.image && !imageErrors[bookmark.id]"
            class="relative h-36 overflow-hidden bg-muted"
          >
            <NuxtImg
              :src="bookmark.image"
              :alt="bookmark.title"
              class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              loading="lazy"
              sizes="sm:640px md:768px lg:1024px"
              @error="imageErrors[bookmark.id] = true"
            />
            <div
              class="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"
            ></div>
            <div class="absolute bottom-3 left-3 right-3 flex items-center gap-2">
              <div
                class="w-6 h-6 rounded-md bg-white/90 p-1 flex items-center justify-center shrink-0"
              >
                <NuxtImg
                  v-if="bookmark.favicon && !faviconErrors[bookmark.id]"
                  :src="bookmark.favicon"
                  :alt="bookmark.title"
                  class="w-full h-full object-contain"
                  loading="lazy"
                  @error="faviconErrors[bookmark.id] = true"
                />
                <span v-else class="text-xs font-bold text-pink-600">{{ bookmark.title?.charAt(0)?.toUpperCase() || '?' }}</span>
              </div>
              <span class="text-xs text-white/90 truncate">{{ formatUrl(bookmark.url) }}</span>
            </div>
          </div>

          <!-- Content -->
          <div class="p-4">
            <!-- Title row with favicon (when no image) -->
            <div class="flex items-start gap-3 mb-2">
              <div
                v-if="!bookmark.image || imageErrors[bookmark.id]"
                class="w-8 h-8 rounded-lg bg-muted flex items-center justify-center shrink-0"
              >
                <NuxtImg
                  v-if="bookmark.favicon && !faviconErrors[bookmark.id]"
                  :src="bookmark.favicon"
                  :alt="bookmark.title"
                  class="w-5 h-5 object-contain"
                  loading="lazy"
                  @error="faviconErrors[bookmark.id] = true"
                />
                <span v-else class="text-sm font-bold text-pink-600">{{ bookmark.title?.charAt(0)?.toUpperCase() || '?' }}</span>
              </div>
              <h3 class="font-semibold text-base leading-tight line-clamp-2 group-hover:text-pink-600 transition-colors flex-1">
                {{ bookmark.title }}
              </h3>
            </div>

            <!-- Description -->
            <p
              v-if="bookmark.description"
              class="text-sm text-muted-foreground line-clamp-2 mb-3 leading-relaxed"
            >
              {{ bookmark.description }}
            </p>
            <p v-else class="text-sm text-muted-foreground/50 italic mb-3">
              暂无描述
            </p>

            <!-- Footer -->
            <div class="flex items-center justify-between pt-3 border-t border-border/50">
              <div class="flex items-center gap-2">
                <span class="text-xs px-2 py-0.5 bg-muted rounded-md text-muted-foreground">{{ bookmark.category }}</span>
                <span
                  v-if="bookmark.visitCount"
                  class="text-xs text-muted-foreground flex items-center gap-1"
                >
                  <svg class="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                    <circle cx="12" cy="12" r="3"></circle>
                  </svg>
                  {{ bookmark.visitCount }}
                </span>
              </div>

              <div class="flex gap-0.5">
                <button
                  class="p-1.5 rounded-md text-muted-foreground hover:text-pink-600 hover:bg-pink-50 dark:hover:bg-pink-900/20 transition-colors"
                  title="访问"
                  @click="visitBookmark(bookmark)"
                >
                  <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
                    <polyline points="15 3 21 3 21 9"></polyline>
                    <line x1="10" y1="14" x2="21" y2="3"></line>
                  </svg>
                </button>
                <button
                  class="p-1.5 rounded-md text-muted-foreground hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"
                  title="编辑"
                  @click="openEditModal(bookmark)"
                >
                  <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                  </svg>
                </button>
                <button
                  class="p-1.5 rounded-md text-muted-foreground hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                  title="删除"
                  @click="deleteBookmark(bookmark)"
                >
                  <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <polyline points="3 6 5 6 21 6"></polyline>
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Empty state -->
      <div v-else class="flex-1 flex items-center justify-center animate-fade-in">
        <div class="text-center">
          <div
            class="w-20 h-20 bg-muted/50 rounded-2xl flex items-center justify-center mx-auto mb-5"
          >
            <svg
              class="w-10 h-10 text-muted-foreground/50"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>
            </svg>
          </div>
          <h3 class="text-lg font-medium mb-2">暂无书签</h3>
          <p class="text-muted-foreground text-sm mb-6 max-w-xs mx-auto">
            粘贴网址到上方输入框，开始收藏您喜欢的网站
          </p>
        </div>
      </div>

      <!-- Edit Modal -->
      <Teleport to="body">
        <div v-if="showModal" class="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div class="absolute inset-0 bg-black/50 backdrop-blur-sm" @click="closeModal"></div>
          <div
            class="relative bg-card rounded-xl shadow-2xl w-full max-w-lg p-6 animate-fade-in border border-border"
          >
            <h2 class="text-lg font-semibold mb-5 flex items-center gap-2">
              <span class="w-1 h-5 bg-pink-500 rounded-full"></span>
              {{ editingItem ? '编辑书签' : '添加书签' }}
            </h2>

            <form class="space-y-4" @submit.prevent="saveBookmark">
              <div>
                <label class="block text-sm font-medium mb-1.5">网址 *</label>
                <input
                  v-model="form.url"
                  type="url"
                  class="input w-full text-sm focus:border-pink-500"
                  placeholder="https://..."
                  required
                />
              </div>
              <div>
                <label class="block text-sm font-medium mb-1.5">标题 *</label>
                <input
                  v-model="form.title"
                  type="text"
                  class="input w-full text-sm focus:border-pink-500"
                  placeholder="网站标题"
                  required
                />
              </div>
              <div>
                <label class="block text-sm font-medium mb-1.5">描述</label>
                <textarea
                  v-model="form.description"
                  class="input w-full h-20 resize-none text-sm focus:border-pink-500"
                  placeholder="网站描述..."
                ></textarea>
              </div>
              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="block text-sm font-medium mb-1.5">分类</label>
                  <input
                    v-model="form.category"
                    type="text"
                    class="input w-full text-sm focus:border-pink-500"
                    placeholder="例如：工具"
                  />
                </div>
                <div>
                  <label class="block text-sm font-medium mb-1.5">图标 URL</label>
                  <input
                    v-model="form.favicon"
                    type="url"
                    class="input w-full text-sm focus:border-pink-500"
                    placeholder="favicon URL"
                  />
                </div>
              </div>
              <div>
                <label class="block text-sm font-medium mb-1.5">备注</label>
                <textarea
                  v-model="form.notes"
                  class="input w-full h-16 resize-none text-sm focus:border-pink-500"
                  placeholder="个人备注..."
                ></textarea>
              </div>

              <div v-if="saveError" class="text-destructive text-sm">{{ saveError }}</div>

              <div class="flex gap-3 pt-2">
                <button type="button" class="btn-secondary flex-1 text-sm" @click="closeModal">
                  取消
                </button>
                <button
                  type="submit"
                  class="btn-primary flex-1 bg-gradient-to-r from-pink-600 to-rose-600 border-none text-sm"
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
    </div>
  </div>
</template>

<script setup lang="ts">
import { inject, watch, type Ref } from 'vue'

definePageMeta({
  layout: 'default'
})

// 获取团队模式状态
const teamMode = inject<Ref<boolean>>('teamMode', ref(false))

// 成员过滤状态
const memberSidebarOpen = ref(false)
const selectedMemberId = ref<string | null>(null)

// 获取团队信息
const { team, loading: teamLoading, fetchMyTeam } = useTeam()

interface BookmarkItem {
  id: string
  url: string
  title: string
  description?: string
  favicon?: string
  image?: string
  category: string
  notes?: string
  visitCount: number
  lastVisitedAt?: string
  createdAt: string
  updatedAt: string
  ownerId?: string
  ownerName?: string
}

const loading = ref(true)
const bookmarks = ref<BookmarkItem[]>([])
const categories = ref<string[]>(['全部'])
const selectedCategory = ref('全部')
const searchQuery = ref('')

// Image error tracking
const imageErrors = ref<Record<string, boolean>>({})
const faviconErrors = ref<Record<string, boolean>>({})

// Add URL
const newUrl = ref('')
const fetchingMeta = ref(false)

// Import/Export
const fileInput = ref<HTMLInputElement | null>(null)
const importLoading = ref(false)

// Composables
const toast = useToast()
const { confirm } = useConfirm()

// Modal
const showModal = ref(false)
const editingItem = ref<BookmarkItem | null>(null)
const form = reactive({
  url: '',
  title: '',
  description: '',
  category: '',
  favicon: '',
  notes: ''
})
const saveLoading = ref(false)
const saveError = ref('')

const filteredBookmarks = computed(() => {
  if (!searchQuery.value) return bookmarks.value
  const q = searchQuery.value.toLowerCase()
  return bookmarks.value.filter(
    (b) =>
      b.title.toLowerCase().includes(q) ||
      b.description?.toLowerCase().includes(q) ||
      b.url.toLowerCase().includes(q)
  )
})

function formatUrl(url: string) {
  try {
    const u = new URL(url)
    return u.hostname
  } catch {
    return url
  }
}

async function fetchBookmarks() {
  loading.value = true
  try {
    // 构建成员筛选参数（防御性检查：确保 team 存在）
    const memberFilter =
      teamMode.value && team.value && selectedMemberId.value ? selectedMemberId.value : undefined

    const data = (await ($fetch as any)('/api/bookmarks', {
      query: {
        category: selectedCategory.value,
        search: searchQuery.value || undefined,
        teamMode: teamMode.value ? 'true' : undefined,
        filterByUserId: memberFilter
      }
    })) as { bookmarks: BookmarkItem[]; categories: string[] }
    bookmarks.value = data.bookmarks
    categories.value = data.categories
  } catch (error: any) {
    console.error('获取书签失败:', error)
    // 如果是 403 错误且在筛选特定成员，重置筛选状态
    if (error.statusCode === 403 && selectedMemberId.value) {
      selectedMemberId.value = null
      toast.warning('该成员已不在团队中，已切换到全部成员视图')
      // 重新获取成员列表和数据
      await fetchMyTeam()
      return fetchBookmarks()
    }
  } finally {
    loading.value = false
  }
}

// 监听团队模式变化
watch(teamMode, async (newVal) => {
  if (newVal) {
    // 团队模式开启，等待成员列表加载完成
    await fetchMyTeam()
  } else {
    // 团队模式关闭，重置成员过滤状态
    memberSidebarOpen.value = false
    selectedMemberId.value = null
  }
  fetchBookmarks()
})

// 处理成员选择
function handleMemberSelect(memberId: string | null) {
  selectedMemberId.value = memberId
  fetchBookmarks()
}

async function fetchAndAdd() {
  if (!newUrl.value) return

  fetchingMeta.value = true
  try {
    const meta = (await ($fetch as any)('/api/bookmarks/fetch-meta', {
      method: 'POST',
      body: { url: newUrl.value }
    })) as { url: string; title: string; description?: string; favicon?: string; image?: string }

    // Save bookmark
    await ($fetch as any)('/api/bookmarks', {
      method: 'POST',
      body: {
        url: meta.url,
        title: meta.title,
        description: meta.description || '',
        favicon: meta.favicon || '',
        image: meta.image || '',
        category: '默认'
      }
    })

    newUrl.value = ''
    await fetchBookmarks()
  } catch (error) {
    console.error('添加失败:', error)
    toast.error('添加书签失败')
  } finally {
    fetchingMeta.value = false
  }
}

async function visitBookmark(bookmark: BookmarkItem) {
  // Track visit
  try {
    await ($fetch as any)(`/api/bookmarks/${bookmark.id}`, {
      method: 'PUT',
      body: { visited: true }
    })
    bookmark.visitCount++
  } catch (error) {
    console.error('更新访问次数失败:', error)
  }

  // Open in new tab
  window.open(bookmark.url, '_blank')
}

function openEditModal(bookmark: BookmarkItem) {
  editingItem.value = bookmark
  Object.assign(form, {
    url: bookmark.url,
    title: bookmark.title,
    description: bookmark.description || '',
    category: bookmark.category || '',
    favicon: bookmark.favicon || '',
    notes: bookmark.notes || ''
  })
  saveError.value = ''
  showModal.value = true
}

function closeModal() {
  showModal.value = false
  editingItem.value = null
}

async function saveBookmark() {
  if (!form.url || !form.title) {
    saveError.value = '请填写网址和标题'
    return
  }

  saveLoading.value = true
  saveError.value = ''

  try {
    if (editingItem.value) {
      await ($fetch as any)(`/api/bookmarks/${editingItem.value.id}`, {
        method: 'PUT',
        body: {
          url: form.url,
          title: form.title,
          description: form.description,
          category: form.category || '默认',
          favicon: form.favicon,
          notes: form.notes
        }
      })
    } else {
      await ($fetch as any)('/api/bookmarks', {
        method: 'POST',
        body: {
          url: form.url,
          title: form.title,
          description: form.description,
          category: form.category || '默认',
          favicon: form.favicon,
          notes: form.notes
        }
      })
    }

    closeModal()
    await fetchBookmarks()
  } catch (error: unknown) {
    saveError.value = (error as { data?: { message?: string } })?.data?.message || '保存失败'
  } finally {
    saveLoading.value = false
  }
}

async function deleteBookmark(bookmark: BookmarkItem) {
  const ok = await confirm({
    title: '确定删除此书签?',
    message: `将删除: ${bookmark.title}`,
    confirmText: '删除',
    cancelText: '取消',
    variant: 'danger'
  })
  if (!ok) return

  try {
    await ($fetch as any)(`/api/bookmarks/${bookmark.id}`, { method: 'DELETE' })
    await fetchBookmarks()
  } catch (error) {
    console.error('删除失败:', error)
    toast.error('删除失败')
  }
}

function exportBookmarks() {
  const data = bookmarks.value.map((b) => ({
    url: b.url,
    title: b.title,
    description: b.description,
    category: b.category,
    notes: b.notes,
    createdAt: b.createdAt
  }))
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `bookmarks-export-${new Date().toISOString().split('T')[0]}.json`
  a.click()
  URL.revokeObjectURL(url)
}

function triggerImport() {
  fileInput.value?.click()
}

async function handleFileImport(event: Event) {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  if (!file) return

  importLoading.value = true
  try {
    const text = await file.text()
    const data = JSON.parse(text)

    if (!Array.isArray(data)) {
      toast.error('无效的导入文件格式')
      return
    }

    const result = (await ($fetch as any)('/api/bookmarks/import', {
      method: 'POST',
      body: { bookmarks: data }
    })) as { imported: number; skipped: number; errors: string[] }

    toast.success(
      result.errors.length
        ? `导入完成：导入${result.imported}，跳过${result.skipped}，错误${result.errors.length}`
        : `导入完成：导入${result.imported}，跳过${result.skipped}`
    )
    await fetchBookmarks()
  } catch (error) {
    console.error('导入失败:', error)
    toast.error('导入失败：文件格式错误或网络问题')
  } finally {
    importLoading.value = false
    // Reset file input
    target.value = ''
  }
}

watch([selectedCategory, searchQuery], () => {
  fetchBookmarks()
})

onMounted(() => {
  fetchBookmarks()
  // 团队模式时获取成员列表
  if (teamMode.value) {
    fetchMyTeam()
  }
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
