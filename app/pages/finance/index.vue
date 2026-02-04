<template>
  <div class="relative">
    <!-- 侧边栏切换按钮 (团队模式下显示) -->
    <button
      v-if="teamMode && team"
      class="fixed top-1/2 -translate-y-1/2 z-40 bg-primary text-primary-foreground p-2 rounded-r-lg shadow-lg hover:bg-primary/90 transition-all duration-300"
      :style="{ left: memberSidebarOpen ? 'calc(16rem + 14rem)' : '16rem' }"
      @click="memberSidebarOpen = !memberSidebarOpen"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        class="transition-transform"
        :class="{ 'rotate-180': memberSidebarOpen }"
      >
        <polyline points="9 18 15 12 9 6"></polyline>
      </svg>
    </button>

    <!-- 成员过滤侧边栏 -->
    <FinanceMemberSidebar
      v-if="teamMode && team"
      :members="team.members"
      :selected-id="selectedMemberId"
      :is-open="memberSidebarOpen"
      :loading="teamLoading"
      @select="handleMemberSelect"
      @close="memberSidebarOpen = false"
    />

    <!-- 主内容区域 (推挤式布局) -->
    <Transition
      mode="out-in"
      enter-active-class="transition-all duration-500 ease-out"
      enter-from-class="opacity-0 translate-x-4"
      enter-to-class="opacity-100 translate-x-0"
      leave-active-class="transition-all duration-300 ease-in"
      leave-from-class="opacity-100 translate-x-0"
      leave-to-class="opacity-0 -translate-x-4"
    >
    <div
      :key="selectedMemberId || 'all'"
      class="space-y-6 pb-10 transition-all duration-300"
      :class="{ 'ml-56': teamMode && memberSidebarOpen }"
    >
    <!-- Header -->
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <h2 class="text-3xl font-bold tracking-tight">财务管理</h2>
        <p class="text-muted-foreground mt-1">追踪收支，掌握财务状况。</p>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <!-- 月份选择器 -->
        <div class="flex items-center bg-card border rounded-lg p-1">
          <button class="p-1 hover:bg-muted rounded-md transition-colors" @click="changeMonth(-1)">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <polyline points="15 18 9 12 15 6"></polyline>
            </svg>
          </button>
          <button
            :class="`px-3 font-medium min-w-[100px] text-center rounded-md transition-colors ${selectedMonth === null ? 'bg-primary text-primary-foreground' : 'hover:bg-muted'}`"
            @click="selectFullYear"
          >
            {{ currentYear }}年{{ selectedMonth !== null ? selectedMonth + '月' : '全年' }}
          </button>
          <button class="p-1 hover:bg-muted rounded-md transition-colors" @click="changeMonth(1)">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <polyline points="9 18 15 12 9 6"></polyline>
            </svg>
          </button>
        </div>

        <!-- 日期范围选择器 -->
        <div class="flex items-center bg-card border rounded-lg p-1 gap-1">
          <input
            v-model="customStartDate"
            type="date"
            class="bg-transparent text-xs border-none focus:ring-0 p-0 w-20 sm:w-24 text-muted-foreground hover:text-foreground"
            @change="handleDateRangeChange"
          />
          <span class="text-muted-foreground">-</span>
          <input
            v-model="customEndDate"
            type="date"
            class="bg-transparent text-xs border-none focus:ring-0 p-0 w-20 sm:w-24 text-muted-foreground hover:text-foreground"
            @change="handleDateRangeChange"
          />
          <button
            v-if="customStartDate || customEndDate"
            class="ml-1 text-muted-foreground hover:text-foreground"
            title="清除日期筛选"
            @click="clearDateRange"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>

        <div class="flex items-center gap-2">
          <button
            class="btn-outline flex items-center gap-2 px-3 py-2 rounded-lg border hover:bg-muted transition-colors text-sm"
            @click="showCategoryManager = true"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <rect x="3" y="3" width="7" height="7"></rect>
              <rect x="14" y="3" width="7" height="7"></rect>
              <rect x="14" y="14" width="7" height="7"></rect>
              <rect x="3" y="14" width="7" height="7"></rect>
            </svg>
            <span class="hidden sm:inline">分类</span>
          </button>
          <button
            class="btn-outline flex items-center gap-2 px-3 py-2 rounded-lg border hover:bg-muted transition-colors text-sm"
            @click="showAccountManager = true"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <rect x="2" y="5" width="20" height="14" rx="2"></rect>
              <line x1="2" y1="10" x2="22" y2="10"></line>
            </svg>
            <span class="hidden sm:inline">账户</span>
          </button>
        </div>

        <button
          class="btn-outline flex items-center gap-2 px-3 py-2 rounded-lg border hover:bg-muted transition-colors"
          @click="showTemplates = true"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
            <polyline points="14 2 14 8 20 8"></polyline>
            <line x1="16" y1="13" x2="8" y2="13"></line>
            <line x1="16" y1="17" x2="8" y2="17"></line>
            <polyline points="10 9 9 9 8 9"></polyline>
          </svg>
          <span class="hidden sm:inline">模板</span>
        </button>

        <div class="relative group">
          <button
            class="btn-outline flex items-center gap-2 px-3 py-2 rounded-lg border hover:bg-muted transition-colors"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
              <polyline points="7 10 12 15 17 10"></polyline>
              <line x1="12" y1="15" x2="12" y2="3"></line>
            </svg>
            <span class="hidden sm:inline">导出</span>
          </button>
          <div
            class="absolute right-0 top-full mt-2 w-32 bg-popover border rounded-md shadow-lg hidden group-hover:block z-20"
          >
            <button
              class="w-full text-left px-4 py-2 hover:bg-muted text-sm transition-colors"
              @click="exportData('csv')"
            >
              导出 CSV
            </button>
            <button
              class="w-full text-left px-4 py-2 hover:bg-muted text-sm transition-colors"
              @click="exportData('json')"
            >
              导出 JSON
            </button>
          </div>
        </div>

        <button
          class="btn-primary flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors shadow-sm"
          @click="handleAdd"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
          记一笔
        </button>
      </div>
    </div>

    <!-- Summary Cards -->
    <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <div class="card p-6 bg-card rounded-xl border shadow-sm">
        <div class="flex items-center justify-between pb-2">
          <p class="text-sm font-medium text-muted-foreground">{{ incomeLabel }}</p>
          <div class="p-2 rounded-full bg-emerald-100 text-emerald-600">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline>
              <polyline points="17 6 23 6 23 12"></polyline>
            </svg>
          </div>
        </div>
        <div class="text-2xl font-bold text-emerald-600">
          +¥{{ animatedIncome.toFixed(2) }}
        </div>
      </div>
      <div class="card p-6 bg-card rounded-xl border shadow-sm">
        <div class="flex items-center justify-between pb-2">
          <p class="text-sm font-medium text-muted-foreground">{{ expenseLabel }}</p>
          <div class="p-2 rounded-full bg-red-100 text-red-600">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <polyline points="23 18 13.5 8.5 8.5 13.5 1 6"></polyline>
              <polyline points="17 18 23 18 23 12"></polyline>
            </svg>
          </div>
        </div>
        <div class="text-2xl font-bold text-red-600">-¥{{ animatedExpense.toFixed(2) }}</div>
      </div>
      <div class="card p-6 bg-card rounded-xl border shadow-sm">
        <div class="flex items-center justify-between pb-2">
          <p class="text-sm font-medium text-muted-foreground">{{ balanceLabel }}</p>
          <div class="p-2 rounded-full bg-primary/10 text-primary">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <line x1="12" y1="1" x2="12" y2="23"></line>
              <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
            </svg>
          </div>
        </div>
        <div
          :class="`text-2xl font-bold ${stats.monthly.balance >= 0 ? 'text-primary' : 'text-red-600'}`"
        >
          {{ animatedBalance >= 0 ? '+' : '' }}¥{{ animatedBalance.toFixed(2) }}
        </div>
      </div>
    </div>

    <!-- Charts Section -->
    <div class="grid gap-6 lg:grid-cols-7">
      <div class="lg:col-span-4 card bg-card rounded-xl border shadow-sm p-6">
        <div class="flex items-center justify-between mb-4">
          <h3 class="font-semibold text-lg">
            {{ groupByMember && teamMode ? '成员收支趋势' : '年度收支趋势' }}
          </h3>
          <div v-if="teamMode && groupByMember" class="flex items-center bg-muted p-1 rounded-lg">
            <button
              :class="`px-2 py-1 text-xs rounded-md transition-all ${trendDisplayType === 'income' ? 'bg-background shadow text-emerald-600 font-medium' : 'text-muted-foreground hover:text-foreground'}`"
              @click="trendDisplayType = 'income'"
            >
              收入
            </button>
            <button
              :class="`px-2 py-1 text-xs rounded-md transition-all ${trendDisplayType === 'expense' ? 'bg-background shadow text-red-600 font-medium' : 'text-muted-foreground hover:text-foreground'}`"
              @click="trendDisplayType = 'expense'"
            >
              支出
            </button>
            <button
              :class="`px-2 py-1 text-xs rounded-md transition-all ${trendDisplayType === 'balance' ? 'bg-background shadow text-primary font-medium' : 'text-muted-foreground hover:text-foreground'}`"
              @click="trendDisplayType = 'balance'"
            >
              结余
            </button>
          </div>
        </div>
        <FinanceTrendChart
          :data="stats.trend"
          :member-data="stats.memberTrend"
          :group-by-member="groupByMember && teamMode"
          :display-type="trendDisplayType"
        />
      </div>
      <div class="lg:col-span-3 card bg-card rounded-xl border shadow-sm p-6">
        <div class="flex items-center justify-between mb-4">
          <h3 class="font-semibold text-lg">
            {{ groupByMember && teamMode ? '成员' : '' }}{{ categoryChartType === 'income' ? '收入' : '支出' }}{{ groupByMember && teamMode ? '占比' : '分类占比' }}
          </h3>
          <div class="flex items-center bg-muted p-1 rounded-lg">
            <button
              :class="`px-2 py-1 text-xs rounded-md transition-all ${categoryChartType === 'income' ? 'bg-background shadow text-emerald-600 font-medium' : 'text-muted-foreground hover:text-foreground'}`"
              @click="categoryChartType = 'income'"
            >
              收入
            </button>
            <button
              :class="`px-2 py-1 text-xs rounded-md transition-all ${categoryChartType === 'expense' ? 'bg-background shadow text-red-600 font-medium' : 'text-muted-foreground hover:text-foreground'}`"
              @click="categoryChartType = 'expense'"
            >
              支出
            </button>
          </div>
        </div>
        <FinanceCategoryChart
          :data="currentCategoryData"
          :member-data="currentMemberCategoryData"
          :group-by-member="groupByMember && teamMode"
        />
      </div>
    </div>

    <!-- 图表按成员分组切换（仅团队模式下显示） -->
    <div v-if="teamMode" class="flex justify-center -mt-4 mb-2">
      <button
        class="flex items-center gap-2 px-3 py-1.5 rounded-lg border text-sm transition-colors"
        :class="groupByMember ? 'bg-primary text-primary-foreground border-primary' : 'bg-card hover:bg-muted border-border'"
        @click="toggleGroupByMember"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
          <circle cx="9" cy="7" r="4"></circle>
          <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
          <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
        </svg>
        {{ groupByMember ? '按成员统计中' : '按成员统计' }}
      </button>
    </div>

    <!-- Transactions List -->
    <div class="card bg-card rounded-xl border shadow-sm">
      <div class="p-6 border-b flex flex-col md:flex-row justify-between md:items-center gap-4">
        <h3 class="font-semibold text-lg">交易明细</h3>
        <div class="flex flex-col md:flex-row gap-4 items-start md:items-center">
          <div class="relative">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              class="absolute left-2.5 top-2.5 text-muted-foreground"
            >
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            <input
              v-model="searchQuery"
              type="text"
              placeholder="搜索交易..."
              class="pl-9 pr-4 py-1.5 rounded-lg border bg-background text-sm w-full md:w-64 focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>
          <div class="flex items-center bg-muted p-1 rounded-lg">
            <button
              :class="`px-3 py-1.5 text-sm rounded-md transition-all ${filterType === 'all' ? 'bg-background shadow font-medium' : 'text-muted-foreground hover:text-foreground'}`"
              @click="filterType = 'all'"
            >
              全部
            </button>
            <button
              :class="`px-3 py-1.5 text-sm rounded-md transition-all ${filterType === 'income' ? 'bg-background shadow text-emerald-600 font-medium' : 'text-muted-foreground hover:text-foreground'}`"
              @click="filterType = 'income'"
            >
              收入
            </button>
            <button
              :class="`px-3 py-1.5 text-sm rounded-md transition-all ${filterType === 'expense' ? 'bg-background shadow text-red-600 font-medium' : 'text-muted-foreground hover:text-foreground'}`"
              @click="filterType = 'expense'"
            >
              支出
            </button>
          </div>
        </div>
      </div>
      <div class="p-6">
        <FinanceTransactionList
          :transactions="filteredTransactions"
          :loading="loading"
          @edit="handleEdit"
          @delete="handleDelete"
        />
      </div>
      <!-- 分页 -->
      <div
        v-if="pagination.totalPages > 1"
        class="p-4 border-t flex flex-col sm:flex-row items-center justify-between gap-3"
      >
        <p class="text-sm text-muted-foreground">
          共 {{ pagination.total }} 条，第 {{ pagination.page }}/{{ pagination.totalPages }} 页
        </p>
        <div class="flex items-center gap-2">
          <button
            :disabled="pagination.page <= 1"
            class="px-3 py-1.5 text-sm rounded-md border hover:bg-muted transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            @click="goToPage(pagination.page - 1)"
          >
            上一页
          </button>
          <div class="flex items-center gap-1">
            <button
              v-for="p in visiblePages"
              :key="p"
              :class="[
                'w-8 h-8 text-sm rounded-md transition-colors',
                p === pagination.page
                  ? 'bg-primary text-primary-foreground'
                  : 'hover:bg-muted'
              ]"
              @click="goToPage(p)"
            >
              {{ p }}
            </button>
          </div>
          <button
            :disabled="pagination.page >= pagination.totalPages"
            class="px-3 py-1.5 text-sm rounded-md border hover:bg-muted transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            @click="goToPage(pagination.page + 1)"
          >
            下一页
          </button>
        </div>
      </div>
    </div>

    <!-- Modals -->
    <FinanceTransactionModal
      :is-open="showModal"
      :initial-data="editingTransaction"
      @close="showModal = false"
      @save="handleSave"
    />

    <FinanceCategoryManager :is-open="showCategoryManager" @close="showCategoryManager = false" />

    <FinanceAccountManager :is-open="showAccountManager" @close="showAccountManager = false" />

    <FinanceTemplatesModal
      :is-open="showTemplates"
      @close="showTemplates = false"
      @use="handleUseTemplate"
    />
  </div>
  </Transition>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, inject, watch } from 'vue'

