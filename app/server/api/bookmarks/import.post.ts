import { Bookmark } from '~/server/models'
import { requireAuth } from '~/server/utils/auth'

interface ImportBookmark {
  url: string
  title?: string
  description?: string
  category?: string
  notes?: string
  createdAt?: string
}

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const body = await readBody(event)

  if (!body.bookmarks || !Array.isArray(body.bookmarks)) {
    throw createError({
      statusCode: 400,
      message: '无效的导入数据格式'
    })
  }

  const bookmarks = body.bookmarks as ImportBookmark[]
  const results = {
    imported: 0,
    skipped: 0,
    errors: [] as string[]
  }

  // Fetch existing bookmark URLs for this user to check duplicates
  const existingBookmarks = await Bookmark.find({ userId: user.id }, { url: 1 }).lean()
  const existingUrls = new Set(existingBookmarks.map((b) => b.url))

  for (const [index, bookmark] of bookmarks.entries()) {
    try {
      // Validate URL
      if (!bookmark.url || typeof bookmark.url !== 'string') {
        results.errors.push(`第 ${index + 1} 项：缺少有效的 URL`)
        continue
      }

      // Validate URL format
      try {
        new URL(bookmark.url)
      } catch {
        results.errors.push(`第 ${index + 1} 项：URL 格式无效 (${bookmark.url})`)
        continue
      }

      // Check for duplicates
      if (existingUrls.has(bookmark.url)) {
        results.skipped++
        continue
      }

      // Create bookmark
      await Bookmark.create({
        userId: user.id,
        url: bookmark.url,
        title: bookmark.title || bookmark.url,
        description: bookmark.description || '',
        category: bookmark.category || '默认',
        notes: bookmark.notes || '',
        favicon: '',
        image: '',
        visitCount: 0
      })

      // Add to existing URLs set to prevent duplicates within import
      existingUrls.add(bookmark.url)
      results.imported++
    } catch (error) {
      console.error('导入书签失败:', error)
      results.errors.push(`第 ${index + 1} 项：保存失败`)
    }
  }

  return results
})
