<template>
  <section class="app-card">
    <header class="app-card__header">
      <h2 class="app-card__title">系统消息</h2>
      <button type="button" class="app-card__more" @click="onMore">
        更多 <el-icon :size="12"><ArrowRight /></el-icon>
      </button>
    </header>

    <div class="app-card__body">
      <AppLoading v-if="status === 'loading'" />
      <AppError v-else-if="status === 'error'" :message="errorMessage" @retry="$emit('retry')" />
      <AppEmpty v-else-if="status === 'empty'" text="暂无系统消息" />

      <ul v-else class="message-card">
        <li v-for="item in data.items" :key="item.id" class="message-card__row">
          <span
            class="message-card__icon"
            :style="{ background: typeMeta(item.type).bg, color: typeMeta(item.type).color }"
          >
            <el-icon :size="15"><component :is="typeMeta(item.type).icon" /></el-icon>
          </span>
          <div class="message-card__main">
            <p class="message-card__title">
              <span class="text-ellipsis">{{ item.title }}</span>
              <span v-if="!item.read" class="message-card__unread" aria-label="未读" />
            </p>
            <p class="message-card__summary text-ellipsis" :title="item.summary">
              {{ item.summary }}
            </p>
          </div>
          <span class="message-card__time">{{ item.time }}</span>
        </li>
      </ul>
    </div>
  </section>
</template>

<script setup>
import { useRouter } from 'vue-router'
import {
  ArrowRight,
  Bell,
  CircleCheck,
  Document,
  RefreshRight,
  Warning,
} from '@element-plus/icons-vue'

import AppLoading from '@/components/common/AppLoading.vue'
import AppError from '@/components/common/AppError.vue'
import AppEmpty from '@/components/common/AppEmpty.vue'

defineProps({
  status: { type: String, default: 'loading' },
  data: { type: Object, default: null },
  errorMessage: { type: String, default: '' },
})

defineEmits(['retry'])
const router = useRouter()

const TYPE_MAP = {
  update: { icon: RefreshRight, color: '#ff8618', bg: '#fff3e6' },
  policy: { icon: Bell, color: '#3b82f6', bg: '#eaf2ff' },
  incident: { icon: Warning, color: '#e5484d', bg: '#fdecec' },
  backup: { icon: CircleCheck, color: '#16a779', bg: '#e8f8f2' },
  log: { icon: Document, color: '#8b5cf6', bg: '#f3ecff' },
}

function typeMeta(type) {
  return TYPE_MAP[type] || TYPE_MAP.log
}

function onMore() {
  router.push({ name: 'system-manage', query: { tab: 'logs' } })
}
</script>

<style scoped>
.message-card {
  display: flex;
  flex-direction: column;
}

.message-card__row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 11px 0;
  border-bottom: 1px solid #f6f7f9;
}

.message-card__row:last-child {
  border-bottom: none;
}

.message-card__icon {
  width: 32px;
  height: 32px;
  border-radius: 9px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.message-card__main {
  flex: 1;
  min-width: 0;
}

.message-card__title {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  font-weight: 500;
  color: var(--text-primary);
}

.message-card__unread {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--danger-color);
  flex-shrink: 0;
}

.message-card__summary {
  margin-top: 2px;
  font-size: 12px;
  color: var(--text-placeholder);
}

.message-card__time {
  font-size: 12px;
  color: var(--text-placeholder);
  flex-shrink: 0;
  font-variant-numeric: tabular-nums;
}
</style>
