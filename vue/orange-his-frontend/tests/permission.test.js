import { describe, expect, it } from 'vitest'

import { filterMenusByPermission, filterQuickActionsByPermission } from '@/constants/dashboard'
import { PERMISSIONS } from '@/constants/permissions'

describe('权限过滤（展示层）', () => {
  it('拥有全部权限时可见工作台与全部菜单', () => {
    const menus = filterMenusByPermission(() => true)
    const allItems = menus.flatMap((group) => group.items)
    expect(allItems.some((item) => item.id === 'dashboard')).toBe(true)
    expect(menus.length).toBeGreaterThan(1)
  })

  it('无工作台权限时不可见工作台入口', () => {
    const menus = filterMenusByPermission(() => false)
    const allItems = menus.flatMap((group) => group.items)
    expect(allItems.some((item) => item.id === 'dashboard')).toBe(false)
  })

  it('快捷入口按权限过滤', () => {
    const actions = filterQuickActionsByPermission(
      (code) => code === PERMISSIONS.PATIENT_READ,
    )
    expect(actions.some((item) => item.id === 'patient-search')).toBe(true)
    expect(actions.some((item) => item.id === 'registration')).toBe(false)
    // 无权限要求的入口始终可见
    expect(actions.some((item) => item.id === 'more-apps')).toBe(true)
  })
})
