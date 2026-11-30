<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { fetchBusinessOverviewApi } from '@/api/modules/business'
import { useOrganizationStore } from '@/stores/organization'
import { normalizeError } from '@/utils/error'
import AppLoading from '@/components/common/AppLoading.vue'
import AppError from '@/components/common/AppError.vue'
import AppEmpty from '@/components/common/AppEmpty.vue'
import VChart from '@/components/common/VChart.vue'
import StatStrip from './StatStrip.vue'

const organizationStore = useOrganizationStore()
const ranges = [{ value: '7d', label: '近7天' }, { value: '30d', label: '近30天' }, { value: '90d', label: '近90天' }]
const range = ref('7d')
const overview = ref(null)
const loading = ref(false)
const error = ref('')
const colors = ref({})
let requestId = 0
const number = (value) => value == null || value === '' || !Number.isFinite(Number(value)) ? null : Number(value)
const formatCount = (value) => number(value)?.toLocaleString('zh-CN') ?? '—'
const formatMoney = (value) => number(value)?.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) ?? '—'
const points = computed(() => overview.value?.points || [])
const beds = computed(() => overview.value?.beds || [])
const occupied = computed(() => beds.value.filter((bed) => bed.status === '使用中').length)
const stats = computed(() => overview.value ? [
  { label: '门诊就诊', value: number(overview.value.visits), unit: '人次', hint: '所选时段 · 当前组织范围', tone: 'orange' },
  { label: '业务收入', value: number(overview.value.revenue) === null ? null : formatMoney(overview.value.revenue), unit: '元', hint: '所选时段 · 仅演示金额', tone: 'green' },
  { label: '在院患者', value: number(overview.value.inpatients), unit: '人', hint: '当前在院 · 不随时段累计', tone: 'blue' },
  { label: '床位使用率', value: beds.value.length ? (occupied.value / beds.value.length * 100).toFixed(1) : null, unit: '%',
    hint: beds.value.length ? `当前使用 ${occupied.value} / ${beds.value.length} 张床位` : '当前范围暂无床位数据', tone: 'red' },
] : [])

async function loadOverview() {
  const current = ++requestId
  loading.value = true
  error.value = ''
  overview.value = null
  try {
    const result = await fetchBusinessOverviewApi({ ...organizationStore.scope, range: range.value })
    if (current === requestId) overview.value = result
  } catch (cause) {
    if (current === requestId) error.value = normalizeError(cause).message
  } finally {
    if (current === requestId) loading.value = false
  }
}
watch([range, () => organizationStore.scope], loadOverview, { immediate: true, deep: true, flush: 'sync' })
onBeforeUnmount(() => { requestId += 1 })
onMounted(() => {
  // Canvas 不能解析 var()，读取全局设计变量的实际颜色。
  const style = getComputedStyle(document.documentElement)
  const tokens = { orange: '--orange-primary', success: '--success-color', info: '--info-color', warning: '--warning-color',
    text: '--text-primary', secondary: '--text-secondary', border: '--border-color', background: '--card-background' }
  colors.value = Object.fromEntries(Object.entries(tokens).map(([key, token]) => [key, style.getPropertyValue(token).trim()]))
})
const departments = computed(() => (overview.value?.departments || [])
  .filter((item) => number(item.value) !== null && number(item.value) >= 0)
  .map((item) => ({ ...item, value: number(item.value) }))
  .sort((a, b) => b.value - a.value))
const maxDepartment = computed(() => Math.max(1, ...departments.value.map((item) => item.value)))
const bedGroups = computed(() => ['空闲', '使用中', '维护中'].map((status, index) => ({
  name: status, value: beds.value.filter((bed) => bed.status === status).length,
  itemStyle: { color: [colors.value.success, colors.value.info, colors.value.warning][index] },
})))
const hasData = computed(() => overview.value && (points.value.length || departments.value.length || beds.value.length
  || ['visits', 'revenue', 'inpatients'].some((key) => number(overview.value[key]) !== null)))
const updatedAt = computed(() => {
  if (!overview.value?.updatedAt) return '未提供更新时间'
  const date = new Date(overview.value.updatedAt)
  return Number.isNaN(date.getTime()) ? '未提供更新时间' : `更新于 ${date.toLocaleString('zh-CN', { hour12: false })}`
})
function lineOption(key, label, unit, color) {
  return {
    animation: false, color: [color], textStyle: { color: colors.value.text },
    grid: { left: 12, right: 20, top: 38, bottom: 12, containLabel: true },
    tooltip: { trigger: 'axis', renderMode: 'richText', valueFormatter: (value) => `${key === 'revenue' ? formatMoney(value) : formatCount(value)} ${unit}` },
    xAxis: { type: 'category', boundaryGap: false, data: points.value.map((point) => point.date),
      axisLabel: { color: colors.value.secondary, formatter: (value) => String(value).slice(5) },
      axisTick: { show: false }, axisLine: { lineStyle: { color: colors.value.border } } },
    yAxis: { type: 'value', name: unit, minInterval: key === 'visits' ? 1 : undefined,
      nameTextStyle: { color: colors.value.secondary }, axisLabel: { color: colors.value.secondary, formatter: formatCount },
      splitLine: { lineStyle: { color: colors.value.border } } },
    series: [{ name: label, type: 'line', showSymbol: points.value.length <= 7, symbolSize: 6,
      data: points.value.map((point) => number(point[key])), lineStyle: { width: 2 }, areaStyle: { opacity: 0.08 } }],
  }
}
const trendCharts = computed(() => [
  { key: 'visits', title: '门诊就诊趋势', unit: '人次', option: lineOption('visits', '门诊就诊', '人次', colors.value.orange) },
  { key: 'revenue', title: '业务收入趋势', unit: '元', option: lineOption('revenue', '业务收入', '元', colors.value.success) },
])
const bedOption = computed(() => ({
  animation: false,
  tooltip: { trigger: 'item', renderMode: 'richText', formatter: '{b}：{c} 张（{d}%）' },
  series: [{ type: 'pie', radius: ['48%', '72%'], center: ['50%', '50%'], data: bedGroups.value,
    avoidLabelOverlap: true, label: { show: false },
    itemStyle: { borderColor: colors.value.background, borderWidth: 3 } }],
}))
</script>

