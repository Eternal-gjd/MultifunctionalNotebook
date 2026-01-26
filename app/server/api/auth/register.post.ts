import bcrypt from 'bcryptjs'
import { User, Category, Account } from '~/server/models'

// 默认分类配置
const DEFAULT_CATEGORIES = [
  // 支出分类
  { name: '餐饮', type: 'expense', color: '#ef4444', icon: '🍔' },
  { name: '交通', type: 'expense', color: '#f97316', icon: '🚗' },
  { name: '购物', type: 'expense', color: '#eab308', icon: '🛒' },
  { name: '娱乐', type: 'expense', color: '#a855f7', icon: '🎮' },
  { name: '居住', type: 'expense', color: '#6366f1', icon: '🏠' },
  { name: '医疗', type: 'expense', color: '#ec4899', icon: '💊' },
  { name: '教育', type: 'expense', color: '#14b8a6', icon: '📚' },
  { name: '其他支出', type: 'expense', color: '#64748b', icon: '💸' },
  // 收入分类
  { name: '工资', type: 'income', color: '#22c55e', icon: '💰' },
  { name: '奖金', type: 'income', color: '#10b981', icon: '🎁' },
  { name: '投资收益', type: 'income', color: '#06b6d4', icon: '📈' },
  { name: '兼职', type: 'income', color: '#3b82f6', icon: '💼' },
  { name: '其他收入', type: 'income', color: '#8b5cf6', icon: '✨' }
]

// 默认账户配置
const DEFAULT_ACCOUNTS = [
  { name: '现金', type: 'cash', balance: 0, icon: '💵' },
  { name: '微信', type: 'other', balance: 0, icon: '💚' },
  { name: '支付宝', type: 'other', balance: 0, icon: '💙' },
  { name: '银行卡', type: 'bank', balance: 0, icon: '💳' }
]

export default defineEventHandler(async (event) => {
  const body = await readBody(event)

  const { email, password, name } = body

  if (!email || !password || !name) {
    throw createError({
      statusCode: 400,
      message: '请填写所有必填字段'
    })
  }

  if (password.length < 6) {
    throw createError({
      statusCode: 400,
      message: '密码长度至少6位'
    })
  }

  const existingUser = await User.findOne({ email: email.toLowerCase() })

  if (existingUser) {
    throw createError({
      statusCode: 400,
      message: '该邮箱已被注册'
    })
  }

  const hashedPassword = await bcrypt.hash(password, 12)

  const user = await User.create({
    email: email.toLowerCase(),
    password: hashedPassword,
    name,
    role: 'user',
    isActive: true
  })

  // 为新用户创建默认分类
  const categoryDocs = DEFAULT_CATEGORIES.map((cat) => ({
    userId: user._id,
    ...cat
  }))
  await Category.insertMany(categoryDocs)

  // 为新用户创建默认账户
  const accountDocs = DEFAULT_ACCOUNTS.map((acc) => ({
    userId: user._id,
    ...acc
  }))
  await Account.insertMany(accountDocs)

  return {
    success: true,
    message: '注册成功',
    user: {
      id: user._id.toString(),
      email: user.email,
      name: user.name,
      role: user.role
    }
  }
})
