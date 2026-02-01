<script setup lang="ts">
import { watch, ref, nextTick } from 'vue'
import { useConfirm } from '~/composables/useConfirm'

const { state, resolveConfirm } = useConfirm()

const confirmButtonRef = ref<HTMLElement | null>(null)

// Focus confirm button when dialog opens
watch(
  () => state.value.isOpen,
  (isOpen) => {
    if (isOpen) {
      nextTick(() => {
        confirmButtonRef.value?.focus()
      })
    }
  }
)

// Map variant to button variant
const getButtonVariant = (variant?: 'danger' | 'warning' | 'info'): 'destructive' | 'default' => {
  if (variant === 'danger') return 'destructive'
  return 'default'
}

// Handle modal close (backdrop/ESC)
const handleClose = () => {
  resolveConfirm(false)
}

// Handle confirm
const handleConfirm = () => {
  resolveConfirm(true)
}

// Handle cancel
const handleCancel = () => {
  resolveConfirm(false)
}
</script>

<template>
  <UiModal
    :model-value="state.isOpen"
    :title="state.options?.title"
    size="sm"
    @update:model-value="handleClose"
    @close="handleClose"
  >
    <div class="text-sm text-gray-600 dark:text-gray-300">
      {{ state.options?.message }}
    </div>

    <template #footer>
      <UiButton
        ref="confirmButtonRef"
        :variant="getButtonVariant(state.options?.variant)"
        @click="handleConfirm"
      >
        {{ state.options?.confirmText || 'Confirm' }}
      </UiButton>
      <UiButton variant="ghost" @click="handleCancel">
        {{ state.options?.cancelText || 'Cancel' }}
      </UiButton>
    </template>
  </UiModal>
</template>
