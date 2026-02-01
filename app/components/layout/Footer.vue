<template>
  <footer
    class="mt-auto py-8 px-6 border-t border-border bg-card/30 backdrop-blur-sm text-muted-foreground transition-all duration-300"
  >
    <div class="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
      <div
        class="flex flex-col md:flex-row items-center gap-2 md:gap-4 text-sm font-medium tracking-tight"
      >
        <span class="text-foreground/80">© 2026 多功能记事平台</span>
        <div class="hidden md:block w-1 h-1 rounded-full bg-border"></div>
        <span class="opacity-70">让记录成为一种享受</span>
      </div>

      <div class="flex items-center gap-6">
        <div class="flex items-center gap-2 group cursor-default">
          <div
            class="w-2 h-2 rounded-full bg-primary/40 group-hover:bg-primary transition-colors"
          ></div>
          <div
            class="flex items-center px-2.5 py-1 bg-muted/50 border border-border/50 rounded-full text-[10px] uppercase tracking-widest font-bold"
          >
            <span class="mr-1.5 opacity-50">System</span>
            <span class="text-primary">v{{ version }}</span>
          </div>
        </div>
      </div>
    </div>
  </footer>
</template>

<script setup lang="ts">
// 从 package.json 获取版本号，如果没有则默认为 1.0.0
const version = '1.0.0'
</script>
