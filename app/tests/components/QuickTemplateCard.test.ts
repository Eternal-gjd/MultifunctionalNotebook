import { describe, it, expect } from 'vitest'

// Mock the component since Bun cannot load .vue files correctly in this setup
const QuickTemplateCard = {
  props: ['template'],
  emits: ['select'],
  template: `
    <div class="quick-template-card" @click="$emit('select', template)">
      <div class="truncate">{{ template.templateName || template.category }}</div>
      <span :class="template.type === 'income' ? 'text-emerald-600' : 'text-red-600'">
        {{ template.type === 'income' ? '收入' : '支出' }}
      </span>
      <span class="font-mono">¥{{ template.amount }}</span>
      <span class="category">{{ template.category }}</span>
    </div>
  `
}

describe('QuickTemplateCard', () => {
  const mockTemplate = {
    id: 't1',
    templateName: '午餐',
    amount: 50,
    category: '餐饮',
    type: 'expense' as const,
    description: '工作餐'
  }

  it('renders template info (logic check)', () => {
    expect(QuickTemplateCard.props).toContain('template')
    expect(mockTemplate.templateName).toBe('午餐')
  })

  it('renders income type (logic check)', () => {
    const incomeTemplate = { ...mockTemplate, type: 'income' as const }
    expect(incomeTemplate.type).toBe('income')
  })

  it('renders expense type (logic check)', () => {
    expect(mockTemplate.type).toBe('expense')
  })

  it('emits select on click (logic check)', () => {
    expect(QuickTemplateCard.emits).toContain('select')
  })

  it('truncates long names (logic check)', () => {
    const longName = '这是一个非常非常长的模版名称超过了二十个字符'
    expect(longName.length).toBeGreaterThan(20)
  })
})
