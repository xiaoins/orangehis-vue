<template>
  <section class="app-card trend-card">
    <header class="app-card__header">
      <h2 class="app-card__title">门诊就诊趋势</h2>
      <div class="trend-card__ranges" role="tablist" aria-label="时间范围">
        <button
          v-for="item in ranges"
          :key="item.value"
          type="button"
          role="tab"
          :aria-selected="range === item.value"
          class="trend-card__range"
          :class="{ 'is-active': range === item.value }"
          @click="$emit('update:range', item.value)"
        >
          {{ item.label }}
        </button>
      </div>
    </header>

    <div class="app-card__body">
      <AppLoading v-if="status === 'loading'" />
      <AppError v-else-if="status === 'error'" :message="errorMessage" @retry="$emit('retry')" />
      <AppEmpty v-else-if="status === 'empty'" text="暂无门诊趋势数据" />
      <VChart v-else :option="chartOption" height="282px" />
    </div>
  </section>
</template>

<script setup>
import { computed } from 'vue'

import AppLoading from '@/components/common/AppLoading.vue'
import AppError from '@/components/common/AppError.vue'
import AppEmpty from '@/components/common/AppEmpty.vue'
import VChart from '@/components/common/VChart.vue'
import { formatMonthDay } from '@/utils/date'

const props = defineProps({
  status: { type: String, default: 'loading' },
  data: { type: Object, default: null },
  errorMessage: { type: String, default: '' },
  range: { type: String, default: '7d' },
})

defineEmits(['retry', 'update:range'])

const ranges = [
  { label: '近7天', value: '7d' },
  { label: '近30天', value: '30d' },
  { label: '近90天', value: '90d' },
]

const chartOption = computed(() => {
  const points = props.data?.points || []
  return {
    grid: { left: 8, right: 16, top: 24, bottom: 8, containLabel: true },
    tooltip: {
      trigger: 'axis',
      formatter(params) {
        const point = params[0]
        return `${point.axisValue}<br/>门诊人数：<b>${point.data}</b>`
      },
    },
    xAxis: {
      type: 'category',
      data: points.map((point) => formatMonthDay(point.date)),
      boundaryGap: false,
      axisLine: { lineStyle: { color: '#edf0f4' } },
      axisTick: { show: false },
      axisLabel: { color: '#a8abb2', fontSize: 11 },
    },
    yAxis: {
      type: 'value',
      splitLine: { lineStyle: { color: '#f2f4f7' } },
      axisLabel: { color: '#a8abb2', fontSize: 11 },
    },
    series: [
      {
        type: 'line',
        smooth: true,
        symbol: 'circle',
        symbolSize: 7,
        data: points.map((point) => point.value),
        lineStyle: { color: '#ff8618', width: 2.5 },
        itemStyle: { color: '#ff8618', borderColor: '#fff', borderWidth: 2 },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(255, 134, 24, 0.18)' },
              { offset: 1, color: 'rgba(255, 134, 24, 0.01)' },
            ],
          },
        },
      },
    ],
  }
})
</script>

<style scoped>
.trend-card__ranges {
  display: flex;
  gap: 4px;
}

.trend-card__range {
  border: none;
  background: none;
  font-size: 12.5px;
  color: var(--text-secondary);
  padding: 4px 10px;
  border-radius: 999px;
  cursor: pointer;
}

.trend-card__range.is-active {
  color: var(--orange-primary);
  background: var(--orange-primary-light);
  font-weight: 500;
}
</style>
