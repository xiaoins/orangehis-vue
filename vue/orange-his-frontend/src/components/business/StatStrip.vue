<script setup>
import { computed } from 'vue'
import { CircleCheck, DataAnalysis, TrendCharts, Warning } from '@element-plus/icons-vue'

const props = defineProps({
  items: { type: Array, default: () => [] },
  loading: Boolean,
})
const tones = {
  orange: { color: 'var(--orange-primary)', icon: TrendCharts },
  green: { color: 'var(--success-color)', icon: CircleCheck },
  blue: { color: 'var(--info-color)', icon: DataAnalysis },
  red: { color: 'var(--danger-color)', icon: Warning },
}
const cards = computed(() => props.loading && !props.items.length
  ? Array.from({ length: 4 }, (_, index) => ({ label: `统计项 ${index + 1}` }))
  : props.items)
function metadata(tone) {
  return tones[tone] || tones.orange
}
function displayValue(value) {
  if (value == null || value === '') return '暂无数据'
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value.toLocaleString('zh-CN', { maximumFractionDigits: 20 }) : '暂无数据'
  }
  return String(value)
}
</script>

<template>
  <section class="stat-strip" aria-label="业务统计" :aria-busy="loading">
    <div class="stat-grid">
      <article
v-for="(item, index) in cards" :key="`${item.label}-${index}`"
        class="stat-card" :style="{ '--stat-tone': metadata(item.tone).color }">
        <template v-if="loading">
          <el-skeleton :animated="false" aria-hidden="true">
            <template #template>
              <el-skeleton-item variant="text" class="skeleton-label" />
              <el-skeleton-item variant="h1" class="skeleton-value" />
              <el-skeleton-item variant="text" class="skeleton-hint" />
            </template>
          </el-skeleton>
        </template>
        <template v-else>
          <div class="stat-heading">
            <h3 class="stat-label">{{ item.label }}</h3>
            <span class="stat-icon" aria-hidden="true">
              <el-icon :size="19"><component :is="metadata(item.tone).icon" /></el-icon>
            </span>
          </div>
          <p class="stat-number">
            <strong>{{ displayValue(item.value) }}</strong>
            <span v-if="item.unit" class="stat-unit">{{ item.unit }}</span>
          </p>
          <p v-if="item.hint" class="stat-hint">{{ item.hint }}</p>
        </template>
      </article>
    </div>
    <span v-if="loading" class="sr-only" role="status">正在加载统计数据</span>
    <p v-else-if="!items.length" class="stat-empty" role="status">暂无统计数据。</p>
  </section>
</template>

<style scoped>
.stat-strip {
  min-width: 0;
  container-type: inline-size;
}
.stat-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 16px;
}
.stat-card {
  min-width: 0;
  padding: 20px;
  border: 1px solid var(--border-color);
  border-top: 3px solid var(--orange-primary);
  border-radius: var(--card-radius);
  background: var(--card-background);
  box-shadow: var(--card-shadow);
}
.stat-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.stat-label {
  margin: 0;
  font-size: 13px;
  font-weight: 500;
  line-height: 1.6;
  color: var(--text-secondary);
  overflow-wrap: anywhere;
}
.stat-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  flex-shrink: 0;
  border-radius: var(--el-border-radius-base);
  color: var(--stat-tone);
  background: var(--page-background);
}
.stat-number {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 6px;
  margin: 12px 0 0;
  color: var(--text-primary);
  line-height: 1.3;
  font-variant-numeric: tabular-nums;
}
.stat-number strong {
  min-width: 0;
  font-size: clamp(24px, 3cqi, 30px);
  font-weight: 700;
  overflow-wrap: anywhere;
}
.stat-unit { font-size: 13px; color: var(--text-secondary); overflow-wrap: anywhere; }
.stat-hint {
  margin: 10px 0 0;
  font-size: 12px;
  line-height: 1.7;
  color: var(--text-secondary);
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
.skeleton-label { display: block; width: 45%; height: 18px; }
.skeleton-value { display: block; width: 64%; height: 32px; margin-top: 16px; }
.skeleton-hint { display: block; width: 78%; height: 14px; margin-top: 12px; }
.stat-empty { margin: 0; padding: 20px; color: var(--text-secondary); text-align: center; }
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
@container (min-width: 480px) {
  .stat-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@container (min-width: 960px) {
  .stat-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
}
</style>