const toast = useToast()
const { confirm } = useConfirm()

// 获取团队模式状态
const teamMode = inject<Ref<boolean>>('teamMode', ref(false))

// 成员过滤状态
const memberSidebarOpen = ref(false)
const selectedMemberId = ref<string | null>(null)

// 获取团队信息
const { team, loading: teamLoading, fetchMyTeam } = useTeam()

const currentDate = ref(new Date())
const currentYear = computed(() => currentDate.value.getFullYear())
const currentMonth = computed(() => currentDate.value.getMonth() + 1)

// selectedMonth: null 表示全年，1-12 表示特定月份
// 默认 null，显示全年数据
const selectedMonth = ref<number | null>(null)

const loading = ref(false)
const showModal = ref(false)
const showTemplates = ref(false)
const showCategoryManager = ref(false)
const showAccountManager = ref(false)
const editingTransaction = ref(null)
const filterType = ref('all')
const categoryChartType = ref<'income' | 'expense'>('expense')
const searchQuery = ref('')
const customStartDate = ref('')
const customEndDate = ref('')

// 图表按成员分组显示模式
const groupByMember = ref(false)

// 分页状态
const pagination = ref({
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 0
})

// 计算可见的页码按钮（最多显示5个）
const visiblePages = computed(() => {
  const total = pagination.value.totalPages
  const current = pagination.value.page
  const maxVisible = 5

  if (total <= maxVisible) {
    return Array.from({ length: total }, (_, i) => i + 1)
  }

  let start = Math.max(1, current - Math.floor(maxVisible / 2))
  const end = Math.min(total, start + maxVisible - 1)

  if (end - start + 1 < maxVisible) {
    start = Math.max(1, end - maxVisible + 1)
  }

  return Array.from({ length: end - start + 1 }, (_, i) => start + i)
})

