<template>
  <div
    class="group rounded-lg border bg-card hover:bg-muted/50 transition-all duration-200 cursor-pointer p-3 flex items-center justify-between relative overflow-hidden"
    :class="{ 'animate-click-pulse': isAnimating }"
    :style="glowStyle"
    @click="handleClick"
  >
    <!-- Ripple Effect -->
    <span
      v-if="ripple.show"
      class="absolute rounded-full bg-white/30 animate-ripple"
      :style="{ left: ripple.x + 'px', top: ripple.y + 'px' }"
    />

    <div class="min-w-0 flex-1 relative z-10">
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
import { ref, computed } from 'vue'

interface Template {
  id: string
  templateName: string
  amount: number
  category: string
  type: 'income' | 'expense'
  description?: string
}

const props = defineProps<{
  template: Template
}>()

const emit = defineEmits<{
  select: [template: Template]
}>()

const isAnimating = ref(false)
const ripple = ref({ show: false, x: 0, y: 0 })

const glowStyle = computed(() => {
  const color = props.template.type === 'income' ? '16, 185, 129' : '239, 68, 68'
  return {
    '--glow-color': color
  } as any
})

function handleClick(e: MouseEvent) {
  // Calculate ripple position
  const rect = (e.currentTarget as HTMLElement).getBoundingClientRect()
  ripple.value = {
    show: true,
    x: e.clientX - rect.left,
    y: e.clientY - rect.top
  }

  // Trigger pulse animation
  isAnimating.value = true

  // Reset state
  setTimeout(() => {
    isAnimating.value = false
    ripple.value.show = false
  }, 500)

  emit('select', props.template)
}
</script>

<style scoped>
@keyframes click-pulse {
  0% {
    transform: scale(1);
    box-shadow: 0 0 0 0 rgba(var(--glow-color), 0.7);
  }
  30% {
    transform: scale(0.95);
  }
  60% {
    transform: scale(1.02);
    box-shadow: 0 0 20px 5px rgba(var(--glow-color), 0.5);
  }
  100% {
    transform: scale(1);
    box-shadow: 0 0 0 0 rgba(var(--glow-color), 0);
  }
}

.animate-click-pulse {
  animation: click-pulse 0.4s ease-out;
}

@keyframes ripple {
  0% {
    transform: translate(-50%, -50%) scale(0);
    opacity: 1;
  }
  100% {
    transform: translate(-50%, -50%) scale(4);
    opacity: 0;
  }
}

.animate-ripple {
  animation: ripple 0.6s ease-out forwards;
  width: 100px;
  height: 100px;
  pointer-events: none;
}
</style>
