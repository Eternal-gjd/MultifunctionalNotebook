<template>
  <div
    class="fixed top-4 right-4 z-[9999] flex flex-col gap-3 w-full max-w-[400px] pointer-events-none p-4 sm:p-0"
  >
    <TransitionGroup
      enter-active-class="transition duration-300 ease-out"
      enter-from-class="transform translate-x-full opacity-0"
      enter-to-class="transform translate-x-0 opacity-100"
      leave-active-class="transition duration-200 ease-in"
      leave-from-class="transform translate-x-0 opacity-100"
      leave-to-class="transform translate-x-full opacity-0"
      move-class="transition duration-300 ease-in-out"
    >
      <div
        v-for="toast in toasts"
        :key="toast.id"
        class="pointer-events-auto relative flex items-center justify-between overflow-hidden rounded-xl shadow-lg ring-1 ring-black/5 dark:ring-white/10 backdrop-blur-md pr-10 min-h-[60px]"
        :class="[
          toast.type === 'success'
            ? 'bg-green-600 dark:bg-green-700 text-white'
            : toast.type === 'error'
              ? 'bg-red-600 dark:bg-red-700 text-white'
              : toast.type === 'warning'
                ? 'bg-amber-500 dark:bg-amber-600 text-white'
                : 'bg-primary dark:bg-primary text-white'
        ]"
      >
        <!-- Icon & Message -->
        <div class="flex items-center gap-3 p-4 w-full">
          <!-- Success Icon -->
          <svg
            v-if="toast.type === 'success'"
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            class="shrink-0"
          >
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
            <polyline points="22 4 12 14.01 9 11.01"></polyline>
          </svg>

          <!-- Error Icon -->
          <svg
            v-if="toast.type === 'error'"
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            class="shrink-0"
          >
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="15" y1="9" x2="9" y2="15"></line>
            <line x1="9" y1="9" x2="15" y2="15"></line>
          </svg>

          <!-- Warning Icon -->
          <svg
            v-if="toast.type === 'warning'"
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            class="shrink-0"
          >
            <path
              d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"
            ></path>
            <line x1="12" y1="9" x2="12" y2="13"></line>
            <line x1="12" y1="17" x2="12.01" y2="17"></line>
          </svg>

          <!-- Info Icon -->
          <svg
            v-if="toast.type === 'info'"
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            class="shrink-0"
          >
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="12" y1="16" x2="12" y2="12"></line>
            <line x1="12" y1="8" x2="12.01" y2="8"></line>
          </svg>

          <p class="text-sm font-medium leading-tight break-words">{{ toast.message }}</p>
        </div>

        <!-- Close Button -->
        <button
          class="absolute top-2 right-2 p-1 rounded-full opacity-70 hover:opacity-100 hover:bg-black/10 transition-colors"
          aria-label="Close"
          @click="remove(toast.id)"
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
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>

        <!-- Progress Bar (Optional Visual Flair - simplified as bottom border) -->
        <!-- <div class="absolute bottom-0 left-0 h-1 bg-white/30 animate-shrink" :style="{ animationDuration: `${toast.duration}ms` }"></div> -->
      </div>
    </TransitionGroup>
  </div>
</template>

<script setup lang="ts">
const { toasts, remove } = useToast()
</script>

<style scoped>
/* Optional: if we wanted the progress bar */
@keyframes shrink {
  from {
    width: 100%;
  }
  to {
    width: 0%;
  }
}
.animate-shrink {
  animation-name: shrink;
  animation-timing-function: linear;
  animation-fill-mode: forwards;
}
</style>