const isCustomRange = computed(() => customStartDate.value !== '' && customEndDate.value !== '')
const isFullYear = computed(() => selectedMonth.value === null && !isCustomRange.value)
const incomeLabel = computed(() => {
  if (isCustomRange.value) return '周期内收入'
  return isFullYear.value ? '本年收入' : '本月收入'
})
const expenseLabel = computed(() => {
  if (isCustomRange.value) return '周期内支出'
  return isFullYear.value ? '本年支出' : '本月支出'
})
const balanceLabel = computed(() => {
  if (isCustomRange.value) return '周期结余'
  return isFullYear.value ? '年度结余' : '结余'
})

const transactions = ref<any[]>([])
const stats = ref<any>({
  monthly: { income: 0, expense: 0, balance: 0 },
  trend: [],
  categories: { income: [], expense: [] },
  memberStats: null,
  memberTrend: null
})

// 数字动画 - 收入
const incomeValue = computed(() => stats.value.monthly.income)
const { displayValue: animatedIncome } = useAnimatedNumber(incomeValue, 800)

// 数字动画 - 支出
const expenseValue = computed(() => stats.value.monthly.expense)
const { displayValue: animatedExpense } = useAnimatedNumber(expenseValue, 800)

// 数字动画 - 结余
const balanceValue = computed(() => stats.value.monthly.balance)
const { displayValue: animatedBalance } = useAnimatedNumber(balanceValue, 800)

