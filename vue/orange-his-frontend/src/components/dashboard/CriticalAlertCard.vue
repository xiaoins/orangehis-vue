<template>
  <section class="app-card">
    <header class="app-card__header">
      <h2 class="app-card__title">危急值提醒</h2>
      <button type="button" class="app-card__more" @click="onMore">
        更多 <el-icon :size="12"><ArrowRight /></el-icon>
      </button>
    </header>

    <div class="app-card__body">
      <AppLoading v-if="status === 'loading'" />
      <AppError v-else-if="status === 'error'" :message="errorMessage" @retry="$emit('retry')" />
      <AppEmpty v-else-if="status === 'empty'" text="暂无危急值提醒" />

      <ul v-else class="alert-card">
        <li v-for="item in data.items" :key="item.id" class="alert-card__row">
          <span class="alert-card__level">{{ levelText(item.level) }}</span>
          <div class="alert-card__main">
            <p class="alert-card__line">
              <span class="alert-card__patient">
                {{ item.patientName }} {{ item.gender }} {{ item.age }}岁
              </span>
              <span class="alert-card__result">
                {{ item.item }}：<b>{{ item.result }}</b> {{ item.unit }}
              </span>
            </p>
            <p class="alert-card__meta">{{ item.department }} · {{ item.time }}</p>
          </div>
          <span class="status-pill status-pill--danger">{{ statusText(item.status) }}</span>
        </li>
      </ul>
    </div>
  </section>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { ArrowRight } from '@element-plus/icons-vue'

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

/** 危急等级与处置状态由后端业务规则提供，前端不做临床判断 */
const LEVEL_MAP = {
  CRITICAL: '危急',
  URGENT: '紧急',
}

const STATUS_MAP = {
  PENDING: '待处理',
  CONFIRMED: '已确认',
  HANDLED: '已处理',
}

function levelText(level) {
  return LEVEL_MAP[level] || level
}

function statusText(status) {
  return STATUS_MAP[status] || status
}

function onMore() {
  router.push({ name: 'lis' })
}
</script>

<style scoped>
.alert-card {
  display: flex;
  flex-direction: column;
}

.alert-card__row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 0;
  border-bottom: 1px solid #f6f7f9;
}

.alert-card__row:last-child {
  border-bottom: none;
}

.alert-card__level {
  flex-shrink: 0;
  font-size: 12px;
  font-weight: 600;
  color: var(--danger-color);
  background: rgba(229, 72, 77, 0.1);
  border-radius: 6px;
  padding: 3px 8px;
}

.alert-card__main {
  flex: 1;
  min-width: 0;
}

.alert-card__line {
  display: flex;
  align-items: baseline;
  gap: 12px;
  font-size: 13px;
}

.alert-card__patient {
  color: var(--text-primary);
  white-space: nowrap;
}

.alert-card__result {
  color: var(--danger-color);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.alert-card__meta {
  margin-top: 3px;
  font-size: 12px;
  color: var(--text-placeholder);
}
</style>
