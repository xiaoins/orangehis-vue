<template>
  <nav class="sidebar-menu" aria-label="主导航">
    <el-scrollbar class="sidebar-menu__scroll">
      <div v-for="group in menus" :key="group.id" class="sidebar-menu__group">
        <p v-if="group.title && !collapsed" class="sidebar-menu__group-title">
          {{ group.title }}
        </p>
        <ul>
          <li v-for="item in group.items" :key="item.id">
            <button
              type="button"
              class="sidebar-menu__item"
              :class="{
                'is-active': item.routeName && item.routeName === activeRouteName,
                'is-planned': item.status !== 'ready',
                'is-collapsed': collapsed,
                'is-open': hasTabs(item) && isExpanded(item) && !collapsed,
              }"
              :aria-current="item.routeName === activeRouteName ? 'page' : undefined"
              :aria-expanded="hasTabs(item) && !collapsed ? isExpanded(item) : undefined"
              :aria-controls="
                hasTabs(item) && !collapsed && isExpanded(item) ? `sidebar-sub-${item.id}` : undefined
              "
              :title="collapsed ? item.title : ''"
              @click="onItemClick(item)"
            >
              <el-icon :size="17" class="sidebar-menu__icon">
                <component :is="item.icon" />
              </el-icon>
              <template v-if="!collapsed">
                <span class="sidebar-menu__text text-ellipsis">{{ item.title }}</span>
                <span v-if="item.status !== 'ready'" class="sidebar-menu__planned">规划中</span>
                <el-icon v-else-if="hasTabs(item)" :size="12" class="sidebar-menu__arrow">
                  <ArrowDown v-if="isExpanded(item)" />
                  <ArrowRight v-else />
                </el-icon>
                <el-icon v-else :size="12" class="sidebar-menu__arrow">
                  <ArrowRight />
                </el-icon>
              </template>
            </button>
            <ul
              v-if="hasTabs(item) && isExpanded(item) && !collapsed"
              :id="`sidebar-sub-${item.id}`"
              class="sidebar-menu__sub"
            >
              <li v-for="tab in tabsOf(item)" :key="tab.id">
                <button
                  type="button"
                  class="sidebar-menu__subitem"
                  :class="{ 'is-active': isTabActive(item, tab) }"
                  :aria-current="isTabActive(item, tab) ? 'page' : undefined"
                  @click="onTabClick(item, tab)"
                >
                  <span class="sidebar-menu__dot" aria-hidden="true" />
                  <span class="sidebar-menu__text text-ellipsis">{{ tab.label }}</span>
                </button>
              </li>
            </ul>
          </li>
        </ul>
      </div>
    </el-scrollbar>

    <div class="sidebar-menu__footer">
      <button
        type="button"
        class="sidebar-menu__item sidebar-menu__collapse"
        :class="{ 'is-collapsed': collapsed }"
        :aria-label="collapsed ? '展开菜单' : '收起菜单'"
        @click="$emit('toggle')"
      >
        <el-icon :size="16" class="sidebar-menu__icon">
          <Expand v-if="collapsed" />
          <Fold v-else />
        </el-icon>
        <span v-if="!collapsed" class="sidebar-menu__text">收起菜单</span>
      </button>
    </div>
  </nav>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { ArrowDown, ArrowRight, Expand, Fold } from '@element-plus/icons-vue'

import { businessModules } from '@/business'
import { usePermissionStore } from '@/stores/permission'

const props = defineProps({
  collapsed: { type: Boolean, default: false },
})

defineEmits(['toggle'])

const route = useRoute()
const router = useRouter()
const permissionStore = usePermissionStore()

const menus = computed(() => permissionStore.visibleMenus)
const activeRouteName = computed(() => route.name)

const tabsByModule = new Map(businessModules.map((module) => [module.id, module.tabs || []]))
const tabsOf = (item) => tabsByModule.get(item.id) || []
// 只有多个页签的模块才需要二级菜单；单页签模块仍保持直接进入
const hasTabs = (item) => item.status === 'ready' && tabsOf(item).length > 1

const expandedId = ref('')
const activeTabId = computed(() => {
  const tabs = tabsByModule.get(activeRouteName.value) || []
  if (!tabs.length) return ''
  const current = String(route.query.tab || '')
  return tabs.some((tab) => tab.id === current) ? current : tabs[0].id
})