const currentCategoryData = computed(() => {
  return categoryChartType.value === 'income'
    ? stats.value.categories.income
    : stats.value.categories.expense
})

// 按成员分组的分类数据
const currentMemberCategoryData = computed(() => {
  if (!stats.value.memberStats) return []
  return categoryChartType.value === 'income'
    ? stats.value.memberStats.income
    : stats.value.memberStats.expense
})

// 趋势图显示类型（按成员模式下使用）
const trendDisplayType = ref<'income' | 'expense' | 'balance'>('expense')

const filteredTransactions = computed(() => {
  let result = transactions.value

  if (filterType.value !== 'all') {
    result = result.filter((t: any) => t.type === filterType.value)
  }

  if (searchQuery.value) {
    const q = searchQuery.value.toLowerCase()
    result = result.filter(
      (t: any) =>
        t.category.toLowerCase().includes(q) ||
        (t.description && t.description.toLowerCase().includes(q)) ||
        (t.account && t.account.toLowerCase().includes(q)) ||
        (t.tags && t.tags.some((tag: string) => tag.toLowerCase().includes(q)))
    )
  }

  return result
})

// Date helpers - 支持全年模式
const startDate = computed(() => {
  if (customStartDate.value) return new Date(customStartDate.value).toISOString()
  const d = new Date(
    currentYear.value,
    selectedMonth.value !== null ? selectedMonth.value - 1 : 0,
    1
  )
  d.setHours(0, 0, 0, 0)
  return d.toISOString()
})

