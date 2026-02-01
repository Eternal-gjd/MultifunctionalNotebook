<template>
  <div class="space-y-4">
    <div v-if="loading" class="space-y-4">
      <div v-for="i in 5" :key="i" class="h-16 bg-muted/30 rounded-lg animate-pulse"></div>
    </div>

    <div
      v-else-if="transactions.length === 0"
      class="text-center py-12 text-muted-foreground bg-muted/10 rounded-lg border border-dashed"
    >
      暂无交易记录
    </div>

    <div v-else class="space-y-2">
      <div
        v-for="t in transactions"
        :key="t.id"
        class="group flex items-center justify-between p-4 rounded-lg bg-card border hover:border-primary/20 hover:shadow-sm transition-all duration-200"
      >
        <div class="flex items-center gap-4">
          <!-- Icon -->
          <div
            :class="`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${t.type === 'income' ? 'bg-emerald-100 text-emerald-600' : 'bg-red-100 text-red-600'}`"
          >
            <svg
              v-if="t.type === 'income'"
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
              <line x1="12" y1="19" x2="12" y2="5"></line>
              <polyline points="5 12 12 5 19 12"></polyline>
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
              <line x1="12" y1="5" x2="12" y2="19"></line>
              <polyline points="19 12 12 19 5 12"></polyline>
            </svg>
          </div>

          <div class="flex flex-col">
            <div class="flex items-center gap-2">
              <span class="font-medium text-foreground">{{ t.category }}</span>
              <span
                v-if="t.ownerName"
                class="text-xs bg-muted text-muted-foreground px-1.5 py-0.5 rounded"
              >
                {{ t.ownerName }}
              </span>
            </div>
            <span class="text-sm text-muted-foreground line-clamp-1">{{
              t.description || t.account
            }}</span>
            <div v-if="t.tags && t.tags.length > 0" class="flex flex-wrap gap-1 mt-1">
              <span
                v-for="tag in t.tags"
                :key="tag"
                class="text-[10px] bg-primary/10 text-primary px-1.5 py-0.5 rounded-sm"
              >
                #{{ tag }}
              </span>
            </div>
          </div>
        </div>

        <div class="flex items-center gap-6">
          <div class="text-right">
            <div :class="`font-bold ${t.type === 'income' ? 'text-emerald-600' : 'text-red-600'}`">
              {{ t.type === 'income' ? '+' : '-' }} ¥{{ formatAmount(t.amount) }}
            </div>
            <div class="text-xs text-muted-foreground">
              {{ formatDate(t.date) }}
            </div>
          </div>

          <div class="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              class="p-2 rounded-md hover:bg-muted text-muted-foreground hover:text-primary transition-colors"
              title="编辑"
              @click="$emit('edit', t)"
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
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
              </svg>
            </button>
            <button
              class="p-2 rounded-md hover:bg-red-50 text-muted-foreground hover:text-red-600 transition-colors"
              title="删除"
              @click="$emit('delete', t.id)"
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
                <polyline points="3 6 5 6 21 6"></polyline>
                <path
                  d="M19 6v14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"
                ></path>
                <line x1="10" y1="11" x2="10" y2="17"></line>
                <line x1="14" y1="11" x2="14" y2="17"></line>
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  transactions: Array<{
    id: string | number
    type: 'income' | 'expense'
    category: string
    description?: string
    account: string
    tags?: string[]
    amount: number
    date: string
    ownerName?: string
  }>
  loading?: boolean
}>()

defineEmits(['edit', 'delete'])

function formatAmount(amount: number) {
  return amount.toFixed(2)
}

function formatDate(date: string) {
  return new Date(date).toLocaleDateString('zh-CN', {
    month: 'short',
    day: 'numeric'
  })
}
</script>
