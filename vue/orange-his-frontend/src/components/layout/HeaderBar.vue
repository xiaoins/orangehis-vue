<template>
  <header class="header-bar">
    <div class="header-bar__left">
      <button
        type="button"
        class="header-bar__icon-btn"
        aria-label="折叠或展开菜单"
        @click="appStore.toggleSidebar()"
      >
        <el-icon :size="18"><Menu /></el-icon>
      </button>
      <h1 class="header-bar__title">{{ route.meta.title || '工作台' }}</h1>
    </div>

    <div class="header-bar__center">
      <GlobalSearch />
    </div>

    <div class="header-bar__right">
      <OrganizationSwitcher class="header-bar__switcher" />
      <DepartmentSwitcher class="header-bar__switcher" />
      <NotificationButton />
      <button
        type="button"
        class="header-bar__icon-btn"
        aria-label="全屏"
        @click="onFullscreen"
      >
        <el-icon :size="18"><FullScreen /></el-icon>
      </button>
      <UserMenu />
    </div>
  </header>
</template>

<script setup>
import { useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { FullScreen, Menu } from '@element-plus/icons-vue'

import GlobalSearch from './GlobalSearch.vue'
import OrganizationSwitcher from './OrganizationSwitcher.vue'
import DepartmentSwitcher from './DepartmentSwitcher.vue'
import NotificationButton from './NotificationButton.vue'
import UserMenu from './UserMenu.vue'

import { useAppStore } from '@/stores/app'
import { useFullscreen } from '@/composables/useFullscreen'

const route = useRoute()
const appStore = useAppStore()
const { toggle } = useFullscreen()

async function onFullscreen() {
  try {
    await toggle()
  } catch {
    ElMessage.warning('当前浏览器不支持或已阻止全屏操作')
  }
}
</script>

<style scoped>
.header-bar {
  display: flex;
  align-items: center;
  gap: 16px;
  height: var(--header-height);
  padding: 0 22px;
  background: var(--card-background);
  border-bottom: 1px solid var(--border-color);
}

.header-bar__left {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.header-bar__title {
  font-size: 17px;
  font-weight: 600;
  color: var(--orange-primary);
  white-space: nowrap;
}

.header-bar__center {
  flex: 1;
  display: flex;
  justify-content: center;
  min-width: 0;
}

.header-bar__right {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.header-bar__icon-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;
  border: none;
  border-radius: 10px;
  background: none;
  color: var(--text-regular);
  cursor: pointer;
}

.header-bar__icon-btn:hover {
  background: var(--page-background);
  color: var(--orange-primary);
}

@media (max-width: 992px) {
  .header-bar__switcher {
    display: none;
  }
}

@media (max-width: 768px) {
  .header-bar {
    padding: 0 12px;
    gap: 8px;
  }
}
</style>