const endDate = computed(() => {
  if (customEndDate.value) return new Date(customEndDate.value + 'T23:59:59.999').toISOString()
  let d: Date
  if (selectedMonth.value !== null) {
    // 特定月份：该月最后一天
    d = new Date(currentYear.value, selectedMonth.value, 0)
  } else {
    // 全年：12月31日
    d = new Date(currentYear.value, 11, 31)
  }
  d.setHours(23, 59, 59, 999)
  return d.toISOString()
})

function handleDateRangeChange() {
  if (customStartDate.value && customEndDate.value) {
    resetPagination()
    fetchData()
  }
}

function clearDateRange() {
  customStartDate.value = ''
  customEndDate.value = ''
  resetPagination()
  fetchData()
}

async function fetchData() {
  loading.value = true
  try {
    // 构建成员筛选参数（防御性检查：确保 team 存在）
    const memberFilter =
      teamMode.value && team.value && selectedMemberId.value ? selectedMemberId.value : undefined

    // Fetch stats - 全年模式时不传 month 参数
    const statsQuery: any = {
      year: currentYear.value,
      teamMode: teamMode.value ? 'true' : undefined,
      filterByUserId: memberFilter,
      groupByMember: teamMode.value && groupByMember.value ? 'true' : undefined
    }
    // 只有选择了特定月份时才传 month 参数
    if (selectedMonth.value !== null) {
      statsQuery.month = selectedMonth.value
    }
    if (customStartDate.value && customEndDate.value) {
      statsQuery.startDate = startDate.value
      statsQuery.endDate = endDate.value
    }

    const statsData = await $fetch('/api/finance/stats', {
      query: statsQuery
    })
    stats.value = statsData as any

    // Fetch transactions
    const txData = await $fetch('/api/finance/transactions', {
      query: {
        startDate: startDate.value,
        endDate: endDate.value,
        page: pagination.value.page,
        limit: pagination.value.limit,
        teamMode: teamMode.value ? 'true' : undefined,
        filterByUserId: memberFilter
      }
    })
    const result = txData as any
    transactions.value = result.transactions
    // 更新分页信息
    if (result.pagination) {
      pagination.value.total = result.pagination.total
      pagination.value.totalPages = result.pagination.totalPages
    }
  } catch (e: any) {
    console.error('Failed to fetch data', e)
    // 如果是 403 错误且在筛选特定成员，重置筛选状态
    if (e.statusCode === 403 && selectedMemberId.value) {
      selectedMemberId.value = null
      toast.warning('该成员已不在团队中，已切换到全部成员视图')
      // 重新获取成员列表和数据
      await fetchMyTeam()
      return fetchData()
    }
    toast.error('获取数据失败')
  } finally {
    loading.value = false
  }
}

