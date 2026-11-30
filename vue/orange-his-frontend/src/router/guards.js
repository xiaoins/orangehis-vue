import { useUserStore } from '@/stores/user'

/**
 * 路由守卫：认证校验、登录页重定向、用户信息懒加载、
 * 前端体验层权限校验（安全边界仍在后端）。
 */
export function setupGuards(router) {
  router.beforeEach(async (to) => {
    const userStore = useUserStore()

    document.title = to.meta.title
      ? `${to.meta.title} - Orange-HIS 医疗系统`
      : 'Orange-HIS 医疗系统'

    if (to.meta.public) {
      // 已登录用户访问登录页时直接进入工作台
      if (to.name === 'login' && userStore.isAuthenticated) {
        return { name: 'dashboard' }
      }
      return true
    }

    if (!userStore.isAuthenticated) {
      return { name: 'login', query: { redirect: to.fullPath } }
    }

    // 已持有令牌但无用户信息时（如刷新页面）拉取一次
    if (!userStore.profile) {
      try {
        await userStore.fetchProfile()
      } catch {
        userStore.reset()
        return { name: 'login', query: { redirect: to.fullPath } }
      }
    }

    if (to.meta.permission && !userStore.permissions.includes(to.meta.permission)) {
      return { name: 'forbidden' }
    }

    return true
  })
}
