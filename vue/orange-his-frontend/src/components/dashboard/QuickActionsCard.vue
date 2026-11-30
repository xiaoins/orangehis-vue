<template>
  <section class="app-card">
    <header class="app-card__header">
      <h2 class="app-card__title">快捷入口</h2>
    </header>

    <div class="app-card__body">
      <ul class="quick-actions">
        <li v-for="item in actions" :key="item.id">
          <button
            type="button"
            class="quick-actions__item"
            @click="onAction(item)"
          >
            <span
              class="quick-actions__icon"
              :style="{ background: item.bg, color: item.color }"
            >
              <el-icon :size="24"><component :is="item.icon" /></el-icon>
            </span>
            <span class="quick-actions__title">{{ item.title }}</span>
          </button>
        </li>
      </ul>
    </div>
  </section>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'

import { usePermissionStore } from '@/stores/permission'

const permissionStore = usePermissionStore()
const router = useRouter()
const actions = computed(() => permissionStore.visibleQuickActions)

function onAction(item) {
  if (item.to) router.push(item.to)
}
</script>

<style scoped>
.quick-actions {
  display: grid;
  grid-template-columns: repeat(12, 1fr);
  gap: 8px;
}

.quick-actions__item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  width: 100%;
  border: none;
  background: none;
  cursor: pointer;
  padding: 8px 4px;
  border-radius: 12px;
  transition: background 0.2s;
}

.quick-actions__item:hover {
  background: var(--page-background);
}

.quick-actions__icon {
  width: 56px;
  height: 56px;
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.quick-actions__title {
  font-size: 12.5px;
  color: var(--text-regular);
  white-space: nowrap;
}

@media (max-width: 1440px) {
  .quick-actions {
    grid-template-columns: repeat(6, 1fr);
    row-gap: 18px;
  }
}

@media (max-width: 768px) {
  .quick-actions {
    grid-template-columns: repeat(4, 1fr);
  }
}

@media (max-width: 480px) {
  .quick-actions {
    grid-template-columns: repeat(3, 1fr);
  }
}
</style>
