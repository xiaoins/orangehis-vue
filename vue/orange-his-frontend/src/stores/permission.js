import { defineStore } from 'pinia'

import { useUserStore } from './user'
import { filterMenusByPermission, filterQuickActionsByPermission } from '@/constants/dashboard'

/**
 * 权限集合与可见菜单。前端权限只负责展示层过滤，
 * 后端必须对每个受保护 API 独立校验权限与数据范围。
 */
export const usePermissionStore = defineStore('permission', {
  getters: {
    permissionSet() {
      const userStore = useUserStore()
      return new Set(userStore.permissions)
    },
    visibleMenus() {
      return filterMenusByPermission(this.hasPermission)
    },
    visibleQuickActions() {
      return filterQuickActionsByPermission(this.hasPermission)
    },
  },
  actions: {
    hasPermission(code) {
      if (!code) return true
      return this.permissionSet.has(code)
    },
  },
})
