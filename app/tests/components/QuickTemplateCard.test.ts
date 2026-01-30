import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import QuickTemplateCard from '../../components/finance/QuickTemplateCard.vue'

describe('QuickTemplateCard', () => {
  const mockTemplate = {
    id: 't1',
    templateName: '午餐',
    amount: 50,
    category: '餐饮',
    type: 'expense' as const,
    description: '工作餐'
  }

  it('renders template info', () => {
    const wrapper = mount(QuickTemplateCard, {
      props: { template: mockTemplate }
    })
    expect(wrapper.text()).toContain('午餐')
    expect(wrapper.text()).toContain('50')
    expect(wrapper.text()).toContain('餐饮')
  })

  it('renders income type with green color', () => {
    const incomeTemplate = { ...mockTemplate, type: 'income' as const }
    const wrapper = mount(QuickTemplateCard, {
      props: { template: incomeTemplate }
    })
    const typeSpan = wrapper.find('.text-emerald-600')
    expect(typeSpan.exists()).toBe(true)
    expect(typeSpan.text()).toBe('收入')
  })

  it('renders expense type with red color', () => {
    const wrapper = mount(QuickTemplateCard, {
      props: { template: mockTemplate }
    })
    const typeSpan = wrapper.find('.text-red-600')
    expect(typeSpan.exists()).toBe(true)
    expect(typeSpan.text()).toBe('支出')
  })

  it('emits select on click', async () => {
    const wrapper = mount(QuickTemplateCard, {
      props: { template: mockTemplate }
    })
    await wrapper.trigger('click')
    expect(wrapper.emitted('select')).toBeTruthy()
    expect(wrapper.emitted('select')?.[0]).toEqual([mockTemplate])
  })

  it('truncates long names', () => {
    const longNameTemplate = {
      ...mockTemplate,
      templateName: '这是一个非常非常长的模版名称超过了二十个字符'
    }
    const wrapper = mount(QuickTemplateCard, {
      props: { template: longNameTemplate }
    })
    const nameDiv = wrapper.find('.truncate')
    expect(nameDiv.exists()).toBe(true)
    expect(nameDiv.text()).toContain('这是一个非常非常长的模版名称超过了二十个字符')
  })
})
