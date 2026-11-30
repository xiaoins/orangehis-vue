<template>
  <section class="app-card">
    <header class="app-card__header">
      <h2 class="app-card__title">今日手术安排</h2>
      <button type="button" class="app-card__more" @click="onMore">
        更多 <el-icon :size="12"><ArrowRight /></el-icon>
      </button>
    </header>

    <div class="app-card__body">
      <AppLoading v-if="status === 'loading'" />
      <AppError v-else-if="status === 'error'" :message="errorMessage" @retry="$emit('retry')" />
      <AppEmpty v-else-if="status === 'empty'" text="今日暂无手术安排" />

      <div v-else class="surgery-card__table-wrap">
        <table class="surgery-card__table">
          <thead>
            <tr>
              <th>手术名称</th>
              <th>患者姓名</th>
              <th>手术科室</th>
              <th>手术时间</th>
              <th>状态</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in data.items" :key="item.id">
              <td class="text-ellipsis" :title="item.name">{{ item.name }}</td>
              <td>{{ item.patientName }}</td>
              <td>{{ item.department }}</td>
              <td class="surgery-card__time">{{ item.timeRange }}</td>
              <td>
                <span class="status-pill" :class="statusClass(item.status)">
                  {{ statusText(item.status) }}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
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

/** 状态枚举由后端定义，前端只做映射展示 */
const STATUS_MAP = {
  IN_PROGRESS: { text: '进行中', class: 'status-pill--success' },
  SCHEDULED: { text: '待进行', class: 'status-pill--warning' },
  COMPLETED: { text: '已完成', class: 'status-pill--info' },
  CANCELLED: { text: '已取消', class: 'status-pill--danger' },
}

function statusText(status) {
  return STATUS_MAP[status]?.text || status
}

function statusClass(status) {
  return STATUS_MAP[status]?.class || 'status-pill--info'
}

function onMore() {
  router.push({ name: 'anesthesia' })
}
</script>

<style scoped>
.surgery-card__table-wrap {
  overflow-x: auto;
}

.surgery-card__table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
  min-width: 460px;
}

.surgery-card__table th {
  text-align: left;
  font-weight: 500;
  color: var(--text-secondary);
  padding: 8px 10px;
  border-bottom: 1px solid var(--border-color);
  white-space: nowrap;
}

.surgery-card__table td {
  padding: 13px 10px;
  color: var(--text-primary);
  border-bottom: 1px solid #f6f7f9;
  max-width: 120px;
  white-space: nowrap;
}

.surgery-card__table tr:last-child td {
  border-bottom: none;
}

.surgery-card__time {
  font-variant-numeric: tabular-nums;
}
</style>
