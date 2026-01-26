<template>
  <div
    v-if="isOpen"
    class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-200"
  >
    <div
      class="bg-background rounded-xl shadow-xl w-full max-w-md overflow-hidden border animate-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]"
      @click.stop
    >
      <!-- Header -->
      <div class="px-6 py-4 border-b flex justify-between items-center bg-muted/30">
        <h3 class="font-semibold text-lg">交易模板</h3>
        <button class="text-muted-foreground hover:text-foreground" @click="$emit('close')">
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
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </div>

      <!-- Toolbar -->
      <div class="px-6 py-3 border-b bg-muted/10 flex justify-between items-center">
        <button
          class="text-xs font-medium flex items-center gap-1 text-primary hover:text-primary/80 transition-colors"
          @click="createFolder"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/></svg>
          新建文件夹
        </button>
        <span class="text-xs text-muted-foreground">{{ templates.length }} 个模板</span>
      </div>

      <!-- Content -->
      <div class="flex-1 overflow-y-auto p-6 space-y-4">
        <div v-if="loading" class="text-center py-4 text-muted-foreground">加载中...</div>
        
        <div v-else-if="templates.length === 0 && availableFolders.length === 0" class="text-center py-10 text-muted-foreground">
          <div class="w-16 h-16 mx-auto mb-4 rounded-full bg-muted/50 flex items-center justify-center">
            <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" class="text-muted-foreground/60">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
              <polyline points="14 2 14 8 20 8"></polyline>
              <line x1="16" y1="13" x2="8" y2="13"></line>
              <line x1="16" y1="17" x2="8" y2="17"></line>
              <polyline points="10 9 9 9 8 9"></polyline>
            </svg>
          </div>
          <p class="font-medium text-foreground mb-1">暂无模板</p>
          <p class="text-sm text-muted-foreground/80 max-w-[240px] mx-auto">
            在记账时勾选「设为模板」即可将常用交易保存为模板，方便快速记账
          </p>
        </div>

        <template v-else>
          <!-- Folders -->
          <div v-for="folder in sortedFolders" :key="folder.name" class="space-y-1">
            <!-- Folder Header -->
            <div 
              class="flex items-center justify-between group py-2 px-2 hover:bg-muted/50 rounded-lg cursor-pointer select-none"
              @click="toggleFolder(folder.name)"
            >
              <div class="flex items-center gap-2 flex-1 min-w-0">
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
                  class="text-muted-foreground transition-transform duration-200"
                  :class="collapsedFolders.has(folder.name) ? '-rotate-90' : 'rotate-0'"
                >
                  <path d="m6 9 6 6 6-6"/>
                </svg>
                
                <!-- Folder Name Edit Mode -->
                <div v-if="editingFolder === folder.name" class="flex items-center gap-2 flex-1" @click.stop>
                  <input
                    ref="folderInputRef"
                    v-model="editFolderName"
                    class="h-7 text-sm px-2 rounded border bg-background w-full max-w-[150px]"
                    @keyup.enter="saveFolderRename(folder.name)"
                    @keyup.esc="cancelFolderEdit"
                    @blur="saveFolderRename(folder.name)"
                  />
                </div>
                <!-- Folder Name Display Mode -->
                <div v-else class="flex items-center gap-2 font-medium text-sm">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-sky-500 fill-sky-500/10"><path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z"/></svg>
                  <span>{{ folder.name === 'uncategorized' ? '未分类' : folder.name }}</span>
                  <span class="text-xs text-muted-foreground font-normal">({{ folder.templates.length }})</span>
                </div>
              </div>

              <!-- Folder Actions -->
              <div class="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity" @click.stop>
                <button
                  v-if="folder.name !== 'uncategorized'"
                  class="p-1.5 text-muted-foreground hover:text-primary transition-colors"
                  title="重命名"
                  @click="startFolderEdit(folder.name)"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/></svg>
                </button>
                <button
                  v-if="folder.name !== 'uncategorized' && folder.templates.length === 0"
                  class="p-1.5 text-muted-foreground hover:text-red-500 transition-colors"
                  title="删除空文件夹"
                  @click="deleteFolder(folder.name)"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
                </button>
              </div>
            </div>

            <!-- Templates List -->
            <div 
              v-show="!collapsedFolders.has(folder.name)"
              class="pl-4 space-y-2 border-l-2 border-muted ml-3"
            >
              <div v-if="folder.templates.length === 0" class="text-xs text-muted-foreground py-1 px-2 italic">
                (空文件夹)
              </div>

              <div 
                v-for="t in folder.templates" 
                :key="t.id" 
                class="group rounded-lg border bg-card hover:bg-muted/50 transition-all duration-200"
                :class="editingId === t.id ? 'ring-2 ring-primary/20 border-primary' : ''"
              >
                <!-- Edit Mode -->
                <div v-if="editingId === t.id" class="p-3 space-y-3">
                  <div class="space-y-2">
                    <label class="text-xs font-medium text-muted-foreground">名称</label>
                    <input
                      v-model="editForm.templateName"
                      type="text"
                      class="w-full px-2 py-1.5 text-sm rounded border bg-background focus:outline-none focus:border-primary"
                      placeholder="模板名称"
                    />
                  </div>
                  <div class="space-y-2">
                    <label class="text-xs font-medium text-muted-foreground">文件夹</label>
                    <select
                      v-model="editForm.templateFolder"
                      class="w-full px-2 py-1.5 text-sm rounded border bg-background focus:outline-none focus:border-primary"
                    >
                      <option value="">未分类</option>
                      <option v-for="f in availableFolders" :key="f" :value="f">{{ f }}</option>
                    </select>
                  </div>
                  <div class="flex justify-end gap-2 pt-1">
                    <button class="px-2 py-1 text-xs border rounded hover:bg-muted" @click="cancelEdit">取消</button>
                    <button class="px-2 py-1 text-xs bg-primary text-primary-foreground rounded hover:bg-primary/90" @click="saveTemplate(t.id)">保存</button>
                  </div>
                </div>

                <!-- View Mode -->
                <div v-else class="p-3 flex items-center justify-between">
                  <div class="min-w-0 flex-1 mr-2">
                    <div class="font-medium truncate text-sm flex items-center gap-2">
                      {{ t.templateName || t.category }}
                    </div>
                    <div class="text-xs text-muted-foreground flex flex-wrap gap-2 mt-1">
                      <span :class="t.type === 'income' ? 'text-emerald-600' : 'text-red-600'" class="font-medium bg-muted/50 px-1.5 rounded">
                        {{ t.type === 'income' ? '收入' : '支出' }}
                      </span>
                      <span class="font-mono">¥{{ t.amount }}</span>
                      <span class="bg-muted/50 px-1.5 rounded">{{ t.category }}</span>
                      <span v-if="t.description" class="truncate max-w-[100px] opacity-75 border-l pl-2">{{ t.description }}</span>
                    </div>
                  </div>
                  <div class="flex gap-1 shrink-0">
                     <button 
                      class="p-1.5 text-muted-foreground hover:text-primary transition-colors opacity-0 group-hover:opacity-100"
                      title="编辑"
                      @click="startEdit(t)"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/></svg>
                    </button>
                    <button 
                      class="p-1.5 text-muted-foreground hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                      title="删除"
                      @click="deleteTemplate(t.id)"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
                    </button>
                    <div class="w-px h-4 bg-border mx-1 self-center"></div>
                    <button 
                      class="text-xs bg-primary text-primary-foreground px-3 py-1.5 rounded-md hover:bg-primary/90 shadow-sm transition-all active:scale-95" 
                      @click="$emit('use', t)"
                    >
                      使用
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </template>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, nextTick } from 'vue'

