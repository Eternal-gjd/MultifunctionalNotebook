<template>
  <div
    v-if="isOpen"
    class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-200"
  >
    <div
      class="bg-background rounded-xl shadow-xl w-full max-w-md overflow-hidden border animate-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]"
      @click.stop
    >
      <div class="px-6 py-4 border-b flex justify-between items-center bg-muted/30">
        <h3 class="font-semibold text-lg">分类管理</h3>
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

      <div class="flex-1 overflow-y-auto p-6 space-y-6">
        <!-- Add/Edit Form -->
        <div class="bg-muted/30 p-4 rounded-lg border space-y-4">
          <h4 class="font-medium text-sm text-muted-foreground">
            {{ editingId ? '编辑分类' : '添加新分类' }}
          </h4>

          <div class="grid grid-cols-2 gap-2">
            <button
              type="button"
              :class="`py-1.5 text-sm font-medium rounded-md transition-all ${form.type === 'expense' ? 'bg-background shadow text-red-600' : 'text-muted-foreground hover:text-foreground'}`"
              @click="form.type = 'expense'"
            >
              支出
            </button>
            <button
              type="button"
              :class="`py-1.5 text-sm font-medium rounded-md transition-all ${form.type === 'income' ? 'bg-background shadow text-emerald-600' : 'text-muted-foreground hover:text-foreground'}`"
              @click="form.type = 'income'"
            >
              收入
            </button>
          </div>

          <div class="space-y-3">
            <input
              v-model="form.name"
              type="text"
              placeholder="分类名称"
              class="w-full px-3 py-2 rounded-md border bg-background focus:outline-none focus:ring-2 focus:ring-primary/50 text-sm"
            />

            <!-- Color Picker -->
            <div class="flex flex-wrap gap-2">
              <button
                v-for="color in colors"
                :key="color"
                type="button"
                class="w-6 h-6 rounded-full border-2 transition-transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-primary"
                :class="form.color === color ? 'border-primary scale-110' : 'border-transparent'"
                :style="{ backgroundColor: color }"
                @click="form.color = color"
              ></button>
            </div>

            <!-- Icon Picker -->
            <div class="flex flex-wrap gap-2 pt-2">
              <button
                v-for="icon in icons"
                :key="icon"
                type="button"
                class="w-8 h-8 flex items-center justify-center rounded-md border transition-all hover:scale-110 focus:outline-none focus:ring-2 focus:ring-primary text-lg bg-background"
                :class="
                  form.icon === icon
                    ? 'border-primary bg-primary/10 shadow-sm scale-110'
                    : 'border-transparent hover:bg-muted'
                "
                @click="form.icon = icon"
              >
                {{ icon }}
              </button>
            </div>
          </div>

          <div class="flex gap-2">
            <button
              v-if="editingId"
              class="flex-1 py-2 text-sm border rounded-md hover:bg-muted transition-colors"
              @click="resetForm"
            >
              取消编辑
            </button>
            <button
              :disabled="!form.name"
              class="flex-1 py-2 text-sm bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors disabled:opacity-50"
              @click="saveCategory"
            >
              {{ editingId ? '更新' : '添加' }}
            </button>
          </div>
        </div>

        <!-- Categories List -->
        <div class="space-y-4">
          <!-- Expense Categories -->
          <div v-if="expenseCategories.length > 0">
            <h4 class="text-xs font-medium text-muted-foreground mb-2 uppercase tracking-wider">
              支出分类
            </h4>
            <div class="space-y-2">
              <div
                v-for="cat in expenseCategories"
                :key="cat.id"
                class="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/50 transition-colors group"
              >
                <div class="flex items-center gap-3">
                  <div
                    class="flex items-center justify-center w-8 h-8 rounded-full border shadow-sm transition-transform hover:scale-105"
                    :style="{ borderColor: cat.color, backgroundColor: cat.color + '10' }"
                  >
                    <span class="text-lg leading-none">{{ cat.icon || '🍔' }}</span>
                  </div>
                  <span class="font-medium">{{ cat.name }}</span>
                </div>
                <div
                  class="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <button
                    class="p-1.5 text-muted-foreground hover:text-primary transition-colors"
                    @click="editCategory(cat)"
                  >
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
                      <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path>
                    </svg>
                  </button>
                  <button
                    class="p-1.5 text-muted-foreground hover:text-red-500 transition-colors"
                    @click="deleteCategory(cat)"
                  >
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
                      <path d="M3 6h18"></path>
                      <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path>
                      <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path>
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- Income Categories -->
          <div v-if="incomeCategories.length > 0">
            <h4 class="text-xs font-medium text-muted-foreground mb-2 uppercase tracking-wider">
              收入分类
            </h4>
            <div class="space-y-2">
              <div
                v-for="cat in incomeCategories"
                :key="cat.id"
                class="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/50 transition-colors group"
              >
                <div class="flex items-center gap-3">
                  <div
                    class="flex items-center justify-center w-8 h-8 rounded-full border shadow-sm transition-transform hover:scale-105"
                    :style="{ borderColor: cat.color, backgroundColor: cat.color + '10' }"
                  >
                    <span class="text-lg leading-none">{{ cat.icon || '🍔' }}</span>
                  </div>
                  <span class="font-medium">{{ cat.name }}</span>
                </div>
                <div
                  class="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <button
                    class="p-1.5 text-muted-foreground hover:text-primary transition-colors"
                    @click="editCategory(cat)"
                  >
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
                      <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path>
                    </svg>
                  </button>
                  <button
                    class="p-1.5 text-muted-foreground hover:text-red-500 transition-colors"
                    @click="deleteCategory(cat)"
                  >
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
                      <path d="M3 6h18"></path>
                      <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path>
                      <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path>
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  isOpen: boolean
}>()

