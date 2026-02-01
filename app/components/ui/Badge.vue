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
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-0.5 text-sm'
  }

  const variants = {
    default:
      'bg-gray-100 text-gray-700 dark:bg-gray-800/80 dark:text-gray-300 ring-1 ring-inset ring-gray-500/10 dark:ring-gray-400/20',
    success:
      'bg-green-50 text-green-700 dark:bg-green-500/10 dark:text-green-400 ring-1 ring-inset ring-green-600/20 dark:ring-green-400/20',
    warning:
      'bg-yellow-50 text-yellow-700 dark:bg-yellow-500/10 dark:text-yellow-400 ring-1 ring-inset ring-yellow-600/20 dark:ring-yellow-400/20',
    error:
      'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400 ring-1 ring-inset ring-red-600/10 dark:ring-red-400/20',
    info: 'bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400 ring-1 ring-inset ring-blue-700/10 dark:ring-blue-400/20'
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