<template>
  <section class="analytics-overview" aria-label="业务数据概览" :aria-busy="loading">
    <header class="overview-header">
      <div><h2>业务数据概览</h2><p>仅演示数据 · 当前组织与科室范围，不用于真实经营或临床决策。</p></div>
      <el-radio-group v-model="range" size="small" aria-label="统计时间范围">
        <el-radio-button v-for="item in ranges" :key="item.value" :value="item.value">{{ item.label }}</el-radio-button>
      </el-radio-group>
    </header>
    <StatStrip v-if="loading || (!error && hasData)" :items="stats" :loading="loading" />
    <AppLoading v-if="loading" :rows="6" />
    <AppError v-else-if="error" :message="error" @retry="loadOverview" />
    <AppEmpty v-else-if="!hasData" text="当前范围暂无业务统计数据" />
    <template v-else>
      <div class="chart-grid">
        <article v-for="chart in trendCharts" :key="chart.key" class="overview-panel">
          <header class="panel-heading"><h3>{{ chart.title }}</h3><span>单位：{{ chart.unit }}</span></header>
          <VChart v-if="points.some((point) => number(point[chart.key]) !== null)" :option="chart.option" height="260px" :aria-label="`${chart.title}，单位${chart.unit}`" />
          <AppEmpty v-else :text="`暂无${chart.title}数据`" />
        </article>
        <article class="overview-panel">
          <header class="panel-heading"><h3>科室就诊排行</h3><span>单位：人次 · 接口汇总口径</span></header>
          <ol v-if="departments.length" class="department-list" aria-label="科室就诊人次排行">
            <li v-for="(department, index) in departments" :key="`${department.name}-${index}`">
              <div class="department-label"><span>{{ index + 1 }}. {{ department.name }}</span><strong>{{ formatCount(department.value) }} 人次</strong></div>
              <div class="department-track" aria-hidden="true"><span :style="{ width: `${department.value / maxDepartment * 100}%` }" /></div>
            </li>
          </ol>
          <AppEmpty v-else text="暂无科室排行数据" />
        </article>
        <article class="overview-panel">
          <header class="panel-heading"><h3>当前床位分布</h3><span>单位：张</span></header>
          <template v-if="beds.length">
            <VChart :option="bedOption" height="220px" aria-label="当前床位状态环图" />
            <ul class="bed-legend" aria-label="床位状态数量">
              <li v-for="(group, index) in bedGroups" :key="group.name"><i :class="`bed-dot-${index}`" aria-hidden="true" />{{ group.name }} <strong>{{ formatCount(group.value) }}</strong></li>
            </ul>
          </template>
          <AppEmpty v-else text="当前范围暂无床位数据" />
        </article>
      </div>
      <p class="updated-at">{{ updatedAt }}</p>
    </template>
  </section>
</template>

<style scoped>
.analytics-overview { min-width: 0; container-type: inline-size; }
.overview-header, .panel-heading { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px; }
.overview-header { margin-bottom: 16px; }
h2, h3 { margin: 0; color: var(--text-primary); font-size: 16px; }
h3 { font-size: 14px; }
.overview-header p, .updated-at { margin: 8px 0 0; color: var(--text-secondary); font-size: 12px; line-height: 1.7; }
.chart-grid { display: grid; grid-template-columns: minmax(0, 1fr); gap: 16px; margin-top: 16px; }
.overview-panel { min-width: 0; padding: 20px; border: 1px solid var(--border-color); border-radius: var(--card-radius); background: var(--card-background); box-shadow: var(--card-shadow); }
.panel-heading { margin-bottom: 12px; }
.panel-heading > span { color: var(--text-secondary); font-size: 12px; }
.department-list { display: grid; gap: 16px; margin: 0; padding: 8px 0; max-height: 260px; overflow: auto; list-style: none; }
.department-label { display: flex; justify-content: space-between; gap: 12px; margin-bottom: 8px; color: var(--text-regular); font-size: 13px; }
.department-label span { min-width: 0; overflow-wrap: anywhere; }
.department-label strong { flex-shrink: 0; font-variant-numeric: tabular-nums; }
.department-track { height: 8px; background: var(--page-background); border-radius: var(--el-border-radius-base); overflow: hidden; }
.department-track span { display: block; height: 100%; background: var(--orange-primary); border-radius: inherit; }
.bed-legend { display: flex; flex-wrap: wrap; justify-content: center; gap: 16px; padding: 0; margin: 0; list-style: none; color: var(--text-secondary); font-size: 12px; }
.bed-legend li { display: flex; align-items: center; gap: 6px; }
.bed-legend i { width: 8px; height: 8px; border-radius: 50%; }
.bed-dot-0 { background: var(--success-color); }
.bed-dot-1 { background: var(--info-color); }
.bed-dot-2 { background: var(--warning-color); }
.updated-at { text-align: end; }
@container (min-width: 720px) {
  .chart-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
</style>