const emit = defineEmits(['close'])

const toast = useToast()
const { confirm } = useConfirm()

const categories = ref<any[]>([])
const editingId = ref<string | null>(null)
const form = ref({
  name: '',
  type: 'expense' as 'expense' | 'income',
  color: '#3b82f6',
  icon: '🍔'
})

const colors = [
  '#ef4444',
  '#f97316',
  '#f59e0b',
  '#84cc16',
  '#10b981',
  '#06b6d4',
  '#3b82f6',
  '#6366f1',
  '#8b5cf6',
  '#d946ef',
  '#f43f5e',
  '#64748b'
]

const icons = ['🍔', '🚗', '🛒', '🎮', '🏠', '💊', '📚', '💸', '💰', '🎁', '📈', '💼', '✨']

const expenseCategories = computed(() => categories.value.filter((c) => c.type === 'expense'))
const incomeCategories = computed(() => categories.value.filter((c) => c.type === 'income'))

async function fetchCategories() {
  const { data } = await useFetch('/api/finance/categories')
  if (data.value?.categories) {
    categories.value = data.value.categories
  }
}

watch(
  () => props.isOpen,
  (val) => {
    if (val) {
      fetchCategories()
      resetForm()
    }
  }
)

function resetForm() {
  editingId.value = null
  form.value = {
    name: '',
    type: 'expense',
    color: colors[6],
    icon: icons[0]
  }
}

function editCategory(cat: any) {
  editingId.value = cat.id
  form.value = {
    name: cat.name,
    type: cat.type,
    color: cat.color,
    icon: cat.icon || icons[0]
  }
}

async function saveCategory() {
  if (!form.value.name) return

  try {
    if (editingId.value) {
      await $fetch(`/api/finance/categories/${editingId.value}`, {
        method: 'PUT',
        body: form.value
      })
    } else {
      await $fetch('/api/finance/categories', {
        method: 'POST',
        body: form.value
      })
    }
    await fetchCategories()
    resetForm()
  } catch (e: any) {
    toast.error(e.data?.message || 'Failed to save category')
  }
}

async function deleteCategory(cat: any) {
  const ok = await confirm({
    title: '确定要删除此分类?',
    message: cat.name,
    confirmText: '删除',
    cancelText: '取消',
    variant: 'danger'
  })

  if (!ok) return

  try {
    await $fetch(`/api/finance/categories/${cat.id}`, {
      method: 'DELETE'
    })
    await fetchCategories()
  } catch (e: any) {
    toast.error(e.data?.message || 'Failed to delete category')
  }
}

function close() {
  emit('close')
}
</script>