// 监听团队模式变化，重新获取数据
watch(teamMode, async (newVal) => {
  if (newVal) {
    // 团队模式开启，等待成员列表加载完成
    await fetchMyTeam()
  } else {
    // 团队模式关闭，重置成员过滤状态和按成员分组状态
    memberSidebarOpen.value = false
    selectedMemberId.value = null
    groupByMember.value = false
  }
  fetchData()
})

// 切换按成员分组显示
function toggleGroupByMember() {
  groupByMember.value = !groupByMember.value
  fetchData()
}

// 分页相关函数
function goToPage(page: number) {
  if (page < 1 || page > pagination.value.totalPages) return
  pagination.value.page = page
  fetchData()
}

function resetPagination() {
  pagination.value.page = 1
}

function changeMonth(delta: number) {
  // 如果当前是全年模式，点击左右箭头时切换到特定月份
  if (selectedMonth.value === null) {
    // 左箭头从12月开始，右箭头从1月开始
    selectedMonth.value = delta < 0 ? 12 : 1
  } else {
    const newMonth = selectedMonth.value + delta
    if (newMonth < 1) {
      // 切换到上一年12月
      currentDate.value = new Date(currentYear.value - 1, 11, 1)
      selectedMonth.value = 12
    } else if (newMonth > 12) {
      // 切换到下一年1月
      currentDate.value = new Date(currentYear.value + 1, 0, 1)
      selectedMonth.value = 1
    } else {
      selectedMonth.value = newMonth
    }
  }
  customStartDate.value = ''
  customEndDate.value = ''
  resetPagination()
  fetchData()
}