interface Template {
  id: string
  type: 'income' | 'expense'
  amount: number
  category: string
  account: string
  description: string
  tags: string[]
  templateName: string
  templateFolder: string
}

const props = defineProps<{
  isOpen: boolean
}>()

const emit = defineEmits(['close', 'use'])

const toast = useToast()
const { confirm } = useConfirm()

const templates = ref<Template[]>([])
const loading = ref(false)
const customFolders = ref<string[]>([])
const collapsedFolders = ref(new Set<string>())

// Editing State
const editingId = ref<string | null>(null)
const editForm = ref({
  templateName: '',
  templateFolder: ''
})

// Folder Editing State
const editingFolder = ref<string | null>(null)
const editFolderName = ref('')
const folderInputRef = ref<HTMLInputElement | null>(null)

// Derived
const availableFolders = computed(() => {
  const folders = new Set<string>(customFolders.value)
  templates.value.forEach(t => {
    if (t.templateFolder) folders.add(t.templateFolder)
  })
  return Array.from(folders).sort()
})

const sortedFolders = computed(() => {
  const groups: Record<string, Template[]> = {}
  
  // Initialize all folders with empty arrays
  availableFolders.value.forEach(f => {
    groups[f] = []
  })
  groups['uncategorized'] = []

  // Group templates
  templates.value.forEach(t => {
    const folder = t.templateFolder || 'uncategorized'
    if (!groups[folder]) groups[folder] = []
    groups[folder].push(t)
  })

  // Convert to array and filter
  const result = Object.entries(groups)
    .map(([name, items]) => ({
      name,
      templates: items
    }))
    .filter(folder => {
      // Always show folders with templates
      if (folder.templates.length > 0) return true
      // Show user-created folders even if empty
      if (folder.name !== 'uncategorized') return true
      // Hide empty uncategorized
      return false
    })

  // Sort: Folders alphabetically, Uncategorized last
  return result.sort((a, b) => {
    if (a.name === 'uncategorized') return 1
    if (b.name === 'uncategorized') return -1
    return a.name.localeCompare(b.name, 'zh-CN')
  })
})

