import { defineConfig } from 'vitest/config'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath } from 'node:url'

export default defineConfig({
  plugins: [vue()],
  test: {
    globals: true,
    environment: 'happy-dom',
    include: ['tests/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      include: [
        'utils/**/*.ts',
        'composables/**/*.ts',
        'server/utils/**/*.ts',
        // Limit coverage to the main modules we actively test.
        'server/api/{notes,todos,bookmarks,snippets,finance,passwords,admin}/**/*.ts'
      ]
    }
  },
  resolve: {
    alias: {
      // Use fileURLToPath to avoid percent-encoded paths on non-ASCII directories.
      '~': fileURLToPath(new URL('./', import.meta.url)),
      '@': fileURLToPath(new URL('./', import.meta.url)),
      // Nuxt provides '#auth' at runtime; stub it for unit tests.
      '#auth': fileURLToPath(new URL('./tests/utils/authStub.ts', import.meta.url))
    }
  }
})
