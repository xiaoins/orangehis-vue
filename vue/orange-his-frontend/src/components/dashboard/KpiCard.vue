<template>
  <div class="kpi-card app-card" role="button" tabindex="0" @click="onClick" @keydown.enter="onClick">
    <span class="kpi-card__icon" :style="{ background: meta.bg, color: meta.color }">
      <el-icon :size="22"><component :is="meta.icon" /></el-icon>
    </span>

    <div class="kpi-card__main">
      <p class="kpi-card__label">{{ item.label }}</p>
      <p class="kpi-card__value">
        {{ displayValue }}
        <span v-if="item.key === 'bedOccupancyRate'" class="kpi-card__ring" aria-hidden="true">
          <svg viewBox="0 0 40 40">
            <circle cx="20" cy="20" r="16" fill="none" stroke="#eceff3" stroke-width="5" />
            <circle
              cx="20"
              cy="20"
              r="16"
              fill="none"
              stroke="#16a779"
              stroke-width="5"
              stroke-linecap="round"
              :stroke-dasharray="`${ringLength} 999`"
              transform="rotate(-90 20 20)"
            />
          </svg>
        </span>
      </p>
      <p class="kpi-card__comparison">
        <template v-if="item.comparison">
          {{ item.comparison.label }}
          <span
            class="kpi-card__delta"
            :class="item.comparison.direction === 'down' ? 'is-down' : 'is-up'"
          >
            <el-icon :size="10">
              <CaretBottom v-if="item.comparison.direction === 'down'" />
              <CaretTop v-else />
            </el-icon>
            {{ item.comparison.percentage }}%
          </span>
        </template>
        <template v-else>暂无对比</template>
      </p>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import {
  CaretBottom,
  CaretTop,
  Coin,
  DataAnalysis,
  FirstAidKit,
  OfficeBuilding,
  User,
  Odometer,
} from '@element-plus/icons-vue'

import { formatMoney, formatNumber } from '@/utils/format'

const props = defineProps({
  item: { type: Object, required: true },
})
const emit = defineEmits(['open'])

const META = {
  outpatientCount: { icon: User, color: '#ff8618', bg: '#fff3e6' },
  inpatientCount: { icon: OfficeBuilding, color: '#3b82f6', bg: '#eaf2ff' },
  bedOccupancyRate: { icon: Odometer, color: '#16a779', bg: '#e8f8f2' },
  surgeryCount: { icon: FirstAidKit, color: '#8b5cf6', bg: '#f3ecff' },
  labCount: { icon: DataAnalysis, color: '#e9a23b', bg: '#fdf3e3' },
  todayRevenue: { icon: Coin, color: '#f43f5e', bg: '#ffeef2' },
}

const meta = computed(() => META[props.item.key] || META.outpatientCount)

const displayValue = computed(() => {
  if (props.item.key === 'todayRevenue') return formatMoney(props.item.value)
  if (props.item.key === 'bedOccupancyRate') return `${props.item.value}%`
  return formatNumber(props.item.value)
})

const ringLength = computed(() => {
  const circumference = 2 * Math.PI * 16
  return (circumference * Number(props.item.value || 0)) / 100
})

function onClick() {
  emit('open', props.item)
}
</script>

<style scoped>
.kpi-card {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 20px;
  cursor: pointer;
  transition: box-shadow 0.2s;
}

.kpi-card:hover {
  box-shadow: var(--card-shadow-hover);
}

.kpi-card__icon {
  width: 52px;
  height: 52px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.kpi-card__main {
  min-width: 0;
}

.kpi-card__label {
  font-size: 13px;
  color: var(--text-secondary);
  white-space: nowrap;
}

.kpi-card__value {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 26px;
  font-weight: 700;
  color: var(--text-primary);
  line-height: 1.35;
  font-variant-numeric: tabular-nums;
}

.kpi-card__ring svg {
  width: 40px;
  height: 40px;
}

.kpi-card__comparison {
  font-size: 12px;
  color: var(--text-secondary);
  white-space: nowrap;
}

.kpi-card__delta {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  font-weight: 600;
}

.kpi-card__delta.is-up {
  color: var(--danger-color);
}

.kpi-card__delta.is-down {
  color: var(--success-color);
}
</style>