// Persistence for folders
const STORAGE_KEY = 'finance_template_folders'

function loadCustomFolders() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      customFolders.value = JSON.parse(saved)
    }
  } catch (e) {
    console.error('Failed to load custom folders', e)
  }
}

function saveCustomFolders() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(customFolders.value))
  } catch (e) {
    console.error('Failed to save custom folders', e)
  }
}

// Actions
async function fetchTemplates() {
  loading.value = true
  try {
    const data = await $fetch<{ transactions: Template[] }>('/api/finance/transactions', {
      query: { isTemplate: 'true' }
    })
    templates.value = data.transactions || []
  } catch (e: any) {
    toast.error('加载模板失败')
  } finally {
    loading.value = false
  }
}

// Folder Actions
async function createFolder() {
  let name = '新建文件夹'
  let counter = 1
  while (availableFolders.value.includes(name)) {
    name = `新建文件夹 ${counter++}`
  }
  
  customFolders.value.push(name)
  saveCustomFolders()
  
  await nextTick()
  startFolderEdit(name)
}

function deleteFolder(name: string) {
  // Only allow deleting empty folders (checked in UI)
  const idx = customFolders.value.indexOf(name)
  if (idx > -1) {
    customFolders.value.splice(idx, 1)
    saveCustomFolders()
    toast.success('文件夹已删除')
  }
}

function startFolderEdit(name: string) {
  editingFolder.value = name
  editFolderName.value = name
  nextTick(() => {
    // Handle both array ref (v-for) and single
    if (Array.isArray(folderInputRef.value)) {
       folderInputRef.value[0]?.focus()
    } else {
       folderInputRef.value?.focus()
    }
  })
}

function cancelFolderEdit() {
  editingFolder.value = null
  editFolderName.value = ''
}

async function saveFolderRename(oldName: string) {
  const newName = editFolderName.value.trim()
  if (!newName || newName === oldName) {
    cancelFolderEdit()
    return
  }
  
  if (availableFolders.value.includes(newName) && newName !== oldName) {
    toast.error('文件夹名称已存在')
    return
  }

  // 1. Update Custom Folders list
  const idx = customFolders.value.indexOf(oldName)
  if (idx > -1) {
    customFolders.value[idx] = newName
  } else {
    // If it wasn't in custom folders (e.g. came from templates only), add it
    customFolders.value.push(newName)
  }
  saveCustomFolders()

  // 2. Update all templates in this folder
  const templatesInFolder = templates.value.filter(t => t.templateFolder === oldName)
  
  if (templatesInFolder.length > 0) {
    try {
      await Promise.all(templatesInFolder.map(t => 
        $fetch(`/api/finance/transactions/${t.id}`, {
          method: 'PUT',
          body: { templateFolder: newName }
        })
      ))
      // Update local state
      templatesInFolder.forEach(t => t.templateFolder = newName)
      toast.success('文件夹重命名成功')
    } catch (e) {
      toast.error('部分模板更新失败')
      fetchTemplates()
    }
  }

  editingFolder.value = null
}

function toggleFolder(name: string) {
  if (editingFolder.value === name) return

  if (collapsedFolders.value.has(name)) {
    collapsedFolders.value.delete(name)
  } else {
    collapsedFolders.value.add(name)
  }
}

// Template Actions
function startEdit(t: Template) {
  editingId.value = t.id
  editForm.value = {
    templateName: t.templateName || t.category,
    templateFolder: t.templateFolder || ''
  }
}

function cancelEdit() {
  editingId.value = null
}

async function saveTemplate(id: string) {
  try {
    await $fetch(`/api/finance/transactions/${id}`, {
      method: 'PUT',
      body: {
        templateName: editForm.value.templateName,
        templateFolder: editForm.value.templateFolder
      }
    })
    
    // Update local
    const t = templates.value.find(t => t.id === id)
    if (t) {
      t.templateName = editForm.value.templateName
      t.templateFolder = editForm.value.templateFolder
    }
    
    editingId.value = null
    toast.success('模板已更新')
  } catch (e) {
    toast.error('更新失败')
  }
}

async function deleteTemplate(id: string) {
  const ok = await confirm({
    title: '删除模板',
    message: '确定要删除这个交易模板吗？',
    confirmText: '删除',
    cancelText: '取消',
    variant: 'danger'
  })

  if (!ok) return

  try {
    await $fetch(`/api/finance/transactions/${id}`, { method: 'DELETE' })
    templates.value = templates.value.filter(t => t.id !== id)
    toast.success('模板已删除')
  } catch (e) {
    toast.error('删除失败')
  }
}

// Watchers
watch(() => props.isOpen, (val) => {
  if (val) {
    fetchTemplates()
    loadCustomFolders()
  }
})

onMounted(() => {
  loadCustomFolders()
})
</script>
