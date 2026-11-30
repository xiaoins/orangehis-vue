import { usePermissionStore } from '@/stores/permission'

/** 前端展示层权限判断（安全边界在后端） */
export function usePermission() {
  const permissionStore = usePermissionStore()
  return {
    hasPermission: permissionStore.hasPermission,
  }
}
