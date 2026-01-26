<template>
  <div
    v-if="isOpen"
    class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-200"
  >
    <div
      class="bg-background rounded-xl shadow-xl w-full max-w-md overflow-hidden border animate-in zoom-in-95 duration-200"
      @click.stop
    >
      <div class="px-6 py-4 border-b flex justify-between items-center bg-muted/30">
        <h3 class="font-semibold text-lg">{{ isEdit ? '编辑交易' : '新增交易' }}</h3>
        <button class="text-muted-foreground hover:text-foreground" @click="close">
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

      <form class="p-6 space-y-4" @submit.prevent="handleSubmit">
        <!-- Type Switcher -->
        <div class="grid grid-cols-2 gap-2 bg-muted p-1 rounded-lg">
          <button
            type="button"
            :class="`py-2 text-sm font-medium rounded-md transition-all ${form.type === 'expense' ? 'bg-background shadow text-red-600' : 'text-muted-foreground hover:text-foreground'}`"
            @click="form.type = 'expense'"
          >
            支出
          </button>
          <button
            type="button"
            :class="`py-2 text-sm font-medium rounded-md transition-all ${form.type === 'income' ? 'bg-background shadow text-emerald-600' : 'text-muted-foreground hover:text-foreground'}`"
            @click="form.type = 'income'"
          >
            收入
          </button>
        </div>

        <!-- Amount -->
        <div>
          <label class="block text-sm font-medium mb-1">金额</label>
          <div class="relative">
            <span class="absolute left-3 top-2.5 text-muted-foreground">¥</span>
            <input
              v-model="form.amount"
              type="number"
              step="0.01"
              required
              class="w-full pl-7 pr-3 py-2 rounded-md border bg-background focus:outline-none focus:ring-2 focus:ring-primary/50"
              placeholder="0.00"
            />
          </div>
        </div>

        <!-- Category & Account -->
        <div class="grid grid-cols-2 gap-4">
          <div class="relative">
            <label class="block text-sm font-medium mb-1">分类</label>
            <button
              type="button"
              class="w-full px-3 py-2 rounded-md border bg-background text-left flex items-center justify-between focus:outline-none focus:ring-2 focus:ring-primary/50"
              @click="showCategoryDropdown = !showCategoryDropdown"
            >
              <div v-if="form.category" class="flex items-center gap-2">
                <div
                  class="w-3 h-3 rounded-full"
                  :style="{ backgroundColor: getCategoryColor(form.category) }"
                ></div>
                <span class="truncate">{{ form.category }}</span>
              </div>
              <span v-else class="text-muted-foreground">选择分类</span>
              <svg class="w-4 h-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M19 9l-7 7-7-7"
                ></path>
              </svg>
            </button>

            <div
              v-if="showCategoryDropdown"
              class="absolute z-20 w-full mt-1 bg-background border rounded-md shadow-lg max-h-60 overflow-y-auto p-1 animate-in zoom-in-95 duration-100"
            >
              <button
                v-for="c in availableCategories"
                :key="c.id"
                type="button"
                class="w-full flex items-center gap-2 px-3 py-2 text-sm rounded-sm hover:bg-muted text-left"
                @click="selectCategory(c)"
              >
                <div class="w-3 h-3 rounded-full" :style="{ backgroundColor: c.color }"></div>
                <span>{{ c.name }}</span>
              </button>
              <div
                v-if="availableCategories.length === 0"
                class="px-3 py-2 text-sm text-muted-foreground text-center"
              >
                暂无{{ form.type === 'expense' ? '支出' : '收入' }}分类
              </div>
            </div>
            <div
              v-if="showCategoryDropdown"
              class="fixed inset-0 z-10"
              @click="showCategoryDropdown = false"
            ></div>
          </div>
          <div class="relative">
            <label class="block text-sm font-medium mb-1">账户</label>
            <button
              type="button"
              class="w-full px-3 py-2 rounded-md border bg-background text-left flex items-center justify-between focus:outline-none focus:ring-2 focus:ring-primary/50"
              @click="showAccountDropdown = !showAccountDropdown"
            >
              <div v-if="form.account" class="flex items-center gap-2">
                <span class="truncate">{{ form.account }}</span>
              </div>
              <span v-else class="text-muted-foreground">选择账户</span>
              <svg class="w-4 h-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M19 9l-7 7-7-7"
                ></path>
              </svg>
            </button>

            <div
              v-if="showAccountDropdown"
              class="absolute z-20 w-full mt-1 bg-background border rounded-md shadow-lg max-h-60 overflow-y-auto p-1 animate-in zoom-in-95 duration-100"
            >
              <button
                v-for="acc in accounts"
                :key="acc.id"
                type="button"
                class="w-full flex items-center justify-between px-3 py-2 text-sm rounded-sm hover:bg-muted text-left"
                @click="selectAccount(acc)"
              >
                <span>{{ acc.name }}</span>
                <span class="text-xs text-muted-foreground">¥{{ acc.balance.toFixed(2) }}</span>
              </button>
              <div
                v-if="accounts.length === 0"
                class="px-3 py-2 text-sm text-muted-foreground text-center"
              >
                无可用账户
              </div>
            </div>
            <div
              v-if="showAccountDropdown"
              class="fixed inset-0 z-10"
              @click="showAccountDropdown = false"
            ></div>
          </div>
        </div>

        <!-- Date -->
        <div>
          <label class="block text-sm font-medium mb-1">日期</label>
          <input
            v-model="form.date"
            type="datetime-local"
            required
            class="w-full px-3 py-2 rounded-md border bg-background focus:outline-none focus:ring-2 focus:ring-primary/50"
          />
        </div>

        <!-- Description -->
        <div>
          <label class="block text-sm font-medium mb-1">备注</label>
          <textarea
            v-model="form.description"
            rows="2"
            class="w-full px-3 py-2 rounded-md border bg-background focus:outline-none focus:ring-2 focus:ring-primary/50"
            placeholder="添加备注..."
          ></textarea>
        </div>

        <!-- Tags -->
        <div>
          <label class="block text-sm font-medium mb-1">标签</label>
          <div
            class="flex flex-wrap gap-2 p-2 border rounded-md bg-background focus-within:ring-2 focus-within:ring-primary/50 min-h-[42px]"
          >
            <span
              v-for="(tag, index) in form.tags"
              :key="index"
              class="bg-primary/10 text-primary px-2 py-0.5 rounded text-sm flex items-center gap-1 animate-in fade-in zoom-in duration-200"
            >
              {{ tag }}
              <button
                type="button"
                class="hover:text-primary/80 flex items-center justify-center w-4 h-4 rounded-full hover:bg-primary/20 transition-colors"
                @click="removeTag(index)"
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
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            </span>
            <input
              v-model="tagInput"
              type="text"
              placeholder="输入标签..."
              class="flex-1 bg-transparent focus:outline-none min-w-[80px] text-sm py-0.5"
              @keydown.enter.prevent="addTag"
              @keydown.tab.prevent="addTag"
              @keydown.,.prevent="addTag"
              @keydown.backspace="handleBackspace"
            />
          </div>
        </div>

        <!-- Template Checkbox -->
        <div class="flex items-center gap-2">
          <input
            id="isTemplate"
            v-model="form.isTemplate"
            type="checkbox"
            class="rounded border-gray-300 text-primary focus:ring-primary"
          />
          <label for="isTemplate" class="text-sm font-medium">设为模板</label>
        </div>

        <div v-if="form.isTemplate" class="space-y-3">
          <div>
            <label class="block text-sm font-medium mb-1">模板名称</label>
            <input
              v-model="form.templateName"
              type="text"
              class="w-full px-3 py-2 rounded-md border bg-background focus:outline-none focus:ring-2 focus:ring-primary/50"
              placeholder="例如：每月房租"
            />
          </div>
          <div class="relative">
            <label class="block text-sm font-medium mb-1">模板文件夹</label>
            <div class="relative">
              <input
                v-model="form.templateFolder"
                type="text"
                list="template-folders"
                class="w-full px-3 py-2 rounded-md border bg-background focus:outline-none focus:ring-2 focus:ring-primary/50"
                placeholder="选择或输入文件夹名称"
              />
              <datalist id="template-folders">
                <option v-for="folder in templateFolders" :key="folder" :value="folder" />
              </datalist>
            </div>
            <p class="text-xs text-muted-foreground mt-1">留空则归入未分类</p>
          </div>
        </div>

        <div class="pt-2 flex gap-3">
          <button
            type="button"
            class="flex-1 py-2.5 border rounded-lg hover:bg-muted transition-colors font-medium"
            @click="close"
          >
            取消
          </button>
          <button
            type="submit"
            class="flex-1 py-2.5 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors font-medium"
          >
            {{ form.isTemplate ? '保存模板' : '保存' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  isOpen: boolean
  initialData?: any
}>()

const emit = defineEmits(['close', 'save'])

const isEdit = computed(() => !!props.initialData?.id)

const categories = ref<any[]>([])
const showCategoryDropdown = ref(false)

const accounts = ref<any[]>([])
const showAccountDropdown = ref(false)

async function fetchCategories() {
  const { data } = await useFetch('/api/finance/categories')
  if (data.value?.categories) {
    categories.value = data.value.categories
  }
}

async function fetchAccounts() {
  const { data } = await useFetch('/api/finance/accounts')
  if (data.value?.accounts) {
    accounts.value = data.value.accounts
  }
}

const templateFolders = ref<string[]>([])

async function fetchTemplateFolders() {
  try {
    const saved = localStorage.getItem('finance_template_folders')
    if (saved) {
      templateFolders.value = JSON.parse(saved)
    }
    // Also get folders from existing templates
    const data = await $fetch<{ transactions: any[] }>('/api/finance/transactions', {
      query: { isTemplate: 'true' }
    })
    if (data?.transactions) {
      const folders = new Set<string>(templateFolders.value)
      data.transactions.forEach(t => {
        if (t.templateFolder) folders.add(t.templateFolder)
      })
      templateFolders.value = Array.from(folders).sort()
    }
  } catch (e) {
    console.error('Failed to load template folders', e)
  }
}

const availableCategories = computed(() => {
  return categories.value.filter((c) => c.type === form.value.type || c.type === 'both')
})

function getCategoryColor(name: string) {
  const cat = categories.value.find((c) => c.name === name)
  return cat ? cat.color : '#94a3b8'
}

function selectCategory(cat: any) {
  form.value.category = cat.name
  showCategoryDropdown.value = false
}

function selectAccount(acc: any) {
  form.value.account = acc.name
  showAccountDropdown.value = false
}

const tagInput = ref('')

function addTag() {
  const val = tagInput.value.trim()
  if (val && !form.value.tags.includes(val)) {
    form.value.tags.push(val)
  }
  tagInput.value = ''
}

function removeTag(index: number) {
  form.value.tags.splice(index, 1)
}

function handleBackspace(_e: KeyboardEvent) {
  if (!tagInput.value && form.value.tags.length > 0) {
    form.value.tags.pop()
  }
}

const form = ref({
  type: 'expense',
  amount: '',
  category: '',
  account: '默认账户',
  date: new Date().toISOString().slice(0, 16),
  description: '',
  tags: [] as string[],
  isTemplate: false,
  templateName: '',
  templateFolder: ''
})

watch(
  () => props.isOpen,
  (val) => {
    if (val) {
      fetchCategories()
      fetchAccounts()
      fetchTemplateFolders()
      if (props.initialData) {
        const d = props.initialData
        form.value = {
          ...d,
          amount: d.amount,
          tags: d.tags || [],
          date: new Date(d.date).toISOString().slice(0, 16)
        }
      } else {
        resetForm()
      }
    }
  }
)

function resetForm() {
  form.value = {
    type: 'expense',
    amount: '',
    category: '',
    account: '默认账户',
    date: new Date().toISOString().slice(0, 16),
    description: '',
    tags: [],
    isTemplate: false,
    templateName: '',
    templateFolder: ''
  }
}

function close() {
  emit('close')
}

const toast = useToast()

function handleSubmit() {
  // 验证分类
  if (!form.value.category) {
    if (availableCategories.value.length === 0) {
      toast.error(`请先在"分类"管理中创建${form.value.type === 'expense' ? '支出' : '收入'}分类`)
    } else {
      toast.error('请选择分类')
    }
    return
  }

  emit('save', {
    ...form.value,
    id: props.initialData?.id
  })
}
</script>
