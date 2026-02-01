<template>
  <div class="max-w-6xl mx-auto px-4 py-8">
    <!-- Header -->
    <div class="mb-8 flex items-center justify-between">
      <div>
        <h1
          class="text-3xl font-bold bg-gradient-to-r from-primary to-blue-600 bg-clip-text text-transparent"
        >
          待办事项
        </h1>
        <p class="text-muted-foreground mt-1">高效管理您的任务和计划</p>
      </div>
      <button
        class="btn-primary bg-gradient-to-r from-primary to-blue-600 hover:shadow-lg hover:shadow-primary/20 hover:-translate-y-0.5 transition-all duration-300"
        @click="openAddModal"
      >
        <svg
          class="w-4 h-4 mr-2"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
        >
          <line x1="12" y1="5" x2="12" y2="19"></line>
          <line x1="5" y1="12" x2="19" y2="12"></line>
        </svg>
        添加任务
      </button>
    </div>

    <!-- Quick Stats -->
    <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
      <div
        class="card p-4 hover:shadow-md transition-all duration-300 hover:-translate-y-1 bg-gradient-to-br from-card to-muted/20"
      >
        <div class="flex flex-col">
          <p class="text-xs text-muted-foreground mb-1 font-medium">总任务</p>
          <p class="text-2xl font-bold tracking-tight">{{ todos.length }}</p>
        </div>
      </div>
      <div
        class="card p-4 hover:shadow-md transition-all duration-300 hover:-translate-y-1 bg-gradient-to-br from-card to-muted/20"
      >
        <div class="flex flex-col">
          <p class="text-xs text-muted-foreground mb-1 font-medium">完成率</p>
          <div class="flex items-end gap-2">
            <p class="text-2xl font-bold tracking-tight">{{ completionRate }}%</p>
            <div class="w-full bg-muted/50 h-1.5 rounded-full mb-2 overflow-hidden">
              <div
                class="bg-gradient-to-r from-primary to-blue-500 h-full rounded-full transition-all duration-1000 ease-out"
                :style="{ width: `${completionRate}%` }"
              ></div>
            </div>
          </div>
        </div>
      </div>
      <div
        class="card p-4 hover:shadow-md transition-all duration-300 hover:-translate-y-1 cursor-pointer group"
        @click="selectedStatus = 'pending'"
      >
        <div class="flex items-center gap-3">
          <div
            class="w-10 h-10 rounded-xl bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center group-hover:scale-110 transition-transform duration-300"
          >
            <svg
              class="w-5 h-5 text-orange-600"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <circle cx="12" cy="12" r="10"></circle>
              <polyline points="12 6 12 12 16 14"></polyline>
            </svg>
          </div>
          <div>
            <p class="text-2xl font-bold tracking-tight">{{ todayTasks.length }}</p>
            <p class="text-xs text-muted-foreground font-medium">今日待办</p>
          </div>
        </div>
      </div>
      <div
        class="card p-4 hover:shadow-md transition-all duration-300 hover:-translate-y-1 cursor-pointer group"
        @click="selectedStatus = 'pending'"
      >
        <div class="flex items-center gap-3">
          <div
            class="w-10 h-10 rounded-xl bg-red-100 dark:bg-red-900/30 flex items-center justify-center group-hover:scale-110 transition-transform duration-300"
          >
            <svg
              class="w-5 h-5 text-red-600"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <path
                d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"
              ></path>
              <line x1="12" y1="9" x2="12" y2="13"></line>
              <line x1="12" y1="17" x2="12.01" y2="17"></line>
            </svg>
          </div>
          <div>
            <p class="text-2xl font-bold tracking-tight">{{ overdueTasks.length }}</p>
            <p class="text-xs text-muted-foreground font-medium">已逾期</p>
          </div>
        </div>
      </div>
      <div
        class="card p-4 hover:shadow-md transition-all duration-300 hover:-translate-y-1 cursor-pointer group"
        @click="selectedStatus = 'pending'"
      >
        <div class="flex items-center gap-3">
          <div
            class="w-10 h-10 rounded-xl bg-primary/10 dark:bg-primary/20 flex items-center justify-center group-hover:scale-110 transition-transform duration-300"
          >
            <svg
              class="w-5 h-5 text-primary"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
              <polyline points="22 4 12 14.01 9 11.01"></polyline>
            </svg>
          </div>
          <div>
            <p class="text-2xl font-bold tracking-tight">{{ pendingTasks.length }}</p>
            <p class="text-xs text-muted-foreground font-medium">待完成</p>
          </div>
        </div>
      </div>
      <div
        class="card p-4 hover:shadow-md transition-all duration-300 hover:-translate-y-1 cursor-pointer group"
        @click="selectedStatus = 'completed'"
      >
        <div class="flex items-center gap-3">
          <div
            class="w-10 h-10 rounded-xl bg-green-100 dark:bg-green-900/30 flex items-center justify-center group-hover:scale-110 transition-transform duration-300"
          >
            <svg
              class="w-5 h-5 text-green-600"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
          </div>
          <div>
            <p class="text-2xl font-bold tracking-tight">{{ completedTasks.length }}</p>
            <p class="text-xs text-muted-foreground font-medium">已完成</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Batch Actions Toolbar -->
    <div
      v-if="selectedIds.size > 0"
      class="fixed bottom-8 left-1/2 -translate-x-1/2 z-40 bg-card/90 backdrop-blur-md border border-border shadow-2xl rounded-full px-8 py-4 flex items-center gap-6 animate-in slide-in-from-bottom-10 fade-in duration-300 ring-1 ring-border/50"
    >
      <span class="text-sm font-medium">已选择 {{ selectedIds.size }} 项</span>
      <div class="h-4 w-px bg-border"></div>
      <button
        class="text-sm font-medium text-green-600 hover:text-green-700 flex items-center gap-2 hover:scale-105 transition-transform"
        @click="batchAction('complete')"
      >
        <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="20 6 9 17 4 12"></polyline>
        </svg>
        标记完成
      </button>
      <button
        class="text-sm font-medium text-red-600 hover:text-red-700 flex items-center gap-2 hover:scale-105 transition-transform"
        @click="batchAction('delete')"
      >
        <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="3 6 5 6 21 6"></polyline>
          <path
            d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"
          ></path>
        </svg>
        删除
      </button>
      <div class="h-4 w-px bg-border"></div>
      <button
        class="text-sm text-muted-foreground hover:text-foreground transition-colors"
        @click="selectedIds.clear()"
      >
        取消
      </button>
    </div>

    <!-- Toolbar -->
    <div class="flex flex-col xl:flex-row gap-4 mb-8">
      <div class="flex-1 flex flex-wrap gap-3 items-center">
        <label
          class="flex items-center gap-2 text-sm font-medium mr-2 cursor-pointer select-none px-3 py-2 hover:bg-muted/50 rounded-lg transition-colors"
        >
          <input
            type="checkbox"
            class="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary transition-colors"
            :checked="filteredTodos.length > 0 && selectedIds.size === filteredTodos.length"
            :indeterminate="selectedIds.size > 0 && selectedIds.size < filteredTodos.length"
            @change="(e: any) => toggleAll(e.target.checked)"
          />
          全选
        </label>

        <select
          v-model="sortOption"
          class="input w-40 bg-card hover:border-primary/50 transition-colors"
        >
          <option value="dueDate-asc">📅 到期日 (升序)</option>
          <option value="dueDate-desc">📅 到期日 (降序)</option>
          <option value="priority-desc">⚡ 优先级 (高到低)</option>
          <option value="priority-asc">⚡ 优先级 (低到高)</option>
          <option value="created-desc">🕒 创建时间 (新到旧)</option>
          <option value="created-asc">🕒 创建时间 (旧到新)</option>
          <option value="status">📝 状态</option>
        </select>

        <select
          v-model="selectedCategory"
          class="input w-32 bg-card hover:border-primary/50 transition-colors"
        >
          <option v-for="cat in categories" :key="cat" :value="cat">{{ cat }}</option>
        </select>
        <select
          v-model="selectedStatus"
          class="input w-28 bg-card hover:border-primary/50 transition-colors"
        >
          <option value="全部">全部状态</option>
          <option value="pending">待完成</option>
          <option value="completed">已完成</option>
        </select>
        <select
          v-model="selectedPriority"
          class="input w-28 bg-card hover:border-primary/50 transition-colors"
        >
          <option value="全部">全部优先级</option>
          <option value="high">高优先级</option>
          <option value="medium">中优先级</option>
          <option value="low">低优先级</option>
        </select>
      </div>
      <div class="flex gap-3">
        <button
          class="btn-secondary whitespace-nowrap hover:bg-muted/80 transition-all duration-300"
          @click="exportTodos"
        >
          <svg
            class="w-4 h-4 mr-2"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
            <polyline points="7 10 12 15 17 10"></polyline>
            <line x1="12" y1="15" x2="12" y2="3"></line>
          </svg>
          导出
        </button>
        <div class="relative flex-1 sm:w-64 group">
          <input
            v-model="searchQuery"
            type="text"
            class="input w-full pl-10 bg-card focus:border-primary transition-all duration-300"
            placeholder="搜索任务..."
          />
          <svg
            class="w-5 h-5 absolute left-3 top-2.5 text-muted-foreground group-focus-within:text-primary transition-colors"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <circle cx="11" cy="11" r="8"></circle>
            <path d="m21 21-4.35-4.35"></path>
          </svg>
        </div>
      </div>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="flex justify-center py-12">
      <div
        class="animate-spin rounded-full h-8 w-8 border-2 border-primary border-t-transparent"
      ></div>
    </div>

    <!-- Today's tasks -->
    <div
      v-else-if="todayTasks.length > 0 && selectedStatus !== 'completed'"
      class="mb-8 animate-fade-in"
    >
      <h2 class="text-lg font-semibold mb-4 flex items-center gap-2">
        <svg
          class="w-5 h-5 text-orange-500"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
        >
          <circle cx="12" cy="12" r="10"></circle>
          <polyline points="12 6 12 12 16 14"></polyline>
        </svg>
        <span
          class="bg-gradient-to-r from-orange-600 to-amber-600 bg-clip-text text-transparent font-bold"
          >今日待办</span
        >
        <span
          class="text-xs px-2 py-0.5 bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400 rounded-full"
          >{{ todayTasks.length }}</span
        >
      </h2>
      <div class="space-y-3">
        <TodoCard
          v-for="todo in todayTasks"
          :key="todo.id"
          :todo="todo"
          :selected="selectedIds.has(todo.id)"
          @select="(c: boolean) => toggleSelection(todo.id, c)"
          @toggle="toggleStatus(todo)"
          @edit="openEditModal(todo)"
          @delete="deleteTodo(todo)"
        />
      </div>
    </div>

    <!-- Overdue tasks -->
    <div
      v-if="overdueTasks.length > 0 && selectedStatus !== 'completed'"
      class="mb-8 animate-fade-in delay-75"
    >
      <h2 class="text-lg font-semibold mb-4 flex items-center gap-2 text-red-600">
        <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path
            d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"
          ></path>
          <line x1="12" y1="9" x2="12" y2="13"></line>
          <line x1="12" y1="17" x2="12.01" y2="17"></line>
        </svg>
        <span
          class="bg-gradient-to-r from-red-600 to-rose-600 bg-clip-text text-transparent font-bold"
          >已逾期</span
        >
        <span
          class="text-xs px-2 py-0.5 bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 rounded-full"
          >{{ overdueTasks.length }}</span
        >
      </h2>
      <div class="space-y-3">
        <TodoCard
          v-for="todo in overdueTasks"
          :key="todo.id"
          :todo="todo"
          :overdue="true"
          :selected="selectedIds.has(todo.id)"
          @select="(c: boolean) => toggleSelection(todo.id, c)"
          @toggle="toggleStatus(todo)"
          @edit="openEditModal(todo)"
          @delete="deleteTodo(todo)"
        />
      </div>
    </div>

    <!-- All tasks -->
    <div v-if="filteredTodos.length > 0" class="animate-fade-in delay-100">
      <h2
        v-if="todayTasks.length > 0 || overdueTasks.length > 0"
        class="text-lg font-semibold mb-4 flex items-center gap-2"
      >
        <svg
          v-if="selectedStatus === 'completed'"
          class="w-5 h-5 text-green-600"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
        >
          <polyline points="20 6 9 17 4 12"></polyline>
        </svg>
        <svg
          v-else
          class="w-5 h-5 text-primary"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
        >
          <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
          <polyline points="22 4 12 14.01 9 11.01"></polyline>
        </svg>
        <span>{{ selectedStatus === 'completed' ? '已完成' : '其他任务' }}</span>
      </h2>
      <div class="space-y-3">
        <TodoCard
          v-for="todo in otherTasks"
          :key="todo.id"
          :todo="todo"
          :selected="selectedIds.has(todo.id)"
          @select="(c: boolean) => toggleSelection(todo.id, c)"
          @toggle="toggleStatus(todo)"
          @edit="openEditModal(todo)"
          @delete="deleteTodo(todo)"
        />
      </div>
    </div>

    <!-- Empty state -->
    <div v-if="!loading && todos.length === 0" class="text-center py-20 animate-fade-in">
      <div
        class="w-24 h-24 bg-muted/30 rounded-full flex items-center justify-center mx-auto mb-6 relative"
      >
        <div class="absolute inset-0 bg-primary/5 rounded-full animate-ping opacity-20"></div>
        <svg
          class="w-12 h-12 text-muted-foreground/50"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
        >
          <path d="M9 11l3 3L22 4"></path>
          <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path>
        </svg>
      </div>
      <h3 class="text-xl font-bold mb-2">暂无任务</h3>
      <p class="text-muted-foreground mb-8 max-w-sm mx-auto">
        所有任务都已完成，或者您还没有创建任何任务。享受您的空闲时间吧！
      </p>
      <button
        class="btn-primary shadow-lg hover:shadow-primary/25 hover:-translate-y-1 transition-all duration-300"
        @click="openAddModal"
      >
        <svg
          class="w-4 h-4 mr-2"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
        >
          <line x1="12" y1="5" x2="12" y2="19"></line>
          <line x1="5" y1="12" x2="19" y2="12"></line>
        </svg>
        创建第一个任务
      </button>
    </div>

    <!-- Add/Edit Modal -->
    <Teleport to="body">
      <div v-if="showModal" class="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div class="absolute inset-0 bg-black/50 backdrop-blur-sm" @click="closeModal"></div>
        <div
          class="relative bg-card rounded-2xl shadow-2xl w-full max-w-lg p-6 animate-fade-in border border-border"
        >
          <h2 class="text-xl font-bold mb-6">{{ editingItem ? '编辑任务' : '新建任务' }}</h2>

          <form class="space-y-4" @submit.prevent="saveTodo">
            <div>
              <label class="block text-sm font-medium mb-2">标题 *</label>
              <input
                v-model="form.title"
                type="text"
                class="input w-full"
                placeholder="任务标题"
                required
              />
            </div>
            <div>
              <label class="block text-sm font-medium mb-2">描述</label>
              <textarea
                v-model="form.description"
                class="input w-full h-20 resize-none"
                placeholder="任务描述..."
              ></textarea>
            </div>
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium mb-2">分类</label>
                <input
                  v-model="form.category"
                  type="text"
                  class="input w-full"
                  placeholder="例如：工作"
                />
              </div>
              <div>
                <label class="block text-sm font-medium mb-2">优先级</label>
                <select v-model="form.priority" class="input w-full">
                  <option value="low">低</option>
                  <option value="medium">中</option>
                  <option value="high">高</option>
                </select>
              </div>
            </div>
            <div>
              <label class="block text-sm font-medium mb-2">截止日期</label>
              <input v-model="form.dueDate" type="datetime-local" class="input w-full" />
            </div>

            <div v-if="saveError" class="text-destructive text-sm">{{ saveError }}</div>

            <div class="flex gap-3 pt-2">
              <button type="button" class="btn-secondary flex-1" @click="closeModal">取消</button>
              <button type="submit" class="btn-primary flex-1" :disabled="saveLoading">
                {{ saveLoading ? '保存中...' : '保存' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { inject, watch, type Ref } from 'vue'

definePageMeta({
  layout: 'default'
})

// 获取团队模式状态
const teamMode = inject<Ref<boolean>>('teamMode', ref(false))

interface TodoItem {
  id: string
  title: string
  description?: string
  category: string
  status: 'pending' | 'completed'
  priority: 'low' | 'medium' | 'high'
  dueDate?: string
  completedAt?: string
  createdAt: string
  updatedAt: string
}

// TodoCard component inline
const TodoCard = defineComponent({
  props: {
    todo: { type: Object as () => TodoItem, required: true },
    overdue: { type: Boolean, default: false },
    selected: { type: Boolean, default: false }
  },
  emits: ['toggle', 'edit', 'delete', 'select'],
  setup(props, { emit }) {
    const priorityColors = {
      high: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 border-red-200 dark:border-red-900',
      medium:
        'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400 border-yellow-200 dark:border-yellow-900',
      low: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 border-green-200 dark:border-green-900'
    }
    const priorityLabels = { high: '高', medium: '中', low: '低' }

    const formatDueDate = (date?: string) => {
      if (!date) return ''
      const d = new Date(date)
      const now = new Date()
      const isToday = d.toDateString() === now.toDateString()
      const tomorrow = new Date(now)
      tomorrow.setDate(tomorrow.getDate() + 1)
      const isTomorrow = d.toDateString() === tomorrow.toDateString()

      if (isToday)
        return '今天 ' + d.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
      if (isTomorrow)
        return '明天 ' + d.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
      return (
        d.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' }) +
        ' ' +
        d.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
      )
    }

    return () =>
      h(
        'div',
        {
          class: [
            'card p-4 group transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5',
            props.overdue && props.todo.status === 'pending'
              ? 'border-red-200 dark:border-red-900/50 bg-red-50/50 dark:bg-red-900/10'
              : 'hover:border-primary/50',
            props.todo.status === 'completed' ? 'opacity-60 bg-muted/30' : '',
            props.selected
              ? 'ring-2 ring-primary ring-offset-2 dark:ring-offset-background border-primary'
              : ''
          ]
        },
        [
          h('div', { class: 'flex items-start gap-4' }, [
            // Selection Checkbox
            h('div', { class: 'pt-1' }, [
              h('input', {
                type: 'checkbox',
                class:
                  'w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary cursor-pointer transition-all',
                checked: props.selected,
                onChange: (e: any) => emit('select', e.target.checked)
              })
            ]),
            // Status Toggle
            h(
              'button',
              {
                onClick: () => emit('toggle'),
                class: [
                  'w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-300 shrink-0 mt-0.5',
                  props.todo.status === 'completed'
                    ? 'bg-green-500 border-green-500 text-white shadow-md scale-105'
                    : 'border-muted-foreground/30 hover:border-primary hover:bg-primary/5'
                ],
                title: props.todo.status === 'completed' ? '标记为未完成' : '标记为完成'
              },
              props.todo.status === 'completed'
                ? [
                    h(
                      'svg',
                      {
                        class: 'w-3.5 h-3.5',
                        viewBox: '0 0 24 24',
                        fill: 'none',
                        stroke: 'currentColor',
                        'stroke-width': '3'
                      },
                      [h('polyline', { points: '20 6 9 17 4 12' })]
                    )
                  ]
                : undefined
            ),
            // Content
            h('div', { class: 'flex-1 min-w-0' }, [
              h('div', { class: 'flex items-center gap-2 flex-wrap' }, [
                h(
                  'h3',
                  {
                    class: [
                      'font-medium transition-all duration-300',
                      props.todo.status === 'completed'
                        ? 'line-through text-muted-foreground decoration-border decoration-2'
                        : 'text-foreground'
                    ]
                  },
                  props.todo.title
                ),
                h(
                  'span',
                  {
                    class: [
                      'text-[10px] px-2 py-0.5 rounded-full border shadow-sm font-medium',
                      priorityColors[props.todo.priority]
                    ]
                  },
                  priorityLabels[props.todo.priority]
                )
              ]),
              props.todo.description
                ? h(
                    'p',
                    { class: 'text-sm text-muted-foreground mt-1 line-clamp-2 leading-relaxed' },
                    props.todo.description
                  )
                : null,
              h('div', { class: 'flex items-center gap-3 mt-2 text-xs text-muted-foreground' }, [
                h(
                  'span',
                  { class: 'px-2 py-0.5 bg-muted rounded border border-border/50' },
                  props.todo.category
                ),
                props.todo.dueDate
                  ? h(
                      'span',
                      {
                        class:
                          props.overdue && props.todo.status === 'pending'
                            ? 'text-red-600 font-medium flex items-center bg-red-100 dark:bg-red-900/30 px-2 py-0.5 rounded-full'
                            : 'flex items-center'
                      },
                      [
                        h(
                          'svg',
                          {
                            class: 'w-3 h-3 inline mr-1',
                            viewBox: '0 0 24 24',
                            fill: 'none',
                            stroke: 'currentColor',
                            'stroke-width': '2'
                          },
                          [
                            h('circle', { cx: '12', cy: '12', r: '10' }),
                            h('polyline', { points: '12 6 12 12 16 14' })
                          ]
                        ),
                        formatDueDate(props.todo.dueDate)
                      ]
                    )
                  : null
              ])
            ]),
            // Actions
            h(
              'div',
              {
                class:
                  'flex gap-1 opacity-0 group-hover:opacity-100 transition-all duration-200 translate-x-2 group-hover:translate-x-0'
              },
              [
                h(
                  'button',
                  {
                    onClick: () => emit('edit'),
                    class:
                      'p-2 rounded-lg text-muted-foreground hover:bg-primary/10 hover:text-primary transition-colors'
                  },
                  [
                    h(
                      'svg',
                      {
                        class: 'w-4 h-4',
                        viewBox: '0 0 24 24',
                        fill: 'none',
                        stroke: 'currentColor',
                        'stroke-width': '2'
                      },
                      [
                        h('path', {
                          d: 'M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7'
                        }),
                        h('path', { d: 'M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z' })
                      ]
                    )
                  ]
                ),
                h(
                  'button',
                  {
                    onClick: () => emit('delete'),
                    class:
                      'p-2 rounded-lg text-destructive hover:bg-destructive/10 transition-colors'
                  },
                  [
                    h(
                      'svg',
                      {
                        class: 'w-4 h-4',
                        viewBox: '0 0 24 24',
                        fill: 'none',
                        stroke: 'currentColor',
                        'stroke-width': '2'
                      },
                      [
                        h('polyline', { points: '3 6 5 6 21 6' }),
                        h('path', {
                          d: 'M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2'
                        })
                      ]
                    )
                  ]
                )
              ]
            )
          ])
        ]
      )
  }
})

const loading = ref(true)
const todos = ref<TodoItem[]>([])
const categories = ref<string[]>(['全部'])
const selectedCategory = ref('全部')
const selectedStatus = ref('全部')
const selectedPriority = ref('全部')
const searchQuery = ref('')
const sortOption = ref('dueDate-asc')
const selectedIds = ref<Set<string>>(new Set())

// Modal
const showModal = ref(false)
const editingItem = ref<TodoItem | null>(null)
const form = reactive({
  title: '',
  description: '',
  category: '',
  priority: 'medium' as 'low' | 'medium' | 'high',
  dueDate: ''
})
const saveLoading = ref(false)
const saveError = ref('')

// Computed
const filteredTodos = computed(() => {
  let result = [...todos.value]

  if (searchQuery.value) {
    const q = searchQuery.value.toLowerCase()
    result = result.filter(
      (t) => t.title.toLowerCase().includes(q) || t.description?.toLowerCase().includes(q)
    )
  }

  // Sorting
  result.sort((a, b) => {
    switch (sortOption.value) {
      case 'dueDate-asc':
        return (
          new Date(a.dueDate || '9999-12-31').getTime() -
          new Date(b.dueDate || '9999-12-31').getTime()
        )
      case 'dueDate-desc':
        return (
          new Date(b.dueDate || '9999-12-31').getTime() -
          new Date(a.dueDate || '9999-12-31').getTime()
        )
      case 'priority-desc': {
        const pMap = { high: 3, medium: 2, low: 1 }
        return pMap[b.priority] - pMap[a.priority]
      }
      case 'priority-asc': {
        const pMap2 = { high: 3, medium: 2, low: 1 }
        return pMap2[a.priority] - pMap2[b.priority]
      }
      case 'created-desc':
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      case 'created-asc':
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      case 'status':
        return (a.status === 'completed' ? 1 : 0) - (b.status === 'completed' ? 1 : 0)
      default:
        return 0
    }
  })

  return result
})

const completionRate = computed(() => {
  if (todos.value.length === 0) return 0
  const completed = todos.value.filter((t) => t.status === 'completed').length
  return Math.round((completed / todos.value.length) * 100)
})

const toggleSelection = (id: string, checked: boolean) => {
  if (checked) {
    selectedIds.value.add(id)
  } else {
    selectedIds.value.delete(id)
  }
}

const toggleAll = (checked: boolean) => {
  if (checked) {
    filteredTodos.value.forEach((t) => selectedIds.value.add(t.id))
  } else {
    selectedIds.value.clear()
  }
}

const batchAction = async (action: 'delete' | 'complete') => {
  if (selectedIds.value.size === 0) return

  if (action === 'delete') {
    const { confirm } = useConfirm()
    const ok = await confirm({
      title: '确定删除选中任务?',
      message: `将删除 ${selectedIds.value.size} 项任务`,
      confirmText: '删除',
      cancelText: '取消',
      variant: 'danger'
    })
    if (!ok) return
  }

  try {
    await $fetch('/api/todos/batch', {
      method: 'POST',
      body: {
        action,
        ids: Array.from(selectedIds.value)
      }
    })
    selectedIds.value.clear()
    await fetchTodos()
    const toast = useToast()
    toast.success('批量操作成功')
  } catch (error) {
    console.error('批量操作失败:', error)
    const toast = useToast()
    toast.error('批量操作失败')
  }
}

const now = new Date()
const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
const tomorrow = new Date(today)
tomorrow.setDate(tomorrow.getDate() + 1)

const todayTasks = computed(() =>
  filteredTodos.value.filter((t) => {
    if (t.status === 'completed') return false
    if (!t.dueDate) return false
    const due = new Date(t.dueDate)
    return due >= today && due < tomorrow
  })
)

const overdueTasks = computed(() =>
  filteredTodos.value.filter((t) => {
    if (t.status === 'completed') return false
    if (!t.dueDate) return false
    return new Date(t.dueDate) < today
  })
)

const pendingTasks = computed(() => filteredTodos.value.filter((t) => t.status === 'pending'))
const completedTasks = computed(() => filteredTodos.value.filter((t) => t.status === 'completed'))

const otherTasks = computed(() => {
  const todayIds = new Set(todayTasks.value.map((t) => t.id))
  const overdueIds = new Set(overdueTasks.value.map((t) => t.id))
  return filteredTodos.value.filter((t) => !todayIds.has(t.id) && !overdueIds.has(t.id))
})

// Fetch
async function fetchTodos() {
  loading.value = true
  try {
    const url: string = '/api/todos'
    const data = (await ($fetch as any)(url, {
      query: {
        category: selectedCategory.value,
        status: selectedStatus.value !== '全部' ? selectedStatus.value : undefined,
        priority: selectedPriority.value !== '全部' ? selectedPriority.value : undefined,
        search: searchQuery.value || undefined,
        teamMode: teamMode.value ? 'true' : undefined
      }
    })) as { todos: TodoItem[]; categories: string[] }
    todos.value = data.todos
    categories.value = data.categories
  } catch (error) {
    console.error('获取任务失败:', error)
  } finally {
    loading.value = false
  }
}

// 监听团队模式变化
watch(teamMode, () => {
  fetchTodos()
})

async function toggleStatus(todo: TodoItem) {
  try {
    const newStatus = todo.status === 'completed' ? 'pending' : 'completed'
    await $fetch(`/api/todos/${todo.id}`, {
      method: 'PUT',
      body: { status: newStatus }
    })
    todo.status = newStatus
    if (newStatus === 'completed') {
      todo.completedAt = new Date().toISOString()
    } else {
      todo.completedAt = undefined
    }
  } catch (error) {
    console.error('更新失败:', error)
  }
}

function openAddModal() {
  editingItem.value = null
  Object.assign(form, {
    title: '',
    description: '',
    category: '',
    priority: 'medium',
    dueDate: ''
  })
  saveError.value = ''
  showModal.value = true
}

function openEditModal(todo: TodoItem) {
  editingItem.value = todo
  Object.assign(form, {
    title: todo.title,
    description: todo.description || '',
    category: todo.category || '',
    priority: todo.priority,
    dueDate: todo.dueDate ? new Date(todo.dueDate).toISOString().slice(0, 16) : ''
  })
  saveError.value = ''
  showModal.value = true
}

function closeModal() {
  showModal.value = false
  editingItem.value = null
}

async function saveTodo() {
  if (!form.title) {
    saveError.value = '请输入标题'
    return
  }

  saveLoading.value = true
  saveError.value = ''

  try {
    if (editingItem.value) {
      await $fetch(`/api/todos/${editingItem.value.id}`, {
        method: 'PUT',
        body: {
          title: form.title,
          description: form.description,
          category: form.category || '默认',
          priority: form.priority,
          dueDate: form.dueDate || undefined
        }
      })
    } else {
      await $fetch('/api/todos', {
        method: 'POST',
        body: {
          title: form.title,
          description: form.description,
          category: form.category || '默认',
          priority: form.priority,
          dueDate: form.dueDate || undefined
        }
      })
    }

    closeModal()
    await fetchTodos()
  } catch (error: unknown) {
    saveError.value = (error as { data?: { message?: string } })?.data?.message || '保存失败'
  } finally {
    saveLoading.value = false
  }
}

async function deleteTodo(todo: TodoItem) {
  const { confirm } = useConfirm()
  const ok = await confirm({
    title: '确定删除此任务?',
    message: todo.title,
    confirmText: '删除',
    cancelText: '取消',
    variant: 'danger'
  })
  if (!ok) return

  try {
    await $fetch(`/api/todos/${todo.id}`, { method: 'DELETE' })
    await fetchTodos()
  } catch (error) {
    console.error('删除失败:', error)
    const toast = useToast()
    toast.error('删除失败')
  }
}

function exportTodos() {
  if (todos.value.length === 0) {
    const toast = useToast()
    toast.info('没有可导出的待办')
    return
  }

  const exportData = todos.value.map((todo) => ({
    title: todo.title,
    description: todo.description,
    category: todo.category,
    status: todo.status,
    priority: todo.priority,
    dueDate: todo.dueDate,
    completedAt: todo.completedAt,
    createdAt: todo.createdAt,
    updatedAt: todo.updatedAt
  }))

  const content = JSON.stringify(exportData, null, 2)
  const blob = new Blob([content], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `todos_export_${new Date().toISOString().split('T')[0]}.json`
  a.click()
  URL.revokeObjectURL(url)
}

// Watch filters
watch([selectedCategory, selectedStatus, selectedPriority, searchQuery], () => {
  fetchTodos()
})

onMounted(async () => {
  await fetchTodos()
  const toast = useToast()

  if (todayTasks.value.length > 0) {
    toast.info(`您有 ${todayTasks.value.length} 项任务今日到期`)
  }
  if (overdueTasks.value.length > 0) {
    toast.warning(`您有 ${overdueTasks.value.length} 项任务已逾期`)
  }
})
</script>

<style>
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
