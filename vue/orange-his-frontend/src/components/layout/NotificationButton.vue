<template>
  <el-dropdown trigger="click" placement="bottom-end" @visible-change="onVisible">
    <button type="button" class="notification-button" aria-label="通知">
      <el-badge :value="unreadCount" :hidden="unreadCount === 0" :max="99">
        <el-icon :size="19"><Bell /></el-icon>
      </el-badge>
    </button>

    <template #dropdown>
      <el-dropdown-menu class="notification-button__panel">
        <div class="notification-button__header">系统消息</div>
        <el-dropdown-item
          v-for="item in latestMessages"
          :key="item.id"
          class="notification-button__item"
        >
          <span class="notification-button__dot" :class="{ 'is-unread': !item.read }" />
          <span class="text-ellipsis">{{ item.title }}</span>
          <span class="notification-button__time">{{ item.time }}</span>
        </el-dropdown-item>
        <el-dropdown-item v-if="latestMessages.length === 0" disabled>
          暂无消息
        </el-dropdown-item>
      </el-dropdown-menu>
    </template>
  </el-dropdown>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { Bell } from '@element-plus/icons-vue'

import { fetchUnreadCountApi } from '@/api/modules/notification'
import { fetchMessagesApi } from '@/api/modules/dashboard'

const unreadCount = ref(0)
const latestMessages = ref([])

async function loadUnread() {
  try {
    const data = await fetchUnreadCountApi()
    unreadCount.value = data.count || 0
  } catch {
    // 未读数加载失败不打断页面，仅不展示角标
  }
}

async function onVisible(visible) {
  if (!visible) return
  try {
    const data = await fetchMessagesApi()
    latestMessages.value = (data.items || []).slice(0, 5)
  } catch {
    latestMessages.value = []
  }
}

onMounted(loadUnread)
</script>

<style scoped>
.notification-button {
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

.notification-button:hover {
  background: var(--page-background);
  color: var(--orange-primary);
}

.notification-button__panel {
  width: 320px;
}

.notification-button__header {
  padding: 4px 16px 8px;
  font-size: 13px;
  font-weight: 600;
  color: var(--text-primary);
}

.notification-button__item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.notification-button__dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #d4d7de;
  flex-shrink: 0;
}

.notification-button__dot.is-unread {
  background: var(--orange-primary);
}

.notification-button__time {
  margin-left: auto;
  font-size: 12px;
  color: var(--text-placeholder);
  flex-shrink: 0;
}
</style>
