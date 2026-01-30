import { ref, computed } from 'vue'

export interface Transaction {
  id: string
  type: 'income' | 'expense'
  amount: number
  category: string
  account: string
  description?: string
  tags: string[]
  date: string
  isTemplate: boolean
  templateName?: string
  createdAt: string
  updatedAt: string
  ownerName?: string
  ownerId?: string
}

export interface Account {
  id: string
  name: string
  type: string
  balance: number
  currency: string
  color: string
  icon?: string
  isActive: boolean
  createdAt: string
  updatedAt: string
  ownerName?: string
  ownerId?: string
}

export interface FinanceCategory {
  id: string
  name: string
  type: 'income' | 'expense'
  color: string
  icon?: string
  createdAt: string
  updatedAt: string
  ownerName?: string
  ownerId?: string
}

export interface FinanceStats {
  monthly: {
    income: number
    expense: number
    balance: number
  }
  trend: Array<{
    month: string
    income: number
    expense: number
  }>
  categories: {
    income: Array<{ name: string; amount: number }>
    expense: Array<{ name: string; amount: number }>
  }
}

export interface TransactionsParams {
  startDate?: string
  endDate?: string
  type?: 'income' | 'expense'
  category?: string
  account?: string
  limit?: number
  teamMode?: boolean
}

export function useFinance() {
  // Helper to avoid TS2321 excessive stack depth on typed routes
  // Force cast to break literal type inference that causes recursion
  const apiFetch = <T>(url: string, opts?: any) =>
    opts !== undefined ? $fetch<T>(url as any, opts) : $fetch<T>(url as any)

  const transactions = ref<Transaction[]>([])
  const accounts = ref<Account[]>([])
  const categories = ref<FinanceCategory[]>([])
  const stats = ref<FinanceStats | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)

  const fetchTransactions = async (params?: TransactionsParams) => {
    loading.value = true
    error.value = null
    try {
      const query = new URLSearchParams()
      if (params?.teamMode) query.set('teamMode', 'true')
      if (params?.startDate) query.set('startDate', params.startDate)
      if (params?.endDate) query.set('endDate', params.endDate)
      if (params?.type) query.set('type', params.type)
      if (params?.category) query.set('category', params.category)
      if (params?.account) query.set('account', params.account)
      if (params?.limit) query.set('limit', params.limit.toString())

      const data = await apiFetch<{
        transactions: Transaction[]
      }>(`/api/finance/transactions?${query}`)
      transactions.value = data.transactions
      return data
    } catch (e: any) {
      error.value = e.message || '获取交易记录失败'
      throw e
    } finally {
      loading.value = false
    }
  }

  const createTransaction = async (data: {
    type: 'income' | 'expense'
    amount: number
    category: string
    account: string
    description?: string
    date: string
  }) => {
    try {
      await apiFetch('/api/finance/transactions', {
        method: 'POST',
        body: data
      })
    } catch (e: any) {
      error.value = e.message || '创建交易失败'
      throw e
    }
  }

  const updateTransaction = async (id: string, data: Partial<Transaction>) => {
    try {
      await apiFetch(`/api/finance/transactions/${id}`, {
        method: 'PUT',
        body: data
      })

      // Update local transaction
      const index = transactions.value.findIndex((t) => t.id === id)
      if (index !== -1) {
        transactions.value[index] = { ...transactions.value[index], ...data } as Transaction
      }
    } catch (e: any) {
      error.value = e.message || '更新交易失败'
      throw e
    }
  }

  const deleteTransaction = async (id: string) => {
    try {
      await apiFetch(`/api/finance/transactions/${id}`, { method: 'DELETE' })

      // Remove from local state
      transactions.value = transactions.value.filter((t) => t.id !== id)
    } catch (e: any) {
      error.value = e.message || '删除交易失败'
      throw e
    }
  }

  const fetchAccounts = async (params?: { teamMode?: boolean }) => {
    try {
      const query = new URLSearchParams()
      if (params?.teamMode) query.set('teamMode', 'true')
      const data = await apiFetch<{ accounts: Account[] }>(`/api/finance/accounts?${query}`)
      accounts.value = data.accounts
      return data
    } catch (e: any) {
      error.value = e.message || '获取账户失败'
      throw e
    }
  }

  const createAccount = async (data: { name: string; type: string; balance: number }) => {
    try {
      await apiFetch('/api/finance/accounts', {
        method: 'POST',
        body: data
      })
    } catch (e: any) {
      error.value = e.message || '创建账户失败'
      throw e
    }
  }

  const updateAccount = async (id: string, data: Partial<Account>) => {
    try {
      await apiFetch(`/api/finance/accounts/${id}`, {
        method: 'PUT',
        body: data
      })

      // Update local account
      const index = accounts.value.findIndex((a) => a.id === id)
      if (index !== -1) {
        accounts.value[index] = { ...accounts.value[index], ...data } as Account
      }
    } catch (e: any) {
      error.value = e.message || '更新账户失败'
      throw e
    }
  }

  const deleteAccount = async (id: string) => {
    try {
      await apiFetch(`/api/finance/accounts/${id}`, { method: 'DELETE' })

      // Remove from local state
      accounts.value = accounts.value.filter((a) => a.id !== id)
    } catch (e: any) {
      error.value = e.message || '删除账户失败'
      throw e
    }
  }

  const fetchCategories = async (params?: { teamMode?: boolean }) => {
    try {
      const query = new URLSearchParams()
      if (params?.teamMode) query.set('teamMode', 'true')
      const data = await apiFetch<{ categories: FinanceCategory[] }>(
        `/api/finance/categories?${query}`
      )
      categories.value = data.categories
      return data
    } catch (e: any) {
      error.value = e.message || '获取分类失败'
      throw e
    }
  }

  const fetchStats = async (params: { year: number; month: number; teamMode?: boolean }) => {
    try {
      const query = new URLSearchParams()
      query.set('year', params.year.toString())
      query.set('month', params.month.toString())
      if (params.teamMode) query.set('teamMode', 'true')

      const data = await apiFetch<FinanceStats>(`/api/finance/stats?${query}`)
      stats.value = data
      return data
    } catch (e: any) {
      error.value = e.message || '获取统计失败'
      throw e
    }
  }

  const incomeCategories = computed(() => categories.value.filter((c) => c.type === 'income'))

  const expenseCategories = computed(() => categories.value.filter((c) => c.type === 'expense'))

  return {
    transactions,
    accounts,
    categories,
    stats,
    loading,
    error,
    fetchTransactions,
    createTransaction,
    updateTransaction,
    deleteTransaction,
    fetchAccounts,
    createAccount,
    updateAccount,
    deleteAccount,
    fetchCategories,
    fetchStats,
    incomeCategories,
    expenseCategories
  }
}
