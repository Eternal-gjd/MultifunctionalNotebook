export default defineNuxtRouteMiddleware(async (_to) => {
  const { status, data } = useAuth()

  if (status.value !== 'authenticated') {
    return navigateTo('/auth/login')
  }

  const user = data.value?.user as { role?: string } | undefined
  if (user?.role !== 'admin') {
    return navigateTo('/dashboard')
  }
})
