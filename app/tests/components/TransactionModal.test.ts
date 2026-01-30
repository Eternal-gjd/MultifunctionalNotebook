import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import TransactionModal from '../../components/finance/TransactionModal.vue'
import QuickTemplateCard from '../../components/finance/QuickTemplateCard.vue'

// Mock Nuxt composables
const mockUseFetch = vi.fn()
const mockFetch = vi.fn()
const mockUseToast = vi.fn(() => ({
  error: vi.fn(),
  success: vi.fn()
}))

vi.stubGlobal('useFetch', mockUseFetch)
vi.stubGlobal('$fetch', mockFetch)
vi.stubGlobal('useToast', mockUseToast)

// Mock QuickTemplateCard component to avoid rendering issues and make selection easier
const MockQuickTemplateCard = {
  name: 'QuickTemplateCard',
  props: ['template'],
  template:
    '<div class="quick-template-card" @click="$emit(\'select\', template)">{{ template.templateName }}</div>',
  emits: ['select']
}

describe('TransactionModal', () => {
  beforeEach(() => {
    vi.clearAllMocks()

    // Default mocks
    mockUseFetch.mockResolvedValue({
      data: {
        value: {
          categories: [{ id: 'c1', name: 'Food', type: 'expense', color: '#000' }],
          accounts: [{ id: 'a1', name: 'Cash', balance: 100 }]
        }
      }
    })

    // Mock templates response
    mockFetch.mockImplementation((url, options) => {
      if (url === '/api/finance/transactions') {
        // Check if it's a template request (either via query params or just return for all GETs in this test context)
        if (options?.query?.isTemplate === 'true') {
          return Promise.resolve({
            transactions: [
              {
                id: 't1',
                templateName: 'Lunch',
                amount: 20,
                category: 'Food',
                type: 'expense',
                account: 'Cash',
                useCount: 5
              }
            ]
          })
        }
        return Promise.resolve({ transactions: [] })
      }
      return Promise.resolve({})
    })
  })

  it('shows template panel in new mode (desktop)', async () => {
    const wrapper = mount(TransactionModal, {
      props: { isOpen: true, initialData: null },
      global: {
        stubs: {
          QuickTemplateCard: MockQuickTemplateCard
        }
      }
    })

    await wrapper.vm.$nextTick()

    // Check for the template panel container
    // We expect a div with class "w-48" or similar that contains the templates
    // Since we haven't implemented it yet, we'll look for the specific structure we plan to add
    // For TDD, we can look for a test-id or specific class we intend to add
    // Let's assume we'll add data-testid="template-panel"

    // Note: Since the code isn't there yet, this test will fail, which is what we want.
    // However, to make it fail meaningfully, we should assert on something specific.

    const panel = wrapper.find('[data-testid="template-panel"]')
    // It should exist in new mode (we'll implement it to be hidden on mobile via CSS, but present in DOM)
    // But wait, v-if="!isEdit" is the requirement.

    // Since we haven't implemented it, this find will return nothing.
    // We expect it to be present.
    expect(panel.exists()).toBe(true)
  })

  it('hides template panel in edit mode', async () => {
    const wrapper = mount(TransactionModal, {
      props: {
        isOpen: true,
        initialData: { id: 'tx1', amount: 100, category: 'Food' }
      },
      global: {
        stubs: {
          QuickTemplateCard: MockQuickTemplateCard
        }
      }
    })

    await wrapper.vm.$nextTick()

    const panel = wrapper.find('[data-testid="template-panel"]')
    expect(panel.exists()).toBe(false)
  })

  it('populates form when template is selected', async () => {
    const wrapper = mount(TransactionModal, {
      props: { isOpen: false, initialData: null },
      global: {
        stubs: {
          QuickTemplateCard: MockQuickTemplateCard
        }
      }
    })

    await wrapper.setProps({ isOpen: true })

    await wrapper.vm.$nextTick()
    // Wait for templates to load
    await new Promise((resolve) => setTimeout(resolve, 0))
    await wrapper.vm.$nextTick()

    const card = wrapper.find('.quick-template-card')
    expect(card.exists()).toBe(true)

    await card.trigger('click')

    // Check if form data is updated
    // We need to access the component's internal state or check input values
    const amountInput = wrapper.find('input[type="number"]')
    expect((amountInput.element as HTMLInputElement).value).toBe('20')

    // Verify use-count API call
    expect(mockFetch).toHaveBeenCalledWith(
      expect.stringContaining('/api/finance/transactions/t1/use-count'),
      expect.objectContaining({ method: 'PUT' })
    )
  })

  it('shows empty state when no templates available', async () => {
    // Mock empty templates
    mockFetch.mockImplementation((url) => {
      if (url === '/api/finance/transactions') {
        return Promise.resolve({ transactions: [] })
      }
      return Promise.resolve({})
    })

    const wrapper = mount(TransactionModal, {
      props: { isOpen: true, initialData: null }
    })

    await wrapper.vm.$nextTick()
    await new Promise((resolve) => setTimeout(resolve, 0))
    await wrapper.vm.$nextTick()

    const emptyState = wrapper.find('[data-testid="empty-templates"]')
    expect(emptyState.exists()).toBe(true)
    expect(emptyState.text()).toContain('暂无常用模板')
  })
})
