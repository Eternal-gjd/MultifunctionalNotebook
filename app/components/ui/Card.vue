<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    padding?: 'none' | 'sm' | 'md' | 'lg'
    hover?: boolean
  }>(),
  {
    padding: 'md',
    hover: false
  }
)

const paddingClass = computed(() => {
  const paddings = {
    none: 'p-0',
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8'
  }
  return paddings[props.padding]
})
</script>

<template>
  <div
    class="bg-card rounded-xl shadow-sm border border-border overflow-hidden transition-all duration-300 dark:shadow-none dark:bg-gray-800/50 dark:border-gray-700/50"
    :class="[hover ? 'hover:shadow-md cursor-pointer transform hover:-translate-y-1' : '']"
  >
    <div v-if="$slots.header" class="px-6 py-4 border-b border-border">
      <slot name="header" />
    </div>

    <div :class="paddingClass">
      <slot />
    </div>

    <div v-if="$slots.footer" class="px-6 py-4 bg-muted/50 border-t border-border">
      <slot name="footer" />
    </div>
  </div>
</template>
