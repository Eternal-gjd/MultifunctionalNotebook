<template>
  <div
    class="flex flex-wrap items-center gap-1 p-2 border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-20"
  >
    <!-- Text Style Group -->
    <div class="flex items-center gap-0.5 sm:gap-1">
      <button
        v-for="item in textStyleTools"
        :key="item.type"
        type="button"
        class="p-1.5 sm:p-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        :title="item.label"
        @click="$emit('action', item.action)"
      >
        <component :is="item.icon" class="w-4 h-4" />
        <span class="sr-only">{{ item.label }}</span>
      </button>
    </div>

    <div class="w-px h-4 bg-border mx-1 hidden sm:block"></div>

    <!-- Headings Group -->
    <div class="flex items-center gap-0.5 sm:gap-1">
      <button
        v-for="item in headingTools"
        :key="item.type"
        type="button"
        class="px-2 py-1 rounded-md text-xs sm:text-sm font-semibold text-muted-foreground hover:text-foreground hover:bg-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        :title="item.label"
        @click="$emit('action', item.action)"
      >
        {{ item.text }}
      </button>
    </div>

    <div class="w-px h-4 bg-border mx-1 hidden sm:block"></div>

    <!-- Block Style Group -->
    <div class="flex items-center gap-0.5 sm:gap-1">
      <button
        v-for="item in blockTools"
        :key="item.type"
        type="button"
        class="p-1.5 sm:p-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        :title="item.label"
        @click="$emit('action', item.action)"
      >
        <component :is="item.icon" class="w-4 h-4" />
        <span class="sr-only">{{ item.label }}</span>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { h, type Component } from 'vue'

export interface ToolbarAction {
  type: string
  value?: string
  prefix?: string
  suffix?: string
  blockPrefix?: string
}

defineEmits<{
  (e: 'action', action: ToolbarAction): void
}>()

// Icons using render functions for performance
const BoldIcon: Component = {
  render: () =>
    h(
      'svg',
      {
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: '2',
        strokeLinecap: 'round',
        strokeLinejoin: 'round'
      },
      [
        h('path', { d: 'M14 12a4 4 0 0 0 0-8H6v8' }),
        h('path', { d: 'M15 20a4 4 0 0 0 0-8H6v8Z' }),
        h('line', { x1: '6', y1: '20', x2: '6', y2: '4' })
      ]
    )
}

const ItalicIcon: Component = {
  render: () =>
    h(
      'svg',
      {
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: '2',
        strokeLinecap: 'round',
        strokeLinejoin: 'round'
      },
      [
        h('line', { x1: '19', y1: '4', x2: '10', y2: '4' }),
        h('line', { x1: '14', y1: '20', x2: '5', y2: '20' }),
        h('line', { x1: '15', y1: '4', x2: '9', y2: '20' })
      ]
    )
}

const ListIcon: Component = {
  render: () =>
    h(
      'svg',
      {
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: '2',
        strokeLinecap: 'round',
        strokeLinejoin: 'round'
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
}

const ListOrderedIcon: Component = {
  render: () =>
    h(
      'svg',
      {
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: '2',
        strokeLinecap: 'round',
        strokeLinejoin: 'round'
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
}

const LinkIcon: Component = {
  render: () =>
    h(
      'svg',
      {
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: '2',
        strokeLinecap: 'round',
        strokeLinejoin: 'round'
      },
      [
        h('path', { d: 'M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71' }),
        h('path', { d: 'M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71' })
      ]
    )
}

const CodeIcon: Component = {
  render: () =>
    h(
      'svg',
      {
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: '2',
        strokeLinecap: 'round',
        strokeLinejoin: 'round'
      },
      [h('polyline', { points: '16 18 22 12 16 6' }), h('polyline', { points: '8 6 2 12 8 18' })]
    )
}

const QuoteIcon: Component = {
  render: () =>
    h(
      'svg',
      {
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: '2',
        strokeLinecap: 'round',
        strokeLinejoin: 'round'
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
}

const TerminalIcon: Component = {
  render: () =>
    h(
      'svg',
      {
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: '2',
        strokeLinecap: 'round',
        strokeLinejoin: 'round'
      },
      [
        h('polyline', { points: '4 17 10 11 4 5' }),
        h('line', { x1: '12', y1: '19', x2: '20', y2: '19' })
      ]
    )
}

// Tool Configurations
const textStyleTools = [
  {
    type: 'bold',
    label: '粗体 (Bold)',
    icon: BoldIcon,
    action: { type: 'bold', prefix: '**', suffix: '**' }
  },
  {
    type: 'italic',
    label: '斜体 (Italic)',
    icon: ItalicIcon,
    action: { type: 'italic', prefix: '*', suffix: '*' }
  },
  {
    type: 'link',
    label: '链接 (Link)',
    icon: LinkIcon,
    action: { type: 'link', prefix: '[', suffix: '](url)' }
  },
  {
    type: 'code',
    label: '行内代码 (Inline Code)',
    icon: CodeIcon,
    action: { type: 'code', prefix: '`', suffix: '`' }
  }
]

const headingTools = [
  {
    type: 'h1',
    label: '一级标题 (H1)',
    text: 'H1',
    action: { type: 'heading', value: '1', blockPrefix: '# ' }
  },
  {
    type: 'h2',
    label: '二级标题 (H2)',
    text: 'H2',
    action: { type: 'heading', value: '2', blockPrefix: '## ' }
  },
  {
    type: 'h3',
    label: '三级标题 (H3)',
    text: 'H3',
    action: { type: 'heading', value: '3', blockPrefix: '### ' }
  }
]

const blockTools = [
  {
    type: 'list-ul',
    label: '无序列表 (Bullet List)',
    icon: ListIcon,
    action: { type: 'list', value: 'unordered', blockPrefix: '- ' }
  },
  {
    type: 'list-ol',
    label: '有序列表 (Ordered List)',
    icon: ListOrderedIcon,
    action: { type: 'list', value: 'ordered', blockPrefix: '1. ' }
  },
  {
    type: 'quote',
    label: '引用 (Quote)',
    icon: QuoteIcon,
    action: { type: 'quote', blockPrefix: '> ' }
  },
  {
    type: 'code-block',
    label: '代码块 (Code Block)',
    icon: TerminalIcon,
    action: { type: 'code-block', prefix: '```\n', suffix: '\n```' }
  }
]
</script>
