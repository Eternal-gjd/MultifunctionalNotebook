import { requireAuth } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
  await requireAuth(event)
  const body = await readBody(event)

  if (!body.url) {
    throw createError({
      statusCode: 400,
      message: '请输入网址'
    })
  }

  let url = body.url
  if (!url.startsWith('http://') && !url.startsWith('https://')) {
    url = 'https://' + url
  }

  try {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 8000)

    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; NoteApp/1.0)'
      }
    })

    clearTimeout(timeout)

    if (!response.ok) {
      return {
        url,
        title: url,
        description: '',
        favicon: ''
      }
    }

    const html = await response.text()

    // Parse title
    let title = url
    const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i)
    if (titleMatch) {
      title = titleMatch[1].trim()
    }

    // Parse description
    let description = ''
    const descMatch =
      html.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']+)["']/i) ||
      html.match(/<meta[^>]*content=["']([^"']+)["'][^>]*name=["']description["']/i) ||
      html.match(/<meta[^>]*property=["']og:description["'][^>]*content=["']([^"']+)["']/i)
    if (descMatch) {
      description = descMatch[1].trim()
    }

    // Parse favicon
    let favicon = ''
    const urlObj = new URL(url)
    const baseUrl = `${urlObj.protocol}//${urlObj.host}`

    const iconMatch =
      html.match(/<link[^>]*rel=["'](?:shortcut )?icon["'][^>]*href=["']([^"']+)["']/i) ||
      html.match(/<link[^>]*href=["']([^"']+)["'][^>]*rel=["'](?:shortcut )?icon["']/i)
    if (iconMatch) {
      favicon = iconMatch[1]
      if (favicon.startsWith('/')) {
        favicon = baseUrl + favicon
      } else if (!favicon.startsWith('http')) {
        favicon = baseUrl + '/' + favicon
      }
    } else {
      favicon = baseUrl + '/favicon.ico'
    }

    // Parse og:image
    let image = ''
    const imageMatch =
      html.match(/<meta[^>]*property=["']og:image["'][^>]*content=["']([^"']+)["']/i) ||
      html.match(/<meta[^>]*content=["']([^"']+)["'][^>]*property=["']og:image["']/i)
    if (imageMatch) {
      image = imageMatch[1]
      if (image.startsWith('/')) {
        image = baseUrl + image
      }
    }

    return {
      url,
      title,
      description,
      favicon,
      image
    }
  } catch {
    // Fallback on error
    return {
      url,
      title: url,
      description: '',
      favicon: ''
    }
  }
})
