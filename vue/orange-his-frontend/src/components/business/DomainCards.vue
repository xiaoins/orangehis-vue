<script setup>
import { computed } from 'vue'
import { House, CreditCard, Connection, FirstAidKit, Guide, TrendCharts, Clock, Key, Warning, Lock, ArrowRight } from '@element-plus/icons-vue'

const props = defineProps({
  resource: { type: String, required: true },
  records: { type: Array, default: () => [] },
})
const emit = defineEmits(['open'])
const domains = {
  beds: { title: '床位速览', icon: House },
  channels: { title: '支付渠道状态', icon: CreditCard },
  integrations: { title: '接口服务状态', icon: Connection },
  bloodStock: { title: '血液库存', icon: FirstAidKit },
  drugs: { title: '低库存预警', icon: Warning },
  pathways: { title: '临床路径模板', icon: Guide },
  pathwayEnrollments: { title: '在径流程进度', icon: TrendCharts },
  surgeries: { title: '今日手术排台', icon: Clock },
  roles: { title: '角色权限', icon: Key },
}
const domain = computed(() => Object.hasOwn(domains, props.resource) ? domains[props.resource] : null)
const text = (value) => value == null || value === '' ? '—' : String(value)
const numeric = (value) => value == null || value === '' || !Number.isFinite(Number(value)) ? null : Number(value)
const quantity = (value) => numeric(value)?.toLocaleString('zh-CN') ?? '—'
function lowStock(record) {
  const stock = numeric(props.resource === 'bloodStock' ? record.units : record.stock)
  const warning = numeric(record.warningStock)
  return stock !== null && warning !== null && stock < warning
}
function tone(status) {
  if (['维护中', '已冻结', '待入径', '待排程'].includes(status)) return 'warning'
  if (['使用中', '在径', '已排程', '已核查', '进行中'].includes(status)) return 'info'
  if (['空闲', '运行中', '正常', '可用', '已启用', '已完成'].includes(status)) return 'success'
  return 'muted'
}
function present(record) {
  const base = { title: text(record.name), facts: [], metric: null }
  switch (props.resource) {
    case 'beds':
      return { ...base, title: `${text(record.number)} 床`, facts: [
        ['病房', record.room], ['科室', record.department],
        ['患者', record.patientName || record.patientId || (record.status === '空闲' ? '暂无入住患者' : '未登记患者')],
      ] }
    case 'channels':
      return { ...base, facts: [['支付方式', record.method], ['服务地址', record.endpoint], ['超时', `${quantity(record.timeout)} 秒`]] }
    case 'integrations':
      return { ...base, facts: [['对接系统', record.system], ['请求方式', record.method], ['服务地址', record.endpoint], ['超时', `${quantity(record.timeout)} 秒`]] }
    case 'bloodStock':
      return { ...base, title: `${text(record.bloodType)} 型 · ${text(record.product)}`,
        metric: { label: '库存', value: quantity(record.units), unit: text(record.unit) },
        facts: [['批次', record.batchNumber], ['有效期至', record.expiry], ['存储位置', record.location]] }
    case 'pathways':
      return { ...base, metric: { label: '计划', value: quantity(record.days), unit: '天' },
        facts: [['适用科室', record.department], ['路径版本', record.pathwayVersion], ['说明', '流程模板，不代表患者进度']] }
    case 'pathwayEnrollments':
      return { ...base, title: text(record.patientName || record.patientId),
        metric: { label: '计划', value: quantity(record.plannedDays), unit: '天' },
        progress: numeric(record.progress) === null ? null : Math.min(100, Math.max(0, Number(record.progress))),
        facts: [['路径', record.pathwayName || record.pathwayId], ['科室', record.department],
          ['已在径', `${quantity(record.currentDay)} 天`], ['计划入径', record.startDate]] }
    case 'surgeries':
      return { ...base, title: text(record.procedure), metric: { label: '计划开始', value: text(record.time), unit: '' },
        facts: [['日期', record.date], ['患者', record.patientName || record.patientId], ['手术室', record.operatingRoom],
          ['医师', record.doctor], ['预计时长', `${quantity(record.duration)} 分钟`]] }
    case 'roles':
      return { ...base, metric: { label: '演示权限', value: Array.isArray(record.permissionCodes) ? record.permissionCodes.length : '—', unit: '项' },
        facts: [['职责说明', record.description]] }
    default:
      return base
  }
}
const cards = computed(() => {
  if (!domain.value) return []
  let records = props.records.filter((record) => record && typeof record === 'object')
  if (props.resource === 'drugs') records = records.filter(lowStock)
  if (props.resource === 'surgeries') {
    const now = new Date()
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
    records = records.filter((record) => String(record.date || '').slice(0, 10) === today)
      .sort((a, b) => String(a.time || '').localeCompare(String(b.time || '')))
  }
  return records.map((record) => ({ record, ...present(record),
    tone: (props.resource === 'bloodStock' || props.resource === 'drugs') && lowStock(record) ? 'warning' : tone(record.status),
  }))
})
</script>

