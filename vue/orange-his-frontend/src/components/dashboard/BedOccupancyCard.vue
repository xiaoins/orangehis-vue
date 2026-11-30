<template>
  <section class="app-card">
    <header class="app-card__header">
      <h2 class="app-card__title">床位使用情况</h2>
    </header>

    <div class="app-card__body">
      <AppLoading v-if="status === 'loading'" />
      <AppError v-else-if="status === 'error'" :message="errorMessage" @retry="$emit('retry')" />
      <AppEmpty v-else-if="status === 'empty'" text="暂无床位数据" />

      <div v-else class="bed-card">
        <div class="bed-card__chart">
          <VChart :option="chartOption" height="190px" />
          <div class="bed-card__center">
            <span class="bed-card__center-label">总床位</span>
            <span class="bed-card__center-value">{{ data.total }}张</span>
          </div>
        </div>

        <ul class="bed-card__legend">
          <li v-for="item in legendItems" :key="item.status" class="bed-card__legend-row">
            <span class="bed-card__dot" :style="{ background: item.color }" />
            <span class="bed-card__legend-label">{{ item.label }}</span>
            <span class="bed-card__legend-value">
              {{ item.count }}（{{ percentage(item.count) }}）
            </span>
          </li>
        </ul>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed } from 'vue'

import AppLoading from '@/components/common/AppLoading.vue'
import AppError from '@/components/common/AppError.vue'
import AppEmpty from '@/components/common/AppEmpty.vue'
import VChart from '@/components/common/VChart.vue'

const STATUS_COLORS = {
  used: '#ff8618',
  idle: '#16a779',
  maintenance: '#e9a23b',
}

const props = defineProps({
  status: { type: String, default: 'loading' },
  data: { type: Object, default: null },
  errorMessage: { type: String, default: '' },
})

defineEmits(['retry'])

const legendItems = computed(() =>
  (props.data?.items || []).map((item) => ({
    ...item,
    color: STATUS_COLORS[item.status] || '#a8abb2',
  })),
)

const chartOption = computed(() => ({
  tooltip: {
    trigger: 'item',
    formatter: (param) => `${param.name}：${param.value} 张`,
  },
  series: [
    {
      type: 'pie',
      radius: ['72%', '92%'],
      center: ['50%', '50%'],
      avoidLabelOverlap: true,
      label: { show: false },
      itemStyle: { borderRadius: 6, borderColor: '#fff', borderWidth: 3 },
      data: legendItems.value.map((item) => ({
        name: item.label,
        value: item.count,
        itemStyle: { color: item.color },
      })),
    },
  ],
}))

function percentage(count) {
  const total = props.data?.total || 0
  if (total === 0) return '0%'
  return `${((count / total) * 100).toFixed(1)}%`
}
</script>

<style scoped>
.bed-card {
  display: flex;
  align-items: center;
  gap: 8px;
}

.bed-card__chart {
  position: relative;
  width: 58%;
  flex-shrink: 0;
}

.bed-card__center {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  pointer-events: none;
}

.bed-card__center-label {
  font-size: 12px;
  color: var(--text-secondary);
}

.bed-card__center-value {
  font-size: 22px;
  font-weight: 700;
  color: var(--text-primary);
}

.bed-card__legend {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.bed-card__legend-row {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
}

.bed-card__dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  flex-shrink: 0;
}

.bed-card__legend-label {
  color: var(--text-regular);
}

.bed-card__legend-value {
  margin-left: auto;
  color: var(--text-secondary);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
</style>
