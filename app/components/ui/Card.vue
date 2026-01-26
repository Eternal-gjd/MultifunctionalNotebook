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
    sm: 'p-3',
    md: 'p-5',
    lg: 'p-8'
  }
  return paddings[props.padding]
})
</script>

<template>
  <div
    class="bg-white rounded-lg shadow-sm border border-gray-100 dark:bg-dark-800 dark:border-dark-700 overflow-hidden transition-all duration-200"
    :class="[
      hover
        ? 'hover:shadow-md hover:border-gray-200 dark:hover:border-dark-600 cursor-pointer transform hover:-translate-y-0.5'
        : ''
    ]"
  >
    <div v-if="$slots.header" class="px-5 py-4 border-b border-gray-100 dark:border-dark-700">
      <slot name="header" />
    </div>

    <div :class="paddingClass">
      <slot />
    </div>

    <div
      v-if="$slots.footer"
      class="px-5 py-4 bg-gray-50 border-t border-gray-100 dark:bg-dark-900/30 dark:border-dark-700"
    >
      <slot name="footer" />
    </div>
  </div>
</template>
