<template>
  <div
    class="flex items-center gap-1 p-2 border-b border-border bg-muted/30 overflow-x-auto no-scrollbar"
  >
    <button
      v-for="tool in tools"
      :key="tool.label"
      class="p-1.5 text-muted-foreground hover:text-primary hover:bg-muted rounded-md transition-colors"
      :title="tool.label"
      @click="$emit('action', tool)"
    >
      <component :is="tool.icon" class="w-4 h-4" />
    </button>
  </div>
</template>

<script setup lang="ts">
// Icons can be SVGs inline or imported. I'll use inline SVGs for simplicity and performance.
import { h } from 'vue'

const IconBold = h(
  'svg',
  {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: '2',
    class: 'w-4 h-4'
  },
  [
    h('path', { d: 'M6 4h8a4 4 0 0 1 4 4 4 4 0 0 1-4 4H6z' }),
    h('path', { d: 'M6 12h9a4 4 0 0 1 4 4 4 4 0 0 1-4 4H6z' })
  ]
)

const IconItalic = h(
  'svg',
  {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: '2',
    class: 'w-4 h-4'
  },
  [
    h('line', { x1: '19', y1: '4', x2: '10', y2: '4' }),
    h('line', { x1: '14', y1: '20', x2: '5', y2: '20' }),
    h('line', { x1: '15', y1: '4', x2: '9', y2: '20' })
  ]
)

const IconH1 = h(
  'svg',
  {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: '2',
    class: 'w-4 h-4'
  },
  [
    h('path', { d: 'M4 12h8' }),
    h('path', { d: 'M4 18V6' }),
    h('path', { d: 'M12 18V6' }),
    h('path', { d: 'm17 12 3-2v8' })
  ]
)

const IconH2 = h(
  'svg',
  {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: '2',
    class: 'w-4 h-4'
  },
  [
    h('path', { d: 'M4 12h8' }),
    h('path', { d: 'M4 18V6' }),
    h('path', { d: 'M12 18V6' }),
    h('path', { d: 'M21 18h-4c0-4 4-3 4-6 0-1.5-2-2.5-4-1' })
  ]
)

const IconH3 = h(
  'svg',
  {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: '2',
    class: 'w-4 h-4'
  },
  [
    h('path', { d: 'M4 12h8' }),
    h('path', { d: 'M4 18V6' }),
    h('path', { d: 'M12 18V6' }),
    h('path', { d: 'M17.5 10.5c1.7-1 3.5 0 3.5 1.5a2 2 0 0 1-2 2' }),
    h('path', { d: 'M17 17.5c2 1.5 4 .3 4-1.5a2 2 0 0 0-2-2' })
  ]
)

const IconList = h(
  'svg',
  {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: '2',
    class: 'w-4 h-4'
  },
  [
    h('line', { x1: '8', y1: '6', x2: '21', y2: '6' }),
    h('line', { x1: '8', y1: '12', x2: '21', y2: '12' }),
    h('line', { x1: '8', y1: '18', x2: '21', y2: '18' }),
    h('line', { x1: '3', y1: '6', x2: '3.01', y2: '6' }),
    h('line', { x1: '3', y1: '12', x2: '3.01', y2: '12' }),
    h('line', { x1: '3', y1: '18', x2: '3.01', y2: '18' })
  ]
)

const IconListOrdered = h(
  'svg',
  {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: '2',
    class: 'w-4 h-4'
  },
  [
    h('line', { x1: '10', y1: '6', x2: '21', y2: '6' }),
    h('line', { x1: '10', y1: '12', x2: '21', y2: '12' }),
    h('line', { x1: '10', y1: '18', x2: '21', y2: '18' }),
    h('path', { d: 'M4 6h1v4' }),
    h('path', { d: 'M4 10h2' }),
    h('path', { d: 'M6 18H4c0-1 2-2 2-3s-1-1.5-2-1' })
  ]
)

const IconLink = h(
  'svg',
  {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: '2',
    class: 'w-4 h-4'
  },
  [
    h('path', { d: 'M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71' }),
    h('path', { d: 'M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71' })
  ]
)

const IconCode = h(
  'svg',
  {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: '2',
    class: 'w-4 h-4'
  },
  [h('polyline', { points: '16 18 22 12 16 6' }), h('polyline', { points: '8 6 2 12 8 18' })]
)

const IconQuote = h(
  'svg',
  {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: '2',
    class: 'w-4 h-4'
  },
  [
    h('path', {
      d: 'M3 21c3 0 7-1 7-8V5c0-1.25-.756-2.017-2-2H4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V20c0 1 0 1 1 1z'
    }),
    h('path', {
      d: 'M15 21c3 0 7-1 7-8V5c0-1.25-.757-2.017-2-2h-4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V20c0 1 0 1 1 1z'
    })
  ]
)

export interface ToolbarAction {
  name: string
  label: string
  icon: any
  prefix?: string
  suffix?: string
  blockPrefix?: string
}

const tools: ToolbarAction[] = [
  { name: 'bold', label: 'Bold', icon: IconBold, prefix: '**', suffix: '**' },
  { name: 'italic', label: 'Italic', icon: IconItalic, prefix: '*', suffix: '*' },
  { name: 'h1', label: 'Heading 1', icon: IconH1, blockPrefix: '# ' },
  { name: 'h2', label: 'Heading 2', icon: IconH2, blockPrefix: '## ' },
  { name: 'h3', label: 'Heading 3', icon: IconH3, blockPrefix: '### ' },
  { name: 'list', label: 'Unordered List', icon: IconList, blockPrefix: '- ' },
  { name: 'ordered-list', label: 'Ordered List', icon: IconListOrdered, blockPrefix: '1. ' },
  { name: 'link', label: 'Link', icon: IconLink, prefix: '[', suffix: '](url)' },
  { name: 'code', label: 'Inline Code', icon: IconCode, prefix: '`', suffix: '`' },
  { name: 'code-block', label: 'Code Block', icon: IconCode, prefix: '```\n', suffix: '\n```' },
  { name: 'quote', label: 'Quote', icon: IconQuote, blockPrefix: '> ' }
]
</script>

<style scoped>
.no-scrollbar::-webkit-scrollbar {
  display: none;
}
.no-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
</style>