<template>
  <section v-if="domain && cards.length" class="domain-cards" :aria-label="`当前页${domain.title}`">
    <header class="domain-heading">
      <h3>当前页{{ domain.title }}</h3>
      <span>{{ cards.length }} 条 · 仅当前分页记录</span>
    </header>
    <el-alert v-if="resource === 'drugs'" type="warning" :closable="false" show-icon title="当前页存在低库存药品，请人工核对补货计划。">
      <div class="stock-alert-list">
        <button
          v-for="(card, index) in cards" :key="card.record.id ?? index" type="button" class="stock-alert-item"
          :aria-label="`点击查看药品${card.title}详情`" @click="emit('open', card.record)">
          {{ card.title }}：库存 {{ quantity(card.record.stock) }} {{ text(card.record.unit) }}，低于预警 {{ quantity(card.record.warningStock) }} {{ text(card.record.unit) }}
          <el-icon aria-hidden="true"><ArrowRight /></el-icon>
        </button>
      </div>
    </el-alert>
    <div v-else class="domain-grid" :class="{ 'is-compact': resource === 'surgeries' }">
      <button
          v-for="(card, index) in cards" :key="`${resource}-${card.record.id ?? index}`" type="button"
        class="domain-card" :class="`tone-${card.tone}`" :aria-label="`点击查看${card.title}详情`" @click="emit('open', card.record)">
        <span class="card-top">
          <el-icon class="card-icon" :size="20" aria-hidden="true"><component :is="card.record.status === '已冻结' ? Lock : domain.icon" /></el-icon>
          <span class="card-status">{{ text(card.record.status) }}</span>
        </span>
        <strong class="card-title">{{ card.title }}</strong>
        <span v-if="card.metric" class="card-metric"><span>{{ card.metric.label }}</span><strong>{{ card.metric.value }}</strong><span>{{ card.metric.unit }}</span></span>
        <span class="card-facts">
          <span v-for="[label, value] in card.facts" :key="label" class="card-fact"><span>{{ label }}</span><span>{{ text(value) }}</span></span>
        </span>
        <span v-if="resource === 'pathwayEnrollments'" class="card-progress">
          <template v-if="card.progress !== null">
            <span>流程进度 {{ quantity(card.progress) }}%</span>
            <progress :value="card.progress" max="100" :aria-label="`${card.title}流程登记进度`">{{ card.progress }}%</progress>
          </template>
          <span v-else>流程进度未登记</span>
          <span>仅流程登记，不代表疗效</span>
        </span>
        <span v-if="resource === 'bloodStock' && lowStock(card.record)" class="stock-warning"><el-icon aria-hidden="true"><Warning /></el-icon>低于预警库存 {{ quantity(card.record.warningStock) }} {{ text(card.record.unit) }}</span>
        <span class="card-footer">查看详情 <el-icon aria-hidden="true"><ArrowRight /></el-icon></span>
      </button>
    </div>
  </section>
</template>

<style scoped>
.domain-cards { min-width: 0; container-type: inline-size; margin-bottom: 16px; }
.domain-heading { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 12px; }
.domain-heading h3 { margin: 0; color: var(--text-primary); font-size: 14px; }
.domain-heading > span { color: var(--text-secondary); font-size: 12px; }
.domain-grid { display: grid; grid-template-columns: minmax(0, 1fr); gap: 12px; }
.domain-card { --domain-tone: var(--text-secondary); display: flex; flex-direction: column; gap: 12px; min-width: 0; width: 100%; padding: 16px; border: 1px solid var(--border-color); border-top: 3px solid var(--domain-tone); border-radius: var(--card-radius); background: var(--card-background); box-shadow: var(--card-shadow); color: var(--text-regular); font: inherit; text-align: start; cursor: pointer; overflow-wrap: anywhere; }
.tone-success { --domain-tone: var(--success-color); }
.tone-info { --domain-tone: var(--info-color); }
.tone-warning { --domain-tone: var(--warning-color); }
.domain-card:hover { border-color: var(--domain-tone); box-shadow: var(--card-shadow-hover); }
.domain-card:focus-visible, .stock-alert-item:focus-visible { outline: 2px solid var(--orange-primary); outline-offset: 3px; }
.card-top, .card-footer { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.card-icon { color: var(--domain-tone); }
.card-status { padding: 3px 8px; border-radius: var(--el-border-radius-base); background: var(--page-background); color: var(--domain-tone); font-size: 12px; }
.card-title { color: var(--text-primary); font-size: 14px; line-height: 1.6; }
.card-metric { display: flex; align-items: baseline; flex-wrap: wrap; gap: 6px; color: var(--text-secondary); font-size: 12px; }
.card-metric strong { color: var(--text-primary); font-size: 22px; font-variant-numeric: tabular-nums; }
.card-facts { display: grid; gap: 8px; font-size: 12px; line-height: 1.7; }
.card-fact { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 8px; }
.card-fact > span:first-child { color: var(--text-secondary); }
.card-progress { display: grid; gap: 6px; color: var(--text-secondary); font-size: 12px; }
.card-progress progress { appearance: none; display: block; width: 100%; height: 8px; border: 0; border-radius: var(--el-border-radius-base); background: var(--page-background); color: var(--domain-tone); overflow: hidden; }
.card-progress progress::-webkit-progress-bar { background: var(--page-background); }
.card-progress progress::-webkit-progress-value { background: var(--domain-tone); }
.card-progress progress::-moz-progress-bar { background: var(--domain-tone); }
.card-footer { margin-top: auto; padding-top: 8px; border-top: 1px solid var(--border-color); color: var(--text-secondary); font-size: 12px; }
.stock-warning { display: flex; align-items: center; gap: 6px; color: var(--warning-color); font-size: 12px; }
.stock-alert-list { display: flex; flex-wrap: wrap; gap: 4px 16px; }
.stock-alert-item { display: inline-flex; align-items: center; gap: 6px; min-height: 44px; padding: 4px 0; border: 0; background: none; color: var(--text-regular); font: inherit; font-size: 12px; text-align: start; cursor: pointer; overflow-wrap: anywhere; }
.stock-alert-item:hover { color: var(--orange-primary); text-decoration: underline; }
.is-compact .domain-card { gap: 8px; padding: 12px; }
@container (min-width: 440px) {
  .domain-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@container (min-width: 960px) {
  .domain-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
}
</style>
