import { defineStore } from 'pinia'

/** 全局 UI 状态：侧边栏折叠、窄屏抽屉 */
export const useAppStore = defineStore('app', {
  state: () => ({
    sidebarCollapsed: window.innerWidth < 1200,
    isNarrowScreen: window.innerWidth < 768,
    drawerVisible: false,
  }),
  actions: {
    toggleSidebar() {
      if (this.isNarrowScreen) {
        this.drawerVisible = !this.drawerVisible
      } else {
        this.sidebarCollapsed = !this.sidebarCollapsed
      }
    },
    closeDrawer() {
      this.drawerVisible = false
    },
    syncViewport() {
      const width = window.innerWidth
      this.isNarrowScreen = width < 768
      if (width < 1200) {
        this.sidebarCollapsed = true
      }
    },
  },
})
