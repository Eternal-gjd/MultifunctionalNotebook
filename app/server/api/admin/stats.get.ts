import { User, Transaction, Note, Todo, Bookmark, Snippet, Password } from '~/server/models'
import { requireAdmin } from '~/server/utils/auth'

// 获取系统统计数据
export default defineEventHandler(async (event) => {
  await requireAdmin(event)

  const [
    totalUsers,
    activeUsers,
    totalTransactions,
    totalNotes,
    totalTodos,
    completedTodos,
    totalBookmarks,
    totalSnippets,
    totalPasswords
  ] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ isActive: true }),
    Transaction.countDocuments({ isTemplate: false }),
    Note.countDocuments(),
    Todo.countDocuments(),
    Todo.countDocuments({ status: 'completed' }),
    Bookmark.countDocuments(),
    Snippet.countDocuments(),
    Password.countDocuments()
  ])

  // 最近7天新用户
  const sevenDaysAgo = new Date()
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
  const recentUsers = await User.countDocuments({
    createdAt: { $gte: sevenDaysAgo }
  })

  // 按模块统计
  const moduleStats = [
    { name: '财务记录', count: totalTransactions, icon: 'dollar' },
    { name: '笔记', count: totalNotes, icon: 'file' },
    { name: '待办事项', count: totalTodos, icon: 'check' },
    { name: '书签', count: totalBookmarks, icon: 'bookmark' },
    { name: '文本片段', count: totalSnippets, icon: 'code' },
    { name: '密码', count: totalPasswords, icon: 'lock' }
  ]

  return {
    users: {
      total: totalUsers,
      active: activeUsers,
      inactive: totalUsers - activeUsers,
      recentWeek: recentUsers
    },
    todos: {
      total: totalTodos,
      completed: completedTodos,
      pending: totalTodos - completedTodos,
      completionRate: totalTodos > 0 ? Math.round((completedTodos / totalTodos) * 100) : 0
    },
    modules: moduleStats,
    totals: {
      transactions: totalTransactions,
      notes: totalNotes,
      todos: totalTodos,
      bookmarks: totalBookmarks,
      snippets: totalSnippets,
      passwords: totalPasswords
    }
  }
})
