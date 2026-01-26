<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    variant?: 'default' | 'success' | 'warning' | 'error' | 'info'
    size?: 'sm' | 'md'
    removable?: boolean
  }>(),
  {
    variant: 'default',
    size: 'sm',
    removable: false
  }
)

const emit = defineEmits(['remove'])

const classes = computed(() => {
  const base = 'inline-flex items-center rounded-full font-medium'

  const sizes = {
    sm: 'px-2.5 py-0.5 text-xs',
    md: 'px-3 py-1 text-sm'
  }

  const variants = {
    default: 'bg-gray-100 text-gray-800 dark:bg-dark-700 dark:text-gray-300',
    success: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
    warning: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300',
    error: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
    info: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300'
  }

  return [base, sizes[props.size], variants[props.variant]].join(' ')
})
</script>

<template>
  <span :class="classes">
    <slot />
    <button
      v-if="removable"
      type="button"
      class="ml-1.5 inline-flex h-3 w-3 flex-shrink-0 items-center justify-center rounded-full text-current hover:bg-black/10 focus:bg-black/20 focus:outline-none dark:hover:bg-white/20 transition-colors"
      @click="emit('remove')"
    >
      <span class="sr-only">Remove</span>
      <svg class="h-2 w-2" stroke="currentColor" fill="none" viewBox="0 0 8 8">
        <path stroke-linecap="round" stroke-width="1.5" d="M1 1l6 6m0-6L1 7" />
      </svg>
    </button>
  </span>
</template>
