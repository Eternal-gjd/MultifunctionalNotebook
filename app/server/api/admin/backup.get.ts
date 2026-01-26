import {
  User,
  Transaction,
  Note,
  Todo,
  Bookmark,
  Snippet,
  Category,
  Account
} from '~/server/models'
import { requireAdmin } from '~/server/utils/auth'
import { logAction } from '~/server/utils/auditLog'

// 导出数据库备份
export default defineEventHandler(async (event) => {
  const admin = await requireAdmin(event)

  // 获取所有数据（排除敏感字段）
  const [users, transactions, notes, todos, bookmarks, snippets, categories, accounts] =
    await Promise.all([
      User.find()
        .select('-password -masterPasswordHash -masterPasswordSalt -recoveryCodeHash')
        .lean(),
      Transaction.find().lean(),
      Note.find().lean(),
      Todo.find().lean(),
      Bookmark.find().lean(),
      Snippet.find().lean(),
      Category.find().lean(),
      Account.find().lean()
    ])

  // 记录备份操作
  await logAction(event, admin.id, admin.email, 'system.backup', 'system', undefined, {
    userCount: users.length,
    transactionCount: transactions.length,
    noteCount: notes.length,
    todoCount: todos.length,
    bookmarkCount: bookmarks.length,
    snippetCount: snippets.length,
    categoryCount: categories.length,
    accountCount: accounts.length
  })

  const backup = {
    exportedAt: new Date().toISOString(),
    exportedBy: admin.email,
    data: {
      users,
      transactions,
      notes,
      todos,
      bookmarks,
      snippets,
      categories,
      accounts
    }
  }

  // 设置下载 headers
  setResponseHeaders(event, {
    'Content-Type': 'application/json',
    'Content-Disposition': `attachment; filename="backup-${new Date().toISOString().split('T')[0]}.json"`
  })

  return backup
})
