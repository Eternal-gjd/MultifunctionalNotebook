import { Window } from 'happy-dom'
const window = new Window()
Object.assign(globalThis, {
  window,
  document: window.document,
  navigator: window.navigator,
  Node: window.Node,
  Element: window.Element,
  HTMLElement: window.HTMLElement,
  SVGElement: (window as any).SVGElement || window.Element
})

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { useFinance } from '~/composables/useFinance'
import { createMockFetch } from '../utils/testHelpers'

// Mock $fetch
const fetchMock = createMockFetch()
global.$fetch = fetchMock as any

describe('useFinance', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('fetchTransactions builds query and updates state', async () => {
    fetchMock.mockResolvedValueOnce({ transactions: [{ id: '1' }] } as any)
    const { transactions, fetchTransactions } = useFinance()
    await fetchTransactions({ startDate: '2026-01-01', type: 'expense', limit: 10 })
    expect($fetch).toHaveBeenCalledWith(
      '/api/finance/transactions?startDate=2026-01-01&type=expense&limit=10'
    )
    expect(transactions.value).toEqual([{ id: '1' }] as any)
  })

  it('create/update/delete transaction update local state', async () => {
    fetchMock
      .mockResolvedValueOnce({} as any)
      .mockResolvedValueOnce({} as any)
      .mockResolvedValueOnce({} as any)

    const { transactions, createTransaction, updateTransaction, deleteTransaction } = useFinance()
    transactions.value = [{ id: '1', amount: 1 } as any]

    await createTransaction({
      type: 'expense',
      amount: 1,
      category: 'C',
      account: 'A',
      date: '2026-01-01'
    })
    expect($fetch).toHaveBeenCalledWith('/api/finance/transactions', {
      method: 'POST',
      body: expect.anything()
    })

    await updateTransaction('1', { amount: 2 } as any)
    expect(transactions.value[0].amount).toBe(2)

    await deleteTransaction('1')
    expect(transactions.value).toEqual([])
  })

  it('accounts and categories fetch/update computed filters', async () => {
    fetchMock
      .mockResolvedValueOnce({ accounts: [{ id: 'a1' }] } as any)
      .mockResolvedValueOnce({
        categories: [
          { id: 'c1', type: 'income' },
          { id: 'c2', type: 'expense' }
        ]
      } as any)
      .mockResolvedValueOnce({
        monthly: { income: 1, expense: 2, balance: -1 },
        trend: [],
        categories: { income: [], expense: [] }
      } as any)

    const {
      accounts,
      categories,
      incomeCategories,
      expenseCategories,
      stats,
      fetchAccounts,
      fetchCategories,
      fetchStats
    } = useFinance()

    await fetchAccounts()
    await fetchCategories()
    await fetchStats({ year: 2026, month: 1 })

    expect(accounts.value).toEqual([{ id: 'a1' }] as any)
    expect(categories.value).toHaveLength(2)
    expect(incomeCategories.value.map((c) => c.id)).toEqual(['c1'])
    expect(expenseCategories.value.map((c) => c.id)).toEqual(['c2'])
    expect(stats.value?.monthly.balance).toBe(-1)
    expect($fetch).toHaveBeenCalledWith('/api/finance/stats?year=2026&month=1')
  })

  it('covers remaining account helpers and error handling', async () => {
    // createAccount / updateAccount / deleteAccount happy path
    fetchMock
      .mockResolvedValueOnce({} as any)
      .mockResolvedValueOnce({} as any)
      .mockResolvedValueOnce({} as any)

    const { accounts, createAccount, updateAccount, deleteAccount, error } = useFinance()
    accounts.value = [{ id: 'a1', name: 'Old' } as any]

    await createAccount({ name: 'New', type: 'cash', balance: 0 })
    await updateAccount('a1', { name: 'Updated' } as any)
    expect(accounts.value[0].name).toBe('Updated')
    await deleteAccount('a1')
    expect(accounts.value).toEqual([])
    expect(error.value).toBeNull()

    // error branch
    fetchMock.mockRejectedValueOnce(new Error('boom'))
    await expect(createAccount({ name: 'X', type: 'cash', balance: 0 })).rejects.toThrow('boom')
    expect(error.value).toBe('boom')
  })
})
