import { PERMISSIONS } from '@/constants/permissions'
import { MENU_GROUPS } from '@/constants/dashboard'

const moduleRoutes = MENU_GROUPS.flatMap((group) => group.items)
  .filter((item) => item.id !== 'dashboard' && item.status === 'ready')
  .map((item) => ({
    path: item.id,
    name: item.routeName,
    component: () => import('@/views/business/ModuleView.vue'),
    meta: { title: item.title, permission: item.permission },
  }))

export const routes = [
  {
    path: '/',
    name: 'splash',
    component: () => import('@/views/splash/SplashView.vue'),
    meta: { title: 'Orange 医疗系统', public: true },
  },
  {
    path: '/login',
    name: 'login',
    component: () => import('@/views/login/LoginView.vue'),
    meta: { title: '登录', public: true },
  },
  {
    path: '/',
    component: () => import('@/layouts/MainLayout.vue'),
    children: [
      {
        path: 'dashboard',
        name: 'dashboard',
        component: () => import('@/views/dashboard/DashboardView.vue'),
        meta: { title: '工作台', permission: PERMISSIONS.DASHBOARD_VIEW },
      },
      ...moduleRoutes,
      {
        path: 'applications',
        name: 'applications',
        component: () => import('@/views/business/AppDirectory.vue'),
        meta: { title: '更多应用' },
      },
      { path: 'patients', redirect: { name: 'outpatient', query: { tab: 'patients' } } },
      { path: 'registration', redirect: { name: 'outpatient', query: { tab: 'registration' } } },
      { path: 'departments', redirect: { name: 'system-manage', query: { tab: 'departments' } } },
      { path: 'doctors', redirect: { name: 'system-manage', query: { tab: 'doctors' } } },
      { path: 'system/users', redirect: { name: 'system-manage', query: { tab: 'users' } } },
    ],
  },
  {
    path: '/403',
    name: 'forbidden',
    component: () => import('@/views/error/ForbiddenView.vue'),
    meta: { title: '无权限', public: true },
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('@/views/error/NotFoundView.vue'),
    meta: { title: '页面不存在', public: true },
  },
]