function selectFullYear() {
  // 点击中间按钮切换回全年模式
  selectedMonth.value = null
  customStartDate.value = ''
  customEndDate.value = ''
  resetPagination()
  fetchData()
}

function handleAdd() {
  editingTransaction.value = null
  showModal.value = true
}

function handleEdit(t: any) {
  editingTransaction.value = { ...t }
  showModal.value = true
}

function handleUseTemplate(t: any) {
  // Use template data but reset date/id
  const { id, _id, createdAt, updatedAt, ...templateData } = t
  editingTransaction.value = {
    ...templateData,
    date: new Date().toISOString()
  }
  showTemplates.value = false
  showModal.value = true
}

async function handleDelete(id: string) {
  const confirmed = await confirm({
    title: '确定删除此交易记录?',
    message: '此操作不可撤销。',
    variant: 'danger',
    confirmText: '删除',
    cancelText: '取消'
  })
  if (!confirmed) return
  try {
    await $fetch(`/api/finance/transactions/${id}`, { method: 'DELETE' })
    fetchData()
  } catch (e) {
    console.error(e)
    toast.error('删除失败')
  }
}

async function handleSave(data: any) {
  try {
    if (data.id) {
      await $fetch(`/api/finance/transactions/${data.id}`, {
        method: 'PUT',
        body: data
      })
    } else {
      await $fetch('/api/finance/transactions', {
        method: 'POST',
        body: data
      })
    }
    showModal.value = false
    fetchData()
  } catch (e) {
    console.error(e)
    toast.error('保存失败')
  }
}

function exportData(format: 'csv' | 'json') {
  const data = filteredTransactions.value
  if (!data.length) {
    toast.info('当前没有数据可导出')
    return
  }

  let content = ''
  let type = ''
  const filename = `finance_export_${currentYear.value}_${currentMonth.value}.${format}`

  if (format === 'json') {
    content = JSON.stringify(data, null, 2)
    type = 'application/json'
  } else {
    // CSV Header
    const headers = ['日期', '类型', '分类', '金额', '账户', '备注']
    const rows = data.map((t: any) => [
      new Date(t.date).toLocaleDateString(),
      t.type === 'income' ? '收入' : '支出',
      t.category,
      t.amount,
      t.account,
      `"${(t.description || '').replace(/"/g, '""')}"`
    ])

    content = [headers.join(','), ...rows.map((r: any[]) => r.join(','))].join('\n')
    type = 'text/csv;charset=utf-8;'
  }

  const blob = new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.setAttribute('download', filename)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

onMounted(() => {
  fetchData()
  // 团队模式时获取成员列表
  if (teamMode.value) {
    fetchMyTeam()
  }
})

// 处理成员选择
function handleMemberSelect(memberId: string | null) {
  selectedMemberId.value = memberId
  resetPagination()
  fetchData()
}
</script>
