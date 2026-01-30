// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-01-24',
  devtools: { enabled: true },

  devServer: {
    port: Number(process.env.NUXT_PORT) || 3000
  },

  modules: ['@nuxtjs/tailwindcss', '@sidebase/nuxt-auth', '@vueuse/nuxt', '@nuxt/image'],

  auth: {
    // nuxt-auth expects the *auth API base path* here.
    // Setting this to the full origin (e.g. http://localhost:3000) makes it call /session instead of /api/auth/session.
    baseURL: '/api/auth',
    // Prevent server-side baseURL being overridden by process.env.AUTH_ORIGIN.
    // If originEnvKey is set, nuxt-auth replaces baseURL with that env var.
    // Our env var currently contains only the site origin, which would collapse requests to '/session'.
    originEnvKey: '',
    provider: {
      type: 'authjs'
    },
    globalAppMiddleware: {
      isEnabled: true,
      allow404WithoutAuth: true,
      addDefaultCallbackUrl: true
    }
  },

  tailwindcss: {
    cssPath: '~/assets/css/tailwind.css',
    configPath: 'tailwind.config.ts'
  },

  runtimeConfig: {
    authSecret: process.env.AUTH_SECRET || 'your-super-secret-key-change-in-production',
    mongodbUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/notes-platform',
    public: {
      appName: '多功能记事平台'
    }
  },

  app: {
    head: {
      title: '多功能记事平台',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: '安全的多功能记事、财务记录、密码管理平台' }
      ],
      link: [{ rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' }]
    }
  },

  typescript: {
    strict: false,
    typeCheck: false
  },

  nitro: {
    plugins: ['~/server/plugins/mongodb.ts'],
    routeRules: {
      // Static assets - cache forever (hash in filename)
      '/_nuxt/**': { headers: { 'cache-control': 'public, max-age=31536000, immutable' } },

      // API routes - no cache by default
      '/api/**': { headers: { 'cache-control': 'no-cache' } },

      // Root page - NOT prerendered (auth-gated; prerendering triggers AUTH_NO_ORIGIN warnings)
      // '/': { prerender: true },  // Disabled to avoid nuxt-auth origin issues during build

      // Admin stats can be cached briefly
      '/api/admin/stats': { cache: { maxAge: 60 } } // 1 minute cache
    }
  },

  image: {
    quality: 80,
    format: ['webp', 'png', 'jpg'],
    screens: {
      xs: 320,
      sm: 640,
      md: 768,
      lg: 1024,
      xl: 1280
    }
  }
})
