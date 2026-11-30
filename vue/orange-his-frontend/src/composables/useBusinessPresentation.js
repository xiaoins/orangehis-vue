import { computed } from 'vue'
import { businessResources, canUseResource, recordFields } from '@/business'
import { useUserStore } from '@/stores/user'

export function useBusinessPresentation(props, state) {
  const user = useUserStore()
  const schema = computed(() => businessResources[props.resource])
  const permitted = (operation) => canUseResource(user.permissions, props.resource, operation)
  const canCreate = computed(() => Boolean(schema.value.createLabel) && permitted('write'))
  const canEdit = (row) => schema.value.editable && row.status === schema.value.initialStatus && permitted('write') && !['admissions', 'beds', 'charges', 'prescriptions', 'stockMovements'].includes(props.resource)
  const actions = (row) => schema.value.actions.filter((action) => action.from.includes(row.status) && permitted(action.id))
  const aliases = { drugName: '药品名称', supplyName: '物资名称', testResult: '测试结果', lastTestAt: '测试时间' }
  const detailFields = computed(() => {
    const all = [...recordFields(schema.value), ...schema.value.actions.flatMap((a) => a.fields || []), ...Object.entries(aliases).map(([key, label]) => ({ key, label }))]
    return all.filter((field, index) => all.findIndex((item) => item.key === field.key) === index)
  })
  const columns = computed(() => schema.value.columns.map((key) => detailFields.value.find((field) => field.key === key) || { key, label: key }))
  const stats = computed(() => [{ label: '范围内记录', value: state.scopeTotal, unit: '条', hint: '当前院区 / 患者范围', tone: 'orange' }, ...schema.value.statuses.slice(0, 3).map((label, i) => ({ label, value: state.counts[label] || 0, unit: '条', hint: schema.value.title, tone: ['blue', 'green', 'red'][i] }))])
  function display(value, field) {
    if (value === null || value === undefined || value === '') return '—'
    if (Array.isArray(value)) return `${value.length} 项权限`
    if (['createdAt', 'updatedAt'].includes(field.key)) return new Date(value).toLocaleString('zh-CN', { hour12: false })
    return field.type === 'number' ? Number(value).toLocaleString('zh-CN', { maximumFractionDigits: 2 }) : value
  }
  function exportPage() {
    const cell = (value) => { let text = String(value ?? ''); if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`; return `"${text.replaceAll('"', '""')}"` }
    const csv = [columns.value.map((c) => cell(c.label)).join(','), ...state.rows.map((row) => columns.value.map((c) => cell(display(row[c.key], c))).join(','))].join('\r\n')
    const url = URL.createObjectURL(new Blob(['\ufeff', csv], { type: 'text/csv;charset=utf-8;' }))
    const link = document.createElement('a'); link.href = url; link.download = `${schema.value.title}-演示数据-第${state.page}页.csv`; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  return { schema, canCreate, canEdit, actions, detailFields, columns, stats, display, exportPage }
}