function isExpanded(item) {
  return expandedId.value === item.id
}

function isTabActive(item, tab) {
  return item.routeName === activeRouteName.value && tab.id === activeTabId.value
}

// 进入模块时自动展开其子菜单；用户手动收起后，路由不变则保持收起
watch(
  () => [activeRouteName.value, menus.value.length],
  () => {
    const active = menus.value
      .flatMap((group) => group.items)
      .find((item) => item.routeName === activeRouteName.value)
    if (active && hasTabs(active)) expandedId.value = active.id
  },
  { immediate: true },
)

function onItemClick(item) {
  if (item.status !== 'ready') {
    ElMessage.info(`「${item.title}」模块规划中，暂未开放`)
    return
  }
  const tabs = tabsOf(item)
  if (hasTabs(item) && !props.collapsed) {
    if (expandedId.value === item.id) {
      expandedId.value = ''
      return
    }
    expandedId.value = item.id
    if (item.routeName !== activeRouteName.value) {
      router.push({ name: item.routeName, query: { tab: tabs[0].id } })
    }
    return
  }
  if (item.routeName) {
    router.push(tabs.length ? { name: item.routeName, query: { tab: tabs[0].id } } : { name: item.routeName })
  }
}

function onTabClick(item, tab) {
  expandedId.value = item.id
  if (item.routeName === activeRouteName.value && activeTabId.value === tab.id) return
  router.push({ name: item.routeName, query: { tab: tab.id } })
}
</script>

<style scoped>
.sidebar-menu {
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
}

.sidebar-menu__scroll {
  flex: 1;
}

.sidebar-menu__group {
  padding: 4px 10px 0;
}

.sidebar-menu__group-title {
  font-size: 12px;
  color: var(--text-placeholder);
  padding: 14px 10px 6px;
  white-space: nowrap;
}

.sidebar-menu__item {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 0 12px;
  height: 42px;
  margin: 2px 0;
  border: none;
  border-radius: 10px;
  background: none;
  color: var(--text-regular);
  font-size: 13.5px;
  cursor: pointer;
  white-space: nowrap;
  transition:
    background 0.2s,
    color 0.2s;
}

.sidebar-menu__item:hover {
  background: var(--orange-primary-light);
  color: var(--orange-primary);
}

.sidebar-menu__item.is-active {
  background: var(--orange-gradient);
  color: #fff;
  font-weight: 500;
  box-shadow: 0 4px 10px rgba(255, 134, 24, 0.28);
}

.sidebar-menu__item.is-planned {
  color: var(--text-placeholder);
}

.sidebar-menu__item.is-collapsed {
  justify-content: center;
  padding: 0;
}

.sidebar-menu__icon {
  flex-shrink: 0;
}

.sidebar-menu__text {
  flex: 1;
  text-align: left;
  overflow: hidden;
  text-overflow: ellipsis;
}

.sidebar-menu__planned {
  font-size: 11px;
  color: var(--text-placeholder);
  background: #f4f5f7;
  border-radius: 4px;
  padding: 1px 5px;
  transform: scale(0.92);
}

.sidebar-menu__arrow {
  color: var(--text-placeholder);
}

.sidebar-menu__item.is-active .sidebar-menu__arrow {
  color: #fff;
}

.sidebar-menu__sub {
  margin: 0 0 4px;
  padding: 0;
  list-style: none;
}

.sidebar-menu__subitem {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  height: 34px;
  padding: 0 12px 0 44px;
  border: none;
  border-radius: 8px;
  background: none;
  color: var(--text-secondary);
  font-size: 12.5px;
  text-align: left;
  white-space: nowrap;
  cursor: pointer;
  transition:
    background 0.2s,
    color 0.2s;
}

.sidebar-menu__subitem:hover {
  background: var(--orange-primary-light);
  color: var(--orange-primary);
}

.sidebar-menu__subitem.is-active {
  background: var(--orange-primary-light);
  color: var(--orange-primary);
  font-weight: 600;
}

.sidebar-menu__dot {
  flex-shrink: 0;
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: currentColor;
  opacity: 0.55;
}

.sidebar-menu__subitem.is-active .sidebar-menu__dot {
  opacity: 1;
}

.sidebar-menu__footer {
  padding: 8px 10px 14px;
  border-top: 1px solid var(--border-color);
}
</style>
