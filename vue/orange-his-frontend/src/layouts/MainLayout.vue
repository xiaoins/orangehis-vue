<template>
  <div class="main-layout">
    <aside
      class="main-layout__sidebar"
      :class="{
        'is-collapsed': appStore.sidebarCollapsed && !appStore.isNarrowScreen,
        'is-drawer': appStore.isNarrowScreen,
        'is-drawer-open': appStore.isNarrowScreen && appStore.drawerVisible,
      }"
    >
      <BrandLogo :collapsed="appStore.sidebarCollapsed && !appStore.isNarrowScreen" />
      <SidebarMenu
        :collapsed="appStore.sidebarCollapsed && !appStore.isNarrowScreen"
        @toggle="appStore.toggleSidebar()"
      />
    </aside>

    <div
      v-if="appStore.isNarrowScreen && appStore.drawerVisible"
      class="main-layout__mask"
      @click="appStore.closeDrawer()"
    />

    <div class="main-layout__body">
      <HeaderBar />
      <main class="main-layout__content">
        <router-view v-slot="{ Component }">
          <component :is="Component" />
        </router-view>
      </main>
    </div>
  </div>
</template>

<script setup>
import { onBeforeUnmount, onMounted } from 'vue'

import BrandLogo from '@/components/layout/BrandLogo.vue'
import SidebarMenu from '@/components/layout/SidebarMenu.vue'
import HeaderBar from '@/components/layout/HeaderBar.vue'
import { useAppStore } from '@/stores/app'

const appStore = useAppStore()

function onResize() {
  appStore.syncViewport()
}

onMounted(() => window.addEventListener('resize', onResize))
onBeforeUnmount(() => window.removeEventListener('resize', onResize))
</script>

<style scoped>
.main-layout {
  display: flex;
  height: 100vh;
  overflow: hidden;
}

.main-layout__sidebar {
  width: var(--sidebar-width);
  flex-shrink: 0;
  background: var(--card-background);
  border-right: 1px solid var(--border-color);
  transition:
    width 0.25s ease,
    transform 0.25s ease;
  z-index: 100;
}

.main-layout__sidebar.is-collapsed {
  width: var(--sidebar-collapsed-width);
}

.main-layout__sidebar.is-drawer {
  position: fixed;
  left: 0;
  top: 0;
  bottom: 0;
  transform: translateX(-100%);
  width: var(--sidebar-width);
  box-shadow: 8px 0 24px rgba(23, 28, 38, 0.12);
}

.main-layout__sidebar.is-drawer-open {
  transform: translateX(0);
}

.main-layout__mask {
  position: fixed;
  inset: 0;
  background: rgba(23, 28, 38, 0.35);
  z-index: 99;
}

.main-layout__body {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.main-layout__content {
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
}
</style>
