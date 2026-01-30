<template>
  <div
    class="group rounded-lg border bg-card hover:bg-muted/50 transition-all duration-200 cursor-pointer p-3 flex items-center justify-between"
    @click="$emit('select', template)"
  >
    <div class="min-w-0 flex-1">
      <div class="font-medium truncate text-sm flex items-center gap-2">
        {{ template.templateName || template.category }}
      </div>
      <div class="text-xs text-muted-foreground flex flex-wrap gap-2 mt-1">
        <span
          :class="template.type === 'income' ? 'text-emerald-600' : 'text-red-600'"
          class="font-medium bg-muted/50 px-1.5 rounded"
        >
          {{ template.type === 'income' ? '收入' : '支出' }}
        </span>
        <span class="font-mono">¥{{ template.amount }}</span>
        <span class="bg-muted/50 px-1.5 rounded">{{ template.category }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
interface Template {
  id: string
  templateName: string
  amount: number
  category: string
  type: 'income' | 'expense'
  description?: string
}

defineProps<{
  template: Template
}>()

defineEmits<{
  select: [template: Template]
}>()
</script>
