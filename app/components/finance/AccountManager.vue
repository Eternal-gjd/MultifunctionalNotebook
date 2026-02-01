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
        <h3 class="font-semibold text-lg">账户管理</h3>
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
            {{ editingId ? '编辑账户' : '添加新账户' }}
          </h4>

          <div class="space-y-3">
            <input
              v-model="form.name"
              type="text"
              placeholder="账户名称"
              class="w-full px-3 py-2 rounded-md border bg-background focus:outline-none focus:ring-2 focus:ring-primary/50 text-sm"
            />

            <div class="grid grid-cols-3 gap-3">
              <select
                v-model="form.type"
                class="w-full px-3 py-2 rounded-md border bg-background focus:outline-none focus:ring-2 focus:ring-primary/50 text-sm"
              >
                <option value="cash">现金</option>
                <option value="bank">银行卡</option>
                <option value="credit">信用卡</option>
                <option value="investment">投资</option>
                <option value="other">其他</option>
              </select>

              <select
                v-model="form.currency"
                class="w-full px-3 py-2 rounded-md border bg-background focus:outline-none focus:ring-2 focus:ring-primary/50 text-sm"
              >
                <option v-for="curr in currencies" :key="curr" :value="curr">
                  {{ curr }}
                </option>
              </select>

              <div class="relative">
                <span class="absolute left-3 top-2 text-muted-foreground text-sm">
                  {{ getCurrencySymbol(form.currency) }}
                </span>
                <input
                  v-model="form.balance"
                  type="number"
                  placeholder="余额"
                  step="0.01"
                  class="w-full pl-8 pr-3 py-2 rounded-md border bg-background focus:outline-none focus:ring-2 focus:ring-primary/50 text-sm"
                />
              </div>
            </div>

            <!-- Icon Picker -->
            <div class="flex flex-wrap gap-2">
              <button
                v-for="icon in icons"
                :key="icon"
                type="button"
                class="w-8 h-8 rounded-md border transition-transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-primary flex items-center justify-center text-lg bg-background"
                :class="
                  form.icon === icon ? 'border-primary bg-primary/10 scale-110' : 'border-input'
                "
                @click="form.icon = icon"
              >
                {{ icon }}
              </button>
            </div>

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

            <!-- Active Toggle -->
            <div class="flex items-center gap-2">
              <input
                id="isActive"
                v-model="form.isActive"
                type="checkbox"
                class="w-4 h-4 rounded border-gray-300 text-primary focus:ring-2 focus:ring-primary/50"
              />
              <label for="isActive" class="text-sm text-foreground cursor-pointer">启用账户</label>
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
              @click="saveAccount"
            >
              {{ editingId ? '更新' : '添加' }}
            </button>
          </div>
        </div>

        <!-- Accounts List -->
        <div class="space-y-3">
          <div
            v-for="acc in accounts"
            :key="acc.id"
            class="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/50 transition-colors group"
          >
            <div class="flex items-center gap-3">
              <div
                class="w-10 h-10 rounded-full flex items-center justify-center text-white text-xs"
                :style="{ backgroundColor: acc.color }"
              >
                <span v-if="acc.icon" class="text-lg">{{ acc.icon }}</span>
                <span v-else>{{ getAccountTypeLabel(acc.type).slice(0, 1) }}</span>
              </div>
              <div>
                <div class="font-medium">{{ acc.name }}</div>
                <div class="text-xs text-muted-foreground">{{ getAccountTypeLabel(acc.type) }}</div>
              </div>
            </div>
            <div class="flex flex-col items-end gap-1">
              <span class="font-semibold text-sm"
                >{{ getCurrencySymbol(acc.currency || 'CNY') }} {{ acc.balance.toFixed(2) }}</span
              >
              <div
                class="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <button
                  class="p-1 text-muted-foreground hover:text-primary transition-colors"
                  @click="editAccount(acc)"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="14"
                    height="14"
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
                  class="p-1 text-muted-foreground hover:text-red-500 transition-colors"
                  @click="deleteAccount(acc)"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="14"
                    height="14"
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
</template>

<script setup lang="ts">
const props = defineProps<{
  isOpen: boolean
}>()

const emit = defineEmits(['close'])

const toast = useToast()
const { confirm } = useConfirm()

interface Account {
  id: string
  name: string
  type: string
  balance: number
  color: string
  currency: string
  icon: string
  isActive?: boolean
}

const accounts = ref<Account[]>([])
const editingId = ref<string | null>(null)
const form = ref({
  name: '',
  type: 'cash',
  currency: 'CNY',
  balance: 0,
  color: '#3b82f6',
  icon: '💵',
  isActive: true
})

const currencies = ['CNY', 'USD', 'EUR', 'JPY', 'HKD']
const icons = ['💵', '💳', '💚', '💙', '💰', '🏦']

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

async function fetchAccounts() {
  const { data } = await useFetch<{ accounts: Account[] }>('/api/finance/accounts')
  if (data.value?.accounts) {
    accounts.value = data.value.accounts
  }
}

watch(
  () => props.isOpen,
  (val) => {
    if (val) {
      fetchAccounts()
      resetForm()
    }
  }
)

function getAccountTypeLabel(type: string) {
  const map: Record<string, string> = {
    cash: '现金',
    bank: '银行卡',
    credit: '信用卡',
    investment: '投资',
    other: '其他'
  }
  return map[type] || type
}

function getCurrencySymbol(currency: string) {
  const map: Record<string, string> = {
    CNY: '¥',
    USD: '$',
    EUR: '€',
    JPY: '¥',
    HKD: 'HK$'
  }
  return map[currency] || '¥'
}

function resetForm() {
  editingId.value = null
  form.value = {
    name: '',
    type: 'cash',
    currency: 'CNY',
    balance: 0,
    color: colors[6],
    icon: icons[0],
    isActive: true
  }
}

function editAccount(acc: Account) {
  editingId.value = acc.id
  form.value = {
    name: acc.name,
    type: acc.type,
    currency: acc.currency || 'CNY',
    balance: acc.balance,
    color: acc.color,
    icon: acc.icon || '💵',
    isActive: acc.isActive ?? true
  }
}

async function saveAccount() {
  if (!form.value.name) return

  try {
    if (editingId.value) {
      await $fetch(`/api/finance/accounts/${editingId.value}`, {
        method: 'PUT',
        body: form.value
      })
    } else {
      await $fetch('/api/finance/accounts', {
        method: 'POST',
        body: form.value
      })
    }
    await fetchAccounts()
    resetForm()
  } catch (e: unknown) {
    const error = e as { data?: { message?: string } }
    toast.error(error.data?.message || 'Failed to save account')
  }
}

async function deleteAccount(acc: Account) {
  const ok = await confirm({
    title: '确定要删除此账户?',
    message: acc.name,
    confirmText: '删除',
    cancelText: '取消',
    variant: 'danger'
  })

  if (!ok) return

  try {
    await $fetch(`/api/finance/accounts/${acc.id}`, {
      method: 'DELETE'
    })
    await fetchAccounts()
  } catch (e: unknown) {
    const error = e as { data?: { message?: string } }
    toast.error(error.data?.message || 'Failed to delete account')
  }
}

function close() {
  emit('close')
}
</script>
