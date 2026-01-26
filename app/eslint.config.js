// @ts-check
import { createConfigForNuxt } from '@nuxt/eslint-config/flat'
import prettier from 'eslint-plugin-prettier/recommended'

export default createConfigForNuxt({
  features: {
    tooling: true
  }
})
  .append(prettier)
  .append({
    files: ['**/*.ts', '**/*.tsx', '**/*.vue', '**/*.js', '**/*.mjs'],
    rules: {
      'vue/multi-word-component-names': 'off',
      'vue/no-multiple-template-root': 'off',
      '@typescript-eslint/no-explicit-any': 'warn'
    }
  })
  .append({
    ignores: ['node_modules', '.nuxt', '.output', 'dist', 'coverage']
  })
